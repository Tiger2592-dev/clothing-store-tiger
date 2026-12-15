"use client";

import { fittingRoom, getProduct } from "@/lib/store";
import { LAYER_ORDER } from "@/lib/outfit";
import type { Displayed } from "./useOutfitImage";
import { Spinner } from "../icons";

/** The mannequin image: an AI render of the outfit, or the cut-outs stacked in layer order. */
export function OutfitImage({ displayed, className = "" }: { displayed: Displayed; className?: string }) {
  if (displayed.kind === "ai") {
    return <img src={displayed.src} alt="Mannequin wearing your outfit" className={`h-full w-full object-contain ${className}`} />;
  }
  const o = displayed.outfit;
  return (
    <div className={`relative mx-auto aspect-[1/2] h-full max-w-full ${className}`}>
      <img src={fittingRoom.mannequinCutout ?? fittingRoom.mannequin} alt="Mannequin" className="absolute inset-0 h-full w-full object-contain" />
      {LAYER_ORDER.map((layer) => {
        const p = o[layer] ? getProduct(o[layer]!) : undefined;
        if (!p?.cutout) return null;
        return <img key={layer} src={p.cutout} alt={p.name} className="animate-fade-in absolute inset-0 h-full w-full object-contain" />;
      })}
    </div>
  );
}

export default function MannequinStage({
  displayed,
  loading,
  onZoom,
  flyTarget,
  aiEnabled,
}: {
  displayed: Displayed;
  loading: boolean;
  onZoom: () => void;
  flyTarget?: boolean;
  aiEnabled: boolean | null;
}) {
  return (
    <div
      {...(flyTarget ? { "data-fly-target": "" } : {})}
      className="relative overflow-hidden rounded-3xl bg-[radial-gradient(ellipse_at_50%_35%,#fafafa,#e7e5e4_70%,#d6d3d1)]"
    >
      <div className={`h-[min(52vh,520px)] min-h-[300px] w-full p-3 transition duration-300 ${loading ? "scale-[0.99] opacity-45 blur-[1px]" : ""}`}>
        <OutfitImage displayed={displayed} />
      </div>

      {loading && (
        <div className="absolute inset-0 grid place-items-center">
          <div className="flex flex-col items-center gap-2 rounded-2xl bg-black/70 px-4 py-3 text-white backdrop-blur">
            <Spinner className="text-accent" />
            <span className="text-xs font-medium">{aiEnabled ? "Dressing the mannequin…" : "Updating look…"}</span>
          </div>
        </div>
      )}

      <button
        onClick={onZoom}
        aria-label="Zoom outfit"
        className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-black/70 text-white backdrop-blur transition hover:bg-black"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
          <circle cx="11" cy="11" r="6.5" />
          <path d="M20 20l-4.2-4.2M11 8.5v5M8.5 11h5" />
        </svg>
      </button>
      {aiEnabled !== null && (
        <span className="absolute bottom-3 left-3 rounded-full bg-black/70 px-2.5 py-1 text-[10px] font-medium text-white backdrop-blur">
          {displayed.kind === "ai" ? "AI render" : aiEnabled ? "Preview" : "Quick preview"}
        </span>
      )}
    </div>
  );
}
