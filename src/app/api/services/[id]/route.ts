import { ApiError, handler, json, parseId, parsePartialBody, requireAdmin } from "@/lib/api";
import {queryOne } from "@/lib/db";
import { getService, SERVICE_COLUMNS } from "@/lib/queries";
import type { Service} from "@/lib/types";
import {serviceSchema } from "@/lib/validation";

type Ctx = { params: Promise<{ id: string }> };

// GET /api/services/:id
export const GET = handler<Ctx>(async (_req, { params }) => {
  const service = await getService(parseId((await params).id));
  if (!service) throw new ApiError(404, "Service not found");
  return json({ service });
});

// PUT /api/services/:id (admin) - partial updates allowed
export const PUT = handler<Ctx>(async (req, { params }) => {
  await requireAdmin();
  const id = parseId((await params).id);
  const current = await getService(id);
  if (!current) throw new ApiError(404, "Service not found");

  const d = await parsePartialBody(req, serviceSchema.partial());
  const next = { ...current, ...d };
  const service = await queryOne<Service>(
    `UPDATE services SET name = $2, description = $3, category = $4, duration_min = $5, price = $6, is_active = $7
     WHERE id = $1 RETURNING ${SERVICE_COLUMNS}`,
    [id, next.name, next.description, next.category, next.durationMin, next.price, next.isActive],
  );
  return json({ message: "Service updated", service });
});

// DELETE /api/services/:id (admin)

export const DELETE = handler<Ctx>(async (_req, { params }) => {            // Services that already have bookings are kept for history and only deactivated.
  await requireAdmin();
  const id = parseId((await params).id);
  if (!(await getService(id))) throw new ApiError(404, "Service not found");

  const used = await queryOne("SELECT 1 FROM bookings WHERE service_id = $1 LIMIT 1", [id]);
  if (used) {
    await queryOne("UPDATE services SET is_active = FALSE WHERE id = $1", [id]);
    return json({ message: "Service has bookings, so it was deactivated instead of deleted", deactivated: true });
  }
  await queryOne("DELETE FROM services WHERE id = $1", [id]);
  return json({ message: "Service deleted", deleted: true });
});
