import type { Metadata } from "next";
import { site } from "@/lib/config";

export const metadata: Metadata = { title: "Privacy notice" };

export default function Privacy() {
  return (
    <main className="wrap prose">
      <p><a href="/">← Back</a></p>
      <h1>Privacy notice</h1>
      <p>Last updated: 12 October 2026. This site is run by {site.owner}, a freelance web developer based in Cairo, Egypt.</p>
      <h2>What I collect</h2>
      <p>
        Only what you type into the contact form: your name, business name, WhatsApp number, and optionally your email,
        website and message. If analytics is switched on, it records anonymous page visits and button clicks; it does not
        identify you.
      </p>
      <h2>Why</h2>
      <p>To reply to your request and, if you become a client, to deliver and invoice the work. Nothing else.</p>
      <h2>Who sees it</h2>
      <p>
        Only me. I don&apos;t sell, rent or share your details, and I don&apos;t add you to mailing lists. Messages you send
        on WhatsApp are handled by WhatsApp under its own terms.
      </p>
      <h2>How long I keep it</h2>
      <p>Enquiries that don&apos;t become projects are deleted within 12 months. Client records are kept as long as invoicing and tax rules require.</p>
      <h2>Your choices</h2>
      <p>
        You can ask me at any time to see, correct or delete your details, or to stop contacting you. Message me on
        WhatsApp at +{site.whatsapp}{site.email ? ` or email ${site.email}` : ""} and I&apos;ll do it within 7 days.
      </p>
    </main>
  );
}
