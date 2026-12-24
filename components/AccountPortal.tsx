"use client";

/* Phone-based account portal (PRD B): OTP-style login is mocked with the
 * mobile number acting as the identity — wallet, orders and claims live
 * server-side keyed to that number. */

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { money } from "@/lib/utils";

const PHONE_KEY = "finora-account-phone";

export function useAccountPhone() {
  const [phone, setPhone] = useState("");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setPhone(localStorage.getItem(PHONE_KEY) || "");
    setLoaded(true);
  }, []);

  const save = useCallback((p: string) => {
    const clean = p.replace(/\D/g, "").slice(0, 10);
    setPhone(clean);
    if (clean.length === 10) localStorage.setItem(PHONE_KEY, clean);
    else localStorage.removeItem(PHONE_KEY);
  }, []);

  return { phone, save, loaded };
}

export interface AccountData {
  ok: boolean;
  profile: { name: string; walletBalance: number; addresses: { full_name: string; address_line: string; city: string; pincode: string; is_default: boolean }[] } | null;
  orders: {
    orderId: string; orderNumber: string; total: number; orderStatus: string;
    paymentStatus: string; createdAt: string; dispatchDate: string;
    items: { productId: string; name: string; unit: string; qty: number; unitPrice: number }[];
  }[];
  claims: { id: string; orderId: string; status: string; creditAmount: number; adminNotes: string; affectedItems: string }[];
}

export function useAccountData(phone: string) {
  const [data, setData] = useState<AccountData | null>(null);
  const [busy, setBusy] = useState(false);

  const reload = useCallback(() => {
    if (phone.length !== 10) { setData(null); return; }
    setBusy(true);
    fetch(`/api/account/${phone}`)
      .then((r) => r.json())
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setBusy(false));
  }, [phone]);

  useEffect(reload, [reload]);
  return { data, busy, reload };
}

export function PhoneLogin({ onLogin }: { onLogin: (p: string) => void }) {
  const [p, setP] = useState("");
  return (
    <div className="panel admin-login" style={{ maxWidth: 460 }}>
      <h3>Log in with your mobile</h3>
      <p className="note" style={{ marginBottom: 18 }}>
        In production this sends an OTP via MSG91/Supabase Auth. For the demo, enter the
        10-digit number you used at checkout — your orders and wallet will appear.
      </p>
      <div className="inline-input">
        <input
          inputMode="numeric"
          placeholder="98XXXXXXXX"
          value={p}
          onChange={(e) => setP(e.target.value.replace(/\D/g, "").slice(0, 10))}
          aria-label="Mobile number"
        />
        <button className="btn small dark" disabled={p.length !== 10} onClick={() => onLogin(p)}>
          Send OTP → verify
        </button>
      </div>
      <small className="note" style={{ display: "block", marginTop: 12 }}>
        Tip: place an order from checkout first, then log in with the same number.
      </small>
    </div>
  );
}

export function AccountShell({
  phone, onLogout, wallet, children,
}: {
  phone: string;
  onLogout: () => void;
  wallet?: number;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const nav = [
    { href: "/account", label: "My account" },
    { href: "/account/orders", label: "My orders" },
    { href: "/account/tank", label: "My tank profile" },
    { href: "/account/wishlist", label: "Wishlist & alerts" },
  ];

  return (
    <div className="account-grid">
      <aside>
        <div className="wallet-card">
          <small>Finora wallet</small>
          <div className="balance">{wallet !== undefined ? money(wallet) : "—"}</div>
          <small style={{ textTransform: "none", letterSpacing: 0, marginTop: 8, display: "block" }}>
            DOA credits land here instantly · logged in as +91 {phone}
          </small>
        </div>

        <nav className="account-nav">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className={pathname === n.href ? "active" : ""}>
              {n.label}
            </Link>
          ))}
          <button className="mini-btn" style={{ marginTop: 10 }} onClick={onLogout}>
            Log out
          </button>
        </nav>
      </aside>

      <div>{children}</div>
    </div>
  );
}
