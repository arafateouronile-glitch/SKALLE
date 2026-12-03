import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { uploadToStorage, ensureBucket, EMAIL_SIGNATURES_BUCKET } from "@/lib/supabase-storage";

const IMAGE_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif"];
const MAX_BYTES = 5 * 1024 * 1024;

function imgExt(ct: string) {
  return (
    {
      "image/jpeg": "jpg",
      "image/jpg": "jpg",
      "image/png": "png",
      "image/webp": "webp",
      "image/gif": "gif",
    } as Record<string, string>
  )[ct] ?? "jpg";
}

// POST /api/signatures/upload-image — multipart: image (File) + workspaceId (string)
export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
    }

    const form = await req.formData();
    const file = form.get("image") as File | null;
    const workspaceId = form.get("workspaceId") as string | null;
    if (!file || !workspaceId) {
      return NextResponse.json({ error: "Image et workspaceId requis." }, { status: 400 });
    }

    const workspace = await prisma.workspace.findFirst({
      where: { id: workspaceId, userId: session.user.id },
    });
    if (!workspace) {
      return NextResponse.json({ error: "Workspace non trouvé." }, { status: 404 });
    }

    if (!IMAGE_TYPES.includes(file.type)) {
      return NextResponse.json({ error: "Format d'image non supporté." }, { status: 400 });
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json({ error: "Image trop lourde (max 5 Mo)." }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const ext = imgExt(file.type);
    const storagePath = `signatures/${workspaceId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

    await ensureBucket(EMAIL_SIGNATURES_BUCKET, true);
    const url = await uploadToStorage(buffer, storagePath, file.type, EMAIL_SIGNATURES_BUCKET);

    return NextResponse.json({ url }, { status: 201 });
  } catch (err) {
    console.error("[signatures/upload-image POST]", err);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}
