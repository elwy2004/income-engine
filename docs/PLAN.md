# Revenue plan

Written 2026-10-12. The goal is the first paid client, then a repeatable weekly routine.

## What already existed

The Desktop held five researched offers and about 65 prospects (booking bot, monthly content, high-ticket systems, Salla ads, Quote Desk). There were also six live client sites to show as proof.

Only the 31 booking-bot operators had been messaged, all on 2026-10-10, with no follow-ups and no replies logged. Every other list was still "New", and no revenue had been recorded.

**Diagnosis:** the bottleneck is not the offer. It's sending, following up and tracking. So this system focuses on doing those every day.

## Ranking the options (Egypt/GCC, starting now)

| Option | Speed to 1st sale | Cost | Buyers easy to find | Price | Delivery | Margin | Recurring |
|---|---|---|---|---|---|---|---|
| 6. Travel booking/lead systems | **Fast**: warm clients + 31 contacted | ~$0 | **Yes**: Google Maps, Tripadvisor, IG | $150–950 | 3–14 days | ~95% | Care $40, AI $130/mo |
| 1. Websites for outdated/no-site SMBs | Fast | ~$0 | Yes | $150–600 (EGP market is price-sensitive) | 3–10 days | ~95% | Care plan |
| 5. Social content packages | Medium: samples ready | ~$0 | Yes | $150–300/mo | Ongoing | ~90% | **Yes** |
| 2. AI creatives / short videos | Medium | Credits ($) | Yes | $100–400 | 1–3 days | 70–90% | Sometimes |
| 4. AI automation for SMBs | Slow: needs education | ~$0 | Harder | $300–1,500 | 1–3 weeks | High | Yes |
| 3. Real-estate lead pages | Slow: they also need ad spend | Ad budget | Medium | $300–800 | 1 week | High | Sometimes |
| 7. Digital products | Slowest: needs an audience | ~$0 | No audience | $10–50 | n/a | High | No |

**Primary offer: Booking Funnel for Tour Operators** (options 1 and 6 combined). Why:
- It has the strongest proof: six live travel sites you built (Dahabiyat, Azhar, Alta Vida, TE Italia, Lumi, N HAUS).
- Timing: the Nile season runs Oct–Apr, so operators feel lost enquiries right now.
- Many operators are paid in EUR/USD, so a $150–950 project is affordable for them.
- The pipeline is already warm: 3 past clients plus 31 operators contacted on 10-10.
- A $150 72-hour pilot removes the "is he good?" risk, and it upsells naturally to a full site and then AI replies (the existing demo).

**Backup offer: monthly Instagram content** for hotels and lodges. 10 prospects already have free sample packs, so it brings recurring revenue with no new build.

**Parked:** high-ticket systems and Salla ads. They're in the CRM, but their sales cycles are long or they need credits. Pick them up after the first paid client.

## The offer

| | Price | Delivery | Direct cost |
|---|---|---|---|
| 72-hour Trip Page (paid pilot) | $150 / EGP 7,500 | 3 days | $0 (free subdomain) |
| Starter Site | $300 / EGP 15,000 | 5 days | ~$12 domain (client pays) |
| **Booking Site** | $550 / EGP 27,000 | 7–10 days | ~$15 |
| Booking Site + AI Replies | $950 / EGP 47,000 | 10–14 days | ~$25 + AI API pennies/month |
| Care plan / AI replies / content | $40 / $130 / $300 per month | ongoing | hosting ~$0–20 |

Payment terms are 50% deposit and 50% before go-live, with a fixed scope. Prices live in `src/lib/offer.ts`.

**Hosting note:** Vercel's free Hobby plan is for non-commercial use. Host client sites on Cloudflare Pages (free, commercial use allowed), on the client's own Vercel account, or on Vercel Pro ($20/mo) once there are 3 or more care-plan clients.

## Next 24 hours (what can produce a sale today)

1. **Warm (sale possible today):** message Dahabiyat (fleet AI replies, founding price), Lumi (monthly content) and Treasure Egypt (scoped per-job work). The messages are in `~/Desktop/cash-sprint/index.html`. Click "Mark sent" in the CRM.
2. **Follow up with the 31 operators** contacted on 10-10, who are all due today. Use the "Follow-up (24–48h)" template, which offers a free mock-up of one trip page. The goal is replies, not sales.
3. **Content backup:** send the first 5 hotel messages with their sample packs (`~/Desktop/content-offer/outreach.html`).
4. **Log everything** (replies, sends) so tomorrow's briefing is accurate.
5. If anyone replies with interest, send the $150 pilot proposal the same hour and ask for the 50% deposit.

Longer-term investments (not today): deploying the sales site, Google Business Profile, a case study after the first delivery, and the Quote Desk outreach (scheduled from 10-20).

## 7-day plan

| Day | Targets | Focus |
|---|---|---|
| Mon 12 | 3 warm + 31 follow-ups + 5 content | Warm asks; the follow-up wave |
| Tue 13 | 10 researched, 10 first messages, reply to all within 1h | New tour/dahabiya prospects with weak sites (see PROSPECTING.md) |
| Wed 14 | 10 + 10, follow-up 2 to non-repliers from 10-10 (+3 days) | Make one free trip-page mock-up for the most promising reply |
| Thu 15 | 10 + 10, 1 proposal | Calls → same-day proposal → deposit request |
| Fri 16 | 5 + 5, content follow-ups | Deliver any pilot; deploy the sales site if not done |
| Sat 17 | 10 + 10, last follow-up to the 10-10 group (+5 days) | Close or mark lost/nurture |
| Sun 18 | Review: sent / replies / calls / proposals / cash | Change one variable (opener, offer or channel) for next week |

**Weekly minimums:** 50 first messages, every follow-up sent, 3 calls, 2 proposals.

**First milestone:** one deposit received. **Week-2 milestone:** one delivery, plus a testimonial and referral ask.

## If it isn't working

- **0 replies after 50 sends:** change the opener to a free, specific mock-up of their own trip page and ask a yes/no question. Then try another channel (IG DM, or a phone call to the office).
- **Replies but no calls:** answer within the hour, and give two call times or the $150 price directly.
- **Proposals but no wins:** lead with the pilot, show the live site from the same niche, and give a start date this week.
- **Wins but no cash:** no work starts before the deposit.
