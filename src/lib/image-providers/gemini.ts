import type { GenerateRequest, ImageProvider } from "./types";
import { findImage } from "./find-image";

const BASE = process.env.GEMINI_BASE_URL || "https://generativelanguage.googleapis.com/v1beta";

/**
 * Google Gemini image models ("Nano Banana").
 * Uses the Interactions API by default. Set GEMINI_API_STYLE=generateContent
 * for the older generateContent endpoint (e.g. with gemini-2.5-flash-image).
 */
export function geminiProvider(apiKey: string, model: string): ImageProvider {
  const style = process.env.GEMINI_API_STYLE === "generateContent" ? "generateContent" : "interactions";

  async function viaInteractions(req: GenerateRequest) {
    const body = (withFormat: boolean) => ({
      model,
      input: [
        { type: "text", text: req.prompt },
        ...req.images.map((im) => ({ type: "image", mime_type: im.mimeType, data: im.data })),
      ],
      ...(withFormat ? { response_format: { aspect_ratio: "3:4", image_size: "1K" } } : {}),
    });
    const call = (withFormat: boolean) =>
      fetch(`${BASE}/interactions`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-goog-api-key": apiKey,
          "Api-Revision": process.env.GEMINI_API_REVISION || "2026-05-20",
        },
        body: JSON.stringify(body(withFormat)),
      });
    let res = await call(true);
    // If this API revision rejects the size options, try once without them.
    if (res.status === 400) res = await call(false);
    return res;
  }

  async function viaGenerateContent(req: GenerateRequest) {
    return fetch(`${BASE}/models/${encodeURIComponent(model)}:generateContent`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [
              { text: req.prompt },
              ...req.images.map((im) => ({ inline_data: { mime_type: im.mimeType, data: im.data } })),
            ],
          },
        ],
        generationConfig: { responseModalities: ["IMAGE"], imageConfig: { aspectRatio: "3:4" } },
      }),
    });
  }

  return {
    id: "gemini",
    model,
    async generate(req) {
      const res = style === "interactions" ? await viaInteractions(req) : await viaGenerateContent(req);
      const text = await res.text();
      if (!res.ok) throw new Error(`Gemini error ${res.status}: ${text.slice(0, 400)}`);
      const img = findImage(JSON.parse(text));
      if (!img) throw new Error("Gemini returned no image");
      return { data: Buffer.from(img.data, "base64"), mimeType: img.mimeType };
    },
  };
}
