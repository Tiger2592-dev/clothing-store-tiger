import { readFile } from "node:fs/promises";
import { cachedFile, isValidHash } from "@/lib/try-on";

export const runtime = "nodejs";

export async function GET(_req: Request, { params }: { params: Promise<{ hash: string }> }) {
  const { hash } = await params;
  if (!isValidHash(hash)) return new Response("Not found", { status: 404 });
  const data = await readFile(cachedFile(hash)).catch(() => null);
  if (!data) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(data), {
    headers: { "content-type": "image/png", "cache-control": "public, max-age=31536000, immutable" },
  });
}
