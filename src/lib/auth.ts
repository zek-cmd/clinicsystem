import { cookies } from "next/headers";
import { readSession, SESSION_COOKIE, type Session } from "@/lib/session";

// Reads the signed cookie and returns the logged-in admin, or null.
// Only for server components and route handlers (it uses next/headers).
export async function getSession(): Promise<Session | null> {
  const store = await cookies();
  return readSession(store.get(SESSION_COOKIE)?.value);
}
