"use client";

import { useStore } from "@/context/StoreProvider";
import { HangerIcon } from "../icons";

/** Floating button that opens the fitting room ("Try it on" on phones; also reopens it on desktop). */
export default function MobileTryOnButton() {
  const { picks, roomOpen, setRoomOpen } = useStore();
  if (roomOpen) return null;
  return (
    <button
      data-fly-target=""
      onClick={() => setRoomOpen(true)}
      className="fixed bottom-5 right-5 z-50 flex h-14 items-center gap-2 rounded-full bg-accent pl-4 pr-5 font-semibold text-on-accent shadow-glow transition active:scale-95 lg:bottom-8 lg:right-8"
    >
      <HangerIcon />
      <span className="lg:hidden">Try it on</span>
      <span className="hidden lg:inline">Fitting room</span>
      {picks.length > 0 && (
        <span className="grid h-6 min-w-6 place-items-center rounded-full bg-on-accent px-1.5 text-xs font-bold text-accent">{picks.length}</span>
      )}
    </button>
  );
}
