"use client";

/* Delivery Zones & Pincodes manager (PRD C): fees, zone toggles, pincode
 * ranges, blackout dates. */

import { useCallback, useEffect, useState } from "react";
import { AdminLogin, AdminShell, useAdminGate } from "@/components/AdminPortal";
import type { ZonesConfig } from "@/lib/data";

export default function AdminZonesPage() {
  const gate = useAdminGate();
  const { ok, loaded } = gate;
  const [zones, setZones] = useState<ZonesConfig | null>(null);
  const [flash, setFlash] = useState("");
  const [newFrom, setNewFrom] = useState("");
  const [newTo, setNewTo] = useState("");
  const [newZone, setNewZone] = useState<"local" | "express">("local");
  const [blocked, setBlocked] = useState("");

  const load = useCallback(() => {
    if (!ok) return;
    fetch("/api/admin/data", { headers: { "x-admin-passcode": sessionStorage.getItem("finora-admin-passcode") || "" } })
      .then((r) => r.json())
      .then((d) => { if (d.ok) setZones(d.zones); })
      .catch(() => undefined);
  }, [ok]);

  useEffect(load, [load]);

  const patch = async (body: Record<string, unknown>, msg: string) => {
    const r = await fetch("/api/admin/zones", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        "x-admin-passcode": sessionStorage.getItem("finora-admin-passcode") || "",
      },
      body: JSON.stringify(body),
    });
    if ((await r.json()).ok) { setFlash(msg); setTimeout(() => setFlash(""), 3000); load(); }
  };

  return (
    <>
      {!loaded ? null : !ok ? (
        <div className="page wrap"><AdminLogin gate={gate} /></div>
      ) : (
        <AdminShell onLogout={gate.logout}>
          {flash && <div className="compat-box ok mb-2">{flash}</div>}
          {zones && (
            <>
              {(["local", "express"] as const).map((z) => (
                <div className="panel" key={z}>
                  <div className="flex-between mb-2">
                    <h3 style={{ marginBottom: 0 }}>{zones[z].label}</h3>
                    <span className={`chip ${zones[z].isActive ? "ok" : "bad"}`}>
                      {zones[z].isActive ? "Active" : "Paused"}
                    </span>
                  </div>

                  <div className="form-grid">
                    <div className="field">
                      <label>Shipping fee ₹</label>
                      <input
                        type="number" defaultValue={zones[z].shippingFee}
                        onBlur={(e) => patch({ zone: z, shippingFee: e.target.value }, "✓ Shipping fee updated")}
                      />
                    </div>
                    {z === "local" && (
                      <div className="field">
                        <label>Packing fee ₹</label>
                        <input
                          type="number" defaultValue={zones[z].packingFee}
                          onBlur={(e) => patch({ zone: z, packingFee: e.target.value }, "✓ Packing fee updated")}
                        />
                      </div>
                    )}
                  </div>

                  <div className="tag-row">
                    {zones[z].ranges.map((r, i) => (
                      <span className="chip" key={`${r.from}-${r.to}`} style={{ cursor: "pointer" }}
                            title="Click to remove range"
                            onClick={() => patch({ zone: z, removeRange: i }, "✓ Range removed")}>
                        {r.from}–{r.to} ✕
                      </span>
                    ))}
                  </div>
                  <small className="note">Click a range chip to remove it.</small>

                  <div className="row-actions mt-2">
                    <button className="mini-btn" onClick={() => patch({ zone: z, isActive: !zones[z].isActive }, "✓ Zone toggled")}>
                      {zones[z].isActive ? "Pause zone" : "Activate zone"}
                    </button>
                  </div>
                </div>
              ))}

              <div className="panel">
                <h3>Add pincode range</h3>
                <div className="inline-input mb-2">
                  <select value={newZone} onChange={(e) => setNewZone(e.target.value as "local" | "express")}
                          style={{ border: "1px solid #082f3530", borderRadius: 10, padding: "10px 14px" }}>
                    <option value="local">Zone A · Local</option>
                    <option value="express">Zone B · Express</option>
                  </select>
                  <input placeholder="From e.g. 400001" value={newFrom} onChange={(e) => setNewFrom(e.target.value.replace(/\D/g, "").slice(0, 6))} />
                  <input placeholder="To e.g. 400999" value={newTo} onChange={(e) => setNewTo(e.target.value.replace(/\D/g, "").slice(0, 6))} />
                  <button
                    className="btn small dark"
                    disabled={!newFrom || !newTo}
                    onClick={() => { patch({ zone: newZone, newRange: { from: newFrom, to: newTo } }, "✓ Pincode range added"); setNewFrom(""); setNewTo(""); }}
                  >
                    Add range
                  </button>
                </div>
              </div>

              <div className="panel">
                <h3>Holiday / blackout dates</h3>
                <p className="note mb-2">Comma-separated dates (YYYY-MM-DD). Dispatch calendar skips these for live orders.</p>
                <div className="inline-input">
                  <input
                    placeholder="2027-01-26, 2027-03-04"
                    defaultValue={zones.blockedDates.join(", ")}
                    onChange={(e) => setBlocked(e.target.value)}
                    style={{ flex: 1 }}
                  />
                  <button className="btn small dark" onClick={() => patch({ blockedDates: blocked.split(",").map((s) => s.trim()).filter(Boolean) }, "✓ Blackout dates saved")}>
                    Save dates
                  </button>
                </div>
              </div>
            </>
          )}
        </AdminShell>
      )}
    </>
  );
}
