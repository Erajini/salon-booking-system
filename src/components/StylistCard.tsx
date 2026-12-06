import type {Stylist } from "@/lib/types";

const TONES = ["from-blush-200 to-blush-400", "from-blush-100 to-blush-300", "from-blush-300 to-blush-500", "from-blush-200 to-blush-300"];

export function Avatar({ stylist, className = "h-16 w-16 text-xl" }: { stylist: Pick<Stylist, "id" | "name" | "imageUrl">; className?: string }) {
  if (stylist.imageUrl) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={stylist.imageUrl} alt={stylist.name} className={`${className} rounded-full object-cover`} />;
  }
  const initials = stylist.name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("");
  return (
    <span
      className={`${className} grid shrink-0 place-items-center rounded-full bg-gradient-to-br font-display font-semibold text-ink ${TONES[stylist.id % TONES.length]}`}
    >
      {initials}
    </span>
  );
}

export default function StylistCard({ stylist }: { stylist: Stylist }) {
  return (
    <article className="card group p-6 text-center transition hover:-translate-y-1">
      <div className="mx-auto mb-4 w-fit rounded-full p-1 ring-2 ring-blush-200 transition group-hover:ring-blush-400">
        <Avatar stylist={stylist} className="h-24 w-24 text-3xl" />
      </div>
      <h3 className="font-display text-2xl font-semibold">{stylist.name}</h3>
      <p className="eyebrow mt-1">{stylist.title}</p>
      <p className="mt-3 text-sm text-muted">{stylist.bio}</p>
    </article>
  );
}
