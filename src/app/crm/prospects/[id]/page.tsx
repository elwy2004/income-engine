import { notFound } from "next/navigation";
import { Drafts } from "@/components/Drafts";
import { ProspectForm } from "@/components/ProspectForm";
import { CURRENCIES, site } from "@/lib/config";
import { getDb } from "@/lib/db";
import { PACKAGES } from "@/lib/offer";
import { activitiesFor, getProspect, paidOneTime, stageLabel, today } from "@/lib/pipeline";
import { mailHref, render, TEMPLATES, waHref } from "@/lib/templates";
import { act, addPayment } from "../../actions";

function Act({ id, type, label, children, cls = "ghost" }: { id: number; type: string; label: string; children?: React.ReactNode; cls?: string }) {
  return (
    <form action={act} className="actions" style={{ alignItems: "flex-end" }}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="type" value={type} />
      {children}
      <button className={`btn sm ${cls}`}>{label}</button>
    </form>
  );
}

export default async function ProspectPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ err?: string }> }) {
  const { id: raw } = await params;
  const { err } = await searchParams;
  const db = getDb();
  const p = getProspect(db, Number(raw));
  if (!p) notFound();
  const log = activitiesFor(db, p.id);
  const payments = db.prepare("SELECT * FROM payments WHERE prospect_id=? ORDER BY received_on DESC").all(p.id) as {
    id: number; amount: number; currency: string; amount_usd: number; kind: string; received_on: string; method: string;
  }[];
  const paid = paidOneTime(db, p.id);
  const touches = log.filter((a) => a.type === "sent").length;

  const ctx = { owner: site.owner, demoUrl: site.demoUrl, portfolioUrl: site.portfolioUrl, paymentInfo: process.env.PAYMENT_INSTRUCTIONS };
  const drafts = TEMPLATES.map((t) => {
    const d = render(t.id, p, ctx);
    const href =
      t.channel === "whatsapp" ? waHref(p.whatsapp, d.body)
      : t.channel === "email" ? mailHref(p.email, d)
      : t.channel === "instagram" && p.instagram ? `https://instagram.com/${p.instagram.replace(/^@|https?:\/\/(www\.)?instagram\.com\//g, "")}`
      : t.channel === "linkedin" ? p.linkedin
      : "";
    return { id: t.id, label: t.label, channel: t.channel, subject: d.subject, body: d.body, href };
  });

  return (
    <>
      <p className="small" style={{ marginTop: 16 }}><a href="/crm/prospects">← Prospects</a></p>
      <h1>
        {p.business}{" "}
        <span className="pill">{stageLabel(p.stage)}</span>
        {p.temperature === "warm" && <span className="pill warm" style={{ marginLeft: 6 }}>warm</span>}
        {p.opted_out ? <span className="pill" style={{ marginLeft: 6 }}>opted out: do not contact</span> : null}
      </h1>
      <p className="muted small">
        {[p.industry, p.location, p.contact_person].filter(Boolean).join(" · ")}
        {p.website && <> · <a href={p.website.startsWith("http") ? p.website : `https://${p.website}`} target="_blank" rel="noreferrer">website ↗</a></>}
        {" "}· touches sent: {touches} · last contact: {p.last_contact ?? "never"} · next follow-up: {p.next_followup ?? "none"}
      </p>
      {err && <p className="err" role="alert" style={{ marginTop: 10 }}>{err}</p>}
      {p.opportunity && <p style={{ marginTop: 10 }}><b>Opportunity:</b> {p.opportunity}</p>}
      {p.why_help && <p className="muted"><b>Why we fit:</b> {p.why_help}</p>}

      <div className="two">
        <div>
          <h2>Messages</h2>
          {p.offer !== "booking-funnel" && !p.opted_out && (
            <p className="small" style={{ marginBottom: 8 }}>
              <span className="pill due">note</span> These templates pitch the booking-funnel offer. For {p.offer} prospects, use the offer&apos;s own messages (see notes) and still click “Mark sent” here.
            </p>
          )}
          {p.opted_out ? (
            <div className="panel">This business asked not to be contacted. Drafts are hidden.</div>
          ) : (
            <Drafts
              drafts={drafts}
              initial={
                p.stage === "contacted" ? "followup"
                : p.stage === "proposal" ? "proposal_followup"
                : p.stage === "won" || p.stage === "payment_pending" ? "deposit"
                : p.stage === "delivered" || p.stage === "paid" ? "referral"
                : "whatsapp"
              }
              actForm={
                <div className="actions">
                  <Act id={p.id} type="drafted" label="Mark prepared"><input type="hidden" name="channel" value="draft" /></Act>
                  <Act id={p.id} type="sent" label="Mark sent ✓" cls="accent"><input type="hidden" name="channel" value="manual" /></Act>
                </div>
              }
            />
          )}

          <h2>Deal</h2>
          <div className="panel" style={{ display: "grid", gap: 12 }}>
            <Act id={p.id} type="replied" label="They replied">
              <input name="note" placeholder="What did they say?" style={{ flex: 1, minWidth: 180 }} />
            </Act>
            <Act id={p.id} type="meeting" label="Meeting booked">
              <input name="date" type="date" defaultValue={today()} style={{ width: 170 }} />
            </Act>
            <Act id={p.id} type="proposal" label="Proposal sent">
              <select name="pkg" style={{ width: "auto" }}>
                {PACKAGES.map((k) => <option key={k.id} value={k.id}>{k.name} (${k.usd})</option>)}
              </select>
            </Act>
            <Act id={p.id} type="won" label="Won (signed)" cls="accent">
              <input name="contract_value_usd" type="number" min="1" placeholder="Price USD" style={{ width: 120 }} defaultValue={p.contract_value_usd || p.est_value_usd || ""} />
              <input name="monthly_value_usd" type="number" min="0" placeholder="Monthly USD" style={{ width: 130 }} defaultValue={p.monthly_value_usd || ""} />
            </Act>
            <div className="actions">
              <Act id={p.id} type="delivered" label="Delivered" />
              <Act id={p.id} type="lost" label="Lost"><input name="note" placeholder="Why?" style={{ width: 140 }} /></Act>
              <Act id={p.id} type="optout" label="Asked not to be contacted" />
            </div>
            <div className="actions">
              <a className="btn ghost sm" href={`/crm/prospects/${p.id}/proposal`} target="_blank">Proposal ↗</a>
              <a className="btn ghost sm" href={`/crm/prospects/${p.id}/invoice`} target="_blank">Invoice / receipt ↗</a>
            </div>
            <p className="small muted">“Won” records a signed deal. It only becomes revenue when you record a payment below.</p>
          </div>

          <h2>Payments received</h2>
          <div className="panel">
            <p className="small" style={{ marginBottom: 10 }}>
              Signed ${p.contract_value_usd} · collected (one-time) ${paid} · balance ${Math.max(0, p.contract_value_usd - paid)}
              {p.monthly_value_usd ? ` · retainer $${p.monthly_value_usd}/mo` : ""}
            </p>
            {payments.map((x) => (
              <p key={x.id} className="small mono">{x.received_on} · {x.amount} {x.currency} (${x.amount_usd}) · {x.kind} {x.method && `· ${x.method}`}</p>
            ))}
            <form action={addPayment} className="actions" style={{ marginTop: 10 }}>
              <input type="hidden" name="prospect_id" value={p.id} />
              <input type="hidden" name="from" value={`/crm/prospects/${p.id}`} />
              <input name="amount" type="number" step="0.01" min="0.01" placeholder="Amount" required style={{ width: 110 }} />
              <select name="currency" defaultValue="EGP" style={{ width: "auto" }}>{CURRENCIES.map((c) => <option key={c}>{c}</option>)}</select>
              <select name="kind" defaultValue="deposit" style={{ width: "auto" }}>
                <option value="deposit">Deposit</option><option value="balance">Balance</option><option value="one-time">Full payment</option><option value="retainer">Retainer</option>
              </select>
              <input name="method" placeholder="InstaPay, bank…" style={{ width: 130 }} />
              <input name="received_on" type="date" defaultValue={today()} required style={{ width: 160 }} />
              <button className="btn accent sm">Record money received</button>
            </form>
          </div>
        </div>

        <div>
          <h2>History</h2>
          <div className="panel">
            <form action={act} className="actions" style={{ marginBottom: 10 }}>
              <input type="hidden" name="id" value={p.id} />
              <input type="hidden" name="type" value="note" />
              <input name="note" placeholder="Add a note" required style={{ flex: 1 }} />
              <button className="btn ghost sm">Add</button>
            </form>
            <ul className="tasks small">
              {log.map((a) => (
                <li key={a.id}><span className="mono muted">{a.on_date}</span> <b>{a.type}</b> {a.note}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <h2>Edit details</h2>
      <ProspectForm p={p} />
    </>
  );
}
