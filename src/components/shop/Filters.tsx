"use client";

import { categories, formatPrice } from "@/lib/store";

export interface FilterState {
  category: string | null;
  maxPrice: number;
  onSale: boolean;
  wishlistOnly: boolean;
}

const MIN = 20;
const MAX = 200;

export default function Filters({
  state,
  onChange,
  counts,
  total,
  onReset,
}: {
  state: FilterState;
  onChange: (s: FilterState) => void;
  counts: Record<string, number>;
  total: number;
  onReset?: () => void;
}) {
  const set = (patch: Partial<FilterState>) => onChange({ ...state, ...patch });

  return (
    <div className="space-y-7">
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">Categories</h3>
          {onReset && (
            <button onClick={onReset} className="text-xs font-medium text-accent hover:underline">
              Clear all
            </button>
          )}
        </div>
        <ul className="space-y-1">
          {[{ id: null as string | null, name: "All products", n: total }, ...categories.map((c) => ({ id: c.id as string | null, name: c.name, n: counts[c.id] ?? 0 }))].map(
            (c) => {
              const active = state.category === c.id;
              return (
                <li key={c.id ?? "all"}>
                  <button
                    onClick={() => set({ category: c.id })}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm transition ${
                      active ? "bg-accent/15 font-semibold text-accent" : "text-fg/90 hover:bg-surface"
                    }`}
                  >
                    <span>{c.name}</span>
                    <span className={`rounded-full px-2 py-0.5 text-[11px] ${active ? "bg-accent text-on-accent" : "bg-raised text-muted"}`}>{c.n}</span>
                  </button>
                </li>
              );
            }
          )}
        </ul>
      </div>

      <div>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">Max price</h3>
          <span className="text-sm font-semibold">{formatPrice(state.maxPrice)}</span>
        </div>
        <input
          type="range"
          min={MIN}
          max={MAX}
          step={1}
          value={state.maxPrice}
          onChange={(e) => set({ maxPrice: Number(e.target.value) })}
          aria-label="Maximum price"
          className="w-full cursor-pointer"
        />
        <div className="mt-1 flex justify-between text-xs text-muted">
          <span>{formatPrice(MIN)}</span>
          <span>{formatPrice(MAX)}</span>
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">Show</h3>
        <label className="flex cursor-pointer items-center gap-3 text-sm">
          <input type="checkbox" className="h-4 w-4" checked={state.onSale} onChange={(e) => set({ onSale: e.target.checked })} />
          On sale
        </label>
        <label className="flex cursor-pointer items-center gap-3 text-sm">
          <input type="checkbox" className="h-4 w-4" checked={state.wishlistOnly} onChange={(e) => set({ wishlistOnly: e.target.checked })} />
          Wishlist only
        </label>
      </div>
    </div>
  );
}
