// The one offer this business sells, plus the backup. Used by the public site,
// the proposal generator and the message templates, so prices live in one place.

export type Pkg = {
  id: "pilot" | "starter" | "standard" | "premium";
  name: string;
  usd: number;
  egp: number;
  days: string;
  forWho: string;
  includes: string[];
  directCostUsd: number; // what delivery costs you in cash (not time)
  featured?: boolean;
};

export const OFFER = {
  key: "booking-funnel",
  name: "Booking Funnel for Tour Operators",
  promise: "More WhatsApp booking enquiries from the traffic you already get.",
  audience:
    "Egypt tour operators, Nile dahabiyas and cruises, and boutique hotels whose website is slow, outdated, hard to use on a phone, or missing a clear way to book.",
};

export const PACKAGES: Pkg[] = [
  {
    id: "pilot",
    name: "72-hour Trip Page",
    usd: 150,
    egp: 7500,
    days: "3 days",
    forWho: "Try me on one trip before anything bigger.",
    includes: [
      "One mobile-first landing page for a single trip, boat or package",
      "Itinerary, inclusions, photos and FAQ from your material",
      "WhatsApp booking button with a pre-filled message",
      "Enquiry form, basic SEO and page speed tuning",
      "Hosted on your domain or a free subdomain",
    ],
    directCostUsd: 0,
  },
  {
    id: "starter",
    name: "Starter Site",
    usd: 300,
    egp: 15000,
    days: "5 days",
    forWho: "A small operator with no site, or one that breaks on phones.",
    includes: [
      "Up to 4 pages: home, trips, about, contact",
      "One language",
      "WhatsApp booking button and enquiry form",
      "Google Business Profile and basic SEO set-up",
      "1 round of revisions",
    ],
    directCostUsd: 12,
  },
  {
    id: "standard",
    name: "Booking Site",
    usd: 550,
    egp: 27000,
    days: "7–10 days",
    forWho: "Operators selling to Europe who need to look trustworthy.",
    includes: [
      "Up to 10 pages, each trip with a day-by-day itinerary",
      "Two languages (e.g. English + Italian, French or Arabic)",
      "Enquiry flow that sends leads to WhatsApp and email",
      "Structured data for Google rich results",
      "Analytics with WhatsApp-click tracking",
      "2 rounds of revisions",
    ],
    directCostUsd: 15,
    featured: true,
  },
  {
    id: "premium",
    name: "Booking Site + AI Replies",
    usd: 950,
    egp: 47000,
    days: "10–14 days",
    forWho: "Busy operators losing enquiries that arrive while Egypt sleeps.",
    includes: [
      "Everything in Booking Site, in up to 3 languages",
      "AI assistant that answers from your own trip facts, 24/7",
      "It collects dates, guests and nationality, then hands over to you",
      "It never quotes a price you haven't approved and never takes payment",
      "4 ad creatives for launch",
    ],
    directCostUsd: 25,
  },
];

export const RETAINERS = [
  { id: "care", name: "Care plan", usd: 40, egp: 2000, what: "Hosting, small edits, monthly backup and uptime check." },
  { id: "ai", name: "AI replies", usd: 130, egp: 6500, what: "The AI assistant running, tuned monthly to your new trips and prices." },
  { id: "content", name: "Monthly content", usd: 300, egp: 15000, what: "12 posts, 12 stories and 2 reels from your photos, captions in EN + AR." },
];

export const BACKUP_OFFER = {
  key: "content",
  name: "Monthly Instagram content",
  pitch: "A free sample of 3 posts + 1 story made from their own photos, then 12 posts a month.",
  usd: 300,
};

export const TERMS = [
  "50% deposit to start, 50% on delivery before the site goes live on your domain.",
  "Fixed price for the agreed scope. Extra pages or languages are quoted before work starts.",
  "You own the content and the domain. Code is handed over on request.",
];

export function pkg(id: string) {
  return PACKAGES.find((p) => p.id === id);
}
