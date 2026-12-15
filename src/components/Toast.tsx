"use client";

import { useStore } from "@/context/StoreProvider";
import { CheckIcon } from "./icons";

export default function Toast() {
  const { toast } = useStore();
  if (!toast) return null;
  return (
    <div
      role="status"
      className="animate-fade-up fixed bottom-24 left-1/2 z-[90] flex -translate-x-1/2 items-center gap-2 rounded-full border border-line bg-raised px-4 py-2.5 text-sm text-fg shadow-soft lg:bottom-8"
    >
      <span className="grid h-5 w-5 place-items-center rounded-full bg-accent text-on-accent">
        <CheckIcon width={13} height={13} />
      </span>
      {toast}
    </div>
  );
}
