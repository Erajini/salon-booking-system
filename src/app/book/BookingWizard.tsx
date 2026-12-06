"use client";

import { ArrowLeft, ArrowRight, CalendarCheck, Check, Clock, Loader2, Scissors, User } from "lucide-react";
import Link from "next/link";
import {useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {CATEGORY_ICONS } from "@/components/Icons";
import SlotPicker from "@/components/SlotPicker";                  // date &time slot picker
import {Avatar } from "@/components/StylistCard";
import { useToast } from "@/components/Toast";
import {api, RequestError } from "@/lib/client";                    // helper for calling the API
import { CATEGORIES, CATEGORY_LABELS, type Category } from "@/lib/constants";
import {formatDate, formatPrice, labelForSlot } from "@/lib/time";
import type {Booking, Service, Stylist } from "@/lib/types";

// Names of the 4 steps (step 0 - 3)
const STEPS = ["Service", "Stylist", "Date & Time", "Your Details"];

type Profile = {name: string; email: string; phone: string | null };   // Loggedin user's details

export default function BookingWizard({
  services,
  stylists,
  profile,
  preselectServiceId,
}: {
  services: Service[];
  stylists: Stylist[];
  profile: Profile;
  preselectServiceId?: number;                                     // service chosE from the services page
}) {
  const router = useRouter();
  const toast = useToast();
  const preselected = services.find((s) => s.id === preselectServiceId);

  const [step, setStep] = useState(preselected ? 1 : 0);
  const [category, setCategory] = useState<Category>(preselected?.category ?? "HAIR");
  const  [serviceId, setServiceId] = useState<number | null>(preselected?.id ?? null);
  const  [stylistId, setStylistId] = useState<number | null>(null);
  const  [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const  [notes, setNotes] = useState("");
  const  [submitting, setSubmitting] = useState(false);
  const [booked, setBooked] = useState<Booking | null>(null);

  const topRef = useRef<HTMLDivElement>(null);
  const firstRender = useRef(true);

  // bring the wizard back into view whenever the step changes
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const top = topRef.current?.getBoundingClientRect().top ?? 0;
    if (top < 80) window.scrollBy({ top: top - 96, behavior: "smooth" });
  }, [step, booked]);

  const service = services.find((s) => s.id === serviceId);                  // Full details of chosen service and stylist
  const stylist = stylists.find((s) => s.id === stylistId);
  const list = useMemo(() => services.filter((s) => s.category === category), [services, category]);

  const canContinue = [!!service, !!stylist, !!date && !!time, true][step];

  async function confirm() {                                               // Sends the booking to the server
    setSubmitting(true);
    try {
      const res = await api<{ booking: Booking }>("/api/bookings", {
        method: "POST",
        body: { serviceId, stylistId, date, time, notes: notes || undefined },
      });                                                                         // Success: save the booking so the success screen shows
      setBooked(res.booking);
      router.refresh();
    } catch (err) {                                                              
      toast("error", (err as Error).message);                                  // Show the error as a popup message
      // someone took the slot meanwhile -> send the user back to pick another time
      if (err instanceof RequestError && err.status === 409) {
        setTime("");
        setStep(2);
      }
    } finally {
      setSubmitting(false);
    }
  }

  // Success screen (shown after the booking is saved) 
  if (booked) {
    return (
      <div ref={topRef} className="card animate-fade-up mx-auto max-w-2xl p-8 text-center sm:p-14">
        <div className="mx-auto grid h-24 w-24 place-items-center rounded-full bg-blush-200">
          <Check className="h-12 w-12 text-ink" strokeWidth={1.5} />
        </div>
        <h2 className="mt-6 font-display text-4xl font-semibold">Your appointment has been booked</h2>
        <p className="mt-2 text-muted">We&apos;ll confirm it shortly. We can&apos;t wait to see you!</p>
        <dl className="mx-auto mt-8 grid max-w-md gap-3 rounded-2xl bg-blush-50 p-6 text-left text-sm">
          <Row label="Reference" value={`#${String(booked.id).padStart(5, "0")}`} />
          <Row label="Service" value={booked.service.name} />
          <Row label="Stylist" value={booked.stylist.name} />
          <Row label="When" value={`${formatDate(booked.startTime)}, ${labelForSlot(time)}`} />
          <Row label="Price" value={formatPrice(booked.price)} />
          <Row label="Status" value="Pending confirmation" />
        </dl>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/my-bookings" className="btn-dark">
            View my bookings
          </Link>
          <Link href="/" className="btn-outline">
            Finish
          </Link>
        </div>
      </div>
    );
  }
// Wizard screen 
  return (
    <div ref={topRef} className="card grid overflow-hidden lg:grid-cols-[280px_1fr]">
      {/* Steps + summary */}
      <aside className="bg-blush-100/80 p-5 sm:p-8">
        <ol className="flex gap-2 overflow-x-auto lg:flex-col">
          {STEPS.map((label, i) => {
            const done = i < step;
            const active = i === step;
            return (
              <li key={label} className="shrink-0">
                <button
                  type="button"
                  disabled={i > step}
                  onClick={() => setStep(i)}
                  className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm transition ${
                    active ? "bg-ink text-white shadow-lg" : done ? "bg-white hover:bg-blush-50" : "text-muted"
                  }`}
                >
                  <span
                    className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-semibold ${
                      active ? "bg-white text-ink" : done ? "bg-blush-300" : "border border-muted/30"
                    }`}
                  >
                    {done ? <Check className="h-4 w-4" /> : i + 1}
                  </span>
                  {label}
                </button>
              </li>
            );
          })}
        </ol>

        <div className="mt-8 hidden space-y-4 border-t border-blush-300/50 pt-6 text-sm lg:block">
          <p className="eyebrow">Summary</p>
          <SummaryItem icon={Scissors} label="Service" value={service?.name} />
          <SummaryItem icon={User} label="Stylist" value={stylist?.name} />
          <SummaryItem
            icon={CalendarCheck}
            label="Date & time"
            value={date ? `${formatDate(`${date}T12:00:00+05:30`)}${time ? ` · ${labelForSlot(time)}` : ""}` : undefined}
          />
          {service && (
            <div className="flex items-center justify-between rounded-2xl bg-white p-4">
              <span className="text-muted">Total</span>
              <span className="font-display text-2xl font-semibold">{formatPrice(service.price)}</span>
            </div>
          )}
        </div>
      </aside>

      {/* Step content */}
      <div className="flex min-h-[520px] flex-col p-5 sm:p-10">
        <div key={step} className="animate-fade-up flex-1">
          {step === 0 && (
            <>
              <StepTitle title="Choose a service" text="Pick a category, then the treatment you'd like." />
              <div className="mb-6 flex gap-2 overflow-x-auto pb-1">
                {CATEGORIES.map((c) => {
                  const Icon = CATEGORY_ICONS[c];
                  return (
                    <button
                      type="button"
                      key={c}
                      onClick={() => setCategory(c)}
                      className={`flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm transition ${
                        category === c ? "border-ink bg-ink text-white" : "border-blush-200 hover:border-blush-400"
                      }`}
                    >
                      <Icon className="h-4 w-4" /> {CATEGORY_LABELS[c]}
                    </button>
                  );
                })}
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {list.map((s) => (
                  <button
                    type="button"
                    key={s.id}
                    onClick={() => setServiceId(s.id)}
                    className={`rounded-2xl border p-5 text-left transition ${
                      serviceId === s.id
                        ? "border-ink bg-blush-50 ring-1 ring-ink"
                        : "border-blush-200 hover:border-blush-400 hover:bg-blush-50/50"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-medium">{s.name}</h3>
                      <span className="shrink-0 font-display text-lg font-semibold">{formatPrice(s.price)}</span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-sm text-muted">{s.description}</p>
                    <p className="mt-3 flex items-center gap-1 text-xs text-muted">
                      <Clock className="h-3.5 w-3.5" /> {s.durationMin} min
                    </p>
                  </button>
                ))}
                {list.length === 0 && <p className="text-sm text-muted">No services in this category yet.</p>}
              </div>
            </>
          )}

          {step === 1 && (
            <>
              <StepTitle title="Choose your stylist" text={`Who would you like for your ${service?.name}?`} />
              <div className="grid gap-3 sm:grid-cols-2">
                {stylists.map((s) => (
                  <button
                    type="button"
                    key={s.id}
                    onClick={() => {
                      setStylistId(s.id);
                      setTime("");
                    }}
                    className={`flex items-center gap-4 rounded-2xl border p-4 text-left transition ${
                      stylistId === s.id ? "border-ink bg-blush-50 ring-1 ring-ink" : "border-blush-200 hover:border-blush-400"
                    }`}
                  >
                    <Avatar stylist={s} />
                    <div>
                      <h3 className="font-medium">{s.name}</h3>
                      <p className="text-xs text-blush-600">{s.title}</p>
                      <p className="mt-1 line-clamp-2 text-xs text-muted">{s.bio}</p>
                    </div>
                  </button>
                ))}
              </div>
            </>
          )}

          {step === 2 && service && stylist && (
            <>
              <StepTitle title="Pick a date & time" text={`${service.durationMin} min with ${stylist.name}`} />
              <SlotPicker
                serviceId={service.id}
                stylistId={stylist.id}
                date={date}
                time={time}
                onChange={(d, t) => {
                  setDate(d);
                  setTime(t);
                }}
              />
            </>
          )}

          {step === 3 && service && stylist && (
            <>
              <StepTitle title="Your details" text="Check your details and confirm the booking." />
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <span className="label">Name</span>
                  <p className="input bg-blush-50">{profile.name}</p>
                </div>
                <div>
                  <span className="label">Phone</span>
                  <p className="input bg-blush-50">{profile.phone || "—"}</p>
                </div>
                <div className="sm:col-span-2">
                  <span className="label">Email address</span>
                  <p className="input bg-blush-50">{profile.email}</p>
                </div>
                <div className="sm:col-span-2">
                  <label className="label" htmlFor="notes">
                    Notes for your stylist (optional)
                  </label>
                  <textarea
                    id="notes"
                    rows={3}
                    maxLength={300}
                    className="input resize-none"
                    placeholder="e.g. allergies, reference style, anything we should know"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </div>
              </div>
              <div className="mt-6 grid gap-2 rounded-2xl bg-blush-50 p-5 text-sm lg:hidden">
                <Row label="Service" value={service.name} />
                <Row label="Stylist" value={stylist.name} />
                <Row label="When" value={`${formatDate(`${date}T12:00:00+05:30`)}, ${labelForSlot(time)}`} />
                <Row label="Total" value={formatPrice(service.price)} />
              </div>
            </>
          )}
        </div>

        <div className="mt-10 flex items-center justify-between border-t border-blush-200 pt-6">
          <button type="button" onClick={() => setStep((s) => s - 1)} disabled={step === 0} className="btn-outline">
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
          {step < 3 ? (
            <button type="button" onClick={() => setStep((s) => s + 1)} disabled={!canContinue} className="btn-dark">
              Continue <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button type="button" onClick={confirm} disabled={submitting} className="btn-primary">
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />} Confirm Booking
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function StepTitle({ title, text }: { title: string; text: string }) {
  return (
    <div className="mb-6">
      <h2 className="font-display text-3xl font-semibold sm:text-4xl">{title}</h2>
      <p className="mt-1 text-sm text-muted">{text}</p>
    </div>
  );
}

function SummaryItem({ icon: Icon, label, value }: { icon: typeof User; label: string; value?: string }) {
  return (
    <div className="flex gap-3">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-blush-600" />
      <div>
        <p className="text-xs text-muted">{label}</p>
        <p className={value ? "font-medium" : "text-muted/60"}>{value ?? "Not selected"}</p>
      </div>
    </div>
  );
}

// used in the booking details
function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-muted">{label}</dt>
      <dd className="text-right font-medium">{value}</dd>
    </div>
  );
}
