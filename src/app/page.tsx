import { LeadForm } from "@/components/LeadForm";
import { site, waLink } from "@/lib/config";
import { OFFER, PACKAGES, RETAINERS, TERMS } from "@/lib/offer";

// Only real, live work. Each card links to the site so a visitor can check it.
const WORK = [
  {
    name: "Dahabiyat",
    url: "https://www.dahabiyat.com/en",
    img: "/work/dahabiyat-d.webp",
    status: "Live",
    what: "Booking site for a four-boat Nile fleet: 5 languages, departure schedule, AI chat, WhatsApp booking.",
  },
  {
    name: "Azhar Dahabiya",
    url: "https://dahabiyatours.com",
    img: "/work/azhar-d.webp",
    status: "Live",
    what: "Single-boat site with an interactive deck plan, guest reviews, FAQ and an enquiry form with WhatsApp fallback.",
  },
  {
    name: "Alta Vida Tours",
    url: "https://altavidatours.com",
    img: "/work/altavida-d.webp",
    status: "Live",
    what: "Private-travel site for Egypt, Jordan and Dubai: 32 tours with day-by-day itineraries, 5 languages.",
  },
  {
    name: "Lumi Dental Clinic",
    url: "https://lumi-dental-lime.vercel.app",
    img: "/work/lumi-d.webp",
    status: "Live",
    what: "Outside travel, same idea: English/Arabic booking site where visitors book on WhatsApp.",
  },
];

const PROBLEMS = [
  {
    t: "The site breaks on a phone",
    d: "Most guests find you on Instagram or Google from their phone. If the page is slow or the menu doesn't open, they go back to the search results.",
  },
  {
    t: "There's no obvious way to book",
    d: "A contact page with a form nobody answers isn't a booking flow. Guests want to see the trip, the price range and one button to ask.",
  },
  {
    t: "Enquiries arrive while you sleep",
    d: "European guests write in their evening. Whoever answers first, with the right details, usually gets the booking.",
  },
];

const STEPS = [
  { t: "15-minute call", d: "Which trips you sell, who buys them and where enquiries come from today." },
  { t: "Fixed quote", d: "One clear price and date. 50% deposit to start." },
  { t: "First version in days", d: "Built from your photos and itineraries. You review it on your phone." },
  { t: "Live and handed over", d: "On your domain, WhatsApp button tested, analytics on, and you get the logins." },
];

const FAQ = [
  {
    q: "I already have a website. Do I need a new one?",
    a: "Not always. Often the quickest win is one strong page per best-selling trip, linked from your Instagram bio and ads. That's what the 72-hour Trip Page is for.",
  },
  {
    q: "How does payment work?",
    a: "A fixed price agreed before work starts. 50% deposit, 50% on delivery before it goes live on your domain. Bank transfer, InstaPay or Wise.",
  },
  {
    q: "Who owns the site?",
    a: "You own your domain, photos and text. Hosting is either on your account or on my care plan, and the code is handed over on request.",
  },
  {
    q: "Which languages can you do?",
    a: "English and Arabic, plus Italian, French, Spanish, German or Portuguese, written with AI and checked for travel vocabulary. A native speaker review is recommended for big markets.",
  },
  {
    q: "What does the AI assistant actually do?",
    a: "It answers guests from facts you give it (itineraries, inclusions, sailing dates), collects their dates, group size and nationality, and hands the conversation to you. It doesn't invent prices and doesn't take payments.",
  },
  {
    q: "Can I edit the site myself later?",
    a: "Small edits are included in the care plan. If you'd rather edit yourself, tell me at the start and I'll set the site up for that.",
  },
];

export default function Home() {
  const wa = waLink("Hi Ali, I'd like to talk about a booking website for my business.");
  const call = site.calendarUrl || waLink("Hi Ali, I'd like to book a 15-minute call. Times that suit me: ");
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: `${site.owner}: booking websites for tour operators`,
    url: site.url,
    areaServed: ["EG", "SA", "AE", "QA", "KW", "BH", "OM"],
    serviceType: "Website design and development",
    founder: { "@type": "Person", name: site.owner },
    makesOffer: PACKAGES.map((p) => ({
      "@type": "Offer",
      name: p.name,
      price: p.usd,
      priceCurrency: "USD",
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <header className="wrap nav">
        <a className="brand" href="/">{site.owner}</a>
        <nav className="nav-links" aria-label="Main">
          <a href="#work">Work</a>
          <a href="#packages">Packages</a>
          <a href="#faq">FAQ</a>
          <a href="#contact">Contact</a>
        </nav>
        <a className="btn wa sm" href={wa} target="_blank" rel="noreferrer">WhatsApp</a>
      </header>

      <main>
        <section className="wrap hero">
          <div>
            <p className="eyebrow">For tour operators · Nile boats · boutique hotels</p>
            <h1>{OFFER.promise}</h1>
            <p className="lead">
              I build fast, mobile-first booking websites for travel businesses in Egypt, with a WhatsApp button that
              actually gets pressed, and optional AI replies for enquiries that arrive at 2 a.m.
            </p>
            <div className="cta-row">
              <a className="btn wa" href={wa} target="_blank" rel="noreferrer">Message me on WhatsApp</a>
              <a className="btn ghost" href="#packages">See packages</a>
            </div>
            <p className="hero-note">Start small: one trip page, live in 72 hours, from ${PACKAGES[0].usd}.</p>
          </div>
          <div className="shots" aria-hidden="true">
            <img className="d" src="/work/dahabiyat-d.webp" alt="" width={1440} height={900} />
            <img className="m" src="/work/dahabiyat-m.webp" alt="" width={390} height={844} />
          </div>
        </section>

        <section className="block">
          <div className="wrap">
            <h2>Most travel sites lose the guest before they ask a question.</h2>
            <div className="cards c3">
              {PROBLEMS.map((p, i) => (
                <div className="card" key={p.t}>
                  <p className="num">0{i + 1}</p>
                  <h3>{p.t}</h3>
                  <p>{p.d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="block" id="work">
          <div className="wrap">
            <h2>Sites I&apos;ve built that are live today</h2>
            <p className="sub">
              Click any of them and try it on your phone. No invented results here: what you can check is the site
              itself.
            </p>
            <div className="work">
              {WORK.map((w) => (
                <a key={w.name} href={w.url} target="_blank" rel="noreferrer">
                  <figure>
                    <img src={w.img} alt={`${w.name} website homepage`} loading="lazy" width={1440} height={900} />
                    <figcaption>
                      <span className="status">{w.status}</span>
                      <b>{w.name} ↗</b>
                      <span>{w.what}</span>
                    </figcaption>
                  </figure>
                </a>
              ))}
            </div>
            <div className="card" style={{ marginTop: 20 }}>
              <span className="status">Demo · sample operators</span>
              <h3 style={{ marginTop: 8 }}>AI booking assistant</h3>
              <p>
                Chat with it as if you were a guest. It answers from the operator&apos;s own facts and fills in a lead card
                as you type. The operators in the demo are samples.
              </p>
              <a className="btn ghost sm" style={{ marginTop: 14 }} href={site.demoUrl} target="_blank" rel="noreferrer">
                Try the demo ↗
              </a>
            </div>
          </div>
        </section>

        <section className="block" id="packages">
          <div className="wrap">
            <h2>Packages</h2>
            <p className="sub">Fixed prices. Prices in EGP for Egypt-based businesses, USD for everyone else.</p>
            <div className="cards c4">
              {PACKAGES.map((p) => (
                <div className={`card pkg${p.featured ? " featured" : ""}`} key={p.id}>
                  {p.id === "pilot" && <span className="tag">Low-risk start</span>}
                  {p.featured && <span className="tag">Most chosen</span>}
                  <h3>{p.name}</h3>
                  <p className="small">{p.forWho}</p>
                  <p className="price">
                    ${p.usd} <small>· EGP {p.egp.toLocaleString("en-US")}</small>
                  </p>
                  <p className="small muted">Delivery: {p.days}</p>
                  <ul>
                    {p.includes.map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                  <a
                    className={`btn ${p.featured ? "accent" : "ghost"}`}
                    href={waLink(`Hi Ali, I'm interested in the ${p.name} ($${p.usd}). My business is: `)}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Ask about this
                  </a>
                </div>
              ))}
            </div>
            <div className="retainers">
              {RETAINERS.map((r) => (
                <div className="retainer" key={r.id}>
                  <b>
                    {r.name}: ${r.usd}/month <span className="muted small">(EGP {r.egp.toLocaleString("en-US")})</span>
                  </b>
                  <span className="muted">{r.what}</span>
                </div>
              ))}
            </div>
            <ul className="muted small" style={{ marginTop: 20, paddingLeft: 18 }}>
              {TERMS.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
        </section>

        <section className="block">
          <div className="wrap">
            <h2>How it works</h2>
            <div className="cards c4">
              {STEPS.map((s, i) => (
                <div className="card" key={s.t}>
                  <p className="num">Step {i + 1}</p>
                  <h3>{s.t}</h3>
                  <p>{s.d}</p>
                </div>
              ))}
            </div>
            <div className="cta-row" style={{ marginTop: 24 }}>
              <a className="btn accent" href={call} target="_blank" rel="noreferrer">Book a free 15-minute call</a>
            </div>
          </div>
        </section>

        <section className="block faq" id="faq">
          <div className="wrap" style={{ maxWidth: 820 }}>
            <h2>Questions</h2>
            <div style={{ marginTop: 20 }}>
              {FAQ.map((f) => (
                <details key={f.q}>
                  <summary>{f.q}</summary>
                  <p>{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="block" id="contact">
          <div className="wrap contact">
            <div>
              <h2>Tell me about your trips</h2>
              <p className="sub">
                Send your details and I&apos;ll reply with an honest view of what would help most, even if that&apos;s
                “your current site is fine, fix these two things”.
              </p>
              <div className="cta-row" style={{ marginTop: 24 }}>
                <a className="btn wa" href={wa} target="_blank" rel="noreferrer">WhatsApp: +{site.whatsapp}</a>
              </div>
              {site.email && (
                <p className="muted" style={{ marginTop: 14 }}>
                  Or email <a href={`mailto:${site.email}`}>{site.email}</a>
                </p>
              )}
              <p className="muted small" style={{ marginTop: 14 }}>
                More of my work, including ads and video: <a href={site.portfolioUrl}>{site.portfolioUrl.replace("https://", "")}</a>
              </p>
            </div>
            <LeadForm whatsapp={site.whatsapp} />
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="wrap">
          © {new Date().getFullYear()} {site.owner} · Cairo, Egypt · <a href="/privacy">Privacy notice</a>
        </div>
      </footer>
      <a className="btn wa wa-float" href={wa} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp">
        WhatsApp
      </a>
    </>
  );
}
