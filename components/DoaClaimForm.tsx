"use client";

/* Report DOA Issue — PRD 4.6: within 2–4 h of delivery, unboxing video mandatory. */

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { OrderItem } from "@/lib/db";

export default function DoaClaimForm({
  orderId, phone, items,
}: { orderId: string; phone: string; items: OrderItem[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [contact, setContact] = useState(phone);
  const [affected, setAffected] = useState("");
  const [proof, setProof] = useState<{ name: string; size: number } | null>(null);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  const submit = async () => {
    if (!contact.trim() || digits(contact).length < 10) { setError("Enter the mobile number used for the order."); return; }
    if (!affected.trim()) { setError("Tell us which fish were affected."); return; }
    if (!proof) { setError("Unboxing video/photo is mandatory for DOA claims (seal must be visible)."); return; }
    setError("");
    await fetch("/api/doa-claims", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        orderId, phone: contact.trim(), affectedItems: affected.trim(),
        proofName: proof.name, proofSize: proof.size,
      }),
    });
    setDone(true);
    router.refresh();
  };

  const digits = (s: string) => s.replace(/\D/g, "");

  if (done) {
    return (
      <div className="compat-box ok">
        ✓ DOA claim submitted. Our team reviews unboxing proofs within a few hours —
        approved claims are credited to your Fishora wallet or refunded to the original
        payment method. Track it in <b>My Orders</b>.
      </div>
    );
  }

  if (!open) {
    return (
      <button className="btn ghost" onClick={() => setOpen(true)}>
        Report DOA issue <span>⚠</span>
      </button>
    );
  }

  return (
    <div className="panel">
      <h3>Report DOA issue</h3>
      <p className="note" style={{ marginBottom: 14 }}>
        Claims are accepted within 4 hours of the marked delivery time. Record the
        <b> uncut unboxing video before opening the sealed bag</b> — the fish, bag and
        label must be visible in one continuous shot.
      </p>

      <div className="field">
        <label>Mobile number on the order</label>
        <input value={contact} onChange={(e) => setContact(e.target.value)} inputMode="numeric" />
      </div>

      <div className="field">
        <label>Affected fish</label>
        <textarea
          placeholder={`e.g. 1 fish from ${items[0]?.name ?? "order"} arrived dead on arrival`}
          value={affected}
          onChange={(e) => setAffected(e.target.value)}
        />
      </div>

      <div className="field">
        <label>Unboxing proof (video or photo)</label>
        <input
          type="file"
          accept="video/*,image/*"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) setProof({ name: f.name, size: f.size });
          }}
        />
        {proof && (
          <small className="note">Attached: {proof.name} ({(proof.size / 1024 / 1024).toFixed(1)} MB)</small>
        )}
      </div>

      {error && <div className="compat-box warn">⚠ {error}</div>}

      <div className="row-actions">
        <button className="btn small dark" onClick={submit}>Submit claim</button>
        <button className="btn-secondary" onClick={() => setOpen(false)}>Cancel</button>
      </div>
    </div>
  );
}
