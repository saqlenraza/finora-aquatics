"use client";

/* Admin shell: passcode gate (demo stand-in for role-based auth) + nav.
 * The gate state is owned by each page and passed down explicitly. */

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const KEY = "finora-admin-passcode";
export const ADMIN_HEADER = "x-admin-passcode";

export interface AdminGate {
  passcode: string;
  ok: boolean;
  loaded: boolean;
  input: string;
  setInput: (v: string) => void;
  error: string;
  login: () => Promise<void>;
  logout: () => void;
}

export function useAdminGate(): AdminGate {
  const [passcode, setPasscode] = useState("");
  const [ok, setOk] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [input, setInput] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const saved = sessionStorage.getItem(KEY) || "";
    setPasscode(saved);
    setOk(Boolean(saved));
    setLoaded(true);
  }, []);

  const login = useCallback(async () => {
    const r = await fetch("/api/admin/products", { headers: { [ADMIN_HEADER]: input } });
    if (r.status === 401) { setError("Wrong passcode — default is finora2026"); return; }
    sessionStorage.setItem(KEY, input);
    setPasscode(input);
    setOk(true);
    setError("");
  }, [input]);

  const logout = useCallback(() => {
    sessionStorage.removeItem(KEY);
    setPasscode("");
    setOk(false);
  }, []);

  return { passcode, ok, loaded, input, setInput, error, login, logout };
}

export function AdminLogin({ gate }: { gate: AdminGate }) {
  return (
    <div className="panel admin-login" style={{ maxWidth: 440 }}>
      <h3>🔐 Admin access</h3>
      <p className="note" style={{ marginBottom: 18 }}>
        Role-based dashboard for Finora staff. Demo passcode: <b>finora2026</b>
        &nbsp;(override with the <code>ADMIN_PASSCODE</code> env var).
      </p>
      <div className="inline-input">
        <input
          type="password"
          placeholder="Enter admin passcode"
          value={gate.input}
          onChange={(e) => gate.setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") gate.login(); }}
          aria-label="Admin passcode"
        />
        <button className="btn small dark" onClick={gate.login} disabled={!gate.input}>Unlock</button>
      </div>
      {gate.error && <small className="note" style={{ color: "#a33", display: "block", marginTop: 10 }}>{gate.error}</small>}
    </div>
  );
}

const NAV = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/products", label: "Products & stock" },
  { href: "/admin/orders", label: "Orders & packing" },
  { href: "/admin/delivery-zones", label: "Delivery zones" },
  { href: "/admin/doa-claims", label: "DOA claims" },
  { href: "/admin/marketing", label: "Coupons" },
];

export function AdminShell({ children, onLogout }: { children: React.ReactNode; onLogout: () => void }) {
  const pathname = usePathname();
  return (
    <div className="page wrap">
      <div className="page-head">
        <div className="eyebrow"><span className="dot" />Finora operations</div>
        <h1>Admin <em>console.</em></h1>
      </div>

      <div className="admin-nav">
        {NAV.map((n) => (
          <Link key={n.href} href={n.href} className={pathname === n.href ? "active" : ""}>
            {n.label}
          </Link>
        ))}
        <button className="mini-btn danger" onClick={onLogout}>Log out</button>
      </div>

      {children}
    </div>
  );
}

export async function adminFetch(url: string, options: RequestInit = {}): Promise<Response> {
  const passcode = sessionStorage.getItem(KEY) || "";
  return fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      [ADMIN_HEADER]: passcode,
      ...(options.headers || {}),
    },
  });
}
