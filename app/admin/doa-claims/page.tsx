"use client";

/* DOA Claims review (PRD C / 4.6): inspect proof, approve → 1-click wallet
 * credit, or reject with a note. */

import { useCallback, useEffect, useState } from "react";
import { AdminLogin, AdminShell, useAdminGate } from "@/components/AdminPortal";
import { money } from "@/lib/utils";
import type { DoaClaim } from "@/lib/db";

export default function AdminClaimsPage() {
  const gate = useAdminGate();
  const { ok, loaded } = gate;
  const [claims, setClaims] = useState<DoaClaim[]>([]);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [flash, setFlash] = useState("");

  const load = useCallback(() => {
    if (!ok) return;
    fetch("/api/admin/data", { headers: { "x-admin-passcode": sessionStorage.getItem("finora-admin-passcode") || "" } })
      .then((r) => r.json())
      .then((d) => { if (d.ok) setClaims(d.doaClaims); })
      .catch(() => undefined);
  }, [ok]);

  useEffect(load, [load]);

  const act = async (id: string, action: "approve" | "reject") => {
    const r = await fetch("/api/doa-claims", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        "x-admin-passcode": sessionStorage.getItem("finora-admin-passcode") || "",
      },
      body: JSON.stringify({ id, action, adminNotes: notes[id] || "" }),
    });
    const d = await r.json();
    if (d.ok) {
      setFlash(action === "approve" ? "✓ Claim approved — wallet credited instantly" : "✓ Claim rejected");
      setTimeout(() => setFlash(""), 3500);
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
            <h3>DOA claims &amp; refunds</h3>
            <p className="note mb-2">
              Verify the unboxing proof, then approve to credit the customer&apos;s Finora
              wallet instantly (auto-calculated from the affected item&apos;s value) — or
              reject with a reason. Approved credits appear in the customer&apos;s account.
            </p>

            {claims.length ? claims.map((c) => (
              <div className="order-card" key={c.id}>
                <div className="order-card-head">
                  <div>
                    <b>Claim on {c.orderId.slice(-8)}</b>
                    <small className="note" style={{ display: "block", marginTop: 3 }}>
                      +91 {c.phone} · {new Date(c.createdAt).toLocaleString("en-IN")}
                    </small>
                  </div>
                  <span className={`chip ${c.status === "approved" ? "ok" : c.status === "rejected" ? "bad" : "warn"}`}>{c.status}</span>
                </div>

                <div className="order-items-line">
                  <b>Affected:</b> {c.affectedItems}<br />
                  <b>Proof attached:</b> 🎥 {c.proofName} ({(c.proofSize / 1024 / 1024).toFixed(1)} MB)
                  {c.status === "approved" && <> · <b>{money(c.creditAmount)}</b> credited to wallet</>}
                </div>

                {c.status === "pending" && (
                  <>
                    <div className="field mt-2">
                      <label>Admin note</label>
                      <input
                        placeholder="e.g. unboxing video verified, fish DOA confirmed"
                        value={notes[c.id] || ""}
                        onChange={(e) => setNotes((n) => ({ ...n, [c.id]: e.target.value }))}
                      />
                    </div>
                    <div className="row-actions">
                      <button className="mini-btn" onClick={() => act(c.id, "approve")}>Approve → wallet credit ✓</button>
                      <button className="mini-btn danger" onClick={() => act(c.id, "reject")}>Reject ✕</button>
                    </div>
                  </>
                )}
                {c.status !== "pending" && c.adminNotes && (
                  <small className="note" style={{ display: "block", marginTop: 8 }}>Note: {c.adminNotes}</small>
                )}
              </div>
            )) : (
              <p className="note">No claims yet. Claims appear when customers report DOA from a delivered order.</p>
            )}
          </div>
        </AdminShell>
      )}
    </>
  );
}
