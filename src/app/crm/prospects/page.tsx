import { ProspectForm } from "@/components/ProspectForm";
import { getDb } from "@/lib/db";
import { listProspects, STAGES, stageLabel, today } from "@/lib/pipeline";

type SP = Promise<{ stage?: string; q?: string; offer?: string; new?: string; err?: string }>;

export default async function Prospects({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const rows = listProspects(getDb(), { stage: sp.stage, q: sp.q, offer: sp.offer });
  const on = today();
  return (
    <>
      <h1>Prospects</h1>
      <form className="filters">
        <input name="q" placeholder="Search name, place, notes" defaultValue={sp.q} />
        <select name="stage" defaultValue={sp.stage ?? ""}>
          <option value="">All stages</option>
          {STAGES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
        </select>
        <select name="offer" defaultValue={sp.offer ?? ""}>
          <option value="">All offers</option>
          <option value="booking-funnel">Booking funnel</option>
          <option value="content">Content</option>
          <option value="high-ticket">High-ticket</option>
          <option value="salla-ads">Salla ads</option>
        </select>
        <button className="btn ghost sm">Filter</button>
      </form>
      <p className="small muted">{rows.length} prospects · sorted by next follow-up</p>
      <div className="table-wrap" style={{ marginTop: 8 }}>
        <table>
          <thead>
            <tr>
              <th>Business</th><th>Stage</th><th>Next follow-up</th><th>Last contact</th><th>Est.</th><th>Collected</th><th>Offer</th><th>Location</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => {
              const due = p.next_followup && p.next_followup <= on;
              return (
                <tr key={p.id}>
                  <td>
                    <a href={`/crm/prospects/${p.id}`}>{p.business}</a>
                    {p.temperature === "warm" && <span className="pill warm" style={{ marginLeft: 6 }}>warm</span>}
                    {p.opted_out ? <span className="pill" style={{ marginLeft: 6 }}>opted out</span> : null}
                  </td>
                  <td><span className={`pill${["paid", "delivered"].includes(p.stage) ? " good" : ""}`}>{stageLabel(p.stage)}</span></td>
                  <td>{p.next_followup ? <span className={due ? "pill due" : "mono"}>{p.next_followup}</span> : <span className="muted">-</span>}</td>
                  <td className="mono">{p.last_contact ?? "-"}</td>
                  <td className="mono">${p.est_value_usd}</td>
                  <td className="mono">{p.collected ? `$${p.collected}` : "-"}</td>
                  <td className="small">{p.offer}</td>
                  <td className="small">{p.location}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <h2 id="add">Add a prospect</h2>
      <p className="small muted" style={{ marginBottom: 12 }}>
        Only public business contact details (from their website, Google Maps listing or business profile). Never personal numbers scraped from elsewhere.
      </p>
      {sp.err && <p className="err" role="alert" style={{ marginBottom: 12 }}>{sp.err}</p>}
      <ProspectForm />
    </>
  );
}
