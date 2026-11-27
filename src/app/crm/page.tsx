import { fxRates } from "@/lib/config";
import { getDb } from "@/lib/db";
import { coach, DAILY_TARGETS, stageLabel } from "@/lib/pipeline";

function usd(n: number) {
  return `$${Math.round(n).toLocaleString("en-US")}`;
}

export default async function Today() {
  const db = getDb();
  const c = coach(db);
  const m = c.metrics;
  const egp = fxRates().EGP;
  const top = c.tasks[0];

  const activity = [
    { l: "Prospects researched", v: m.today.researched, t: DAILY_TARGETS.researched },
    { l: "Messages prepared", v: m.today.drafted, t: DAILY_TARGETS.drafted },
    { l: "Messages sent", v: m.today.sent, t: DAILY_TARGETS.sent },
    { l: "Replies received", v: m.today.replied },
    { l: "Meetings booked", v: m.today.meeting },
    { l: "Proposals sent", v: m.today.proposal, t: DAILY_TARGETS.proposal },
    { l: "Deals won", v: m.today.won },
  ];
  const dueCount = c.answers.overdue.length;

  const checklist = [
    { done: false, label: `Reply to every new reply within 1 hour`, n: c.tasks.filter((t) => t.kind === "reply").length },
    { done: dueCount === 0, label: `Send all due follow-ups`, n: dueCount },
    { done: m.today.sent >= DAILY_TARGETS.sent, label: `Send ${DAILY_TARGETS.sent} personal first messages`, n: m.today.sent },
    { done: m.today.researched >= DAILY_TARGETS.researched, label: `Research ${DAILY_TARGETS.researched} new qualified prospects`, n: m.today.researched },
    { done: c.tasks.every((t) => t.kind !== "collect"), label: "Chase every unpaid deposit or balance", n: c.tasks.filter((t) => t.kind === "collect").length },
    { done: m.today.proposal >= 1 || !c.tasks.some((t) => t.kind === "meeting"), label: "Turn every call into a proposal the same day", n: m.today.proposal },
  ];

  return (
    <>
      <h1>Today · {m.on}</h1>
      <p className="muted">Every number here comes from what you&apos;ve logged. Nothing is estimated except where it says “projected”.</p>

      <div className="focus">
        <div className="k">Single most important action</div>
        <p>
          {top?.prospect ? <a href={`/crm/prospects/${top.prospect.id}`}>{top.title}</a> : top?.title ?? c.answers.mostImportant}
        </p>
        {top && <div style={{ opacity: 0.8, marginTop: 6, fontSize: 14 }}>{top.why}</div>}
      </div>

      <h2>Cash</h2>
      <div className="kpis k6">
        <div className="kpi cash"><div className="l">Collected today</div><div className="v">{usd(m.cash.today)}</div><div className="t">EGP {Math.round(m.cash.today * egp).toLocaleString("en-US")}</div></div>
        <div className="kpi cash"><div className="l">Collected this month</div><div className="v">{usd(m.cash.month)}</div><div className="t">all time {usd(m.cash.all)}</div></div>
        <div className="kpi"><div className="l">Outstanding (signed, unpaid)</div><div className="v">{usd(m.outstanding)}</div><div className="t">signed total {usd(m.signed)}</div></div>
        <div className="kpi"><div className="l">Expenses this month</div><div className="v">{usd(m.expenses.month)}</div></div>
        <div className="kpi"><div className="l">Net cash this month</div><div className="v">{usd(m.net.month)}</div><div className="t">all time {usd(m.net.all)}</div></div>
        <div className="kpi"><div className="l">Signed MRR</div><div className="v">{usd(m.mrr)}</div><div className="t">per month</div></div>
      </div>
      <p className="small muted" style={{ marginTop: 8 }}>
        Projected pipeline (not money): {usd(m.pipeline.raw)} in open deals, about {usd(m.pipeline.weighted)} weighted by stage.
      </p>

      <h2>Activity today</h2>
      <div className="kpis">
        {activity.map((a) => (
          <div key={a.l} className={`kpi${a.t && a.v >= a.t ? " hit" : ""}`}>
            <div className="l">{a.l}</div>
            <div className="v">{a.v}{a.t ? <span className="muted" style={{ fontSize: 14 }}> / {a.t}</span> : null}</div>
          </div>
        ))}
      </div>

      <div className="two" style={{ marginTop: 8 }}>
        <div>
          <h2>Do next ({c.tasks.length})</h2>
          <div className="panel">
            <ol className="tasks">
              {c.tasks.slice(0, 15).map((t, i) => (
                <li key={i}>
                  <span className="pill">{t.kind}</span>
                  <div>
                    {t.prospect ? <a href={`/crm/prospects/${t.prospect.id}`}>{t.title}</a> : <a href="/crm/prospects?new=1#add">{t.title}</a>}
                    {t.prospect?.temperature === "warm" && <span className="pill warm" style={{ marginLeft: 6 }}>warm</span>}
                    <div className="why">{t.why}</div>
                  </div>
                </li>
              ))}
              {!c.tasks.length && <li>Nothing due. Add prospects.</li>}
            </ol>
          </div>
        </div>

        <div>
          <h2>Daily checklist</h2>
          <div className="panel">
            <ul className="tasks">
              {checklist.map((x) => (
                <li key={x.label}>
                  <span aria-hidden>{x.done ? "✅" : "⬜️"}</span>
                  <div>{x.label} <span className="muted small">({x.n})</span></div>
                </li>
              ))}
            </ul>
          </div>

          <h2>Coach</h2>
          <div className="panel small">
            <p><b>What's blocking deals:</b> {c.answers.blocker}</p>
            <p style={{ marginTop: 10 }}><b>Fastest thing to sell and deliver:</b> {c.answers.fastest}</p>
            <p style={{ marginTop: 10 }}><b>Change for tomorrow:</b> {c.answers.change}</p>
            <p style={{ marginTop: 10 }}>
              <b>Contact first:</b>{" "}
              {c.answers.contactFirst.length
                ? c.answers.contactFirst.map((p, i) => (
                    <span key={p.id}>{i > 0 && ", "}<a href={`/crm/prospects/${p.id}`}>{p.business}</a></span>
                  ))
                : "no qualified prospects waiting"}
            </p>
          </div>
        </div>
      </div>

      <h2>Conversion by stage (all time)</h2>
      <div className="panel">
        {m.funnel.map((f) => {
          const max = m.funnel[0].count || 1;
          return (
            <div className="funnel-row" key={f.stage}>
              <span>{f.label}</span>
              <div className="bar"><i style={{ width: `${(f.count / max) * 100}%` }} /></div>
              <span className="mono">
                {f.count}
                {f.conv !== null && <span className="muted"> · {Math.round(f.conv * 100)}%</span>}
              </span>
            </div>
          );
        })}
        <p className="small muted" style={{ marginTop: 10 }}>
          Count = prospects that ever reached the stage; % = share of the previous stage. Now in each stage:{" "}
          {Object.entries(m.byStage).map(([s, n]) => `${stageLabel(s)} ${n}`).join(" · ")}
        </p>
      </div>
    </>
  );
}
