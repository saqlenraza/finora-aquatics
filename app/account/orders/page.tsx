"use client";

import Link from "next/link";
import { useCart } from "@/components/CartContext";
import { money } from "@/lib/utils";
import {
  useAccountPhone, useAccountData, PhoneLogin, AccountShell,
} from "@/components/AccountPortal";

export default function MyOrdersPage() {
  const { phone, save, loaded } = useAccountPhone();
  const { data, busy } = useAccountData(phone);
  const { products, add, openDrawer } = useCart();

  const reorder = (items: { productId: string; qty: number }[]) => {
    items.forEach((i) => {
      const p = products.find((x) => x.id === i.productId);
      if (p && p.status === "live") for (let n = 0; n < i.qty; n++) add(p.id);
    });
    openDrawer();
  };

  return (
    <div className="page wrap">
      <div className="page-head">
        <div className="eyebrow"><span className="dot" />Order history</div>
        <h1>My <em>orders.</em></h1>
      </div>

      {!loaded ? null : phone.length !== 10 ? (
        <PhoneLogin onLogin={save} />
      ) : busy && !data ? (
        <p className="note">Loading orders…</p>
      ) : (
        <AccountShell phone={phone} onLogout={() => save("")} wallet={data?.profile?.walletBalance ?? 0}>
          {data?.orders.length ? (
            data.orders.map((o) => (
              <div className="order-card" key={o.orderId}>
                <div className="order-card-head">
                  <div>
                    <b>{o.orderNumber}</b>
                    <small className="note" style={{ display: "block", marginTop: 3 }}>
                      {new Date(o.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })} · {o.paymentStatus}
                    </small>
                  </div>
                  <span className={`chip ${o.orderStatus === "Delivered" ? "ok" : o.orderStatus === "Cancelled" ? "bad" : "warn"}`}>
                    {o.orderStatus}
                  </span>
                </div>

                <div className="order-items-line">
                  {o.items.map((i) => `${i.name} (${i.unit}) × ${i.qty}`).join(" · ")} — <b>{money(o.total)}</b>
                </div>

                <div className="order-actions">
                  <Link className="mini-btn" href={`/order/${o.orderId}`}>Live tracking</Link>
                  <Link className="mini-btn" href={`/order/${o.orderId}/invoice`}>Invoice ↓</Link>
                  <button className="mini-btn" onClick={() => reorder(o.items)}>1-click reorder ↻</button>
                  {o.orderStatus === "Delivered" && (
                    <Link className="mini-btn danger" href={`/order/${o.orderId}`}>Report DOA ⚠</Link>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="panel center" style={{ padding: 60 }}>
              <h3>No orders yet.</h3>
              <p className="note">Your live fish history, invoices and DOA claims will appear here.</p>
              <br />
              <Link className="btn" href="/shop">Shop live fish <span>→</span></Link>
            </div>
          )}

          {data?.claims.map((c) => (
            <div className="order-card" key={c.id}>
              <div className="order-card-head">
                <b>DOA claim · {c.orderId.slice(-8)}</b>
                <span className={`chip ${c.status === "approved" ? "ok" : c.status === "rejected" ? "bad" : "warn"}`}>{c.status}</span>
              </div>
              <div className="order-items-line">
                {c.affectedItems}<br />
                {c.status === "approved" && <>✓ <b>{money(c.creditAmount)}</b> credited to wallet — {c.adminNotes}</>}
                {c.status === "rejected" && <>✕ {c.adminNotes}</>}
                {c.status === "pending" && <>Under review by our team — unboxing proof received.</>}
              </div>
            </div>
          ))}
        </AccountShell>
      )}
    </div>
  );
}
