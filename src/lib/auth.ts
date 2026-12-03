import "server-only";
import { cookies } from "next/headers";
import { timingSafeEqual } from "node:crypto";
import { SESSION_COOKIE, SESSION_MAX_AGE, signToken, verifyToken } from "./session";
import { verifyPassword } from "./password";

export class AdminNotConfiguredError extends Error {
  constructor() {
    super("admin_not_configured");
  }
}

export async function checkCredentials(email: string, password: string): Promise<boolean> {
  const adminEmail = process.env.ADMIN_EMAIL;
  const hash = process.env.ADMIN_PASSWORD_HASH;
  if (!adminEmail || !hash) throw new AdminNotConfiguredError();

  const a = Buffer.from(email.trim().toLowerCase());
  const b = Buffer.from(adminEmail.trim().toLowerCase());
  const emailOk = a.length === b.length && timingSafeEqual(a, b);
  // Always verify the password so the response time does not reveal whether the email was right.
  const passwordOk = await verifyPassword(password, hash);
  return emailOk && passwordOk;
}

export async function createAdminSession(email: string): Promise<void> {
  const token = await signToken({ typ: "admin", sub: email }, "12h");
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
}

export async function destroyAdminSession(): Promise<void> {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
}

/** Defense in depth: admin API routes call this even though middleware already checks. */
export async function isAdmin(): Promise<boolean> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return false;
  return (await verifyToken(token, "admin")) !== null;
}
