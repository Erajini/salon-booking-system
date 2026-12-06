import bcrypt from "bcryptjs";
import {ApiError, handler, json, parseBody } from "@/lib/api";
import {AUTH_COOKIE, cookieOptions, signToken, type SessionUser } from "@/lib/auth";
import {queryOne} from "@/lib/db";
import { loginSchema } from "@/lib/validation";

// POST /api/auth/login - check credentials and set the auth cookie
export const POST = handler(async (req) => {
  const { email, password } = await parseBody(req, loginSchema);

  const row = await queryOne<SessionUser & {  phone: string | null; passwordHash: string }>(
    `SELECT id, name, email, phone, role, password_hash AS "passwordHash" FROM users WHERE email = $1`,
    [email],
  );
  if (!row || !(await bcrypt.compare(password, row.passwordHash))) {
    throw new ApiError(401, "Incorrect email or password");
  }

  const { passwordHash: _omit, ...user } = row;
  const res = json({ message: "Logged in", user });
  res.cookies.set(AUTH_COOKIE, await signToken(user), cookieOptions);
  return res;
});
