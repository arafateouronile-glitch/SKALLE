import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import type { Session } from "next-auth";

const PINTEREST_HOSTS = [
  "pinterest.com",
  "pinterest.fr",
  "pinterest.de",
  "pinterest.co.uk",
  "pinterest.ca",
  "pinterest.es",
  "pinterest.it",
  "pinterest.com.au",
  "pin.it",
];

function isPinImg(hostname: string): boolean {
  return hostname.endsWith("pinimg.com");
}

function isPinterestHost(hostname: string): boolean {
  return PINTEREST_HOSTS.some((h) => hostname === h || hostname.endsWith(`.${h}`)) || isPinImg(hostname);
}

export async function POST(request: Request) {
  try {
    const session = (await auth()) as Session | null;
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
    }

    const { url } = (await request.json()) as { url?: string };
    if (!url?.trim()) {
      return NextResponse.json({ error: "URL manquante." }, { status: 400 });
    }

    let parsed: URL;
    try {
      parsed = new URL(url.trim());
    } catch {
      return NextResponse.json({ error: "URL invalide." }, { status: 400 });
    }

    if (!["http:", "https:"].includes(parsed.protocol)) {
      return NextResponse.json({ error: "Protocole non supporté (http/https uniquement)." }, { status: 400 });
    }

    if (!isPinterestHost(parsed.hostname)) {
      return NextResponse.json(
        { error: "URL non reconnue. Colle un lien pinterest.com, pin.it ou i.pinimg.com." },
        { status: 400 }
      );
    }

    // Direct image URL from pinimg CDN → return as-is
    if (isPinImg(parsed.hostname)) {
      return NextResponse.json({ imageUrl: url.trim() });
    }

    // Pinterest page URL → fetch and extract og:image
    const pageRes = await fetch(url.trim(), {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
        Accept: "text/html,application/xhtml+xml",
        "Accept-Language": "fr-FR,fr;q=0.9,en;q=0.8",
      },
      redirect: "follow",
    });

    if (!pageRes.ok) {
      return NextResponse.json(
        { error: "Impossible de charger la page Pinterest (status " + pageRes.status + ")." },
        { status: 502 }
      );
    }

    const html = await pageRes.text();

    // Try <meta property="og:image" content="...">
    const match =
      html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i) ??
      html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i);

    if (!match?.[1]) {
      return NextResponse.json(
        { error: "Aucune image trouvée sur cette page. Essaie de coller l'URL directe de l'image (i.pinimg.com)." },
        { status: 404 }
      );
    }

    const imageUrl = match[1].replace(/&amp;/g, "&");
    return NextResponse.json({ imageUrl });
  } catch (e) {
    console.error("[pinterest-url]", e);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}
