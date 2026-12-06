import type { CSSProperties, ReactNode } from "react";



const FALLBACKS: Record<string, string> = {
  hero: "radial-gradient(circle at 75% 30%, #f7c9b8 0, transparent 45%), radial-gradient(circle at 20% 80%, #b4553a 0, transparent 50%), linear-gradient(135deg, #3b2a25, #1c1917)",
  story: "radial-gradient(circle at 30% 30%, #fbdfd5, transparent 60%), linear-gradient(160deg, #f7c9b8, #ec8d6c)",
  products: "radial-gradient(circle at 70% 20%, #fff8f5, transparent 50%), linear-gradient(200deg, #fbdfd5, #f2ab92)",
  contact: "radial-gradient(circle at 40% 60%, #fff8f5, transparent 55%), linear-gradient(140deg, #fdeee8, #f7c9b8)",
  booking: "radial-gradient(circle at 80% 50%, #ec8d6c55, transparent 50%), linear-gradient(120deg, #fdeee8, #fbdfd5)",
  auth: "radial-gradient(circle at 30% 20%, #f7c9b8, transparent 50%), radial-gradient(circle at 80% 90%, #d9704d, transparent 45%), linear-gradient(160deg, #3b2a25, #1c1917)",
};

export default function Photo({
  name,
  className = "",
  overlay,
  children,
  style,
}: {
  name: keyof typeof FALLBACKS;
  className?: string;
  overlay?: string;
  children?: ReactNode;
  style?: CSSProperties;
}) {
  const layers = [overlay, `url(/images/${name}.jpg)`, FALLBACKS[name]].filter(Boolean).join(", ");
  return (
    <div className={`photo ${className}`} style={{ backgroundImage: layers, ...style }}>
      {children}
    </div>
  );
}
