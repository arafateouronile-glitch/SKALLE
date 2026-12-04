/**
 * POST /api/cso-agent/enrich-batch
 *
 * Enrichit automatiquement les prospects NEW sans email vérifié via Dropcontact.
 * Traité en parallèle (Promise.all) — contrairement à Apollo (réponse quasi
 * instantanée), chaque appel Dropcontact attend jusqu'à 30s (soumission +
 * polling), un traitement séquentiel dépasserait largement maxDuration.
 *
 * Body: { limit?, onlyNew?, workspaceId? }
 * - limit       : max prospects à traiter (défaut 15, max 25)
 * - onlyNew     : si true, seulement status=NEW (défaut true)
 * - workspaceId : si absent, utilise le workspace de la session
 */

import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { enrichWithDropcontact } from "@/lib/prospection/auto-enrichment";

export const maxDuration = 55;

// ─── Score calculation ────────────────────────────────────────────────────────

interface ScoringInput {
  email: string | null;
  emailVerified: boolean;
  emailStatus: string | null;
  linkedInUrl: string;
  jobTitle: string | null;
  company: string;
  location: string | null;
  personaId: string | null;
}

function computeScore(p: ScoringInput): { score: number; temperature: string } {
  let score = 0;

  // Email quality (0–40 pts) — most important signal
  if (p.email) {
    if (p.emailVerified || p.emailStatus === "VERIFIED") score += 40;
    else if (p.emailStatus === "CATCH_ALL") score += 25;
    else score += 10;
  }

  // LinkedIn URL present (0–15 pts)
  if (p.linkedInUrl) score += 15;

  // Job title enriched (0–10 pts)
  if (p.jobTitle) score += 10;

  // Location known (0–5 pts)
  if (p.location) score += 5;

  // Persona linked = ICP match confirmed (0–20 pts)
  if (p.personaId) score += 20;

  // Company always present, but record extra if non-trivial
  if (p.company && p.company.length > 2) score += 5;

  const capped = Math.min(score, 100);
  const temperature =
    capped >= 75 ? "HOT" : capped >= 50 ? "WARM" : "COLD";

  return { score: capped, temperature };
}

// ─── Route ────────────────────────────────────────────────────────────────────

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });

  const body = (await req.json()) as {
    limit?: number;
    onlyNew?: boolean;
    workspaceId?: string;
  };
  const {
    limit = 15,
    onlyNew = true,
    workspaceId: bodyWorkspaceId,
  } = body;

  const clampedLimit = Math.min(Math.max(1, limit), 25);

  // Resolve workspace
  const workspace = await prisma.workspace.findFirst({
    where: bodyWorkspaceId
      ? { id: bodyWorkspaceId, userId: session.user.id }
      : { userId: session.user.id },
    select: { id: true },
  });
  if (!workspace) return NextResponse.json({ error: "Workspace introuvable" }, { status: 404 });

  if (!process.env.DROPCONTACT_API_KEY) {
    return NextResponse.json({ error: "Clé Dropcontact non configurée (DROPCONTACT_API_KEY)" }, { status: 422 });
  }

  // Find prospects to enrich
  const prospects = await prisma.prospect.findMany({
    where: {
      workspaceId: workspace.id,
      ...(onlyNew ? { status: "NEW" } : {}),
      emailVerified: false,
      OR: [
        { email: null },
        // "verified" (historique Apollo) et "VERIFIED" (Dropcontact) coexistent.
        { emailStatus: { notIn: ["verified", "VERIFIED"] } },
      ],
    },
    select: {
      id: true,
      name: true,
      linkedInUrl: true,
      email: true,
      emailStatus: true,
      emailVerified: true,
      company: true,
      jobTitle: true,
      location: true,
      personaId: true,
    },
    orderBy: { createdAt: "desc" },
    take: clampedLimit,
  });

  if (prospects.length === 0) {
    return NextResponse.json({
      enriched: 0,
      emailsFound: 0,
      hotsDetected: 0,
      skipped: 0,
      message: "Aucun prospect à enrichir dans cette sélection",
    });
  }

  let enriched = 0;
  let emailsFound = 0;
  let hotsDetected = 0;
  let errors = 0;

  // En parallèle — contrairement à Apollo (réponse quasi instantanée), chaque
  // appel Dropcontact attend jusqu'à 30s (soumission + polling) ; un
  // traitement séquentiel dépasserait largement maxDuration.
  await Promise.all(
    prospects.map(async (p) => {
      try {
        const result = await enrichWithDropcontact({
          id: p.id,
          name: p.name,
          company: p.company,
          jobTitle: p.jobTitle,
          email: null,
          workspaceId: workspace.id,
          linkedInUrl: p.linkedInUrl,
        });

        const newEmail = result.email ?? p.email;
        const newEmailStatus = result.enriched ? (result.emailVerified ? "VERIFIED" : "CATCH_ALL") : p.emailStatus;
        const newEmailVerified = !!result.emailVerified;
        const newLinkedIn = result.linkedInUrl ?? p.linkedInUrl;

        const { score, temperature } = computeScore({
          email: newEmail,
          emailVerified: newEmailVerified,
          emailStatus: newEmailStatus,
          linkedInUrl: newLinkedIn ?? p.linkedInUrl,
          jobTitle: p.jobTitle,
          company: p.company,
          location: p.location,
          personaId: p.personaId,
        });

        await prisma.prospect.update({
          where: { id: p.id },
          data: {
            email: newEmail ?? undefined,
            emailVerified: newEmailVerified,
            emailStatus: newEmailStatus ?? undefined,
            linkedInUrl: newLinkedIn ?? p.linkedInUrl,
            score,
            temperature,
            status: "RESEARCHED",
            lastInteractionAt: new Date(),
            enrichmentData: {
              dropcontact: {
                emailStatus: newEmailStatus,
                enrichedAt: new Date().toISOString(),
              },
            },
          },
        });

        enriched++;
        if (newEmail && result.enriched) emailsFound++;
        if (temperature === "HOT") hotsDetected++;
      } catch {
        errors++;
      }
    })
  );

  return NextResponse.json({
    enriched,
    emailsFound,
    hotsDetected,
    errors,
    total: prospects.length,
    message: `${enriched}/${prospects.length} prospects enrichis — ${emailsFound} emails trouvés — ${hotsDetected} HOT détectés`,
  });
}

// GET — returns enrichment stats for the workspace
export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });

  const workspace = await prisma.workspace.findFirst({
    where: { userId: session.user.id },
    select: { id: true },
  });
  if (!workspace) return NextResponse.json({ toEnrich: 0 });

  const toEnrich = await prisma.prospect.count({
    where: {
      workspaceId: workspace.id,
      status: "NEW",
      emailVerified: false,
      OR: [{ email: null }, { emailStatus: { notIn: ["verified", "VERIFIED"] } }],
    },
  });

  return NextResponse.json({ toEnrich });
}
