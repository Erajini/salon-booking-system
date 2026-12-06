import{ ApiError, handler, json, parseBody, requireUser } from "@/lib/api";
import{ BOOKING_STATUSES, type BookingStatus } from "@/lib/constants";
import{ query,  queryOne} from "@/lib/db";
import{ assertSlotFree, BOOKING_SELECT, getBooking, getService, getStylist } from "@/lib/queries";
import{ toInstant } from "@/lib/time";
import type {Booking } from "@/lib/types";
import {createBookingSchema } from "@/lib/validation";


// Customers see only their own bookings - ADMINS SEE EVERYONE'S 
export const GET = handler(async (req) => {
  const user = await requireUser();
  const params = new URL(req.url).searchParams;

  const status = params.get("status")?.toUpperCase();
  if (status && !BOOKING_STATUSES.includes(status as BookingStatus)) {
    throw new ApiError(400, `status must be one of: ${BOOKING_STATUSES.join(", ")}`);
  }
  const date = params.get("date");
  if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new ApiError(400, "date must be YYYY-MM-DD");
  const scope = params.get("scope");
  if (scope && !["upcoming", "past"].includes(scope)) throw new ApiError(400, "scope must be upcoming or past");

  const where: string[] = [];
  const values: unknown[] = [];
  const add = (sql: string, value: unknown) => {
    values.push(value);
    where.push(sql.replace("?", `$${values.length}`));
  };

  if (user.role !== "ADMIN") add("b.user_id = ?", user.id);
  if (status) add("b.status = ?", status);
  if (date) {
    add("b.start_time >= ?", toInstant(date, "00:00"));
    add("b.start_time < ?", new Date(toInstant(date, "00:00").getTime() + 86_400_000));
  }
  if (scope === "upcoming") where.push("b.start_time >= now()");
  if (scope === "past") where.push("b.start_time < now()");

  const bookings = await query<Booking>(
    `${BOOKING_SELECT} ${where.length ? "WHERE " + where.join(" AND ") : ""}
     ORDER BY b.start_time ${scope === "past" ? "DESC" : "ASC"}`,
    values,
  );
  return json({ bookings });
});

// POST /api/bookings - book an appointment (loggedn customers)
export const POST = handler(async (req) => {
  const user = await requireUser();
  const d = await parseBody(req, createBookingSchema);

  const service = await getService(d.serviceId);
  if (!service || !service.isActive) throw new ApiError(404, "Service not found");
  const stylist = await getStylist(d.stylistId);
  if (!stylist || !stylist.isActive) throw new ApiError(404, "Stylist not found");

  await assertSlotFree(service, stylist.id, d.date, d.time);

  const start = toInstant(d.date, d.time);
  const end = new Date(start.getTime() + service.durationMin * 60_000);
  // The DB exclusion constraint is the final guard if two people book the same slot at once (-> 409).
  const row = await queryOne<{ id: number }>(
    `INSERT INTO bookings (user_id, service_id, stylist_id, start_time, end_time, price, notes)
     VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
    [user.id, service.id, stylist.id, start, end, service.price, d.notes || null],
  );

  return json({ message: "Appointment booked", booking: await getBooking(row!.id) }, 201);
});
