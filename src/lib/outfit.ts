import type { Layer, Product } from "./store";

/**
 * Fitting-room layering rules
 *  - one item per slot (top, outer, bottom, shoes, hat)
 *  - the outer layer (e.g. a jacket) is worn OVER the top
 *  - swapping the top while a jacket is on changes what is under the jacket
 *  - removing the jacket shows the top again
 */
export type Outfit = Partial<Record<Layer, string>>;

/** Draw order, from the body outwards. */
export const LAYER_ORDER: Layer[] = ["bottom", "shoes", "top", "outer", "hat"];

export const LAYER_LABEL: Record<Layer, string> = {
  top: "Top",
  outer: "Outer layer",
  bottom: "Bottom",
  shoes: "Shoes",
  hat: "Hat",
};

export function wear(outfit: Outfit, product: Pick<Product, "id" | "layer">): Outfit {
  return { ...outfit, [product.layer]: product.id };
}

export function takeOff(outfit: Outfit, productId: string): Outfit {
  const next: Outfit = { ...outfit };
  for (const layer of Object.keys(next) as Layer[]) if (next[layer] === productId) delete next[layer];
  return next;
}

/** Products in the order they are worn (body outwards). */
export function wornIds(outfit: Outfit): string[] {
  return LAYER_ORDER.map((l) => outfit[l]).filter((x): x is string => !!x);
}

/** A stable key for an outfit; the same look always gives the same key (used for caching). */
export function outfitKey(outfit: Outfit): string {
  return LAYER_ORDER.map((l) => `${l}:${outfit[l] ?? "-"}`).join("|");
}

export const pieceCount = (outfit: Outfit) => wornIds(outfit).length;
