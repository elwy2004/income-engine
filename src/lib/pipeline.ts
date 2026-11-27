import type { DB } from "./db";

// ---------- stages ----------

export const STAGES = [
  { id: "new", label: "New prospect" },
  { id: "qualified", label: "Qualified" },
  { id: "contacted", label: "Contacted" },
  { id: "replied", label: "Replied" },
  { id: "meeting", label: "Meeting booked" },
  { id: "proposal", label: "Proposal sent" },
  { id: "won", label: "Won" },
  { id: "payment_pending", label: "Payment pending" },
  { id: "paid", label: "Paid" },
  { id: "delivered", label: "Delivered" },
  { id: "lost", label: "Lost" },
] as const;

export type StageId = (typeof STAGES)[number]["id"];
export const STAGE_IDS = STAGES.map((s) => s.id) as StageId[];
const FUNNEL: StageId[] = STAGE_IDS.filter((s) => s !== "lost");
export const OPEN_STAGES: StageId[] = ["new", "qualified", "contacted", "replied", "meeting", "proposal"];
export const SIGNED_STAGES: StageId[] = ["won", "payment_pending", "paid", "delivered"];

/** Funnel position; "lost" has no rank because it can happen at any step. */
export function stageRank(s: string) {
  return FUNNEL.indexOf(s as StageId);
}
export function stageLabel(s: string) {
  return STAGES.find((x) => x.id === s)?.label ?? s;
}

// Rough close probabilities, only used to label the *projected* pipeline.
const WIN_PROB: Partial<Record<StageId, number>> = {
  new: 0.02, qualified: 0.05, contacted: 0.05, replied: 0.2, meeting: 0.4, proposal: 0.5,
};

export const DAILY_TARGETS = { researched: 10, drafted: 10, sent: 10, proposal: 1 };

// ---------- dates (Cairo time, ISO yyyy-mm-dd) ----------

export function today(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Cairo" }).format(new Date());
}
export function addDays(iso: string, n: number) {
  const d = new Date(iso + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
export function daysBetween(a: string, b: string) {
  return Math.round((Date.parse(b + "T12:00:00Z") - Date.parse(a + "T12:00:00Z")) / 86400000);
}

// ---------- types ----------

export type Prospect = {
  id: number;
  business: string;
  contact_person: string;
  website: string;
  whatsapp: string;
  email: string;
  instagram: string;
  linkedin: string;
  industry: string;
  location: string;
  lang: string;
  offer: string;
  temperature: string;
  opportunity: string;
  why_help: string;
  angle: string;
  stage: StageId;
  max_stage: number;
  source: string;
  est_value_usd: number;
  contract_value_usd: number;
  monthly_value_usd: number;
  last_contact: string | null;
  next_followup: string | null;
  opted_out: number;
  notes: string;
  created_at: string;
  updated_at: string;
};

export type ProspectInput = Partial<Omit<Prospect, "id" | "created_at" | "updated_at" | "max_stage">> & {
  business: string;
};

const EDITABLE = [
  "business", "contact_person", "website", "whatsapp", "email", "instagram", "linkedin", "industry",
  "location", "lang", "offer", "temperature", "opportunity", "why_help", "angle", "source",
  "est_value_usd", "contract_value_usd", "monthly_value_usd", "next_followup", "notes",
] as const;

// ---------- prospects ----------

export function createProspect(db: DB, input: ProspectInput, on = today()): number {
  const stage = input.stage ?? "new";
  const cols = EDITABLE.filter((k) => input[k] !== undefined);
  const r = db
    .prepare(
      `INSERT INTO prospects (${[...cols, "stage", "max_stage", "last_contact"].join(",")})
       VALUES (${[...cols, "stage", "max_stage", "last_contact"].map((c) => "@" + c).join(",")})`,
    )
    .run({
      ...Object.fromEntries(cols.map((k) => [k, input[k]])),
      stage,
      max_stage: Math.max(0, stageRank(stage)),
      last_contact: input.last_contact ?? null,
    });
  const id = Number(r.lastInsertRowid);
  logActivity(db, id, "researched", on);
  return id;
}

export function updateProspect(db: DB, id: number, input: Partial<ProspectInput>) {
  const cols = EDITABLE.filter((k) => input[k] !== undefined);
  if (!cols.length) return;
  db.prepare(
    `UPDATE prospects SET ${cols.map((c) => `${c}=@${c}`).join(",")}, updated_at=datetime('now') WHERE id=@id`,
  ).run({ ...Object.fromEntries(cols.map((k) => [k, input[k]])), id });
}

export function getProspect(db: DB, id: number) {
  return db.prepare("SELECT * FROM prospects WHERE id=?").get(id) as Prospect | undefined;
}

export function listProspects(db: DB, opts: { stage?: string; q?: string; offer?: string } = {}) {
  const where: string[] = [];
  const args: Record<string, string> = {};
  if (opts.stage) { where.push("stage=@stage"); args.stage = opts.stage; }
  if (opts.offer) { where.push("offer=@offer"); args.offer = opts.offer; }
  if (opts.q) {
    where.push("(business LIKE @q OR location LIKE @q OR industry LIKE @q OR notes LIKE @q)");
    args.q = `%${opts.q}%`;
  }
  const sql = `SELECT p.*, (SELECT COALESCE(SUM(amount_usd),0) FROM payments WHERE prospect_id=p.id) AS collected
    FROM prospects p ${where.length ? "WHERE " + where.join(" AND ") : ""}
    ORDER BY CASE WHEN next_followup IS NULL THEN 1 ELSE 0 END, next_followup, id DESC`;
  return db.prepare(sql).all(args) as (Prospect & { collected: number })[];
}

export function logActivity(db: DB, prospectId: number | null, type: string, on: string, note = "") {
  db.prepare("INSERT INTO activities (prospect_id,type,on_date,note) VALUES (?,?,?,?)").run(prospectId, type, on, note);
}

export function activitiesFor(db: DB, id: number) {
  return db
    .prepare("SELECT * FROM activities WHERE prospect_id=? ORDER BY on_date DESC, id DESC")
    .all(id) as { id: number; type: string; note: string; on_date: string }[];
}

function setStage(db: DB, p: Prospect, stage: StageId, extra: Record<string, unknown> = {}) {
  const rank = stageRank(stage);
  const sets = { stage, max_stage: Math.max(p.max_stage, rank), ...extra };
  db.prepare(
    `UPDATE prospects SET ${Object.keys(sets).map((c) => `${c}=@${c}`).join(",")}, updated_at=datetime('now') WHERE id=@id`,
  ).run({ ...sets, id: p.id });
}

/** Never move a deal backwards just because an earlier-stage action was logged. */
function forward(p: Prospect, to: StageId): StageId {
  if (p.stage === "lost") return to;
  return stageRank(p.stage) >= stageRank(to) ? p.stage : to;
}

/** Follow-up gap after the Nth outreach touch: +2, +3, +5 days, then the sequence ends. */
export function followupGap(touches: number): number | null {
  return [2, 3, 5][touches - 1] ?? null;
}

export type Action =
  | { type: "drafted"; channel?: string }
  | { type: "sent"; channel?: string }
  | { type: "replied"; note?: string }
  | { type: "meeting"; date: string }
  | { type: "proposal"; pkg?: string; value_usd?: number }
  | { type: "won"; contract_value_usd: number; monthly_value_usd?: number }
  | { type: "lost"; note?: string }
  | { type: "delivered" }
  | { type: "optout" }
  | { type: "note"; note: string };

export function applyAction(db: DB, id: number, a: Action, on = today()) {
  const p = getProspect(db, id);
  if (!p) throw new Error("Prospect not found");
  if (p.opted_out && (a.type === "sent" || a.type === "drafted")) {
    throw new Error(`${p.business} asked not to be contacted.`);
  }
  const tx = db.transaction(() => {
    switch (a.type) {
      case "drafted":
        logActivity(db, id, "drafted", on, a.channel ?? "");
        break;
      case "sent": {
        logActivity(db, id, "sent", on, a.channel ?? "");
        const touches = (db
          .prepare("SELECT COUNT(*) n FROM activities WHERE prospect_id=? AND type='sent'")
          .get(id) as { n: number }).n;
        const gap = followupGap(touches);
        // Follow-ups only make sense while waiting on a first reply.
        const waiting = stageRank(p.stage) <= stageRank("contacted") || p.stage === "lost";
        setStage(db, p, forward(p, "contacted"), {
          last_contact: on,
          next_followup: waiting ? (gap === null ? null : addDays(on, gap)) : p.next_followup,
        });
        break;
      }
      case "replied":
        logActivity(db, id, "replied", on, a.note ?? "");
        setStage(db, p, forward(p, "replied"), { last_contact: on, next_followup: on });
        break;
      case "meeting":
        logActivity(db, id, "meeting", on, a.date);
        setStage(db, p, forward(p, "meeting"), { next_followup: a.date });
        break;
      case "proposal":
        logActivity(db, id, "proposal", on, a.pkg ?? "");
        setStage(db, p, forward(p, "proposal"), {
          last_contact: on,
          next_followup: addDays(on, 2),
          ...(a.value_usd ? { est_value_usd: a.value_usd } : {}),
        });
        break;
      case "won":
        logActivity(db, id, "won", on, `$${a.contract_value_usd}`);
        setStage(db, p, "won", {
          contract_value_usd: a.contract_value_usd,
          monthly_value_usd: a.monthly_value_usd ?? 0,
          next_followup: on, // ask for the deposit today
        });
        break;
      case "lost":
        logActivity(db, id, "lost", on, a.note ?? "");
        setStage(db, p, "lost", { next_followup: null });
        break;
      case "delivered":
        logActivity(db, id, "delivered", on);
        setStage(db, p, "delivered", { next_followup: addDays(on, 3) }); // referral + retainer ask
        break;
      case "optout":
        logActivity(db, id, "optout", on);
        db.prepare("UPDATE prospects SET opted_out=1, next_followup=NULL WHERE id=?").run(id);
        setStage(db, { ...p, opted_out: 1 }, "lost", { next_followup: null });
        break;
      case "note":
        logActivity(db, id, "note", on, a.note);
        break;
    }
  });
  tx();
}

// ---------- money ----------

export type PaymentInput = {
  prospect_id: number | null;
  amount: number;
  currency: string;
  kind: "deposit" | "balance" | "one-time" | "retainer";
  method?: string;
  received_on: string;
  note?: string;
};

export function toUsd(amount: number, currency: string, rates: Record<string, number>) {
  const r = rates[currency];
  if (!r) throw new Error(`No FX rate for ${currency}`);
  return Math.round((amount / r) * 100) / 100;
}

export function paidOneTime(db: DB, id: number) {
  return (db
    .prepare("SELECT COALESCE(SUM(amount_usd),0) s FROM payments WHERE prospect_id=? AND kind!='retainer'")
    .get(id) as { s: number }).s;
}

/** Revenue exists only here: a payment row is money actually received. */
export function recordPayment(db: DB, input: PaymentInput, rates: Record<string, number>) {
  if (!(input.amount > 0)) throw new Error("Amount must be positive");
  const usd = toUsd(input.amount, input.currency, rates);
  const tx = db.transaction(() => {
    db.prepare(
      `INSERT INTO payments (prospect_id,amount,currency,amount_usd,kind,method,received_on,note)
       VALUES (?,?,?,?,?,?,?,?)`,
    ).run(input.prospect_id, input.amount, input.currency, usd, input.kind, input.method ?? "", input.received_on, input.note ?? "");
    if (input.prospect_id == null) return;
    const p = getProspect(db, input.prospect_id);
    if (!p) throw new Error("Prospect not found");
    logActivity(db, p.id, "payment", input.received_on, `${input.amount} ${input.currency}`);
    if (p.stage === "delivered" || input.kind === "retainer") return;
    const paid = paidOneTime(db, p.id);
    const full = p.contract_value_usd > 0 && paid >= p.contract_value_usd - 0.5;
    setStage(db, p, full ? "paid" : "payment_pending", { next_followup: full ? null : p.next_followup });
  });
  tx();
  return usd;
}

export function recordExpense(
  db: DB,
  e: { amount: number; currency: string; category: string; spent_on: string; note?: string },
  rates: Record<string, number>,
) {
  if (!(e.amount > 0)) throw new Error("Amount must be positive");
  db.prepare("INSERT INTO expenses (amount,currency,amount_usd,category,spent_on,note) VALUES (?,?,?,?,?,?)").run(
    e.amount, e.currency, toUsd(e.amount, e.currency, rates), e.category, e.spent_on, e.note ?? "",
  );
}

// ---------- metrics ----------

function sum(db: DB, sql: string, ...args: unknown[]) {
  return Math.round(((db.prepare(sql).get(...args) as { s: number | null }).s ?? 0) * 100) / 100;
}

export function metrics(db: DB, on = today()) {
  const month = on.slice(0, 7);
  const counts = Object.fromEntries(
    (db.prepare("SELECT type, COUNT(*) n FROM activities WHERE on_date=? GROUP BY type").all(on) as {
      type: string; n: number;
    }[]).map((r) => [r.type, r.n]),
  ) as Record<string, number>;
  const c = (k: string) => counts[k] ?? 0;

  const cashToday = sum(db, "SELECT SUM(amount_usd) s FROM payments WHERE received_on=?", on);
  const cashMonth = sum(db, "SELECT SUM(amount_usd) s FROM payments WHERE substr(received_on,1,7)=?", month);
  const cashAll = sum(db, "SELECT SUM(amount_usd) s FROM payments");
  const expensesMonth = sum(db, "SELECT SUM(amount_usd) s FROM expenses WHERE substr(spent_on,1,7)=?", month);
  const expensesAll = sum(db, "SELECT SUM(amount_usd) s FROM expenses");

  const signedList = db
    .prepare(`SELECT * FROM prospects WHERE stage IN (${SIGNED_STAGES.map(() => "?").join(",")})`)
    .all(...SIGNED_STAGES) as Prospect[];
  const signed = signedList.reduce((a, p) => a + p.contract_value_usd, 0);
  const outstanding = signedList.reduce((a, p) => a + Math.max(0, p.contract_value_usd - paidOneTime(db, p.id)), 0);
  const mrr = signedList.reduce((a, p) => a + p.monthly_value_usd, 0);

  const open = db
    .prepare(`SELECT stage, est_value_usd FROM prospects WHERE stage IN (${OPEN_STAGES.map(() => "?").join(",")})`)
    .all(...OPEN_STAGES) as { stage: StageId; est_value_usd: number }[];
  const pipelineRaw = open.reduce((a, p) => a + p.est_value_usd, 0);
  const pipelineWeighted = open.reduce((a, p) => a + p.est_value_usd * (WIN_PROB[p.stage] ?? 0), 0);

  const reached = FUNNEL.map((s, i) => ({
    stage: s,
    label: stageLabel(s),
    count: (db.prepare("SELECT COUNT(*) n FROM prospects WHERE max_stage>=?").get(i) as { n: number }).n,
  }));
  const funnel = reached.map((r, i) => ({
    ...r,
    conv: i === 0 || !reached[i - 1].count ? null : r.count / reached[i - 1].count,
  }));

  const byStage = Object.fromEntries(
    (db.prepare("SELECT stage, COUNT(*) n FROM prospects GROUP BY stage").all() as { stage: string; n: number }[]).map(
      (r) => [r.stage, r.n],
    ),
  ) as Record<string, number>;

  return {
    on,
    today: {
      researched: c("researched"),
      drafted: c("drafted"),
      sent: c("sent"),
      replied: c("replied"),
      meeting: c("meeting"),
      proposal: c("proposal"),
      won: c("won"),
    },
    cash: { today: cashToday, month: cashMonth, all: cashAll },
    expenses: { month: expensesMonth, all: expensesAll },
    net: { month: Math.round((cashMonth - expensesMonth) * 100) / 100, all: Math.round((cashAll - expensesAll) * 100) / 100 },
    signed: Math.round(signed * 100) / 100,
    outstanding: Math.round(outstanding * 100) / 100,
    mrr,
    pipeline: { raw: pipelineRaw, weighted: Math.round(pipelineWeighted) },
    funnel,
    byStage,
    total: (db.prepare("SELECT COUNT(*) n FROM prospects").get() as { n: number }).n,
  };
}

// ---------- what to do next ----------

export type Task = { rank: number; kind: string; title: string; why: string; prospect?: Prospect };

function score(p: Prospect, primaryOffer: string) {
  const warm = p.temperature === "warm" ? 100 : 0;
  const fit = p.offer === primaryOffer ? 40 : p.offer === "content" ? 25 : 10;
  const reach = p.whatsapp ? 15 : p.email ? 8 : 0;
  return warm + fit + reach + Math.min(p.est_value_usd / 100, 10);
}

export function nextTasks(db: DB, on = today(), primaryOffer = "booking-funnel"): Task[] {
  const all = db.prepare("SELECT * FROM prospects WHERE opted_out=0").all() as Prospect[];
  const tasks: Task[] = [];
  const add = (rank: number, kind: string, p: Prospect | undefined, title: string, why: string) =>
    tasks.push({ rank, kind, title, why, prospect: p });

  for (const p of all) {
    const due = p.next_followup && p.next_followup <= on;
    const late = p.next_followup ? daysBetween(p.next_followup, on) : 0;
    if (p.stage === "replied" && due)
      add(1, "reply", p, `Answer ${p.business} and propose a 15-minute call`, "They replied. Speed decides most deals.");
    else if (p.stage === "won" || p.stage === "payment_pending") {
      const bal = Math.max(0, p.contract_value_usd - paidOneTime(db, p.id));
      if (bal > 0)
        add(2, "collect", p, `Collect $${bal} from ${p.business}`, p.stage === "won" ? "Signed but no deposit yet: no deposit, no start." : "Balance still open.");
    } else if (p.stage === "meeting" && due)
      add(3, "meeting", p, `Meeting with ${p.business}${late > 0 ? " (date passed: log the outcome)" : " today"}`, "Prepare the demo and a single recommended package.");
    else if (p.stage === "proposal" && due)
      add(4, "proposal-followup", p, `Follow up on the proposal to ${p.business}`, "Ask one question: what would stop you from starting this week?");
    else if (p.stage === "contacted" && due)
      add(5, "followup", p, `Follow up with ${p.business}${late > 0 ? ` (${late}d overdue)` : ""}`, "Most replies come on the 2nd or 3rd touch.");
    else if (p.stage === "delivered" && due)
      add(6, "referral", p, `Ask ${p.business} for a referral and a care-plan / retainer`, "Happy clients are the cheapest next sale.");
  }
  tasks.sort((a, b) => a.rank - b.rank || score(b.prospect!, primaryOffer) - score(a.prospect!, primaryOffer));

  const fresh = all
    .filter((p) => (p.stage === "qualified" || p.stage === "new") && (p.whatsapp || p.email || p.instagram))
    .sort((a, b) => score(b, primaryOffer) - score(a, primaryOffer))
    .slice(0, DAILY_TARGETS.sent);
  // Past clients already trust you, so they go before cold follow-ups.
  for (const p of fresh)
    add(p.temperature === "warm" ? 4.5 : 7, "first-touch", p, `First message to ${p.business}`,
      p.temperature === "warm" ? "Past client: the fastest yes you can get." : p.opportunity || "Qualified and not contacted yet.");
  tasks.sort((a, b) => a.rank - b.rank);

  const qualifiedLeft = all.filter((p) => p.stage === "qualified").length;
  if (qualifiedLeft < 20)
    add(8, "research", undefined, `Research ${DAILY_TARGETS.researched} new prospects`, `Only ${qualifiedLeft} qualified prospects are waiting for a first message.`);
  return tasks;
}

// ---------- coach ----------

export function coach(db: DB, on = today(), primaryOffer = "booking-funnel") {
  const m = metrics(db, on);
  const tasks = nextTasks(db, on, primaryOffer);
  const overdue = tasks.filter((t) => ["reply", "followup", "proposal-followup", "meeting", "collect", "referral"].includes(t.kind));
  const first = tasks.filter((t) => t.kind === "first-touch").slice(0, 5);

  const since = addDays(on, -14);
  const recent = Object.fromEntries(
    (db.prepare("SELECT type, COUNT(*) n FROM activities WHERE on_date>=? GROUP BY type").all(since) as {
      type: string; n: number;
    }[]).map((r) => [r.type, r.n]),
  ) as Record<string, number>;
  const r = (k: string) => recent[k] ?? 0;

  let blocker: string;
  let change: string;
  if (r("sent") < 20) {
    blocker = `Not enough outreach: ${r("sent")} messages sent in the last 14 days. The pipeline can't produce a sale yet.`;
    change = "Block 60 minutes before noon for sending only. Hit 10 personal messages plus every due follow-up.";
  } else if (r("replied") === 0) {
    blocker = `${r("sent")} messages, 0 replies logged. Either the message or the offer isn't landing, or replies came in and weren't logged (log them first).`;
    change = "Lead with a free, specific thing for them (a mock-up of their trip page) and ask a yes/no question. Test it on 10 prospects.";
  } else if (r("meeting") === 0 && r("proposal") === 0) {
    blocker = `${r("replied")} replies but no calls or proposals. Conversations are stalling after the first answer.`;
    change = "Reply within an hour, and end every reply with two specific call times or a direct price for the 72-hour pilot.";
  } else if (r("proposal") > 0 && r("won") === 0) {
    blocker = `${r("proposal")} proposals, no wins. Price, trust or urgency is off.`;
    change = "Offer the 72-hour pilot as the low-risk first step, show a live site from the same niche, and give a start date this week.";
  } else if (m.outstanding > 0) {
    blocker = `$${m.outstanding} is signed but not collected.`;
    change = "Don't start or continue work without the deposit. Send the payment details today.";
  } else {
    blocker = "Nothing obvious: the funnel is moving. Keep the volume up.";
    change = "Ask every paid client for one referral and offer the care plan or AI-replies retainer.";
  }

  const warm = db
    .prepare("SELECT business FROM prospects WHERE temperature='warm' AND stage NOT IN ('lost','paid','delivered') AND opted_out=0")
    .all() as { business: string }[];

  return {
    metrics: m,
    tasks,
    answers: {
      mostImportant: tasks[0]
        ? `${tasks[0].title}. ${tasks[0].why}`
        : "Add 10 qualified prospects with a WhatsApp or email, then send the first 5 messages.",
      contactFirst: first.map((t) => t.prospect!),
      overdue,
      fastest: warm.length
        ? `The 72-hour Trip Page ($150), offered to warm contacts first: ${warm.map((w) => w.business).join(", ")}.`
        : "The 72-hour Trip Page ($150): one page, one trip, live in 3 days, 50% upfront.",
      blocker,
      cash: m.cash,
      change,
    },
  };
}
