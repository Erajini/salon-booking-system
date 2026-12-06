import {  ApiError, handler, json} from "@/lib/api";
import {  assertBookableDate, getAvailability, getService, getStylist } from "@/lib/queries";
import {  availabilitySchema} from "@/lib/validation";


export const GET = handler(async (req) => {
  const q = availabilitySchema.parse(Object.fromEntries(new URL(req.url).searchParams));

  const service = await getService(q.serviceId);
  if (!service || !service.isActive) throw new ApiError(404, "Service not found");
  const stylist = await getStylist(q.stylistId);
  if (!stylist || !stylist.isActive) throw new ApiError(404, "Stylist not found");
  assertBookableDate(q.date);

  const {  slots } = await getAvailability(service, stylist.id, q.date, q.excludeBookingId);
  return json({ date: q.date, serviceId: service.id, stylistId: stylist.id, durationMin: service.durationMin, slots });
});
