import { notFound } from "next/navigation";
import { site } from "@/lib/config";
import { getDb } from "@/lib/db";
import { activitiesFor, getProspect, paidOneTime, today } from "@/lib/pipeline";

export default async function Invoice({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = getDb();
  const p = getProspect(db, Number(id));
  if (!p) notFound();
  const payments = db
    .prepare("SELECT * FROM payments WHERE prospect_id=? AND kind!='retainer' ORDER BY received_on")
    .all(p.id) as { id: number; amount: number; currency: string; amount_usd: number; received_on: string; kind: string; method: string }[];
  const paid = paidOneTime(db, p.id);
  const balance = Math.max(0, Math.round((p.contract_value_usd - paid) * 100) / 100);
  const won = activitiesFor(db, p.id).find((a) => a.type === "won");
  const number = `INV-${(won?.on_date ?? today()).slice(0, 4)}-${String(p.id).padStart(4, "0")}`;

  if (!p.contract_value_usd)
    return <article className="doc"><h1>No signed price yet</h1><p className="muted">Mark the deal as Won with the agreed price first.</p></article>;

  return (
    <>
      <div className="no-print"><a className="btn sm" href="#" data-print>Print / Save PDF (⌘P)</a></div>
      <article className="doc">
        <div style={{ display: "flex", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
          <div>
            <h1>{balance > 0 ? "Invoice" : "Receipt"}</h1>
            <p className="muted">{number} · issued {today()}</p>
          </div>
          <div style={{ textAlign: "right" }}>
            <b>{site.owner}</b>
            <p className="muted">Cairo, Egypt · +{site.whatsapp}</p>
          </div>
        </div>
        <h2>Billed to</h2>
        <p>{p.business}{p.contact_person && ` · ${p.contact_person}`}</p>
        <h2>Work</h2>
        <table>
          <tbody>
            <tr><td>Agreed project price{won?.on_date ? ` (agreed ${won.on_date})` : ""}</td><td style={{ textAlign: "right" }}>${p.contract_value_usd.toFixed(2)}</td></tr>
            {payments.map((x) => (
              <tr key={x.id}>
                <td className="muted">Received {x.received_on} · {x.kind}{x.method && ` · ${x.method}`} · {x.amount} {x.currency}</td>
                <td style={{ textAlign: "right" }}>−${x.amount_usd.toFixed(2)}</td>
              </tr>
            ))}
            <tr><td><b>Balance due</b></td><td style={{ textAlign: "right" }}><b>${balance.toFixed(2)}</b></td></tr>
          </tbody>
        </table>
        {balance > 0 && (
          <>
            <h2>How to pay</h2>
            <p>{process.env.PAYMENT_INSTRUCTIONS || "Bank transfer, InstaPay or Wise. Details sent on WhatsApp."}</p>
            <p className="muted" style={{ marginTop: 6 }}>EGP payments are converted at the rate agreed on WhatsApp on the day of payment.</p>
          </>
        )}
        <p className="muted" style={{ marginTop: 28 }}>Thank you for your business.</p>
      </article>
      <script dangerouslySetInnerHTML={{ __html: `document.querySelector('[data-print]')?.addEventListener('click',e=>{e.preventDefault();print()})` }} />
    </>
  );
}
