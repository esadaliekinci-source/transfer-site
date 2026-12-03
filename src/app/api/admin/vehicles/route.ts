import { revalidateTag } from "next/cache";
import { prisma } from "@/lib/db";
import { json, requireAdmin } from "@/lib/api";
import { VEHICLES_TAG } from "@/lib/vehicles";
import { vehicleSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  const vehicles = await prisma.vehicle.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });
  return json({ vehicles });
}

export async function POST(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const parsed = vehicleSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: "invalid_request", issues: parsed.error.flatten() }, 400);

  const vehicle = await prisma.vehicle.create({ data: parsed.data });
  revalidateTag(VEHICLES_TAG);
  return json({ vehicle }, 201);
}
