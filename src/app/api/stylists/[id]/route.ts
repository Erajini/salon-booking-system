import { ApiError, handler, json, parseId, parsePartialBody, requireAdmin } from "@/lib/api";
import { queryOne } from "@/lib/db";
import { getStylist, STYLIST_COLUMNS } from "@/lib/queries";
import type { Stylist } from "@/lib/types";
import { stylistSchema } from "@/lib/validation";

type Ctx = { params: Promise<{ id: string }> };


export const GET = handler<Ctx>(async (_req, { params }) => {
  const stylist = await getStylist(parseId((await params).id));
  if (!stylist) throw new ApiError(404, "Stylist not found");
  return json({ stylist });
});


export const PUT = handler<Ctx>(async (req, { params }) => {
  await requireAdmin();
  const id = parseId((await params).id);
  const current = await getStylist(id);
  if (!current) throw new ApiError(404, "Stylist not found");

  const d = await parsePartialBody(req, stylistSchema.partial());
  const next = { ...current, ...d };
  const stylist = await queryOne<Stylist>(
    `UPDATE stylists SET name = $2, title = $3, bio = $4, image_url = $5, is_active = $6
     WHERE id = $1 RETURNING ${STYLIST_COLUMNS}`,
    [id, next.name, next.title, next.bio, next.imageUrl, next.isActive],
  );
  return json({ message: "Stylist updated", stylist });
});

//  deactivates if the stylist has bookings
export const DELETE = handler<Ctx>(async (_req, { params }) => {
  await requireAdmin();
  const id = parseId((await params).id);
  if (!(await getStylist(id))) throw new ApiError(404, "Stylist not found");

  const used = await queryOne("SELECT 1 FROM bookings WHERE stylist_id = $1 LIMIT 1", [id]);
  if (used) {
    await queryOne("UPDATE stylists SET is_active = FALSE WHERE id = $1", [id]);
    return json({ message: "Stylist has bookings, so they were deactivated instead of deleted", deactivated: true });
  }
  await queryOne("DELETE FROM stylists WHERE id = $1", [id]);
  return json({ message: "Stylist deleted", deleted: true });
});
