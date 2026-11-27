"use client";

import { useState } from "react";
import { PACKAGES } from "@/lib/offer";
import { track } from "@/lib/track";

type Props = { whatsapp: string };

export function LeadForm({ whatsapp }: Props) {
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [error, setError] = useState("");
  const [waUrl, setWaUrl] = useState("");
  const [saved, setSaved] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const body = Object.fromEntries(fd.entries()) as Record<string, string | boolean>;
    body.consent = fd.get("consent") === "on";
    setState("sending");
    setError("");

    const pkgName = PACKAGES.find((p) => p.id === body.package)?.name ?? "not sure yet";
    const text =
      `Hi, I'm ${body.name} from ${body.business}. I'm interested in: ${pkgName}.` +
      (body.website ? `\nOur site: ${body.website}` : "") +
      (body.message ? `\n${body.message}` : "");
    const wa = `https://wa.me/${whatsapp}?text=${encodeURIComponent(text)}`;

    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setState("error");
        setError(data.error || "Something went wrong. Please message me on WhatsApp instead.");
        return;
      }
      track("Lead", { package: String(body.package) });
      setSaved(Boolean(data.stored || data.forwarded));
      setWaUrl(wa);
      setState("done");
    } catch {
      setState("error");
      setError("Couldn't reach the server. Please message me on WhatsApp instead.");
      setWaUrl(wa);
    }
  }

  if (state === "done")
    return (
      <div className="card" role="status">
        <h3>{saved ? "Thanks, I've got your details." : "One last step"}</h3>
        <p style={{ margin: "8px 0 18px" }}>
          {saved
            ? "I reply within a few hours (Cairo time). For the fastest answer, send the same message on WhatsApp:"
            : "Tap below to send your details to me on WhatsApp. The message is already written for you."}
        </p>
        <a className="btn wa" href={waUrl} target="_blank" rel="noreferrer" onClick={() => track("WhatsApp", { from: "form" })}>
          Open WhatsApp
        </a>
      </div>
    );

  return (
    <form className="card" onSubmit={submit} noValidate>
      <div className="grid2">
        <div className="field">
          <label htmlFor="name">Your name</label>
          <input id="name" name="name" required autoComplete="name" />
        </div>
        <div className="field">
          <label htmlFor="business">Business</label>
          <input id="business" name="business" required autoComplete="organization" />
        </div>
        <div className="field">
          <label htmlFor="whatsapp">WhatsApp (with country code)</label>
          <input id="whatsapp" name="whatsapp" required inputMode="tel" placeholder="+20 1xx xxx xxxx" autoComplete="tel" />
        </div>
        <div className="field">
          <label htmlFor="email">Email (optional)</label>
          <input id="email" name="email" type="email" autoComplete="email" />
        </div>
      </div>
      <div className="field">
        <label htmlFor="website">Current website or Instagram (optional)</label>
        <input id="website" name="website" placeholder="https://" />
      </div>
      <div className="field">
        <label htmlFor="package">What are you interested in?</label>
        <select id="package" name="package" defaultValue="not-sure">
          <option value="not-sure">Not sure yet</option>
          {PACKAGES.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} (from ${p.usd})
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor="message">Anything I should know? (optional)</label>
        <textarea id="message" name="message" placeholder="Which trips you sell, languages, when you want to launch…" />
      </div>
      <div className="hp" aria-hidden="true">
        <label htmlFor="company_url">Leave this empty</label>
        <input id="company_url" name="company_url" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="field" style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
        <input id="consent" name="consent" type="checkbox" required />
        <label htmlFor="consent" style={{ fontWeight: 400, fontSize: 14, margin: 0 }}>
          I agree to be contacted on WhatsApp or email about this request. Details in the{" "}
          <a href="/privacy">privacy notice</a>.
        </label>
      </div>
      {error && <p className="err" role="alert" style={{ marginBottom: 12 }}>{error}</p>}
      <div className="cta-row">
        <button className="btn accent" disabled={state === "sending"}>
          {state === "sending" ? "Sending…" : "Send my details"}
        </button>
        {waUrl && (
          <a className="btn wa" href={waUrl} target="_blank" rel="noreferrer">
            WhatsApp instead
          </a>
        )}
      </div>
    </form>
  );
}
