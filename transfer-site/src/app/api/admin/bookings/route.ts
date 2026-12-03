import { prisma } from "@/lib/db";
import { json, requireAdmin } from "@/lib/api";
import { statusSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const statusParam = new URL(req.url).searchParams.get("status");
  const status = statusParam ? statusSchema.safeParse(statusParam) : null;

  const bookings = await prisma.booking.findMany({
    where: status?.success ? { status: status.data } : undefined,
    orderBy: { createdAt: "desc" },
    take: 300,
  });
  return json({ bookings });
}
