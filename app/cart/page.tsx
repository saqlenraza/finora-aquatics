"use client";

import Link from "next/link";
import Image from "next/image";
import { useCart } from "@/components/CartContext";
import { money, checkCompatibility } from "@/lib/utils";
import { FREE_PACKING_OVER } from "@/lib/config";
import { money as m } from "@/lib/utils";

export default function CartPage() {
  const { products, items, count, subtotal, setQty, remove, openOrderModal } = useCart();
  const cartProducts = products.filter((p) => items[p.id] > 0);
  const compat = checkCompatibility(
    cartProducts.map((p) => ({ temperament: p.temperament, waterType: p.waterType })),
  );

  const buildMessage = () => {
    const lines = cartProducts.map((p) =>
      `${p.name} (${p.unit}) × ${items[p.id]} — ${money(p.price * items[p.id])}`,
    );
    return [
      "Hello Finora Aquatics! I would like to order live aquarium fish:",
      "",
      ...lines,
      "",
      `Subtotal: ${money(subtotal)}`,
      "",
      "Name:",
      "Delivery address & Pincode:",
      "Tank size (litres):",
      "Preferred delivery slot:",
    ].join("\n");
  };

  return (
    <div className="page wrap">
      <div className="page-head">
        <div className="eyebrow"><span className="dot" />Tank basket</div>
        <h1>Your <em>basket.</em></h1>
      </div>

      {!count ? (
        <div className="panel center" style={{ padding: 70 }}>
          <h3>Your tank basket is empty.</h3>
          <p className="note">Let&apos;s find some vibrant swimmers for your aquarium.</p>
          <br />
          <Link className="btn" href="/shop">Browse live fish <span>→</span></Link>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="panel">
            {compat.level === "ok" && cartProducts.length > 1 && (
              <div className="compat-box ok">
                ✓ Tank-mate check passed — all fish in this basket are peaceful tropical
                community fish that can share one heated, planted tank.
              </div>
            )}
            {compat.level === "warn" && (
              <div className="compat-box warn">⚠ {compat.messages.join(" ")}</div>
            )}

            {cartProducts.map((p) => (
              <div className="cart-line" key={p.id}>
                <div className="cart-thumb" style={{ background: "#dcefe9" }}>
                  <Image src={p.image} alt={p.name} width={110} height={92} />
                </div>
                <div>
                  <h4>{p.name}</h4>
                  <small className="note">{p.unit} · {money(p.price)} / unit · {p.tank}</small>
                  <div className="cart-line-actions">
                    <div className="qty-box">
                      <button onClick={() => setQty(p.id, items[p.id] - 1)} aria-label="Decrease">−</button>
                      <span>{items[p.id]}</span>
                      <button onClick={() => setQty(p.id, Math.min(p.stockQty, items[p.id] + 1))} aria-label="Increase">+</button>
                    </div>
                    <button className="remove-btn" onClick={() => remove(p.id)}>Remove</button>
                  </div>
                </div>
                <b>{m(p.price * items[p.id])}</b>
              </div>
            ))}
          </div>

          <div className="panel">
            <h3>Order summary</h3>
            <div className="summary-rows">
              <div className="row"><span>Items</span><b>{count}</b></div>
              <div className="row"><span>Subtotal</span><b>{money(subtotal)}</b></div>
              <div className="row"><span>Shipping &amp; packing</span><b>Calculated at checkout</b></div>
              <div className="row free">
                <span>Insulated box + oxygen packing</span>
                <b>{subtotal >= FREE_PACKING_OVER ? "FREE" : "₹99 – ₹149"}</b>
              </div>
            </div>

            <p className="note">
              Live stock is re-verified on the server at checkout, and a 10-minute
              inventory hold reserves your fish while you pay.
            </p>

            <Link className="btn" href="/checkout" style={{ width: "100%" }}>
              Proceed to secure checkout <span>↗</span>
            </Link>
            <button className="btn dark" style={{ width: "100%", marginTop: 12 }} onClick={() => openOrderModal(buildMessage())}>
              Order via WhatsApp <span>↗</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
