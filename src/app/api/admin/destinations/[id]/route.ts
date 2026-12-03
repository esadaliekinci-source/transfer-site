import { revalidateTag } from "next/cache";
import { prisma } from "@/lib/db";
import { json, requireAdmin } from "@/lib/api";
import { DESTINATIONS_TAG } from "@/lib/vehicles";
import { destinationSchema } from "@/lib/validation";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ id: string }> };

const errorCode = (error: unknown) => (error as { code?: string })?.code;

/** Updates name / active / order and replaces the full price set (null or missing vehicle = no price). */
export async function PATCH(req: Request, { params }: Ctx) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { id } = await params;

  const parsed = destinationSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: "invalid_request", issues: parsed.error.flatten() }, 400);
  const { prices, ...data } = parsed.data;

  const vehicles = await prisma.vehicle.findMany({ select: { id: true } });
  const known = new Set(vehicles.map((v) => v.id));
  const entries = Object.entries(prices).filter(([vehicleId]) => known.has(vehicleId));

  try {
    await prisma.$transaction([
      prisma.destination.update({ where: { id }, data }),
      ...entries.map(([vehicleId, price]) =>
        price === null
          ? prisma.routePrice.deleteMany({ where: { destinationId: id, vehicleId } })
          : prisma.routePrice.upsert({
              where: { destinationId_vehicleId: { destinationId: id, vehicleId } },
              update: { price },
              create: { destinationId: id, vehicleId, price },
            }),
      ),
    ]);
    revalidateTag(DESTINATIONS_TAG);
    return json({ ok: true });
  } catch (error) {
    if (errorCode(error) === "P2025") return json({ error: "not_found" }, 404);
    if (errorCode(error) === "P2002") return json({ error: "duplicate_name" }, 409);
    throw error;
  }
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { id } = await params;

  try {
    await prisma.destination.delete({ where: { id } });
    revalidateTag(DESTINATIONS_TAG);
    return json({ ok: true });
  } catch (error) {
    if (errorCode(error) === "P2025") return json({ error: "not_found" }, 404);
    throw error;
  }
}
