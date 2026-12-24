"use client";

/* Order & Packing Manager (PRD C): advance statuses (Fasting → Oxygen Packed →
 * Dispatched), print packing slip, set AWB + tracking, cancel & restock. */

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AdminLogin, AdminShell, useAdminGate } from "@/components/AdminPortal";
import { money } from "@/lib/utils";
import type { Order } from "@/lib/db";

const STATUSES = ["Placed", "Fasting", "Oxygen Packed", "Dispatched", "Out for Delivery", "Delivered", "Cancelled"];

export default function AdminOrdersPage() {
  const gate = useAdminGate();
  const { ok, loaded } = gate;
  const [orders, setOrders] = useState<Order[]>([]);
  const [flash, setFlash] = useState("");

  const load = useCallback(() => {
    if (!ok) return;
    fetch("/api/admin/data", { headers: { "x-admin-passcode": sessionStorage.getItem("finora-admin-passcode") || "" } })
      .then((r) => r.json())
      .then((d) => { if (d.ok) setOrders(d.orders); })
      .catch(() => undefined);
  }, [ok]);

  useEffect(load, [load]);

  const patch = async (orderId: string, body: Record<string, unknown>, msg: string) => {
    const r = await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        "x-admin-passcode": sessionStorage.getItem("finora-admin-passcode") || "",
      },
      body: JSON.stringify({ orderId, ...body }),
    });
    const d = await r.json();
    if (d.ok) { setFlash(msg); setTimeout(() => setFlash(""), 3500); load(); }
  };

  return (
    <>
      {!loaded ? null : !ok ? (
        <div className="page wrap"><AdminLogin gate={gate} /></div>
      ) : (
        <AdminShell onLogout={gate.logout}>
          {flash && <div className="compat-box ok mb-2">{flash}</div>}

          <div className="panel">
            <h3>Order &amp; packing manager</h3>
            <p className="note mb-2">
              Advance each order through the live-transit pipeline. Status changes trigger
              WhatsApp updates (order tracking pages update live), and cancelling returns
              stock to inventory automatically.
            </p>

            {orders.length ? orders.map((o) => (
              <div className="order-card" key={o.orderId}>
                <div className="order-card-head">
                  <div>
                    <b>{o.orderNumber}</b>
                    <small className="note" style={{ display: "block", marginTop: 3 }}>
                      {o.name} · +91 {o.phone} · {o.city} — {o.pincode} · Zone {o.zone.toUpperCase()}
                    </small>
                    <small className="note">
                      {o.items.map((i) => `${i.name} (${i.unit}) × ${i.qty}`).join(" · ")} — <b>{money(o.total)}</b> · {o.paymentStatus}
                    </small>
                  </div>
                  <span className={`chip ${o.orderStatus === "Delivered" ? "ok" : o.orderStatus === "Cancelled" ? "bad" : "warn"}`}>
                    {o.orderStatus}
                  </span>
                </div>

                <div className="order-actions">
                  <select
                    defaultValue={o.orderStatus}
                    onChange={(e) => patch(o.orderId, { orderStatus: e.target.value }, `✓ ${o.orderNumber} → ${e.target.value} (WhatsApp update queued)`)}
                    aria-label={`Status for ${o.orderNumber}`}
                    style={{ border: "1px solid #082f3530", borderRadius: 10, padding: "8px 10px", fontSize: 13 }}
                  >
                    {STATUSES.map((s) => <option key={s}>{s}</option>)}
                  </select>

                  <input
                    placeholder="AWB number"
                    defaultValue={o.awb || ""}
                    onBlur={(e) => { if (e.target.value !== (o.awb || "")) patch(o.orderId, { awb: e.target.value }, `✓ AWB saved for ${o.orderNumber}`); }}
                    style={{ border: "1px solid #082f3530", borderRadius: 10, padding: "8px 10px", width: 140, fontSize: 13 }}
                    aria-label={`AWB for ${o.orderNumber}`}
                  />
                  <input
                    placeholder="Tracking URL"
                    defaultValue={o.trackingUrl || ""}
                    onBlur={(e) => { if (e.target.value !== (o.trackingUrl || "")) patch(o.orderId, { trackingUrl: e.target.value }, `✓ Tracking link saved for ${o.orderNumber}`); }}
                    style={{ border: "1px solid #082f3530", borderRadius: 10, padding: "8px 10px", width: 200, fontSize: 13 }}
                    aria-label={`Tracking URL for ${o.orderNumber}`}
                  />

                  <Link className="mini-btn" href={`/order/${o.orderId}/invoice`} target="_blank">Packing slip / invoice 🖨</Link>
                  {o.orderStatus !== "Cancelled" && (
                    <button
                      className="mini-btn danger"
                      onClick={() => patch(o.orderId, { cancel: true }, `✓ ${o.orderNumber} cancelled — stock returned to inventory`)}
                    >
                      Cancel &amp; restock
                    </button>
                  )}
                </div>

                {o.whatsappUpdates.length > 0 && (
                  <small className="note" style={{ display: "block", marginTop: 10 }}>
                    💬 Last WhatsApp update: {o.whatsappUpdates[0].note}
                  </small>
                )}
              </div>
            )) : (
              <p className="note">No orders yet — place one from the storefront to see the pipeline in action.</p>
            )}
          </div>
        </AdminShell>
      )}
    </>
  );
}
