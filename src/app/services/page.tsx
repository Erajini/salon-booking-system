import {Clock } from "lucide-react";
import type { Metadata} from "next";
import Link from "next/link";
import { CATEGORY_BLURBS, CATEGORY_ICONS } from "@/components/Icons";
import PageHeader from "@/components/PageHeader";
import {CATEGORIES,CATEGORY_LABELS} from "@/lib/constants";
import { query } from "@/lib/db";
import { SERVICE_COLUMNS } from "@/lib/queries";
import {formatPrice} from "@/lib/time";
import type { Service } from "@/lib/types";

// Loads fresh data on the every request
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Service Menu" };

export default async function ServicesPage() {
  const services = await query<Service>(    // Get allactive services sorted by category and then by price
    `SELECT ${SERVICE_COLUMNS} FROM services WHERE is_active ORDER BY category, price`,
  );

  return (
    <>
      <PageHeader
        eyebrow="Prices & treatments"
        title="Service Menu"
        text="We are here to help you look and feel your best. Choose a treatment below and book it in a few taps."
      />

      {/* category chips (sticky) */}
      <div className="sticky top-[68px] z-30 border-y border-blush-200 bg-white/85 backdrop-blur-xl">
        <div className="container-x flex gap-2 overflow-x-auto py-3">
          {CATEGORIES.map((c) => {
            const Icon = CATEGORY_ICONS[c];
            return (                        // Clicking a chip jumps to that category's section
              <a
                key={c}
                href={`#${c.toLowerCase()}`}
                className="flex shrink-0 items-center gap-2 rounded-full border border-blush-200 px-4 py-2 text-sm transition hover:border-blush-400 hover:bg-blush-100"
              >
                <Icon className="h-4 w-4 text-blush-600" /> {CATEGORY_LABELS[c]}
              </a>
            );
          })}
        </div>
      </div>

      <div className="container-x space-y-6 py-14">
        {CATEGORIES.map((c, idx) => {
          const items = services.filter((s) => s.category === c);
          const Icon = CATEGORY_ICONS[c];
          return (                          // Sections switch between filled and outlined style
            <section
              key={c}
              id={c.toLowerCase()}
              className={`scroll-mt-36 rounded-[2rem] p-6 sm:p-10 ${idx % 2 === 0 ? "bg-blush-100/70" : "border border-blush-200"}`}
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-white text-blush-600 shadow-sm">
                  <Icon className="h-7 w-7" strokeWidth={1.5} />
                </span>
                <div>
                  <h2 className="font-display text-4xl font-semibold">{CATEGORY_LABELS[c]}</h2>
                  <p className="text-sm text-muted">{CATEGORY_BLURBS[c]}</p>
                </div>
              </div>

              {items.length === 0 ? (
                <p className="mt-8 text-sm text-muted">New treatments coming soon.</p>
              ) : (
                <ul className="mt-8 grid gap-x-12 gap-y-2 md:grid-cols-2">
                  {items.map((s) => (
                    <li key={s.id} className="group rounded-2xl p-4 transition hover:bg-white">
                      <div className="flex items-baseline gap-3">
                        <h3 className="font-medium">{s.name}</h3>
                        <span className="flex-1 border-b border-dashed border-blush-300" />
                        <span className="font-display text-xl font-semibold">{formatPrice(s.price)}</span>
                      </div>
                      <p className="mt-1 text-sm text-muted">{s.description}</p>
                      <div className="mt-2 flex items-center justify-between">
                        <span className="flex items-center gap-1 text-xs text-muted">
                          <Clock className="h-3.5 w-3.5" /> {s.durationMin} min
                        </span>
                        <Link
                          href={`/book?service=${s.id}`}
                          className="text-xs font-medium text-blush-600 opacity-100 transition hover:underline sm:opacity-0 sm:group-hover:opacity-100"
                        >
                          Book this →
                        </Link>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
              <div className="mt-8 text-center">
                <Link href="/book" className="btn-primary">
                  Book an appointment
                </Link>
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}
