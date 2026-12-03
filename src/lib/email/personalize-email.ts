/**
 * 🎯 Email Personalization Dispatcher
 *
 * Route vers la personnalisation AI (OpenAI) ou template selon la config.
 */

import {
  applyTemplate,
  buildVariablesFromProspect,
  type StepTemplate,
} from "./template-personalization";
import type { ResearchResult } from "@/lib/prospection/email-personalization";
import type { LinkedInPostSignal } from "@/lib/prospection/linkedin-posts-batch";
import type { LinkedInProfileSignal } from "@/lib/prospection/linkedin-profile-batch";
import type { SectorSignal } from "@prisma/client";

// ═══════════════════════════════════════════════════════════════════════════
// 📊 TYPES
// ═══════════════════════════════════════════════════════════════════════════

export interface PersonalizeParams {
  prospect: {
    id: string;
    name: string;
    email?: string | null;
    company: string;
    jobTitle?: string | null;
    industry?: string | null;
    location?: string | null;
    linkedInUrl?: string | null;
    enrichmentData?: unknown;
  };
  stepTemplate: StepTemplate;
  mode: "ai" | "template";
  sender: { name: string; email: string; company: string };
  ourOffer?: string;
  /** `workspace.signature` — déjà configurable et utilisée pour les messages
   * CSO (LinkedIn/email), jamais branchée ici jusqu'ici : les emails de
   * campagne ne se signaient que d'un prénom nu, sans bloc de signature. */
  signature?: string | null;
  /** Mémoïsation de la recherche prospect partagée entre les appels d'un même
   * cycle de personnalisation — cf. `email-personalization.ts`. */
  researchCache?: Map<string, Promise<ResearchResult>>;
  /** Préchargés une fois par cycle de campagne (pas par step/appel) — cf.
   * `campaign-lifecycle.ts`. */
  linkedInPostsCache?: Map<string, LinkedInPostSignal[]>;
  linkedInProfileCache?: Map<string, LinkedInProfileSignal>;
  sectorNews?: SectorSignal[];
}

export interface PersonalizedResult {
  subject: string;
  content: string;
  personalizationScore: number;
  mode: "ai" | "template";
}

// ═══════════════════════════════════════════════════════════════════════════
// 🔍 DÉTECTION AI
// ═══════════════════════════════════════════════════════════════════════════

export function hasAIPersonalization(): boolean {
  return !!(process.env.ANTHROPIC_API_KEY || process.env.OPENAI_API_KEY);
}

/**
 * Ajoute le bloc de signature du workspace à la fin du contenu HTML — même
 * convention que `cso-agent.ts` pour les messages LinkedIn/email CSO
 * (signature en texte brut, ajoutée telle quelle plutôt que laissée à l'IA,
 * pour garantir qu'elle ressorte exactement comme configurée).
 */
function appendSignature(content: string, signature?: string | null): string {
  if (!signature?.trim()) return content;
  return `${content}\n<p>${signature.trim().replace(/\n/g, "<br/>")}</p>`;
}

// ═══════════════════════════════════════════════════════════════════════════
// 🏷️ CONTEXTE PRODUIT — Brand Voice + but de la campagne
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Construit le texte de contexte produit injecté comme `ourOffer` dans la
 * personnalisation IA — sans lui, le prompt ne contient aucune information
 * sur ce que l'entreprise vend réellement, et l'IA invente un pitch
 * générique. Lit défensivement `workspace.brandVoice` (clés `offer`,
 * `uniqueValue`, `targetResult`, `productFeatures`, `socialProof` — cf.
 * `brand-voice-enricher.ts`) et complète avec le but précis de cette
 * campagne (déjà demandé obligatoirement dans le wizard).
 */
export function buildProductContext(
  brandVoice: unknown,
  campaignGoal?: string | null
): string {
  const bv = (brandVoice ?? {}) as Record<string, unknown>;
  const lines = [
    bv.offer ? `Offre : ${bv.offer}` : null,
    bv.uniqueValue ? `Valeur unique : ${bv.uniqueValue}` : null,
    bv.targetResult ? `Résultat client recherché : ${bv.targetResult}` : null,
    Array.isArray(bv.productFeatures) && bv.productFeatures.length > 0
      ? `Fonctionnalités clés : ${bv.productFeatures.join(", ")}`
      : null,
    bv.socialProof ? `Preuve sociale : ${bv.socialProof}` : null,
    campaignGoal?.trim() ? `But précis de cette campagne : ${campaignGoal.trim()}` : null,
  ].filter(Boolean);

  return lines.length > 0 ? lines.join("\n") : "nos services";
}

// ═══════════════════════════════════════════════════════════════════════════
// 🎯 DISPATCHER
// ═══════════════════════════════════════════════════════════════════════════

export async function personalizeEmail(
  params: PersonalizeParams
): Promise<PersonalizedResult> {
  const {
    prospect,
    stepTemplate,
    mode,
    sender,
    ourOffer,
    signature,
    researchCache,
    linkedInPostsCache,
    linkedInProfileCache,
    sectorNews,
  } = params;

  // Mode AI : tenter la personnalisation OpenAI
  if (mode === "ai" && hasAIPersonalization()) {
    try {
      const { generatePersonalizedEmail } = await import(
        "@/lib/prospection/email-personalization"
      );

      const result = await generatePersonalizedEmail({
        prospect: {
          id: prospect.id,
          name: prospect.name,
          firstName: prospect.name.split(/\s+/)[0] || "",
          lastName: prospect.name.split(/\s+/).slice(1).join(" ") || "",
          email: prospect.email || "",
          company: prospect.company,
          jobTitle: prospect.jobTitle || "",
          location: prospect.location || "",
          industry: prospect.industry || "",
          linkedInUrl: prospect.linkedInUrl || "",
          timezone: "Europe/Paris",
          enrichmentData: prospect.enrichmentData,
        },
        sequenceStep: stepTemplate.stepNumber,
        ourOffer: ourOffer || "nos services",
        ourCompany: sender.company,
        senderName: sender.name,
        researchCache,
        linkedInPostsCache,
        linkedInProfileCache,
        sectorNews,
      });

      return {
        subject: result.subject,
        content: appendSignature(result.content, signature),
        personalizationScore: result.personalizationScore,
        mode: "ai",
      };
    } catch (error) {
      console.warn("[Personalize] AI failed, fallback to template:", error);
      // Fallback vers template
    }
  }

  // Mode Template : substitution de variables
  const variables = buildVariablesFromProspect(prospect, sender);
  const subject = applyTemplate(stepTemplate.subject, variables);
  const content = applyTemplate(stepTemplate.content, variables);

  // Score basé sur le nombre de variables effectivement remplacées
  const totalVars = (stepTemplate.content.match(/\{(\w+)\}/g) || []).length;
  const unreplaced = (content.match(/\{(\w+)\}/g) || []).length;
  const replacedRatio = totalVars > 0 ? (totalVars - unreplaced) / totalVars : 1;
  const score = Math.round(40 + replacedRatio * 30); // 40-70 range pour template

  return {
    subject,
    content: appendSignature(content, signature),
    personalizationScore: score,
    mode: "template",
  };
}
