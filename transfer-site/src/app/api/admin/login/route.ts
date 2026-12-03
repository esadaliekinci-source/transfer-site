import { json } from "@/lib/api";
import { AdminNotConfiguredError, checkCredentials, createAdminSession } from "@/lib/auth";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { loginSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(req: Request) {
  // Brute-force protection: 8 attempts per 15 minutes per IP.
  if (!rateLimit(`login:${clientIp(req)}`, 8, 15 * 60_000)) {
    return json({ error: "rate_limited" }, 429);
  }

  const parsed = loginSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: "invalid_request" }, 400);

  try {
    const ok = await checkCredentials(parsed.data.email, parsed.data.password);
    if (!ok) return json({ error: "invalid_credentials" }, 401);
    await createAdminSession(parsed.data.email.trim().toLowerCase());
    return json({ ok: true });
  } catch (error) {
    if (error instanceof AdminNotConfiguredError) return json({ error: "admin_not_configured" }, 500);
    if (error instanceof Error && error.message.includes("AUTH_SECRET")) {
      return json({ error: "auth_secret_invalid" }, 500);
    }
    console.error("[admin login]", error);
    return json({ error: "generic" }, 500);
  }
}
