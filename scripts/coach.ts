/**
 * Start-of-day briefing from the real pipeline data. Prints it and saves reports/<date>.md.
 *   npm run coach
 */
import fs from "node:fs";
import path from "node:path";
import { getDb } from "../src/lib/db";
import { coach, today } from "../src/lib/pipeline";

const on = process.argv[2] || today();
const c = coach(getDb(), on);
const m = c.metrics;
const $ = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
const who = (t: (typeof c.tasks)[number]) =>
  t.prospect ? `${t.title}${t.prospect.whatsapp ? ` · ${t.prospect.whatsapp}` : t.prospect.email ? ` · ${t.prospect.email}` : ""}` : t.title;

const overdue = c.answers.overdue;
const lines = [
  `# Daily briefing · ${on}`,
  "",
  `## 1. Single most important action`,
  c.answers.mostImportant,
  "",
  `## 2. Contact first`,
  ...(c.answers.contactFirst.length
    ? c.answers.contactFirst.map((p, i) => `${i + 1}. ${p.business}${p.temperature === "warm" ? " (warm)" : ""} · ${p.offer} · ${p.whatsapp || p.email || p.instagram}`)
    : ["No qualified prospects waiting. Research 10 today."]),
  "",
  `## 3. Follow-ups due or overdue (${overdue.length})`,
  ...(overdue.length ? overdue.slice(0, 40).map((t) => `- ${who(t)}`) : ["None."]),
  ...(overdue.length > 40 ? [`- …and ${overdue.length - 40} more in the CRM`] : []),
  "",
  `## 4. Fastest to sell and deliver`,
  c.answers.fastest,
  "",
  `## 5. What's stopping deals`,
  c.answers.blocker,
  "",
  `## 6. Cash actually collected`,
  `Today ${$(m.cash.today)} · this month ${$(m.cash.month)} · all time ${$(m.cash.all)}`,
  `Signed but unpaid: ${$(m.outstanding)} · signed MRR ${$(m.mrr)} · expenses this month ${$(m.expenses.month)} · net this month ${$(m.net.month)}`,
  `Projected (not money): ${$(m.pipeline.raw)} open, ~${$(m.pipeline.weighted)} weighted`,
  "",
  `## 7. Change for tomorrow`,
  c.answers.change,
  "",
  `Pipeline: ${m.total} prospects · ${Object.entries(m.byStage).map(([s, n]) => `${s} ${n}`).join(" · ")}`,
];

const text = lines.join("\n");
console.log(text);
const dir = path.join(process.cwd(), "reports");
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(path.join(dir, `${on}.md`), text + "\n");
console.log(`\nSaved reports/${on}.md`);
