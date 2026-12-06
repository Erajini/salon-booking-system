import {handler, json} from "@/lib/api";
import {AUTH_COOKIE } from "@/lib/auth";

// POST /api/auth/logout - clear the auth cookie
export const POST = handler(async () => {
  const res = json({ message: "Logged out" });
  res.cookies.set(AUTH_COOKIE, "", { path: "/", maxAge: 0 });
  return res;
});
