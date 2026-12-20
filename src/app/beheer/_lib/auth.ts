import "server-only";
/**
 * Demo access control for /beheer: ONE shared password (env ADMIN_PASSWORD), no user accounts.
 *
 * After a correct password the server sets an httpOnly cookie "<expiresAt>.<hmac>", where the
 * HMAC-SHA256 (key: env ADMIN_SECRET) signs the expiry. The cookie carries no data worth stealing
 * and cannot be forged or extended without the secret. Rotating ADMIN_SECRET logs everyone out.
 *
 * Real user management (personal accounts, roles, audit log) is a future step; see docs/admin.md.
 */
import { createHmac, timingSafeEqual } from "node:crypto";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const ADMIN_COOKIE = "sbg_admin";
const SESSION_HOURS = 12;

function secret(): string | null {
  return process.env.ADMIN_SECRET || null;
}

/** Both env vars are needed; without them the login form says so instead of letting anyone in. */
export function adminConfigured(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD && secret());
}

function sign(payload: string, key: string): string {
  return createHmac("sha256", key).update(`sbg-admin:${payload}`).digest("base64url");
}

/** Constant-time string comparison (hash first so lengths always match). */
function safeEqual(a: string, b: string): boolean {
  const ha = createHmac("sha256", "compare").update(a).digest();
  const hb = createHmac("sha256", "compare").update(b).digest();
  return timingSafeEqual(ha, hb);
}

export function passwordMatches(candidate: string): boolean {
  const expected = process.env.ADMIN_PASSWORD;
  return Boolean(expected) && safeEqual(candidate, expected!);
}

export function createSessionValue(now = Date.now()): { value: string; maxAge: number } {
  const key = secret();
  if (!key) throw new Error("ADMIN_SECRET is not set");
  const maxAge = SESSION_HOURS * 3600;
  const expiresAt = String(now + maxAge * 1000);
  return { value: `${expiresAt}.${sign(expiresAt, key)}`, maxAge };
}

export function verifySessionValue(value: string | undefined, now = Date.now()): boolean {
  const key = secret();
  if (!value || !key) return false;
  const [expiresAt, signature] = value.split(".");
  if (!expiresAt || !signature || !/^\d+$/.test(expiresAt)) return false;
  if (!safeEqual(signature, sign(expiresAt, key))) return false;
  return Number(expiresAt) > now;
}

export async function isAdmin(): Promise<boolean> {
  const jar = await cookies();
  // The expiry check reads the clock: compute per request, never in a prerender.
  await io();
  return verifySessionValue(jar.get(ADMIN_COOKIE)?.value);
}

/** Call at the top of every admin page section and every admin server action. */
export async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) redirect("/beheer/login");
}

export const sessionCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/beheer",
};
