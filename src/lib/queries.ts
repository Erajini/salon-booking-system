// SQL helpers. Columns are aliased to camelCase so the API returns cleanns JSON.
import {ApiError} from "./api";
import { query, queryOne} from "./db";
import { MAX_DAYS_AHEAD } from "./constants";
import { daySlots, isClosedDay, toInstant, todayInSL } from "./time";
import type {Booking, Service, Stylist } from "./types";

export const SERVICE_COLUMNS = `id, name, description, category, duration_min AS "durationMin",
  price, is_active AS "isActive"`;

export const STYLIST_COLUMNS = `id, name, title, bio, image_url AS "imageUrl", is_active AS "isActive"`;

export const BOOKING_SELECT = `
  SELECT b.id, b.status, b.start_time AS "startTime", b.end_time AS "endTime",
         b.price, b.notes, b.created_at AS "createdAt",
         json_build_object('id', s.id, 'name', s.name, 'category', s.category, 'durationMin', s.duration_min) AS service,
         json_build_object('id', st.id, 'name', st.name, 'title', st.title) AS stylist,
         json_build_object('id', u.id, 'name', u.name, 'email', u.email, 'phone', u.phone) AS customer
  FROM bookings b
  JOIN services s  ON s.id = b.service_id
  JOIN stylists st ON st.id = b.stylist_id
  JOIN users u     ON u.id = b.user_id`;

export async function getService(id: number) {
  return queryOne<Service>(`SELECT ${SERVICE_COLUMNS} FROM services WHERE id = $1`, [id]);
}

export async function getStylist(id: number) {
  return queryOne<Stylist>(`SELECT ${STYLIST_COLUMNS} FROM stylists WHERE id = $1`, [id]);
}

export async function getBooking(id: number) {
  return queryOne<Booking>(`${BOOKING_SELECT} WHERE b.id = $1`, [id]);
}

// Checks the date is bookable: not in the past, not too far ahead, not a closed day.//
export function assertBookableDate(date: string) {
  const today = todayInSL();
  if (date < today) throw new ApiError(400, "You cannot book a date in the past");
  const max = new Date(`${today}T00:00:00Z`);
  max.setUTCDate(max.getUTCDate() + MAX_DAYS_AHEAD);
  if (date > max.toISOString().slice(0, 10)) {
    throw new ApiError(400, `Bookings open only ${MAX_DAYS_AHEAD} days ahead`);
  }
  if (isClosedDay(date)) throw new ApiError(400, "The salon is closed on this day");
}

// Returns every slot of the day for a service + stylist, marking which ones are free//
 
export async function getAvailability(
  service: Pick<Service, "durationMin">,
  stylistId: number,
  date: string,
  excludeBookingId?: number,
) {
  if (isClosedDay(date)) return { closed: true, slots: [] as { time: string; available: boolean }[] };

  const dayStart = toInstant(date, "00:00");
  const dayEnd = toInstant(date, "23:59");
  const busy = await query<{ start: Date; end: Date }>(
    `SELECT start_time AS start, end_time AS "end" FROM bookings
     WHERE stylist_id = $1 AND status <> 'CANCELLED'
       AND start_time < $3 AND end_time > $2
       AND ($4::int IS NULL OR id <> $4)`,
    [stylistId, dayStart, dayEnd, excludeBookingId ?? null],
  );

  const now = Date.now();
  const slots = daySlots(service.durationMin).map((time) => {
    const start = toInstant(date, time).getTime();
    const end = start + service.durationMin * 60_000;
    const clash = busy.some((b) => start < new Date(b.end).getTime() && end > new Date(b.start).getTime());
    return { time, available: !clash && start > now };
  });
  return { closed: false, slots };
}

//Throws 400/409 when the requested slot is not valid or not free.
export async function assertSlotFree(
  service: Pick<Service, "durationMin">,
  stylistId: number,
  date: string,
  time: string,
  excludeBookingId?: number,
) {
  assertBookableDate(date);
  const { slots } = await getAvailability(service, stylistId, date, excludeBookingId);
  const slot = slots.find((s) => s.time === time);
  if (!slot) throw new ApiError(400, "Selected time is outside opening hours");
  if (!slot.available) throw new ApiError(409, "This time slot is already booked. Please choose another time.");
}
