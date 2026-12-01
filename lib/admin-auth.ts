/**
 * Owner sign-in for /admin, backed by the ADMIN_TOKEN Worker secret.
 *
 * The session cookie holds an HMAC-SHA-256 derived from the token, never the
 * token itself, so the cookie can't be turned back into the token. Rotating
 * ADMIN_TOKEN signs every browser out. All comparisons are constant time.
 * Without ADMIN_TOKEN nobody can sign in. Server-only.
 */
import { cookies } from "next/headers";
import { adminToken } from "./worker-env";

export const ADMIN_COOKIE = "forgeline_admin";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

const encoder = new TextEncoder();

async function hmacHex(key: string, message: string): Promise<string> {
  const cryptoKey = await crypto.subtle.importKey(
    "raw",
    encoder.encode(key),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", cryptoKey, encoder.encode(message));
  return Array.from(new Uint8Array(signature), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

/** Constant-time comparison of two strings (no early exit on a mismatch). */
function safeEqual(a: string, b: string): boolean {
  const left = encoder.encode(a);
  const right = encoder.encode(b);
  let difference = left.length ^ right.length;
  for (let index = 0; index < Math.max(left.length, right.length); index++) {
    difference |= (left[index] ?? 0) ^ (right[index] ?? 0);
  }
  return difference === 0;
}

/** The cookie value for a token: HMAC-SHA-256(key = token, fixed label). */
function sessionValue(token: string): Promise<string> {
  return hmacHex(token, "forgeline-admin-session:v1");
}

export function isAdminConfigured(): boolean {
  return adminToken() !== undefined;
}

/** True when the request carries a valid owner session cookie. */
export async function isAdminSession(): Promise<boolean> {
  const cookie = (await cookies()).get(ADMIN_COOKIE)?.value;
  const token = adminToken();
  if (!token || !cookie) return false;
  return safeEqual(cookie, await sessionValue(token));
}

/**
 * Checks a submitted token and, if it matches, sets the session cookie.
 * Both sides are hashed first so the comparison is fixed-length.
 * Server Actions only (it sets a cookie).
 */
export async function signIn(candidate: string): Promise<boolean> {
  const token = adminToken();
  if (!token || !candidate) return false;
  const [given, expected] = await Promise.all([
    hmacHex("forgeline-admin-login:v1", candidate),
    hmacHex("forgeline-admin-login:v1", token),
  ]);
  if (!safeEqual(given, expected)) return false;
  (await cookies()).set(ADMIN_COOKIE, await sessionValue(token), {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    path: "/admin",
    maxAge: COOKIE_MAX_AGE,
  });
  return true;
}

export async function signOut(): Promise<void> {
  (await cookies()).delete({ name: ADMIN_COOKIE, path: "/admin" });
}
