import { z } from "zod";
import { STAGE_IDS } from "./pipeline";
import { CURRENCIES } from "./config";

const text = (max: number) => z.string().trim().max(max).default("");
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD");
const phone = z
  .string()
  .trim()
  .max(30)
  .refine((v) => v === "" || /^\+?[\d\s()-]{7,}$/.test(v), "Phone looks wrong")
  .default("");

export const leadSchema = z.object({
  name: z.string().trim().min(2, "Your name, please").max(80),
  business: z.string().trim().min(2, "Business name, please").max(120),
  whatsapp: z.string().trim().regex(/^\+?[\d\s()-]{7,30}$/, "A WhatsApp number with country code, please"),
  email: z.union([z.literal(""), z.string().trim().email("Email looks wrong").max(120)]).default(""),
  website: text(200),
  package: z.enum(["pilot", "starter", "standard", "premium", "not-sure"]).default("not-sure"),
  message: text(1500),
  consent: z.literal(true, { error: "Please agree so I can contact you" }),
  company_url: z.string().max(0).optional().default(""), // honeypot: humans leave it empty
});

export const prospectSchema = z.object({
  business: z.string().trim().min(2, "Business name is required").max(120),
  contact_person: text(80),
  website: text(200),
  whatsapp: phone,
  email: z.union([z.literal(""), z.string().trim().email("Email looks wrong")]).default(""),
  instagram: text(120),
  linkedin: text(200),
  industry: text(80),
  location: text(120),
  lang: z.enum(["EN", "AR"]).default("EN"),
  offer: z.enum(["booking-funnel", "content", "high-ticket", "salla-ads", "other"]).default("booking-funnel"),
  temperature: z.enum(["cold", "warm"]).default("cold"),
  opportunity: text(400),
  why_help: text(400),
  angle: text(600),
  source: text(200),
  stage: z.enum(STAGE_IDS as [string, ...string[]]).optional(),
  est_value_usd: z.coerce.number().min(0).max(1_000_000).default(0),
  next_followup: z.union([z.literal(""), isoDate]).default("").transform((v) => v || null),
  notes: text(4000),
});

export const paymentSchema = z.object({
  prospect_id: z.coerce.number().int().positive().nullable(),
  amount: z.coerce.number().positive("Amount must be more than 0"),
  currency: z.enum(CURRENCIES),
  kind: z.enum(["deposit", "balance", "one-time", "retainer"]),
  method: text(60),
  received_on: isoDate,
  note: text(300),
});

export const expenseSchema = z.object({
  amount: z.coerce.number().positive("Amount must be more than 0"),
  currency: z.enum(CURRENCIES),
  category: text(60),
  spent_on: isoDate,
  note: text(300),
});

export function formToObject(fd: FormData) {
  const o: Record<string, unknown> = {};
  for (const [k, v] of fd.entries()) if (!k.startsWith("$")) o[k] = typeof v === "string" ? v : "";
  return o;
}

export function firstError(e: z.ZodError) {
  const i = e.issues[0];
  return i ? `${i.path.join(".") || "form"}: ${i.message}` : "Invalid input";
}
