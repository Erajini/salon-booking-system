import {ArrowRight, Award, CalendarCheck, Clock, Gem,Heart, Leaf, MapPin, Phone,Sparkles,Star } from "lucide-react";
import Link from "next/link";
import {CATEGORY_BLURBS, CATEGORY_ICONS} from "@/components/Icons";
import Photo from "@/components/Photo";
import StylistCard from "@/components/StylistCard";
import {CATEGORIES, CATEGORY_LABELS, SALON} from "@/lib/constants";
import { query } from "@/lib/db";
import {SERVICE_COLUMNS, STYLIST_COLUMNS } from "@/lib/queries";
import { formatPrice } from "@/lib/time";
import type { Service, Stylist } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function HomePage() {    // Run both database queries in the same time with Promise. soall
  const [stylists, popular] = await Promise.all([    //instead one after the other.so page loads faster.
    query<Stylist>(`SELECT ${STYLIST_COLUMNS} FROM stylists WHERE is_active ORDER BY id LIMIT 4`),
    query<Service>(
      `SELECT DISTINCT ON (category) ${SERVICE_COLUMNS} FROM services WHERE is_active ORDER BY category, price DESC`,
    ),
  ]);

  return (
    <>
      {/* HERO */}
      <Photo
        name="hero"
        overlay="linear-gradient(180deg, rgba(28,25,23,.55), rgba(28,25,23,.75))"
        className="relative flex min-h-[92vh] items-center pt-24 pb-40"
      >
        <div className="container-x animate-fade-up text-center text-white">
          <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs tracking-[0.2em] uppercase backdrop-blur">
            <Sparkles className="h-3.5 w-3.5 text-blush-300" /> Colombo&apos;s boutique beauty studio
          </p>
          <h1 className="mx-auto max-w-4xl font-display text-5xl leading-[1.02] font-semibold sm:text-7xl">
            Always Make Room for a <em className="text-blush-300">Little Beauty</em> in Your Life
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-base text-white/75 sm:text-lg">
            Expert stylists, premium products and a calm space made for you. Pick a service, choose your stylist and
            book a time that suits you, all online.
          </p>
          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/book" className="btn-primary px-8 py-3.5">
              <CalendarCheck className="h-4 w-4" /> Book Appointment
            </Link>
            <Link href="/services" className="btn border border-white/30 px-8 py-3.5 text-white hover:bg-white/10">
              View Service Menu
            </Link>
          </div>
        </div>
      </Photo>

      {/* INFO STRIP */}
      <section className="container-x relative z-10 -mt-24">
        <div className="card grid divide-y divide-blush-200 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {[
            { icon: Phone, title: "Contact", text: SALON.phone, sub: SALON.email },
            { icon: Clock, title: "Opening Hours", text: SALON.hours, sub: "Sunday · Closed" },
            { icon: MapPin, title: "Location", text: SALON.address, sub: "Free parking available" },
          ].map(({ icon: Icon, title, text, sub }) => (
            <div key={title} className="flex items-center gap-4 p-6 sm:p-8">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-blush-100 text-blush-600">
                <Icon className="h-5 w-5" />
              </span>
              <div>
                <p className="eyebrow">{title}</p>
                <p className="mt-1 text-sm font-medium">{text}</p>
                <p className="text-xs text-muted">{sub}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SERVICE MENU */}
      <section className="container-x py-24">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">What we do</p>
          <h2 className="heading mt-3">Service Menu</h2>
          <p className="mt-4 text-muted">
            We specialise in five areas of beauty. Every treatment is done by a trained professional using products we
            trust.
          </p>
        </div>
        <div className="mt-14 grid grid-cols-2 gap-4 md:grid-cols-5">
          {CATEGORIES.map((c) => {
            const Icon = CATEGORY_ICONS[c];
            const from = popular.find((s) => s.category === c);
            return (
              <Link
                key={c}
                href={`/services#${c.toLowerCase()}`}
                className="card group flex flex-col items-center p-6 text-center transition hover:-translate-y-1 hover:border-blush-300 last:col-span-2 md:last:col-span-1"
              >
                <span className="mb-4 grid h-16 w-16 place-items-center rounded-full bg-blush-100 text-blush-600 transition group-hover:scale-110 group-hover:bg-blush-300 group-hover:text-ink">
                  <Icon className="h-7 w-7" strokeWidth={1.5} />
                </span>
                <h3 className="font-medium">{CATEGORY_LABELS[c]}</h3>
                <p className="mt-2 hidden text-xs text-muted sm:block">{CATEGORY_BLURBS[c]}</p>
                {from && <p className="mt-3 text-xs font-medium text-blush-600">up to {formatPrice(from.price)}</p>}
              </Link>
            );
          })}
        </div>
        <div className="mt-10 text-center">
          <Link href="/services" className="btn-dark">
            See full menu & prices <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* OUR STORY */}
      <section className="bg-blush-100">
        <div className="container-x grid items-center gap-12 py-24 md:grid-cols-2">
          <div className="relative">
            <Photo name="story" className="aspect-[4/5] w-full rounded-[2.5rem] shadow-2xl shadow-blush-400/30" />
            <div className="card absolute -right-4 -bottom-6 flex items-center gap-3 p-5 sm:-right-8">
              <span className="grid h-12 w-12 place-items-center rounded-full bg-blush-300">
                <Award className="h-5 w-5" />
              </span>
              <div>
                <p className="font-display text-3xl leading-none font-semibold">10+</p>
                <p className="text-xs text-muted">years of beauty</p>
              </div>
            </div>
          </div>
          <div>
            <p className="eyebrow">Our story</p>
            <h2 className="heading mt-3">A little studio with a big love for beauty</h2>
            <p className="mt-5 leading-relaxed text-muted">
              Lumière started as a two-chair studio with one simple idea: everyone deserves to feel cared for. Today
              our team of stylists, makeup artists and therapists still works the same way, listening first and then
              creating a look that is truly yours.
            </p>
            <ul className="mt-8 grid gap-4 sm:grid-cols-2">
              {[
                { icon: Leaf, t: "Clean, cruelty-free products" },
                { icon: Heart, t: "Personal consultation, every visit" },
                { icon: Gem, t: "Certified, experienced team" },
                { icon: Star, t: "Loved by our regular clients" },
              ].map(({ icon: Icon, t }) => (
                <li key={t} className="flex items-center gap-3 text-sm">
                  <Icon className="h-5 w-5 text-blush-600" /> {t}
                </li>
              ))}
            </ul>
            <Link href="/about" className="btn-outline mt-9">
              Learn more <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* TEAM */}
      {stylists.length > 0 && (
        <section className="container-x py-24">
          <div className="flex flex-col items-end justify-between gap-6 sm:flex-row">
            <div>
              <p className="eyebrow">Meet the team</p>
              <h2 className="heading mt-3">Hands you can trust</h2>
            </div>
            <Link href="/book" className="btn-primary">
              Book with a stylist
            </Link>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {stylists.map((s) => (
              <StylistCard key={s.id} stylist={s} />
            ))}
          </div>
        </section>
      )}

      {/* HOW IT WORKS */}
      <section className="container-x pb-24">
        <div className="card overflow-hidden">
          <div className="grid md:grid-cols-3">
            {[
              ["01", "Choose a service", "Browse the menu and pick what you need today."],
              ["02", "Pick stylist & time", "See live availability and choose a free slot."],
              ["03", "Relax, you're booked", "Track, reschedule or cancel from My Bookings."],
            ].map(([n, t, d]) => (
              <div key={n} className="border-blush-200 p-8 md:border-r md:last:border-r-0">
                <p className="font-display text-5xl font-semibold text-blush-300">{n}</p>
                <h3 className="mt-3 text-lg font-medium">{t}</h3>
                <p className="mt-1 text-sm text-muted">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIAL */}
      <section className="relative overflow-hidden bg-blush-200/70 py-24">
        <div className="pointer-events-none absolute -top-20 -left-20 h-72 w-72 rounded-full bg-blush-300/50 blur-3xl" />
        <div className="pointer-events-none absolute -right-10 -bottom-24 h-80 w-80 rounded-full bg-blush-400/30 blur-3xl" />
        <div className="container-x relative text-center">
          <p className="eyebrow">Kind words</p>
          <blockquote className="mx-auto mt-6 max-w-3xl font-display text-3xl leading-snug font-medium italic sm:text-5xl">
            &ldquo;The place with its constant excellence, soul, and style.&rdquo;
          </blockquote>
          <div className="mt-6 flex justify-center gap-1 text-blush-600">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} className="h-5 w-5 fill-current" />
            ))}
          </div>
          <p className="mt-2 text-sm text-muted">What our clients say</p>
        </div>
      </section>

      {/* CTA */}
      <section className="container-x py-24">
        <Photo
          name="products"
          overlay="linear-gradient(90deg, rgba(28,25,23,.85), rgba(28,25,23,.35))"
          className="overflow-hidden rounded-[2.5rem] px-8 py-16 sm:px-16"
        >
          <div className="max-w-lg text-white">
            <h2 className="font-display text-4xl font-semibold sm:text-5xl">Ready for your glow-up?</h2>
            <p className="mt-4 text-white/75">Booking takes less than a minute. Choose a time that works for you.</p>
            <Link href="/book" className="btn-primary mt-8">
              Book your appointment <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </Photo>
      </section>
    </>
  );
}
