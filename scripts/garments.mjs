// Vector artwork for the sample products and the mannequin.
// Every garment is drawn on the same 400 x 800 canvas as the mannequin,
// so the transparent cut-outs line up with the body when stacked.
// Run `npm run assets` to (re)build the PNG/JPG files in /public.

export const W = 400;
export const H = 800;

const shade = (id, a = 0.28, b = 0.32) => `
  <linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#fff" stop-opacity="${a}"/>
    <stop offset="0.45" stop-color="#fff" stop-opacity="0"/>
    <stop offset="1" stop-color="#000" stop-opacity="${b}"/>
  </linearGradient>`;

/* ---------- body ---------- */
export function mannequin() {
  return `
  <defs>
    <linearGradient id="skin" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#d9d6d1"/>
      <stop offset="0.35" stop-color="#fbfaf8"/>
      <stop offset="0.7" stop-color="#f1efec"/>
      <stop offset="1" stop-color="#cfcbc5"/>
    </linearGradient>
    <radialGradient id="floor" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#000" stop-opacity="0.22"/>
      <stop offset="1" stop-color="#000" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <ellipse cx="200" cy="782" rx="120" ry="14" fill="url(#floor)"/>
  <g fill="url(#skin)" stroke="#bfbab3" stroke-width="1.2">
    <!-- legs -->
    <path d="M146 410 L198 410 L196 600 Q195 690 190 748 L160 748 Q156 690 152 600 Z"/>
    <path d="M202 410 L254 410 L248 600 Q244 690 240 748 L210 748 Q205 690 204 600 Z"/>
    <!-- feet -->
    <path d="M158 744 L192 744 Q196 762 188 770 L146 770 Q140 760 158 744 Z"/>
    <path d="M208 744 L242 744 Q260 760 254 770 L212 770 Q204 762 208 744 Z"/>
    <!-- arms -->
    <path d="M128 172 Q108 182 104 230 L96 330 Q92 380 94 420 Q100 438 112 432 L114 410 L124 330 L136 240 Z"/>
    <path d="M272 172 Q292 182 296 230 L304 330 Q308 380 306 420 Q300 438 288 432 L286 410 L276 330 L264 240 Z"/>
    <!-- torso -->
    <path d="M186 140 L214 140 L216 156 Q262 160 276 176 Q282 200 270 250 Q258 300 252 350 Q262 385 260 420 L140 420 Q138 385 148 350 Q142 300 130 250 Q118 200 124 176 Q138 160 184 156 Z"/>
    <!-- neck & head -->
    <path d="M186 118 L214 118 L214 150 L186 150 Z"/>
    <ellipse cx="200" cy="82" rx="36" ry="46"/>
  </g>
  <path d="M200 160 L200 410" stroke="#000" stroke-opacity="0.04" stroke-width="2"/>`;
}

/* ---------- tops ---------- */
const teeBody = `M172 146 Q200 170 228 146 L282 164 L314 236 L270 254 L262 226 L262 408 L138 408 L138 226 L130 254 L86 236 L118 164 Z`;
const longBody = `M172 146 Q200 170 228 146 L284 166 Q300 200 306 300 L316 418 L286 424 L270 300 L264 244 L266 414 L134 414 L136 244 L130 300 L114 424 L84 418 L94 300 Q100 200 116 166 Z`;

function tee(color, extra = "", id = "tee") {
  return `
  <defs>${shade(`${id}s`)}</defs>
  <g>
    <path d="${teeBody}" fill="${color}" stroke="#000" stroke-opacity="0.35" stroke-width="1.5"/>
    <path d="${teeBody}" fill="url(#${id}s)"/>
    <path d="M172 146 Q200 170 228 146 Q200 160 172 146 Z" fill="#000" fill-opacity="0.35"/>
    <path d="M174 148 Q200 176 226 148" fill="none" stroke="#000" stroke-opacity="0.25" stroke-width="5"/>
    <path d="M150 300 Q170 320 160 380 M250 290 Q236 330 244 390" fill="none" stroke="#000" stroke-opacity="0.12" stroke-width="3"/>
    ${extra}
  </g>`;
}

export const logoTee = () =>
  tee("#1d1d22", `
    <g transform="translate(222 192)">
      <circle r="11" fill="none" stroke="#f4f4f5" stroke-width="2.6"/>
      <path d="M-5 5 L0 -6 L5 5" fill="none" stroke="#f4f4f5" stroke-width="2.6" stroke-linejoin="round"/>
    </g>`, "lt");

export const graphicTee = () =>
  tee("#ece8e1", `
    <g transform="translate(200 250)">
      <circle r="44" fill="#7c3aed"/>
      <circle cx="18" cy="-10" r="26" fill="#f97316"/>
      <path d="M-46 30 Q0 -10 46 30" fill="none" stroke="#111" stroke-width="7" stroke-linecap="round"/>
      <path d="M-30 -36 L30 36" stroke="#111" stroke-width="4" stroke-linecap="round"/>
    </g>`, "gt");

function longTop(color, extra = "", id = "lt2") {
  return `
  <defs>${shade(`${id}s`)}</defs>
  <g>
    <path d="${longBody}" fill="${color}" stroke="#000" stroke-opacity="0.35" stroke-width="1.5"/>
    <path d="${longBody}" fill="url(#${id}s)"/>
    <!-- rib hem and cuffs -->
    <path d="M134 396 L266 396 L266 414 L134 414 Z" fill="#000" fill-opacity="0.18"/>
    <path d="M86 404 L115 409 L114 424 L84 418 Z M314 404 L285 409 L286 424 L316 418 Z" fill="#000" fill-opacity="0.2"/>
    <path d="M150 300 Q168 330 160 384 M250 290 Q234 330 244 386 M104 300 Q112 340 106 390 M296 300 Q288 340 294 390" fill="none" stroke="#000" stroke-opacity="0.12" stroke-width="3"/>
    ${extra}
  </g>`;
}

export const crewneck = () =>
  longTop("#5b21b6", `
    <path d="M172 146 Q200 176 228 146" fill="none" stroke="#000" stroke-opacity="0.3" stroke-width="8"/>`, "cn");

export const hoodie = () =>
  longTop("#8b8d93", `
    <path d="M160 156 Q160 112 200 108 Q240 112 240 156 Q222 182 200 184 Q178 182 160 156 Z" fill="#7a7c82" stroke="#000" stroke-opacity="0.3" stroke-width="1.5"/>
    <path d="M174 152 Q200 176 226 152" fill="none" stroke="#000" stroke-opacity="0.35" stroke-width="6"/>
    <path d="M190 172 L188 230 M210 172 L212 230" stroke="#e5e5e5" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M156 318 L244 318 L256 380 L144 380 Z" fill="#000" fill-opacity="0.12" stroke="#000" stroke-opacity="0.25"/>`, "hd");

/* ---------- outer layer ---------- */
export const varsity = () => {
  const sleeveL = `M118 160 Q90 170 82 232 L80 330 L74 426 L112 432 L122 330 L136 240 Z`;
  const sleeveR = `M282 160 Q310 170 318 232 L320 330 L326 426 L288 432 L278 330 L264 240 Z`;
  const bodyL = `M118 160 L170 142 Q182 168 194 196 L194 424 L130 424 L132 240 Z`;
  const bodyR = `M282 160 L230 142 Q218 168 206 196 L206 424 L270 424 L268 240 Z`;
  return `
  <defs>${shade("vjs", 0.22, 0.4)}</defs>
  <g stroke="#000" stroke-opacity="0.4" stroke-width="1.5">
    <path d="${sleeveL}" fill="#efe7d6"/><path d="${sleeveR}" fill="#efe7d6"/>
    <path d="${sleeveL}" fill="url(#vjs)" stroke="none"/><path d="${sleeveR}" fill="url(#vjs)" stroke="none"/>
    <path d="${bodyL}" fill="#141416"/><path d="${bodyR}" fill="#141416"/>
    <path d="${bodyL}" fill="url(#vjs)" stroke="none"/><path d="${bodyR}" fill="url(#vjs)" stroke="none"/>
  </g>
  <!-- collar, cuffs, hem: purple / white stripes -->
  <g>
    <path d="M170 142 Q182 168 194 196 L188 200 Q176 172 162 146 Z M230 142 Q218 168 206 196 L212 200 Q224 172 238 146 Z" fill="#7c3aed"/>
    <rect x="130" y="404" width="64" height="20" fill="#7c3aed"/><rect x="206" y="404" width="64" height="20" fill="#7c3aed"/>
    <rect x="130" y="410" width="64" height="4" fill="#fff"/><rect x="206" y="410" width="64" height="4" fill="#fff"/>
    <path d="M75 410 L113 416 L112 432 L74 426 Z M325 410 L287 416 L288 432 L326 426 Z" fill="#7c3aed"/>
    <path d="M75 417 L113 423 L113 426 L75 420 Z M325 417 L287 423 L287 426 L325 420 Z" fill="#fff"/>
  </g>
  <g fill="#d4d4d8">
    <circle cx="188" cy="230" r="3"/><circle cx="188" cy="280" r="3"/><circle cx="188" cy="330" r="3"/><circle cx="188" cy="380" r="3"/>
  </g>`;
};

/* ---------- bottoms ---------- */
export const joggers = () => {
  const p = `M140 396 L260 396 L262 452 L254 600 L250 742 L208 742 L204 520 L200 470 L196 520 L192 742 L150 742 L146 600 L138 452 Z`;
  return `
  <defs>${shade("jgs", 0.18, 0.4)}</defs>
  <g>
    <path d="${p}" fill="#18181b" stroke="#000" stroke-opacity="0.5" stroke-width="1.5"/>
    <path d="${p}" fill="url(#jgs)"/>
    <rect x="140" y="396" width="120" height="18" fill="#000" fill-opacity="0.35"/>
    <path d="M196 414 L192 446 M204 414 L208 446" stroke="#e4e4e7" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M150 724 L192 724 L192 742 L150 742 Z M208 724 L250 724 L250 742 L208 742 Z" fill="#000" fill-opacity="0.35"/>
    <path d="M166 470 Q176 560 168 700 M234 470 Q224 560 232 700" fill="none" stroke="#fff" stroke-opacity="0.06" stroke-width="4"/>
  </g>`;
};

/* ---------- shoes ---------- */
export const sneakers = () => {
  const shoe = (x, flip) => `
    <g transform="translate(${x} 0) ${flip ? "scale(-1 1)" : ""}">
      <path d="M-26 742 L14 742 Q24 752 32 758 Q40 764 36 772 L-30 772 Q-36 760 -26 742 Z" fill="#fafafa" stroke="#a1a1aa" stroke-width="1.4"/>
      <path d="M-32 766 L37 766 L36 776 L-31 776 Z" fill="#e4e4e7" stroke="#a1a1aa" stroke-width="1"/>
      <path d="M-14 746 L4 760 M-8 744 L10 756" stroke="#d4d4d8" stroke-width="2"/>
    </g>`;
  return shoe(172, true) + shoe(228, false);
};

/* ---------- hats ---------- */
export const dadCap = () => `
  <defs>${shade("dcs", 0.2, 0.4)}</defs>
  <g>
    <path d="M160 82 Q160 30 200 30 Q240 30 240 82 Z" fill="#222226" stroke="#000" stroke-opacity="0.5" stroke-width="1.5"/>
    <path d="M160 82 Q160 30 200 30 Q240 30 240 82 Z" fill="url(#dcs)"/>
    <path d="M200 30 L200 82" stroke="#000" stroke-opacity="0.35" stroke-width="1.5"/>
    <ellipse cx="200" cy="86" rx="50" ry="12" fill="#1a1a1d" stroke="#000" stroke-opacity="0.5"/>
    <circle cx="200" cy="31" r="3.5" fill="#2b2b30"/>
    <g transform="translate(200 62)">
      <circle r="7" fill="none" stroke="#f4f4f5" stroke-width="1.8"/>
      <path d="M-3 3 L0 -4 L3 3" fill="none" stroke="#f4f4f5" stroke-width="1.8"/>
    </g>
  </g>`;

export const beanie = () => `
  <defs>${shade("bns", 0.22, 0.38)}</defs>
  <g>
    <path d="M162 80 Q160 26 200 24 Q240 26 238 80 Z" fill="#6d28d9" stroke="#000" stroke-opacity="0.4" stroke-width="1.5"/>
    <path d="M162 80 Q160 26 200 24 Q240 26 238 80 Z" fill="url(#bns)"/>
    ${Array.from({ length: 9 }, (_, i) => `<path d="M${172 + i * 7} 34 L${170 + i * 7.5} 76" stroke="#000" stroke-opacity="0.15" stroke-width="2"/>`).join("")}
    <rect x="158" y="70" width="84" height="26" rx="6" fill="#5b21b6" stroke="#000" stroke-opacity="0.4"/>
    ${Array.from({ length: 13 }, (_, i) => `<path d="M${164 + i * 6} 72 L${164 + i * 6} 94" stroke="#000" stroke-opacity="0.18" stroke-width="2"/>`).join("")}
  </g>`;

export const garments = {
  "logo-tee": logoTee,
  "graphic-tee": graphicTee,
  hoodie,
  crewneck,
  "varsity-jacket": varsity,
  joggers,
  "white-sneakers": sneakers,
  "dad-cap": dadCap,
  beanie,
};

// Side-profile sneaker used only for the product photo.
export const sneakerProduct = () => `
  <g>
    <path d="M62 130 L60 84 Q60 58 88 56 Q112 74 146 66 L184 50 Q206 44 224 58 L244 80 Q302 92 342 106 Q362 114 358 130 Z" fill="#fafafa" stroke="#a1a1aa" stroke-width="2"/>
    <path d="M88 56 Q112 74 146 66 Q120 62 94 52 Z" fill="#3f3f46"/>
    <path d="M60 84 Q90 92 112 120 L62 126 Z" fill="#7c3aed" fill-opacity="0.9"/>
    <path d="M150 112 Q210 70 300 104" fill="none" stroke="#e4e4e7" stroke-width="5" stroke-linecap="round"/>
    <path d="M178 60 L198 88 M196 54 L216 82 M214 54 L232 78" stroke="#d4d4d8" stroke-width="4" stroke-linecap="round"/>
    <path d="M50 128 L364 128 Q368 150 352 156 L62 156 Q46 150 50 128 Z" fill="#f4f4f5" stroke="#a1a1aa" stroke-width="2"/>
    <path d="M54 144 L362 144" stroke="#d4d4d8" stroke-width="2"/>
  </g>`;

// Crop box (x, y, w, h) used for the product photo of each garment.
export const cropBoxes = {
  "logo-tee": [70, 120, 260, 310],
  "graphic-tee": [70, 120, 260, 310],
  hoodie: [62, 92, 276, 350],
  crewneck: [62, 120, 276, 330],
  "varsity-jacket": [56, 120, 288, 330],
  joggers: [100, 380, 200, 380],
  "white-sneakers": [120, 720, 160, 70],
  "dad-cap": [140, 16, 120, 90],
  beanie: [146, 12, 108, 96],
};
