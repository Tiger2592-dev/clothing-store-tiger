# NOVA SUPPLY — clothing store with a virtual fitting room

A dark, premium online clothing store built with **Next.js (App Router) + React + Tailwind CSS**.
Shoppers press the hanger **Try on** button on any product and a mannequin in the **Fitting room**
panel is dressed in the full outfit, layer by layer, before they buy.

- Home with hero banner, shop grid with instant filters, New arrivals and Sale pages, search, wishlist
- Fitting room docked on the left on desktop, bottom sheet + floating **Try it on** button on mobile
- AI outfit images (Google Gemini or OpenAI) with caching, and a no-API fallback that layers cut-outs
- Cart drawer, “Add the whole outfit to cart”, checkout page with a payment placeholder
- Everything a shop owner changes lives in **one file: `data/store.json`**

---

## 1. Run it locally

You need **Node.js 20 or newer** (`node -v`).

```bash
cd clothing-store
npm install
cp .env.example .env.local     # optional: add an image API key (see section 3)
npm run dev
```

Open http://localhost:3000.

Production build on your machine:

```bash
npm run build
npm start                      # serves on http://localhost:3000
```

---

## 2. Rebrand it in minutes

Open **`data/store.json`**:

| What | Where |
| --- | --- |
| Store name, short name (mobile), tagline | `brand.name`, `brand.shortName`, `brand.tagline` |
| Logo | put your file in `public/` and set `brand.logo` (e.g. `"/my-logo.svg"`) |
| Colours (background, text, **accent**, …) | `brand.colors` — the purple accent is `brand.colors.accent` |
| Currency | `brand.currency` (`"code": "SAR", "locale": "ar-SA"` etc.) |
| Hero headline, subtext, button, images | `brand.hero` |
| Top announcement bar | `brand.announcement` (empty string hides it) |
| Free-shipping threshold and flat rate | `brand.shipping` |
| Categories | `categories` |
| Products, prices, sale prices, ratings, photos | `products` |

Each product:

```json
{
  "id": "hoodie",                      // unique, used in URLs and the cart
  "name": "Hoodie",
  "price": 79,
  "compareAtPrice": 99,                // optional: shows the SALE badge and the struck-through price
  "category": "hoodies-sweats",        // one of the category ids
  "layer": "top",                      // top | outer | bottom | shoes | hat
  "rating": 4.9,
  "reviews": 342,
  "image": "/products/hoodie.jpg",     // product photo (dark background looks best, 4:5)
  "cutout": "/cutouts/hoodie.png",     // transparent PNG for the no-API fallback (see below)
  "description": "Brushed fleece pullover hoodie.",
  "addedAt": "2026-12-12"              // used by the "Newest" sort
}
```

### Product photos and cut-outs

- **Product photos** go in `public/products/`. Any size works; 4:5 portrait (e.g. 1200×1500) on a dark background matches the design.
- **Cut-outs** (only used when no AI key is set) go in `public/cutouts/`. Each one is a **transparent PNG on the same canvas as the
  mannequin (800×1600)** with the garment drawn where it sits on the body, so the layers line up when stacked.
  The easiest way to make one: open `public/mannequin/mannequin-cutout.png` in Photoshop/Figma/Photopea, place your
  background-removed garment on top of the body, hide the mannequin layer and export the PNG.
- **Mannequin**: `public/mannequin/mannequin.png` (with studio background) is what the AI model dresses;
  `mannequin-cutout.png` (transparent) is used by the fallback. Replace both to use a different mannequin or a real model photo.

> The bundled product photos, mannequin and cut-outs are **placeholder illustrations** generated from vector art
> (`scripts/garments.mjs`, rebuilt with `npm run assets`). Replace them with your real photos — no code changes needed.

---

## 3. AI outfit images (optional)

Without a key the fitting room still works: it stacks the transparent cut-outs on the mannequin.
With a key, every change to the outfit sends **the mannequin photo + the product photos** to an image-editing model,
which returns the mannequin wearing the whole look.

Put the key in `.env.local` (never in the code):

```bash
# Google Gemini (default) — key from https://aistudio.google.com/apikey
IMAGE_PROVIDER=gemini
GEMINI_API_KEY=your-key

# …or OpenAI — key from https://platform.openai.com/api-keys
IMAGE_PROVIDER=openai
OPENAI_API_KEY=your-key

# Optional: choose a specific model
IMAGE_MODEL=gemini-nano-banana-2.1      # Gemini default
# IMAGE_MODEL=gpt-image-1                # OpenAI default
```

Notes:
- Gemini uses the Interactions API (`/v1beta/interactions`). For older models such as `gemini-2.5-flash-image`
  set `GEMINI_API_STYLE=generateContent`.
- **Caching:** each outfit combination is generated once. The image is saved on the server
  (`.cache/outfits` locally, `/tmp/outfits` on Vercel, or `OUTFIT_CACHE_DIR`) and the shopper's browser remembers it too,
  so the same look is never generated twice. On serverless hosts `/tmp` is cleared now and then; for a permanent
  cache point `OUTFIT_CACHE_DIR` at a mounted disk, or swap `src/lib/try-on.ts` to save to S3/R2/Vercel Blob.
- If a call fails, the shopper sees the cut-out preview for that look instead of an error.
- **Add another provider** (Replicate, fal.ai, Stability…): write a function returning an `ImageProvider`
  in `src/lib/image-providers/` and add it to `index.ts`.

Layering rules (in `src/lib/outfit.ts`): one item per slot; the **outer layer** goes over the **top**; swapping the top while a
jacket is on changes what’s under it; removing the jacket shows the top again.

---

## 4. Payments

Checkout collects contact details and a shipping address and shows the order summary.
Payment is a placeholder in **`src/lib/payments.ts`** — no card is charged. To go live, create the payment on the server
(e.g. a Stripe Checkout Session in a new `src/app/api/checkout/route.ts`), redirect the shopper, and confirm the order
from the provider’s webhook. Keep secret keys in environment variables.

---

## 5. Deploy

### Vercel (recommended)

1. Push the folder to a GitHub repository.
2. On https://vercel.com → **Add New → Project** → import the repository (framework: Next.js, defaults are fine).
3. In **Settings → Environment Variables** add `GEMINI_API_KEY` (or `IMAGE_PROVIDER=openai` + `OPENAI_API_KEY`). Skip this to use the fallback.
4. Deploy. Every push to the main branch redeploys.

The try-on API allows up to 60 seconds per image (`maxDuration` in `src/app/api/try-on/route.ts`); on Vercel’s Hobby plan
this needs Fluid compute (on by default for new projects).

### Any Node server (VPS, Render, Railway, Docker…)

```bash
npm ci
npm run build
PORT=3000 GEMINI_API_KEY=your-key npm start
```

Put it behind Nginx/Caddy for HTTPS. The outfit cache lives in `.cache/outfits` next to the app.

### Static preview only

`STATIC_EXPORT=1 npm run build` (after temporarily moving `src/app/api` out of the way) produces a static site in `out/`
that runs the fitting room with the cut-out fallback only. Use the full Node deployment for AI images.

---

## Project structure

```
data/store.json                  brand, colours, categories, products (edit this)
public/products|cutouts|mannequin images
scripts/                         vector art + `npm run assets` to rebuild the placeholder images
src/app/                         pages: /, /shop, /new-arrivals, /sale, /checkout, /checkout/success
src/app/api/try-on/              AI outfit generation + cached image route
src/components/                  Header, Hero, Footer, shop/, fitting-room/, cart/, checkout/
src/context/StoreProvider.tsx    cart, wishlist and fitting-room state (saved in the browser)
src/lib/outfit.ts                layering rules
src/lib/try-on.ts                prompt, caching, image loading
src/lib/image-providers/         gemini.ts, openai.ts (swap or add providers)
src/lib/payments.ts              payment placeholder
```
