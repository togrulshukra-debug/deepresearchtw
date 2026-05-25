import "server-only";
import { cookies } from "next/headers";

export const SESSION_COOKIE = "drt_sid";
const ONE_YEAR = 60 * 60 * 24 * 365;

/**
 * Read or create an anonymous session id stored in a cookie.
 * Used to scope `SavedReport` rows to the current browser without auth.
 */
export async function getOrCreateSessionId(): Promise<string> {
  const store = await cookies();
  const existing = store.get(SESSION_COOKIE)?.value;
  if (existing && existing.length > 0) return existing;

  const sid = crypto.randomUUID();
  store.set(SESSION_COOKIE, sid, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: ONE_YEAR,
    path: "/",
  });
  return sid;
}

export async function getSessionId(): Promise<string | null> {
  const store = await cookies();
  return store.get(SESSION_COOKIE)?.value ?? null;
}
