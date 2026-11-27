import { describe, expect, it, beforeAll } from "vitest";
import { render, TEMPLATES, waHref } from "@/lib/templates";
import type { Prospect } from "@/lib/pipeline";
import { checkPassword, makeToken, verifyToken } from "@/lib/auth";
import { leadSchema, prospectSchema } from "@/lib/validation";

const base: Prospect = {
  id: 1, business: "Nile Star", contact_person: "", website: "", whatsapp: "+20 100 000 0000", email: "",
  instagram: "", linkedin: "", industry: "Dahabiya", location: "Luxor", lang: "EN", offer: "booking-funnel",
  temperature: "cold", opportunity: "", why_help: "", angle: "", stage: "qualified", max_stage: 1, source: "",
  est_value_usd: 550, contract_value_usd: 0, monthly_value_usd: 0, last_contact: null, next_followup: null,
  opted_out: 0, notes: "", created_at: "", updated_at: "",
};
const ctx = { owner: "Ali", demoUrl: "https://demo.example", portfolioUrl: "https://work.example" };

describe("templates", () => {
  it("renders every template in EN and AR without leftover placeholders", () => {
    for (const t of TEMPLATES)
      for (const lang of ["EN", "AR"]) {
        const d = render(t.id, { ...base, lang }, ctx);
        expect(d.body.length).toBeGreaterThan(20);
        expect(d.body).not.toMatch(/undefined|null|\{\{/);
      }
  });

  it("makes no 'I noticed' claim unless you wrote an observation", () => {
    const plain = render("whatsapp", base, ctx).body;
    expect(plain).not.toMatch(/noticed|looked at|audit/i);
    const withObs = render("whatsapp", { ...base, opportunity: "the booking form doesn't work on mobile" }, ctx).body;
    expect(withObs).toMatch(/I noticed the booking form doesn't work on mobile\./);
  });

  it("cold first messages include an opt-out line; contact names are used when real", () => {
    expect(render("whatsapp", base, ctx).body).toMatch(/won't message again/);
    expect(render("email", base, ctx).body).toMatch(/won't email again/);
    expect(render("whatsapp", { ...base, contact_person: "Sales team" }, ctx).body).toMatch(/^Hi Nile Star team,/);
    expect(render("whatsapp", { ...base, contact_person: "Mona Adel" }, ctx).body).toMatch(/^Hi Mona,/);
  });

  it("deposit asks for 50% of the signed value", () => {
    expect(render("deposit", { ...base, contract_value_usd: 550 }, ctx).body).toMatch(/\$275/);
  });

  it("builds wa.me links from messy numbers", () => {
    expect(waHref("+20 (100) 000-0000", "hi there")).toBe("https://wa.me/201000000000?text=hi%20there");
    expect(waHref("", "x")).toBe("");
  });
});

describe("auth", () => {
  beforeAll(() => {
    process.env.SESSION_SECRET = "x".repeat(40);
    process.env.ADMIN_PASSWORD = "correct-horse-battery";
  });
  it("checks the password", () => {
    expect(checkPassword("correct-horse-battery")).toBe(true);
    expect(checkPassword("wrong")).toBe(false);
  });
  it("signs, verifies and expires tokens and rejects tampering", () => {
    const now = 1_000_000;
    const t = makeToken(now);
    expect(verifyToken(t, now + 1000)).toBe(true);
    expect(verifyToken(t, now + 1000 * 60 * 60 * 24 * 15)).toBe(false);
    const [exp, sig] = t.split(".");
    expect(verifyToken(`${Number(exp) + 1}.${sig}`, now)).toBe(false);
    expect(verifyToken(undefined)).toBe(false);
  });
  it("refuses to run with a weak or missing secret", () => {
    const s = process.env.SESSION_SECRET;
    process.env.SESSION_SECRET = "short";
    expect(() => makeToken()).toThrow(/SESSION_SECRET/);
    process.env.SESSION_SECRET = s;
  });
});

describe("validation", () => {
  const lead = { name: "Mona", business: "Nile Star", whatsapp: "+20 100 000 0000", consent: true };
  it("accepts a valid lead and rejects missing consent or a filled honeypot", () => {
    expect(leadSchema.safeParse(lead).success).toBe(true);
    expect(leadSchema.safeParse({ ...lead, consent: false }).success).toBe(false);
    expect(leadSchema.safeParse({ ...lead, company_url: "spam.biz" }).success).toBe(false);
    expect(leadSchema.safeParse({ ...lead, whatsapp: "call me" }).success).toBe(false);
  });
  it("normalises prospect form input", () => {
    const r = prospectSchema.parse({ business: "Boat", est_value_usd: "550", next_followup: "" });
    expect(r).toMatchObject({ est_value_usd: 550, next_followup: null, lang: "EN", offer: "booking-funnel" });
    expect(prospectSchema.safeParse({ business: "B", email: "nope" }).success).toBe(false);
  });
});
