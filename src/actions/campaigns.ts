"use server";

/**
 * 📧 Email Campaign Actions
 *
 * Server actions pour la gestion des campagnes email et config SMTP.
 */

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  verifySmtpConnection,
  SMTP_PRESETS,
  createSmtpTransporter,
  sendEmailViaSMTP,
} from "@/lib/email/smtp-transport";
import { encrypt, decryptIfNeeded } from "@/lib/encryption";
import { personalizeEmail, hasAIPersonalization, buildProductContext } from "@/lib/email/personalize-email";
import { useCredits } from "@/lib/credits";
import { getDefaultCampaignTemplates, type StepTemplate } from "@/lib/email/template-personalization";
import { getOpenAI } from "@/lib/ai/langchain";
import { personalizeCampaignCore, launchCampaignCore } from "@/lib/email/campaign-lifecycle";
import { z } from "zod";

// ═══════════════════════════════════════════════════════════════════════════
// 🔐 AUTH
// ═══════════════════════════════════════════════════════════════════════════

async function requireAuth() {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Non autorisé");
  }
  return session;
}

async function requireWorkspace(workspaceId: string, userId: string) {
  const workspace = await prisma.workspace.findFirst({
    where: { id: workspaceId, userId },
  });
  if (!workspace) {
    throw new Error("Workspace non trouvé");
  }
  return workspace;
}

// ═══════════════════════════════════════════════════════════════════════════
// 📧 SMTP CONFIG
// ═══════════════════════════════════════════════════════════════════════════

const smtpConfigSchema = z.object({
  host: z.string().min(1),
  port: z.number().min(1).max(65535),
  secure: z.boolean(),
  username: z.string().min(1),
  // Optionnel : en édition, vide = conserver le mot de passe chiffré existant
  // (jamais renvoyé au client) — requis uniquement à la création, vérifié
  // plus bas une fois qu'on sait si la config existe déjà.
  password: z.string().optional(),
  fromEmail: z.string().email(),
  fromName: z.string().min(1),
  provider: z.string().default("custom"),
  label: z.string().optional(),
  imapHost: z.string().optional(),
  imapPort: z.number().optional(),
  imapSecure: z.boolean().optional(),
  // Réglable par l'utilisateur (ex: 5, 10/jour) — si absent, repli sur le preset fournisseur.
  dailyLimit: z.number().min(1).max(10_000).optional(),
});

export async function saveSmtpConfig(
  workspaceId: string,
  config: z.input<typeof smtpConfigSchema>
): Promise<{ success: boolean; data?: { id: string }; error?: string }> {
  try {
    const session = await requireAuth();
    await requireWorkspace(workspaceId, session.user!.id!);

    const parsed = smtpConfigSchema.safeParse(config);
    if (!parsed.success) {
      return { success: false, error: "Configuration invalide" };
    }

    const preset = SMTP_PRESETS[parsed.data.provider] || SMTP_PRESETS.custom;

    // Vérifier s'il y a déjà des configs pour ce workspace
    const existingCount = await prisma.smtpConfig.count({
      where: { workspaceId },
    });

    const existing = await prisma.smtpConfig.findUnique({
      where: { workspaceId_fromEmail: { workspaceId, fromEmail: parsed.data.fromEmail } },
      select: { id: true },
    });

    if (!existing && !parsed.data.password) {
      return { success: false, error: "Mot de passe requis pour un nouveau compte" };
    }

    // `upsert` valide la forme COMPLÈTE de `create` ET `update` contre le
    // schéma avant de choisir lequel exécuter — `password` étant un `String`
    // obligatoire (pas `String?`) côté Prisma, impossible de l'omettre
    // conditionnellement dans `create` même quand c'est `update` qui
    // s'exécute réellement (mot de passe laissé vide en édition). D'où ce
    // `if/else` explicite : chaque branche ne construit que l'objet qu'elle
    // utilise vraiment, avec uniquement les champs valides pour ce cas.
    const encryptedPassword = parsed.data.password ? encrypt(parsed.data.password) : undefined;

    const result = existing
      ? await prisma.smtpConfig.update({
          where: { id: existing.id },
          data: {
            host: parsed.data.host,
            port: parsed.data.port,
            secure: parsed.data.secure,
            username: parsed.data.username,
            // Mot de passe vide = conserver l'existant (cf. commentaire du schéma).
            ...(encryptedPassword ? { password: encryptedPassword } : {}),
            fromName: parsed.data.fromName,
            provider: parsed.data.provider,
            label: parsed.data.label,
            imapHost: parsed.data.imapHost,
            imapPort: parsed.data.imapPort,
            imapSecure: parsed.data.imapSecure,
            dailyLimit: parsed.data.dailyLimit ?? preset.dailyLimit,
            perMinuteLimit: preset.perMinuteLimit,
            isVerified: false,
          },
        })
      : await prisma.smtpConfig.create({
          data: {
            workspaceId,
            host: parsed.data.host,
            port: parsed.data.port,
            secure: parsed.data.secure,
            username: parsed.data.username,
            // Garanti défini : le garde-fou ci-dessus exige un mot de passe
            // quand `existing` est faux (création).
            password: encryptedPassword!,
            fromEmail: parsed.data.fromEmail,
            fromName: parsed.data.fromName,
            provider: parsed.data.provider,
            label: parsed.data.label || "Principal",
            imapHost: parsed.data.imapHost || null,
            imapPort: parsed.data.imapPort || null,
            imapSecure: parsed.data.imapSecure ?? true,
            dailyLimit: parsed.data.dailyLimit ?? preset.dailyLimit,
            perMinuteLimit: preset.perMinuteLimit,
            isDefault: existingCount === 0,
          },
        });

    return { success: true, data: { id: result.id } };
  } catch (error) {
    console.error("Save SMTP config error:", error);
    return { success: false, error: String(error) };
  }
}

export async function testSmtpConnection(
  configId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await requireAuth();

    const config = await prisma.smtpConfig.findFirst({
      where: {
        id: configId,
        workspace: { userId: session.user!.id! },
      },
    });

    if (!config) {
      return { success: false, error: "SMTP non configuré" };
    }

    const result = await verifySmtpConnection({
      host: config.host,
      port: config.port,
      secure: config.secure,
      username: config.username,
      password: decryptIfNeeded(config.password),
    });

    if (result.success) {
      await prisma.smtpConfig.update({
        where: { id: configId },
        data: { isVerified: true, lastVerifiedAt: new Date() },
      });
    }

    return result;
  } catch (error) {
    return { success: false, error: String(error) };
  }
}

export async function getSmtpConfigs(
  workspaceId: string
): Promise<{ success: boolean; data?: any[]; error?: string; userEmail?: string | null }> {
  try {
    const session = await requireAuth();
    await requireWorkspace(workspaceId, session.user!.id!);

    const configs = await prisma.smtpConfig.findMany({
      where: { workspaceId },
      orderBy: [{ isDefault: "desc" }, { createdAt: "asc" }],
    });

    return {
      success: true,
      data: configs.map((config) => ({
        ...config,
        password: "••••••••",
      })),
      // Pré-remplit le destinataire d'un email de test (cf. CampaignWizard)
      // sans round-trip supplémentaire.
      userEmail: session.user!.email ?? null,
    };
  } catch (error) {
    return { success: false, error: String(error) };
  }
}

export async function deleteSmtpConfig(
  configId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await requireAuth();

    const config = await prisma.smtpConfig.findFirst({
      where: {
        id: configId,
        workspace: { userId: session.user!.id! },
      },
    });

    if (!config) {
      return { success: false, error: "Configuration non trouvée" };
    }

    await prisma.smtpConfig.delete({ where: { id: configId } });

    // Si c'était le default, promouvoir un autre
    if (config.isDefault) {
      const next = await prisma.smtpConfig.findFirst({
        where: { workspaceId: config.workspaceId },
        orderBy: { createdAt: "asc" },
      });
      if (next) {
        await prisma.smtpConfig.update({
          where: { id: next.id },
          data: { isDefault: true },
        });
      }
    }

    return { success: true };
  } catch (error) {
    return { success: false, error: String(error) };
  }
}

export async function setDefaultSmtpConfig(
  configId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await requireAuth();

    const config = await prisma.smtpConfig.findFirst({
      where: {
        id: configId,
        workspace: { userId: session.user!.id! },
      },
    });

    if (!config) {
      return { success: false, error: "Configuration non trouvée" };
    }

    // Retirer le default de tous les autres
    await prisma.smtpConfig.updateMany({
      where: { workspaceId: config.workspaceId },
      data: { isDefault: false },
    });

    await prisma.smtpConfig.update({
      where: { id: configId },
      data: { isDefault: true },
    });

    return { success: true };
  } catch (error) {
    return { success: false, error: String(error) };
  }
}

/**
 * Règle le débit d'envoi quotidien d'un compte SMTP déjà configuré (ex: 5, 10/jour).
 * Lu directement par `email-outreach-daily.ts` — aucun autre câblage requis.
 */
export async function updateSmtpDailyLimitAction(
  configId: string,
  dailyLimit: number
): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await requireAuth();

    if (!Number.isFinite(dailyLimit) || dailyLimit < 1 || dailyLimit > 10_000) {
      return { success: false, error: "Limite invalide (1-10000)" };
    }

    const config = await prisma.smtpConfig.findFirst({
      where: { id: configId, workspace: { userId: session.user!.id! } },
    });
    if (!config) {
      return { success: false, error: "Configuration non trouvée" };
    }

    await prisma.smtpConfig.update({
      where: { id: configId },
      data: { dailyLimit: Math.round(dailyLimit) },
    });

    return { success: true };
  } catch (error) {
    return { success: false, error: String(error) };
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// 📋 CAMPAIGN CRUD
// ═══════════════════════════════════════════════════════════════════════════

export async function createCampaign(
  workspaceId: string,
  data: {
    name: string;
    prospectIds: string[];
    stepTemplates: StepTemplate[];
    personalizationMode: "ai" | "template";
    /** But de la campagne saisi dans le wizard — persisté pour que la
     * personnalisation IA (synchrone ou via le job Inngest `autoLaunch`)
     * sache ce que cette campagne cherche à accomplir, cf. `buildProductContext`. */
    goal?: string;
    smtpConfigId?: string;
    signatureId?: string;
    /** Enchaîne automatiquement personnalisation + lancement en tâche de
     * fond (événement `campaign/personalize-and-launch`) une fois la
     * campagne créée — défaut `true`, c'est ce que `CampaignWizard` attend
     * ("aller au bout du lancement sur la même page"). Passer `false` pour
     * ne créer qu'un brouillon piloté manuellement ensuite (cf.
     * `campaign-dashboard.tsx`). */
    autoLaunch?: boolean;
  }
): Promise<{ success: boolean; campaignId?: string; error?: string }> {
  try {
    const session = await requireAuth();
    await requireWorkspace(workspaceId, session.user!.id!);

    if (!data.name || data.prospectIds.length === 0 || data.stepTemplates.length === 0) {
      return { success: false, error: "Données manquantes" };
    }

    // Vérifier que les prospects existent et appartiennent au workspace
    const prospects = await prisma.prospect.findMany({
      where: {
        id: { in: data.prospectIds },
        workspaceId,
      },
      select: { id: true, email: true, name: true },
    });

    if (prospects.length === 0) {
      return { success: false, error: "Aucun prospect trouvé" };
    }

    // Créer la campagne
    const campaign = await prisma.emailCampaign.create({
      data: {
        name: data.name,
        goal: data.goal || null,
        workspaceId,
        smtpConfigId: data.smtpConfigId || null,
        signatureId: data.signatureId || null,
        stepTemplates: data.stepTemplates as any,
        personalizationMode: data.personalizationMode,
        totalProspects: prospects.length,
        status: "DRAFT",
      },
    });

    // Créer une OutreachSequence + SequenceSteps pour chaque prospect
    for (const prospect of prospects) {
      const sequence = await prisma.outreachSequence.create({
        data: {
          prospectId: prospect.id,
          name: `${data.name} - ${prospect.name}`,
          workspaceId,
          campaignId: campaign.id,
          isActive: false,
        },
      });

      // Créer les steps (non personnalisés pour l'instant)
      for (const template of data.stepTemplates) {
        await prisma.sequenceStep.create({
          data: {
            sequenceId: sequence.id,
            stepNumber: template.stepNumber,
            channel: "EMAIL",
            subject: template.subject,
            content: template.content,
            delayDays: template.delayDays,
            delayMinutes: template.delayMinutes ?? null,
            status: "PENDING",
          },
        });
      }
    }

    // Enchaîne personnalisation + lancement en tâche de fond, sans navigation
    // ni action manuelle sur une autre page (cf. campaign-lifecycle.ts).
    if (data.autoLaunch !== false) {
      try {
        const { inngest } = await import("@/inngest/client");
        await inngest.send({
          name: "campaign/personalize-and-launch",
          data: { campaignId: campaign.id },
        });
      } catch (inngestError) {
        // Inngest indisponible : la campagne reste en DRAFT, pilotable
        // manuellement depuis campaign-dashboard.tsx — pas d'échec de la
        // création elle-même.
        console.error("[createCampaign] Échec déclenchement auto-launch:", inngestError);
      }
    }

    return { success: true, campaignId: campaign.id };
  } catch (error) {
    console.error("Create campaign error:", error);
    return { success: false, error: String(error) };
  }
}

export async function getCampaigns(
  workspaceId: string
): Promise<{ success: boolean; data?: any[]; error?: string }> {
  try {
    const session = await requireAuth();
    await requireWorkspace(workspaceId, session.user!.id!);

    const campaigns = await prisma.emailCampaign.findMany({
      where: { workspaceId },
      orderBy: { createdAt: "desc" },
      include: {
        sequences: {
          include: {
            prospect: { select: { id: true, name: true, email: true, company: true } },
            steps: { select: { status: true, stepNumber: true, sentAt: true } },
          },
        },
      },
    });

    return { success: true, data: campaigns };
  } catch (error) {
    return { success: false, error: String(error) };
  }
}

export async function getCampaignDetail(
  campaignId: string
): Promise<{ success: boolean; data?: any; error?: string }> {
  try {
    const session = await requireAuth();

    const campaign = await prisma.emailCampaign.findUnique({
      where: { id: campaignId },
      include: {
        sequences: {
          include: {
            prospect: true,
            steps: { orderBy: { stepNumber: "asc" } },
          },
        },
        signature: { select: { content: true } },
      },
    });

    if (!campaign) {
      return { success: false, error: "Campagne non trouvée" };
    }

    return { success: true, data: campaign };
  } catch (error) {
    return { success: false, error: String(error) };
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// 🚀 CAMPAIGN LIFECYCLE
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Point d'entrée UI (session requise) — délègue la logique à
 * `personalizeCampaignCore` (sans dépendance de session), aussi appelée
 * directement par `personalize-and-launch-campaign.ts` (Inngest, pas de
 * session HTTP disponible).
 */
export async function personalizeCampaign(
  campaignId: string
): Promise<{ success: boolean; error?: string }> {
  await requireAuth();
  return personalizeCampaignCore(campaignId);
}

/**
 * Point d'entrée UI (session requise) — délègue à `launchCampaignCore`, voir
 * `personalizeCampaign` ci-dessus pour le même raisonnement.
 */
export async function launchCampaign(
  campaignId: string
): Promise<{ success: boolean; error?: string }> {
  await requireAuth();
  return launchCampaignCore(campaignId);
}

export async function pauseCampaign(
  campaignId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await requireAuth();

    await prisma.emailCampaign.update({
      where: { id: campaignId },
      data: { status: "PAUSED" },
    });

    await prisma.outreachSequence.updateMany({
      where: { campaignId },
      data: { isActive: false },
    });

    return { success: true };
  } catch (error) {
    return { success: false, error: String(error) };
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// ⏰ SCHEDULED LAUNCH — lancement différé à une date/heure choisie
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Programme un lancement futur via `step.sleepUntil` (voir
 * `scheduled-campaign-launch.ts`) plutôt qu'un simple `ts:` différé sur
 * l'event — nécessaire pour pouvoir annuler/reprogrammer avant déclenchement
 * (`cancelScheduledLaunch`, ou reprogrammation ci-dessous).
 */
/**
 * `EmailCampaign` n'a pas de relation `workspace` déclarée (seulement le
 * scalaire `workspaceId`) — vérifie l'ownership en deux requêtes plutôt
 * qu'un filtre imbriqué inexistant.
 */
async function findOwnedCampaign(campaignId: string, userId: string) {
  const campaign = await prisma.emailCampaign.findUnique({ where: { id: campaignId } });
  if (!campaign) return null;
  const workspace = await prisma.workspace.findFirst({
    where: { id: campaign.workspaceId, userId },
    select: { id: true },
  });
  return workspace ? campaign : null;
}

export async function scheduleCampaignLaunch(
  campaignId: string,
  scheduledAtIso: string
): Promise<{ success: boolean; error?: string; scheduledAt?: string }> {
  try {
    const session = await requireAuth();

    const campaign = await findOwnedCampaign(campaignId, session.user!.id!);
    if (!campaign) {
      return { success: false, error: "Campagne non trouvée" };
    }

    if (campaign.status !== "READY" && campaign.status !== "PAUSED") {
      return { success: false, error: `Campagne en statut ${campaign.status}, ne peut pas être programmée` };
    }

    const scheduledAt = new Date(scheduledAtIso);
    if (Number.isNaN(scheduledAt.getTime()) || scheduledAt.getTime() <= Date.now() + 60_000) {
      return { success: false, error: "La date programmée doit être dans le futur" };
    }

    const { inngest } = await import("@/inngest/client");

    // Reprogrammation : annule le run en sommeil précédent avant d'en poser un nouveau.
    if (campaign.scheduledAt) {
      await inngest.send({ name: "campaign/launch.cancelled", data: { campaignId } }).catch(() => {});
    }

    await prisma.emailCampaign.update({ where: { id: campaignId }, data: { scheduledAt } });

    await inngest.send({
      name: "campaign/launch.scheduled",
      data: { campaignId, scheduledAt: scheduledAt.toISOString() },
    });

    return { success: true, scheduledAt: scheduledAt.toISOString() };
  } catch (error) {
    return { success: false, error: String(error) };
  }
}

export async function cancelScheduledLaunch(
  campaignId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await requireAuth();
    const campaign = await findOwnedCampaign(campaignId, session.user!.id!);
    if (!campaign) {
      return { success: false, error: "Campagne non trouvée" };
    }

    await prisma.emailCampaign.update({ where: { id: campaignId }, data: { scheduledAt: null } });

    const { inngest } = await import("@/inngest/client");
    await inngest.send({ name: "campaign/launch.cancelled", data: { campaignId } });

    return { success: true };
  } catch (error) {
    return { success: false, error: String(error) };
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// 👁️ PREVIEW
// ═══════════════════════════════════════════════════════════════════════════

export async function previewPersonalization(
  workspaceId: string,
  prospectId: string,
  stepTemplate: StepTemplate,
  mode: "ai" | "template",
  campaignGoal?: string,
  signatureId?: string
): Promise<{ success: boolean; data?: { subject: string; content: string; score: number }; error?: string }> {
  try {
    const session = await requireAuth();
    const workspace = await requireWorkspace(workspaceId, session.user!.id!);

    const prospect = await prisma.prospect.findFirst({
      where: { id: prospectId, workspaceId },
    });

    if (!prospect) {
      return { success: false, error: "Prospect non trouvé" };
    }

    // L'aperçu appelle le même moteur IA (recherche LinkedIn/actu + Claude)
    // qu'une personnalisation réelle — même coût, donc même crédit débité,
    // sinon l'aperçu permet un nombre illimité d'appels IA gratuits.
    if (mode === "ai") {
      // eslint-disable-next-line react-hooks/rules-of-hooks -- useCredits est une fonction utilitaire async, pas un hook React (faux positif sur le préfixe "use", même constat pré-existant sur d'autres appels de cette fonction dans le repo)
      const creditResult = await useCredits(session.user!.id!, "campaign_ai_personalization");
      if (!creditResult.success) {
        return { success: false, error: "Crédits insuffisants pour la personnalisation IA" };
      }
    }

    const [smtpConfig, signature] = await Promise.all([
      prisma.smtpConfig.findFirst({ where: { workspaceId, isDefault: true } }),
      signatureId
        ? prisma.emailSignature.findUnique({ where: { id: signatureId }, select: { content: true } })
        : prisma.emailSignature.findFirst({ where: { workspaceId, isDefault: true }, select: { content: true } }),
    ]);

    const sender = {
      name: smtpConfig?.fromName || "Équipe",
      email: smtpConfig?.fromEmail || "",
      company: workspace.name,
    };

    const result = await personalizeEmail({
      prospect,
      stepTemplate,
      mode,
      sender,
      ourOffer: buildProductContext(workspace.brandVoice, campaignGoal),
      signature: signature?.content,
    });

    return {
      success: true,
      data: { subject: result.subject, content: result.content, score: result.personalizationScore },
    };
  } catch (error) {
    return { success: false, error: String(error) };
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// ✉️ TEST SEND
// ═══════════════════════════════════════════════════════════════════════════

const sendTestEmailSchema = z.object({
  to: z.string().email("Adresse email invalide"),
  subject: z.string().min(1, "Objet requis"),
  content: z.string().min(1, "Contenu requis"),
});

/**
 * Envoie un email de test avec un contenu déjà personnalisé — pensé pour
 * être appelé avec le subject/content déjà calculés par
 * `previewPersonalization` côté client (`previewData` dans CampaignWizard),
 * pas pour relancer une personnalisation IA (pas de 2e débit de crédit).
 * SMTP : même résolution que `previewPersonalization` (isDefault du
 * workspace) — à ce stade du wizard la campagne n'existe pas encore, donc
 * pas de notion de smtpConfigId de campagne.
 */
export async function sendTestCampaignEmail(
  workspaceId: string,
  params: { to: string; subject: string; content: string }
): Promise<{ success: boolean; error?: string; messageId?: string }> {
  try {
    const session = await requireAuth();
    await requireWorkspace(workspaceId, session.user!.id!);

    const parsed = sendTestEmailSchema.safeParse(params);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message || "Paramètres invalides" };
    }

    const smtpConfig = await prisma.smtpConfig.findFirst({
      where: { workspaceId, isDefault: true },
    });

    if (!smtpConfig) {
      return { success: false, error: "Aucune configuration SMTP par défaut pour ce workspace." };
    }

    const transporter = createSmtpTransporter({
      host: smtpConfig.host,
      port: smtpConfig.port,
      secure: smtpConfig.secure,
      username: smtpConfig.username,
      password: decryptIfNeeded(smtpConfig.password),
    });

    const result = await sendEmailViaSMTP(transporter, {
      from: smtpConfig.fromEmail,
      fromName: smtpConfig.fromName,
      to: parsed.data.to,
      subject: `[Test] ${parsed.data.subject}`,
      html: parsed.data.content,
    });

    transporter.close();
    return result;
  } catch (error) {
    return { success: false, error: String(error) };
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// 🤖 GÉNÉRATION IA - Template à partir du but de la campagne
// ═══════════════════════════════════════════════════════════════════════════

export async function generateCampaignTemplatesFromGoal(
  campaignGoal: string,
  stepCount: 2 | 3
): Promise<{ success: boolean; templates?: StepTemplate[]; error?: string }> {
  try {
    if (!hasAIPersonalization()) {
      return { success: false, error: "Clé API OpenAI requise pour la génération" };
    }
    if (!campaignGoal?.trim()) {
      return { success: false, error: "Indiquez le but de la campagne" };
    }

    const llm = getOpenAI();
    const prompt = `Tu es un expert en cold email B2B. À partir du but de campagne suivant, rédige une séquence de ${stepCount} emails (premier contact, relance(s)) au format JSON.

But de la campagne :
"""
${campaignGoal.trim()}
"""

Règles :
- Chaque email doit être personnalisable par prospect : utilise les variables {firstName}, {company}, {jobTitle}, {industry}, {senderName}, {senderCompany} dans le contenu et l'objet.
- Ton professionnel mais humain, court (pas de pavés).
- Premier email : accroche claire, valeur proposée, call-to-action (ex. échange de 15 min).
- Emails suivants : relances courtes, rappel de la valeur, délais en jours (2-5 jours entre chaque).
- Contenu en HTML simple : <p>, <br/>, pas de CSS.

Réponds UNIQUEMENT avec un JSON valide, sans markdown ni \`\`\`json. Format :
[
  { "stepNumber": 1, "subject": "Objet avec {firstName}", "content": "<p>...</p>", "delayDays": 0 },
  { "stepNumber": 2, "subject": "Re: ...", "content": "<p>...</p>", "delayDays": 3 }
]
Pour 3 emails, ajoute un 3e objet avec stepNumber 3 et delayDays 5.`;

    const response = await llm.invoke(prompt);
    const text = typeof response.content === "string" ? response.content : String(response.content ?? "");
    const jsonMatch = text.match(/\[[\s\S]*\]/);
    const jsonStr = jsonMatch ? jsonMatch[0] : text;
    const parsed = JSON.parse(jsonStr) as Array<{
      stepNumber: number;
      subject: string;
      content: string;
      delayDays: number;
    }>;

    const templates: StepTemplate[] = parsed
      .filter((t) => t.stepNumber >= 1 && t.stepNumber <= stepCount)
      .sort((a, b) => a.stepNumber - b.stepNumber)
      .slice(0, stepCount)
      .map((t) => ({
        stepNumber: t.stepNumber,
        subject: t.subject || "",
        content: t.content || "",
        delayDays: typeof t.delayDays === "number" ? t.delayDays : 3,
      }));

    if (templates.length === 0) {
      return { success: false, error: "Aucun template valide généré" };
    }

    // S'assurer que stepNumber est 1, 2, 3...
    templates.forEach((t, i) => {
      t.stepNumber = i + 1;
    });

    return { success: true, templates };
  } catch (error) {
    console.error("generateCampaignTemplatesFromGoal error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Erreur lors de la génération",
    };
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// 🛠️ UTILS
// ═══════════════════════════════════════════════════════════════════════════

export async function getDefaultTemplates(): Promise<{
  success: boolean;
  templates2?: StepTemplate[];
  templates3?: StepTemplate[];
  hasAI?: boolean;
}> {
  return {
    success: true,
    templates2: getDefaultCampaignTemplates(2),
    templates3: getDefaultCampaignTemplates(3),
    hasAI: hasAIPersonalization(),
  };
}
