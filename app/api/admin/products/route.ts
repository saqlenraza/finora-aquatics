import { NextRequest } from "next/server";
import { updateDb, readDb } from "@/lib/db";
import { isAdmin, adminDenied } from "@/lib/admin";

/* PATCH /api/admin/products — stock & quarantine batch manager (PRD C).
 * Moving a batch In Quarantine → Live fires Back-in-Stock alerts (PRD 4.5). */
export async function PATCH(req: NextRequest) {
  if (!isAdmin(req)) return adminDenied();
  const { id, stockQty, status, quarantineReleaseDate, price } = await req.json().catch(() => ({}));
  if (!id) return Response.json({ ok: false, message: "Missing product id" }, { status: 400 });

  let wentLive = false;
  const ok = await updateDb((db) => {
    const p = db.products.find((x) => x.id === id);
    if (!p) return false;

    if (Number.isFinite(Number(stockQty))) p.stockQty = Math.max(0, Math.floor(Number(stockQty)));
    if (price !== undefined && Number(price) > 0) p.price = Math.floor(Number(price));
    if (quarantineReleaseDate !== undefined) p.quarantineReleaseDate = quarantineReleaseDate || null;

    if (status === "live" || status === "quarantine" || status === "out_of_stock") {
      if (status === "live" && p.status !== "live") wentLive = true;
      p.status = status;
      if (status !== "quarantine") p.quarantineReleaseDate = null;
    }

    if (p.status === "live" && p.stockQty <= 0) p.status = "out_of_stock";
    if (p.status === "out_of_stock" && p.stockQty > 0) p.status = "live";
    return true;
  });

  if (!ok) return Response.json({ ok: false, message: "Product not found" }, { status: 404 });

  let notified = 0;
  if (wentLive) {
    const now = new Date().toISOString();
    await updateDb((db) => {
      db.stockAlerts.forEach((a) => {
        if (a.productId === id && !a.notified) { a.notified = true; a.notifiedAt = now; }
      });
      return true;
    });
    notified = readDb().stockAlerts.filter((a) => a.productId === id && a.notified).length;
  }

  return Response.json({ ok: true, wentLive, alertsNotified: notified });
}

/* GET — pending alert counts for the admin UI. */
export async function GET(req: NextRequest) {
  if (!isAdmin(req)) return adminDenied();
  const db = readDb();
  return Response.json({ ok: true, stockAlerts: db.stockAlerts });
}
