"use client";

/* Admin dashboard (PRD C): today's orders, revenue, pending dispatch,
 * low-stock alerts, open DOA claims, contact messages, pincode requests. */

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { AdminLogin, AdminShell, useAdminGate } from "@/components/AdminPortal";
import { money } from "@/lib/utils";
import type { Order, DoaClaim, ContactMessage, PincodeRequest } from "@/lib/db";
import type { Product } from "@/lib/data";

interface Snapshot {
  products: Product[];
  orders: Order[];
  doaClaims: DoaClaim[];
  contactMessages: ContactMessage[];
  pincodeRequests: PincodeRequest[];
  users: Record<string, { walletBalance: number }>;
}

export default function AdminDashboard() {
  const gate = useAdminGate();
  const { ok, loaded } = gate;
  const [db, setDb] = useState<Snapshot | null>(null);

  const load = useCallback(() => {
    if (!ok) return;
    fetch("/api/admin/data", { headers: { "x-admin-passcode": sessionStorage.getItem("finora-admin-passcode") || "" } })
      .then((r) => r.json())
      .then((d) => { if (d.ok) setDb(d); })
      .catch(() => undefined);
  }, [ok]);

  useEffect(load, [load]);
  useEffect(() => {
    if (!ok) return;
    const t = setInterval(load, 10000);
    return () => clearInterval(t);
  }, [ok, load]);

  return (
    <>
      {!loaded ? null : !ok ? (
        <div className="page wrap"><AdminLogin gate={gate} /></div>
      ) : (
        <AdminShell onLogout={gate.logout}>
          {db && <Body db={db} />}
        </AdminShell>
      )}
    </>
  );
}

function Body({ db }: { db: Snapshot }) {
  const today = new Date().toDateString();
  const todaysOrders = db.orders.filter((o) => new Date(o.createdAt).toDateString() === today);
  const revenue = db.orders.filter((o) => o.orderStatus !== "Cancelled").reduce((s, o) => s + o.total, 0);
  const pendingDispatch = db.orders.filter(
    (o) => ["Placed", "Fasting", "Oxygen Packed"].includes(o.orderStatus),
  );
  const lowStock = db.products.filter((p) => p.status === "live" && p.stockQty <= 3);
  const openClaims = db.doaClaims.filter((c) => c.status === "pending");
  const walletTotal = Object.values(db.users).reduce((s, u) => s + u.walletBalance, 0);

  return (
    <>
      <div className="stat-grid">
        <div className="stat-cell">
          <small>Orders today</small>
          <b>{todaysOrders.length}</b>
          <div className="sub">{db.orders.length} lifetime</div>
        </div>
        <div className="stat-cell">
          <small>Total revenue</small>
          <b>{money(revenue)}</b>
          <div className="sub">excl. cancelled</div>
        </div>
        <div className="stat-cell">
          <small>Pending dispatch</small>
          <b>{pendingDispatch.length}</b>
          <div className="sub">fasting / packing stage</div>
        </div>
        <div className="stat-cell">
          <small>Open DOA claims</small>
          <b>{openClaims.length}</b>
          <div className="sub">wallet liability {money(walletTotal)}</div>
        </div>
      </div>

      <div className="checkout-layout">
        <div className="panel">
          <h3>⚠ Low-stock watchlist (≤ 3 left)</h3>
          {lowStock.length ? (
            <div className="table-wrap">
              <table className="data-table">
                <thead><tr><th>Product</th><th>Stock</th><th>Status</th><th></th></tr></thead>
                <tbody>
                  {lowStock.map((p) => (
                    <tr key={p.id}>
                      <td>{p.name}</td>
                      <td><b>{p.stockQty}</b></td>
                      <td><span className="chip warn">{p.status}</span></td>
                      <td><Link className="mini-btn" href="/admin/products">Restock</Link></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <p className="note">All live listings are comfortably stocked. ✓</p>}
        </div>

        <div className="panel">
          <h3>📬 Contact messages</h3>
          {db.contactMessages.length ? (
            db.contactMessages.slice(0, 4).map((m) => (
              <div key={m.id} className="order-items-line mb-2">
                <b>{m.name}</b> ({m.email})<br />
                {m.message.slice(0, 140)}
                <hr className="divider" />
              </div>
            ))
          ) : <p className="note">Inbox is clear.</p>}
        </div>
      </div>

      <div className="panel">
        <h3>📍 Requested pincodes (expansion queue)</h3>
        {db.pincodeRequests.length ? (
          <div className="tag-row">
            {db.pincodeRequests.map((r) => (
              <span className="chip" key={r.id}>{r.pincode} · {new Date(r.createdAt).toLocaleDateString("en-IN")}</span>
            ))}
          </div>
        ) : <p className="note">No pincode requests yet.</p>}
      </div>

      <div className="panel">
        <h3>🚚 Dispatch queue</h3>
        {pendingDispatch.length ? (
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>Order</th><th>Customer</th><th>Dispatch on</th><th>Status</th><th>Slot</th><th></th></tr></thead>
              <tbody>
                {pendingDispatch.map((o) => (
                  <tr key={o.orderId}>
                    <td><b>{o.orderNumber}</b></td>
                    <td>{o.name}<br /><small className="note">{o.city} — {o.pincode}</small></td>
                    <td>{o.dispatchDate}</td>
                    <td><span className="chip warn">{o.orderStatus}</span></td>
                    <td><small>{o.slot}</small></td>
                    <td><Link className="mini-btn" href="/admin/orders">Process</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p className="note">Nothing waiting — the packing table is clear. ✓</p>}
      </div>
    </>
  );
}
