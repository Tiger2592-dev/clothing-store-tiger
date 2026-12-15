"use client";

import { useEffect, useRef, useState } from "react";
import { outfitKey, wornIds, type Outfit } from "@/lib/outfit";
import { useStore } from "@/context/StoreProvider";

export type Displayed = { kind: "ai"; src: string } | { kind: "layers"; outfit: Outfit };

const CACHE_KEY = "outfit-cache-v1";
const FALLBACK_DELAY = 450;

function loadCache(): Record<string, string> {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY) || "{}");
  } catch {
    return {};
  }
}
function saveCache(c: Record<string, string>) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(c));
  } catch {}
}
const preload = (src: string) =>
  new Promise<void>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve();
    img.onerror = reject;
    img.src = src;
  });

/**
 * Turns the current outfit into the image shown on the mannequin.
 * - With an image API key on the server: asks /api/try-on for an AI image of the full outfit.
 *   Every look is cached (server disk + this browser), so the same combination is never generated twice.
 * - Without one (or if a call fails): layers the transparent cut-outs on the mannequin.
 */
export function useOutfitImage(outfit: Outfit) {
  const { notify } = useStore();
  const [aiEnabled, setAiEnabled] = useState<boolean | null>(null);
  const [displayed, setDisplayed] = useState<Displayed>({ kind: "layers", outfit: {} });
  const [loading, setLoading] = useState(false);
  const latest = useRef("");
  const cache = useRef<Record<string, string>>({});
  const failed = useRef(new Set<string>());
  const key = outfitKey(outfit);

  useEffect(() => {
    cache.current = loadCache();
    fetch("/api/try-on")
      .then((r) => (r.ok ? r.json() : { enabled: false }))
      .then((d) => setAiEnabled(!!d.enabled))
      .catch(() => setAiEnabled(false));
  }, []);

  useEffect(() => {
    if (aiEnabled === null) return;
    latest.current = key;
    const empty = wornIds(outfit).length === 0;

    // Fallback: stack cut-outs (with a short loading beat so changes feel deliberate).
    if (empty || !aiEnabled || failed.current.has(key)) {
      if (empty) {
        setDisplayed({ kind: "layers", outfit: {} });
        setLoading(false);
        return;
      }
      setLoading(true);
      const t = setTimeout(() => {
        if (latest.current !== key) return;
        setDisplayed({ kind: "layers", outfit });
        setLoading(false);
      }, FALLBACK_DELAY);
      return () => clearTimeout(t);
    }

    const hit = cache.current[key];
    if (hit) {
      setLoading(true);
      preload(hit)
        .then(() => latest.current === key && setDisplayed({ kind: "ai", src: hit }))
        .catch(() => {
          delete cache.current[key];
          saveCache(cache.current);
        })
        .finally(() => latest.current === key && setLoading(false));
      return;
    }

    setLoading(true);
    fetch("/api/try-on", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ outfit }),
    })
      .then(async (r) => {
        const d = await r.json().catch(() => ({}));
        if (!r.ok || !d.url) throw new Error(d.error || "failed");
        await preload(d.url);
        cache.current[key] = d.url;
        saveCache(cache.current);
        if (latest.current === key) setDisplayed({ kind: "ai", src: d.url });
      })
      .catch(() => {
        failed.current.add(key);
        if (latest.current === key) {
          setDisplayed({ kind: "layers", outfit });
          notify("Showing a quick preview for this look");
        }
      })
      .finally(() => latest.current === key && setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, aiEnabled]);

  return { displayed, loading, aiEnabled };
}
