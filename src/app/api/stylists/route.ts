import { handler, json, parseBody, requireAdmin } from "@/lib/api";
import { getSessionUser } from "@/lib/auth";
import {query, queryOne } from "@/lib/db";
import {STYLIST_COLUMNS } from "@/lib/queries";
import type { Stylist} from "@/lib/types";
import { stylistSchema } from "@/lib/validation";


export const GET = handler(async (req) => {
  const user = await getSessionUser();
  const includeInactive =
    new URL(req.url).searchParams.get("includeInactive") === "true" && user?.role === "ADMIN";
  const stylists = await query<Stylist>(
    `SELECT ${STYLIST_COLUMNS} FROM stylists WHERE ($1 OR is_active) ORDER BY id`,
    [includeInactive],
  );
  return json({ stylists });
});

// POST /api/stylists (admin)
export const POST = handler(async (req) => {
  await requireAdmin();
  const d = await parseBody(req, stylistSchema);
  const stylist = await queryOne<Stylist>(
    `INSERT INTO stylists (name, title, bio, image_url, is_active)
     VALUES ($1, $2, $3, $4, $5) RETURNING ${STYLIST_COLUMNS}`,
    [d.name, d.title, d.bio, d.imageUrl ?? null, d.isActive],
  );
  return json({  message: "Stylist created", stylist }, 201);
});
