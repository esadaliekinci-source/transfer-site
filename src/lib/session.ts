import { SignJWT, jwtVerify, type JWTPayload } from "jose";

/** Edge-safe helpers (used by middleware too). Signs admin sessions and price quotes. */
export const SESSION_COOKIE = "mvt_admin";
export const SESSION_MAX_AGE = 60 * 60 * 12; // 12 hours

type TokenType = "admin" | "quote";

function secretKey(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("AUTH_SECRET must be set and at least 32 characters long.");
  }
  if (process.env.NODE_ENV === "production" && secret.startsWith("dev-only")) {
    throw new Error("AUTH_SECRET still has the development value. Generate a new one for production.");
  }
  return new TextEncoder().encode(secret);
}

export async function signToken(
  payload: Record<string, unknown> & { typ: TokenType },
  expiresIn: string,
): Promise<string> {
  return new SignJWT(payload as JWTPayload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(secretKey());
}

export async function verifyToken<T extends Record<string, unknown> = Record<string, unknown>>(
  token: string,
  typ: TokenType,
): Promise<(T & JWTPayload) | null> {
  try {
    const { payload } = await jwtVerify(token, secretKey(), { algorithms: ["HS256"] });
    if (payload.typ !== typ) return null;
    return payload as T & JWTPayload;
  } catch {
    return null;
  }
}
