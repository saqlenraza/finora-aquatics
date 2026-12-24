"use client";

/* Global cart + toast state. Products are passed from the server layout so
 * the drawer renders instantly; quantities persist in localStorage. */

import {
  createContext, useCallback, useContext, useEffect, useMemo, useRef, useState,
} from "react";
import type { Product } from "@/lib/data";
import { CART_KEY, money, checkCompatibility } from "@/lib/utils";
import { SITE } from "@/lib/config";

interface CartCtx {
  products: Product[];
  items: Record<string, number>;
  count: number;
  subtotal: number;
  add: (id: string, qty?: number) => void;
  setQty: (id: string, qty: number) => void;
  remove: (id: string) => void;
  clear: () => void;
  qtyOf: (id: string) => number;
  drawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  toast: (msg: string) => void;
  orderModal: { open: boolean; message: string };
  openOrderModal: (message: string) => void;
  closeOrderModal: () => void;
  bump: number;
}

const Ctx = createContext<CartCtx | null>(null);

export function useCart(): CartCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}

export function CartProvider({ products, children }: { products: Product[]; children: React.ReactNode }) {
  const [items, setItems] = useState<Record<string, number>>({});
  const [hydrated, setHydrated] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const [toastVisible, setToastVisible] = useState(false);
  const [orderModal, setOrderModal] = useState({ open: false, message: "" });
  const [bump, setBump] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(CART_KEY) || "{}");
      const clean: Record<string, number> = {};
      products.forEach((p) => {
        if (Number.isInteger(saved[p.id]) && saved[p.id] > 0) clean[p.id] = Math.min(saved[p.id], 99);
      });
      setItems(clean);
    } catch { /* ignore */ }
    setHydrated(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!hydrated) return; // never clobber saved cart before it loads (StrictMode-safe)
    try { localStorage.setItem(CART_KEY, JSON.stringify(items)); } catch { /* ignore */ }
  }, [items, hydrated]);

  const toast = useCallback((msg: string) => {
    setToastMsg(msg);
    setToastVisible(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setToastVisible(false), 2400);
  }, []);

  const add = useCallback((id: string, qty = 1) => {
    setItems((prev) => {
      const next = Math.min(99, (prev[id] || 0) + qty);
      if (prev[id] && next === prev[id]) return prev;
      return { ...prev, [id]: next };
    });
    const p = products.find((x) => x.id === id);
    toast(`✓ ${p ? p.name : "Item"} added to your tank basket`);
    setBump((b) => b + 1);
  }, [products, toast]);

  const setQty = useCallback((id: string, qty: number) => {
    setItems((prev) => {
      const next = { ...prev };
      if (qty <= 0) delete next[id];
      else next[id] = Math.min(99, qty);
      return next;
    });
  }, []);

  const remove = useCallback((id: string) => {
    setItems((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  }, []);

  const clear = useCallback(() => setItems({}), []);

  const qtyOf = useCallback((id: string) => items[id] || 0, [items]);

  const { count, subtotal, cartProducts } = useMemo(() => {
    let c = 0, s = 0;
    const cps: Product[] = [];
    products.forEach((p) => {
      const q = items[p.id];
      if (q && q > 0) { c += q; s += q * p.price; cps.push(p); }
    });
    return { count: c, subtotal: s, cartProducts: cps };
  }, [items, products]);

  const compat = useMemo(
    () => checkCompatibility(cartProducts.map((p) => ({ temperament: p.temperament, waterType: p.waterType }))),
    [cartProducts],
  );

  const openDrawer = useCallback(() => setDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);
  const openOrderModal = useCallback((message: string) => setOrderModal({ open: true, message }), []);
  const closeOrderModal = useCallback(() => setOrderModal({ open: false, message: "" }), []);

  /* lock scroll while drawer or modal open */
  useEffect(() => {
    document.body.style.overflow = drawerOpen || orderModal.open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [drawerOpen, orderModal.open]);

  /* Escape closes */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (orderModal.open) closeOrderModal();
        else if (drawerOpen) closeDrawer();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [drawerOpen, orderModal.open, closeDrawer, closeOrderModal]);

  const value: CartCtx = {
    products, items, count, subtotal,
    add, setQty, remove, clear, qtyOf,
    drawerOpen, openDrawer, closeDrawer,
    toast, orderModal, openOrderModal, closeOrderModal,
    bump,
  };

  void compat; // consumed by drawer/cart views directly via checkCompatibility

  return (
    <Ctx.Provider value={value}>
      {children}
      <div className={`toast ${toastVisible ? "show" : ""}`} role="status" aria-live="polite">
        {toastMsg}
      </div>
      <OrderModal message={orderModal.message} open={orderModal.open} />
    </Ctx.Provider>
  );
}

/* ---------- WhatsApp order preview modal ---------- */

function OrderModal({ message, open }: { message: string; open: boolean }) {
  const { closeOrderModal, toast } = useCart();

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      toast("✓ Order message copied");
    } catch {
      toast("Could not copy — select the text manually");
    }
  };

  const send = () => {
    if (/^\d{8,15}$/.test(SITE.whatsappNumber)) {
      window.open(`https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <div
      className={`modal ${open ? "open" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-hidden={!open}
      onClick={(e) => { if (e.target === e.currentTarget) closeOrderModal(); }}
    >
      <div className="modal-card">
        <div className="modal-head">
          <h3>WhatsApp Order Preview</h3>
          <button className="close" aria-label="Close order preview" onClick={closeOrderModal}>×</button>
        </div>
        <p className="modal-note">
          Add your business WhatsApp number in <code>lib/config.ts</code> to send orders directly.
          Here is your ready message:
        </p>
        <div className="order-preview">{message}</div>
        <div className="modal-actions">
          <button className="btn" onClick={copy}>Copy order message</button>
          {/^\d{8,15}$/.test(SITE.whatsappNumber) && (
            <button className="btn dark" onClick={send}>Open WhatsApp <span>↗</span></button>
          )}
          <button className="btn-secondary" onClick={closeOrderModal}>Done</button>
        </div>
      </div>
    </div>
  );
}
