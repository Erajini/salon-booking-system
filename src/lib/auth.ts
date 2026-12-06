import { cookies } from "next/headers";
import { AUTH_COOKIE, verifyToken, type SessionUser } from "./jwt";

export * from "./jwt";

// Reads the logged in user from the cookie//
export async function getSessionUser(): Promise<SessionUser | null> {
  const store = await cookies();
  const token = store.get(AUTH_COOKIE)?.value;
  return token ? verifyToken(token) : null;
}
