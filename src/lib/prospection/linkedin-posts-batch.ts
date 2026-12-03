/**
 * Préchargement par lots des publications LinkedIn réelles d'un groupe de
 * prospects, via l'actor Apify `harvestapi~linkedin-profile-posts` — déjà
 * intégré dans ce repo pour une autre fonctionnalité (`viral-monitor.ts`,
 * "social veille"), ici réutilisé en mode `targetUrls` (profil précis) plutôt
 * qu'en mode recherche par mots-clés.
 *
 * L'actor traite plusieurs profils par run (6, selon sa doc) — on regroupe
 * donc les prospects par lots plutôt que de lancer un run par prospect
 * (coût/latence). Appelé UNE FOIS par cycle de lancement de campagne (pas par
 * step), dédupliqué par prospect — cf. `campaign-lifecycle.ts`.
 */

import { runApifyActor } from "@/lib/services/social/viral-monitor";

export interface LinkedInPostSignal {
  content: string;
  postedAt: string | null;
  likes: number;
  comments: number;
}

const BATCH_SIZE = 6;
const DEFAULT_MAX_POSTS_PER_PROFILE = 5;

interface RawHarvestPost {
  content?: string;
  text?: string;
  postedAt?: { date?: string; postedAgoText?: string } | string;
  engagement?: { likes?: number; comments?: number };
  likes?: number;
  comments?: number;
  author?: {
    linkedinUrl?: string;
    publicIdentifier?: string;
    universalName?: string;
  };
  authorLinkedinUrl?: string;
  authorUrl?: string;
}

function hasUsableLinkedInUrl(url?: string | null): url is string {
  return !!url && !url.includes("linkedin.com/company/") && !url.includes("/search/results/");
}

/** Normalise une URL de profil LinkedIn pour comparaison (slug uniquement). */
function linkedInSlug(url: string | null | undefined): string | null {
  if (!url) return null;
  const match = url.match(/linkedin\.com\/in\/([^/?]+)/i);
  if (!match) return null;
  // L'URL renvoyée par Apify (item.author.linkedinUrl) encode les accents
  // (%C3%A9...) alors que le linkedInUrl stocké en base est en clair — sans
  // décodage, deux slugs identiques ne matchent jamais pour les noms accentués.
  try {
    return decodeURIComponent(match[1]).toLowerCase();
  } catch {
    return match[1].toLowerCase();
  }
}

function extractPostedAt(raw: RawHarvestPost): string | null {
  if (typeof raw.postedAt === "string") return raw.postedAt;
  return raw.postedAt?.date ?? null;
}

function mapItemsToProspects(
  items: RawHarvestPost[],
  chunk: Array<{ id: string; linkedInUrl?: string | null }>,
  result: Map<string, LinkedInPostSignal[]>,
  maxPostsPerProfile: number
): void {
  const slugToProspectId = new Map<string, string>();
  for (const p of chunk) {
    const slug = linkedInSlug(p.linkedInUrl);
    if (slug) slugToProspectId.set(slug, p.id);
  }

  let unmatched = 0;
  for (const item of items) {
    const authorUrl =
      item.author?.linkedinUrl ?? item.authorLinkedinUrl ?? item.authorUrl ?? null;
    const fallbackIdentifier = (item.author?.publicIdentifier || item.author?.universalName || "").toLowerCase();
    const authorSlug = linkedInSlug(authorUrl) ?? (fallbackIdentifier || null);

    const prospectId = authorSlug ? slugToProspectId.get(authorSlug) : undefined;
    if (!prospectId) {
      unmatched++;
      continue;
    }

    const content = (item.content ?? item.text ?? "").trim();
    if (!content) continue;

    const existing = result.get(prospectId) ?? [];
    if (existing.length >= maxPostsPerProfile) continue;
    existing.push({
      content,
      postedAt: extractPostedAt(item),
      likes: item.engagement?.likes ?? item.likes ?? 0,
      comments: item.engagement?.comments ?? item.comments ?? 0,
    });
    result.set(prospectId, existing);
  }

  if (unmatched > 0 && items.length > 0) {
    console.warn(
      `[linkedin-posts-batch] ${unmatched} post(s) Apify non rattaché(s) à un prospect — clés brutes du premier item:`,
      Object.keys(items[0] ?? {})
    );
  }
}

export async function prefetchLinkedInPosts(
  prospects: Array<{ id: string; linkedInUrl?: string | null }>,
  opts?: { maxPostsPerProfile?: number; postedLimit?: "24h" | "week" | "month" }
): Promise<Map<string, LinkedInPostSignal[]>> {
  const result = new Map<string, LinkedInPostSignal[]>();
  if (!process.env.APIFY_API_TOKEN) return result;

  const usable = prospects.filter((p) => hasUsableLinkedInUrl(p.linkedInUrl));
  if (usable.length === 0) return result;

  const maxPostsPerProfile = opts?.maxPostsPerProfile ?? DEFAULT_MAX_POSTS_PER_PROFILE;

  const chunks: Array<typeof usable> = [];
  for (let i = 0; i < usable.length; i += BATCH_SIZE) {
    chunks.push(usable.slice(i, i + BATCH_SIZE));
  }

  const settled = await Promise.allSettled(
    chunks.map(async (chunk) => {
      const items = await runApifyActor<RawHarvestPost>("harvestapi~linkedin-profile-posts", {
        targetUrls: chunk.map((p) => p.linkedInUrl),
        maxPosts: maxPostsPerProfile,
        postedLimit: opts?.postedLimit ?? "month",
        includeReposts: false,
        includeQuotePosts: false,
        scrapeReactions: false,
        scrapeComments: false,
      });
      return { items, chunk };
    })
  );

  for (const run of settled) {
    if (run.status !== "fulfilled") {
      console.warn("[linkedin-posts-batch] Un lot Apify a échoué:", run.reason);
      continue;
    }
    mapItemsToProspects(run.value.items, run.value.chunk, result, maxPostsPerProfile);
  }

  return result;
}
