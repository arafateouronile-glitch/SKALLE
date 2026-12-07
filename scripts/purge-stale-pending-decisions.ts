/**
 * Marque REJECTED (pas supprimé) les AgentDecision PENDING de plus de 30 jours
 * pour un workspace précis — purge le backlog non traité sans perdre l'historique.
 * Usage:
 *   tsx scripts/purge-stale-pending-decisions.ts user@example.com
 */

import prisma from "../src/lib/prisma";

const emailArg = process.argv[2];

async function main() {
  if (!emailArg) {
    console.error("❌ Usage: tsx scripts/purge-stale-pending-decisions.ts user@example.com");
    await prisma.$disconnect();
    process.exit(1);
  }

  const workspace = await prisma.workspace.findFirst({
    where: { user: { email: emailArg } },
    select: { id: true, name: true },
  });

  if (!workspace) {
    console.log(`❌ Aucun workspace trouvé pour ${emailArg}.`);
    await prisma.$disconnect();
    return;
  }

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const stale = await prisma.agentDecision.findMany({
    where: { workspaceId: workspace.id, status: "PENDING", createdAt: { lt: thirtyDaysAgo } },
    select: { id: true, result: true },
  });

  console.log(`\n🧹 "${workspace.name}" (${emailArg}) — ${stale.length} décision(s) PENDING de plus de 30 jours\n`);

  for (const d of stale) {
    const existingResult = (d.result as Record<string, unknown>) ?? {};
    await prisma.agentDecision.update({
      where: { id: d.id },
      data: {
        status: "REJECTED",
        result: {
          ...existingResult,
          autoExpired: true,
          autoExpiredAt: new Date().toISOString(),
          reason: "Non traitée après 30 jours — purge automatique",
        },
      },
    });
  }

  const remainingPending = await prisma.agentDecision.count({
    where: { workspaceId: workspace.id, status: "PENDING" },
  });

  console.log(`✅ Terminé. Décisions PENDING restantes : ${remainingPending}\n`);
  await prisma.$disconnect();
}

main().catch(async (e) => {
  console.error("❌ Erreur :", e);
  await prisma.$disconnect();
  process.exit(1);
});
