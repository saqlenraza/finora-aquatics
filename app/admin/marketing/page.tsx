"use client";

/* Coupons & Banners manager (PRD C). */

import { useCallback, useEffect, useState } from "react";
import { AdminLogin, AdminShell, useAdminGate } from "@/components/AdminPortal";
import type { Coupon } from "@/lib/data";

export default function AdminMarketingPage() {
  const gate = useAdminGate();
  const { ok, loaded } = gate;
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [flash, setFlash] = useState("");
  const [form, setForm] = useState({ code: "", discountType: "percent", value: "", minOrderValue: "", expiresAt: "2027-12-31" });

  const load = useCallback(() => {
    if (!ok) return;
    fetch("/api/admin/data", { headers: { "x-admin-passcode": sessionStorage.getItem("finora-admin-passcode") || "" } })
      .then((r) => r.json())
      .then((d) => { if (d.ok) setCoupons(d.coupons); })
      .catch(() => undefined);
  }, [ok]);

  useEffect(load, [load]);

  const create = async () => {
    const r = await fetch("/api/admin/coupons", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-admin-passcode": sessionStorage.getItem("finora-admin-passcode") || "",
      },
      body: JSON.stringify(form),
    });
    const d = await r.json();
    setFlash(d.ok ? "✓ Coupon created" : d.message || "Failed");
    setTimeout(() => setFlash(""), 3000);
    if (d.ok) { setForm({ ...form, code: "", value: "", minOrderValue: "" }); load(); }
  };

  const toggle = async (code: string, isActive: boolean) => {
    await fetch("/api/admin/coupons", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        "x-admin-passcode": sessionStorage.getItem("finora-admin-passcode") || "",
      },
      body: JSON.stringify({ code, isActive }),
    });
    load();
  };

  return (
    <>
      {!loaded ? null : !ok ? (
        <div className="page wrap"><AdminLogin gate={gate} /></div>
      ) : (
        <AdminShell onLogout={gate.logout}>
          {flash && <div className="compat-box ok mb-2">{flash}</div>}

          <div className="panel">
            <h3>Active coupons</h3>
            <div className="table-wrap">
              <table className="data-table">
                <thead><tr><th>Code</th><th>Type</th><th>Value</th><th>Min order</th><th>Expires</th><th>Status</th><th></th></tr></thead>
                <tbody>
                  {coupons.map((c) => (
                    <tr key={c.code}>
                      <td><b>{c.code}</b></td>
                      <td>{c.discountType}</td>
                      <td>{c.discountType === "percent" ? `${c.value}%` : `₹${c.value}`}</td>
                      <td>₹{c.minOrderValue.toLocaleString("en-IN")}</td>
                      <td>{c.expiresAt}</td>
                      <td>{c.isActive ? <span className="chip ok">active</span> : <span className="chip bad">disabled</span>}</td>
                      <td>
                        <button className="mini-btn" onClick={() => toggle(c.code, !c.isActive)}>
                          {c.isActive ? "Disable" : "Enable"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="panel">
            <h3>Create coupon</h3>
            <div className="form-grid">
              <div className="field">
                <label>Code</label>
                <input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="DIWALI20" />
              </div>
              <div className="field">
                <label>Type</label>
                <select value={form.discountType} onChange={(e) => setForm({ ...form, discountType: e.target.value })}>
                  <option value="percent">Percent</option>
                  <option value="flat">Flat ₹</option>
                </select>
              </div>
              <div className="field">
                <label>Value</label>
                <input type="number" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} />
              </div>
              <div className="field">
                <label>Min order ₹</label>
                <input type="number" value={form.minOrderValue} onChange={(e) => setForm({ ...form, minOrderValue: e.target.value })} />
              </div>
              <div className="field wide">
                <label>Expires at</label>
                <input type="date" value={form.expiresAt} onChange={(e) => setForm({ ...form, expiresAt: e.target.value })} />
              </div>
            </div>
            <button className="btn small dark" onClick={create} disabled={!form.code || !form.value}>Create coupon</button>
          </div>

          <div className="panel">
            <h3>Homepage banner &amp; featured fish</h3>
            <p className="note">
              The homepage hero currently features the Red Mosaic Big Ear guppy with a
              static editorial layout (best LCP). Featured products and banner copy are
              controlled from <code>lib/data.ts</code> + the hero slider — wiring them to
              this panel is a Phase-3 upgrade once a CMS-backed store is connected.
            </p>
          </div>
        </AdminShell>
      )}
    </>
  );
}
