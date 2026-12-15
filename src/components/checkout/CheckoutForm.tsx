"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { brand, formatPrice, getProduct } from "@/lib/store";
import { placeOrder } from "@/lib/payments";
import { useStore } from "@/context/StoreProvider";
import { LockIcon, Spinner } from "../icons";

const input =
  "h-12 w-full rounded-xl border border-line bg-raised px-4 text-[15px] text-fg placeholder:text-muted outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/25";

export default function CheckoutForm() {
  const router = useRouter();
  const { cart, subtotal, clearCart, ready } = useStore();
  const [busy, setBusy] = useState(false);
  const shipping = subtotal >= brand.shipping.freeOver || subtotal === 0 ? 0 : brand.shipping.flatRate;
  const total = subtotal + shipping;

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const v = (k: string) => String(f.get(k) ?? "").trim();
    setBusy(true);
    try {
      await placeOrder({
        contact: { email: v("email"), phone: v("phone") },
        shipping: { name: v("name"), address: v("address"), city: v("city"), country: v("country"), postalCode: v("postal") },
        lines: cart.map((l) => ({ id: l.id, qty: l.qty, price: getProduct(l.id)?.price ?? 0 })),
        total,
      });
      clearCart();
      router.push("/checkout/success");
    } finally {
      setBusy(false);
    }
  }

  if (ready && cart.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <h1 className="text-3xl font-bold">Your cart is empty</h1>
        <p className="mt-2 text-muted">Add a few pieces before checking out.</p>
        <Link href="/shop" className="mt-6 inline-flex h-12 items-center rounded-full bg-accent px-6 font-semibold text-on-accent">
          Back to the shop
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight">Checkout</h1>
      <form onSubmit={submit} className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_400px]">
        <div className="space-y-8">
          <fieldset className="rounded-3xl border border-line bg-surface p-6">
            <legend className="px-2 text-sm font-semibold">Contact details</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <input className={input} name="email" type="email" placeholder="Email" autoComplete="email" required />
              <input className={input} name="phone" type="tel" placeholder="Phone (optional)" autoComplete="tel" />
            </div>
          </fieldset>

          <fieldset className="rounded-3xl border border-line bg-surface p-6">
            <legend className="px-2 text-sm font-semibold">Shipping address</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <input className={`${input} sm:col-span-2`} name="name" placeholder="Full name" autoComplete="name" required />
              <input className={`${input} sm:col-span-2`} name="address" placeholder="Street address" autoComplete="street-address" required />
              <input className={input} name="city" placeholder="City" autoComplete="address-level2" required />
              <input className={input} name="postal" placeholder="Postal code" autoComplete="postal-code" />
              <input className={`${input} sm:col-span-2`} name="country" placeholder="Country" autoComplete="country-name" required />
            </div>
          </fieldset>

          <fieldset className="rounded-3xl border border-line bg-surface p-6">
            <legend className="px-2 text-sm font-semibold">Payment</legend>
            <div className="flex items-start gap-3 rounded-2xl border border-dashed border-accent/50 bg-accent/5 p-4 text-sm">
              <LockIcon className="mt-0.5 shrink-0 text-accent" />
              <p className="text-muted">
                Payments are a placeholder in this demo. No card is charged. Connect Stripe or your local payment provider in{" "}
                <code className="rounded bg-raised px-1.5 py-0.5 text-xs text-fg">src/lib/payments.ts</code>.
              </p>
            </div>
          </fieldset>
        </div>

        <aside className="h-fit rounded-3xl border border-line bg-surface p-6 lg:sticky lg:top-[120px]">
          <h2 className="text-lg font-semibold">Order summary</h2>
          <ul className="mt-4 space-y-3">
            {cart.map((l) => {
              const p = getProduct(l.id);
              if (!p) return null;
              return (
                <li key={l.id} className="flex items-center gap-3">
                  <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-lg">
                    <Image src={p.image} alt={p.name} fill sizes="56px" className="object-cover" />
                    <span className="absolute right-0.5 top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-[10px] font-bold text-on-accent">
                      {l.qty}
                    </span>
                  </div>
                  <span className="flex-1 text-sm">{p.name}</span>
                  <span className="text-sm font-semibold">{formatPrice(p.price * l.qty)}</span>
                </li>
              );
            })}
          </ul>
          <dl className="mt-5 space-y-2 border-t border-line pt-4 text-sm">
            <div className="flex justify-between text-muted">
              <dt>Subtotal</dt>
              <dd className="text-fg">{formatPrice(subtotal)}</dd>
            </div>
            <div className="flex justify-between text-muted">
              <dt>Shipping</dt>
              <dd className="text-fg">{shipping === 0 ? "Free" : formatPrice(shipping)}</dd>
            </div>
            <div className="flex justify-between border-t border-line pt-3 text-base font-bold">
              <dt>Total</dt>
              <dd>{formatPrice(total)}</dd>
            </div>
          </dl>
          <button
            type="submit"
            disabled={busy || !cart.length}
            className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-accent font-semibold text-on-accent shadow-glow transition hover:brightness-110 disabled:opacity-50"
          >
            {busy ? <Spinner className="h-5 w-5" /> : <LockIcon width={18} height={18} />}
            {busy ? "Placing order…" : `Place order · ${formatPrice(total)}`}
          </button>
        </aside>
      </form>
    </div>
  );
}
