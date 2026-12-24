import { NextRequest } from "next/server";
import { readDb } from "@/lib/db";
import { couponDiscount } from "@/lib/utils";

/* POST /api/coupons/validate — coupon engine (PRD: Coupons). */
export async function POST(req: NextRequest) {
  const { code, subtotal } = await req.json().catch(() => ({}));
  const c = readDb().coupons.find(
    (x) => x.code.toUpperCase() === String(code || "").toUpperCase(),
  );

  if (!c || !c.isActive) {
    return Response.json({ ok: false, message: "This coupon code doesn't exist or has been disabled." });
  }
  if (new Date(c.expiresAt) < new Date()) {
    return Response.json({ ok: false, message: "This coupon has expired." });
  }
  const sub = Number(subtotal) || 0;
  if (sub < c.minOrderValue) {
    return Response.json({
      ok: false,
      message: `Minimum order for ${c.code} is ₹${c.minOrderValue.toLocaleString("en-IN")}.`,
    });
  }

  const discount = couponDiscount(c, sub);
  return Response.json({
    ok: true,
    code: c.code,
    discount,
    message:
      c.discountType === "percent"
        ? `(${c.value}% off, min ₹${c.minOrderValue})`
        : `(flat ₹${c.value} off, min ₹${c.minOrderValue})`,
  });
}
