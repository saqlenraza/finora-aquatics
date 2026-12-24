import { NextRequest } from "next/server";
import { updateDb, newId } from "@/lib/db";
import { isAdmin, adminDenied } from "@/lib/admin";

/* POST create coupon, PATCH toggle — Coupons & Banners manager (PRD C). */
export async function POST(req: NextRequest) {
  if (!isAdmin(req)) return adminDenied();
  const { code, discountType, value, minOrderValue, expiresAt } = await req.json().catch(() => ({}));
  const c = String(code || "").toUpperCase().trim();
  if (!c || !["percent", "flat"].includes(discountType) || !(Number(value) > 0)) {
    return Response.json({ ok: false, message: "Invalid coupon" }, { status: 400 });
  }
  const ok = await updateDb((db) => {
    if (db.coupons.some((x) => x.code === c)) return false;
    db.coupons.unshift({
      code: c,
      discountType,
      value: Math.floor(Number(value)),
      minOrderValue: Math.max(0, Math.floor(Number(minOrderValue) || 0)),
      expiresAt: String(expiresAt || "2027-12-31"),
      isActive: true,
    });
    return true;
  });
  return ok
    ? Response.json({ ok: true })
    : Response.json({ ok: false, message: "Coupon code already exists" }, { status: 409 });
}

export async function PATCH(req: NextRequest) {
  if (!isAdmin(req)) return adminDenied();
  const { code, isActive } = await req.json().catch(() => ({}));
  const ok = await updateDb((db) => {
    const c = db.coupons.find((x) => x.code === String(code).toUpperCase());
    if (!c) return false;
    c.isActive = Boolean(isActive);
    return true;
  });
  return ok ? Response.json({ ok: true }) : Response.json({ ok: false }, { status: 404 });
}
