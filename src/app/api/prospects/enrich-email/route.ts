/**
 * POST /api/prospects/enrich-email
 *
 * Cherche l'email d'un prospect via Dropcontact (prénom + nom + société).
 * Met à jour le prospect en DB si trouvé.
 *
 * Body: { prospectId }
 */

import { type NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { enrichWithDropcontact } from "@/lib/prospection/auto-enrichment";

export const dynamic = "force-dynamic";
// Dropcontact (soumission + polling) peut prendre jusqu'à ~30s, contre une
// réponse quasi instantanée pour Apollo — marge portée à 45s en conséquence.
export const maxDuration = 45;

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }

  const { prospectId } = (await req.json()) as { prospectId: string };
  if (!prospectId) return NextResponse.json({ error: "prospectId requis" }, { status: 400 });

  const workspaces = await prisma.workspace.findMany({
    where: { userId: session.user.id },
    select: { id: true },
  });
  const workspaceIds = workspaces.map((w) => w.id);

  const prospect = await prisma.prospect.findFirst({
    where: { id: prospectId, workspaceId: { in: workspaceIds } },
    select: {
      id: true, name: true, company: true, email: true,
      linkedInUrl: true, enrichmentData: true, workspaceId: true,
    },
  });

  if (!prospect) return NextResponse.json({ error: "Prospect introuvable" }, { status: 404 });

  // Déjà un email réel
  if (prospect.email && !prospect.email.includes("@discovery.skalle")) {
    return NextResponse.json({ ok: true, email: prospect.email, alreadyHad: true });
  }

  if (!process.env.DROPCONTACT_API_KEY) {
    return NextResponse.json({ error: "Clé Dropcontact non configurée (DROPCONTACT_API_KEY)" }, { status: 422 });
  }

  const enriched = await enrichWithDropcontact({
    id: prospect.id,
    name: prospect.name,
    company: prospect.company,
    email: null,
    workspaceId: prospect.workspaceId,
    linkedInUrl: prospect.linkedInUrl,
  });

  if (!enriched.enriched || !enriched.email) {
    return NextResponse.json({ ok: false, found: false });
  }

  const emailStatus = enriched.emailVerified ? "VERIFIED" : "CATCH_ALL";
  const ed = (prospect.enrichmentData ?? {}) as Record<string, unknown>;
  await prisma.prospect.update({
    where: { id: prospectId },
    data: {
      email: enriched.email,
      emailVerified: !!enriched.emailVerified,
      emailStatus,
      linkedInUrl: enriched.linkedInUrl ?? prospect.linkedInUrl,
      enrichmentData: {
        ...ed,
        dropcontact: {
          ...(ed.dropcontact as Record<string, unknown> | undefined ?? {}),
          email: enriched.email,
          emailStatus,
          enrichedAt: new Date().toISOString(),
        },
      },
    },
  });

  return NextResponse.json({ ok: true, found: true, email: enriched.email, emailStatus });
}
