import "server-only";
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile, stat } from "node:fs/promises";
import path from "node:path";
import { getImageProvider, type ImageProvider } from "./image-providers";
import type { InputImage } from "./image-providers/types";
import { LAYER_LABEL, LAYER_ORDER, outfitKey, type Outfit } from "./outfit";
import { fittingRoom, getProduct, type Layer, type Product } from "./store";

export function cacheDir() {
  if (process.env.OUTFIT_CACHE_DIR) return process.env.OUTFIT_CACHE_DIR;
  if (process.env.VERCEL) return "/tmp/outfits";
  return path.join(process.cwd(), ".cache", "outfits");
}

export const isValidHash = (h: string) => /^[a-f0-9]{32}$/.test(h);
export const cachedFile = (hash: string) => path.join(cacheDir(), `${hash}.png`);

/** Only known products, each in its own slot. */
export function sanitizeOutfit(input: unknown): Outfit {
  const out: Outfit = {};
  if (!input || typeof input !== "object") return out;
  for (const layer of LAYER_ORDER) {
    const id = (input as Record<string, unknown>)[layer];
    if (typeof id !== "string") continue;
    const p = getProduct(id);
    if (p && p.layer === layer) out[layer] = id;
  }
  return out;
}

export function buildPrompt(items: { layer: Layer; product: Product; index: number }[]) {
  const list = items
    .map((it) => `- Image ${it.index}: "${it.product.name}" worn as the ${LAYER_LABEL[it.layer].toLowerCase()}${it.product.description ? ` (${it.product.description})` : ""}`)
    .join("\n");
  const hasOuter = items.some((i) => i.layer === "outer");
  const hasTop = items.some((i) => i.layer === "top");
  return [
    "You are a virtual fitting room for an online clothing store.",
    "Image 1 is a full-body retail mannequin on a light studio background.",
    "Dress the mannequin in ALL of the following products at the same time:",
    list,
    hasOuter && hasTop
      ? "Layering: the outer layer is worn OPEN over the top, so the top stays visible underneath it at the chest."
      : "",
    "Keep the mannequin, its pose, proportions, the framing, camera angle, background and lighting exactly as in Image 1.",
    "Reproduce each garment faithfully: same colour, fabric, print, logo and details as its product photo, fitted naturally to the body.",
    "Do not add any clothing, accessories or text that is not listed. Show the full body from head to feet.",
    "Return one photorealistic image only.",
  ]
    .filter(Boolean)
    .join("\n");
}

async function loadImage(src: string, origin: string, label: string): Promise<InputImage> {
  let buf: Buffer | null = null;
  if (!/^https?:\/\//.test(src)) {
    const publicDir = path.join(process.cwd(), "public");
    const file = path.normalize(path.join(publicDir, src));
    if (file.startsWith(publicDir)) buf = await readFile(file).catch(() => null);
  }
  if (!buf) {
    const res = await fetch(new URL(src, origin));
    if (!res.ok) throw new Error(`Could not load image ${src}`);
    buf = Buffer.from(await res.arrayBuffer());
  }
  const ext = src.split("?")[0].split(".").pop()?.toLowerCase();
  const mimeType = ext === "png" ? "image/png" : ext === "webp" ? "image/webp" : "image/jpeg";
  return { data: buf.toString("base64"), mimeType, label };
}

const inflight = new Map<string, Promise<string>>();

export function hashFor(provider: ImageProvider, outfit: Outfit) {
  return createHash("sha256")
    .update(`${provider.id}|${provider.model}|${fittingRoom.mannequin}|${outfitKey(outfit)}`)
    .digest("hex")
    .slice(0, 32);
}

/** Returns the cache hash for the outfit, generating the image only if it is not cached yet. */
export async function getOrCreateOutfit(outfit: Outfit, origin: string): Promise<{ hash: string; cached: boolean }> {
  const provider = getImageProvider();
  if (!provider) throw new Error("NO_PROVIDER");
  const hash = hashFor(provider, outfit);
  const file = cachedFile(hash);

  if (await stat(file).then(() => true, () => false)) return { hash, cached: true };
  if (inflight.has(hash)) {
    await inflight.get(hash);
    return { hash, cached: true };
  }

  const job = (async () => {
    const items = LAYER_ORDER.filter((l) => outfit[l]).map((layer, i) => ({
      layer,
      product: getProduct(outfit[layer]!)!,
      index: i + 2,
    }));
    const images = [
      await loadImage(fittingRoom.mannequin, origin, "mannequin"),
      ...(await Promise.all(items.map((it) => loadImage(it.product.image, origin, it.product.name)))),
    ];
    const result = await provider.generate({ prompt: buildPrompt(items), images });
    await mkdir(cacheDir(), { recursive: true });
    // Normalise to PNG so the image route can always serve image/png.
    const sharp = (await import("sharp")).default;
    await writeFile(file, await sharp(result.data).png().toBuffer());
    return hash;
  })();

  inflight.set(hash, job);
  try {
    await job;
  } finally {
    inflight.delete(hash);
  }
  return { hash, cached: false };
}
