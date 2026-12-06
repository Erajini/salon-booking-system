import { ApiError, handler, json, requireUser } from "@/lib/api";
import { queryOne } from "@/lib/db";

// GET /api/auth/me - the currently logged in user
export const GET = handler(async () => {
  const session = await requireUser();
  const user = await queryOne(
    `SELECT id, name, email, phone, role, created_at AS "createdAt" FROM users WHERE id = $1`,
    [session.id],
  );
  if (!user) throw new ApiError(401, "Account no longer exists");
  return json({ user });
});
