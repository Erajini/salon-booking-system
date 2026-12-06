import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import MyBookings from "./MyBookings";

export const metadata: Metadata = { title: "My Bookings" };

export default function MyBookingsPage() {
  return (
    <>
      <PageHeader eyebrow="Your account" title="My Bookings" text="Track, reschedule or cancel your appointments." />
      <div className="container-x py-14">
        <MyBookings />
      </div>
    </>
  );
}
