import { saveProspect } from "@/app/crm/actions";
import type { Prospect } from "@/lib/pipeline";

const OFFERS = [
  ["booking-funnel", "Booking funnel (primary)"],
  ["content", "Monthly content (backup)"],
  ["high-ticket", "High-ticket system"],
  ["salla-ads", "Salla video ads"],
  ["other", "Other"],
];

export function ProspectForm({ p }: { p?: Prospect }) {
  const v = (k: keyof Prospect) => (p ? String(p[k] ?? "") : "");
  return (
    <form action={saveProspect} className="panel">
      {p && <input type="hidden" name="id" value={p.id} />}
      <div className="grid2">
        <div className="field"><label>Business *</label><input name="business" required defaultValue={v("business")} /></div>
        <div className="field"><label>Contact person</label><input name="contact_person" defaultValue={v("contact_person")} /></div>
        <div className="field"><label>Website</label><input name="website" defaultValue={v("website")} placeholder="https://" /></div>
        <div className="field"><label>WhatsApp (public business number)</label><input name="whatsapp" defaultValue={v("whatsapp")} placeholder="+20…" /></div>
        <div className="field"><label>Email (public business email)</label><input name="email" type="email" defaultValue={v("email")} /></div>
        <div className="field"><label>Instagram</label><input name="instagram" defaultValue={v("instagram")} placeholder="@handle" /></div>
        <div className="field"><label>LinkedIn URL</label><input name="linkedin" defaultValue={v("linkedin")} /></div>
        <div className="field"><label>Industry</label><input name="industry" defaultValue={v("industry")} placeholder="Dahabiya, tour operator, hotel…" /></div>
        <div className="field"><label>Location</label><input name="location" defaultValue={v("location")} /></div>
        <div className="field">
          <label>Message language</label>
          <select name="lang" defaultValue={v("lang") || "EN"}><option>EN</option><option>AR</option></select>
        </div>
        <div className="field">
          <label>Offer</label>
          <select name="offer" defaultValue={v("offer") || "booking-funnel"}>
            {OFFERS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
        </div>
        <div className="field">
          <label>Relationship</label>
          <select name="temperature" defaultValue={v("temperature") || "cold"}>
            <option value="cold">Cold (never worked together)</option>
            <option value="warm">Warm (past client / knows you)</option>
          </select>
        </div>
      </div>
      <div className="field">
        <label>Problem you actually saw (used in messages as “I noticed …”, leave empty if you haven&apos;t checked)</label>
        <input name="opportunity" defaultValue={v("opportunity")} placeholder="e.g. the trip pages don't load on a phone; no WhatsApp button" />
      </div>
      <div className="field"><label>Why your service could help (private note)</label><input name="why_help" defaultValue={v("why_help")} /></div>
      <div className="field">
        <label>Personal opening line (replaces the “I noticed” line if filled)</label>
        <textarea name="angle" defaultValue={v("angle")} style={{ minHeight: 70 }} />
      </div>
      <div className="grid2">
        <div className="field"><label>Estimated deal value (USD)</label><input name="est_value_usd" type="number" min="0" step="1" defaultValue={v("est_value_usd") || "300"} /></div>
        <div className="field"><label>Next follow-up</label><input name="next_followup" type="date" defaultValue={v("next_followup")} /></div>
        <div className="field"><label>Source (where you found them)</label><input name="source" defaultValue={v("source")} placeholder="Google Maps, Tripadvisor, Instagram…" /></div>
        {!p && (
          <div className="field">
            <label>Starting stage</label>
            <select name="stage" defaultValue="qualified">
              <option value="new">New prospect (not checked yet)</option>
              <option value="qualified">Qualified (fits, has a contact)</option>
            </select>
          </div>
        )}
      </div>
      <div className="field"><label>Notes</label><textarea name="notes" defaultValue={v("notes")} /></div>
      <button className="btn accent">{p ? "Save changes" : "Add prospect"}</button>
    </form>
  );
}
