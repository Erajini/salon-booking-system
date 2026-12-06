import {ApiError, handler, json, parseBody, requireAdmin } from "@/lib/api";
import { getSessionUser } from "@/lib/auth";
import { CATEGORIES, type Category } from "@/lib/constants";
import {query, queryOne} from "@/lib/db";
import {SERVICE_COLUMNS } from "@/lib/queries";
import type { Service} from "@/lib/types";
import { serviceSchema} from "@/lib/validation";

//
export const GET = handler(async (req) => {
  const params = new URL(req.url).searchParams;
  const category = params.get("category")?.toUpperCase();
  if (category && !CATEGORIES.includes(category as Category)) {
    throw new ApiError(400, `category must be one of: ${CATEGORIES.join(", ")}`);
  }

  // Only admins may see deactivated services
  const user = await getSessionUser();
  const includeInactive = params.get("includeInactive") === "true" && user?.role === "ADMIN";

  const services = await query<Service>(
    `SELECT ${SERVICE_COLUMNS} FROM services
     WHERE ($1::service_category IS NULL OR category = $1)
       AND ($2 OR is_active)
     ORDER BY category, price`,
    [category ?? null, includeInactive],
  );
  return json({ services });
});

// POST /api/services (admin)
export const POST = handler(async (req) => {
  await requireAdmin();
  const d = await parseBody(req, serviceSchema);
  const service = await queryOne<Service>(
    `INSERT INTO services (name, description, category, duration_min, price, is_active)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING ${SERVICE_COLUMNS}`,
    [d.name, d.description, d.category, d.durationMin, d.price, d.isActive],
  );
  return json({ message: "Service created", service }, 201);
});
