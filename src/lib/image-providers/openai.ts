import type { ImageProvider } from "./types";
import { findImage } from "./find-image";

/** OpenAI image edits (gpt-image models accept several input images). */
export function openaiProvider(apiKey: string, model: string): ImageProvider {
  return {
    id: "openai",
    model,
    async generate(req) {
      const form = new FormData();
      form.append("model", model);
      form.append("prompt", req.prompt);
      form.append("size", "1024x1536");
      form.append("n", "1");
      req.images.forEach((im, i) => {
        const ext = im.mimeType.split("/")[1] ?? "png";
        form.append("image[]", new Blob([Buffer.from(im.data, "base64")], { type: im.mimeType }), `image-${i}.${ext}`);
      });
      const res = await fetch("https://api.openai.com/v1/images/edits", {
        method: "POST",
        headers: { authorization: `Bearer ${apiKey}` },
        body: form,
      });
      const text = await res.text();
      if (!res.ok) throw new Error(`OpenAI error ${res.status}: ${text.slice(0, 400)}`);
      const img = findImage(JSON.parse(text));
      if (!img) throw new Error("OpenAI returned no image");
      return { data: Buffer.from(img.data, "base64"), mimeType: "image/png" };
    },
  };
}
