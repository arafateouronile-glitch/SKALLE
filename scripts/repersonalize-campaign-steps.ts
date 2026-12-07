/**
 * Régénère le contenu des steps d'une campagne restés au template brut
 * ({firstName}, {company}...) après un échec de personnalisation (ex:
 * crédits épuisés en cours de cycle, cf. incident campagne EduZen 2026-12).
 *
 * Ne touche QUE les steps PENDING ou FAILED dont le contenu contient encore
 * une variable {...} non résolue — les steps déjà SENT/OPENED/SKIPPED, ou
 * déjà correctement personnalisés, ne consomment pas de crédit ici.
 *
 * Usage:
 *   npx tsx scripts/repersonalize-campaign-steps.ts <campaignId>
 */

import prisma from "../src/lib/prisma";
import { personalizeEmail, buildProductContext } from "../src/lib/email/personalize-email";
import { type StepTemplate, extractTemplateVariables } from "../src/lib/email/template-personalization";
import { useCredits } from "../src/lib/credits";
import type { ResearchResult } from "../src/lib/prospection/email-personalization";
import { prefetchLinkedInPosts } from "../src/lib/prospection/linkedin-posts-batch";
import { prefetchLinkedInProfiles } from "../src/lib/prospection/linkedin-profile-batch";
import { getRelevantSectorNews } from "../src/lib/services/sales/sector-signals";

// Séquentiel (pas de lots concurrents) : le pooler Supabase de ce projet est
// limité à 1 connexion (connection_limit=1) — des transactions useCredits()
// concurrentes peuvent se bloquer/échouer transitoirement sous contention, et
// être prises à tort pour un "crédits épuisés" (cf. incident régénération
// 2026-12 : échec sur 1 tâche/3 avec 2277 crédits restants).
const BATCH_CONCURRENCY = 1;

function chunk<T>(items: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < items.length; i += size) chunks.push(items.slice(i, i + size));
  return chunks;
}

function isUnresolved(text: string): boolean {
  return extractTemplateVariables(text).length > 0;
}

async function main() {
  const campaignId = process.argv[2];
  if (!campaignId) {
    console.error("❌ Usage: npx tsx scripts/repersonalize-campaign-steps.ts <campaignId>");
    process.exit(1);
  }

  const campaign = await prisma.emailCampaign.findUnique({
    where: { id: campaignId },
    include: {
      sequences: {
        include: {
          prospect: true,
          steps: { where: { status: { in: ["PENDING", "FAILED"] } }, orderBy: { stepNumber: "asc" } },
        },
      },
    },
  });
  if (!campaign) {
    console.error(`❌ Campagne ${campaignId} introuvable`);
    process.exit(1);
  }

  const [workspace, signature] = await Promise.all([
    prisma.workspace.findUnique({
      where: { id: campaign.workspaceId },
      select: { userId: true, name: true, brandVoice: true },
    }),
    campaign.signatureId
      ? prisma.emailSignature.findUnique({ where: { id: campaign.signatureId }, select: { content: true } })
      : prisma.emailSignature.findFirst({ where: { workspaceId: campaign.workspaceId, isDefault: true }, select: { content: true } }),
  ]);

  const smtpConfig = campaign.smtpConfigId
    ? await prisma.smtpConfig.findUnique({ where: { id: campaign.smtpConfigId } })
    : await prisma.smtpConfig.findFirst({ where: { workspaceId: campaign.workspaceId, isDefault: true } });

  const sender = {
    name: smtpConfig?.fromName || "Équipe",
    email: smtpConfig?.fromEmail || "",
    company: workspace?.name || "Équipe",
  };
  const ourOffer = buildProductContext(workspace?.brandVoice, campaign.goal);

  const stepTemplates = campaign.stepTemplates as unknown as StepTemplate[];
  const mode = campaign.personalizationMode as "ai" | "template";

  interface Task {
    stepId: string;
    prospect: {
      id: string; name: string; email: string | null; company: string;
      jobTitle: string | null; industry: string | null; location: string | null;
      linkedInUrl: string | null; enrichmentData?: unknown;
    };
    template: StepTemplate;
  }

  const tasks: Task[] = [];
  for (const sequence of campaign.sequences) {
    for (const step of sequence.steps) {
      if (!isUnresolved(step.content)) continue; // déjà bien personnalisé, on ne touche pas
      const template = stepTemplates.find((t) => t.stepNumber === step.stepNumber);
      if (template) tasks.push({ stepId: step.id, prospect: sequence.prospect, template });
    }
  }

  console.log(`\n🔄 "${campaign.name}" — ${tasks.length} step(s) à régénérer (sur ${mode === "ai" ? "IA" : "template"})\n`);
  if (tasks.length === 0) {
    console.log("✅ Rien à faire.\n");
    await prisma.$disconnect();
    return;
  }

  const uniqueProspectsById = new Map<string, Task["prospect"]>();
  for (const t of tasks) uniqueProspectsById.set(t.prospect.id, t.prospect);
  const uniqueProspects = [...uniqueProspectsById.values()];

  const [linkedInPostsCache, linkedInProfileCache, sectorNews] =
    mode === "ai"
      ? await Promise.all([
          prefetchLinkedInPosts(uniqueProspects).catch(() => new Map()),
          prefetchLinkedInProfiles(
            uniqueProspects.map((p) => ({ ...p, enrichmentData: p.enrichmentData as Record<string, unknown> | null }))
          ).catch(() => new Map()),
          getRelevantSectorNews(2).catch(() => []),
        ])
      : [new Map(), new Map(), []];

  const researchCache = new Map<string, Promise<ResearchResult>>();

  let regenerated = 0;
  let creditsExhausted = false;

  for (const batch of chunk(tasks, BATCH_CONCURRENCY)) {
    if (creditsExhausted) break;

    await Promise.allSettled(
      batch.map(async (task) => {
        if (mode === "ai" && workspace?.userId) {
          const creditResult = await useCredits(workspace.userId, "campaign_ai_personalization");
          if (!creditResult.success) {
            // Ne traiter comme un arrêt global QUE si c'est une vraie pénurie
            // de crédits — toute autre erreur (ex: contention DB transitoire)
            // ne doit faire échouer que cette tâche, pas abandonner le reste.
            if (creditResult.error?.includes("insuffisants")) {
              creditsExhausted = true;
              console.error(`❌ Crédits réellement épuisés (${creditResult.error}) — arrêt à ${regenerated}/${tasks.length}.`);
            } else {
              console.warn(`⚠️  ${task.prospect.name} (step ${task.stepId}) — échec crédit non-exhaustif, ignoré: ${creditResult.error}`);
            }
            return;
          }
        }

        try {
          const result = await personalizeEmail({
            prospect: task.prospect,
            stepTemplate: task.template,
            mode,
            sender,
            ourOffer,
            signature: signature?.content,
            researchCache,
            linkedInPostsCache,
            linkedInProfileCache,
            sectorNews,
          });

          // Re-vérifie qu'on n'écrit pas à nouveau un contenu brut en base.
          if (isUnresolved(result.content) || isUnresolved(result.subject)) {
            console.warn(`⚠️  ${task.prospect.name} (step ${task.stepId}) — toujours non résolu après régénération, step laissé en l'état.`);
            return;
          }

          await prisma.sequenceStep.update({
            where: { id: task.stepId },
            data: {
              subject: result.subject,
              content: result.content,
              status: "PENDING",
              error: null,
              metadata: {
                personalizationScore: result.personalizationScore,
                personalizationMode: result.mode,
                personalizedAt: new Date().toISOString(),
                regeneratedAfterIncident: true,
              },
            },
          });
          regenerated++;
          if (regenerated % 20 === 0) console.log(`  ... ${regenerated}/${tasks.length}`);
        } catch (err) {
          console.error(`❌ Erreur step ${task.stepId} (${task.prospect.name}):`, err);
        }
      })
    );
  }

  console.log(`\n✅ Terminé — ${regenerated}/${tasks.length} step(s) régénéré(s).\n`);
  await prisma.$disconnect();
}

main().catch(async (e) => {
  console.error("❌ Erreur :", e);
  await prisma.$disconnect();
  process.exit(1);
});
