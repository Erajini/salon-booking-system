"use client";

import{ CalendarClock, CalendarX, Clock, Loader2, Plus, User } from "lucide-react";
import Link from "next/link";
import{ useCallback, useEffect, useState } from "react";
import { CATEGORY_ICONS } from "@/components/Icons";
import SlotPicker from "@/components/SlotPicker";            // date and time slot picker
import{useToast } from "@/components/Toast";                      // pop up messages
import { EmptyState, Modal, StatusBadge } from "@/components/ui";
import {api } from "@/lib/client";                                  // helper fo the calling the API
import{ formatDate, formatPrice, formatTime } from "@/lib/time";
import type { Booking } from "@/lib/types";

// 2 tabs - upcoming bookings and past bookings
type Tab = "upcoming" | "past";

export default function MyBookings() {
  const toast = useToast();
  const[tab, setTab] = useState<Tab>("upcoming");            // Selected tab
  const [bookings, setBookings] = useState<Booking[] | null>(null);       // List of bookings 
  const[cancelTarget, setCancelTarget] = useState<Booking | null>(null);    // Booking the user wants to cancel 
  const[moveTarget, setMoveTarget] = useState<Booking | null>(null);       // Booking the user wants to reschedule
  const [newDate, setNewDate] = useState("");                              // New date and time chosen for rescheduling
  const[newTime, setNewTime] = useState("");
  const [busy, setBusy] = useState(false);                                // True while cancel/ reschedule is being sent

  const load = useCallback(async () => {               // Gets the bookings for the selected tab from the server
    setBookings(null);
    try {
      const res = await api<{ bookings: Booking[] }>(`/api/bookings?scope=${tab}`);
      setBookings(res.bookings);
    } catch (err) {
      toast("error", (err as Error).message);
      setBookings([]);
    }
  }, [tab, toast]);

  useEffect(() => {                     // Load bookings on first load and whenever the tab changes
    load();
  }, [load]);

  async function cancel() {              // Cancels the selected booking
    if (!cancelTarget) return;
    setBusy(true);
    try {
      await api(`/api/bookings/${cancelTarget.id}`, { method: "PATCH", body: { status: "CANCELLED" } });
      toast("success", "Your booking was cancelled");
      setCancelTarget(null);
      load();
    } catch (err) {
      toast("error", (err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function reschedule() {               // Moves the select booking to the new date &time
    if (!moveTarget) return;
    setBusy(true);
    try {
      await api(`/api/bookings/${moveTarget.id}`, { method: "PATCH", body: { date: newDate, time: newTime } });
      toast("success", "Booking moved. The salon will re-confirm it.");
      setMoveTarget(null);
      load(  );
    } catch (err) {
      toast("error", (err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="inline-flex rounded-full bg-blush-100 p-1">
          {(["upcoming", "past"] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`rounded-full px-6 py-2 text-sm capitalize transition ${tab === t ? "bg-white font-medium shadow" : "text-muted"}`}
            >
              {t}
            </button>
          ))}
        </div>
        <Link href="/book" className="btn-dark">
          <Plus className="h-4 w-4" /> New booking
        </Link>
      </div>

      {bookings === null ? (
        <div className="grid gap-4 md:grid-cols-2">
          {[0, 1].map((i) => (
            <div key={i} className="h-48 animate-pulse rounded-3xl bg-blush-100" />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <EmptyState
          icon={<CalendarX className="h-7 w-7" />}
          title={tab === "upcoming" ? "No upcoming appointments" : "No past appointments"}
          text={tab === "upcoming" ? "Treat yourself. Your next glow-up is a few taps away." : "Your completed visits will appear here."}
          action={tab === "upcoming" && <Link href="/book" className="btn-primary">Book now</Link>}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {bookings.map((b) => {
            const Icon = CATEGORY_ICONS[b.service.category];
            const editable = (b.status === "PENDING" || b.status === "CONFIRMED") && new Date(b.startTime) > new Date();
            return (
              <article key={b.id} className="card flex flex-col p-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <span className="grid h-14 w-14 shrink-0 flex-col place-items-center rounded-2xl bg-blush-100 text-center leading-none">
                      <span className="text-[10px] tracking-wider text-blush-600 uppercase">
                        {new Date(b.startTime).toLocaleString("en-GB", { month: "short", timeZone: "Asia/Colombo" })}
                      </span>
                      <span className="font-display text-2xl font-semibold">
                        {new Date(b.startTime).toLocaleString("en-GB", { day: "numeric", timeZone: "Asia/Colombo" })}
                      </span>
                    </span>
                    <div>
                      <h3 className="flex items-center gap-2 font-medium">
                        <Icon className="h-4 w-4 text-blush-600" /> {b.service.name}
                      </h3>
                      <p className="text-xs text-muted">Ref #{String(b.id).padStart(5, "0")}</p>
                    </div>
                  </div>
                  <StatusBadge status={b.status} />
                </div>
                <div className="mt-5 mb-5 grid gap-2 text-sm text-muted">
                  <p className="flex items-center gap-2">
                    <Clock className="h-4 w-4" /> {formatDate(b.startTime)} · {formatTime(b.startTime)} – {formatTime(b.endTime)}
                  </p>
                  <p className="flex items-center gap-2">
                    <User className="h-4 w-4" /> {b.stylist.name}, {b.stylist.title}
                  </p>
                  {b.notes && <p className="rounded-xl bg-blush-50 px-3 py-2 text-xs">“{b.notes}”</p>}
                </div>
                <div className="mt-auto flex items-center justify-between border-t border-blush-100 pt-4">
                  <span className="font-display text-2xl font-semibold">{formatPrice(b.price)}</span>
                  {editable && (
                    <div className="flex gap-2">
                      <button
                        className="btn-outline btn-sm"
                        onClick={() => {
                          setMoveTarget(b);
                          setNewDate("");
                          setNewTime("");
                        }}
                      >
                        <CalendarClock className="h-4 w-4" /> Reschedule
                      </button>
                      <button className="btn-ghost btn-sm text-red-600 hover:bg-red-50 hover:text-red-700" onClick={() => setCancelTarget(b)}>
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <Modal open={!!cancelTarget} onClose={() => setCancelTarget(null)} title="Cancel booking?">
        <p className="text-muted">
          Your <strong className="text-ink">{cancelTarget?.service.name}</strong> on{" "}
          {cancelTarget && formatDate(cancelTarget.startTime)} will be cancelled and the slot released.
        </p>
        <div className="mt-8 flex justify-end gap-2">
          <button className="btn-outline" onClick={() => setCancelTarget(null)}>
            Keep it
          </button>
          <button className="btn bg-red-600 text-white hover:bg-red-700" onClick={cancel} disabled={busy}>
            {busy && <Loader2 className="h-4 w-4 animate-spin" />} Yes, cancel
          </button>
        </div>
      </Modal>

      <Modal open={!!moveTarget} onClose={() => setMoveTarget(null)} title="Reschedule" wide>
        {moveTarget && (
          <>
            <p className="mb-6 text-sm text-muted">
              {moveTarget.service.name} with {moveTarget.stylist.name}. Pick a new date and time.
            </p>
            <SlotPicker
              serviceId={moveTarget.service.id}
              stylistId={moveTarget.stylist.id}
              excludeBookingId={moveTarget.id}
              date={newDate}
              time={newTime}
              onChange={(d, t) => {
                setNewDate(d);
                setNewTime(t);
              }}
            />
            <div className="mt-8 flex justify-end gap-2">
              <button className="btn-outline" onClick={() => setMoveTarget(null)}>
                Close
              </button>
              <button className="btn-dark" onClick={reschedule} disabled={!newDate || !newTime || busy}>
                {busy && <Loader2 className="h-4 w-4 animate-spin" />} Save new time
              </button>
            </div>
          </>
        )}
      </Modal>
    </>
  );
}
