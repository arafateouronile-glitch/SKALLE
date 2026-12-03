/**
 * 📰 Sync quotidien de la veille sectorielle OF/Qualiopi (actualité +
 * réglementation) → cache local `SectorSignal`.
 *
 * Contrairement au registre Qualiopi (~37 Mo, hebdomadaire), il s'agit ici de
 * 4 requêtes Serper légères — un rythme quotidien est peu coûteux et garde
 * les accroches d'email plus fraîches.
 */

import { inngest } from "../client";
import { syncSectorSignals } from "@/lib/services/sales/sector-signals";

export const syncSectorSignalsDaily = inngest.createFunction(
  {
    id: "sync-sector-signals-daily",
    name: "Sync OF/Qualiopi Sector Signals (Serper) - Daily",
    retries: 1,
  },
  { cron: "0 4 * * *" }, // 4h chaque jour — décalé du sync Qualiopi (lundi 3h)
  async ({ step, logger }) => {
    const result = await step.run("sync-sector-signals", () => syncSectorSignals());
    logger.info(`Sector Signals — ${result.upserted} signaux synchronisés, ${result.pruned} supprimés (>60j)`);
    return result;
  }
);

// ─── Manual trigger (test / rattrapage) ──────────────────────────────────────

export const syncSectorSignalsManual = inngest.createFunction(
  { id: "sync-sector-signals-manual", name: "Sync Sector Signals - Déclenchement manuel", retries: 1 },
  { event: "sector-signals/sync.trigger" },
  async ({ step, logger }) => {
    const result = await step.run("sync-sector-signals", () => syncSectorSignals());
    logger.info(`Sector Signals (manuel) — ${result.upserted} signaux, ${result.pruned} supprimés`);
    return result;
  }
);
