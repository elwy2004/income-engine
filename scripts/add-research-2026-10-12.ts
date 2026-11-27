// Prospects researched 2026-10-12 from public listings/websites. Observations were checked by hand that day.
import { getDb } from "../src/lib/db";
import { createProspect, type ProspectInput } from "../src/lib/pipeline";

const list: ProspectInput[] = [
  {
    business: "Luxor Private Tours", website: "https://www.luxorprivatetour.com", whatsapp: "+201555577530", email: "info@luxorprivatetour.com",
    industry: "Private tour operator", location: "Luxor", lang: "AR", est_value_usd: 550,
    opportunity: "the homepage took about 11 seconds to load on a phone test, the title still says 2024 and the footer ©2023",
    angle: "فتحت موقعكم من الموبايل وأخد حوالي 11 ثانية عشان يفتح، وعنوان الصفحة لسه مكتوب فيه 2024. ده بيخلي ناس كتير تقفل قبل ما تشوف الرحلات، خصوصاً في أول الموسم.",
    why_help: "Big catalogue, sells to foreigners, slow dated WordPress → Booking Site rebuild.",
  },
  {
    business: "Mena Tour Guide / Aswan Luxor Tours", contact_person: "Mena Ayoub", website: "https://www.aswanluxortravel.com", whatsapp: "+201096114472", email: "menaayoubguide@yahoo.com",
    industry: "Licensed tour guide", location: "Aswan / Luxor", lang: "AR", est_value_usd: 300,
    opportunity: "there are two separate sites (Jimdo and Wix) and the trip pages have no itinerary, duration or price",
    angle: "لقيت إن عندك موقعين منفصلين (واحد Jimdo وواحد Wix)، وصفحات الرحلات مفيهاش برنامج أو مدة أو سعر تقريبي. موقع واحد سريع فيه كل رحلة بتفاصيلها وزرار واتساب هيسهّل على السايح يحجز معاك مباشرة.",
    why_help: "Solo guide, two weak builder sites → one Starter Site. Second WhatsApp on Wix site: +201274008892.",
    notes: "Alt WhatsApp (Wix site aswanluxortours.com): +201274008892",
  },
  {
    business: "Dahab Freedom", website: "https://dahabfreedom.com", whatsapp: "+201055224613", industry: "Safari & tours", location: "Dahab",
    lang: "AR", est_value_usd: 150,
    opportunity: "the WhatsApp link on the site points to wa.me/2001027070474, with an extra 0 after the country code, so it may not open a chat",
    angle: "لاحظت إن لينك الواتساب على موقعكم رايح على wa.me/2001027070474 — فيه صفر زيادة بعد كود مصر (20)، فغالباً مش بيفتح شات مع السايح. حبيت أنبهكم لأن ده ممكن يكون بيضيع استفسارات.",
    why_help: "Free useful tip first, then pilot trip page. GoDaddy builder site.",
    notes: "Site lists several numbers: +201027070474, +201055224613, +201030646695, +201055224737, +201270288221.",
  },
  {
    business: "Nubian Holiday House Aswan", whatsapp: "+201124294349", industry: "Nubian guesthouse", location: "Aswan West Bank",
    lang: "AR", est_value_usd: 300,
    opportunity: "I couldn't find a website, only Booking.com, Airbnb and Facebook pages",
    angle: "دورت على موقع ليكم وملقتش غير صفحات Booking وAirbnb وفيسبوك، مع إن تقييمكم 8.8. موقع بسيط باسمكم وزرار واتساب يخلي الضيف اللي شافكم هناك يحجز مباشرة من غير عمولة.",
    why_help: "No site; direct bookings avoid OTA commission → Starter Site.",
  },
  {
    business: "Maghrabi's Guest House", whatsapp: "+201147717656", industry: "Nubian guesthouse", location: "Aswan West Bank (Nagaa El Quba)",
    lang: "AR", est_value_usd: 300,
    opportunity: "I couldn't find an official website, only listings on Booking.com, Trip.com and other platforms",
    angle: "دورت على موقع رسمي ليكم وملقتش غير صفحات Booking وTrip.com، مع إن تقييم المكان عالي جداً. موقع باسمكم بزرار واتساب يخلي الضيوف يحجزوا معاكم مباشرة.",
    why_help: "No site, 9.1 location score → Starter Site.",
  },
  {
    business: "Tzila Lodge", website: "https://www.tzila.com", whatsapp: "+201005383653", email: "Lodge@tzila.com", industry: "Eco lodge", location: "Tunis Village, Fayoum",
    lang: "AR", est_value_usd: 150,
    opportunity: "the homepage has no WhatsApp button or link",
    angle: "فتحت موقع Tzila وملقتش زرار واتساب في الصفحة الرئيسية، وأغلب ضيوف الويك إند من القاهرة بيحبوا يسألوا ويحجزوا على الواتساب.",
    why_help: "Weekend Cairo market, WhatsApp-first → pilot booking page.",
  },
  {
    business: "The Mango Guest House", website: "https://www.themangoguesthouse.com", whatsapp: "+201014126275", email: "ehabnubian@gmail.com", industry: "Guesthouse", location: "Elephantine Island, Aswan",
    lang: "AR", est_value_usd: 150,
    opportunity: "the homepage has no WhatsApp button or link, only a request form",
    angle: "فتحت موقعكم ولقيت إن الحجز بيعدي على فورم طلب بس، ومفيش زرار واتساب في الصفحة الرئيسية. أغلب السياح دلوقتي بيفضلوا يسألوا على الواتساب ويوصلهم رد بسرعة.",
    why_help: "Hotelier CMS template site → pilot page + WhatsApp.",
  },
];

const db = getDb();
let n = 0;
for (const p of list) {
  if (db.prepare("SELECT 1 FROM prospects WHERE lower(business)=lower(?)").get(p.business)) continue;
  createProspect(db, { ...p, stage: "qualified", offer: "booking-funnel", source: "Web research 2026-10-12" });
  n++;
}
console.log(`Added ${n}`);
