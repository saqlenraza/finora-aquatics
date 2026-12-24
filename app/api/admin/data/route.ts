import { NextRequest } from "next/server";
import { readDb } from "@/lib/db";
import { isAdmin, adminDenied } from "@/lib/admin";

/* GET /api/admin/data — full operations snapshot for the admin console. */
export async function GET(req: NextRequest) {
  if (!isAdmin(req)) return adminDenied();
  const db = readDb();
  return Response.json({
    ok: true,
    products: db.products,
    orders: db.orders,
    doaClaims: db.doaClaims,
    stockAlerts: db.stockAlerts,
    contactMessages: db.contactMessages,
    pincodeRequests: db.pincodeRequests,
    coupons: db.coupons,
    zones: db.zones,
    users: db.users,
  });
}
