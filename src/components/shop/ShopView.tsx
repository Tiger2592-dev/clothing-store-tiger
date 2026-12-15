"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { categories, isOnSale, newestFirst, products, type Product } from "@/lib/store";
import { useStore } from "@/context/StoreProvider";
import ProductCard from "./ProductCard";
import Filters, { type FilterState } from "./Filters";
import { FilterIcon, XIcon } from "../icons";

type Sort = "newest" | "price-asc" | "price-desc" | "rating";
const SORTS: { id: Sort; label: string }[] = [
  { id: "newest", label: "Newest" },
  { id: "price-asc", label: "Price: low to high" },
  { id: "price-desc", label: "Price: high to low" },
  { id: "rating", label: "Top rated" },
];

const sorters: Record<Sort, (a: Product, b: Product) => number> = {
  newest: newestFirst,
  "price-asc": (a, b) => a.price - b.price,
  "price-desc": (a, b) => b.price - a.price,
  rating: (a, b) => b.rating - a.rating,
};

export const PRICE_MIN = 20;
export const PRICE_MAX = 200;

export default function ShopView({
  title = "New arrivals",
  preset = {},
  id,
}: {
  title?: string;
  preset?: Partial<FilterState>;
  id?: string;
}) {
  const params = useSearchParams();
  const { wishlist } = useStore();
  const [sort, setSort] = useState<Sort>("newest");
  const [mobileFilters, setMobileFilters] = useState(false);
  const [filters, setFilters] = useState<FilterState>({
    category: null,
    maxPrice: PRICE_MAX,
    onSale: false,
    wishlistOnly: false,
    ...preset,
  });
  const q = params.get("q")?.trim().toLowerCase() ?? "";

  // Let links like /shop?category=hats or /shop?wishlist=1 set the filters.
  useEffect(() => {
    const cat = params.get("category");
    setFilters((f) => ({
      ...f,
      ...(cat && categories.some((c) => c.id === cat) ? { category: cat } : {}),
      ...(params.get("wishlist") === "1" ? { wishlistOnly: true } : {}),
      ...(params.get("sale") === "1" ? { onSale: true } : {}),
    }));
  }, [params]);

  const counts = useMemo(() => {
    const m: Record<string, number> = {};
    for (const p of products) m[p.category] = (m[p.category] ?? 0) + 1;
    return m;
  }, []);

  const list = useMemo(() => {
    return products
      .filter((p) => !filters.category || p.category === filters.category)
      .filter((p) => p.price <= filters.maxPrice)
      .filter((p) => !filters.onSale || isOnSale(p))
      .filter((p) => !filters.wishlistOnly || wishlist.includes(p.id))
      .filter((p) => !q || `${p.name} ${p.description ?? ""} ${p.category}`.toLowerCase().includes(q))
      .sort(sorters[sort]);
  }, [filters, wishlist, q, sort]);

  const active =
    !!filters.category || filters.maxPrice < PRICE_MAX || filters.onSale || filters.wishlistOnly || !!q;
  const reset = () => setFilters({ category: null, maxPrice: PRICE_MAX, onSale: false, wishlistOnly: false });

  return (
    <section id={id} className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h2>
          <p className="mt-1 text-sm text-muted">
            {list.length} {list.length === 1 ? "product" : "products"}
            {q && (
              <>
                {" "}
                for “<span className="text-fg">{params.get("q")}</span>”
              </>
            )}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setMobileFilters(true)}
            className="flex h-10 items-center gap-2 rounded-full border border-line bg-surface px-4 text-sm lg:hidden"
          >
            <FilterIcon width={16} height={16} /> Filters
            {active && <span className="h-2 w-2 rounded-full bg-accent" />}
          </button>
          <label className="sr-only" htmlFor="sort">
            Sort
          </label>
          <select
            id="sort"
            value={sort}
            onChange={(e) => setSort(e.target.value as Sort)}
            className="h-10 cursor-pointer rounded-full border border-line bg-surface px-4 pr-8 text-sm text-fg outline-none focus:border-accent"
          >
            {SORTS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[230px_minmax(0,1fr)]">
        <aside className="hidden lg:block">
          <div className="sticky top-[120px]">
            <Filters state={filters} onChange={setFilters} counts={counts} total={products.length} onReset={active ? reset : undefined} />
          </div>
        </aside>

        <div>
          {list.length ? (
            <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
              {list.map((p, i) => (
                <ProductCard key={p.id} product={p} index={i} />
              ))}
            </div>
          ) : (
            <div className="grid place-items-center rounded-3xl border border-dashed border-line py-20 text-center">
              <p className="text-lg font-semibold">Nothing matches these filters</p>
              <p className="mt-1 text-sm text-muted">
                {filters.wishlistOnly && !wishlist.length ? "Tap the heart on a product to save it here." : "Try widening the price or clearing a filter."}
              </p>
              <button onClick={reset} className="mt-5 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-on-accent">
                Clear filters
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile filter sheet */}
      {mobileFilters && (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <div className="animate-fade-in absolute inset-0 bg-black/60" onClick={() => setMobileFilters(false)} />
          <div className="animate-fade-up absolute inset-x-0 bottom-0 max-h-[85dvh] overflow-y-auto rounded-t-3xl border-t border-line bg-surface p-5">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold">Filters</h3>
              <button onClick={() => setMobileFilters(false)} aria-label="Close filters" className="grid h-9 w-9 place-items-center rounded-full hover:bg-raised">
                <XIcon />
              </button>
            </div>
            <Filters state={filters} onChange={setFilters} counts={counts} total={products.length} onReset={active ? reset : undefined} />
            <button onClick={() => setMobileFilters(false)} className="mt-6 h-12 w-full rounded-full bg-accent font-semibold text-on-accent">
              Show {list.length} {list.length === 1 ? "product" : "products"}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
