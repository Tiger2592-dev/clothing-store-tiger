import raw from "@data/store.json";

export type Layer = "top" | "outer" | "bottom" | "shoes" | "hat";

export interface Product {
  id: string;
  name: string;
  price: number;
  compareAtPrice?: number;
  category: string;
  layer: Layer;
  rating: number;
  reviews?: number;
  image: string;
  /** Transparent PNG used by the no-API fallback. Drawn on the same canvas as the mannequin. */
  cutout?: string;
  description?: string;
  addedAt: string;
}

export interface Category {
  id: string;
  name: string;
}

export interface StoreData {
  brand: {
    name: string;
    shortName?: string;
    logo?: string;
    tagline?: string;
    currency: { code: string; locale: string };
    colors: Record<string, string>;
    hero: { headline: string; subtext: string; cta: string; ctaHref: string; images: string[] };
    announcement?: string;
    shipping: { freeOver: number; flatRate: number };
    footer?: string;
  };
  categories: Category[];
  fittingRoom: {
    /** Base photo sent to the AI image model. */
    mannequin: string;
    /** Transparent mannequin used by the no-API fallback (same canvas as the cut-outs). */
    mannequinCutout?: string;
    hint: string;
  };
  products: Product[];
}

export const store = raw as StoreData;
export const { brand, categories, products, fittingRoom } = store;

const byId = new Map(products.map((p) => [p.id, p]));
export const getProduct = (id: string) => byId.get(id);

export const isOnSale = (p: Product) => !!p.compareAtPrice && p.compareAtPrice > p.price;

const fmt = new Intl.NumberFormat(brand.currency.locale, {
  style: "currency",
  currency: brand.currency.code,
  maximumFractionDigits: 2,
  minimumFractionDigits: 0,
});
export const formatPrice = (n: number) => fmt.format(n);

export const categoryName = (id: string) => categories.find((c) => c.id === id)?.name ?? id;

export const newestFirst = (a: Product, b: Product) => b.addedAt.localeCompare(a.addedAt);
