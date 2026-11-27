import { NextResponse } from "next/server";
import { crmEnabled } from "@/lib/config";
import { getDb } from "@/lib/db";
import { applyAction, createProspect, logActivity, today } from "@/lib/pipeline";
import { pkg } from "@/lib/offer";
import { firstError, leadSchema } from "@/lib/validation";

// Simple per-IP throttle so the form can't be used to flood the CRM.
const hits = new Map<string, number[]>();
function allowed(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60 * 1000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length <= 5;
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  if (!allowed(ip)) return NextResponse.json({ error: "Too many requests. Please use WhatsApp." }, { status: 429 });

  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const parsed = leadSchema.safeParse(json);
  if (!parsed.success) {
    // Bots that fill the honeypot get a fake success so they don't retry.
    if (parsed.error.issues.some((i) => i.path[0] === "company_url")) return NextResponse.json({ ok: true });
    return NextResponse.json({ error: firstError(parsed.error).replace(/^\w+: /, "") }, { status: 422 });
  }
  const l = parsed.data;
  const interest = pkg(l.package);
  let stored = false;
  let forwarded = false;

  if (crmEnabled()) {
    const db = getDb();
    const on = today();
    const existing = db.prepare("SELECT id FROM prospects WHERE lower(business)=lower(?)").get(l.business) as
      | { id: number }
      | undefined;
    const id =
      existing?.id ??
      createProspect(
        db,
        {
          business: l.business,
          contact_person: l.name,
          whatsapp: l.whatsapp,
          email: l.email,
          website: l.website,
          source: "Website form",
          temperature: "warm",
          stage: "qualified",
          est_value_usd: interest?.usd ?? 300,
          notes: `Inbound (${on}). Interested in: ${interest?.name ?? "not sure"}.\n${l.message}`.trim(),
        },
        on,
      );
    applyAction(db, id, { type: "replied", note: "Inbound website enquiry" }, on);
    logActivity(db, id, "note", on, "Consent given on website form");
    stored = true;
  }

  const hook = process.env.LEAD_WEBHOOK_URL;
  if (hook) {
    try {
      const r = await fetch(hook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...l, company_url: undefined, received_at: new Date().toISOString() }),
        signal: AbortSignal.timeout(5000),
      });
      forwarded = r.ok;
    } catch {
      forwarded = false;
    }
  }

  if (!stored && !forwarded) {
    console.warn("[lead] Not stored: CRM disabled here and no LEAD_WEBHOOK_URL. The visitor is sent to WhatsApp.");
  }
  return NextResponse.json({ ok: true, stored, forwarded });
}
