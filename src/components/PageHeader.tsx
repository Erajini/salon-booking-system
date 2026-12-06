import Photo from "./Photo";

export default function PageHeader({ eyebrow, title, text }: { eyebrow: string; title: string; text?: string }) {
  return (
    <Photo
      name="booking"
      overlay="linear-gradient(90deg, rgba(253,238,232,.97) 35%, rgba(253,238,232,.55))"
      className="pt-32 pb-16 sm:pt-40 sm:pb-20"
    >
      <div className="container-x animate-fade-up">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="mt-3 font-display text-5xl font-semibold sm:text-6xl">{title}</h1>
        {text && <p className="mt-4 max-w-xl text-muted">{text}</p>}
      </div>
    </Photo>
  );
}
