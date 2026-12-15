/** Walks any JSON response and returns the first base64 image it finds. */
export function findImage(node: unknown, depth = 0): { data: string; mimeType: string } | null {
  if (!node || typeof node !== "object" || depth > 12) return null;
  const o = node as Record<string, unknown>;

  const inline = (o.inlineData ?? o.inline_data) as Record<string, unknown> | undefined;
  if (inline && typeof inline.data === "string") {
    return { data: inline.data, mimeType: String(inline.mimeType ?? inline.mime_type ?? "image/png") };
  }
  const mime = (o.mime_type ?? o.mimeType) as string | undefined;
  if (typeof o.data === "string" && o.data.length > 200 && (o.type === "image" || mime?.startsWith("image/"))) {
    return { data: o.data, mimeType: mime ?? "image/png" };
  }
  if (typeof o.b64_json === "string") return { data: o.b64_json, mimeType: "image/png" };

  // Prefer the documented shortcut, then walk everything else (last image wins for "steps").
  if (o.output_image) {
    const hit = findImage(o.output_image, depth + 1);
    if (hit) return hit;
  }
  const values = Array.isArray(node) ? [...node].reverse() : Object.values(o);
  for (const v of values) {
    const hit = findImage(v, depth + 1);
    if (hit) return hit;
  }
  return null;
}
