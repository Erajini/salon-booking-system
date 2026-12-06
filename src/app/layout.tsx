import "@fontsource/jost/300.css";
import "@fontsource/jost/400.css";
import "@fontsource/jost/500.css";
import "@fontsource/jost/600.css";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/600.css";
import "@fontsource/cormorant-garamond/600-italic.css";
import "./globals.css";

import type { Metadata, Viewport } from "next";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { ToastProvider } from "@/components/Toast";
import { getSessionUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: { default: "Salon Era · Book your beauty appointment", template: "%s · Salon Era" },
  description: "Hair, makeup, nails, skin care and facials in Colombo. Book your appointment online in under a minute.",
};

export const viewport: Viewport = { themeColor: "#fbdfd5" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  return (
    <html lang="en">
      <body>
        <ToastProvider>
          <Navbar user={user} />
          <main className="min-h-[60vh]">{children}</main>
          <Footer />
        </ToastProvider>
      </body>
    </html>
  );
}
