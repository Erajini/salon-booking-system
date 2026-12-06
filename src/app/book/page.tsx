import type { Metadata} from "next";
import PageHeader from "@/components/PageHeader";
import{ getSessionUser} from "@/lib/auth";
import{ query, queryOne} from "@/lib/db";
import{SERVICE_COLUMNS, STYLIST_COLUMNS} from "@/lib/queries";
import type { Service, Stylist } from "@/lib/types";
import BookingWizard from "./BookingWizard";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {title: "Book Appointment" };

export default async function BookPage({searchParams }: {searchParams: Promise<{service?: string}> }) {
  const session = await getSessionUser();
  const [services, stylists, profile] = await Promise.all([
    query<Service>(`SELECT ${SERVICE_COLUMNS} FROM services WHERE is_active ORDER BY category, price`),
    query<Stylist>(`SELECT ${STYLIST_COLUMNS} FROM stylists WHERE is_active ORDER BY id`),
    queryOne<{  name:string; email:string; phone: string | null }>(
      "SELECT name, email, phone FROM users WHERE id = $1",
      [session!.id],
    ),
  ]);
  const preselect = Number((await searchParams).service) || undefined;

  return (
    <>
      <PageHeader eyebrow="Book online" title="Book Appointment" text="Four quick steps and you're booked." />
      <div className="container-x -mt-6 pb-24">
        <BookingWizard services={services} stylists={stylists} profile={profile!} preselectServiceId={preselect} />
      </div>
    </>
  );
}
