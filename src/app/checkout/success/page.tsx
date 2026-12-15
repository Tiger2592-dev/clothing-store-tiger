"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CheckIcon } from "@/components/icons";

export default function SuccessPage() {
  const [order, setOrder] = useState<{ orderId: string; contact?: { email: string } } | null>(null);
  useEffect(() => {
    try {
      setOrder(JSON.parse(sessionStorage.getItem("last-order") || "null"));
    } catch {}
  }, []);

  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <span className="animate-pop mx-auto grid h-16 w-16 place-items-center rounded-full bg-accent text-on-accent shadow-glow">
        <CheckIcon width={30} height={30} />
      </span>
      <h1 className="mt-6 text-3xl font-bold">Thanks for your order</h1>
      {order && (
        <p className="mt-2 text-muted">
          Order <span className="font-semibold text-fg">{order.orderId}</span>
          {order.contact?.email ? ` · a confirmation will go to ${order.contact.email}` : ""}
        </p>
      )}
      <p className="mt-2 text-sm text-muted">This is a demo checkout, so no payment was taken.</p>
      <Link href="/shop" className="mt-8 inline-flex h-12 items-center rounded-full bg-accent px-6 font-semibold text-on-accent">
        Keep shopping
      </Link>
    </div>
  );
}
