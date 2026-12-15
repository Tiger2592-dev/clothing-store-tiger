import Link from "next/link";
import { brand, categories } from "@/lib/store";

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-line/70 bg-surface/40">
      <div className="mx-auto grid max-w-[1440px] gap-10 px-4 py-12 sm:px-6 md:grid-cols-[2fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-2.5">
            {brand.logo && <img src={brand.logo} alt="" width={28} height={28} />}
            <span className="font-extrabold tracking-[0.18em]">{brand.name}</span>
          </div>
          <p className="mt-3 max-w-sm text-sm text-muted">{brand.tagline}</p>
        </div>
        <div>
          <h3 className="text-sm font-semibold">Shop</h3>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            {categories.map((c) => (
              <li key={c.id}>
                <Link className="hover:text-fg" href={`/shop?category=${c.id}`}>
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-semibold">Help</h3>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            <li>Shipping &amp; returns</li>
            <li>Size guide</li>
            <li>Contact us</li>
          </ul>
        </div>
      </div>
      <p className="border-t border-line/70 px-4 py-5 text-center text-xs text-muted">{brand.footer}</p>
    </footer>
  );
}
