import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getOrderBy } from "@/lib/db";
import { money } from "@/lib/utils";
import { SITE } from "@/lib/config";
import PrintButton from "@/components/PrintButton";

export const metadata: Metadata = { title: "Invoice", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function InvoicePage({ params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  const order = getOrderBy(orderId);
  if (!order) notFound();

  return (
    <div className="page wrap">
      <div className="invoice">
        <div className="invoice-head">
          <div>
            <h2>{SITE.name}</h2>
            <small className="note">
              Live aquarium fish · Mumbai, Maharashtra<br />
              {SITE.supportEmail} · GSTIN: <b>to be added</b>
            </small>
          </div>
          <div style={{ textAlign: "right" }}>
            <span className="pill">TAX INVOICE</span>
            <p className="note" style={{ marginTop: 10 }}>
              <b>{order.orderNumber}</b><br />
              {new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}<br />
              Payment: {order.paymentStatus}
            </p>
          </div>
        </div>

        <hr className="divider" />

        <div className="invoice-head">
          <div>
            <small className="note" style={{ textTransform: "uppercase", letterSpacing: 2 }}>Billed &amp; shipped to</small>
            <p className="mt-1">
              <b>{order.name}</b> · {order.phone}<br />
              {order.address}<br />
              {order.city} — {order.pincode}
            </p>
          </div>
          <div style={{ textAlign: "right" }}>
            <small className="note" style={{ textTransform: "uppercase", letterSpacing: 2 }}>Dispatch</small>
            <p className="mt-1">
              <b>{order.dispatchDate}</b><br />
              {order.slot}<br />
              Zone {order.zone === "local" ? "A (local)" : "B (express)"}
            </p>
          </div>
        </div>

        <table className="inv-table">
          <thead>
            <tr>
              <th>#</th><th>Item</th><th>Unit</th>
              <th className="num">Qty</th><th className="num">Unit price</th><th className="num">Amount</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((i, n) => (
              <tr key={i.productId}>
                <td>{n + 1}</td>
                <td>{i.name}</td>
                <td>{i.unit}</td>
                <td className="num">{i.qty}</td>
                <td className="num">{money(i.unitPrice)}</td>
                <td className="num">{money(i.unitPrice * i.qty)}</td>
              </tr>
            ))}
            {order.discount > 0 && (
              <tr>
                <td></td>
                <td colSpan={4}>Coupon discount ({order.couponCode})</td>
                <td className="num">− {money(order.discount)}</td>
              </tr>
            )}
            <tr>
              <td></td>
              <td colSpan={4}>Insulated thermocol box + pure oxygen packing</td>
              <td className="num">{order.packingFee === 0 ? "FREE" : money(order.packingFee)}</td>
            </tr>
            <tr>
              <td></td>
              <td colSpan={4}>Live shipping ({order.zone === "local" ? "local rider" : "express air"})</td>
              <td className="num">{order.shippingFee === 0 ? "FREE" : money(order.shippingFee)}</td>
            </tr>
            <tr className="inv-total-row">
              <td></td>
              <td colSpan={4}>Grand total</td>
              <td className="num">{money(order.total)}</td>
            </tr>
          </tbody>
        </table>

        <p className="note mt-3">
          Live animals are insured under our <Link href="/live-arrival-guarantee" className="link-btn">100% live arrival guarantee</Link>.
          Report DOA with an uncut unboxing video within 4 hours of delivery.
        </p>
      </div>

      <div className="center no-print mt-2">
        <PrintButton />
      </div>
    </div>
  );
}
