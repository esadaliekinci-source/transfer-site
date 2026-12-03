import { json } from "@/lib/api";
import { destroyAdminSession } from "@/lib/auth";

export const runtime = "nodejs";

export async function POST() {
  await destroyAdminSession();
  return json({ ok: true });
}
