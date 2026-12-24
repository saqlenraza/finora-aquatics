import { NextRequest } from "next/server";
import { updateDb } from "@/lib/db";
import { isAdmin, adminDenied } from "@/lib/admin";

/* PATCH /api/admin/orders — Order & Packing manager (PRD C):
 * advance status (Fasting → Oxygen Packed → Dispatched → …), set AWB +
 * tracking URL, cancel & restock. Every change logs a WhatsApp update. */
export async function PATCH(req: NextRequest) {
  if (!isAdmin(req)) return adminDenied();
  const { orderId, orderStatus, awb, trackingUrl, cancel } = await req.json().catch(() => ({}));
  if (!orderId) return Response.json({ ok: false, message: "Missing order id" }, { status: 400 });

  const ok = await updateDb((db) => {
    const o = db.orders.find((x) => x.orderId === orderId);
    if (!o) return false;
    const now = new Date().toISOString();

    if (cancel) {
      /* return stock */
      o.items.forEach((i) => {
        const p = db.products.find((x) => x.id === i.productId);
        if (p) {
          p.stockQty += i.qty;
          if (p.status === "out_of_stock") p.status = "live";
        }
      });
      o.orderStatus = "Cancelled";
      o.statusLog.unshift({ status: "Cancelled", at: now, note: "Cancelled by admin — stock returned to inventory" });
      o.whatsappUpdates.unshift({ status: "Cancelled", at: now, note: "Order cancelled; refund initiated to source" });
      return true;
    }

    if (orderStatus) {
      o.orderStatus = orderStatus;
      o.statusLog.unshift({ status: orderStatus, at: now, note: `Status updated by admin to ${orderStatus}` });
      const waNotes: Record<string, string> = {
        Fasting: "Your fish are safely fasting before travel 🐟",
        "Oxygen Packed": "Packing photos: double-bagged with pure oxygen, boxed 📦",
        Dispatched: "Dispatched! Tracking link below 🚚",
        "Out for Delivery": "Out for delivery — please be home to receive live fish 🛵",
        Delivered: "Delivered! Float-and-release acclimation guide attached 🎉",
      };
      if (waNotes[orderStatus]) {
        o.whatsappUpdates.unshift({ status: orderStatus, at: now, note: waNotes[orderStatus] });
      }
      if (orderStatus === "Delivered") o.deliveredAt = now;
    }

    if (awb !== undefined) o.awb = String(awb).trim() || null;
    if (trackingUrl !== undefined) o.trackingUrl = String(trackingUrl).trim() || null;
    return true;
  });

  return ok
    ? Response.json({ ok: true })
    : Response.json({ ok: false, message: "Order not found" }, { status: 404 });
}
