import type { Metadata } from "next";
import { Fraunces, Figtree, JetBrains_Mono } from "next/font/google";
import { Analytics } from "@/components/Analytics";
import { site } from "@/lib/config";
import "./globals.css";

const display = Fraunces({ subsets: ["latin"], variable: "--font-display", weight: ["500", "600"] });
const body = Figtree({ subsets: ["latin"], variable: "--font-body" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", weight: ["500", "600"] });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `Booking websites for Egypt tour operators | ${site.owner}`, template: `%s | ${site.owner}` },
  description:
    "Fast, mobile-first booking websites and WhatsApp enquiry systems for Egypt tour operators, Nile dahabiyas and boutique hotels. Start with a 72-hour trip page.",
  openGraph: {
    type: "website",
    title: "More WhatsApp booking enquiries from the traffic you already get",
    description: "Booking websites and AI WhatsApp replies for Egypt tour operators, Nile boats and boutique hotels.",
    images: ["/work/dahabiyat-d.webp"],
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
