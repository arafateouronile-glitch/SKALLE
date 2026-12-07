import { inngest } from "../client";
import { prisma } from "@/lib/prisma";
import {
  createSmtpTransporter,
  sendEmailViaSMTP,
  calculateSendDelay,
} from "@/lib/email/smtp-transport";
import { decryptIfNeeded } from "@/lib/encryption";
import {
  checkWarmupAllowance,
  incrementWarmupCounter,
} from "./warmup-scheduler";
import {
  checkSmtpWarmupAllowance,
  incrementSmtpWarmupCounter,
} from "@/actions/warmup";
import { checkAndApplyBounceGuard } from "@/lib/email/campaign-lifecycle";
import { ensureParagraphSpacing } from "@/lib/email/personalize-email";
import { extractTemplateVariables } from "@/lib/email/template-personalization";

/**
 * Garde-fou : un échec de personnalisation (crédits épuisés en cours de
 * cycle, erreur IA non rattrapée...) laisse le contenu au template brut
 * ({firstName}, {company}...) écrit à la création du step — jamais mis à
 * jour depuis. Sans ce contrôle, ce contenu part tel quel à un vrai
 * prospect (déjà arrivé : cf. incident campagne EduZen, 2026-12).
 */
function hasUnresolvedTemplateVars(text: string): boolean {
  return extractTemplateVariables(text).length > 0;
}

function injectEmailExtras(html: string, stepId: string, prospectId: string): string {
  const baseUrl = process.env.NEXTAUTH_URL || process.env.NEXT_PUBLIC_APP_URL || "";
  const pixel = `<img src="${baseUrl}/api/track/open/${stepId}" width="1" height="1" alt="" style="display:none" />`;
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { generateUnsubscribeToken } = require("../../lib/unsubscribe-token");
  const unsubToken = generateUnsubscribeToken(prospectId);
  const unsubUrl = `${baseUrl}/api/unsubscribe/${unsubToken}`;
  const unsubLink = `\n<div style="text-align:center;margin-top:24px;font-size:11px;color:#9ca3af;">` +
    `<a href="${unsubUrl}" style="color:#9ca3af;text-decoration:underline;">Se désinscrire</a></div>`;
  const extras = pixel + unsubLink;
  // Normalise l'espacement même pour un contenu généré avant ce correctif
  // (déjà en base, pas encore envoyé) — pas seulement les nouvelles générations.
  const spaced = ensureParagraphSpacing(html);
  if (spaced.includes("</body>")) return spaced.replace("</body>", `${extras}</body>`);
  return spaced + extras;
}

/**
 * Campaign Sender - Worker Inngest
 *
 * Envoi de campagnes email en masse avec rate limiting :
 * - Envoi des premiers emails (step 1)
 * - Programmation des follow-ups (steps 2, 3)
 * - Skip auto si le prospect a repondu
 * - Mise a jour des stats campagne
 */

// Helper : resoudre la config SMTP pour une campagne
async function resolveSmtpConfig(campaign: { smtpConfigId: string | null; workspaceId: string }) {
  if (campaign.smtpConfigId) {
    return prisma.smtpConfig.findUnique({ where: { id: campaign.smtpConfigId } });
  }
  return prisma.smtpConfig.findFirst({
    where: { workspaceId: campaign.workspaceId, isDefault: true },
  });
}

// ═══════════════════════════════════════════════════════════════════════════
// LAUNCH CAMPAIGN
// ═══════════════════════════════════════════════════════════════════════════

export const launchCampaignFn = inngest.createFunction(
  {
    id: "campaign-launch",
    name: "Launch Email Campaign",
    retries: 2,
    concurrency: { limit: 1, scope: "account", key: "event.data.workspaceId" },
  },
  { event: "campaign/launch" },
  async ({ event, step }) => {
    const { campaignId } = event.data;

    // Charger la campagne et ses sequences
    const campaign = await step.run("load-campaign", async () => {
      const c = await prisma.emailCampaign.findUnique({
        where: { id: campaignId },
        include: {
          sequences: {
            where: { isActive: true },
            include: {
              prospect: true,
              steps: {
                where: { stepNumber: 1, status: "PENDING" },
                orderBy: { stepNumber: "asc" },
              },
            },
          },
        },
      });

      if (!c || c.status !== "SENDING") {
        throw new Error("Campagne non trouvee ou pas en mode SENDING");
      }

      return c;
    });

    // Charger la config SMTP : campagne-specifique ou default du workspace
    const smtpConfig = await step.run("load-smtp", async () => {
      const config = await resolveSmtpConfig(campaign);
      const hasEmailFallback = !!(process.env.RESEND_API_KEY || process.env.SENDGRID_API_KEY);
      if ((!config || !config.isVerified) && !hasEmailFallback) {
        throw new Error("SMTP non configure ou non verifie");
      }
      return config && config.isVerified ? config : null;
    });

    const delay = calculateSendDelay(smtpConfig?.perMinuteLimit ?? 15);
    let sent = 0;
    let failed = 0;

    // Vérifier la limite warm-up avant de commencer
    const warmup = await step.run("check-warmup", async () => {
      return checkWarmupAllowance(campaign.workspaceId);
    });

    // Check per-mailbox SMTP warmup
    const smtpWarmup = await step.run("check-smtp-warmup", async () => {
      if (!smtpConfig) return { canSend: true, remainingToday: null, warmupActive: false };
      return checkSmtpWarmupAllowance(smtpConfig.id);
    });

    const isBlocked =
      (warmup.warmupActive && !warmup.canSend) ||
      (smtpWarmup.warmupActive && !smtpWarmup.canSend);

    if (isBlocked) {
      await step.run("pause-campaign-warmup", async () => {
        await prisma.emailCampaign.update({
          where: { id: campaignId },
          data: { status: "PAUSED" },
        });
      });
      return {
        campaignId,
        sent: 0,
        failed: 0,
        pausedByWarmup: true,
        message: "Limite journalière warm-up atteinte. La campagne reprendra demain.",
      };
    }

    // Limite journalière statique de la boîte mail (smtpConfig.dailyLimit,
    // réglable dans smtp-config-form.tsx) — s'applique TOUJOURS, même sans
    // warm-up activé (contrairement à `checkSmtpWarmupAllowance`, qui renvoie
    // "illimité" tant que `warmupEnabled` est faux). C'est le réglage simple
    // "5/jour, 10/jour..." attendu par l'utilisateur.
    const dailyLimitRemaining = await step.run("check-daily-limit", async () => {
      if (!smtpConfig) return null;
      const startOfDay = new Date();
      startOfDay.setHours(0, 0, 0, 0);
      const sentToday = await prisma.sequenceStep.count({
        where: {
          channel: "EMAIL",
          status: { in: ["SENT", "DELIVERED", "OPENED"] },
          sentAt: { gte: startOfDay },
          sequence: { workspaceId: campaign.workspaceId },
        },
      });
      return Math.max(0, smtpConfig.dailyLimit - sentToday);
    });

    // Effective remaining slots: le plus strict entre warm-up (workspace/
    // mailbox) et la limite journalière statique ci-dessus.
    const smtpRemaining = smtpWarmup.remainingToday;
    const wsRemaining = warmup.remainingToday;
    const warmupOnlyRemaining =
      smtpRemaining !== null && wsRemaining !== null
        ? Math.min(smtpRemaining, wsRemaining)
        : smtpRemaining ?? wsRemaining;
    const warmupRemainingSlots =
      warmupOnlyRemaining !== null && dailyLimitRemaining !== null
        ? Math.min(warmupOnlyRemaining, dailyLimitRemaining)
        : warmupOnlyRemaining ?? dailyLimitRemaining;
    const anyDailyCapActive = warmup.warmupActive || dailyLimitRemaining !== null;

    // Prospects avec email d'abord — tri stable, préserve l'ordre relatif.
    // Sans lui, un prospect sans email intercalé consomme un créneau
    // d'envoi/rate-limit sans jamais aboutir (cf. skip silencieux ci-dessous).
    const sortedSequences = [...campaign.sequences].sort(
      (a, b) => (b.prospect.email ? 1 : 0) - (a.prospect.email ? 1 : 0)
    );

    // Envoyer les premiers emails un par un avec rate limiting
    for (const sequence of sortedSequences) {
      // Respecter la limite journalière restante (warm-up et/ou dailyLimit statique)
      if (anyDailyCapActive && warmupRemainingSlots !== null && sent >= warmupRemainingSlots) {
        break;
      }

      const firstStep = sequence.steps[0];
      if (!firstStep || !sequence.prospect.email) {
        failed++;
        continue;
      }

      // Rate limit : attendre entre chaque envoi
      if (sent > 0) {
        await step.sleep(`rate-limit-${sent}`, `${delay}ms`);
      }

      // Verifier que la campagne n'a pas ete mise en pause
      const stillActive = await step.run(`check-active-${sent}`, async () => {
        const c = await prisma.emailCampaign.findUnique({
          where: { id: campaignId },
          select: { status: true },
        });
        return c?.status === "SENDING";
      });

      if (!stillActive) {
        break;
      }

      // Envoyer l'email
      const sendResult = await step.run(
        `send-email-${sequence.prospect.id}`,
        async () => {
          if (hasUnresolvedTemplateVars(firstStep.content) || hasUnresolvedTemplateVars(firstStep.subject || "")) {
            await prisma.sequenceStep.update({
              where: { id: firstStep.id },
              data: { status: "FAILED", error: "Personnalisation incomplète — contenu brut non envoyé (variable {...} non résolue)" },
            });
            return { success: false, error: "Personnalisation incomplète" };
          }

          const html = injectEmailExtras(firstStep.content, firstStep.id, sequence.prospect.id);
          let result: { success: boolean; error?: string; messageId?: string };

          if (smtpConfig) {
            const transporter = createSmtpTransporter({
              host: smtpConfig.host,
              port: smtpConfig.port,
              secure: smtpConfig.secure,
              username: smtpConfig.username,
              password: decryptIfNeeded(smtpConfig.password),
            });
            result = await sendEmailViaSMTP(transporter, {
              from: smtpConfig.fromEmail,
              fromName: smtpConfig.fromName,
              to: sequence.prospect.email!,
              subject: firstStep.subject || "",
              html,
            });
            transporter.close();
          } else if (process.env.RESEND_API_KEY) {
            const fromEmail = process.env.FROM_EMAIL || "Skalle <noreply@skalle.io>";
            const res = await fetch("https://api.resend.com/emails", {
              method: "POST",
              headers: {
                "Authorization": `Bearer ${process.env.RESEND_API_KEY}`,
                "Content-Type": "application/json",
              },
              body: JSON.stringify({ from: fromEmail, to: sequence.prospect.email!, subject: firstStep.subject || "", html }),
            });
            const data = await res.json();
            result = res.ok ? { success: true, messageId: data.id } : { success: false, error: data.message || "Erreur Resend" };
          } else {
            result = { success: false, error: "Aucun provider email configuré" };
          }

          // Stocker le Message-ID pour le tracking de replies
          await prisma.sequenceStep.update({
            where: { id: firstStep.id },
            data: {
              status: result.success ? "SENT" : "FAILED",
              sentAt: result.success ? new Date() : undefined,
              messageId: result.messageId || undefined,
              error: result.error || undefined,
            },
          });

          // Mettre a jour le statut du prospect
          if (result.success) {
            await prisma.prospect.update({
              where: { id: sequence.prospect.id },
              data: { status: "CONTACTED" },
            });
            await incrementWarmupCounter(campaign.workspaceId);
            if (smtpConfig) await incrementSmtpWarmupCounter(smtpConfig.id);
          }

          return result;
        }
      );

      if (sendResult.success) {
        sent++;
      } else {
        failed++;
      }
    }

    // Mettre a jour les stats de la campagne
    await step.run("update-stats", async () => {
      const allSteps = await prisma.sequenceStep.findMany({
        where: {
          sequence: { campaignId },
          stepNumber: 1,
        },
        select: { status: true },
      });

      const totalSent = allSteps.filter((s) => s.status === "SENT").length;
      const totalFailed = allSteps.filter((s) => s.status === "FAILED").length;
      const allDone = allSteps.every(
        (s) => s.status === "SENT" || s.status === "FAILED"
      );

      await prisma.emailCampaign.update({
        where: { id: campaignId },
        data: {
          totalSent,
          totalFailed,
          status: allDone ? "COMPLETED" : "SENDING",
        },
      });
    });

    // Garde-fou taux d'échec/rebond — repasse en PAUSED si le seuil est
    // dépassé, après le calcul des stats ci-dessus (prioritaire sur
    // COMPLETED/SENDING).
    const bounceGuard = await step.run("bounce-guard", () => checkAndApplyBounceGuard(campaignId));

    return { sent, failed, total: campaign.sequences.length, bounceGuard };
  }
);

// ═══════════════════════════════════════════════════════════════════════════
// SCHEDULE NEXT CAMPAIGN STEPS (Follow-ups) + Reply detection skip
// ═══════════════════════════════════════════════════════════════════════════

export const scheduleNextCampaignSteps = inngest.createFunction(
  {
    id: "campaign-schedule-next-steps",
    name: "Schedule Campaign Follow-up Steps",
    concurrency: { limit: 1, scope: "account", key: "\"campaign-schedule-next-steps\"" },
  },
  { cron: "*/5 * * * *" }, // Toutes les 5 minutes — assez fin pour un delayMinutes court (ex: 15 min)
  async ({ step }) => {
    // Trouver les steps de suivi dont le delai est ecoule
    const pendingFollowups = await step.run("find-followups", async () => {
      const now = new Date();

      const steps = await prisma.sequenceStep.findMany({
        where: {
          status: "PENDING",
          stepNumber: { gt: 1 },
          sequence: {
            isActive: true,
            campaign: {
              status: "SENDING",
            },
          },
        },
        include: {
          sequence: {
            include: {
              prospect: true,
              campaign: true,
              steps: { orderBy: { stepNumber: "asc" } },
            },
          },
        },
        take: 50,
      });

      // Filtrer : delai ecoule ET le prospect n'a pas repondu
      return steps.filter((s) => {
        const previousStep = s.sequence.steps.find(
          (ps) => ps.stepNumber === s.stepNumber - 1
        );
        if (!previousStep || previousStep.status !== "SENT" || !previousStep.sentAt) {
          return false;
        }

        // Si n'importe quel step de la sequence a recu une reponse, skip
        const hasReply = s.sequence.steps.some((ps) => ps.status === "REPLIED");
        if (hasReply) {
          return false; // Sera SKIPPED plus bas
        }

        // delayMinutes (optionnel) prime sur delayDays — cf. commentaire du
        // champ dans schema.prisma, réservé au chemin campagne email.
        const delayMs =
          s.delayMinutes != null
            ? s.delayMinutes * 60 * 1000
            : s.delayDays * 24 * 60 * 60 * 1000;
        const readyAt = new Date(previousStep.sentAt.getTime() + delayMs);
        return now >= readyAt;
      });
    });

    // Skip les follow-ups dont le prospect a repondu
    const toSkip = await step.run("skip-replied", async () => {
      const stepsToSkip = await prisma.sequenceStep.findMany({
        where: {
          status: "PENDING",
          stepNumber: { gt: 1 },
          sequence: {
            isActive: true,
            steps: { some: { status: "REPLIED" } },
          },
        },
        select: { id: true },
      });

      if (stepsToSkip.length > 0) {
        await prisma.sequenceStep.updateMany({
          where: { id: { in: stepsToSkip.map((s) => s.id) } },
          data: { status: "SKIPPED" },
        });
      }

      return stepsToSkip.length;
    });

    if (pendingFollowups.length === 0) {
      return { sent: 0, skipped: toSkip };
    }

    let sent = 0;
    let failed = 0;

    // Envoyer chaque follow-up
    for (const followup of pendingFollowups) {
      // Resoudre la config SMTP pour la campagne du follow-up
      const smtpConfig = await step.run(
        `load-smtp-${followup.id}`,
        async () => {
          return resolveSmtpConfig({
            smtpConfigId: followup.sequence.campaign?.smtpConfigId || null,
            workspaceId: followup.sequence.workspaceId,
          });
        }
      );

      if (!smtpConfig || !smtpConfig.isVerified || !followup.sequence.prospect.email) {
        failed++;
        continue;
      }

      // Rate limit
      if (sent > 0) {
        const delay = calculateSendDelay(smtpConfig.perMinuteLimit);
        await step.sleep(`rate-limit-followup-${sent}`, `${delay}ms`);
      }

      const result = await step.run(`send-followup-${followup.id}`, async () => {
        if (hasUnresolvedTemplateVars(followup.content) || hasUnresolvedTemplateVars(followup.subject || "")) {
          await prisma.sequenceStep.update({
            where: { id: followup.id },
            data: { status: "FAILED", error: "Personnalisation incomplète — contenu brut non envoyé (variable {...} non résolue)" },
          });
          return { success: false, error: "Personnalisation incomplète" };
        }

        const transporter = createSmtpTransporter({
          host: smtpConfig.host,
          port: smtpConfig.port,
          secure: smtpConfig.secure,
          username: smtpConfig.username,
          password: decryptIfNeeded(smtpConfig.password),
        });

        const sendResult = await sendEmailViaSMTP(transporter, {
          from: smtpConfig.fromEmail,
          fromName: smtpConfig.fromName,
          to: followup.sequence.prospect.email!,
          subject: followup.subject || "",
          html: ensureParagraphSpacing(followup.content),
        });

        transporter.close();

        await prisma.sequenceStep.update({
          where: { id: followup.id },
          data: {
            status: sendResult.success ? "SENT" : "FAILED",
            sentAt: sendResult.success ? new Date() : undefined,
            messageId: sendResult.messageId || undefined,
            error: sendResult.error || undefined,
          },
        });

        return sendResult;
      });

      if (result.success) {
        sent++;
      } else {
        failed++;
      }
    }

    // Mettre a jour les stats des campagnes affectees
    const campaignIds = [
      ...new Set(pendingFollowups.map((f) => f.sequence.campaignId).filter(Boolean)),
    ];

    for (const cId of campaignIds) {
      await step.run(`update-stats-${cId}`, async () => {
        const allSteps = await prisma.sequenceStep.findMany({
          where: { sequence: { campaignId: cId! } },
          select: { status: true },
        });

        const totalSent = allSteps.filter((s) => s.status === "SENT").length;
        const totalFailed = allSteps.filter((s) => s.status === "FAILED").length;
        const totalReplied = allSteps.filter((s) => s.status === "REPLIED").length;
        const allDone = allSteps.every(
          (s) => s.status !== "PENDING"
        );

        await prisma.emailCampaign.update({
          where: { id: cId! },
          data: {
            totalSent,
            totalFailed,
            totalReplied,
            ...(allDone ? { status: "COMPLETED" } : {}),
          },
        });
      });

      // Même garde-fou que pour le 1er contact — les follow-ups peuvent
      // aussi rebondir.
      await step.run(`bounce-guard-${cId}`, () => checkAndApplyBounceGuard(cId!));
    }

    // Reprise des campagnes dont l'envoi du 1er contact n'est pas terminé
    // (plafond journalier — `dailyLimit` ou warm-up — atteint lors d'un
    // passage précédent, ou campagne de plus de `dailyLimit` prospects).
    // `campaign/launch` recalcule lui-même le quota restant aujourd'hui et
    // n'enverra rien de plus si le plafond est encore atteint — relancer
    // l'événement toutes les 30 min est donc sûr, pas seulement une fois/jour.
    const campaignsToResume = await step.run("find-campaigns-to-resume", async () => {
      const campaigns = await prisma.emailCampaign.findMany({
        where: {
          status: "SENDING",
          sequences: {
            some: { isActive: true, steps: { some: { stepNumber: 1, status: "PENDING" } } },
          },
        },
        select: { id: true },
        take: 50,
      });
      return campaigns.map((c) => c.id);
    });

    for (const resumeCampaignId of campaignsToResume) {
      await step.run(`resume-${resumeCampaignId}`, async () => {
        await inngest.send({ name: "campaign/launch", data: { campaignId: resumeCampaignId } });
      });
    }

    return {
      sent,
      failed,
      skipped: toSkip,
      total: pendingFollowups.length,
      resumed: campaignsToResume.length,
    };
  }
);
