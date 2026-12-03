import { NextResponse } from "next/server";
import { MapsError } from "./maps";
import { isAdmin } from "./auth";

export function json(data: unknown, status = 200) {
  return NextResponse.json(data, { status, headers: { "Cache-Control": "no-store" } });
}

/** Returns a 401 response when the caller is not a logged-in admin, otherwise null. */
export async function requireAdmin() {
  return (await isAdmin()) ? null : json({ error: "unauthorized" }, 401);
}

/** Maps a Google Maps failure to an HTTP response the UI understands. */
export function mapsErrorResponse(error: unknown) {
  if (error instanceof MapsError) {
    const status = error.code === "maps_not_configured" ? 503 : error.code === "no_route" ? 422 : 502;
    if (error.code === "maps_upstream") console.error("[maps]", error.message);
    return json({ error: error.code }, status);
  }
  console.error("[api]", error);
  return json({ error: "generic" }, 500);
}
