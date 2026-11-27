import { describe, expect, it, beforeEach } from "vitest";
import { openDb, type DB } from "@/lib/db";
import {
  applyAction, coach, createProspect, getProspect, metrics, nextTasks, recordExpense, recordPayment,
} from "@/lib/pipeline";

const RATES = { USD: 1, EGP: 50, SAR: 3.75, AED: 3.67, EUR: 0.92 };
const D = "2026-10-12";
let db: DB;

beforeEach(() => {
  db = openDb(":memory:");
});

describe("stage transitions", () => {
  it("sending moves to contacted and schedules follow-ups +2, +3, +5, then stops", () => {
    const id = createProspect(db, { business: "Nile Co", stage: "qualified", whatsapp: "+201000000000" }, D);
    applyAction(db, id, { type: "sent" }, D);
    expect(getProspect(db, id)).toMatchObject({ stage: "contacted", last_contact: D, next_followup: "2026-10-14" });
    applyAction(db, id, { type: "sent" }, "2026-10-14");
    expect(getProspect(db, id)!.next_followup).toBe("2026-10-17");
    applyAction(db, id, { type: "sent" }, "2026-10-17");
    expect(getProspect(db, id)!.next_followup).toBe("2026-10-22");
    applyAction(db, id, { type: "sent" }, "2026-10-22");
    expect(getProspect(db, id)!.next_followup).toBeNull();
  });

  it("never moves a deal backwards when an earlier action is logged", () => {
    const id = createProspect(db, { business: "Boat", stage: "qualified" }, D);
    applyAction(db, id, { type: "proposal", pkg: "standard" }, D);
    applyAction(db, id, { type: "sent" }, D);
    expect(getProspect(db, id)!.stage).toBe("proposal");
  });

  it("refuses to draft or send to someone who opted out", () => {
    const id = createProspect(db, { business: "No Thanks Ltd", stage: "contacted" }, D);
    applyAction(db, id, { type: "optout" }, D);
    expect(getProspect(db, id)).toMatchObject({ stage: "lost", opted_out: 1 });
    expect(() => applyAction(db, id, { type: "sent" }, D)).toThrow(/asked not to be contacted/);
  });
});

describe("revenue only counts real payments", () => {
  it("a won deal is signed, not cash, until a payment is recorded", () => {
    const id = createProspect(db, { business: "Hotel", stage: "proposal" }, D);
    applyAction(db, id, { type: "won", contract_value_usd: 550, monthly_value_usd: 40 }, D);
    let m = metrics(db, D);
    expect(m.cash.all).toBe(0);
    expect(m.signed).toBe(550);
    expect(m.outstanding).toBe(550);
    expect(m.mrr).toBe(40);

    recordPayment(db, { prospect_id: id, amount: 13750, currency: "EGP", kind: "deposit", received_on: D }, RATES);
    expect(getProspect(db, id)!.stage).toBe("payment_pending");
    m = metrics(db, D);
    expect(m.cash.today).toBe(275);
    expect(m.outstanding).toBe(275);

    recordPayment(db, { prospect_id: id, amount: 275, currency: "USD", kind: "balance", received_on: "2026-10-15" }, RATES);
    expect(getProspect(db, id)!.stage).toBe("paid");
    expect(metrics(db, "2026-10-15").outstanding).toBe(0);
  });

  it("retainer payments don't reduce the one-time balance", () => {
    const id = createProspect(db, { business: "Cruise", stage: "proposal" }, D);
    applyAction(db, id, { type: "won", contract_value_usd: 300 }, D);
    recordPayment(db, { prospect_id: id, amount: 130, currency: "USD", kind: "retainer", received_on: D }, RATES);
    expect(metrics(db, D).outstanding).toBe(300);
    expect(getProspect(db, id)!.stage).toBe("won");
  });

  it("net cash subtracts expenses; rejects non-positive amounts and unknown currencies", () => {
    recordPayment(db, { prospect_id: null, amount: 100, currency: "USD", kind: "one-time", received_on: D }, RATES);
    recordExpense(db, { amount: 500, currency: "EGP", category: "domain", spent_on: D }, RATES);
    expect(metrics(db, D).net.month).toBe(90);
    expect(() => recordPayment(db, { prospect_id: null, amount: 0, currency: "USD", kind: "one-time", received_on: D }, RATES)).toThrow();
    expect(() => recordExpense(db, { amount: 5, currency: "GBP", category: "", spent_on: D }, RATES)).toThrow(/FX/);
  });

  it("projected pipeline is separate from signed and collected", () => {
    createProspect(db, { business: "A", stage: "proposal", est_value_usd: 1000 }, D);
    const m = metrics(db, D);
    expect(m.pipeline.raw).toBe(1000);
    expect(m.pipeline.weighted).toBe(500);
    expect(m.signed).toBe(0);
    expect(m.cash.all).toBe(0);
  });
});

describe("dashboard counts and funnel", () => {
  it("counts today's activities from stored data", () => {
    const a = createProspect(db, { business: "A", stage: "qualified" }, D);
    createProspect(db, { business: "B", stage: "qualified" }, D);
    applyAction(db, a, { type: "drafted" }, D);
    applyAction(db, a, { type: "sent" }, D);
    applyAction(db, a, { type: "replied" }, D);
    const m = metrics(db, D);
    expect(m.today).toMatchObject({ researched: 2, drafted: 1, sent: 1, replied: 1 });
    const contacted = m.funnel.find((f) => f.stage === "contacted")!;
    const replied = m.funnel.find((f) => f.stage === "replied")!;
    expect(contacted.count).toBe(1);
    expect(replied.conv).toBe(1);
  });

  it("lost deals still count toward the stages they reached", () => {
    const a = createProspect(db, { business: "A", stage: "qualified" }, D);
    applyAction(db, a, { type: "sent" }, D);
    applyAction(db, a, { type: "replied" }, D);
    applyAction(db, a, { type: "lost" }, D);
    expect(metrics(db, D).funnel.find((f) => f.stage === "replied")!.count).toBe(1);
  });
});

describe("next tasks and coach", () => {
  it("orders replies, collections, warm first touches, overdue follow-ups, then cold first touches", () => {
    const f = createProspect(db, { business: "Followup Co", stage: "qualified", whatsapp: "1234567" }, "2026-10-01");
    applyAction(db, f, { type: "sent" }, "2026-10-01");
    const r = createProspect(db, { business: "Reply Co", stage: "qualified" }, D);
    applyAction(db, r, { type: "sent" }, "2026-10-10");
    applyAction(db, r, { type: "replied" }, D);
    const w = createProspect(db, { business: "Won Co", stage: "proposal" }, D);
    applyAction(db, w, { type: "won", contract_value_usd: 150 }, D);
    createProspect(db, { business: "Cold Co", stage: "qualified", whatsapp: "1234567" }, D);
    createProspect(db, { business: "Warm Co", stage: "qualified", whatsapp: "1234567", temperature: "warm" }, D);

    const titles = nextTasks(db, D).map((t) => `${t.kind}:${t.prospect?.business ?? ""}`);
    expect(titles.slice(0, 5)).toEqual([
      "reply:Reply Co", "collect:Won Co", "first-touch:Warm Co", "followup:Followup Co", "first-touch:Cold Co",
    ]);
    expect(nextTasks(db, D).find((t) => t.kind === "followup")!.title).toMatch(/9d overdue/);
  });

  it("diagnoses low outreach when little has been sent", () => {
    createProspect(db, { business: "A", stage: "qualified", whatsapp: "1234567" }, D);
    const c = coach(db, D);
    expect(c.answers.blocker).toMatch(/Not enough outreach/);
    expect(c.answers.mostImportant).toMatch(/First message to A/);
    expect(c.answers.cash.all).toBe(0);
  });
});
