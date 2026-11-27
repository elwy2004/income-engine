import { notFound } from "next/navigation";
import { site } from "@/lib/config";
import { getDb } from "@/lib/db";
import { PACKAGES, RETAINERS, TERMS } from "@/lib/offer";
import { addDays, getProspect, today } from "@/lib/pipeline";

export default async function Proposal({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ pkg?: string }> }) {
  const { id } = await params;
  const sp = await searchParams;
  const p = getProspect(getDb(), Number(id));
  if (!p) notFound();
  const guess = [...PACKAGES].reverse().find((k) => k.usd <= (p.est_value_usd || 550)) ?? PACKAGES[2];
  const k = PACKAGES.find((x) => x.id === sp.pkg) ?? guess;
  const on = today();
  const egp = p.lang === "AR" || /egypt|cairo|luxor|aswan|giza|hurghada|dahab|siwa|fayoum|alex/i.test(p.location);

  return (
    <>
      <div className="no-print">
        {PACKAGES.map((x) => (
          <a key={x.id} className={`btn sm ${x.id === k.id ? "accent" : "ghost"}`} href={`?pkg=${x.id}`}>{x.name}</a>
        ))}
        <a className="btn sm" href="#" data-print>Print / Save PDF (⌘P)</a>
      </div>
      <article className="doc">
        <p className="muted">Proposal · {on} · valid until {addDays(on, 7)}</p>
        <h1 style={{ marginTop: 8 }}>{k.name} for {p.business}</h1>
        <p className="muted" style={{ marginTop: 6 }}>Prepared by {site.owner} · WhatsApp +{site.whatsapp}{site.email ? ` · ${site.email}` : ""}</p>

        <h2>What this solves</h2>
        <p>
          {p.opportunity
            ? `${p.opportunity.replace(/\.$/, "")}. `
            : ""}
          The goal is simple: more guests who find {p.business} online should end up in a WhatsApp conversation about a specific trip.
        </p>

        <h2>What you get</h2>
        <ul>{k.includes.map((x) => <li key={x}>{x}</li>)}</ul>

        <h2>Price and timing</h2>
        <table>
          <tbody>
            <tr><td>{k.name}</td><td style={{ textAlign: "right" }}><b>{egp ? `EGP ${k.egp.toLocaleString("en-US")}` : `$${k.usd}`}</b></td></tr>
            <tr><td>Delivery</td><td style={{ textAlign: "right" }}>{k.days} from deposit and content</td></tr>
            <tr><td>Deposit to start (50%)</td><td style={{ textAlign: "right" }}>{egp ? `EGP ${(k.egp / 2).toLocaleString("en-US")}` : `$${k.usd / 2}`}</td></tr>
          </tbody>
        </table>

        <h2>Optional monthly</h2>
        <ul>{RETAINERS.map((r) => <li key={r.id}><b>{r.name}</b>: {egp ? `EGP ${r.egp.toLocaleString("en-US")}` : `$${r.usd}`}/month. {r.what}</li>)}</ul>

        <h2>What I need from you</h2>
        <ul>
          <li>Your logo, 10–30 photos, and the itinerary or details for each trip</li>
          <li>The WhatsApp number that should receive enquiries</li>
          <li>Domain access (or I&apos;ll help you buy one, about $12/year, paid by you)</li>
        </ul>

        <h2>Terms</h2>
        <ul>{TERMS.map((t) => <li key={t}>{t}</li>)}</ul>

        <h2>Next step</h2>
        <p>Reply “yes” on WhatsApp and I&apos;ll send the deposit details. Work starts the day the deposit arrives.</p>
        {process.env.PAYMENT_INSTRUCTIONS && <p className="muted" style={{ marginTop: 8 }}>Payment: {process.env.PAYMENT_INSTRUCTIONS}</p>}
      </article>
      <script dangerouslySetInnerHTML={{ __html: `document.querySelector('[data-print]')?.addEventListener('click',e=>{e.preventDefault();print()})` }} />
    </>
  );
}
