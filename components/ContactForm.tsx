"use client";

import { useState } from "react";

export default function ContactForm() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const submit = async () => {
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setError("Please fill every field.");
      return;
    }
    setError("");
    const r = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if ((await r.json()).ok) setSent(true);
    else setError("Could not send — please try again.");
  };

  if (sent) {
    return (
      <div className="compat-box ok">
        ✓ Message received! Our team replies within one working day — usually much faster
        on WhatsApp.
      </div>
    );
  }

  return (
    <div className="panel">
      <h3>Send us a message</h3>
      <div className="field">
        <label>Your name</label>
        <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
      </div>
      <div className="field">
        <label>Email</label>
        <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
      </div>
      <div className="field">
        <label>Message</label>
        <textarea
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
          placeholder="Stock questions, bulk orders, pincode requests…"
        />
      </div>
      {error && <div className="compat-box warn">⚠ {error}</div>}
      <button className="btn small dark" onClick={submit}>Send message <span>↗</span></button>
    </div>
  );
}
