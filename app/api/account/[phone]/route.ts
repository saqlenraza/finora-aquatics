import { NextRequest } from "next/server";
import { readDb, updateDb } from "@/lib/db";
import { digitsOnly } from "@/lib/utils";

/* GET /api/account/[phone] — wallet, addresses, orders (phone-based login, PRD B). */
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ phone: string }> },
) {
  const { phone: raw } = await params;
  const phone = digitsOnly(raw);
  if (phone.length !== 10) return Response.json({ ok: false, message: "Enter a 10-digit number" });

  const db = readDb();
  const user = db.users[phone];
  const orders = db.orders.filter((o) => o.phone === phone);
  const claims = db.doaClaims.filter((c) => c.phone === phone);

  return Response.json({
    ok: true,
    profile: user
      ? { name: user.name, walletBalance: user.walletBalance, addresses: user.addresses }
      : null,
    orders,
    claims,
  });
}

/* PATCH — save tank-profile-linked profile name/email (light). */
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ phone: string }> },
) {
  const { phone: raw } = await params;
  const phone = digitsOnly(raw);
  const { name, email } = await req.json().catch(() => ({}));
  if (phone.length !== 10) return Response.json({ ok: false }, { status: 400 });

  await updateDb((db) => {
    if (!db.users[phone]) {
      db.users[phone] = { phone, name: String(name || ""), walletBalance: 0, addresses: [], createdAt: new Date().toISOString() };
    } else {
      if (name) db.users[phone].name = String(name);
      if (email) db.users[phone].email = String(email);
    }
    return true;
  });
  return Response.json({ ok: true });
}
