"use client";

import { useState } from "react";
import Link from "next/link";
import type { Product } from "@/lib/data";
import { money } from "@/lib/utils";
import { useCart } from "./CartContext";

/* PDP buy box: qty stepper + add to basket, or Notify-Me for quarantined stock
 * (PRD 4.5 back-in-stock alerts). */
export default function ProductBuyBox({ product }: { product: Product }) {
  const { add, openDrawer } = useCart();
  const [qty, setQty] = useState(1);
  const [alertContact, setAlertContact] = useState("");
  const [alertDone, setAlertDone] = useState(false);

  const live = product.status === "live" && product.stockQty > 0;
  const max = Math.min(99, product.stockQty || 99);

  const subscribe = async () => {
    if (!alertContact.trim()) return;
    await fetch("/api/stock-alerts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId: product.id, contact: alertContact.trim() }),
    });
    setAlertDone(true);
  };

  if (!live) {
    return (
      <div>
        <div className="compat-box warn">
          {product.status === "quarantine" ? (
            <>
              ⚠ This batch is completing its <b>7-day quarantine</b>
              {product.quarantineReleaseDate && <> and goes live on <b>{product.quarantineReleaseDate}</b>.</>}
            </>
          ) : (
            <>⚠ This listing is currently <b>out of stock</b>. New batches are graded weekly.</>
          )}
        </div>

        {!alertDone ? (
          <div className="pc-box">
            <b style={{ fontSize: 14 }}>🔔 Notify me on WhatsApp / Email when it&apos;s live</b>
            <div className="inline-input mt-1">
              <input
                placeholder="Phone or email"
                value={alertContact}
                onChange={(e) => setAlertContact(e.target.value)}
                aria-label="Contact for stock alert"
              />
              <button className="btn small dark" onClick={subscribe} disabled={!alertContact.trim()}>
                Notify me
              </button>
            </div>
            <small className="note" style={{ display: "block", marginTop: 8 }}>
              We ping you the moment the admin flips this batch from quarantine to live.
            </small>
          </div>
        ) : (
          <div className="compat-box ok">✓ You&apos;re on the alert list for this batch.</div>
        )}

        <Link className="btn ghost" href="/shop" style={{ marginTop: 14 }}>
          Browse ready-to-ship fish <span>→</span>
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="qty-row">
        <div className="qty-box">
          <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity">−</button>
          <span aria-live="polite">{qty}</span>
          <button onClick={() => setQty((q) => Math.min(max, q + 1))} aria-label="Increase quantity">+</button>
        </div>
        <small className="note">{product.stockQty} units live in stock — max {max} per order</small>
      </div>

      <div className="hero-buttons" style={{ gap: 16 }}>
        <button
          className="btn"
          onClick={() => { for (let i = 0; i < qty; i++) add(product.id); openDrawer(); }}
        >
          Add to tank basket · {money(product.price * qty)} <span>↗</span>
        </button>
        <Link className="text-link" href="/checkout" style={{ color: "var(--ocean)", borderBottomColor: "#082f3550" }}>
          Go to checkout <span>→</span>
        </Link>
      </div>
    </div>
  );
}
