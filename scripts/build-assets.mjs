// Builds the sample images in /public from the vector art in garments.mjs.
//   npm run assets
// You only need this if you want to regenerate the bundled sample images.
// When you use your own photos, just drop them in /public and update data/store.json.
import sharp from "sharp";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { W, H, mannequin, garments, cropBoxes, sneakerProduct } from "./garments.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pub = (...p) => path.join(root, "public", ...p);
const SCALE = 2;

const svgDoc = (w, h, inner, viewBox = `0 0 ${w} ${h}`) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${viewBox}">${inner}</svg>`;

async function render(svg, file, opts = {}) {
  let img = sharp(Buffer.from(svg), { density: 72 * (opts.density ?? 1) });
  if (opts.jpg) img = img.flatten({ background: "#0b0b0d" }).jpeg({ quality: 88, mozjpeg: true });
  else img = img.png({ compressionLevel: 9 });
  await img.toFile(file);
  console.log("wrote", path.relative(root, file));
}

async function main() {
  await mkdir(pub("products"), { recursive: true });
  await mkdir(pub("cutouts"), { recursive: true });
  await mkdir(pub("mannequin"), { recursive: true });

  // Mannequin on a light studio background
  const studio = `
    <defs><radialGradient id="studio" cx="0.5" cy="0.38" r="0.75">
      <stop offset="0" stop-color="#fafafa"/><stop offset="0.7" stop-color="#e7e5e4"/><stop offset="1" stop-color="#d6d3d1"/>
    </radialGradient></defs>
    <rect width="${W}" height="${H}" fill="url(#studio)"/>
    <rect y="690" width="${W}" height="110" fill="#000" fill-opacity="0.03"/>`;
  // With background: sent to the AI image model as the base photo
  await render(svgDoc(W * SCALE, H * SCALE, studio + mannequin(), `0 0 ${W} ${H}`), pub("mannequin", "mannequin.png"));
  // Transparent: used by the no-API fallback, under the cut-outs
  await render(svgDoc(W * SCALE, H * SCALE, mannequin(), `0 0 ${W} ${H}`), pub("mannequin", "mannequin-cutout.png"));

  for (const [id, draw] of Object.entries(garments)) {
    const art = draw();
    // Transparent cut-out, same canvas as the mannequin
    await render(svgDoc(W * SCALE, H * SCALE, art, `0 0 ${W} ${H}`), pub("cutouts", `${id}.png`));

    // Product photo: garment centred on a dark studio background (4:5)
    const PW = 800, PH = 1000, pad = 120;
    const side = id === "white-sneakers";
    const [x, y, w, h] = side ? [40, 30, 340, 140] : cropBoxes[id];
    const photoArt = side ? sneakerProduct() : art;
    const bg = `
      <defs>
        <radialGradient id="bg" cx="0.5" cy="0.42" r="0.8">
          <stop offset="0" stop-color="#26232e"/><stop offset="0.55" stop-color="#131217"/><stop offset="1" stop-color="#08080a"/>
        </radialGradient>
        <radialGradient id="glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stop-color="#8b5cf6" stop-opacity="0.28"/><stop offset="1" stop-color="#8b5cf6" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="shadow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stop-color="#000" stop-opacity="0.6"/><stop offset="1" stop-color="#000" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="${PW}" height="${PH}" fill="url(#bg)"/>
      <ellipse cx="${PW / 2}" cy="${PH * 0.46}" rx="330" ry="330" fill="url(#glow)"/>
      <ellipse cx="${PW / 2}" cy="${PH - 120}" rx="260" ry="26" fill="url(#shadow)"/>
      <svg x="${pad}" y="${pad}" width="${PW - pad * 2}" height="${PH - pad * 2 - 40}" viewBox="${x} ${y} ${w} ${h}" preserveAspectRatio="xMidYMid meet">${photoArt}</svg>`;
    await render(svgDoc(PW, PH, bg), pub("products", `${id}.jpg`), { jpg: true });
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
