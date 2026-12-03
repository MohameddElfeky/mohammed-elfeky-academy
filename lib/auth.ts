import crypto from "node:crypto";
import { cookies } from "next/headers";
import type { UserRecord, UserRole } from "./types";

const SESSION_COOKIE_NAME = "elfeky_academy_session";
const SECRET_KEY =
  process.env.ACADEMY_AUTH_SECRET || "elfeky-academy-secure-local-dev-key-2026";

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, "hex");
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

export function signSessionToken(rawToken: string): string {
  const sig = crypto
    .createHmac("sha256", SECRET_KEY)
    .update(rawToken)
    .digest("hex");
  return `${rawToken}.${sig}`;
}

export function verifySessionToken(signed: string): string | null {
  const idx = signed.lastIndexOf(".");
  if (idx <= 0) return null;
  const rawToken = signed.slice(0, idx);
  const providedSig = signed.slice(idx + 1);
  const expectedSig = crypto
    .createHmac("sha256", SECRET_KEY)
    .update(rawToken)
    .digest("hex");
  const a = Buffer.from(providedSig, "hex");
  const b = Buffer.from(expectedSig, "hex");
  if (a.length !== b.length) return null;
  if (!crypto.timingSafeEqual(a, b)) return null;
  return rawToken;
}

export async function setSessionCookie(signedToken: string) {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, signedToken, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 14, // 14 days
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function getRawSessionTokenFromCookies(): Promise<string | null> {
  const cookieStore = await cookies();
  const signed = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!signed) return null;
  return verifySessionToken(signed);
}

export function sanitizeUser(user: UserRecord & { password_hash?: string }) {
  // Never expose password_hash to client responses
  const { password_hash: _removed, ...safe } = user;
  void _removed;
  return safe;
}

export function hasRole(user: UserRecord | null, roles: UserRole[]): boolean {
  if (!user || !user.is_active) return false;
  return roles.includes(user.role);
}
