import { NextResponse } from "next/server";
import { isAdmin } from "./auth";

export function json(data: unknown, status = 200) {
  return NextResponse.json(data, { status, headers: { "Cache-Control": "no-store" } });
}

/** Returns a 401 response when the caller is not a logged-in admin, otherwise null. */
export async function requireAdmin() {
  return (await isAdmin()) ? null : json({ error: "unauthorized" }, 401);
}
