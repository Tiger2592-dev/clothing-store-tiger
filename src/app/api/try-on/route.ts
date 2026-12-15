import { NextResponse } from "next/server";
import { getImageProvider } from "@/lib/image-providers";
import { wornIds } from "@/lib/outfit";
import { getOrCreateOutfit, sanitizeOutfit } from "@/lib/try-on";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** Tells the client whether AI outfits are available. */
export async function GET() {
  const p = getImageProvider();
  return NextResponse.json({ enabled: !!p, provider: p?.id ?? null, model: p?.model ?? null });
}

/** Body: { outfit: { top?: id, outer?: id, bottom?: id, shoes?: id, hat?: id } } */
export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const outfit = sanitizeOutfit(body?.outfit);
  if (wornIds(outfit).length === 0) return NextResponse.json({ error: "Empty outfit" }, { status: 400 });

  try {
    const { hash, cached } = await getOrCreateOutfit(outfit, new URL(req.url).origin);
    return NextResponse.json({ url: `/api/try-on/image/${hash}`, cached });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    if (msg === "NO_PROVIDER") return NextResponse.json({ error: "No image API key configured" }, { status: 501 });
    console.error("[try-on]", msg);
    return NextResponse.json({ error: "Could not generate the outfit" }, { status: 502 });
  }
}
