"use client";

import { useStore } from "@/context/StoreProvider";

/** Pushes the page to the right on desktop while the fitting room is open, so shoppers keep browsing. */
export default function Shell({ children }: { children: React.ReactNode }) {
  const { roomOpen } = useStore();
  return (
    <div className={`transition-[padding] duration-500 ease-[cubic-bezier(.2,.7,.2,1)] ${roomOpen ? "lg:pl-[var(--room-w)]" : ""}`}>
      {children}
    </div>
  );
}
