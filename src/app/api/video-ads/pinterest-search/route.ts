import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import type { Session } from "next-auth";

interface SerperImageResult {
  title?: string;
  imageUrl?: string;
  thumbnailUrl?: string;
  link?: string;
  source?: string;
}

interface SerperImagesResponse {
  images?: SerperImageResult[];
}

export interface PinterestResult {
  imageUrl: string;
  thumbnailUrl: string;
  title: string;
  pinUrl: string;
}

export async function POST(request: Request) {
  try {
    const session = (await auth()) as Session | null;
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
    }

    const apiKey = process.env.SERPER_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "SERPER_API_KEY non configurée." }, { status: 503 });
    }

    const { query } = (await request.json()) as { query?: string };
    if (!query?.trim()) {
      return NextResponse.json({ error: "Requête vide." }, { status: 400 });
    }

    const res = await fetch("https://google.serper.dev/images", {
      method: "POST",
      headers: {
        "X-API-KEY": apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        q: `pinterest.com ${query.trim()}`,
        num: 20,
        gl: "fr",
      }),
    });

    if (!res.ok) {
      const errBody = await res.text().catch(() => "");
      console.error("[pinterest-search] Serper error", res.status, errBody);
      return NextResponse.json({ error: "Crédits Serper épuisés. Recharge le compte sur serper.dev." }, { status: 502 });
    }

    const data = (await res.json()) as SerperImagesResponse;

    const results: PinterestResult[] = (data.images ?? [])
      .filter((img) => img.imageUrl && img.thumbnailUrl)
      .map((img) => ({
        imageUrl: img.imageUrl!,
        thumbnailUrl: img.thumbnailUrl!,
        title: img.title ?? "",
        pinUrl: img.link ?? "",
      }))
      .slice(0, 16);

    return NextResponse.json({ results });
  } catch (e) {
    console.error("[pinterest-search]", e);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}
