import { CURRENCIES, fxRates } from "@/lib/config";
import { getDb } from "@/lib/db";
import { metrics, today } from "@/lib/pipeline";
import { addExpense, addPayment, deleteRow } from "../actions";

type Pay = { id: number; amount: number; currency: string; amount_usd: number; kind: string; method: string; received_on: string; note: string; business: string | null };
type Exp = { id: number; amount: number; currency: string; amount_usd: number; category: string; spent_on: string; note: string };

function Del({ table, id }: { table: string; id: number }) {
  return (
    <form action={deleteRow}>
      <input type="hidden" name="table" value={table} />
      <input type="hidden" name="id" value={id} />
      <button className="btn ghost sm" aria-label="Delete entry">Delete</button>
    </form>
  );
}

export default async function Money({ searchParams }: { searchParams: Promise<{ err?: string }> }) {
  const { err } = await searchParams;
  const db = getDb();
  const m = metrics(db);
  const pays = db.prepare("SELECT pa.*, pr.business FROM payments pa LEFT JOIN prospects pr ON pr.id=pa.prospect_id ORDER BY received_on DESC, pa.id DESC").all() as Pay[];
  const exps = db.prepare("SELECT * FROM expenses ORDER BY spent_on DESC, id DESC").all() as Exp[];
  const clients = db.prepare("SELECT id, business FROM prospects WHERE stage IN ('won','payment_pending','paid','delivered') ORDER BY business").all() as { id: number; business: string }[];
  const fx = fxRates();

  return (
    <>
      <h1>Money</h1>
      <p className="muted">Cash is counted only from payments you record here or on a prospect. FX: 1 USD = {fx.EGP} EGP · {fx.SAR} SAR · {fx.AED} AED · {fx.EUR} EUR (edit in .env.local).</p>
      {err && <p className="err" role="alert" style={{ marginTop: 10 }}>{err}</p>}
      <div className="kpis" style={{ marginTop: 16 }}>
        <div className="kpi cash"><div className="l">Collected this month</div><div className="v">${m.cash.month}</div></div>
        <div className="kpi"><div className="l">Expenses this month</div><div className="v">${m.expenses.month}</div></div>
        <div className="kpi"><div className="l">Net this month</div><div className="v">${m.net.month}</div></div>
        <div className="kpi"><div className="l">Outstanding</div><div className="v">${m.outstanding}</div></div>
      </div>

      <div className="two">
        <div>
          <h2>Payments received</h2>
          <form action={addPayment} className="panel actions" style={{ marginBottom: 12 }}>
            <input type="hidden" name="from" value="/crm/money" />
            <select name="prospect_id" defaultValue="" style={{ width: "auto" }}>
              <option value="">No client (other income)</option>
              {clients.map((c) => <option key={c.id} value={c.id}>{c.business}</option>)}
            </select>
            <input name="amount" type="number" step="0.01" min="0.01" placeholder="Amount" required style={{ width: 110 }} />
            <select name="currency" defaultValue="EGP" style={{ width: "auto" }}>{CURRENCIES.map((c) => <option key={c}>{c}</option>)}</select>
            <select name="kind" defaultValue="one-time" style={{ width: "auto" }}>
              <option value="deposit">Deposit</option><option value="balance">Balance</option><option value="one-time">Full payment</option><option value="retainer">Retainer</option>
            </select>
            <input name="method" placeholder="Method" style={{ width: 110 }} />
            <input name="received_on" type="date" defaultValue={today()} required style={{ width: 160 }} />
            <input name="note" placeholder="Note" style={{ width: 140 }} />
            <button className="btn accent sm">Record</button>
          </form>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Date</th><th>From</th><th>Amount</th><th>USD</th><th>Kind</th><th></th></tr></thead>
              <tbody>
                {pays.map((x) => (
                  <tr key={x.id}>
                    <td className="mono">{x.received_on}</td><td>{x.business ?? x.note ?? "-"}</td>
                    <td className="mono">{x.amount} {x.currency}</td><td className="mono">${x.amount_usd}</td><td>{x.kind}</td>
                    <td><Del table="payments" id={x.id} /></td>
                  </tr>
                ))}
                {!pays.length && <tr><td colSpan={6} className="muted">No payments yet. The first one is the goal.</td></tr>}
              </tbody>
            </table>
          </div>
          <p className="small muted" style={{ marginTop: 6 }}>Deleting a payment doesn&apos;t move the deal stage back; fix the stage on the prospect if needed.</p>
        </div>
        <div>
          <h2>Expenses</h2>
          <form action={addExpense} className="panel actions" style={{ marginBottom: 12 }}>
            <input name="amount" type="number" step="0.01" min="0.01" placeholder="Amount" required style={{ width: 100 }} />
            <select name="currency" defaultValue="EGP" style={{ width: "auto" }}>{CURRENCIES.map((c) => <option key={c}>{c}</option>)}</select>
            <input name="category" placeholder="Domain, ads, tools…" style={{ width: 150 }} />
            <input name="spent_on" type="date" defaultValue={today()} required style={{ width: 160 }} />
            <input name="note" placeholder="Note" style={{ width: 120 }} />
            <button className="btn ghost sm">Add expense</button>
          </form>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Date</th><th>Category</th><th>Amount</th><th>USD</th><th></th></tr></thead>
              <tbody>
                {exps.map((x) => (
                  <tr key={x.id}>
                    <td className="mono">{x.spent_on}</td><td>{x.category}{x.note && <span className="muted"> · {x.note}</span>}</td>
                    <td className="mono">{x.amount} {x.currency}</td><td className="mono">${x.amount_usd}</td>
                    <td><Del table="expenses" id={x.id} /></td>
                  </tr>
                ))}
                {!exps.length && <tr><td colSpan={5} className="muted">No expenses logged.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}
