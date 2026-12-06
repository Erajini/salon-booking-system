"use client";

import { CalendarCheck, LayoutDashboard, LogOut, Menu, User, X } from "lucide-react";
import Link from "next/link";
import {usePathname, useRouter } from "next/navigation";
import {useEffect, useState } from "react";
import type { SessionUser } from "@/lib/jwt";
import {Logo} from "./Logo";

const LINKS = [
  {href: "/", label: "Home" },
  {href: "/services", label: "Service Menu" },
  {href: "/book", label: "Book Online" },
  {href: "/about", label: "Our Story" },
  {href: "/contact", label: "Contact" },
];

export default function Navbar({ user }: { user: SessionUser | null }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
    setMenu(false);
  }, [pathname]);

  if (pathname.startsWith("/admin")) return null;

  const transparent = pathname === "/" && !scrolled && !open;

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        transparent ? "bg-transparent" : "border-b border-blush-200/60 bg-white/80 shadow-sm backdrop-blur-xl"
      }`}
    >
      <nav className="container-x flex h-18 items-center justify-between py-4">
        <Logo light={transparent} />

        <ul className="hidden items-center gap-1 lg:flex">
          {LINKS.map((l) => {
            const active = l.href === "/" ? pathname === "/" : pathname.startsWith(l.href);
            return (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className={`relative rounded-full px-4 py-2 text-sm transition ${
                    transparent ? "text-white/85 hover:text-white" : "text-muted hover:text-ink"
                  } ${active ? (transparent ? "text-white" : "bg-blush-100 font-medium text-ink") : ""}`}
                >
                  {l.label}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="hidden items-center gap-2 lg:flex">
          {user ? (
            <div className="relative">
              <button
                onClick={() => setMenu((m) => !m)}
                className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition ${
                  transparent ? "border-white/30 text-white" : "border-blush-200 bg-white hover:border-blush-300"
                }`}
              >
                <span className="grid h-7 w-7 place-items-center rounded-full bg-blush-300 text-xs font-semibold text-ink">
                  {user.name.charAt(0).toUpperCase()}
                </span>
                {user.name.split(" ")[0]}
              </button>
              {menu && (
                <div className="animate-fade-up absolute right-0 mt-2 w-52 overflow-hidden rounded-2xl border border-blush-200 bg-white p-1.5 shadow-xl">
                  {user.role === "ADMIN" && (
                    <Link href="/admin" className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm hover:bg-blush-100">
                      <LayoutDashboard className="h-4 w-4" /> Admin dashboard
                    </Link>
                  )}
                  <Link href="/my-bookings" className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm hover:bg-blush-100">
                    <CalendarCheck className="h-4 w-4" /> My bookings
                  </Link>
                  <button
                    onClick={logout}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50"
                  >
                    <LogOut className="h-4 w-4" /> Log out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link href="/login" className={transparent ? "btn btn-sm text-white hover:bg-white/10" : "btn-ghost btn-sm"}>
              <User className="h-4 w-4" /> Log in
            </Link>
          )}
          <Link href="/book" className="btn-primary btn-sm">
            Book Now
          </Link>
        </div>

        <button
          className={`rounded-full p-2 lg:hidden ${transparent ? "text-white" : "text-ink"}`}
          onClick={() => setOpen((o) => !o)}
          aria-label="Toggle menu"
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </nav>

      {open && (
        <div className="animate-fade-up border-t border-blush-200 bg-white px-5 pb-6 lg:hidden">
          <ul className="flex flex-col py-3">
            {LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="block rounded-xl px-3 py-3 text-base hover:bg-blush-100">
                  {l.label}
                </Link>
              </li>
            ))}
            {user && (
              <li>
                <Link href="/my-bookings" className="block rounded-xl px-3 py-3 text-base hover:bg-blush-100">
                  My Bookings
                </Link>
              </li>
            )}
            {user?.role === "ADMIN" && (
              <li>
                <Link href="/admin" className="block rounded-xl px-3 py-3 text-base hover:bg-blush-100">
                  Admin Dashboard
                </Link>
              </li>
            )}
          </ul>
          <div className="flex gap-2">
            {user ? (
              <button onClick={logout} className="btn-outline flex-1">
                Log out
              </button>
            ) : (
              <Link href="/login" className="btn-outline flex-1">
                Log in
              </Link>
            )}
            <Link href="/book" className="btn-primary flex-1">
              Book Now
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
