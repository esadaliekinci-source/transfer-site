import { revalidateTag } from "next/cache";
import { prisma } from "@/lib/db";
import { json, requireAdmin } from "@/lib/api";
import { VEHICLES_TAG } from "@/lib/vehicles";
import { vehicleSchema } from "@/lib/validation";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ id: string }> };

const notFound = (error: unknown) => (error as { code?: string })?.code === "P2025";

export async function PATCH(req: Request, { params }: Ctx) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { id } = await params;

  const parsed = vehicleSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: "invalid_request", issues: parsed.error.flatten() }, 400);

  try {
    const vehicle = await prisma.vehicle.update({ where: { id }, data: parsed.data });
    revalidateTag(VEHICLES_TAG);
    return json({ vehicle });
  } catch (error) {
    if (notFound(error)) return json({ error: "not_found" }, 404);
    throw error;
  }
}

/** Deleting a vehicle keeps its old bookings (they store a copy of the vehicle name). */
export async function DELETE(_req: Request, { params }: Ctx) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { id } = await params;

  try {
    await prisma.vehicle.delete({ where: { id } });
    revalidateTag(VEHICLES_TAG);
    return json({ ok: true });
  } catch (error) {
    if (notFound(error)) return json({ error: "not_found" }, 404);
    throw error;
  }
}
