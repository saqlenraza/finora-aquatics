import { NextRequest } from "next/server";
import { updateDb, readDb, newId, type Order, type OrderItem } from "@/lib/db";
import { findZone, nextDispatch, deliveryEta, couponDiscount, digitsOnly, money } from "@/lib/utils";

/* POST /api/orders — order creation with FULL server-side validation
 * (PRD 6 security: never trust client prices; stock is verified & decremented
 * atomically here, giving race-condition protection for the last fish). */
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  if (!body) return Response.json({ ok: false, message: "Invalid request" }, { status: 400 });

  const name = String(body.name || "").trim();
  const phone = digitsOnly(String(body.phone || ""));
  const address = String(body.address || "").trim();
  const city = String(body.city || "").trim();
  const pincode = digitsOnly(String(body.pincode || ""));
  const slot = String(body.slot || "").trim();
  const paymentMethod: "razorpay" | "whatsapp" = body.paymentMethod === "whatsapp" ? "whatsapp" : "razorpay";
  const rawItems: { productId: string; qty: number }[] = Array.isArray(body.items) ? body.items : [];

  if (!name || phone.length !== 10 || !address || !city || pincode.length !== 6 || !slot || !rawItems.length) {
    return Response.json({ ok: false, message: "Missing or invalid order details." }, { status: 400 });
  }

  const result = await updateDb<Order | null>((db) => {
    /* resolve zone */
    const hit = findZone(db.zones, pincode);
    if (!hit) return null;

    /* verify items server-side and lock stock */
    const items: OrderItem[] = [];
    for (const raw of rawItems) {
      const p = db.products.find((x) => x.id === raw.productId);
      if (!p) return null;
      if (p.status !== "live" || p.stockQty <= 0) return null;
      const qty = Math.max(1, Math.min(99, Math.floor(Number(raw.qty) || 0)));
      if (qty > p.stockQty) return null;
      items.push({ productId: p.id, name: p.name, unit: p.unit, qty, unitPrice: p.price });
      p.stockQty -= qty;
      if (p.stockQty <= 0) p.status = "out_of_stock";
    }

    const subtotal = items.reduce((s, i) => s + i.unitPrice * i.qty, 0);

    /* coupon (server-side value only) */
    let discount = 0;
    let couponCode: string | null = null;
    if (body.couponCode) {
      const c = db.coupons.find((x) => x.code.toUpperCase() === String(body.couponCode).toUpperCase());
      const d = couponDiscount(c, subtotal);
      if (c && d > 0) { discount = d; couponCode = c.code; }
    }

    const afterDiscount = subtotal - discount;
    const packingFree = afterDiscount >= 1500;
    const shippingFree = afterDiscount >= 2500;
    const packingFee = packingFree ? 0 : hit.zone === "local" ? 99 : 149;
    const shippingFee = shippingFree ? 0 : hit.shippingFee;
    const total = afterDiscount + packingFee + shippingFee;

    const now = new Date().toISOString();
    const orderNumber = `FA-${Date.now().toString(36).toUpperCase().slice(-6)}`;

    const order: Order = {
      orderId: newId("ord"),
      orderNumber,
      phone,
      name,
      address,
      city,
      pincode,
      zone: hit.zone,
      slot,
      items,
      subtotal,
      discount,
      couponCode,
      packingFee,
      shippingFee,
      total,
      paymentMethod,
      paymentStatus: paymentMethod === "razorpay" ? "paid (test)" : "pending (pay on WhatsApp)",
      orderStatus: "Placed",
      dispatchDate: nextDispatch(hit.zone),
      deliveryEta: deliveryEta(hit.zone, nextDispatch(hit.zone)),
      awb: null,
      trackingUrl: null,
      createdAt: now,
      deliveredAt: null,
      statusLog: [
        { status: "Placed", at: now, note: `Order received · ${items.length} line item(s) · stock reserved` },
      ],
      whatsappUpdates: [
        { status: "Placed", at: now, note: `Order confirmation + acclimation guide link sent to +91 ${phone.slice(0, 2)}XXXXXX${phone.slice(-3)}` },
      ],
    };

    db.orders.unshift(order);

    /* upsert customer profile (wallet base) */
    const u = db.users[phone];
    if (u) {
      u.addresses = [
        { full_name: name, address_line: address, city, pincode, is_default: true },
        ...u.addresses.filter((a) => a.address_line !== address),
      ].slice(0, 5);
    } else {
      db.users[phone] = {
        phone,
        name,
        walletBalance: 0,
        addresses: [{ full_name: name, address_line: address, city, pincode, is_default: true }],
        createdAt: now,
      };
    }

    return order;
  });

  if (!result) {
    return Response.json({
      ok: false,
      message: "Sorry — your pincode isn't serviceable, or an item just went out of stock. Refresh and try again.",
    }, { status: 409 });
  }

  return Response.json({
    ok: true,
    order: result,
    summary: `Order ${result.orderNumber} · ${money(result.total)}`,
  });
}

/* GET /api/orders?phone=98XXXXXXXX — order history for the account portal. */
export async function GET(req: NextRequest) {
  const phone = digitsOnly(req.nextUrl.searchParams.get("phone") || "");
  if (phone.length !== 10) return Response.json({ ok: false, orders: [] });
  const orders = readDb().orders.filter((o) => o.phone === phone);
  return Response.json({ ok: true, orders });
}
