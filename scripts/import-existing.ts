/**
 * One-off import of the prospect lists you already researched in other folders on the Desktop.
 * Safe to re-run: businesses already in the CRM are skipped.
 *   npm run import
 */
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { getDb } from "../src/lib/db";
import { applyAction, createProspect, type ProspectInput } from "../src/lib/pipeline";

const DESK = path.resolve(process.env.DESKTOP_DIR || path.join(process.env.HOME || "", "Desktop"));
const db = getDb();
let added = 0;
let skipped = 0;

function parseCsv(file: string): Record<string, string>[] {
  if (!fs.existsSync(file)) return [];
  const text = fs.readFileSync(file, "utf8").replace(/^﻿/, "");
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') q = false;
      else cell += ch;
    } else if (ch === '"') q = true;
    else if (ch === ",") { row.push(cell); cell = ""; }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); rows.push(row); row = []; cell = "";
    } else cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const [head, ...body] = rows;
  return body.filter((r) => r.some(Boolean)).map((r) => Object.fromEntries(head.map((h, i) => [h.trim(), (r[i] ?? "").trim()])));
}

function add(input: ProspectInput, researchedOn: string, sentOn?: string) {
  const exists = db.prepare("SELECT id FROM prospects WHERE lower(business)=lower(?)").get(input.business);
  if (exists) { skipped++; return; }
  const id = createProspect(db, input, researchedOn);
  if (sentOn) applyAction(db, id, { type: "sent", channel: "imported" }, sentOn);
  added++;
}

// 1) Booking-bot tracker (xlsx): 31 tour operators already messaged on 2026-10-10.
const xlsx = path.join(DESK, "booking-bot-offer/04-outreach-tracker.xlsx");
if (fs.existsSync(xlsx)) {
  const py = `
import json, openpyxl, sys
wb = openpyxl.load_workbook(sys.argv[1])
ws = wb["Prospects"]
head = [c.value for c in ws[1]]
out = []
for row in ws.iter_rows(min_row=2):
    d = {h: (c.value if c.value is not None else "") for h, c in zip(head, row)}
    src = row[head.index("Source (verified)")]
    d["_url"] = src.hyperlink.target if src.hyperlink else ""
    d = {k: (v.isoformat()[:10] if hasattr(v, "isoformat") else str(v)) for k, v in d.items()}
    out.append(d)
print(json.dumps(out))`;
  const r = spawnSync("python3", ["-c", py, xlsx], { encoding: "utf8" });
  if (r.status !== 0) console.error("Could not read the booking-bot xlsx (needs python3 + openpyxl):", r.stderr);
  else {
    for (const d of JSON.parse(r.stdout) as Record<string, string>[]) {
      if (!d.Business) continue;
      const contacted = d.Status === "Contacted" && d["Touch 1"];
      add(
        {
          business: d.Business,
          contact_person: d["Contact person"],
          whatsapp: d.WhatsApp,
          email: d.Email,
          instagram: d.Instagram,
          website: d._url,
          industry: d.Type,
          location: d.Area,
          lang: d.Lang === "AR" ? "AR" : "EN",
          offer: "booking-funnel",
          angle: "",
          why_help: d["Why them (hook)"],
          source: "booking-bot-offer tracker",
          stage: "qualified",
          est_value_usd: d.Tier === "A" ? 550 : d.Tier === "B" ? 300 : 150,
          notes: [`Tier ${d.Tier}. First message (AI WhatsApp assistant pitch) sent ${d["Touch 1"] || "?"}.`, d.Notes, d["Outcome / next step"]]
            .filter(Boolean).join("\n"),
        },
        "2026-10-10",
        contacted ? d["Touch 1"] : undefined,
      );
    }
  }
}

// 2) Warm contacts: past clients. Messages for these are in ~/Desktop/cash-sprint/index.html.
const warm: ProspectInput[] = [
  {
    business: "Dahabiyat (Azhar + Cleopatra fleet)", whatsapp: "+201001538358", industry: "Nile dahabiya fleet", location: "Esna / Luxor / Aswan",
    lang: "AR", temperature: "warm", offer: "booking-funnel", est_value_usd: 250, stage: "qualified", source: "Past client",
    why_help: "You built their sites, film and chatbot. Season runs Oct–Apr.",
    notes: "Offer: AI replies on their WhatsApp, founding price $250 setup + first month free, then $130/mo (fleet: $900 + $220/mo). Demo on their own boat: https://ai-booking-demo-blue.vercel.app/?op=azhar. Full Arabic message in ~/Desktop/cash-sprint/index.html.",
  },
  {
    business: "Lumi Dental Clinic", contact_person: "Dr. Salma Habib", whatsapp: "+201111646044", industry: "Dental clinic", location: "Cairo",
    lang: "AR", temperature: "warm", offer: "content", est_value_usd: 150, stage: "qualified", source: "Past client",
    why_help: "You built and host their site. They run monthly offers and open 5–11 PM.",
    notes: "Offer: monthly content $150/mo (12 posts + offer creatives) or evening WhatsApp assistant $150 + $59/mo. Message in ~/Desktop/cash-sprint/index.html.",
  },
  {
    business: "Treasure Egypt Tours", whatsapp: "+201002588564", industry: "Tour operator", location: "Cairo",
    lang: "AR", temperature: "warm", offer: "other", est_value_usd: 250, stage: "qualified", source: "Past client",
    why_help: "Scoped work is waiting: 9 Umrah concepts, staged Meta campaign.",
    notes: "Per job: Umrah set $250, run Meta campaign 1 month $300, Alta Vida content $300/mo. Only if this is paid project work; if you're on staff, ask about a per-project rate. Message in ~/Desktop/cash-sprint/index.html.",
  },
];
for (const w of warm) add(w, "2026-10-11");

// 3) Content-offer hotels (backup offer): sample packs already made.
for (const d of parseCsv(path.join(DESK, "content-offer/prospects.csv"))) {
  add({
    business: d.Business, whatsapp: d.WhatsApp, email: d.Email, instagram: d.Instagram, location: d.Area,
    lang: d.Lang === "AR" ? "AR" : "EN", industry: "Hotel / lodge", offer: "content", est_value_usd: 300, stage: "qualified",
    source: "content-offer list", why_help: d["Sample pack"] ? `Free sample pack ready: ~/Desktop/content-offer/${d["Sample pack"]}` : "",
    notes: [`Instagram at research: ${d["IG at research (2026-10-10)"]}`, d.Notes, "Messages: ~/Desktop/content-offer/outreach.html"].filter(Boolean).join("\n"),
  }, "2026-10-10");
}

// 4) High-ticket systems (long cycle, parked behind the primary offer).
for (const d of parseCsv(path.join(DESK, "high-ticket/prospects.csv"))) {
  add({
    business: d.Company, contact_person: d.Contact, whatsapp: d.WhatsApp, email: d.Email, location: d.Area, industry: d.Industry,
    lang: d.Lang === "AR" ? "AR" : "EN", offer: "high-ticket", est_value_usd: 3500, stage: "qualified", source: "high-ticket list",
    notes: [d.Size, d.Notes, "Messages + call script: ~/Desktop/high-ticket/outreach.html"].filter(Boolean).join("\n"),
  }, "2026-10-10");
}

// 5) Salla stores (Saudi), free sample ads already rendered.
for (const d of parseCsv(path.join(DESK, "salla-ads/prospects.csv"))) {
  add({
    business: d.Store, whatsapp: d["WhatsApp/phone"], email: d.Email, website: d["Store URL"] ? `https://${d["Store URL"]}` : "",
    instagram: (d.Social.match(/instagram\.com\/([\w.]+)/) ?? [])[1] ?? "", industry: d.Category, location: "Saudi Arabia",
    lang: "AR", offer: "salla-ads", est_value_usd: 320, stage: "qualified", source: "salla-ads list",
    why_help: d["Ad files"] ? `Free sample ad ready: ~/Desktop/salla-ads/${d["Ad files"].split(" ")[0]}` : "",
    notes: "Gulf Arabic, send evenings KSA time. Messages: ~/Desktop/salla-ads/outreach.html",
  }, "2026-10-11");
}

console.log(`Imported ${added} prospects, skipped ${skipped} already in the CRM.`);
