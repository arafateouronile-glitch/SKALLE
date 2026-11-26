/**
 * Prospect Researcher — collecte des signaux réels sur chaque prospect
 * avant la génération de messages.
 *
 * Sources :
 * - Serper (news entreprise, offres d'emploi, LinkedIn posts)
 * - linkedinProfileTool (headline, about, activité récente)
 * - Inférence IA sur les signaux collectés
 */

import { searchGoogle, searchGoogleMaps, searchGoogleReviews } from "@/lib/ai/serper";
import { linkedinProfileTool } from "@/lib/ai/tools";
import { getClaude } from "@/lib/ai/langchain";
import { SystemMessage, HumanMessage } from "@langchain/core/messages";
import type { LinkedInPostSignal } from "./linkedin-posts-batch";
import type { LinkedInProfileSignal } from "./linkedin-profile-batch";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface LinkedInExperience {
  title: string;
  company: string;
  description: string | null;
}

export interface ProspectInput {
  id: string;
  name: string;
  company: string;
  jobTitle?: string | null;
  linkedInUrl?: string | null;
  email?: string | null;
  location?: string | null;
  notes?: string | null;
  intentScore?: number | null;
  source?: string | null;
  enrichmentData?: Record<string, unknown> | null;
}

export interface ProspectResearch {
  // Company triggers (les plus puissants pour l'icebreaker)
  companyTrigger: string | null;
  companyStage: string;
  hiringSignals: string[];
  recentNews: string[];
  techStack: string[];

  // Person triggers
  linkedInHeadline: string | null;
  linkedInAbout: string | null;           // Section "À propos" complète (extension Chrome ou Apify profile-scraper)
  linkedInExperiences: LinkedInExperience[]; // Expériences (extension Chrome ou Apify profile-scraper)
  linkedInRecentPosts: LinkedInPostSignal[]; // Vrais posts récents (Apify linkedin-profile-posts), pas un proxy de snippets
  recentLinkedInActivity: string | null;
  jobTenure: string | null;
  recentJobChange: boolean;

  // Avis Google — texte réel (pas seulement la note moyenne), quand résolu
  googleReviews: Array<{ text: string; rating: number; author: string | null }>;

  // Derived intelligence
  topPainPoint: string;
  urgencySignal: string;
  icebreakerLine: string;
  suggestedAngle: "growth" | "efficiency" | "competitive" | "timing" | "pain";

  // Metadata
  researchedAt: string;
  confidence: "high" | "medium" | "low";
  serperUsed: boolean;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function extractJobTenure(notes: string | null): { tenure: string | null; recentChange: boolean } {
  if (!notes) return { tenure: null, recentChange: false };
  const match = notes.match(/(\d+)\s*(mois|an)/i);
  if (match) {
    const months = match[2].toLowerCase().startsWith("an")
      ? parseInt(match[1]) * 12
      : parseInt(match[1]);
    return {
      tenure: match[0],
      recentChange: months <= 9,
    };
  }
  return { tenure: null, recentChange: false };
}

function inferPainPoint(jobTitle: string, companyStage: string, hiringSignals: string[]): string {
  const title = jobTitle.toLowerCase();
  const isHiring = hiringSignals.length > 0;

  // Formation / Qualiopi sector
  if (
    title.includes("organisme de formation") || title.includes("qualiopi") ||
    title.includes(" cfa") || title.includes("formateur") ||
    title.includes("bpf") || title.includes("nda ") ||
    (title.includes("formation") && (title.includes("gérant") || title.includes("directeur") || title.includes("dirigeant") || title.includes("responsable")))
  ) {
    if (title.includes("consultant") || title.includes("assistante") || title.includes("freelance") || title.includes("prestataire") || title.includes("bras droit") || title.includes("accompagnat")) {
      return "gérer la conformité Qualiopi de plusieurs clients OF (BPF, NDA, émargements) en perdant des heures sur chaque dossier";
    }
    if (isHiring) return "absorber la croissance du volume de stagiaires sans exploser la charge administrative Qualiopi";
    return "éliminer la charge administrative (BPF, NDA, feuilles d'émargement, piste d'audit) pour se concentrer sur la pédagogie";
  }
  if (title.includes("cmo") || title.includes("marketing") || title.includes("growth")) {
    if (isHiring) return "scaler l'acquisition sans diluer la qualité des leads";
    return "prouver le ROI marketing et générer plus de pipeline qualifié";
  }
  if (title.includes("ceo") || title.includes("président") || title.includes("founder")) {
    if (companyStage.includes("levée") || companyStage.includes("série")) {
      return "accélérer la croissance et tenir les objectifs post-levée pour les investisseurs";
    }
    return "générer un pipeline commercial prévisible et réduire le cycle de vente";
  }
  if (title.includes("sales") || title.includes("commercial") || title.includes("cro")) {
    return "augmenter le taux de conversion et réduire le temps de cycle de vente";
  }
  if (title.includes("cto") || title.includes("tech") || title.includes("engineer")) {
    return "livrer plus vite sans sacrifier la qualité et gérer la dette technique";
  }
  if (title.includes("cfo") || title.includes("finance")) {
    return "optimiser les coûts d'acquisition et améliorer le retour sur investissement commercial";
  }
  return "gagner en efficacité et obtenir des résultats mesurables plus rapidement";
}

// ─── Main Research Function ───────────────────────────────────────────────────

export async function researchProspect(
  prospect: ProspectInput,
  options?: {
    /** Posts LinkedIn réels déjà préchargés par lots pour ce prospect — cf.
     * `prefetchLinkedInPosts` (`linkedin-posts-batch.ts`), appelé une fois par
     * cycle de campagne, pas ici (un run Apify par prospect serait trop lent/coûteux). */
    linkedInPosts?: LinkedInPostSignal[];
    /** About/expériences réels déjà préchargés — cf. `prefetchLinkedInProfiles`
     * (`linkedin-profile-batch.ts`), seulement pour les prospects sans donnée
     * extension Chrome déjà disponible. */
    linkedInProfile?: LinkedInProfileSignal;
  }
): Promise<ProspectResearch> {
  const hasSerper = !!process.env.SERPER_API_KEY;
  const companyName = prospect.company?.trim() || "";
  const personName = prospect.name?.trim() || "";
  const jobTitle = prospect.jobTitle || "";

  // ── 0. Pre-enriched data from Chrome extension (highest priority) ────────────
  const liEnrich = (prospect.enrichmentData?.linkedIn ?? null) as {
    headline?: string | null;
    about?: string | null;
    experiences?: LinkedInExperience[];
  } | null;

  let companyTrigger: string | null = null;
  let hiringSignals: string[] = [];
  let recentNews: string[] = [];
  let techStack: string[] = [];
  let linkedInHeadline: string | null = liEnrich?.headline ?? null;
  // Priorité : extension Chrome (gratuit) > profil Apify préchargé (payant) > rien
  let linkedInAbout: string | null = liEnrich?.about ?? options?.linkedInProfile?.about ?? null;
  let linkedInExperiences: LinkedInExperience[] =
    liEnrich?.experiences?.length ? liEnrich.experiences : options?.linkedInProfile?.experiences ?? [];
  const linkedInRecentPosts: LinkedInPostSignal[] = options?.linkedInPosts ?? [];
  let recentLinkedInActivity: string | null = linkedInRecentPosts[0]?.content ?? null;
  let serperUsed = false;
  let googleReviews: ProspectResearch["googleReviews"] = [];

  // ── 1. Company news + hiring signals via Serper ──────────────────────────────
  if (hasSerper && companyName) {
    try {
      // Funding / news
      const year = new Date().getFullYear();
      const newsResults = await searchGoogle(
        `"${companyName}" levée fonds financement recrutement ${year - 1} ${year}`,
        5
      );
      serperUsed = true;

      for (const r of newsResults) {
        const snippet = (r.snippet ?? "").toLowerCase();
        const title = (r.title ?? "").toLowerCase();

        // Funding detection
        if (
          snippet.includes("lève") || snippet.includes("levée") || snippet.includes("financement") ||
          snippet.includes("série") || snippet.includes("million") || snippet.includes("fundrais") ||
          title.includes("lève") || title.includes("levée") || title.includes("série")
        ) {
          const amountMatch = (r.snippet ?? "").match(/(\d+[\s,.]?\d*)\s*(millions?|M€|M\$|€|k€)/i);
          const serieMatch = (r.snippet ?? "").match(/[Ss]érie?\s*[A-D]/);
          if (amountMatch || serieMatch) {
            companyTrigger = `${r.title?.slice(0, 120)}`;
            break;
          }
        }

        // Hiring signals
        if (
          snippet.includes("recrute") || snippet.includes("recrutement") ||
          snippet.includes("hiring") || title.includes("recrute")
        ) {
          hiringSignals.push(r.title?.slice(0, 80) ?? "Recrutements actifs");
        }

        recentNews.push(r.title?.slice(0, 100) ?? "");
      }

      // Tech stack via job description keywords
      const jobResults = await searchGoogle(
        `${companyName} stack technique ingénieur développeur offre emploi`,
        3
      );
      const techKeywords = [
        "React", "Next.js", "Python", "Salesforce", "HubSpot", "Pipedrive",
        "Stripe", "AWS", "TypeScript", "Node.js", "PostgreSQL", "Notion",
      ];
      const allJobText = jobResults.map((r) => r.snippet ?? "").join(" ");
      techStack = techKeywords.filter((t) =>
        allJobText.toLowerCase().includes(t.toLowerCase())
      );
    } catch {
      // Serper optional — continue without
    }

    // Avis Google — résolution du lieu via Maps (déjà utilisé ailleurs dans
    // ce repo pour local-radar), puis tentative sur l'endpoint reviews de
    // Serper (non documenté publiquement — dégrade silencieusement si
    // indisponible, aucun fallback payant branché derrière, cf. plan).
    try {
      const places = await searchGoogleMaps(
        `${companyName} ${prospect.location ?? ""}`.trim(),
        3
      );
      const normalizedCompany = companyName.toLowerCase();
      const match =
        places.find((p) => p.title?.toLowerCase().includes(normalizedCompany) || normalizedCompany.includes(p.title?.toLowerCase() ?? "\u0000")) ??
        places[0];
      if (match?.placeId) {
        const reviews = await searchGoogleReviews(match.placeId);
        if (reviews?.length) {
          googleReviews = reviews
            .filter((r) => r.snippet)
            .slice(0, 5)
            .map((r) => ({
              text: r.snippet!.slice(0, 300),
              rating: r.rating ?? 0,
              author: r.user?.name ?? null,
            }));
        }
      }
    } catch {
      // Avis Google optionnels — continue sans
    }
  }

  // ── 2. LinkedIn profile via existing tool ─────────────────────────────────
  // Skip empty strings, company pages, and fake LinkedIn search result URLs (legacy data)
  if (
    prospect.linkedInUrl &&
    !prospect.linkedInUrl.includes("linkedin.com/company/") &&
    !prospect.linkedInUrl.includes("/search/results/")
  ) {
    try {
      const raw = await linkedinProfileTool.func({
        linkedinUrl: prospect.linkedInUrl,
        fullName: personName,
        company: companyName,
      } as Parameters<typeof linkedinProfileTool.func>[0]);

      const data = JSON.parse(raw as string) as {
        headline?: string;
        about?: string;
        recentPosts?: Array<{ text?: string; content?: string }>;
        error?: string;
      };

      if (!data.error) {
        linkedInHeadline = data.headline ?? null;
        // Ne sert que de repli si aucun vrai post Apify n'a déjà été préchargé
        // (ce chemin est un proxy faible — snippets Google, pas le texte réel
        // du post — cf. commentaire sur `recentPosts` plus haut dans ce fichier).
        if (!recentLinkedInActivity) {
          const latestPost = data.recentPosts?.[0];
          if (latestPost) {
            const postText = (latestPost.text ?? latestPost.content ?? "").slice(0, 150);
            if (postText.length > 20) recentLinkedInActivity = postText;
          }
        }
      }
    } catch {
      // LinkedIn optional
    }
  }

  // ── 3. Infer tenure from notes / source ──────────────────────────────────
  const { tenure, recentChange } = extractJobTenure(prospect.notes ?? null);

  // ── 4. Determine company stage ───────────────────────────────────────────
  let companyStage = "PME établie";
  if (companyTrigger) {
    if (companyTrigger.toLowerCase().includes("série a") || companyTrigger.toLowerCase().includes("seed")) {
      companyStage = "startup en hypercroissance post-levée";
    } else if (companyTrigger.toLowerCase().includes("série b") || companyTrigger.toLowerCase().includes("série c")) {
      companyStage = "scale-up en phase d'accélération";
    }
  } else if (hiringSignals.length >= 2) {
    companyStage = "entreprise en forte expansion";
  }

  // ── 5. Derive pain point + urgency ──────────────────────────────────────
  const topPainPoint = inferPainPoint(jobTitle, companyStage, hiringSignals);

  let urgencySignal = "fenêtre d'opportunité standard";
  if (companyTrigger) urgencySignal = "post-levée = pression investisseurs pour la croissance";
  else if (recentChange) urgencySignal = "nouveau dans ce rôle (3-9 mois) = période idéale pour adopter de nouveaux outils";
  else if (hiringSignals.length > 0) urgencySignal = "recrutement actif = croissance en cours, besoin de solutions scalables";

  // ── 6. Confidence score ──────────────────────────────────────────────────
  let confidence: "high" | "medium" | "low" = "low";
  if (companyTrigger && linkedInHeadline) confidence = "high";
  else if (companyTrigger || linkedInHeadline || hiringSignals.length > 0) confidence = "medium";

  // ── 7. Suggested angle ───────────────────────────────────────────────────
  let suggestedAngle: ProspectResearch["suggestedAngle"] = "pain";
  if (companyTrigger) suggestedAngle = "timing";
  else if (recentChange) suggestedAngle = "timing";
  else if (hiringSignals.length > 0) suggestedAngle = "growth";
  else if (recentLinkedInActivity) suggestedAngle = "competitive";

  // ── 8. Icebreaker line (AI-generated when we have good signals) ──────────
  let icebreakerLine = `En tant que ${jobTitle} chez ${companyName}`;
  if (companyTrigger) {
    icebreakerLine = `J'ai vu l'annonce : ${companyTrigger.slice(0, 100)}`;
  } else if (recentLinkedInActivity) {
    icebreakerLine = `J'ai lu votre post sur "${recentLinkedInActivity.slice(0, 60)}…"`;
  } else if (hiringSignals[0]) {
    icebreakerLine = `J'ai remarqué que ${companyName} recrute activement en ce moment`;
  } else if (googleReviews[0]) {
    icebreakerLine = `J'ai vu un avis client récent sur ${companyName} : "${googleReviews[0].text.slice(0, 60)}…"`;
  } else if (prospect.source === "JOB_BOARD_SIGNAL") {
    icebreakerLine = `J'ai vu que ${companyName} cherche à renforcer son équipe`;
  }

  // ── 9. For high-confidence prospects, use Claude to craft a sharper icebreaker
  if (hasSerper && confidence !== "low" && (companyTrigger || recentLinkedInActivity)) {
    try {
      const llm = getClaude();
      const system = new SystemMessage({
        content: [{
          type: "text",
          text: `Tu es expert en cold outreach B2B. Tu dois écrire UNE seule phrase d'accroche (icebreaker) pour ouvrir un message LinkedIn.
Règles strictes :
- Max 140 caractères
- Commence par "J'ai vu", "J'ai lu", "En lisant", ou directement par le fait
- Très spécifique, jamais générique
- Pas de flatterie vide ("bravo pour votre succès")
- Retourne UNIQUEMENT la phrase, rien d'autre`,
          cache_control: { type: "ephemeral" },
        }],
      });
      const human = new HumanMessage(
        `Prospect : ${personName}, ${jobTitle} chez ${companyName}
Signal principal : ${companyTrigger ?? recentLinkedInActivity ?? hiringSignals[0]}
Écris l'icebreaker :`
      );
      const r = await llm.invoke([system, human]);
      const txt = (typeof r.content === "string" ? r.content : (r.content as Array<{ text?: string }>)[0]?.text ?? "").trim();
      if (txt.length > 10 && txt.length <= 200) icebreakerLine = txt;
    } catch { /* keep default */ }
  }

  return {
    companyTrigger,
    companyStage,
    hiringSignals: hiringSignals.slice(0, 3),
    recentNews: recentNews.filter(Boolean).slice(0, 4),
    techStack: techStack.slice(0, 5),
    linkedInHeadline,
    linkedInAbout,
    linkedInExperiences,
    linkedInRecentPosts,
    recentLinkedInActivity,
    googleReviews,
    jobTenure: tenure,
    recentJobChange: recentChange,
    topPainPoint,
    urgencySignal,
    icebreakerLine,
    suggestedAngle,
    researchedAt: new Date().toISOString(),
    confidence,
    serperUsed,
  };
}

/**
 * Batch — recherche en parallèle (max 3 concurrent pour éviter rate-limit)
 */
export async function researchProspectsBatch(
  prospects: ProspectInput[],
  maxConcurrent = 3,
  linkedInPostsByProspectId?: Map<string, LinkedInPostSignal[]>,
  linkedInProfileByProspectId?: Map<string, LinkedInProfileSignal>
): Promise<Map<string, ProspectResearch>> {
  const results = new Map<string, ProspectResearch>();

  for (let i = 0; i < prospects.length; i += maxConcurrent) {
    const batch = prospects.slice(i, i + maxConcurrent);
    const settled = await Promise.allSettled(
      batch.map((p) =>
        researchProspect(p, {
          linkedInPosts: linkedInPostsByProspectId?.get(p.id),
          linkedInProfile: linkedInProfileByProspectId?.get(p.id),
        })
      )
    );
    settled.forEach((r, idx) => {
      if (r.status === "fulfilled") {
        results.set(batch[idx].id, r.value);
      }
    });
  }

  return results;
}
