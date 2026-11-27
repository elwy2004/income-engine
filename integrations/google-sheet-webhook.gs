/**
 * Lead webhook for the Income Engine sales site.
 * Paste into Extensions → Apps Script of a Google Sheet, then Deploy → New deployment → Web app
 * (Execute as: Me · Who has access: Anyone). Put the web app URL in LEAD_WEBHOOK_URL on Vercel.
 *
 * Each form submission becomes a row in the "Leads" tab, and you get an email alert.
 */
const SHEET = "Leads";
const HEADERS = ["Received (Cairo)", "Name", "Business", "WhatsApp", "Chat link", "Email", "Website", "Package", "Message", "Consent", "Status"];
const EMAIL_ALERTS = true;

function doPost(e) {
  try {
    const d = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    if (!d.name || !d.business || !d.whatsapp || d.consent !== true) return json({ ok: false, error: "missing fields" });

    const sheet = getSheet();
    const digits = String(d.whatsapp).replace(/\D/g, "");
    const clean = (v) => String(v || "").slice(0, 1500).replace(/^[=+\-@]/, "'$&"); // block formula injection
    sheet.appendRow([
      Utilities.formatDate(new Date(), "Africa/Cairo", "yyyy-MM-dd HH:mm"),
      clean(d.name), clean(d.business), clean(d.whatsapp),
      digits ? "https://wa.me/" + digits : "",
      clean(d.email), clean(d.website), clean(d.package), clean(d.message),
      "yes", "New",
    ]);

    if (EMAIL_ALERTS) {
      MailApp.sendEmail({
        to: Session.getEffectiveUser().getEmail(),
        subject: "New lead: " + clean(d.business),
        body: [d.name + " · " + d.business, "WhatsApp: https://wa.me/" + digits, "Package: " + (d.package || "-"),
               d.website ? "Site: " + d.website : "", d.message || "", "", "Sheet: " + SpreadsheetApp.getActive().getUrl()]
               .filter(String).join("\n"),
      });
    }
    return json({ ok: true });
  } catch (err) {
    return json({ ok: false, error: String(err) });
  }
}

function getSheet() {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(SHEET);
  if (!sh) sh = ss.insertSheet(SHEET);
  if (sh.getLastRow() === 0) {
    sh.appendRow(HEADERS);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold");
  }
  return sh;
}

function json(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

/** Run once from the editor (▶ Run → testSetup) to create the tab and grant permissions. */
function testSetup() {
  getSheet();
}
