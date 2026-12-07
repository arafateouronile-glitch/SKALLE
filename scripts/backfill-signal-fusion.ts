/**
 * Backfill dedupKey/compositeScore pour les prospects créés avant l'introduction
 * de la fusion de signaux (Goskalle).
 * Usage:
 *   tsx scripts/backfill-signal-fusion.ts
 */

import prisma from "../src/lib/prisma";
import { fuseSignalsForWorkspace } from "../src/lib/services/sales/signal-fusion";

async function main() {
  const workspaces = await prisma.workspace.findMany({ select: { id: true, name: true } });

  console.log(`\n🧬 Backfill fusion de signaux pour ${workspaces.length} workspace(s):\n`);

  for (const ws of workspaces) {
    const { groupsFused, prospectsTouched } = await fuseSignalsForWorkspace(ws.id);
    console.log(`  "${ws.name}" → ${groupsFused} groupe(s), ${prospectsTouched} prospect(s) mis à jour`);
  }

  console.log("\n✅ Terminé !\n");
  await prisma.$disconnect();
}

main().catch(async (e) => {
  console.error("❌ Erreur :", e);
  await prisma.$disconnect();
  process.exit(1);
});
