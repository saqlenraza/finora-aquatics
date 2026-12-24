import { NextRequest } from "next/server";
import { updateDb, readDb, newId } from "@/lib/db";
import { isAdmin, adminDenied } from "@/lib/admin";

/* POST /api/doa-claims — customer submits a Live Arrival claim (PRD 4.6).
 * PATCH /api/doa-claims — admin approves (wallet credit / refund) or rejects. */
export async function POST(req: NextRequest) {
  const { orderId, phone, affectedItems, proofName, proofSize } = await req.json().catch(() => ({}));
  if (!orderId || !phone || !affectedItems || !proofName) {
    return Response.json({ ok: false, message: "Missing claim details" }, { status: 400 });
  }

  const db0 = readDb();
  const order = db0.orders.find((o) => o.orderId === orderId && o.phone === String(phone).replace(/\D/g, ""));
  if (!order) return Response.json({ ok: false, message: "Order not found for this phone number." }, { status: 404 });
  if (db0.doaClaims.some((c) => c.orderId === orderId && c.status !== "rejected")) {
    return Response.json({ ok: false, message: "A claim for this order is already in review." }, { status: 409 });
  }

  const claim = {
    id: newId("doa"),
    orderId,
    phone: String(phone).replace(/\D/g, ""),
    affectedItems: String(affectedItems),
    proofName: String(proofName),
    proofSize: Number(proofSize) || 0,
    status: "pending" as const,
    resolution: null,
    creditAmount: 0,
    adminNotes: "",
    createdAt: new Date().toISOString(),
  };

  await updateDb((db) => { db.doaClaims.unshift(claim); return true; });
  return Response.json({ ok: true, claim });
}

export async function PATCH(req: NextRequest) {
  if (!isAdmin(req)) return adminDenied();
  const { id, action, adminNotes } = await req.json().catch(() => ({}));
  if (!id || !["approve", "reject"].includes(action)) {
    return Response.json({ ok: false, message: "Invalid action" }, { status: 400 });
  }

  const done = await updateDb((db) => {
    const claim = db.doaClaims.find((c) => c.id === id);
    if (!claim) return false;

    /* credit = value of affected items, estimated by matching the order lines */
    if (action === "approve") {
      const order = db.orders.find((o) => o.orderId === claim.orderId);
      const text = claim.affectedItems.toLowerCase();
      let credit = 0;
      if (order) {
        const match = order.items.find((i) => text.includes(i.name.toLowerCase().slice(0, 10)));
        credit = match ? match.unitPrice : Math.round(order.subtotal / Math.max(1, order.items.length));
      }
      claim.status = "approved";
      claim.resolution = "wallet";
      claim.creditAmount = credit;
      claim.adminNotes = String(adminNotes || "").trim() || "Unboxing proof verified by admin.";
      if (order) {
        const u = db.users[order.phone];
        if (u) {
          u.walletBalance += credit;
          order.whatsappUpdates.unshift({
            status: "DOA", at: new Date().toISOString(),
            note: `DOA claim approved — ₹${credit} credited to wallet`,
          });
        }
      }
    } else {
      claim.status = "rejected";
      claim.adminNotes = String(adminNotes || "").trim() || "Proof insufficient.";
    }
    return true;
  });

  return done
    ? Response.json({ ok: true })
    : Response.json({ ok: false, message: "Claim not found" }, { status: 404 });
}
