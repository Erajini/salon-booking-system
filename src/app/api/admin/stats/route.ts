import { handler, json, requireAdmin} from "@/lib/api";
import { queryOne} from "@/lib/db";
import { toInstant, todayInSL } from "@/lib/time";


export const GET = handler(async () => {               // GET /api/admin/stats (admin)-numbers for the dashboard cards
  await requireAdmin();
  const dayStart = toInstant(todayInSL(), "00:00");
  const dayEnd = new Date(dayStart.getTime() + 86_400_000);

  const stats = await queryOne(
    `SELECT
       (SELECT count(*)::int FROM bookings WHERE start_time >= $1 AND start_time < $2 AND status <> 'CANCELLED') AS "todayBookings",
       (SELECT count(*)::int FROM bookings WHERE status = 'PENDING') AS "pendingBookings",
       (SELECT count(*)::int FROM bookings WHERE start_time >= now() AND status IN ('PENDING','CONFIRMED')) AS "upcomingBookings",
       (SELECT coalesce(sum(price), 0)::float FROM bookings
          WHERE status = 'COMPLETED' AND start_time >= date_trunc('month', now())) AS "monthRevenue",
       (SELECT count(*)::int FROM users WHERE role = 'CUSTOMER') AS "customers",
       (SELECT count(*)::int FROM contact_messages WHERE is_read = FALSE) AS "unreadMessages"`,
    [dayStart, dayEnd],
  );
  return json({ stats});
});
