import { NextResponse } from "next/server";
import type { Session } from "next-auth";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getSignedUrl, STATIC_ADS_BUCKET } from "@/lib/supabase-storage";

export async function GET() {
  const session = (await auth()) as Session | null;
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }

  const workspace = await prisma.workspace.findFirst({
    where: { userId: session.user.id },
    orderBy: { createdAt: "asc" },
    select: { id: true },
  });
  if (!workspace) {
    return NextResponse.json({ ads: [] });
  }

  const ads = await prisma.staticAd.findMany({
    where: { workspaceId: workspace.id },
    orderBy: { createdAt: "desc" },
    take: 30,
    select: { id: true, storagePath: true, headline: true, body: true, cta: true, format: true, createdAt: true },
  });

  // Generate signed URLs in parallel
  const withUrls = await Promise.all(
    ads.map(async (ad) => {
      try {
        const imageUrl = await getSignedUrl(ad.storagePath, 3600, STATIC_ADS_BUCKET);
        return { ...ad, imageUrl };
      } catch {
        return { ...ad, imageUrl: null };
      }
    })
  );

  return NextResponse.json({ ads: withUrls });
}
