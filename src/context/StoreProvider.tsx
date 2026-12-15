"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { getProduct, type Product } from "@/lib/store";
import { takeOff, wear, wornIds, type Outfit } from "@/lib/outfit";
import { flyToFittingRoom } from "@/lib/fly";

export interface CartLine {
  id: string;
  qty: number;
}

interface StoreState {
  ready: boolean;
  // cart
  cart: CartLine[];
  cartCount: number;
  subtotal: number;
  addToCart: (id: string, qty?: number) => void;
  addManyToCart: (ids: string[]) => void;
  setQty: (id: string, qty: number) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  // wishlist
  wishlist: string[];
  toggleWish: (id: string) => void;
  isWished: (id: string) => boolean;
  // fitting room
  outfit: Outfit;
  picks: string[];
  tryOn: (product: Product, sourceEl?: HTMLElement | null) => void;
  removePiece: (id: string) => void;
  startOver: () => void;
  roomOpen: boolean;
  setRoomOpen: (open: boolean) => void;
  // toast
  toast: string | null;
  notify: (msg: string) => void;
}

const Ctx = createContext<StoreState | null>(null);
const KEY = "store-state-v1";

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [outfit, setOutfit] = useState<Outfit>({});
  const [cartOpen, setCartOpen] = useState(false);
  const [roomOpen, setRoomOpenState] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const roomOpenRef = useRef(false);
  roomOpenRef.current = roomOpen;

  // Load saved state once (cart, wishlist and outfit survive a reload).
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || "{}");
      if (Array.isArray(saved.cart)) setCart(saved.cart.filter((l: CartLine) => getProduct(l.id)));
      if (Array.isArray(saved.wishlist)) setWishlist(saved.wishlist.filter((id: string) => getProduct(id)));
      if (saved.outfit && typeof saved.outfit === "object") setOutfit(saved.outfit);
      if (saved.roomOpen && window.matchMedia("(min-width: 1024px)").matches) setRoomOpenState(true);
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify({ cart, wishlist, outfit, roomOpen }));
    } catch {}
  }, [ready, cart, wishlist, outfit, roomOpen]);

  const notify = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  }, []);

  const addToCart = useCallback(
    (id: string, qty = 1) => {
      setCart((c) => {
        const line = c.find((l) => l.id === id);
        return line ? c.map((l) => (l.id === id ? { ...l, qty: l.qty + qty } : l)) : [...c, { id, qty }];
      });
      const p = getProduct(id);
      if (p) notify(`${p.name} added to cart`);
    },
    [notify]
  );

  const addManyToCart = useCallback(
    (ids: string[]) => {
      setCart((c) => {
        let next = [...c];
        for (const id of ids) {
          const line = next.find((l) => l.id === id);
          next = line ? next.map((l) => (l.id === id ? { ...l, qty: l.qty + 1 } : l)) : [...next, { id, qty: 1 }];
        }
        return next;
      });
      notify(`${ids.length} ${ids.length === 1 ? "piece" : "pieces"} added to cart`);
      setCartOpen(true);
    },
    [notify]
  );

  const setQty = useCallback((id: string, qty: number) => {
    setCart((c) => (qty <= 0 ? c.filter((l) => l.id !== id) : c.map((l) => (l.id === id ? { ...l, qty } : l))));
  }, []);

  const removeFromCart = useCallback((id: string) => setCart((c) => c.filter((l) => l.id !== id)), []);
  const clearCart = useCallback(() => setCart([]), []);

  const toggleWish = useCallback((id: string) => {
    setWishlist((w) => (w.includes(id) ? w.filter((x) => x !== id) : [...w, id]));
  }, []);
  const isWished = useCallback((id: string) => wishlist.includes(id), [wishlist]);

  const setRoomOpen = useCallback((open: boolean) => setRoomOpenState(open), []);

  const tryOn = useCallback(
    (product: Product, sourceEl?: HTMLElement | null) => {
      const isDesktop = window.matchMedia("(min-width: 1024px)").matches;
      // If the docked panel is sliding in, wait for it so the piece flies to the right spot.
      const delay = isDesktop && !roomOpenRef.current ? 420 : 0;
      if (isDesktop) setRoomOpenState(true);
      setOutfit((o) => wear(o, product));
      setTimeout(() => flyToFittingRoom(sourceEl ?? null, product.image), delay);
      if (!isDesktop) notify(`${product.name} is in your fitting room`);
    },
    [notify]
  );

  const removePiece = useCallback((id: string) => setOutfit((o) => takeOff(o, id)), []);
  const startOver = useCallback(() => setOutfit({}), []);

  const value = useMemo<StoreState>(() => {
    const cartCount = cart.reduce((n, l) => n + l.qty, 0);
    const subtotal = cart.reduce((s, l) => s + (getProduct(l.id)?.price ?? 0) * l.qty, 0);
    return {
      ready,
      cart,
      cartCount,
      subtotal,
      addToCart,
      addManyToCart,
      setQty,
      removeFromCart,
      clearCart,
      cartOpen,
      setCartOpen,
      wishlist,
      toggleWish,
      isWished,
      outfit,
      picks: wornIds(outfit),
      tryOn,
      removePiece,
      startOver,
      roomOpen,
      setRoomOpen,
      toast,
      notify,
    };
  }, [ready, cart, addToCart, addManyToCart, setQty, removeFromCart, clearCart, cartOpen, wishlist, toggleWish, isWished, outfit, tryOn, removePiece, startOver, roomOpen, setRoomOpen, toast, notify]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useStore must be used inside <StoreProvider>");
  return v;
}
