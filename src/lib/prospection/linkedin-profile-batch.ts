/**
 * Préchargement par lots du profil LinkedIn complet (About, expériences,
 * formation) via l'actor Apify `harvestapi/linkedin-profile-scraper` —
 * complémentaire de `linkedin-posts-batch.ts` (même éditeur, actor différent,
 * champ d'entrée différent : `urls` au lieu de `targetUrls`).
 *
 * Ne cible QUE les prospects sans donnée déjà disponible gratuitement via
 * l'extension Chrome (`enrichmentData.linkedIn.about`) — évite de payer deux
 * fois la même information.
 */

import { runApifyActor } from "@/lib/services/social/viral-monitor";
import type { LinkedInExperience } from "./prospect-researcher";

export interface LinkedInProfileSignal {
  about: string | null;
  experiences: LinkedInExperience[];
}

const BATCH_SIZE = 6; // taille prudente, non documentée pour cet actor (contrairement à "posts")

interface RawHarvestProfile {
  about?: string;
  linkedinUrl?: string;
  publicIdentifier?: string;
  experience?: Array<{
    position?: string;
    companyName?: string;
    description?: string | null;
  }>;
}

function hasUsableLinkedInUrl(url?: string | null): url is string {
  return !!url && !url.includes("linkedin.com/company/") && !url.includes("/search/results/");
}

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

function mapItemsToProspects(
  items: RawHarvestProfile[],
  chunk: Array<{ id: string; linkedInUrl?: string | null }>,
  result: Map<string, LinkedInProfileSignal>
): void {
  const slugToProspectId = new Map<string, string>();
  for (const p of chunk) {
    const slug = linkedInSlug(p.linkedInUrl);
    if (slug) slugToProspectId.set(slug, p.id);
  }

  let unmatched = 0;
  for (const item of items) {
    const fallbackIdentifier = (item.publicIdentifier || "").toLowerCase();
    const slug = linkedInSlug(item.linkedinUrl) ?? (fallbackIdentifier || null);
    const prospectId = slug ? slugToProspectId.get(slug) : undefined;
    if (!prospectId) {
      unmatched++;
      continue;
    }

    result.set(prospectId, {
      about: item.about?.trim() || null,
      experiences: (item.experience ?? [])
        .filter((e) => e.position && e.companyName)
        .slice(0, 3)
        .map((e) => ({
          title: e.position!,
          company: e.companyName!,
          description: e.description ?? null,
        })),
    });
  }

  if (unmatched > 0 && items.length > 0) {
    console.warn(
      `[linkedin-profile-batch] ${unmatched} profil(s) Apify non rattaché(s) à un prospect — clés brutes du premier item:`,
      Object.keys(items[0] ?? {})
    );
  }
}

export async function prefetchLinkedInProfiles(
  prospects: Array<{
    id: string;
    linkedInUrl?: string | null;
    enrichmentData?: Record<string, unknown> | null;
  }>
): Promise<Map<string, LinkedInProfileSignal>> {
  const result = new Map<string, LinkedInProfileSignal>();
  if (!process.env.APIFY_API_TOKEN) return result;

  // Seulement les prospects sans donnée extension déjà disponible gratuitement.
  const needsProfile = prospects.filter((p) => {
    if (!hasUsableLinkedInUrl(p.linkedInUrl)) return false;
    const liEnrich = (p.enrichmentData?.linkedIn ?? null) as { about?: string | null } | null;
    return !liEnrich?.about;
  });
  if (needsProfile.length === 0) return result;

  const chunks: Array<typeof needsProfile> = [];
  for (let i = 0; i < needsProfile.length; i += BATCH_SIZE) {
    chunks.push(needsProfile.slice(i, i + BATCH_SIZE));
  }

  const settled = await Promise.allSettled(
    chunks.map(async (chunk) => {
      const items = await runApifyActor<RawHarvestProfile>("harvestapi~linkedin-profile-scraper", {
        urls: chunk.map((p) => p.linkedInUrl),
        // Valeur exacte exigée par l'actor (confirmé en test réel) — on ne
        // paie pas la recherche d'email ($10/1k), on ne s'en sert pas ici.
        profileScraperMode: "Profile details no email ($4 per 1k)",
      });
      return { items, chunk };
    })
  );

  for (const run of settled) {
    if (run.status !== "fulfilled") {
      console.warn("[linkedin-profile-batch] Un lot Apify a échoué:", run.reason);
      continue;
    }
    mapItemsToProspects(run.value.items, run.value.chunk, result);
  }

  return result;
}
