import { Mail } from "lucide-react";
import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import Photo from "@/components/Photo";
import { SALON } from "@/lib/constants";
import ContactForm from "./ContactForm";   // the form component (THIS in the same folder

export const metadata: Metadata = { title: "Contact Us" };    // Browser tab title

export default function ContactPage() {
  return (
    <>
      <PageHeader eyebrow="Say hello" title="Contact Us" text="Questions, group bookings or special requests? Send us a message." />

      <section className="container-x py-20">
        <div className="card grid overflow-hidden md:grid-cols-2">
          <Photo name="contact" className="hidden min-h-[520px] md:block" />
          <div className="p-6 sm:p-10">
            <h2 className="font-display text-4xl font-semibold">Send us a message</h2>
            <p className="mt-2 text-sm text-muted">We usually reply within one working day.</p>
            <ContactForm />
          </div>
        </div>
      </section>

      <section className="container-x pb-24">
        <div className="grid items-center gap-10 rounded-[2.5rem] bg-blush-100 p-8 sm:p-14 md:grid-cols-2">
          <div>
            <p className="eyebrow">Careers</p>
            <h2 className="heading mt-3">Join Our Team</h2>
            <p className="mt-4 text-muted">
              Are you a stylist, makeup artist or therapist who loves what you do? Send your CV and portfolio to:
            </p>
            <a href={`mailto:${SALON.email}`} className="btn-dark mt-6">
              <Mail className="h-4 w-4" /> {SALON.email}
            </a>
          </div>
          <Photo name="products" className="aspect-[4/3] rounded-[2rem]" />
        </div>
      </section>
    </>
  );
}
