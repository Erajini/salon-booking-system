import Link from "next/link";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="group flex items-center gap-2" aria-label="Salon Era home">
      <span className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-blush-300 to-blush-500 font-display text-lg font-bold text-white shadow-md shadow-blush-400/30 transition group-hover:rotate-12">
        E
      </span>
      <span className={`font-display text-2xl font-semibold tracking-wide ${light ? "text-white" : "text-ink"}`}>
        Salon Era
      </span>
    </Link>
  );
}


export function RingBadge({ size = 150 }: { size?: number }) {            // Circular badge - Andd text running around a ring 
  return (
    <div className="relative" style={{ width: size, height: size }}>
    <span className="absolute inset-0 grid place-items-center text-sm font-semibold tracking-[0.3em] text-ink">
      ERA
    </span>
    <svg viewBox="0 0 200 200" width={size} height={size} aria-hidden className="animate-[spin_30s_linear_infinite]">
      <defs>
        <path id="ring" d="M100,100 m-72,0 a72,72 0 1,1 144,0 a72,72 0 1,1 -144,0" />
        <linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f7c9b8" />
          <stop offset="1" stopColor="#ec8d6c" />
        </linearGradient>
      </defs>
      <circle cx="100" cy="100" r="52" fill="none" stroke="url(#ringGrad)" strokeWidth="14" />
      <text fontSize="15" letterSpacing="3.5" fill="#1c1917" fontWeight="500">
        <textPath href="#ring">WE DON&apos;T KEEP OUR BEAUTY SECRETS · </textPath>
      </text>
    </svg>
    </div>
  );
}
