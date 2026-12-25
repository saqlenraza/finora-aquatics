"use client";

import Link from "next/link";
import Image from "next/image";
import { useCart } from "./CartContext";
import { money, checkCompatibility } from "@/lib/utils";

export default function CartDrawer() {
  const {
    products, items, count, subtotal, drawerOpen,
    closeDrawer, setQty, remove, openOrderModal,
  } = useCart();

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
      "Existing tankmates (optional):",
      "Preferred delivery slot:",
      "",
      "Please confirm live stock availability and oxygenated shipping charges.",
    ].join("\n");
  };

  return (
    <>
      <div
        className={`overlay ${drawerOpen ? "open" : ""}`}
        onClick={closeDrawer}
        aria-hidden="true"
      />

      <aside
        className={`drawer ${drawerOpen ? "open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label="Your tank basket"
        aria-hidden={!drawerOpen}
      >
        <div className="drawer-head">
          <h3>Your tank basket</h3>
          <button className="close" aria-label="Close basket" onClick={closeDrawer}>×</button>
        </div>

        <div className="cart-items">
          {!count ? (
            <div className="empty">
              <h3>Your tank basket is empty.</h3>
              <p>Let&apos;s find some vibrant swimmers for your aquarium.</p>
              <br />
              <Link className="btn" href="/shop" onClick={closeDrawer}>
                Browse live fish <span>→</span>
              </Link>
            </div>
          ) : (
            <>
              {compat.level === "ok" && cartProducts.length > 1 && (
                <div className="compat-box ok" style={{ marginTop: 14 }}>
                  ✓ Tank-mate check passed — all fish in this basket are peaceful tropical community fish.
                </div>
              )}
              {compat.level === "warn" && (
                <div className="compat-box warn" style={{ marginTop: 14 }}>
                  ⚠ {compat.messages[0]}
                </div>
              )}
              {cartProducts.map((p) => (
                <div className="cart-item" key={p.id}>
                  <div className="cart-thumb" style={{ background: "#dcefe9" }}>
                    <Image src={p.image} alt={p.name} width={110} height={92} sizes="92px" />
                  </div>

                  <div className="cart-info">
                    <h4>{p.name}</h4>
                    <small>{p.unit} · {money(p.price)}</small>

                    <div className="quantity">
                      <button onClick={() => setQty(p.id, items[p.id] - 1)} aria-label={`Remove one ${p.name}`}>−</button>
                      <span>{items[p.id]}</span>
                      <button onClick={() => setQty(p.id, items[p.id] + 1)} aria-label={`Add one ${p.name}`}>+</button>
                    </div>
                  </div>

                  <strong>{money(p.price * items[p.id])}</strong>
                </div>
              ))}
              <button className="remove-btn" style={{ marginTop: 14 }} onClick={() => cartProducts.forEach((p) => remove(p.id))}>
                Empty basket
              </button>
            </>
          )}
        </div>

        <div className="cart-total">
          <div className="total-row">
            <span>Subtotal</span>
            <span>{money(subtotal)}</span>
          </div>

          <p>
            Live stock availability, oxygenated insulated box shipping, and delivery slot
            are confirmed at checkout. Orders ≥ ₹1,500 ship with free insulated-box packing.
          </p>

          <Link
            className="btn"
            href="/checkout"
            style={{ width: "100%", opacity: count ? 1 : 0.45, pointerEvents: count ? "auto" : "none" }}
            onClick={closeDrawer}
          >
            Secure checkout <span>↗</span>
          </Link>

          <button
            className="btn dark"
            style={{ width: "100%", marginTop: 12, opacity: count ? 1 : 0.45, pointerEvents: count ? "auto" : "none" }}
            disabled={!count}
            onClick={() => { closeDrawer(); openOrderModal(buildMessage()); }}
          >
            Order via WhatsApp <span>↗</span>
          </button>
        </div>
      </aside>
    </>
  );
}
