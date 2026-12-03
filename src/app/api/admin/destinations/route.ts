import { revalidateTag } from "next/cache";
import { prisma } from "@/lib/db";
import { json, requireAdmin } from "@/lib/api";
import { DESTINATIONS_TAG } from "@/lib/vehicles";
import { destinationSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  const rows = await prisma.destination.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: { prices: true },
  });
  const destinations = rows.map((d) => ({
    id: d.id,
    name: d.name,
    active: d.active,
    sortOrder: d.sortOrder,
    prices: Object.fromEntries(d.prices.map((p) => [p.vehicleId, p.price])),
  }));
  return json({ destinations });
}

export async function POST(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const parsed = destinationSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: "invalid_request", issues: parsed.error.flatten() }, 400);
  const { prices, ...data } = parsed.data;

  const vehicles = await prisma.vehicle.findMany({ select: { id: true } });
  const known = new Set(vehicles.map((v) => v.id));
  const rows = Object.entries(prices)
    .filter((entry): entry is [string, number] => entry[1] !== null && known.has(entry[0]))
    .map(([vehicleId, price]) => ({ vehicleId, price }));

  try {
    const destination = await prisma.destination.create({ data: { ...data, prices: { create: rows } } });
    revalidateTag(DESTINATIONS_TAG);
    return json({ destination: { id: destination.id } }, 201);
  } catch (error) {
    if ((error as { code?: string })?.code === "P2002") return json({ error: "duplicate_name" }, 409);
    throw error;
  }
}
