import { NextRequest } from "next/server";
import { updateDb, readDb, newId } from "@/lib/db";

/* POST /api/stock-alerts — back-in-stock subscriptions (PRD 4.5). */
export async function POST(req: NextRequest) {
  const { productId, contact } = await req.json().catch(() => ({}));
  if (!productId || !contact) {
    return Response.json({ ok: false, message: "Missing details" }, { status: 400 });
  }
  const id = newId("alert");
  await updateDb((db) => {
    db.stockAlerts.unshift({
      id,
      productId: String(productId),
      contact: String(contact).trim(),
      channel: "WhatsApp/Email",
      notified: false,
      createdAt: new Date().toISOString(),
      notifiedAt: null,
    });
    return true;
  });
  return Response.json({ ok: true });
}

/* PATCH (admin): when a quarantined batch goes live, alerts fire. */
export async function PATCH(req: NextRequest) {
  const { productId } = await req.json().catch(() => ({}));
  if (!productId) return Response.json({ ok: false }, { status: 400 });
  const now = new Date().toISOString();
  await updateDb((db) => {
    db.stockAlerts.forEach((a) => {
      if (a.productId === productId && !a.notified) {
        a.notified = true;
        a.notifiedAt = now;
      }
    });
    return true;
  });
  const n = readDb().stockAlerts.filter((a) => a.productId === productId && a.notified).length;
  return Response.json({ ok: true, notified: n });
}
