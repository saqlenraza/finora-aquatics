import { NextRequest } from "next/server";
import { updateDb, newId } from "@/lib/db";

/* POST /api/pincode-request — "Request this pincode" submissions (PRD 4.3). */
export async function POST(req: NextRequest) {
  const { pincode } = await req.json().catch(() => ({}));
  const pc = String(pincode || "").replace(/\D/g, "");
  if (pc.length !== 6) {
    return Response.json({ ok: false, message: "Invalid pincode" }, { status: 400 });
  }
  await updateDb((db) => {
    if (!db.pincodeRequests.some((r) => r.pincode === pc)) {
      db.pincodeRequests.unshift({ id: newId("pcreq"), pincode: pc, createdAt: new Date().toISOString() });
    }
    return true;
  });
  return Response.json({ ok: true });
}
