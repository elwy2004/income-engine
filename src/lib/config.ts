// Everything identity- or secret-related comes from the environment.
// Public values (NEXT_PUBLIC_*) are safe in the browser; the rest are server-only.

export const site = {
  owner: process.env.NEXT_PUBLIC_OWNER_NAME || "Ali Elwy",
  whatsapp: (process.env.NEXT_PUBLIC_WHATSAPP || "201121995229").replace(/\D/g, ""),
  email: process.env.NEXT_PUBLIC_EMAIL || "",
  calendarUrl: process.env.NEXT_PUBLIC_CALENDAR_URL || "",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3175",
  portfolioUrl: "https://ali-elwy-portfolio.vercel.app",
  demoUrl: "https://ai-booking-demo-blue.vercel.app",
};

export function waLink(text: string, phone = site.whatsapp) {
  return `https://wa.me/${phone.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
}

/** Units of the currency per 1 USD. Edit in .env when the rate moves. */
export function fxRates(): Record<string, number> {
  return {
    USD: 1,
    EGP: Number(process.env.FX_EGP_PER_USD || 50),
    SAR: Number(process.env.FX_SAR_PER_USD || 3.75),
    AED: Number(process.env.FX_AED_PER_USD || 3.67),
    EUR: Number(process.env.FX_EUR_PER_USD || 0.92),
  };
}

export const CURRENCIES = ["USD", "EGP", "SAR", "AED", "EUR"] as const;

/** On Vercel the filesystem is read-only, so the CRM only runs locally unless enabled. */
export function crmEnabled() {
  if (process.env.CRM_ENABLED) return process.env.CRM_ENABLED === "true";
  return !process.env.VERCEL;
}
