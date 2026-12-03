import { z } from "zod";
import { prisma } from "@/lib/db";
import { json, requireAdmin } from "@/lib/api";
import { statusSchema } from "@/lib/validation";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Ctx) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { id } = await params;

  const parsed = z.object({ status: statusSchema }).safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: "invalid_request" }, 400);

  try {
    const booking = await prisma.booking.update({ where: { id }, data: { status: parsed.data.status } });
    return json({ booking });
  } catch (error) {
    if ((error as { code?: string })?.code === "P2025") return json({ error: "not_found" }, 404);
    throw error;
  }
}
