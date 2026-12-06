import {z} from "zod";
import { ApiError, handler, json, parseBody, parseId, requireAdmin } from "@/lib/api";
import { queryOne } from "@/lib/db";

type Ctx = {  params: Promise<{ id: string }> };

// PATCH /api/messages/:id (admin) - MARK AS READ / UNREAD 
export const PATCH = handler<Ctx>(async (req, { params }) => {
  await requireAdmin();
  const id = parseId((await params).id);
  const { isRead } = await parseBody(req, z.object({ isRead: z.boolean() }));
  const row = await queryOne(
    `UPDATE contact_messages SET is_read = $2 WHERE id = $1 RETURNING id, is_read AS "isRead"`,
    [id, isRead],
  );
  if (!row) throw new ApiError(404, "Message not found");
  return json({ message: "Message updated", data: row });
});

// DELETE /api/messages/:id (admin)
export const DELETE = handler<Ctx>(async (_req, { params }) => {
  await requireAdmin();
  const id = parseId((await params).id);
  const row = await queryOne("DELETE FROM contact_messages WHERE id = $1 RETURNING id", [id]);
  if (!row) throw new ApiError(404, "Message not found");
  return json({ message: "Message deleted" });
});
