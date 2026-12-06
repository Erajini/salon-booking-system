"use client";                              // Slot picker - calendar on one side, free time slots on the other

import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { api } from "@/lib/client";                           // helper for calling the API
import { CLOSED_DAYS, MAX_DAYS_AHEAD } from "@/lib/constants";    // closed weekdays + how far ahead can book
import { labelForSlot, todayInSL } from "@/lib/time";

type Slot = { time: string; available: boolean };                      // One time slot from the server
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];      // Calendar column headings

// Adds n days to a "YYYY-MM-DD date and returns a new YYYY-MM-DD date
function addDays(date: string, n: number) {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** Calendar + time slot grid. Loads live availability from the API. */
export default function SlotPicker({
  serviceId,
  stylistId,
  date,
  time,
  excludeBookingId,
  onChange,
}: {
  serviceId: number;
  stylistId: number;
  date: string;
  time: string;
  excludeBookingId?: number;
  onChange: (date: string, time: string) => void;
}) {

  // Today in Sri Lanka time, and the last day that can be booked
  const today = todayInSL();
  const lastDay = addDays(today, MAX_DAYS_AHEAD);
  const [month, setMonth] = useState(() => (date || today).slice(0, 7)); // "YYYY-MM"
  const [slots, setSlots] = useState<Slot[]>([]);           // Time slots for the selected date
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Build the month grid (weeks start on Monday)
  const cells = useMemo(() => {
    const first = new Date(`${month}-01T00:00:00Z`);
    const lead = (first.getUTCDay() + 6) % 7;
    const days = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
    return [
      ...Array.from({ length: lead }, () => null),
      ...Array.from({ length: days }, (_, i) => `${month}-${String(i + 1).padStart(2, "0")}`),
    ];
  }, [month]);

  useEffect(() => {                         // Load the time slots whenever the date, service or stylist changes
    if (!date) return;
    let cancelled = false;
    setLoading(true);
    setError("");
    const q = new URLSearchParams({ serviceId: String(serviceId), stylistId: String(stylistId), date });
    if (excludeBookingId) q.set("excludeBookingId", String(excludeBookingId));
    api<{ slots: Slot[] }>(`/api/bookings/availability?${q}`)
      .then((r) => !cancelled && setSlots(r.slots))
      .catch((e) => !cancelled && (setSlots([]), setError(e.message)))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [serviceId, stylistId, date, excludeBookingId]);

  const shiftMonth = (n: number) => {
    const d = new Date(`${month}-01T00:00:00Z`);
    d.setUTCMonth(d.getUTCMonth() + n);
    setMonth(d.toISOString().slice(0, 7));
  };
  const monthLabel = new Date(`${month}-01T00:00:00Z`).toLocaleString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
  const canPrev = month > today.slice(0, 7);
  const canNext = month < lastDay.slice(0, 7);
  const freeCount = slots.filter((s) => s.available).length;

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_1fr]">
      {/* Calendar */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <p className="font-display text-2xl font-semibold">{monthLabel}</p>
          <div className="flex gap-1">
            <button type="button" onClick={() => shiftMonth(-1)} disabled={!canPrev} className="btn-ghost p-2" aria-label="Previous month">
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button type="button" onClick={() => shiftMonth(1)} disabled={!canNext} className="btn-ghost p-2" aria-label="Next month">
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
        <div className="grid grid-cols-7 gap-1.5 text-center">
          {WEEKDAYS.map((d) => (
            <span key={d} className="py-2 text-xs font-medium text-muted">
              {d}
            </span>
          ))}
          {cells.map((d, i) => {
            if (!d) return <span key={`e${i}`} />;
            const dow = new Date(`${d}T00:00:00Z`).getUTCDay();
            const disabled = d < today || d > lastDay || CLOSED_DAYS.includes(dow);
            const selected = d === date;
            return (
              <button
                type="button"
                key={d}
                disabled={disabled}
                onClick={() => onChange(d, "")}
                className={`aspect-square rounded-xl text-sm transition ${
                  selected
                    ? "bg-ink font-medium text-white shadow-lg"
                    : disabled
                      ? "cursor-not-allowed text-muted/35 line-through decoration-muted/20"
                      : "bg-blush-50 hover:bg-blush-200"
                } ${d === today && !selected ? "ring-1 ring-blush-400" : ""}`}
              >
                {Number(d.slice(8))}
              </button>
            );
          })}
        </div>
        <p className="mt-3 text-xs text-muted">Closed on Sundays · bookings open {MAX_DAYS_AHEAD} days ahead</p>
      </div>

      {/* Time slots */}
      <div>
        <p className="mb-4 font-display text-2xl font-semibold">Available times</p>
        {!date ? (
          <div className="grid h-48 place-items-center rounded-2xl border border-dashed border-blush-300 text-sm text-muted">
            Pick a date to see free times
          </div>
        ) : loading ? (
          <div className="grid grid-cols-3 gap-2">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="h-11 animate-pulse rounded-xl bg-blush-100" />
            ))}
          </div>
        ) : error ? (
          <p className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>
        ) : freeCount === 0 ? (
          <div className="grid h-48 place-items-center rounded-2xl bg-blush-50 text-center text-sm text-muted">
            Fully booked on this day. Please try another date.
          </div>
        ) : (
          <>
            <div className="grid max-h-80 grid-cols-3 gap-2 overflow-y-auto pr-1">
              {slots.map((s) => (
                <button
                  type="button"
                  key={s.time}
                  disabled={!s.available}
                  onClick={() => onChange(date, s.time)}
                  className={`rounded-xl border py-2.5 text-sm transition ${
                    time === s.time
                      ? "border-ink bg-ink text-white"
                      : s.available
                        ? "border-blush-200 hover:border-blush-400 hover:bg-blush-50"
                        : "cursor-not-allowed border-transparent bg-neutral-100 text-muted/40 line-through"
                  }`}
                >
                  {labelForSlot(s.time)}
                </button>
              ))}
            </div>
            <p className="mt-3 flex items-center gap-2 text-xs text-muted">
              {loading && <Loader2 className="h-3 w-3 animate-spin" />} {freeCount} free slots · crossed-out times are taken
            </p>
          </>
        )}
      </div>
    </div>
  );
}
