import { NextResponse } from "next/server";
import type { Session } from "next-auth";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { useCredits, addCredits } from "@/lib/credits";
import { uploadToStorage, getSignedUrl } from "@/lib/supabase-storage";

const FACE_SWAP_PROMPT =
  "Replace the face of the person in the first image with the face of the person from the second image. " +
  "Preserve everything else exactly: pose, expression, body, clothing, background, lighting, skin tone at neck and hands. " +
  "Blend the face naturally — match the lighting direction and color temperature of the scene. " +
  "The result should look like a single cohesive photograph taken in one shot.";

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
    const jobId = (formData.get("jobId") as string | null)?.trim();
    const pinterestFile = formData.get("pinterestFile") as File | null;
    const pinterestImageUrl = (formData.get("pinterestImageUrl") as string | null)?.trim() ?? null;

    if (!jobId) return NextResponse.json({ error: "jobId manquant." }, { status: 400 });
    if (!pinterestFile && !pinterestImageUrl) {
      return NextResponse.json({ error: "Photo Pinterest manquante." }, { status: 400 });
    }
    if (pinterestFile && pinterestFile.size > 10 * 1024 * 1024) {
      return NextResponse.json({ error: "Photo Pinterest trop volumineuse (max 10 MB)." }, { status: 400 });
    }

    // Verify ownership and that avatarStoragePath (face source) exists
    const job = await prisma.videoAdJob.findFirst({
      where: { id: jobId, workspace: { userId: session.user.id } },
      select: { id: true, workspaceId: true, avatarStoragePath: true },
    });
    if (!job) return NextResponse.json({ error: "Job introuvable." }, { status: 404 });
    if (!job.avatarStoragePath) {
      return NextResponse.json(
        { error: "Sélectionne d'abord un avatar (ton visage) dans la bibliothèque." },
        { status: 400 }
      );
    }

    const creditResult = await useCredits(session.user.id, "face_swap");
    if (!creditResult.success) {
      return NextResponse.json({ error: "Crédits insuffisants (5 requis)." }, { status: 402 });
    }

    // Fetch the avatar face image from Supabase
    const avatarUrl = await getSignedUrl(job.avatarStoragePath, 60);
    const avatarRes = await fetch(avatarUrl);
    if (!avatarRes.ok) {
      await addCredits(session.user.id, 5, "refund").catch(() => {});
      return NextResponse.json({ error: "Impossible de charger l'image avatar." }, { status: 502 });
    }
    const avatarBuffer = Buffer.from(await avatarRes.arrayBuffer());

    // Read Pinterest image (from uploaded file or URL)
    let pinterestBuffer: Buffer;
    let pinterestExt: string;
    if (pinterestFile) {
      pinterestBuffer = Buffer.from(await pinterestFile.arrayBuffer());
      pinterestExt = pinterestFile.type === "image/png" ? "png" : "jpeg";
    } else {
      const imgRes = await fetch(pinterestImageUrl!);
      if (!imgRes.ok) {
        await addCredits(session.user.id, 5, "refund").catch(() => {});
        return NextResponse.json({ error: "Impossible de charger l'image Pinterest." }, { status: 502 });
      }
      const contentType = imgRes.headers.get("content-type") ?? "";
      pinterestExt = contentType.includes("png") ? "png" : "jpeg";
      pinterestBuffer = Buffer.from(await imgRes.arrayBuffer());
      if (pinterestBuffer.length > 10 * 1024 * 1024) {
        await addCredits(session.user.id, 5, "refund").catch(() => {});
        return NextResponse.json({ error: "Photo Pinterest trop volumineuse (max 10 MB)." }, { status: 400 });
      }
    }

    // Build multipart request for OpenAI gpt-image-1 /v1/images/edits
    const oaiFd = new FormData();
    oaiFd.append("model", "gpt-image-1");
    oaiFd.append(
      "image[]",
      new Blob([new Uint8Array(pinterestBuffer)], { type: `image/${pinterestExt}` }),
      `pinterest.${pinterestExt}`
    );
    oaiFd.append(
      "image[]",
      new Blob([avatarBuffer], { type: "image/jpeg" }),
      "avatar.jpg"
    );
    oaiFd.append("prompt", FACE_SWAP_PROMPT);
    oaiFd.append("size", "1024x1536");
    oaiFd.append("quality", "high");

    const editRes = await fetch("https://api.openai.com/v1/images/edits", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}` },
      body: oaiFd,
    });

    if (!editRes.ok) {
      await addCredits(session.user.id, 5, "refund").catch(() => {});
      const err = await editRes.json().catch(() => ({})) as { error?: { message?: string } };
      console.error("[face-swap] OpenAI error:", JSON.stringify(err));
      return NextResponse.json(
        { error: err.error?.message ?? "Erreur lors du face swap." },
        { status: 502 }
      );
    }

    const editData = (await editRes.json()) as { data?: { b64_json?: string }[] };
    const b64 = editData.data?.[0]?.b64_json;
    if (!b64) {
      await addCredits(session.user.id, 5, "refund").catch(() => {});
      return NextResponse.json({ error: "Image swappée non reçue." }, { status: 502 });
    }

    const swappedBuffer = Buffer.from(b64, "base64");
    const swappedPath = `${job.workspaceId}/${job.id}/face_swapped.jpg`;
    await uploadToStorage(swappedBuffer, swappedPath, "image/jpeg");

    const label = `Face Swap ${new Date().toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}`;
    const [, previewUrl] = await Promise.all([
      prisma.videoAdJob.update({
        where: { id: job.id },
        data: { avatarStoragePath: swappedPath },
      }),
      getSignedUrl(swappedPath, 3600),
      prisma.avatarAsset.create({
        data: { workspaceId: job.workspaceId, name: label, storagePath: swappedPath },
      }),
    ]);

    return NextResponse.json({ previewUrl });
  } catch (e) {
    console.error("[face-swap]", e);
    if (session?.user?.id) {
      await addCredits(session.user.id, 5, "refund").catch(() => {});
    }
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}
