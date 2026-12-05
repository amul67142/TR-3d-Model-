// Minimal admin login for a locally-run panel: one password from .env.local,
// kept in an httpOnly cookie as an HMAC so the password itself is never stored.

import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE = "parktown_admin";

function token() {
  const pw = process.env.ADMIN_PASSWORD;
  return pw ? createHmac("sha256", pw).update("parktown-admin-session").digest("hex") : null;
}

export function checkPassword(password: string) {
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw || typeof password !== "string") return false;
  const a = Buffer.from(password);
  const b = Buffer.from(pw);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function isAdmin() {
  const t = token();
  return !!t && (await cookies()).get(COOKIE)?.value === t;
}

export async function startSession() {
  (await cookies()).set(COOKIE, token()!, { httpOnly: true, sameSite: "strict", path: "/", maxAge: 60 * 60 * 12 });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

export const unauthorized = () => Response.json({ error: "Not signed in" }, { status: 401 });
