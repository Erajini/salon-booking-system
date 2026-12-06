import Link from "next/link";

export default function NotFound() {
  return (
    <section className="container-x grid min-h-[80vh] place-items-center pt-24 text-center">
      <div>
        <p className="font-display text-8xl font-semibold text-blush-300">404</p>
        <h1 className="mt-2 font-display text-4xl font-semibold">This page took a spa day</h1>
        <p className="mt-2 text-muted">We couldn&apos;t find what you were looking for.</p>
        <Link href="/" className="btn-dark mt-8">
          Back to home
        </Link>
      </div>
    </section>
  );
}
