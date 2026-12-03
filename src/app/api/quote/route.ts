import { prisma } from "@/lib/db";
import { json } from "@/lib/api";
import { siteConfig } from "@/lib/config";
import { evaluateVehicles } from "@/lib/pricing";
import { quoteRequestSchema } from "@/lib/validation";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { signToken } from "@/lib/session";

export const runtime = "nodejs";

/**
 * Fixed-price quote:
 * 1. find the destination
 * 2. read each active vehicle's price for it from the database (no price = null)
 * 3. return a signed quote token so the booking step knows which route was quoted
 */
export async function POST(req: Request) {
  if (!rateLimit(`quote:${clientIp(req)}`, 60, 10 * 60_000)) {
    return json({ error: "rate_limited" }, 429);
  }

  const parsed = quoteRequestSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: "invalid_request" }, 400);
  const { destinationId, direction, passengers } = parsed.data;

  const destination = await prisma.destination.findFirst({ where: { id: destinationId, active: true } });
  if (!destination) return json({ error: "route_unavailable" }, 422);

  const vehicles = await prisma.vehicle.findMany({
    where: { active: true },
    orderBy: [{ sortOrder: "asc" }, { capacity: "asc" }],
    select: { id: true, name: true, capacity: true, luggageCapacity: true, image: true },
  });
  if (vehicles.length === 0) return json({ error: "no_vehicles" }, 503);

  const maxCapacity = Math.max(...vehicles.map((v) => v.capacity));
  if (passengers > maxCapacity) {
    return json({ error: "too_many_passengers", max: maxCapacity }, 422);
  }

  const rows = await prisma.routePrice.findMany({ where: { destinationId: destination.id } });
  const priceByVehicle = new Map<string, number>(rows.map((r) => [r.vehicleId, r.price]));
  const priced = evaluateVehicles(vehicles, priceByVehicle, passengers);

  const quoteToken = await signToken(
    { typ: "quote", destinationId: destination.id, direction },
    `${siteConfig.quoteTtlMinutes}m`,
  );

  return json({
    direction,
    destination: { id: destination.id, name: destination.name },
    vehicles: priced,
    quoteToken,
  });
}
