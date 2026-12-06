import { ApiError, handler, json, parseBody, parseId, requireUser } from "@/lib/api";
import type { SessionUser } from "@/lib/auth";
import {queryOne } from "@/lib/db";
import { assertSlotFree, getBooking, getService, getStylist } from "@/lib/queries";
import { toInstant} from "@/lib/time";
import { updateBookingSchema } from "@/lib/validation";

type Ctx = {params: Promise<{ id: string }> };

async function loadOwnBooking(id: number, user: SessionUser) {
  const booking = await getBooking(id);
  if (!booking) throw new ApiError(404, "Booking not found");
  if (user.role !== "ADMIN" && booking.customer.id !== user.id) {
    throw new ApiError(403, "You can only access your own bookings");
  }
  return booking;
}

// GET /api/bookings/:id
export const GET = handler<Ctx>(async (_req, { params }) => {
  const user = await requireUser();
  const booking = await loadOwnBooking(parseId((await params).id), user);
  return json({ booking });
});

// PATCH /api/bookings/:id


export const PATCH = handler<Ctx>(async (req, { params }) => {
  const user = await requireUser();
  const id = parseId((await params).id);
  const booking = await loadOwnBooking(id, user);
  const d = await parseBody(req, updateBookingSchema);
  const isAdmin = user.role === "ADMIN";

  if (booking.status === "CANCELLED" || booking.status === "COMPLETED") {
    throw new ApiError(409, `This booking is already ${booking.status.toLowerCase()} and cannot be changed`);
  }
  if (d.status && !isAdmin && d.status !== "CANCELLED") {
    throw new ApiError(403, "Only the salon can confirm or complete a booking");
  }
  const started = new Date(booking.startTime).getTime() <= Date.now();
  if (!isAdmin && started) {
    throw new ApiError(409, "This appointment has already started and can no longer be changed");
  }
  if (d.status === "COMPLETED" && !started) {
    throw new ApiError(409, "A booking can only be completed after its start time");
  }

  let start = new Date(booking.startTime);
  let end = new Date(booking.endTime);
  let stylistId = booking.stylist.id;
  let status = d.status ?? booking.status;

  // Reschedule (new date/time and/or stylist)
  if (d.date || d.stylistId) {
    if (d.status === "CANCELLED") throw new ApiError(400, "Cannot cancel and reschedule at the same time");
    if (!d.date) throw new ApiError(400, "Provide date and time to change the stylist");
    const service = await getService(booking.service.id);
    if (d.stylistId) {
      const stylist = await getStylist(d.stylistId);
      if (!stylist || !stylist.isActive) throw new ApiError(404, "Stylist not found");
      stylistId = stylist.id;
    }
    await assertSlotFree(service!, stylistId, d.date, d.time!, id);
    start = toInstant(d.date, d.time!);
    end = new Date(start.getTime() + service!.durationMin * 60_000);
    if (!isAdmin) status = "PENDING";                                // the salon has to re confirm  moved booking
  }

  await queryOne(
    `UPDATE bookings SET status = $2, start_time = $3, end_time = $4, stylist_id = $5, notes = $6 WHERE id = $1`,
    [id, status, start, end, stylistId, d.notes ?? booking.notes],
  );
  return json({ message: "Booking updated", booking: await getBooking(id) });
});
