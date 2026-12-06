import {Gem, Heart, Leaf, ShieldCheck, Sparkles, Users } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import Photo from "@/components/Photo";
import StylistCard from "@/components/StylistCard";
import {query } from "@/lib/db";
import {STYLIST_COLUMNS} from "@/lib/queries";
import type {Stylist } from "@/lib/types";

// Load fresh datas on every requests

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Our Story" };    // Browser tab title

const PHILOSOPHY = [                                            // Philosophy cards data (icon, title, text)
  { icon: Users, title: "Expert Team", text: "Every stylist is trained and certified, and keeps learning every year." },
  { icon: Leaf, title: "Clean Products", text: "Gentle, cruelty-free brands that are kind to your skin and hair." },
  {icon: ShieldCheck, title: "Hygiene First", text: "Sterilised tools and fresh linen for every single client." },
  {icon: Heart, title: "Personal Care", text: "We listen first. Your look is planned around you." },
  {icon: Sparkles, title: "Modern Techniques", text: "The latest cuts, colour methods and skin treatments." },
  {icon: Gem, title: "Honest Pricing", text: "Clear prices on our menu, with no hidden charges." },
];

export default async function AboutPage() {                       // Get all active stylists from the database
  const stylists = await query<Stylist>(`SELECT ${STYLIST_COLUMNS} FROM stylists WHERE is_active ORDER BY id`);

  return (
    <>
      <PageHeader
        eyebrow="About us"
        title="Our Story"
        text="A calm, friendly space where beauty is about feeling like yourself, only brighter."
      />

      <section className="container-x py-24">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">What we believe</p>
          <h2 className="heading mt-3">Our Philosophy</h2>
        </div>
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {PHILOSOPHY.map(({ icon: Icon, title, text }) => (
            <div key={title} className="card p-7 transition hover:-translate-y-1">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-blush-100 text-blush-600">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-5 text-lg font-medium">{title}</h3>
              <p className="mt-2 text-sm text-muted">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-blush-100">
        <div className="container-x grid items-center gap-12 py-24 md:grid-cols-2">
          <Photo name="story" className="aspect-square rounded-[2.5rem] shadow-2xl shadow-blush-400/30" />
          <div>
            <p className="eyebrow">Since 2015</p>
            <h2 className="heading mt-3">From two chairs to a full studio</h2>
            <p className="mt-5 leading-relaxed text-muted">
              Our founder opened Lumière with two chairs, one mirror and a promise to treat every guest like family.
              Word spread, the team grew, and today we offer hair, makeup, nails, skin care and facials under one roof.
            </p>
            <p className="mt-4 leading-relaxed text-muted">
              What has not changed is how we work. We take time to understand what you want, explain what we
              recommend, and make sure you leave feeling wonderful.
            </p>
            <p className="mt-6 font-display text-2xl italic">— Maria, Founder & Senior Stylist</p>
          </div>
        </div>
      </section>

      <section className="container-x py-24">
        <div className="text-center">
          <p className="eyebrow">The people behind the magic</p>
          <h2 className="heading mt-3">Our Team</h2>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {stylists.map((s) => (
            <StylistCard key={s.id} stylist={s} />
          ))}
        </div>
        <div className="mt-12 text-center">
          <Link href="/book" className="btn-dark">
            Book an Appointment
          </Link>
        </div>
      </section>
    </>
  );
}
