import { NextRequest } from "next/server";
import { updateDb, newId } from "@/lib/db";

/* POST /api/contact — support form (PRD: About & Contact). */
export async function POST(req: NextRequest) {
  const { name, email, message } = await req.json().catch(() => ({}));
  if (!name || !email || !message) {
    return Response.json({ ok: false, message: "All fields are required." }, { status: 400 });
  }
  const id = newId("msg");
  await updateDb((db) => {
    db.contactMessages.unshift({
      id,
      name: String(name).trim(),
      email: String(email).trim(),
      message: String(message).trim(),
      createdAt: new Date().toISOString(),
    });
    return true;
  });
  return Response.json({ ok: true });
}
