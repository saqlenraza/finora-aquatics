"use client";

import { useState } from "react";
import { digitsOnly } from "@/lib/utils";

interface Result {
  ok: boolean;
  zone: string;
  label: string;
  eta: string;
  shippingFee: number;
  packingFee: number;
  dispatch: string;
}

/* Delivery-zone engine UI (PRD 4.3). Server API resolves the zone rules. */
export default function PincodeChecker({ compact = false }: { compact?: boolean }) {
  const [pin, setPin] = useState("");
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState<Result | null>(null);
  const [requested, setRequested] = useState(false);

  const check = async () => {
    if (digitsOnly(pin).length !== 6) {
      setRes({ ok: false, zone: "", label: "Enter a valid 6-digit pincode", eta: "", shippingFee: 0, packingFee: 0, dispatch: "" });
      return;
    }
    setBusy(true);
    try {
      const r = await fetch(`/api/pincode?pincode=${pin}`);
      const data = await r.json();
      setRes(data);
    } catch {
      setRes({ ok: false, zone: "", label: "Could not check right now — try again", eta: "", shippingFee: 0, packingFee: 0, dispatch: "" });
    } finally {
      setBusy(false);
    }
  };

  const requestPin = async () => {
    await fetch("/api/pincode-request", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pincode: pin }),
    });
    setRequested(true);
  };

  return (
    <div className="pc-box" style={compact ? { marginTop: 14 } : undefined}>
      <b style={{ fontSize: 14 }}>📍 Check live delivery for your pincode</b>
      <div className="inline-input mt-1">
        <input
          inputMode="numeric"
          maxLength={6}
          placeholder="e.g. 400001"
          value={pin}
          onChange={(e) => { setPin(e.target.value.replace(/\D/g, "").slice(0, 6)); setRes(null); setRequested(false); }}
          aria-label="Delivery pincode"
        />
        <button className="btn small dark" onClick={check} disabled={busy}>
          {busy ? "Checking…" : "Check"}
        </button>
      </div>

      {res && (
        <div className="pc-result">
          {res.ok ? (
            <>
              <span className="pill ok">{res.zone === "local" ? "Zone A · Local" : "Zone B · Express"}</span>
              <p style={{ marginTop: 10 }}>
                {res.label}<br />
                <b>Delivery:</b> {res.eta}<br />
                <b>Dispatch:</b> {res.dispatch}<br />
                <b>Shipping ₹{res.shippingFee}</b> · oxygenated insulated box ₹{res.packingFee} (free over ₹1,500)
              </p>
              <small className="note">COD is unavailable for live fish — prepaid orders only, for the fish&apos;s safety.</small>
            </>
          ) : (
            <>
              <span className="pill bad">Non-serviceable</span>
              <p style={{ marginTop: 10 }}>
                {res.label}
                {!res.zone && res.label.startsWith("Enter") ? null : (
                  <>
                    <br />
                    Live delivery is currently not available to {digitsOnly(pin) || "this pincode"}.
                  </>
                )}
              </p>
              {!requested ? (
                <button className="mini-btn" onClick={requestPin}>Request this pincode</button>
              ) : (
                <small className="note" style={{ display: "block", marginTop: 8 }}>
                  ✓ Request logged — we expand zones every month and will notify you.
                </small>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
