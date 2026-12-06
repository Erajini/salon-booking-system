"use client";

import {useCallback, useEffect, useState } from "react";
import { useToast} from "@/components/Toast";
import { api} from "@/lib/client";
import {BOOKING_STATUSES} from "@/lib/constants";
import type {Booking } from "@/lib/types";
import BookingsTable from "../BookingsTable";

export default function AdminBookingsPage() {
  const toast = useToast();
  const [status, setStatus] = useState("");
  const [date, setDate] = useState("");
  const [scope, setScope] = useState("upcoming");
  const [bookings, setBookings] = useState<Booking[] | null>(null);

  const load = useCallback(() => {
    const q = new URLSearchParams();
    if (status) q.set("status", status);
    if ( date) q.set("date", date);
    else if (scope) q.set("scope", scope);
    api<{ bookings: Booking[] }>(`/api/bookings?${q}`)
      .then((r) => setBookings(r.bookings))
      .catch((e) => toast("error", e.message));
  }, [status, date, scope, toast]);

  useEffect(load, [load]);

  return (
    <div className="space-y-8">
      <div>
        <p className="eyebrow">Manage</p>
        <h1 className="mt-2 font-display text-5xl font-semibold">Bookings</h1>
      </div>

      <div className="flex flex-wrap items-end gap-3 rounded-3xl bg-blush-50 p-4">
        <div>
          <label className="label text-xs" htmlFor="scope">Show</label>
          <select id="scope" className="input py-2" value={scope} onChange={(e) => setScope(e.target.value)} disabled={!!date}>
            <option value="upcoming">Upcoming</option>
            <option value="past">Past</option>
            <option value="">All</option>
          </select>
        </div>
        <div>
          <label className="label text-xs" htmlFor="status">Status</label>
          <select id="status" className="input py-2" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">Any status</option>
            {BOOKING_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s.charAt(0) + s.slice(1).toLowerCase()}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label text-xs" htmlFor="date">Date</label>
          <input id="date" type="date" className="input py-2" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        {(status || date) && (
          <button className="btn-ghost" onClick={() => (setStatus(""), setDate(""))}>
            Clear filters
          </button>
        )}
        <p className="ml-auto text-sm text-muted">{bookings ? `${bookings.length} bookings` : ""}</p>
      </div>

      {bookings ? <BookingsTable bookings={bookings} onChanged={load} /> : <div className="h-64 animate-pulse rounded-3xl bg-blush-50" />}
    </div>
  );
}
