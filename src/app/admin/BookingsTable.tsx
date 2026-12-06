"use client";

import {CalendarX, Check, CheckCheck, Loader2, X } from "lucide-react";
import {useState } from "react";
import {useToast } from "@/components/Toast";
import { EmptyState, StatusBadge } from "@/components/ui";
import {api } from "@/lib/client";
import type { BookingStatus } from "@/lib/constants";
import { formatDateTime, formatPrice } from "@/lib/time";
import type {Booking } from "@/lib/types";

// Bookings table with Confirm / Complete / Cancel actions (admin) //
export default function BookingsTable({ bookings, onChanged }: { bookings: Booking[]; onChanged: () => void }) {
  const toast = useToast();
  const [busyId, setBusyId] = useState<number | null>(null);

  async function setStatus(b: Booking, status: BookingStatus) {
    setBusyId(b.id);
    try {
      await api(`/api/bookings/${b.id}`, { method: "PATCH", body: { status } });
      toast("success", `Booking #${b.id} marked ${status.toLowerCase()}`);
      onChanged();
    } catch (err) {
      toast("error", (err as Error).message);
    } finally {
      setBusyId(null);
    }
  }

  if (bookings.length === 0) {
    return <EmptyState icon={<CalendarX className="h-7 w-7" />} title="No bookings" text="Nothing matches this view right now." />;
  }

  return (
    <div className="overflow-x-auto rounded-3xl border border-blush-200">
      <table className="w-full min-w-[820px] text-left text-sm">
        <thead className="bg-blush-50 text-xs tracking-wider text-muted uppercase">
          <tr>
            <th className="px-5 py-4 font-medium">Ref</th>
            <th className="px-5 py-4 font-medium">Customer</th>
            <th className="px-5 py-4 font-medium">Service</th>
            <th className="px-5 py-4 font-medium">Stylist</th>
            <th className="px-5 py-4 font-medium">When</th>
            <th className="px-5 py-4 font-medium">Price</th>
            <th className="px-5 py-4 font-medium">Status</th>
            <th className="px-5 py-4 text-right font-medium">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-blush-100">
          {bookings.map((b) => {
            const started = new Date(b.startTime) <= new Date();
            const open = b.status === "PENDING" || b.status === "CONFIRMED";
            return (
              <tr key={b.id} className="transition hover:bg-blush-50/50">
                <td className="px-5 py-4 text-muted">#{b.id}</td>
                <td className="px-5 py-4">
                  <p className="font-medium">{b.customer.name}</p>
                  <p className="text-xs text-muted">{b.customer.phone ?? b.customer.email}</p>
                </td>
                <td className="px-5 py-4">{b.service.name}</td>
                <td className="px-5 py-4">{b.stylist.name}</td>
                <td className="px-5 py-4 whitespace-nowrap">{formatDateTime(b.startTime)}</td>
                <td className="px-5 py-4">{formatPrice(b.price)}</td>
                <td className="px-5 py-4">
                  <StatusBadge status={b.status} />
                </td>
                <td className="px-5 py-4">
                  <div className="flex justify-end gap-1">
                    {busyId === b.id ? (
                      <Loader2 className="h-4 w-4 animate-spin text-muted" />
                    ) : (
                      <>
                        {b.status === "PENDING" && (
                          <button onClick={() => setStatus(b, "CONFIRMED")} className="btn-ghost btn-sm text-emerald-700" title="Confirm">
                            <Check className="h-4 w-4" /> Confirm
                          </button>
                        )}
                        {open && started && (
                          <button onClick={() => setStatus(b, "COMPLETED")} className="btn-ghost btn-sm text-sky-700" title="Complete">
                            <CheckCheck className="h-4 w-4" /> Done
                          </button>
                        )}
                        {open && (
                          <button onClick={() => setStatus(b, "CANCELLED")} className="btn-ghost btn-sm text-red-600" title="Cancel">
                            <X className="h-4 w-4" />
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
