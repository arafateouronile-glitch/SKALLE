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
  if (Array.isArray(bv.productFeatures) && (bv.productFeatures as string[]).length > 0) {
    lines.push(`FONCTIONNALITÉS : ${(bv.productFeatures as string[]).join(" · ")}`);
  }
  if (bv.socialProof)      lines.push(`PREUVE SOCIALE : ${bv.socialProof}`);
  if (bv.tone)             lines.push(`TON : ${bv.tone}`);
  if (bv.targetPersona)    lines.push(`PERSONA CIBLE : ${bv.targetPersona}`);
  return lines.join("\n");
}

const ANGLE_INSTRUCTIONS: Record<string, string> = {
  TRANSFORMATION:
    "Angle TRANSFORMATION — avant/après. " +
    "Headline : formule avant → après avec résultat chiffré si possible. Ex: 'De 0 à 10k clients sans équipe commerciale'. " +
    "Body : décris le point de départ douloureux et l'état après avoir utilisé la solution. " +
    "CTA : axé sur le résultat ou le début de la transformation.",

  PREUVE_SOCIALE:
    "Angle PREUVE SOCIALE — validation par les pairs. " +
    "Headline : chiffre de clients ou citation ultra-courte d'un résultat client. Ex: '3 200 pros nous font confiance'. " +
    "Body : preuve sociale concrète (nombre, résultat type, secteur). " +
    "CTA : axé sur rejoindre la communauté ou voir les témoignages.",

  CURIOSITÉ:
    "Angle CURIOSITÉ — créer une tension cognitive. " +
    "Headline : question qui gratte, révélation, ou contre-intuition dans la niche. Commence par 'Pourquoi', 'Comment', 'Ce que', ou une affirmation surprenante. " +
    "Body : amplifie la curiosité, donne un avant-goût sans révéler la réponse. " +
    "CTA : axé sur découvrir la réponse ou voir comment ça marche.",

  URGENCE:
    "Angle URGENCE/RARETÉ — créer une pression d'agir maintenant. " +
    "Headline : fenêtre limitée, offre spéciale, places ou temps limités. " +
    "Body : justifie l'urgence (raison réelle ou perçue), coût de l'attente. " +
    "CTA : très direct, time-sensitive. Ex: 'Commencer aujourd'hui', 'Réserver ma place', 'Accès limité'.",

  BÉNÉFICE_DIRECT:
    "Angle BÉNÉFICE DIRECT — le gain immédiat et concret. " +
    "Headline : bénéfice principal en termes de gain de temps, d'argent, ou d'effort économisé. Commence par un chiffre ou un verbe fort. " +
    "Body : développe le bénéfice, montre à quel point c'est facile ou rapide d'obtenir ce résultat. " +
    "CTA : axé sur l'obtention du bénéfice.",

  DOULEUR:
    "Angle DOULEUR/PROBLÈME — partir de la frustration. " +
    "Headline : nomme la douleur exacte de la cible, sans détour. Ex: 'Marre de prospecter sans résultat ?'. " +
    "Body : agite la douleur (formule PAS : Problème → Agitation → Solution en une phrase). " +
    "CTA : axé sur la solution ou l'arrêt de la douleur.",

  AUTORITÉ:
    "Angle AUTORITÉ/EXPERTISE — positionner la marque comme référence. " +
    "Headline : méthode propriétaire, expertise unique, ou résultat que seule cette marque peut délivrer. " +
    "Body : preuves d'expertise (années d'expérience, méthode, résultats). " +
    "CTA : axé sur accéder à l'expertise ou la méthode.",
};

export async function POST(request: Request) {
  const session = (await auth()) as Session | null;
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey?.startsWith("sk-ant-")) {
    return NextResponse.json({ error: "ANTHROPIC_API_KEY non configurée." }, { status: 503 });
  }

  const body = (await request.json()) as { angle: string };
  const angle = body.angle?.trim().toUpperCase();

  if (!angle || !ANGLE_INSTRUCTIONS[angle]) {
    return NextResponse.json({ error: "Angle invalide." }, { status: 400 });
  }

  const workspace = await prisma.workspace.findFirst({
    where: { userId: session.user.id },
    orderBy: { createdAt: "asc" },
    select: { brandVoice: true },
  });
  const bv = (workspace?.brandVoice ?? {}) as Record<string, unknown>;
  const brandContext = buildBrandContext(bv);
  const hasBrand = brandContext.trim().length > 0;

  const systemPrompt = `Tu es un expert en copywriting publicitaire performance — Instagram, Facebook, Pinterest, TikTok Ads.
Tu génères du copy qui CONVERTIT. Chaque mot est justifié. Pas de généralités.

${hasBrand ? `━━ MARQUE ━━\n${brandContext}\n\n` : ""}━━ ANGLE CHOISI ━━
${ANGLE_INSTRUCTIONS[angle]}

━━ RÈGLES GÉNÉRALES ━━
- Headline : max 8 mots, commence par un mot de puissance ou un chiffre. Jamais "Découvrez", "Bénéficiez de".
- Body : 15-22 mots max. Concret, spécifique à la marque, pas de généralités.
- CTA : 3-5 mots, verbe d'action immédiate. Jamais "Cliquez ici" ou "En savoir plus".
- Utilise les termes exacts de la marque, pas des formulations génériques.

━━ FORMAT ━━
JSON strict uniquement, pas de markdown.
{ "headline": "...", "body": "...", "cta": "...", "angle": "${angle}" }`;

  const anthropicRes = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
      "content-type": "application/json",
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-6",
      max_tokens: 400,
      system: systemPrompt,
      messages: [
        {
          role: "user",
          content: hasBrand
            ? `Génère le copy en angle ${angle} pour cette marque. Sois ultra-spécifique à leurs termes et leur cible.`
            : `Génère le copy en angle ${angle}.`,
        },
      ],
    }),
  });

  if (!anthropicRes.ok) {
    const err = await anthropicRes.text();
    console.error("[generate-copy] Anthropic error:", err);
    return NextResponse.json({ error: "Erreur lors de la génération du copy." }, { status: 502 });
  }

  const anthropicData = (await anthropicRes.json()) as {
    content?: { type: string; text?: string }[];
  };
  const raw = anthropicData.content?.[0]?.text ?? "";

  try {
    const parsed = JSON.parse(stripMarkdownJson(raw)) as {
      headline: string;
      body: string;
      cta: string;
      angle: string;
    };
    return NextResponse.json({
      headline: parsed.headline,
      body: parsed.body,
      cta: parsed.cta,
      angle: parsed.angle ?? angle,
    });
  } catch {
    console.error("[generate-copy] JSON parse error. Raw:", raw);
    return NextResponse.json({ error: "Réponse IA invalide." }, { status: 502 });
  }
}
