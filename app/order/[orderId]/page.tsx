import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getOrderBy } from "@/lib/db";
import { money } from "@/lib/utils";
import AutoRefresh from "@/components/AutoRefresh";
import DoaClaimForm from "@/components/DoaClaimForm";

export const metadata: Metadata = { title: "Order Tracking", robots: { index: false } };
export const dynamic = "force-dynamic";

const FLOW = ["Placed", "Fasting", "Oxygen Packed", "Dispatched", "Out for Delivery", "Delivered"];

const FLOW_NOTES: Record<string, string> = {
  Placed: "Order received and stock reserved for you.",
  Fasting: "Fish safely fasted 12–24 h before travel — cleaner water in the bag.",
  "Oxygen Packed": "Double-bagged with pure oxygen inside an insulated thermocol box.",
  Dispatched: "Handed to the courier with your tracking link.",
  "Out for Delivery": "Be home — someone must receive live fish immediately.",
  Delivered: "Delivered! Start the 15-minute float-and-release acclimation.",
};

const ICONS: Record<string, string> = {
  Placed: "✓", Fasting: "🐟", "Oxygen Packed": "📦", Dispatched: "🚚",
  "Out for Delivery": "🛵", Delivered: "🎉", Cancelled: "✕",
};

export default async function OrderPage({
  params, searchParams,
}: {
  params: Promise<{ orderId: string }>;
  searchParams: Promise<{ paid?: string }>;
}) {
  const { orderId } = await params;
  const { paid } = await searchParams;
  const order = getOrderBy(orderId);
  if (!order) notFound();

  const idx = FLOW.indexOf(order.orderStatus);
  const cancelled = order.orderStatus === "Cancelled";

  return (
    <div className="page wrap">
      {paid === "1" && <AutoRefresh />}

      <div className="page-head">
        <div className="eyebrow"><span className="dot" />Order {order.orderNumber}</div>
        <h1>
          {cancelled ? "Order cancelled." : paid === "1" ? "Payment received!" : "Your live order."}
        </h1>
        <p className="lede">
          This timeline updates in real time — keep this page open on dispatch day.
          WhatsApp updates are sent at every milestone{order.whatsappUpdates.length ? " (log below)" : ""}.
        </p>
      </div>

      <div className="order-head-grid mb-3">
        <div className="oh-cell"><small>Status</small><b><span className="status-chip">{order.orderStatus}</span></b></div>
        <div className="oh-cell"><small>Payment</small><b>{order.paymentStatus}</b></div>
        <div className="oh-cell"><small>Dispatch on</small><b>{order.dispatchDate}</b></div>
        <div className="oh-cell"><small>Delivery ETA</small><b>{order.deliveryEta}</b></div>
        <div className="oh-cell"><small>Zone</small><b>{order.zone === "local" ? "A · Mumbai local" : "B · Express pan-India"}</b></div>
        <div className="oh-cell"><small>Slot</small><b>{order.slot}</b></div>
        <div className="oh-cell"><small>Ship to</small><b>{order.name}, {order.city} — {order.pincode}</b></div>
        <div className="oh-cell"><small>AWB / tracking</small><b>{order.trackingUrl ? <a className="link-btn" href={order.trackingUrl} target="_blank" rel="noopener noreferrer">{order.awb}</a> : "Assigned at dispatch"}</b></div>
      </div>

      <div className="checkout-layout">
        <div className="panel">
          <h3>Live status timeline</h3>
          <div className="timeline">
            {FLOW.map((step, i) => {
              const done = !cancelled && i < idx;
              const current = !cancelled && i === idx;
              return (
                <div key={step} className={`tl-step ${done ? "done" : ""} ${current ? "current" : ""}`}>
                  <div className="tl-dot">{ICONS[step]}</div>
                  <div className="tl-body">
                    <b>{step}{current && " · in progress"}</b>
                    <small>
                      {FLOW_NOTES[step]}
                      {done && order.statusLog.find((l) => l.status === step) && (
                        <> · {new Date(order.statusLog.find((l) => l.status === step)!.at).toLocaleString("en-IN")}</>
                      )}
                    </small>
                  </div>
                </div>
              );
            })}
            {cancelled && (
              <div className="tl-step current">
                <div className="tl-dot">✕</div>
                <div className="tl-body"><b>Cancelled</b><small>Stock was returned to inventory. Any payment is refunded to source in 3–5 days.</small></div>
              </div>
            )}
          </div>

          {order.trackingUrl && (
            <p className="note mt-2">
              Courier tracking: <a className="link-btn" href={order.trackingUrl} target="_blank" rel="noopener noreferrer">track with AWB {order.awb} ↗</a>
            </p>
          )}
        </div>

        <div>
          <div className="panel">
            <h3>Invoice &amp; items</h3>
            {order.items.map((i) => (
              <div className="summary-rows" key={i.productId}>
                <div className="row">
                  <span>{i.name} ({i.unit}) × {i.qty}</span>
                  <b>{money(i.unitPrice * i.qty)}</b>
                </div>
              </div>
            ))}
            <hr className="divider" />
            <div className="summary-rows">
              <div className="row"><span>Subtotal</span><b>{money(order.subtotal)}</b></div>
              {order.discount > 0 && (
                <div className="row free"><span>Coupon {order.couponCode}</span><b>− {money(order.discount)}</b></div>
              )}
              <div className="row"><span>Packing (oxygen + insulated box)</span><b>{order.packingFee === 0 ? "FREE" : money(order.packingFee)}</b></div>
              <div className="row"><span>Shipping</span><b>{order.shippingFee === 0 ? "FREE" : money(order.shippingFee)}</b></div>
              <div className="row grand"><span>Total paid</span><span>{money(order.total)}</span></div>
            </div>

            <Link className="btn small dark" href={`/order/${order.orderId}/invoice`}>
              View / download invoice <span>↓</span>
            </Link>
          </div>

          <div className="panel">
            <h3>Something wrong on arrival?</h3>
            <p className="note" style={{ marginBottom: 14 }}>
              Our 100% live arrival guarantee covers dead-on-arrival losses. Report within
              4 hours of delivery with an uncut unboxing video — wallet credit is instant
              on approval.
            </p>
            {order.orderStatus === "Delivered" ? (
              <DoaClaimForm orderId={order.orderId} phone={order.phone} items={order.items} />
            ) : (
              <small className="note">The DOA claim form unlocks when the order is marked <b>Delivered</b>.</small>
            )}
          </div>

          <div className="panel">
            <h3>WhatsApp update log</h3>
            {order.whatsappUpdates.length ? (
              order.whatsappUpdates.map((u, i) => (
                <div key={i} className="summary-rows">
                  <div className="row"><span>💬 {u.note}</span><b>{new Date(u.at).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}</b></div>
                </div>
              ))
            ) : (
              <small className="note">Updates appear here as your order progresses.</small>
            )}
          </div>
        </div>
      </div>

      <p className="mt-3">
        <Link className="link-btn" href="/account/orders">See all your orders →</Link>
      </p>
    </div>
  );
}
