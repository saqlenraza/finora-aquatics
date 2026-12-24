"use client";

/* Wishlist + Back-in-Stock alerts (PRD B / 4.5). Wishlist is client-side;
 * alert subscriptions are persisted server-side. */

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  useAccountPhone, PhoneLogin, AccountShell,
} from "@/components/AccountPortal";
import { WISH_KEY } from "@/lib/utils";
import { useCart } from "@/components/CartContext";
import type { Product } from "@/lib/data";
import { money } from "@/lib/utils";

export default function WishlistPage() {
  const { phone, save, loaded } = useAccountPhone();
  const [ids, setIds] = useState<string[]>([]);
  const { products, add } = useCart();
  const [alerts, setAlerts] = useState<Record<string, string>>({});

  useEffect(() => {
    try {
      setIds(JSON.parse(localStorage.getItem(WISH_KEY) || "[]"));
    } catch { /* ignore */ }
    const onStorage = () => {
      try { setIds(JSON.parse(localStorage.getItem(WISH_KEY) || "[]")); } catch { /* ignore */ }
    };
    window.addEventListener("finora-wishlist-change", onStorage);
    return () => window.removeEventListener("finora-wishlist-change", onStorage);
  }, []);

  const wishProducts = ids
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p));

  const notify = async (p: Product) => {
    if (!alerts[p.id]?.trim()) return;
    await fetch("/api/stock-alerts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId: p.id, contact: alerts[p.id].trim() }),
    });
    setAlerts((a) => ({ ...a, [p.id]: "✓ subscribed" }));
  };

  return (
    <div className="page wrap">
      <div className="page-head">
        <div className="eyebrow"><span className="dot" />Saved fish</div>
        <h1>Wishlist &amp; <em>alerts.</em></h1>
      </div>

      {!loaded ? null : phone.length !== 10 ? (
        <PhoneLogin onLogin={save} />
      ) : (
        <AccountShell phone={phone} onLogout={() => save("")}>
          {wishProducts.length ? (
            wishProducts.map((p) => {
              const live = p.status === "live" && p.stockQty > 0;
              return (
                <div className="order-card" key={p.id}>
                  <div className="cart-line" style={{ gridTemplateColumns: "80px 1fr auto", padding: 0, borderBottom: "none" }}>
                    <div className="cart-thumb" style={{ width: 80, height: 68 }}>
                      <Image src={p.image} alt={p.name} width={80} height={68} />
                    </div>
                    <div>
                      <h4>{p.name}</h4>
                      <small className="note">{money(p.price)} / {p.unit} · {live ? "Ready to ship" : p.status === "quarantine" ? "In quarantine" : "Out of stock"}</small>
                    </div>
                    {live ? (
                      <button className="mini-btn" onClick={() => add(p.id)}>Add to basket ＋</button>
                    ) : (
                      <div className="inline-input">
                        <input
                          placeholder="Phone / email"
                          value={alerts[p.id] === "✓ subscribed" ? "" : (alerts[p.id] || "")}
                          onChange={(e) => setAlerts((a) => ({ ...a, [p.id]: e.target.value }))}
                          style={{ maxWidth: 160 }}
                        />
                        <button className="mini-btn" onClick={() => notify(p)} disabled={alerts[p.id] === "✓ subscribed"}>
                          {alerts[p.id] === "✓ subscribed" ? "✓ Alert on" : "Notify me 🔔"}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          ) : (
            <div className="panel center" style={{ padding: 60 }}>
              <h3>Nothing saved yet.</h3>
              <p className="note">Tap the ♡ on any fish to watch it — we&apos;ll alert you when the batch passes quarantine.</p>
              <br />
              <Link className="btn" href="/shop">Browse live fish <span>→</span></Link>
            </div>
          )}

          <p className="note mt-2">
            Tip: heart buttons live on <Link className="link-btn" href="/shop">the shop page</Link>.
            Alerts fire automatically the moment our admin flips a batch to Live.
          </p>
        </AccountShell>
      )}
    </div>
  );
}
