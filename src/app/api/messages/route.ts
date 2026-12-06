import { handler, json, parseBody, requireAdmin } from "@/lib/api";
import { query, queryOne } from "@/lib/db";
import type {ContactMessage } from "@/lib/types";
import {contactSchema} from "@/lib/validation";

const COLUMNS = `id, name, email, phone, subject, message, is_read AS "isRead", created_at AS "createdAt"`;


export const GET = handler(async (req) => {
  await requireAdmin();
  const unread = new URL(req.url).searchParams.get("unread") === "true";
  const messages = await query<ContactMessage>(
    `SELECT ${COLUMNS} FROM contact_messages WHERE ($1 = FALSE OR is_read = FALSE) ORDER BY created_at DESC`,
    [unread],
  );
  return json({ messages });
});


export const POST = handler(async (req) => {                            // POST /api/messages - public Contact Us form
  const d = await parseBody(req, contactSchema);
  const message = await queryOne<ContactMessage>(
    `INSERT INTO contact_messages (name, email, phone, subject, message)
     VALUES ($1, $2, $3, $4, $5) RETURNING ${COLUMNS}`,
    [d.name, d.email, d.phone ?? null, d.subject, d.message],
  );
  return json({ message: "Thank you! We will get back to you soon.", data: message }, 201);
});
