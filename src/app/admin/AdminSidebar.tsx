"use client";

import { CalendarDays, ExternalLink, LayoutDashboard, LogOut, Menu, MessageSquare, Scissors, Users, X } from "lucide-react";
import Link from "next/link";
import {usePathname, useRouter } from "next/navigation";
import {useEffect, useState } from "react";
import { Logo } from "@/components/Logo";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  {href: "/admin/bookings", label: "Bookings", icon: CalendarDays },
  {href: "/admin/services", label: "Services", icon: Scissors },
  {href: "/admin/stylists", label: "Stylists", icon: Users },
  { href: "/admin/messages", label: "Messages", icon: MessageSquare },
];

export default function AdminSidebar({ name }: { name: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  const nav = (
    <nav className="flex flex-1 flex-col gap-1">
      {NAV.map(({ href, label, icon: Icon }) => {
        const active = href === "/admin" ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className={`flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm transition ${
              active ? "bg-ink text-white shadow" : "text-muted hover:bg-white hover:text-ink"
            }`}
          >
            <Icon className="h-4 w-4" /> {label}
          </Link>
        );
      })}
      <div className="mt-auto space-y-1 border-t border-blush-200 pt-4">
        <Link href="/" className="flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm text-muted hover:bg-white hover:text-ink">
          <ExternalLink className="h-4 w-4" /> View website
        </Link>
        <button onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm text-red-600 hover:bg-red-50">
          <LogOut className="h-4 w-4" /> Log out
        </button>
      </div>
    </nav>
  );

  return (
    <>
      {/* mobile top bar */}
      <div className="sticky top-0 z-40 flex items-center justify-between border-b border-blush-200 bg-white/90 px-5 py-3 backdrop-blur lg:hidden">
        <Logo />
        <button onClick={() => setOpen(!open)} className="btn-ghost p-2" aria-label="Menu">
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
      {open && <div className="flex min-h-[60vh] flex-col bg-blush-50 p-4 lg:hidden">{nav}</div>}

      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col gap-8 border-r border-blush-200 bg-blush-50 p-6 lg:flex">
        <Logo />
        <div className="rounded-2xl bg-white p-4">
          <p className="text-xs text-muted">Signed in as</p>
          <p className="font-medium">{name}</p>
          <p className="eyebrow mt-1 text-[10px]">Administrator</p>
        </div>
        {nav}
      </aside>
    </>
  );
}
