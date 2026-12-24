"use client";

import Link from "next/link";
import { useState } from "react";
import { money } from "@/lib/utils";
import {
  useAccountPhone, useAccountData, PhoneLogin, AccountShell,
} from "@/components/AccountPortal";

export default function AccountPage() {
  const { phone, save, loaded } = useAccountPhone();
  const { data, busy } = useAccountData(phone);

  return (
    <div className="page wrap">
      <div className="page-head">
        <div className="eyebrow"><span className="dot" />Customer portal</div>
        <h1>My <em>account.</em></h1>
      </div>

      {!loaded ? null : phone.length !== 10 ? (
        <PhoneLogin onLogin={save} />
      ) : busy && !data ? (
        <p className="note">Loading your aquarium dashboard…</p>
      ) : (
        <AccountShell phone={phone} onLogout={() => save("")} wallet={data?.profile?.walletBalance ?? 0}>
          <div className="panel">
            <h3>Welcome back{data?.profile ? `, ${data.profile.name}` : ""} 👋</h3>
            {data?.profile ? (
              <>
                <div className="summary-rows">
                  <div className="row"><span>Wallet / store credit</span><b>{money(data.profile.walletBalance)}</b></div>
                  <div className="row"><span>Orders placed</span><b>{data.orders.length}</b></div>
                  <div className="row"><span>DOA claims</span><b>{data.claims.length}</b></div>
                  <div className="row"><span>Saved address</span><b>{data.profile.addresses[0] ? `${data.profile.addresses[0].city} — ${data.profile.addresses[0].pincode}` : "—"}</b></div>
                </div>
              </>
            ) : (
              <p className="note">
                No profile yet for this number — place your first order and your account,
                wallet and address book are created automatically.
              </p>
            )}

            <div className="row-actions mt-2">
              <Link className="btn small" href="/shop">Shop live fish <span>↗</span></Link>
              <Link className="btn small dark" href="/account/orders">My orders</Link>
            </div>
          </div>

          {data?.orders.slice(0, 2).map((o) => (
            <div className="order-card" key={o.orderId}>
              <div className="order-card-head">
                <b>{o.orderNumber}</b>
                <span className="chip">{o.orderStatus}</span>
              </div>
              <div className="order-items-line">
                {o.items.map((i) => `${i.name} × ${i.qty}`).join(", ")} · {money(o.total)} · dispatch {o.dispatchDate}
              </div>
              <div className="order-actions">
                <Link className="mini-btn" href={`/order/${o.orderId}`}>Track order</Link>
                <Link className="mini-btn" href={`/order/${o.orderId}/invoice`}>Invoice</Link>
              </div>
            </div>
          ))}
        </AccountShell>
      )}
    </div>
  );
}
