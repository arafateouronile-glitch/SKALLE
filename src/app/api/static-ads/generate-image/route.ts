import { NextResponse } from "next/server";
import type { Session } from "next-auth";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { useCredits, addCredits } from "@/lib/credits";
import { uploadToStorage, getSignedUrl, ensureBucket, STATIC_ADS_BUCKET } from "@/lib/supabase-storage";

type AdFormat = "square" | "portrait" | "landscape";

const SIZE_MAP: Record<AdFormat, string> = {
  square: "1024x1024",
  portrait: "1024x1536",
  landscape: "1536x1024",
};

const DEVICE_LABEL: Record<AdFormat, string> = {
  square: "smartphone screen",
  portrait: "smartphone screen",
  landscape: "laptop or desktop monitor screen",
};

const DESIGN_TREATMENTS = [
  {
    name: "BOLD_IMPACT",
    desc:
      "Ultra-bold all-caps headline (largest element on the image, dominant visual weight). " +
      "Body text in light/regular weight, 3× smaller than the headline. " +
      "CTA: solid filled pill button (high saturation color or pure white/black), bold label. " +
      "Text anchored to the bottom quarter of the image on a deep semi-transparent gradient scrim (top transparent → bottom 70% dark). " +
      "All text left-aligned or centered. Strong contrast, no subtle effects.",
  },
  {
    name: "EDITORIAL_CLEAN",
    desc:
      "Elegant headline in a large thin or medium-weight sans-serif, sentence case, tracked wide (+0.05em). " +
      "Body in extra-small italic or light weight, muted opacity (80%). " +
      "CTA: outlined pill button (border only, no fill) or simple underlined text. " +
      "Text placed in the top or side region leaving the subject untouched. " +
      "Minimalist, high-end magazine aesthetic — lots of breathing room.",
  },
  {
    name: "LUXURY_OVERLAY",
    desc:
      "Headline in white or gold, generous letter-spacing (+0.15em), medium or semibold weight sans-serif. " +
      "Body small, italic, white with soft drop shadow. " +
      "CTA: outlined rectangle button with thin border, metallic or white text. " +
      "A subtle full-image darkening vignette (20-30%) to lift white text. " +
      "Centered composition, stacked vertically. Premium, fashion-brand feel.",
  },
  {
    name: "SPLIT_PANEL",
    desc:
      "A frosted-glass or solid color panel occupying the left third (portrait/square) or bottom third (landscape). " +
      "All ad copy lives inside this panel — headline bold, body regular, CTA solid button. " +
      "The rest of the image remains 100% untouched. " +
      "Panel edges soft (slight blur or gradient fade). Modern, structured layout.",
  },
  {
    name: "FLOATING_TEXT",
    desc:
      "Text floats directly over the image with individual drop shadows (3-5px blur, 40% opacity black) for legibility. " +
      "Headline very large, stacked over 1-2 lines, bold weight. " +
      "Body text directly beneath, lighter weight. " +
      "CTA at the very bottom: pill button with vivid background color sampled from or complementary to the image palette. " +
      "No scrim, no panel — text appears to hover over the scene naturally.",
  },
];

function buildAdPrompt(headline: string, body: string, cta: string, format: AdFormat, screenshotCount: number): string {
  const treatment = DESIGN_TREATMENTS[Math.floor(Date.now() / 60000) % DESIGN_TREATMENTS.length];

  const screenshotBlock =
    screenshotCount > 0
      ? `Additionally, embed the product screenshot${screenshotCount > 1 ? "s" : ""} realistically inside a ${DEVICE_LABEL[format]} device mockup placed naturally within the composition — screen content must be clearly legible. Do not alter the rest of the scene.\n`
      : "";

  const layoutHint =
    format === "landscape"
      ? "For landscape format: position text on the left or right third; keep the central subject and at least 50% of the image free of text."
      : "For square/portrait format: text anchored top or bottom; the central subject must remain fully visible and unobstructed.";

  return (
    "You are a senior advertising art director adding text overlays to a reference image to create a premium social media ad.\n\n" +
    "━ PRESERVATION (non-negotiable) ━\n" +
    "Do NOT alter any of the following: subject, background, color palette, lighting, textures, " +
    "depth of field, composition, or mood. The image content must remain pixel-identical to the reference " +
    "except where text or device mockups are explicitly added.\n\n" +
    screenshotBlock +
    "━ TYPOGRAPHY TREATMENT ━\n" +
    `Apply the "${treatment.name}" design style:\n` +
    treatment.desc + "\n\n" +
    "━ COPY TO ADD ━\n" +
    `HEADLINE: "${headline}"\n` +
    `BODY TEXT: "${body}"\n` +
    `CTA: "${cta}"\n\n` +
    "━ LAYOUT ━\n" +
    layoutHint + "\n" +
    "Visual hierarchy: headline is the dominant element (largest), body is secondary (small), CTA is the action focal point.\n" +
    "Minimum 40% of the image must remain text-free to breathe.\n" +
    "CTA button must have visible padding and rounded corners (pill or softly rounded rect).\n\n" +
    "No logos. No watermarks. No decorative borders. No extra icons.\n" +
    "Output: a polished, publish-ready ad — the reference image with only these typographic elements added."
  );
}

function buildRefinementPrompt(headline: string, body: string, cta: string, refinementNote: string): string {
  return (
    "You are refining an existing social media advertisement. The reference image IS the current ad with its text already placed.\n\n" +
    "━ REFINEMENT INSTRUCTION (apply this and only this) ━\n" +
    `"${refinementNote}"\n\n` +
    "━ RULES ━\n" +
    "• Apply the requested change precisely and completely.\n" +
    "• Do NOT change anything not mentioned in the instruction — preserve existing text positions, sizes, colors, composition, and background unless explicitly asked.\n" +
    "• If the instruction changes text content, use the updated text below. Otherwise keep existing text exactly.\n" +
    "• If the instruction changes visual design (color, size, style, contrast, position), apply it while keeping the background scene untouched.\n\n" +
    "━ CURRENT COPY (use unless instruction updates it) ━\n" +
    `HEADLINE: "${headline}"\n` +
    `BODY TEXT: "${body}"\n` +
    `CTA: "${cta}"\n\n` +
    "No logos. No watermarks. No extra elements.\n" +
    "Output: the refined ad with only the requested change applied."
  );
}

export async function POST(request: Request) {
  let session: Session | null = null;
  try {
    session = (await auth()) as Session | null;
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey?.startsWith("sk-")) {
      return NextResponse.json({ error: "OPENAI_API_KEY non configuré." }, { status: 503 });
    }

    const formData = await request.formData();
    const pinterestImageUrl = (formData.get("pinterestImageUrl") as string | null)?.trim() || null;
    const previousImageUrl = (formData.get("previousImageUrl") as string | null)?.trim() || null;
    const refinementNote = (formData.get("refinementNote") as string | null)?.trim() || null;
    const headline = (formData.get("headline") as string | null)?.trim();
    const adBody = (formData.get("body") as string | null)?.trim();
    const cta = (formData.get("cta") as string | null)?.trim();
    const format = ((formData.get("format") as string | null) ?? "square") as AdFormat;
    const screenshotFiles = (formData.getAll("screenshotFile") as File[]).filter(
      (f): f is File => f instanceof File && f.size > 0
    );

    const isRefinement = !!previousImageUrl && !!refinementNote;

    if (!isRefinement && !pinterestImageUrl) {
      return NextResponse.json({ error: "Image Pinterest manquante." }, { status: 400 });
    }
    if (!headline || !adBody || !cta) {
      return NextResponse.json({ error: "Copy incomplet (headline, body, cta requis)." }, { status: 400 });
    }
    if (!SIZE_MAP[format]) {
      return NextResponse.json({ error: "Format invalide." }, { status: 400 });
    }

    const workspace = await prisma.workspace.findFirst({
      where: { userId: session.user.id },
      orderBy: { createdAt: "asc" },
      select: { id: true },
    });
    if (!workspace) {
      return NextResponse.json({ error: "Workspace introuvable." }, { status: 404 });
    }

    const creditResult = await useCredits(session.user.id, "static_ad_generate");
    if (!creditResult.success) {
      return NextResponse.json({ error: "Crédits insuffisants (5 requis)." }, { status: 402 });
    }

    // Fetch the reference image (previous ad for refinement, Pinterest for initial generation)
    const referenceUrl = isRefinement ? previousImageUrl! : pinterestImageUrl!;
    const refRes = await fetch(referenceUrl);
    if (!refRes.ok) {
      await addCredits(session.user.id, 5, "refund").catch(() => {});
      return NextResponse.json({ error: "Impossible de charger l'image de référence." }, { status: 502 });
    }
    const refContentType = refRes.headers.get("content-type") ?? "";
    const refExt = refContentType.includes("png") ? "png" : "jpeg";
    const refBuffer = Buffer.from(await refRes.arrayBuffer());

    if (refBuffer.length > 20 * 1024 * 1024) {
      await addCredits(session.user.id, 5, "refund").catch(() => {});
      return NextResponse.json({ error: "Image de référence trop volumineuse (max 20 MB)." }, { status: 400 });
    }

    // Screenshot buffers — only used on initial generation, not refinements
    const screenshotBuffers: { buffer: Buffer; ext: string }[] = [];
    if (!isRefinement) {
      for (const file of screenshotFiles.slice(0, 3)) {
        if (file.size > 8 * 1024 * 1024) continue;
        screenshotBuffers.push({
          buffer: Buffer.from(await file.arrayBuffer()),
          ext: file.type.includes("png") ? "png" : "jpeg",
        });
      }
    }

    const prompt = isRefinement
      ? buildRefinementPrompt(headline, adBody, cta, refinementNote!)
      : buildAdPrompt(headline, adBody, cta, format, screenshotBuffers.length);

    const oaiFd = new FormData();
    oaiFd.append("model", "gpt-image-1");
    oaiFd.append("prompt", prompt);
    oaiFd.append("size", SIZE_MAP[format]);
    oaiFd.append("quality", "high");

    if (!isRefinement && screenshotBuffers.length > 0) {
      oaiFd.append(
        "image[]",
        new Blob([new Uint8Array(refBuffer)], { type: `image/${refExt}` }),
        `reference.${refExt}`
      );
      screenshotBuffers.forEach(({ buffer, ext }, i) => {
        oaiFd.append(
          "image[]",
          new Blob([new Uint8Array(buffer)], { type: `image/${ext}` }),
          `screenshot_${i + 1}.${ext}`
        );
      });
    } else {
      oaiFd.append(
        "image",
        new Blob([new Uint8Array(refBuffer)], { type: `image/${refExt}` }),
        `reference.${refExt}`
      );
    }

    const editRes = await fetch("https://api.openai.com/v1/images/edits", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}` },
      body: oaiFd,
    });

    if (!editRes.ok) {
      await addCredits(session.user.id, 5, "refund").catch(() => {});
      const err = (await editRes.json().catch(() => ({}))) as { error?: { message?: string } };
      console.error("[static-ads/generate-image] OpenAI error:", JSON.stringify(err));
      return NextResponse.json(
        { error: err.error?.message ?? "Erreur lors de la génération de la pub." },
        { status: 502 }
      );
    }

    const editData = (await editRes.json()) as { data?: { b64_json?: string }[] };
    const b64 = editData.data?.[0]?.b64_json;
    if (!b64) {
      await addCredits(session.user.id, 5, "refund").catch(() => {});
      return NextResponse.json({ error: "Image non reçue depuis l'API." }, { status: 502 });
    }

    await ensureBucket(STATIC_ADS_BUCKET);
    const imageBuffer = Buffer.from(b64, "base64");
    const storagePath = `${workspace.id}/${Date.now()}.png`;
    await uploadToStorage(imageBuffer, storagePath, "image/png", STATIC_ADS_BUCKET);

    const [, imageUrl] = await Promise.all([
      prisma.staticAd.create({
        data: {
          workspaceId: workspace.id,
          storagePath,
          headline,
          body: adBody,
          cta,
          format,
        },
      }),
      getSignedUrl(storagePath, 3600, STATIC_ADS_BUCKET),
    ]);

    return NextResponse.json({ imageUrl });
  } catch (e) {
    console.error("[static-ads/generate-image]", e);
    if (session?.user?.id) {
      await addCredits(session.user.id, 5, "refund").catch(() => {});
    }
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}
