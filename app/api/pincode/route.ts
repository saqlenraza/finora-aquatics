import { NextRequest } from "next/server";
import { readDb } from "@/lib/db";
import { findZone, nextDispatch, deliveryEta, digitsOnly } from "@/lib/utils";

/* GET /api/pincode?pincode=400001
 * Delivery-zone engine: resolves zone, fees, dispatch day and ETA (PRD 4.3). */
export async function GET(req: NextRequest) {
  const pincode = req.nextUrl.searchParams.get("pincode") || "";
  const pc = digitsOnly(pincode);
  if (pc.length !== 6) {
    return Response.json({ ok: false, zone: "", label: "Enter a valid 6-digit pincode", eta: "", dispatch: "", shippingFee: 0, packingFee: 0 });
  }

  const db = readDb();
  const hit = findZone(db.zones, pc);
  if (!hit) {
    return Response.json({ ok: false, zone: "", label: "Non-serviceable", eta: "", dispatch: "", shippingFee: 0, packingFee: 0 });
  }

  return Response.json({
    ok: true,
    zone: hit.zone,
    label: hit.label,
    eta: deliveryEta(hit.zone),
    dispatch: nextDispatch(hit.zone),
    shippingFee: hit.shippingFee,
    packingFee: hit.zone === "local" ? 99 : 149,
  });
}
