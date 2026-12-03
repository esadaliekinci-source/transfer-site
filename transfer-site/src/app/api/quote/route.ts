import { prisma } from "@/lib/db";
import { json, mapsErrorResponse } from "@/lib/api";
import { computeRoute } from "@/lib/maps";
import { evaluateVehicles } from "@/lib/pricing";
import { siteConfig } from "@/lib/config";
import { quoteRequestSchema } from "@/lib/validation";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { signToken } from "@/lib/session";

export const runtime = "nodejs";

/**
 * 1. addresses -> real driving route (Google Routes API)
 * 2. distance in km
 * 3. prices for every active vehicle (server-side, from the database)
 * 4. a signed quote token so the booking step cannot be tampered with
 */
export async function POST(req: Request) {
  if (!rateLimit(`quote:${clientIp(req)}`, 40, 10 * 60_000)) {
    return json({ error: "rate_limited" }, 429);
  }

  const parsed = quoteRequestSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: "invalid_request" }, 400);
  const { from, to, passengers } = parsed.data;

  const vehicles = await prisma.vehicle.findMany({
    where: { active: true },
    orderBy: [{ sortOrder: "asc" }, { capacity: "asc" }],
  });
  if (vehicles.length === 0) return json({ error: "no_vehicles" }, 503);

  const maxCapacity = Math.max(...vehicles.map((v) => v.capacity));
  if (passengers > maxCapacity) {
    return json({ error: "too_many_passengers", max: maxCapacity }, 422);
  }

  let route;
  try {
    route = await computeRoute(from, to);
  } catch (error) {
    return mapsErrorResponse(error);
  }

  if (route.distanceKm < 0.2) return json({ error: "same_place" }, 422);

  const priced = evaluateVehicles(vehicles, route.distanceKm, passengers, siteConfig.priceRounding);

  const quoteToken = await signToken(
    {
      typ: "quote",
      fromLabel: from.label,
      toLabel: to.label,
      fromLat: route.origin.lat,
      fromLng: route.origin.lng,
      toLat: route.destination.lat,
      toLng: route.destination.lng,
      distanceKm: route.distanceKm,
      durationSeconds: route.durationSeconds,
    },
    `${siteConfig.quoteTtlMinutes}m`,
  );

  return json({
    distanceKm: route.distanceKm,
    durationSeconds: route.durationSeconds,
    polyline: route.polyline,
    origin: route.origin,
    destination: route.destination,
    vehicles: priced,
    quoteToken,
  });
}
