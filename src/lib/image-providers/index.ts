import "server-only";
import type { ImageProvider } from "./types";
import { geminiProvider } from "./gemini";
import { openaiProvider } from "./openai";

export type { ImageProvider } from "./types";

/**
 * Picks the image provider from environment variables.
 * Returns null when no API key is set (the client then uses the cut-out fallback).
 *
 * To add another provider (Replicate, fal.ai, Stability, ...), write a function
 * that returns an ImageProvider and add a case here.
 */
export function getImageProvider(): ImageProvider | null {
  const wanted = (process.env.IMAGE_PROVIDER || "").toLowerCase();
  const gemini = process.env.GEMINI_API_KEY;
  const openai = process.env.OPENAI_API_KEY;
  const model = process.env.IMAGE_MODEL || undefined;

  if ((wanted === "openai" || (!wanted && !gemini)) && openai) {
    return openaiProvider(openai, model ?? "gpt-image-1");
  }
  if ((wanted === "gemini" || !wanted || !openai) && gemini) {
    return geminiProvider(gemini, model ?? "gemini-nano-banana-2.1");
  }
  return null;
}
