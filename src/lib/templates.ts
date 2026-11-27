import type { Prospect } from "./pipeline";
import { PACKAGES } from "./offer";

// Message drafts. Rules baked in:
//  - Personal lines come only from fields YOU filled in (angle / opportunity), so a
//    draft never claims you audited or know someone when you haven't.
//  - Short, one question at the end, easy opt-out on cold messages.
//  - Nothing is sent from here: you copy or open the chat and press send yourself.

export type Ctx = { owner: string; demoUrl: string; portfolioUrl: string; paymentInfo?: string };
export type Draft = { subject?: string; body: string };
type Lang = "EN" | "AR";

export const TEMPLATES = [
  { id: "whatsapp", label: "WhatsApp: first message", channel: "whatsapp" },
  { id: "email", label: "Email: first message", channel: "email" },
  { id: "instagram", label: "Instagram DM", channel: "instagram" },
  { id: "linkedin", label: "LinkedIn note", channel: "linkedin" },
  { id: "followup", label: "Follow-up (24–48h)", channel: "whatsapp" },
  { id: "proposal_followup", label: "Follow-up after proposal", channel: "whatsapp" },
  { id: "deposit", label: "Deposit request", channel: "whatsapp" },
  { id: "referral", label: "Referral request", channel: "whatsapp" },
] as const;
export type TemplateId = (typeof TEMPLATES)[number]["id"];

function firstName(p: Prospect) {
  const n = p.contact_person.trim().split(/\s+/)[0];
  return n && !/team|sales|فريق/i.test(n) ? n : "";
}

function greet(p: Prospect, lang: Lang) {
  const n = firstName(p);
  if (lang === "AR") return n ? `أهلاً ${n} 👋` : `أهلاً يا فريق ${p.business} 👋`;
  return n ? `Hi ${n},` : `Hi ${p.business} team,`;
}

/** The one personal line. Empty when you haven't written an observation yourself. */
function personal(p: Prospect, lang: Lang) {
  if (p.angle.trim()) return p.angle.trim();
  if (p.opportunity.trim())
    return lang === "AR"
      ? `لاحظت إن ${p.opportunity.trim()}.`
      : `Looking at ${p.business} online, I noticed ${p.opportunity.trim().replace(/\.$/, "")}.`;
  return "";
}

function lines(...xs: (string | false | undefined)[]) {
  return xs.filter(Boolean).join("\n\n");
}

const pilot = PACKAGES.find((x) => x.id === "pilot")!;

export function render(id: TemplateId, p: Prospect, ctx: Ctx): Draft {
  const lang: Lang = p.lang === "AR" ? "AR" : "EN";
  const AR = lang === "AR";
  const me = ctx.owner;
  const value = p.contract_value_usd || p.est_value_usd;
  const half = value ? Math.round(value / 2) : 0;

  switch (id) {
    case "whatsapp":
      return {
        body: AR
          ? lines(
              greet(p, lang),
              `أنا ${me}، بعمل مواقع حجز وردود واتساب ذكية لشركات السياحة والدهبيات في مصر.`,
              personal(p, lang),
              `ده مثال شغال لمساعد بيرد على السياح 24 ساعة ويجمع بيانات الحجز: ${ctx.demoUrl}`,
              `لو مناسب، أعملكم صفحة لرحلة واحدة جاهزة للحجز في 72 ساعة كبداية صغيرة. أبعتلك التفاصيل؟`,
              `(لو مش مهتمين، قولولي وأنا مش هبعت تاني.)`,
            )
          : lines(
              greet(p, lang),
              `I'm ${me}. I build booking websites and WhatsApp reply systems for tour operators and Nile boats in Egypt.`,
              personal(p, lang),
              `Here's a live example of an assistant that answers guests 24/7 and collects booking details: ${ctx.demoUrl}`,
              `If useful, I can start small: one trip page, ready to take WhatsApp bookings in 72 hours. Want the details?`,
              `(If it's not relevant, just say so and I won't message again.)`,
            ),
      };
    case "email":
      return {
        subject: AR ? `فكرة صغيرة لحجوزات ${p.business}` : `A quick idea for ${p.business} bookings`,
        body: lines(
          greet(p, "EN"),
          `I'm ${me}, a web developer in Egypt who builds booking sites and enquiry systems for tour operators and Nile boats.`,
          personal(p, "EN"),
          `Some of my live work: ${ctx.portfolioUrl}`,
          `A small way to try me: one mobile-first page for a single trip, with a WhatsApp booking button and enquiry form, live in 72 hours for $${pilot.usd}.`,
          `Would that be useful for the coming season?`,
          `Best,\n${me}`,
          `If you'd rather not hear from me, reply "no thanks" and I won't email again.`,
        ),
      };
    case "instagram":
      return {
        body: AR
          ? lines(`أهلاً 👋 أنا ${me}، بعمل مواقع حجز لشركات السياحة.`, personal(p, lang), `ينفع أبعتلكم فكرة سريعة لصفحة حجز لرحلة واحدة؟`)
          : lines(`Hi! I'm ${me}. I build booking pages for Egypt tour operators.`, personal(p, lang), `Could I send you a quick idea for a one-trip booking page?`),
      };
    case "linkedin":
      return {
        body: `Hi ${firstName(p) || "there"}, I build booking websites and WhatsApp enquiry systems for travel companies in Egypt. ${personal(p, "EN")} Happy to connect.`.replace(/\s+/g, " ").slice(0, 300),
      };
    case "followup":
      return {
        body: AR
          ? lines(`بس بفكّركم برسالتي 🙂`, `لو حابين تشوفوا شكلها على رحلة من رحلاتكم، أقدر أبعتلكم تصوّر سريع للصفحة من غير أي التزام. أبعته؟`)
          : lines(`Just floating this back up 🙂`, `If it helps, I can send a quick mock-up of what one of your trips would look like as a booking page, no commitment. Shall I?`),
      };
    case "proposal_followup":
      return {
        body: AR
          ? lines(`${greet(p, lang)}`, `حبيت أتأكد إن العرض وصلكم. في أي حاجة محتاجين نوضحها أو نغيرها في النطاق عشان نقدر نبدأ الأسبوع ده؟`)
          : lines(`${greet(p, lang)}`, `Checking the proposal reached you. Is there anything you'd want changed in the scope so we can start this week?`),
      };
    case "deposit":
      return {
        body: AR
          ? lines(
              `${greet(p, lang)}`,
              `تمام، متحمس نبدأ! عشان أحجز الوقت وأبدأ الشغل، العربون 50%${half ? ` (${half}$)` : ""}.`,
              ctx.paymentInfo ? `طريقة الدفع: ${ctx.paymentInfo}` : `ابعتولي طريقة الدفع المناسبة ليكم (إنستاباي / تحويل بنكي) وأبعت التفاصيل.`,
              `أول ما يوصل هبعتلكم أول نسخة خلال المدة المتفق عليها.`,
            )
          : lines(
              `${greet(p, lang)}`,
              `Great, looking forward to it! To book the time and start, the deposit is 50%${half ? ` ($${half})` : ""}.`,
              ctx.paymentInfo ? `Payment details: ${ctx.paymentInfo}` : `Tell me what's easiest for you (bank transfer, InstaPay, Wise) and I'll send the details.`,
              `As soon as it lands I'll start, and you'll see the first version within the agreed time.`,
            ),
      };
    case "referral":
      return {
        body: AR
          ? lines(
              `${greet(p, lang)}`,
              `مبسوط إن الشغل خلص 🙏 سؤالين صغيرين:`,
              `1) ممكن سطر أو اتنين عن تجربتكم معايا أحطهم في البورتفوليو (باسمكم أو من غير)؟`,
              `2) تعرفوا حد في المجال ممكن يستفيد من نفس الحاجة؟ أي ترشيح يفرق معايا جداً.`,
            )
          : lines(
              `${greet(p, lang)}`,
              `Really glad we got this live 🙏 Two small asks:`,
              `1) Could you write one or two lines about working with me that I can show on my portfolio (with or without your name)?`,
              `2) Do you know another operator who could use the same? An intro would mean a lot.`,
            ),
      };
  }
}

export function waHref(phone: string, text: string) {
  const digits = phone.replace(/\D/g, "");
  return digits ? `https://wa.me/${digits}?text=${encodeURIComponent(text)}` : "";
}

export function mailHref(email: string, d: Draft) {
  return email ? `mailto:${email}?subject=${encodeURIComponent(d.subject ?? "")}&body=${encodeURIComponent(d.body)}` : "";
}
