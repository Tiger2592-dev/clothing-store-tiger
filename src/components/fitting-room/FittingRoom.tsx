"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { fittingRoom, formatPrice, getProduct } from "@/lib/store";
import { LAYER_LABEL } from "@/lib/outfit";
import { useStore } from "@/context/StoreProvider";
import MannequinStage, { OutfitImage } from "./MannequinStage";
import { useOutfitImage, type Displayed } from "./useOutfitImage";
import { BagPlusIcon, HangerIcon, ResetIcon, XIcon } from "../icons";

export default function FittingRoom() {
  const { outfit, roomOpen, setRoomOpen } = useStore();
  const { displayed, loading, aiEnabled } = useOutfitImage(outfit);
  const [zoom, setZoom] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const on = () => setIsDesktop(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  useEffect(() => {
    if (!zoom) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setZoom(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [zoom]);

  // Lock page scroll while the mobile sheet is open.
  useEffect(() => {
    if (isDesktop || !roomOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isDesktop, roomOpen]);

  const content = (
    <RoomContent
      displayed={displayed}
      loading={loading}
      aiEnabled={aiEnabled}
      onZoom={() => setZoom(true)}
      onClose={() => setRoomOpen(false)}
    />
  );

  return (
    <>
      {/* Desktop: docked on the left while the shopper keeps browsing */}
      <aside
        aria-label="Fitting room"
        aria-hidden={!roomOpen}
        className={`fixed bottom-0 left-0 top-[var(--header-h,96px)] z-30 hidden w-[var(--room-w)] border-r border-line bg-surface/95 backdrop-blur-xl transition-[transform,visibility] duration-500 ease-[cubic-bezier(.2,.7,.2,1)] lg:block ${
          roomOpen ? "visible translate-x-0" : "invisible -translate-x-full"
        }`}
      >
        <div className="h-full overflow-y-auto p-5 no-scrollbar">{isDesktop && content}</div>
      </aside>

      {/* Mobile: bottom sheet opened by the floating "Try it on" button */}
      {!isDesktop && roomOpen && (
        <div className="fixed inset-0 z-[80] lg:hidden" role="dialog" aria-modal="true" aria-label="Fitting room">
          <div className="animate-fade-in absolute inset-0 bg-black/70" onClick={() => setRoomOpen(false)} />
          <div className="animate-fade-up absolute inset-x-0 bottom-0 max-h-[94dvh] overflow-y-auto rounded-t-[28px] border-t border-line bg-surface p-5 pb-8">
            <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-line" />
            {content}
          </div>
        </div>
      )}

      {zoom && (
        <div className="fixed inset-0 z-[120] grid place-items-center bg-black/85 p-4 backdrop-blur" role="dialog" aria-modal="true" aria-label="Outfit zoom" onClick={() => setZoom(false)}>
          <div
            className="animate-fade-up relative h-[88dvh] w-full max-w-[640px] overflow-hidden rounded-3xl bg-[radial-gradient(ellipse_at_50%_35%,#fafafa,#e7e5e4_70%,#d6d3d1)] p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <OutfitImage displayed={displayed} />
            <button
              onClick={() => setZoom(false)}
              aria-label="Close zoom"
              className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full bg-black/75 text-white hover:bg-black"
            >
              <XIcon />
            </button>
          </div>
        </div>
      )}
    </>
  );
}

function RoomContent({
  displayed,
  loading,
  aiEnabled,
  onZoom,
  onClose,
}: {
  displayed: Displayed;
  loading: boolean;
  aiEnabled: boolean | null;
  onZoom: () => void;
  onClose: () => void;
}) {
  const { picks, outfit, removePiece, startOver, addManyToCart } = useStore();
  const total = picks.reduce((s, id) => s + (getProduct(id)?.price ?? 0), 0);

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-accent/15 text-accent">
              <HangerIcon width={17} height={17} />
            </span>
            Fitting room
          </h2>
          <p className="mt-1 text-xs text-muted">{fittingRoom.hint}</p>
        </div>
        <button onClick={onClose} aria-label="Close fitting room" className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-muted hover:bg-raised hover:text-fg">
          <XIcon />
        </button>
      </div>

      <MannequinStage displayed={displayed} loading={loading} onZoom={onZoom} flyTarget aiEnabled={aiEnabled} />

      <div>
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-sm font-semibold">Your picks</h3>
          <span className="rounded-full bg-raised px-2.5 py-0.5 text-xs text-muted">
            {picks.length} {picks.length === 1 ? "piece" : "pieces"}
          </span>
        </div>

        {picks.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-line px-4 py-5 text-center text-sm text-muted">
            Tap the hanger on any product to put it on the mannequin.
          </p>
        ) : (
          <ul className="flex gap-2.5 overflow-x-auto pb-1 no-scrollbar">
            {picks.map((id) => {
              const p = getProduct(id)!;
              const layer = (Object.keys(outfit) as (keyof typeof outfit)[]).find((l) => outfit[l] === id)!;
              return (
                <li key={id} className="animate-fade-in relative w-[76px] shrink-0">
                  <div className="relative aspect-[4/5] overflow-hidden rounded-xl border border-line">
                    <Image src={p.image} alt={p.name} fill sizes="76px" className="object-cover" />
                  </div>
                  <button
                    onClick={() => removePiece(id)}
                    aria-label={`Remove ${p.name}`}
                    className="absolute -right-1.5 -top-1.5 grid h-6 w-6 place-items-center rounded-full bg-fg text-bg shadow transition hover:bg-accent hover:text-on-accent"
                  >
                    <XIcon width={13} height={13} strokeWidth={2.4} />
                  </button>
                  <p className="mt-1 truncate text-[11px] font-medium">{p.name}</p>
                  <p className="text-[10px] text-muted">{LAYER_LABEL[layer]}</p>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="space-y-2 pt-1">
        <button
          disabled={!picks.length}
          onClick={() => addManyToCart(picks)}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-accent font-semibold text-on-accent shadow-glow transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
        >
          <BagPlusIcon />
          Add the whole outfit to cart{picks.length ? ` · ${formatPrice(total)}` : ""}
        </button>
        <button
          disabled={!picks.length}
          onClick={startOver}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-full border border-line text-sm font-medium text-fg transition hover:bg-raised disabled:opacity-40"
        >
          <ResetIcon width={16} height={16} /> Start over
        </button>
      </div>
    </div>
  );
}
