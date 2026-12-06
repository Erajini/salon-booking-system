"use client";                    // Admin dashboard. this shows salon stats, pending bookings and today's schedule

import {CalendarCheck, Clock, Hourglass, MessageSquare, Users, Wallet } from "lucide-react";
import Link from "next/link";
import{useCallback, useEffect, useState } from "react";
import { api } from "@/lib/client";
import {formatDate, formatPrice, todayInSL } from "@/lib/time";
import type { Booking } from "@/lib/types";
import BookingsTable from "./BookingsTable";                  // table of bookings with action buttons

type Stats = {
  todayBookings: number;
  pendingBookings: number;
  upcomingBookings: number;
  monthRevenue: number;
  customers: number;
  unreadMessages: number;
};

export default function AdminDashboard() {
  const [ stats, setStats] = useState<Stats | null>(null);   
  const [pending, setPending] = useState<Booking[] | null>(null);          // bookings waiting for confirmation
  const [ today, setToday] = useState<Booking[] | null>(null);            // today's bookings

  const load = useCallback(() => {
    api<{ stats: Stats }>("/api/admin/stats").then((r) => setStats(r.stats));
    api<{ bookings: Booking[] }>("/api/bookings?status=PENDING&scope=upcoming").then((r) => setPending(r.bookings));
    api<{ bookings: Booking[] }>(`/api/bookings?date=${todayInSL()}`).then((r) => setToday(r.bookings));
  }, []);

  useEffect(load, [load]);

  const cards = [
    {label:  "Today's appointments", value: stats?.todayBookings, icon: CalendarCheck},
    {label: "Awaiting confirmation", value: stats?.pendingBookings, icon: Hourglass },
    { label: "Upcoming", value: stats?.upcomingBookings, icon: Clock},
    {label:"Revenue this month", value: stats ? formatPrice(stats.monthRevenue) : undefined, icon: Wallet },
    {label:  "Customers", value: stats?.customers, icon: Users },
    {label: "Unread messages", value: stats?.unreadMessages, icon: MessageSquare, href: "/admin/messages" },
  ];

  return (
    <div className="space-y-10">
      <div>
        <p className="eyebrow">{formatDate(new Date())}</p>
        <h1 className="mt-2 font-display text-5xl font-semibold">Dashboard</h1>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map(({ label, value, icon: Icon, href }) => {
          const body = (
            <div className="card flex items-center gap-4 p-6 transition hover:-translate-y-0.5">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-blush-100 text-blush-600">
                <Icon className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm text-muted">{label}</p>
                {value === undefined ? (
                  <div className="mt-1 h-8 w-16 animate-pulse rounded bg-blush-100" />
                ) : (
                  <p className="font-display text-3xl font-semibold">{value}</p>
                )}
              </div>
            </div>
          );
          return href ? (
            <Link key={label} href={href}>
              {body}
            </Link>
          ) : (
            <div key={label}>{body}</div>
          );
        })}
      </div>

      <section>
        <div className="mb-4 flex items-end justify-between">
          <h2 className="font-display text-3xl font-semibold">Needs confirmation</h2>
          <Link href="/admin/bookings" className="text-sm text-blush-600 hover:underline">
            All bookings →
          </Link>
        </div>
        {pending ? <BookingsTable bookings={pending} onChanged={load} /> : <div className="h-40 animate-pulse rounded-3xl bg-blush-50" />}
      </section>

      <section>
        <h2 className="mb-4 font-display text-3xl font-semibold">Today&apos;s schedule</h2>
        {today ? <BookingsTable bookings={today} onChanged={load} /> : <div className="h-40 animate-pulse rounded-3xl bg-blush-50" />}
      </section>
    </div>
  );
}
