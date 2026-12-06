"use client";

import { Clock, Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SALON} from "@/lib/constants";
import { RingBadge } from "./Logo";

function Social({ label, path }: { label: string; path: string }) {
  return (
    <a
      href="#"
      aria-label={label}
      className="grid h-10 w-10 place-items-center rounded-full border border-ink/10 bg-white transition hover:-translate-y-0.5 hover:border-blush-400 hover:text-blush-600"
    >
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden>
        <path d={path} />
      </svg>
    </a>
  );
}

export default function Footer() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;

  return (
    <footer className="bg-blush-100">
      <div className="container-x grid gap-6 py-14 sm:grid-cols-3">
        {[
          { icon: Phone, title: "Contact", lines: [SALON.phone, SALON.email] },
          { icon: Clock, title: "Hours", lines: [SALON.hours, "Sunday · Closed"] },
          { icon: MapPin, title: "Location", lines: [SALON.address, "Sri Lanka"] },
        ].map(({ icon: Icon, title, lines }) => (
          <div key={title} className="flex items-start gap-4 rounded-3xl bg-white/70 p-6">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-blush-300 text-ink">
              <Icon className="h-5 w-5" />
            </span>
            <div>
              <p className="eyebrow mb-1">{title}</p>
              {lines.map((l) => (
                <p key={l} className="text-sm text-muted">
                  {l}
                </p>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="border-t border-blush-200">
        <div className="container-x grid items-center gap-10 py-12 md:grid-cols-[auto_1fr_auto]">
          <RingBadge size={140} />
          <nav className="grid grid-cols-2 gap-x-10 gap-y-2 text-sm sm:max-w-sm">
            {[
              ["/", "Home"],
              ["/about", "About Us"],
              ["/services", "Service Menu"],
              ["/book", "Book Online"],
              ["/contact", "Contact"],
              ["/my-bookings", "My Bookings"],
            ].map(([href, label]) => (
              <Link key={href} href={href} className="text-muted transition hover:text-ink">
                {label}
              </Link>
            ))}
          </nav>
          <div className="max-w-xs">
            <h3 className="font-display text-2xl font-semibold">Stay in the glow</h3>
            <p className="mt-1 text-sm text-muted">Don&apos;t miss promotions, follow us for the latest news.</p>
            <div className="mt-4 flex gap-2">
              <Social label="Facebook" path="M14 8h3V4h-3c-2.8 0-4 1.7-4 4.3V10H7v4h3v8h4v-8h3l1-4h-4V8.5c0-.3.2-.5.5-.5Z" />
              <a
                href="#"
                aria-label="Instagram"
                className="grid h-10 w-10 place-items-center rounded-full border border-ink/10 bg-white transition hover:-translate-y-0.5 hover:border-blush-400 hover:text-blush-600"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" />
                </svg>
              </a>
              <a
                href={`mailto:${SALON.email}`}
                aria-label="Email"
                className="grid h-10 w-10 place-items-center rounded-full border border-ink/10 bg-white transition hover:-translate-y-0.5 hover:border-blush-400 hover:text-blush-600"
              >
                <Mail className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </div>
      <p className="border-t border-blush-200 py-5 text-center text-xs text-muted">
        © {new Date().getFullYear()} {SALON.name}. All rights reserved.
      </p>
    </footer>
  );
}
