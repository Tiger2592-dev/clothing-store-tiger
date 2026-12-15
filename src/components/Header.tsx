"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { brand } from "@/lib/store";
import { useStore } from "@/context/StoreProvider";
import { BagIcon, HeartIcon, MenuIcon, SearchIcon, XIcon } from "./icons";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/new-arrivals", label: "New Arrivals" },
  { href: "/sale", label: "Sale" },
];

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { cartCount, wishlist, setCartOpen } = useStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [q, setQ] = useState("");
  const [bump, setBump] = useState(false);
  const ref = useRef<HTMLElement>(null);

  // Expose the header height so the docked fitting room sits right under it.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => document.documentElement.style.setProperty("--header-h", `${el.offsetHeight}px`));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => setMenuOpen(false), [pathname]);
  useEffect(() => {
    if (!cartCount) return;
    setBump(true);
    const t = setTimeout(() => setBump(false), 400);
    return () => clearTimeout(t);
  }, [cartCount]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(q.trim() ? `/shop?q=${encodeURIComponent(q.trim())}` : "/shop");
    setSearchOpen(false);
  };

  const searchField = (
    <form onSubmit={submit} role="search" className="relative">
      <SearchIcon className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" width={16} height={16} />
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search products"
        aria-label="Search products"
        className="h-10 w-full rounded-full border border-line bg-surface pl-9 pr-4 text-sm text-fg placeholder:text-muted outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/30"
      />
    </form>
  );

  return (
    <header ref={ref} className="sticky top-0 z-40">
      {brand.announcement && (
        <div className="flex h-8 items-center justify-center bg-accent px-4 text-center text-[12px] font-medium text-on-accent">
          <span className="truncate">{brand.announcement}</span>
        </div>
      )}
      <div className="border-b border-line/70 bg-bg/85 backdrop-blur-xl">
        <div className="mx-auto grid h-16 max-w-[1440px] grid-cols-[1fr_auto_1fr] items-center gap-2 px-3 sm:gap-4 sm:px-6">
          {/* Left: navigation */}
          <div className="flex items-center gap-1">
            <button
              className="grid h-10 w-10 place-items-center rounded-full text-fg hover:bg-surface lg:hidden"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Menu"
              aria-expanded={menuOpen}
            >
              {menuOpen ? <XIcon /> : <MenuIcon />}
            </button>
            <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
              {NAV.map((n) => {
                const active = n.href === "/" ? pathname === "/" : pathname.startsWith(n.href);
                return (
                  <Link
                    key={n.href}
                    href={n.href}
                    className={`rounded-full px-3.5 py-2 text-sm font-medium transition ${
                      active ? "bg-accent/15 text-accent" : "text-muted hover:bg-surface hover:text-fg"
                    } ${n.label === "Sale" && !active ? "text-accent/90" : ""}`}
                  >
                    {n.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Centre: logo */}
          <Link href="/" className="flex items-center gap-2.5" aria-label={`${brand.name} home`}>
            {brand.logo && <img src={brand.logo} alt="" width={30} height={30} className="h-[30px] w-[30px]" />}
            <span className="hidden whitespace-nowrap text-base font-extrabold tracking-[0.18em] text-fg sm:inline">{brand.name}</span>
            <span className="whitespace-nowrap text-[15px] font-extrabold tracking-[0.14em] text-fg sm:hidden">{brand.shortName ?? brand.name}</span>
          </Link>

          {/* Right: search, wishlist, cart */}
          <div className="flex items-center justify-end gap-0 sm:gap-2">
            <div className="hidden w-56 xl:block">{searchField}</div>
            <button
              className="grid h-10 w-10 place-items-center rounded-full text-fg hover:bg-surface xl:hidden"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Search"
            >
              <SearchIcon />
            </button>
            <Link
              href="/shop?wishlist=1"
              className="relative grid h-10 w-10 place-items-center rounded-full text-fg hover:bg-surface"
              aria-label={`Wishlist (${wishlist.length})`}
            >
              <HeartIcon filled={wishlist.length > 0} className={wishlist.length ? "text-accent" : ""} />
              {wishlist.length > 0 && <Badge n={wishlist.length} />}
            </Link>
            <button
              onClick={() => setCartOpen(true)}
              className="relative grid h-10 w-10 place-items-center rounded-full text-fg hover:bg-surface"
              aria-label={`Cart (${cartCount} items)`}
            >
              <BagIcon />
              <span className={bump ? "animate-pop absolute -right-0.5 -top-0.5" : "absolute -right-0.5 -top-0.5"}>
                <Badge n={cartCount} inline />
              </span>
            </button>
          </div>
        </div>

        {searchOpen && <div className="border-t border-line/70 px-4 py-3 xl:hidden animate-fade-in">{searchField}</div>}

        {menuOpen && (
          <nav className="border-t border-line/70 px-4 py-3 lg:hidden animate-fade-in" aria-label="Mobile">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className="block rounded-xl px-3 py-3 text-base font-medium text-fg hover:bg-surface">
                {n.label}
              </Link>
            ))}
          </nav>
        )}
      </div>
    </header>
  );
}

function Badge({ n, inline }: { n: number; inline?: boolean }) {
  return (
    <span
      className={`${inline ? "" : "absolute -right-0.5 -top-0.5"} grid h-[18px] min-w-[18px] place-items-center rounded-full bg-accent px-1 text-[10px] font-bold text-on-accent ring-2 ring-bg`}
    >
      {n}
    </span>
  );
}
