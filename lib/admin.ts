/* Minimal admin gate (PRD: role-based authorization on admin routes).
 * The dashboard sends the passcode in a header; API routes verify it.
 * For production swap this for NextAuth roles — the seam is isolated here. */

import { SITE } from "./config";
import type { NextRequest } from "next/server";

export function isAdmin(req: NextRequest): boolean {
  const header = req.headers.get("x-admin-passcode") || "";
  return header === SITE.adminPasscode;
}

export function adminDenied(): Response {
  return Response.json({ ok: false, message: "Invalid admin passcode" }, { status: 401 });
}
