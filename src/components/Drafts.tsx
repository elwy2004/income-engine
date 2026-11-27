"use client";

import { useState } from "react";

type D = { id: string; label: string; channel: string; subject?: string; body: string; href: string };

// Shows the drafts and opens the chat/email app pre-filled. You press send yourself;
// then click "Mark sent" so the CRM records it and schedules the follow-up.
export function Drafts({ drafts, actForm, initial = "whatsapp" }: { drafts: D[]; actForm: React.ReactNode; initial?: string }) {
  const [i, setI] = useState(Math.max(0, drafts.findIndex((x) => x.id === initial)));
  const [copied, setCopied] = useState(false);
  const d = drafts[i];

  async function copy() {
    try {
      await navigator.clipboard.writeText((d.subject ? `Subject: ${d.subject}\n\n` : "") + d.body);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="panel">
      <div className="field">
        <label htmlFor="tpl">Template</label>
        <select id="tpl" value={i} onChange={(e) => setI(Number(e.target.value))}>
          {drafts.map((x, n) => (
            <option key={x.id} value={n}>{x.label}</option>
          ))}
        </select>
      </div>
      {d.subject && <p className="small" style={{ marginBottom: 6 }}><b>Subject:</b> {d.subject}</p>}
      <div className="draft">{d.body}</div>
      <p className="small muted" style={{ margin: "8px 0" }}>Edit freely in the app before sending. Personal lines come only from what you wrote on this prospect.</p>
      <div className="actions">
        <button type="button" className="btn ghost sm" onClick={copy}>{copied ? "Copied ✓" : "Copy"}</button>
        {d.href ? (
          <a className={`btn sm ${d.channel === "whatsapp" ? "wa" : "ghost"}`} href={d.href} target="_blank" rel="noreferrer">
            Open {d.channel === "email" ? "email" : d.channel === "whatsapp" ? "WhatsApp" : d.channel} ↗
          </a>
        ) : (
          <span className="small muted" style={{ alignSelf: "center" }}>No {d.channel} contact saved: copy and paste.</span>
        )}
      </div>
      <div style={{ marginTop: 12 }} data-channel={d.channel}>
        {actForm}
      </div>
    </div>
  );
}
