"use client";

import Image from "next/image";
import { useRef } from "react";
import { formatPrice, isOnSale, type Product } from "@/lib/store";
import { useStore } from "@/context/StoreProvider";
import { BagPlusIcon, HangerIcon, HeartIcon, Stars } from "../icons";

export default function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const { tryOn, addToCart, toggleWish, isWished, outfit } = useStore();
  const imgRef = useRef<HTMLDivElement>(null);
  const wished = isWished(product.id);
  const sale = isOnSale(product);
  const wearing = outfit[product.layer] === product.id;

  return (
    <article
      className="group animate-fade-up flex flex-col overflow-hidden rounded-3xl border border-line/80 bg-surface shadow-soft transition duration-300 hover:-translate-y-1 hover:border-accent/40 hover:shadow-glow"
      style={{ animationDelay: `${Math.min(index, 8) * 45}ms` }}
    >
      <div ref={imgRef} className="relative aspect-[4/5] overflow-hidden bg-raised">
        <Image
          src={product.image}
          alt={product.name}
          fill
          sizes="(min-width: 1280px) 22vw, (min-width: 768px) 30vw, 50vw"
          className="object-cover transition duration-700 group-hover:scale-[1.06]"
        />
        {sale && (
          <span className="absolute left-3 top-3 rounded-full bg-accent px-2.5 py-1 text-[11px] font-bold tracking-wider text-on-accent">
            SALE
          </span>
        )}
        {wearing && (
          <span className="absolute bottom-3 left-3 rounded-full bg-bg/80 px-2.5 py-1 text-[11px] font-medium text-fg backdrop-blur">
            In fitting room
          </span>
        )}
        <button
          onClick={() => toggleWish(product.id)}
          aria-pressed={wished}
          aria-label={wished ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
          className={`absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full backdrop-blur transition active:scale-90 ${
            wished ? "bg-accent text-on-accent" : "bg-bg/60 text-fg hover:bg-bg/90"
          }`}
        >
          <HeartIcon filled={wished} width={17} height={17} />
        </button>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center gap-1.5 text-xs text-muted">
          <Stars rating={product.rating} size={13} />
          <span>{product.rating.toFixed(1)}</span>
          {product.reviews ? <span className="opacity-70">({product.reviews})</span> : null}
        </div>
        <h3 className="text-[15px] font-semibold text-fg">{product.name}</h3>
        <div className="flex items-baseline gap-2">
          <span className={`text-lg font-bold ${sale ? "text-accent" : "text-fg"}`}>{formatPrice(product.price)}</span>
          {sale && <span className="text-sm text-muted line-through">{formatPrice(product.compareAtPrice!)}</span>}
        </div>
        <div className="mt-auto flex gap-2 pt-1">
          <button
            onClick={() => tryOn(product, imgRef.current)}
            aria-label={`Try on ${product.name}`}
            className={`flex h-10 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-full border text-sm font-semibold transition active:scale-95 ${
              wearing
                ? "border-accent bg-accent/15 text-accent"
                : "border-line text-fg hover:border-accent hover:text-accent"
            }`}
          >
            <HangerIcon width={18} height={18} className="shrink-0" />
            <span className="truncate">{wearing ? "Wearing" : "Try on"}</span>
          </button>
          <button
            onClick={() => addToCart(product.id)}
            title="Add to cart"
            aria-label={`Add ${product.name} to cart`}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-accent text-on-accent transition hover:brightness-110 active:scale-90"
          >
            <BagPlusIcon />
          </button>
        </div>
      </div>
    </article>
  );
}
