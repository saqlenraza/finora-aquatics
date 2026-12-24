import { NextRequest } from "next/server";
import { updateDb } from "@/lib/db";
import { isAdmin, adminDenied } from "@/lib/admin";

/* PATCH /api/admin/zones — Delivery Zones & Pincodes manager (PRD C):
 * edit fees, toggle zones, add pincode ranges, blackout dates. */
export async function PATCH(req: NextRequest) {
  if (!isAdmin(req)) return adminDenied();
  const { zone, shippingFee, packingFee, isActive, newRange, removeRange, blockedDates } =
    await req.json().catch(() => ({}));

  const ok = await updateDb((db) => {
    if (zone !== "local" && zone !== "express") return false;
    const z = zone === "local" ? db.zones.local : db.zones.express;
    if (Number(shippingFee) >= 0) z.shippingFee = Math.floor(Number(shippingFee));
    if (zone === "local" && Number(packingFee) >= 0) z.packingFee = Math.floor(Number(packingFee));
    if (typeof isActive === "boolean") z.isActive = isActive;
    if (newRange && Number(newRange.from) > 0 && Number(newRange.to) >= Number(newRange.from)) {
      z.ranges.push({ from: Math.floor(Number(newRange.from)), to: Math.floor(Number(newRange.to)) });
    }
    if (removeRange !== undefined && z.ranges[removeRange]) {
      z.ranges.splice(removeRange, 1);
    }
    if (Array.isArray(blockedDates)) {
      db.zones.blockedDates = blockedDates.filter(Boolean).map(String);
    }
    return true;
  });

  return ok
    ? Response.json({ ok: true })
    : Response.json({ ok: false, message: "Invalid zone payload" }, { status: 400 });
}
