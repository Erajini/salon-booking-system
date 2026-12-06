import type { ReactNode } from "react";
import { RingBadge } from "./Logo";
import Photo from "./Photo";

export default function AuthShell({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <section className="grid min-h-screen pt-[68px] lg:grid-cols-2">
      <Photo
        name="auth"
        overlay="linear-gradient(180deg, rgba(28,25,23,.35), rgba(28,25,23,.8))"
        className="relative hidden items-end p-14 lg:flex"
      >
        <div className="text-white">
          <div className="mb-8 rounded-full bg-white/90 p-2 w-fit"><RingBadge size={120} /></div>
          <p className="max-w-md font-display text-4xl leading-tight font-semibold">
            &ldquo;Beauty begins the moment you decide to be yourself.&rdquo;
          </p>
          <p className="mt-3 text-sm text-white/70">— Coco Chanel</p>
        </div>
      </Photo>
      <div className="flex items-center justify-center bg-blush-50 px-5 py-14">
        <div className="animate-fade-up w-full max-w-md">
          <h1 className="font-display text-5xl font-semibold">{title}</h1>
          <p className="mt-2 text-muted">{text}</p>
          {children}
        </div>
      </div>
    </section>
  );
}
