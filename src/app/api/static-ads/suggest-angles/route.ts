import { NextResponse } from "next/server";
import type { Session } from "next-auth";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function stripMarkdownJson(raw: string): string {
  return raw.replace(/^```\w*\s*/m, "").replace(/```\s*$/m, "").trim();
}

function buildBrandContext(bv: Record<string, unknown>): string {
  const lines: string[] = [];
  if (bv.offer)            lines.push(`OFFRE : ${bv.offer}`);
  if (bv.uniqueValue)      lines.push(`DIFFÉRENCIATEUR : ${bv.uniqueValue}`);
  if (bv.targetAudience)   lines.push(`CIBLE : ${bv.targetAudience}`);
  if (bv.targetResult)     lines.push(`RÉSULTAT CLIENT : ${bv.targetResult}`);
  if (bv.niche)            lines.push(`NICHE : ${bv.niche}`);
  if (bv.valueProposition) lines.push(`PROPOSITION DE VALEUR : ${bv.valueProposition}`);
  if (bv.socialProof)      lines.push(`PREUVE SOCIALE : ${bv.socialProof}`);
  if (bv.tone)             lines.push(`TON : ${bv.tone}`);
  if (bv.targetPersona)    lines.push(`PERSONA : ${bv.targetPersona}`);
  if (Array.isArray(bv.productFeatures) && (bv.productFeatures as string[]).length > 0) {
    lines.push(`FONCTIONNALITÉS : ${(bv.productFeatures as string[]).slice(0, 4).join(" · ")}`);
  }
  return lines.join("\n");
}

export interface AngleSuggestion {
  id: string;
  label: string;
  hook: string;
  why: string;
}

export async function POST() {
  const session = (await auth()) as Session | null;
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey?.startsWith("sk-ant-")) {
    return NextResponse.json({ error: "ANTHROPIC_API_KEY non configurée." }, { status: 503 });
  }

  const workspace = await prisma.workspace.findFirst({
    where: { userId: session.user.id },
    orderBy: { createdAt: "asc" },
    select: { brandVoice: true },
  });
  const bv = (workspace?.brandVoice ?? {}) as Record<string, unknown>;
  const brandContext = buildBrandContext(bv);
  const hasBrand = brandContext.trim().length > 0;

  const systemPrompt = `Tu es un stratège en publicité performance. Tu analyses une marque et proposes les 4 angles publicitaires les plus percutants pour convertir sa cible.

${hasBrand ? `━━ MARQUE ━━\n${brandContext}\n\n` : ""}━━ ANGLES DISPONIBLES ━━
TRANSFORMATION — avant/après, résultat concret et chiffré
PREUVE_SOCIALE — témoignage, nombre de clients, validation sociale
CURIOSITÉ — révélation, question qui gratte, secret de niche
URGENCE — limite de temps, places, fenêtre d'opportunité
BÉNÉFICE_DIRECT — gain immédiat et tangible, ROI clair
DOULEUR — coût de l'inaction, frustration actuelle, peur de rater
AUTORITÉ — expertise, méthode propriétaire, résultats prouvés

━━ INSTRUCTIONS ━━
Sélectionne les 4 angles les plus adaptés à cette marque spécifique (pas les 4 premiers de la liste — les 4 les plus pertinents). Pour chaque angle choisi :
- "hook" : une accroche d'exemple (6-10 mots max) qui montre concrètement le type de headline que cet angle produirait pour CETTE marque. Sois spécifique à la marque, pas générique.
- "why" : une phrase courte (max 12 mots) expliquant pourquoi cet angle est fort pour cette marque/cible.

━━ FORMAT ━━
JSON strict, tableau de 4 objets, pas de markdown.
[
  { "id": "TRANSFORMATION", "label": "Transformation", "hook": "...", "why": "..." },
  ...
]`;

  const anthropicRes = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
      "content-type": "application/json",
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-6",
      max_tokens: 700,
      system: systemPrompt,
      messages: [
        {
          role: "user",
          content: hasBrand
            ? "Propose les 4 angles publicitaires les plus pertinents pour cette marque."
            : "Propose les 4 angles publicitaires les plus universellement efficaces pour une marque SaaS / service.",
        },
      ],
    }),
  });

  if (!anthropicRes.ok) {
    const err = await anthropicRes.text();
    console.error("[suggest-angles] Anthropic error:", err);
    return NextResponse.json({ error: "Erreur lors de la génération des angles." }, { status: 502 });
  }

  const data = (await anthropicRes.json()) as { content?: { type: string; text?: string }[] };
  const raw = data.content?.[0]?.text ?? "";

  try {
    const angles = JSON.parse(stripMarkdownJson(raw)) as AngleSuggestion[];
    if (!Array.isArray(angles) || angles.length === 0) throw new Error("invalid");
    return NextResponse.json({ angles: angles.slice(0, 4) });
  } catch {
    console.error("[suggest-angles] JSON parse error. Raw:", raw);
    return NextResponse.json({ error: "Réponse IA invalide." }, { status: 502 });
  }
}
