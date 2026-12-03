/**
 * 📰 Veille sectorielle OF/Qualiopi — actualité + réglementation.
 *
 * Signal PARTAGÉ (pas par workspace/prospect) : la même actualité ou
 * réglementation s'applique à tous les prospects du secteur organismes de
 * formation. Synchronisé par un cron quotidien (`sync-sector-signals.ts`)
 * plutôt que recherché à chaque personnalisation d'email — `getRelevantSectorNews`
 * est une simple lecture DB, zéro appel Serper au moment de la personnalisation.
 */

import { prisma } from "@/lib/prisma";
import { searchGoogleNews } from "@/lib/ai/serper";

const QUERIES: Array<{ q: string; category: "news" | "regulation" }> = [
  { q: `Qualiopi nouvelle réglementation ${new Date().getFullYear()}`, category: "regulation" },
  { q: "France Compétences changement règles formation", category: "regulation" },
  { q: "formation professionnelle actualité DGEFP", category: "news" },
  { q: "organisme de formation actualité secteur", category: "news" },
];

const PRUNE_AFTER_MS = 60 * 24 * 60 * 60 * 1000; // 60 jours

function parseSerperDate(date: string | undefined): Date | null {
  if (!date) return null;
  const parsed = new Date(date);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export async function syncSectorSignals(): Promise<{ upserted: number; pruned: number }> {
  let upserted = 0;

  for (const { q, category } of QUERIES) {
    const results = await searchGoogleNews(q, 5).catch(() => []);
    for (const r of results.slice(0, 3)) {
      if (!r.link || !r.title) continue;
      try {
        await prisma.sectorSignal.upsert({
          where: { url: r.link },
          update: { title: r.title, summary: r.snippet ?? null, category, sourceQuery: q },
          create: {
            url: r.link,
            title: r.title,
            summary: r.snippet ?? null,
            category,
            sourceQuery: q,
            publishedAt: parseSerperDate(r.date),
          },
        });
        upserted++;
      } catch {
        // Best-effort — un item en échec ne doit pas bloquer les autres
      }
    }
  }

  const pruned = await prisma.sectorSignal.deleteMany({
    where: { fetchedAt: { lt: new Date(Date.now() - PRUNE_AFTER_MS) } },
  });

  return { upserted, pruned: pruned.count };
}

export async function getRelevantSectorNews(limit = 2) {
  return prisma.sectorSignal.findMany({
    orderBy: [{ publishedAt: "desc" }, { fetchedAt: "desc" }],
    take: limit,
  });
}
