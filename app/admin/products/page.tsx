"use client";

/* Product & Stock Manager (PRD C): edit stock, set quarantine release dates,
 * flip In Quarantine → Live (fires Back-in-Stock alerts), adjust prices. */

import { useCallback, useEffect, useState } from "react";
import { AdminLogin, AdminShell, useAdminGate } from "@/components/AdminPortal";
import { money } from "@/lib/utils";
import type { Product } from "@/lib/data";
import type { StockAlert } from "@/lib/db";

export default function AdminProductsPage() {
  const gate = useAdminGate();
  const { ok, loaded } = gate;
  const [products, setProducts] = useState<Product[]>([]);
  const [alerts, setAlerts] = useState<StockAlert[]>([]);
  const [flash, setFlash] = useState("");

  const load = useCallback(() => {
    if (!ok) return;
    fetch("/api/admin/data", { headers: { "x-admin-passcode": sessionStorage.getItem("finora-admin-passcode") || "" } })
      .then((r) => r.json())
      .then((d) => { if (d.ok) { setProducts(d.products); setAlerts(d.stockAlerts); } })
      .catch(() => undefined);
  }, [ok]);

  useEffect(load, [load]);

  const save = async (p: Product, patch: Partial<Product>) => {
    const r = await fetch("/api/admin/products", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        "x-admin-passcode": sessionStorage.getItem("finora-admin-passcode") || "",
      },
      body: JSON.stringify({ id: p.id, ...patch }),
    });
    const d = await r.json();
    if (d.ok) {
      setFlash(
        d.wentLive
          ? `✓ ${p.name} is now LIVE — ${d.alertsNotified} back-in-stock alert(s) fired via WhatsApp/Email`
          : `✓ ${p.name} updated`,
      );
      setTimeout(() => setFlash(""), 4000);
      load();
    }
  };

  return (
    <>
      {!loaded ? null : !ok ? (
        <div className="page wrap"><AdminLogin gate={gate} /></div>
      ) : (
        <AdminShell onLogout={gate.logout}>
          {flash && <div className="compat-box ok mb-2">{flash}</div>}

          <div className="panel">
            <h3>Product &amp; stock manager</h3>
            <p className="note mb-2">
              Set stock counts, flip quarantine batches to Live (auto-fires back-in-stock
              alerts), and adjust pricing. Storefront reads this table in real time.
            </p>

            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Product</th><th>Stock</th><th>Price ₹</th><th>Status</th>
                    <th>Quarantine release</th><th>Alerts</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((p) => {
                    const subs = alerts.filter((a) => a.productId === p.id);
                    return (
                      <tr key={p.id}>
                        <td>
                          <b>{p.name}</b><br />
                          <small className="note">{p.unit} · {p.category}</small>
                        </td>
                        <td>
                          <input
                            type="number" min={0} defaultValue={p.stockQty} style={{ width: 70 }}
                            onBlur={(e) => { const v = Number(e.target.value); if (v !== p.stockQty) save(p, { stockQty: v }); }}
                            aria-label={`Stock for ${p.name}`}
                          />
                        </td>
                        <td>
                          <input
                            type="number" min={1} defaultValue={p.price} style={{ width: 80 }}
                            onBlur={(e) => { const v = Number(e.target.value); if (v !== p.price) save(p, { price: v }); }}
                            aria-label={`Price for ${p.name}`}
                          />
                          <br /><small className="note">was {money(p.price)}</small>
                        </td>
                        <td>
                          <select
                            defaultValue={p.status}
                            onChange={(e) => save(p, { status: e.target.value as Product["status"] })}
                            aria-label={`Status for ${p.name}`}
                          >
                            <option value="live">Live</option>
                            <option value="quarantine">In quarantine</option>
                            <option value="out_of_stock">Out of stock</option>
                          </select>
                        </td>
                        <td>
                          <input
                            type="date"
                            defaultValue={p.quarantineReleaseDate || ""}
                            onChange={(e) => save(p, { quarantineReleaseDate: e.target.value })}
                            aria-label={`Release date for ${p.name}`}
                          />
                        </td>
                        <td>
                          {subs.length ? (
                            <>
                              <span className="chip">{subs.length} waiting</span><br />
                              <small className="note">{subs.filter((s) => s.notified).length} notified</small>
                            </>
                          ) : <small className="note">—</small>}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="panel">
            <h3>Back-in-stock alert log</h3>
            {alerts.length ? (
              <div className="table-wrap">
                <table className="data-table">
                  <thead><tr><th>Product</th><th>Contact</th><th>Channel</th><th>Status</th></tr></thead>
                  <tbody>
                    {alerts.map((a) => (
                      <tr key={a.id}>
                        <td>{products.find((p) => p.id === a.productId)?.name || a.productId}</td>
                        <td>{a.contact}</td>
                        <td>{a.channel}</td>
                        <td>{a.notified ? <span className="chip ok">notified ✓</span> : <span className="chip warn">queued</span>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : <p className="note">No subscribers yet.</p>}
          </div>
        </AdminShell>
      )}
    </>
  );
}
