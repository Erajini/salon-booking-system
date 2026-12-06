import bcrypt from "bcryptjs";
import { ApiError, handler, json, parseBody } from "@/lib/api";
import { AUTH_COOKIE, cookieOptions, signToken, type SessionUser } from "@/lib/auth";
import { queryOne } from "@/lib/db";
import { registerSchema } from "@/lib/validation";

// POST /api/auth/register - CREATE CUSTOMER ACC  & LOG THEM INN
export const POST = handler(async (req) => {
  const data = await parseBody(req, registerSchema);

  const existing = await queryOne("SELECT id FROM users WHERE email = $1", [data.email]);
  if (existing) throw new ApiError(409, "An account with this email already exists");

  const hash = await bcrypt.hash(data.password, 10);
  const user = await queryOne<SessionUser & { phone: string | null }>(
    `INSERT INTO users (name, email, phone, password_hash)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, phone, role`,
    [data.name, data.email, data.phone ?? null, hash],
  );

  const res = json({ message: "Account created", user }, 201);
  res.cookies.set(AUTH_COOKIE, await signToken(user!), cookieOptions);
  return res;
});
