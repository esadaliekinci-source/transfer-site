import { autocomplete } from "@/lib/maps";
import { json, mapsErrorResponse } from "@/lib/api";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { isLocale } from "@/lib/i18n/config";

export const runtime = "nodejs";

export async function GET(req: Request) {
  if (!rateLimit(`autocomplete:${clientIp(req)}`, 150, 10 * 60_000)) {
    return json({ error: "rate_limited" }, 429);
  }

  const url = new URL(req.url);
  const q = (url.searchParams.get("q") ?? "").trim();
  const langParam = url.searchParams.get("lang") ?? "tr";
  const lang = isLocale(langParam) ? langParam : "tr";
  const tokenParam = url.searchParams.get("token") ?? "";
  const token = /^[A-Za-z0-9-]{8,64}$/.test(tokenParam) ? tokenParam : undefined;

  if (q.length < 2 || q.length > 120) return json({ suggestions: [] });

  try {
    return json({ suggestions: await autocomplete(q, lang, token) });
  } catch (error) {
    return mapsErrorResponse(error);
  }
}
