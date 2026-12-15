"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { brand, formatPrice, getProduct } from "@/lib/store";
import { useStore } from "@/context/StoreProvider";
import { ArrowRightIcon, BagIcon, MinusIcon, PlusIcon, TrashIcon, XIcon } from "../icons";

export default function CartDrawer() {
  const { cart, cartOpen, setCartOpen, setQty, removeFromCart, subtotal, cartCount, picks, addManyToCart } = useStore();
  const freeOver = brand.shipping.freeOver;
  const left = Math.max(0, freeOver - subtotal);
  const pct = Math.min(100, (subtotal / freeOver) * 100);

  useEffect(() => {
    if (!cartOpen) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setCartOpen(false);
    window.addEventListener("keydown", esc);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", esc);
      document.body.style.overflow = prev;
    };
  }, [cartOpen, setCartOpen]);

  if (!cartOpen) return null;

  return (
    <div className="fixed inset-0 z-[100]" role="dialog" aria-modal="true" aria-label="Cart">
      <div className="animate-fade-in absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setCartOpen(false)} />
      <div className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col border-l border-line bg-surface shadow-soft [animation:fade-in_.25s_ease]">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="text-lg font-bold">
            Your cart <span className="text-sm font-normal text-muted">({cartCount})</span>
          </h2>
          <button onClick={() => setCartOpen(false)} aria-label="Close cart" className="grid h-9 w-9 place-items-center rounded-full hover:bg-raised">
            <XIcon />
          </button>
        </div>

        {cart.length > 0 && (
          <div className="border-b border-line px-5 py-3">
            <p className="text-xs text-muted">
              {left > 0 ? (
                <>
                  Add <span className="font-semibold text-fg">{formatPrice(left)}</span> more for free shipping
                </>
              ) : (
                <span className="font-semibold text-accent">You’ve got free shipping</span>
              )}
            </p>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-raised">
              <div className="h-full rounded-full bg-accent transition-all duration-500" style={{ width: `${pct}%` }} />
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {cart.length === 0 ? (
            <div className="grid h-full place-items-center text-center">
              <div>
                <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-raised text-muted">
                  <BagIcon width={28} height={28} />
                </span>
                <p className="mt-4 font-semibold">Your cart is empty</p>
                <p className="mt-1 text-sm text-muted">Find something you like and try it on first.</p>
                {picks.length > 0 && (
                  <button onClick={() => addManyToCart(picks)} className="mt-5 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-on-accent">
                    Add your fitting-room outfit
                  </button>
                )}
              </div>
            </div>
          ) : (
            <ul className="space-y-4">
              {cart.map((line) => {
                const p = getProduct(line.id);
                if (!p) return null;
                return (
                  <li key={line.id} className="flex gap-4 rounded-2xl border border-line bg-raised/50 p-3">
                    <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl">
                      <Image src={p.image} alt={p.name} fill sizes="80px" className="object-cover" />
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-semibold">{p.name}</p>
                        <button onClick={() => removeFromCart(p.id)} aria-label={`Remove ${p.name}`} className="text-muted hover:text-fg">
                          <TrashIcon width={17} height={17} />
                        </button>
                      </div>
                      <p className="text-sm text-muted">{formatPrice(p.price)}</p>
                      <div className="mt-auto flex items-center justify-between">
                        <div className="flex items-center rounded-full border border-line">
                          <button onClick={() => setQty(p.id, line.qty - 1)} aria-label="Decrease quantity" className="grid h-8 w-8 place-items-center rounded-full hover:bg-raised">
                            <MinusIcon width={15} height={15} />
                          </button>
                          <span className="w-7 text-center text-sm font-semibold" aria-live="polite">
                            {line.qty}
                          </span>
                          <button onClick={() => setQty(p.id, line.qty + 1)} aria-label="Increase quantity" className="grid h-8 w-8 place-items-center rounded-full hover:bg-raised">
                            <PlusIcon width={15} height={15} />
                          </button>
                        </div>
                        <span className="font-semibold">{formatPrice(p.price * line.qty)}</span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {cart.length > 0 && (
          <div className="border-t border-line px-5 py-5">
            <div className="flex items-center justify-between text-sm text-muted">
              <span>Subtotal</span>
              <span className="text-lg font-bold text-fg">{formatPrice(subtotal)}</span>
            </div>
            <p className="mt-1 text-xs text-muted">Shipping and taxes are calculated at checkout.</p>
            <Link
              href="/checkout"
              onClick={() => setCartOpen(false)}
              className="mt-4 flex h-12 items-center justify-center gap-2 rounded-full bg-accent font-semibold text-on-accent shadow-glow transition hover:brightness-110"
            >
              Checkout <ArrowRightIcon />
            </Link>
            <button onClick={() => setCartOpen(false)} className="mt-2 h-11 w-full rounded-full text-sm font-medium text-muted hover:text-fg">
              Continue shopping
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
