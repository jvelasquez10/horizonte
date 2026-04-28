# Research Report — APP Propiedad Horizontal (Conjunto Cerrado, Colombia)

> Generated: 2026-03-25
> Status: Complete

---

## 1. Problem Validation

### What real problem does this app solve?

Residential condominium complexes ("conjuntos cerrados" / "propiedad horizontal") in Colombia suffer from fragmented, informal communication and inefficient administrative processes. Specifically:

- **Communication chaos**: Administrators rely on personal WhatsApp groups, printed circulars taped to elevator walls, and word-of-mouth. Critical notices (water outages, security alerts, assembly dates) get lost in chat noise or never reach all residents.
- **Manual reservation management**: Booking common areas (salón social, BBQ zones, gyms) is handled via paper sign-up sheets, phone calls, or informal messages — leading to double bookings, conflicts, and zero traceability.
- **Opaque assembly voting**: "Juntas de copropietarios" (owner assemblies) require physical attendance or poorly managed proxy letters ("poderes"). Low quorum is chronic. There's no transparent, auditable voting trail.
- **Administrative bottleneck**: A single administrator (often part-time, sometimes a resident volunteer) manually tracks payments, maintenance requests, visitor authorisation, and parking — using spreadsheets, notebooks, or generic tools not designed for PH governance.

### Who experiences this problem and how frequently?

| Persona | Frequency of friction |
|---|---|
| **Administrators** (paid or volunteer) | Daily — managing complaints, payments, reservations, communications |
| **Residents / copropietarios** | Weekly — receiving notices, booking common areas, reporting issues |
| **Consejo de administración** (board) | Monthly — reviewing finances, approving budgets, calling assemblies |
| **Vigilancia / security** | Daily — visitor authorisation, package tracking |

Colombia has an estimated **120,000+ propiedad horizontal properties** (Ley 675 de 2001 registry), ranging from small 20-unit buildings to massive 500+ unit gated communities. The problem is universal across all sizes.

### What evidence exists that people want a solution?

- **Propiedata** (Colombian startup) has onboarded ~800+ organisations and explicitly markets around the pain point: *"La comunicación y el seguimiento han sido un gran problema en propiedad horizontal"* (Portafolio.co, 2024).
- **WhatsApp penetration in Colombia exceeds 95%** among smartphone users, making it the de facto communication channel. But unofficial WhatsApp groups are unstructured, lack admin controls, and mix social chat with official notices.
- Social media (Facebook groups, Twitter) regularly surface complaints about PH management: lost circulars, unexpected derramas (special assessments), unresponsive administrators.
- Multiple Colombian software companies (Edifik, San Francisco Software, CityNexo) have entered this market, confirming demand.

---

## 2. Market & Competitors

### 2.1 Propiedata (Colombia)

- **Core features**: Digital billing & portfolio management, common-area reservations, assembly voting (digital quorum + proxy), document library, task management, resident directory, communication board.
- **Pricing model**: Subscription per property/month (tiered by unit count). Estimated COP $150,000–$500,000/month for small-to-medium complexes.
- **Main weakness**: No WhatsApp Business API integration — relies on in-app notifications and email. Residents must download and actively use the app. Adoption friction is high when residents prefer WhatsApp.
- **Market position**: Leading Colombian PH platform (~800+ organisations as of 2024).

### 2.2 TownSq (International — Brazil origin, expanding LatAm)

- **Core features**: Community feed, document sharing, polls, maintenance requests, visitor management, financial dashboards, marketplace (for residents to buy/sell).
- **Pricing model**: Freemium + paid tiers. Free basic tier; premium per-unit pricing.
- **Main weakness**: Not Colombia-specific. Doesn't handle Ley 675 nuances (coeficientes de copropiedad for voting weight, legal quorum rules for assemblies). UI/UX designed for Brazilian condomínios, not Colombian conjuntos.
- **Market position**: 3M+ residents globally, strong in Brazil.

### 2.3 Buildium (USA)

- **Core features**: Full property management suite — accounting, leasing, maintenance, tenant portals, online payments, insurance.
- **Pricing model**: $58–$375+/month (USD). Enterprise-focused.
- **Main weakness**: Designed for US/Canadian property management. No Spanish localisation. Pricing is prohibitive for Colombian market (a small conjunto's entire monthly admin budget may be less than Buildium's cheapest tier). No Ley 675 compliance.
- **Market position**: Major US player, irrelevant for direct Colombian competition but sets feature expectations.

### 2.4 Edifik (Colombia)

- **Core features**: Accounting/invoicing for PH, resident portal, maintenance tracking.
- **Pricing model**: Subscription (details not publicly available).
- **Main weakness**: Limited online presence; unclear if actively maintained. No evidence of WhatsApp integration or assembly voting features. Appears to focus primarily on the accounting/financial side.

### 2.5 San Francisco Software / SFrancisco (Colombia)

- **Core features**: PH administration software — invoicing, accounting, portfolio management, budget control.
- **Pricing model**: License-based (traditional model).
- **Main weakness**: Desktop software approach (not cloud-native). No mobile app. No communication features. Pure back-office accounting tool, not a resident-facing platform.

### Gaps the proposed app could fill

1. **WhatsApp Business API as primary channel**: No competitor uses the official WhatsApp Business API for structured, official PH communications (template messages for assembly notices, payment reminders, reservation confirmations). This is the single biggest differentiator — meeting residents where they already are.
2. **Lightweight resident experience**: Instead of forcing app downloads, core interactions (receive notices, confirm attendance, vote) could happen via WhatsApp. The full app provides richer features for power users.
3. **Assembly voting with Ley 675 compliance**: Proper coeficiente de copropiedad-weighted voting, legal quorum calculation, proxy/poder management with audit trail.
4. **Affordable pricing for Colombian market**: Competitors either price for international/US markets or don't publish pricing. A COP-denominated, per-unit micro-pricing model could capture the long tail of small conjuntos.

---

## 3. Target Users

### Persona 1: Carlos — The Part-Time Administrator

- **Role**: Paid part-time administrator for a 120-unit conjunto cerrado in Bogotá (estrato 4).
- **Age**: 45. Former accountant.
- **Goals**: Keep residents informed, collect monthly cuotas on time, avoid conflicts over common-area bookings, run assemblies with quorum.
- **Frustrations**: Manages 3 WhatsApp groups that are chaotic. Prints circulars that nobody reads. Spends weekends manually tracking who paid. Assembly attendance is always below quorum — has to reschedule repeatedly. No centralised record of decisions.
- **Tech comfort**: Uses WhatsApp daily, basic Excel, smartphone. Not comfortable with complex software.

### Persona 2: María — The Busy Resident

- **Role**: Copropietaria (owner-resident) in a 200-unit conjunto in Medellín. Works full-time in marketing.
- **Age**: 34. Lives with partner and toddler.
- **Goals**: Book the salón social for her daughter's birthday party. Know when the water will be cut for maintenance. Vote in assemblies without attending 3-hour meetings on weekday nights.
- **Frustrations**: Missed the assembly (couldn't attend in person). Didn't know the BBQ zone was booked — showed up and it was occupied. Gets 50+ irrelevant messages daily in the conjunto WhatsApp group. Doesn't know what her cuota covers.
- **Tech comfort**: Power smartphone user. Prefers WhatsApp, Instagram. Will download an app if it actually solves a problem.

### Persona 3: Don Jorge — The Board President

- **Role**: President of the consejo de administración for a 60-unit building in Cali. Retired engineer.
- **Age**: 67.
- **Goals**: Ensure financial transparency, hold administrator accountable, get enough quorum for annual assembly to approve presupuesto.
- **Frustrations**: Never has quorum for the ordinary assembly (Ley 675 requires >50% of coeficientes). Can't verify how administrator spends the budget. Paper-based everything. Wants a paper trail for all decisions.
- **Tech comfort**: Uses WhatsApp (taught by grandchildren). Struggles with apps. Reads email once a week.

### Secondary Users

- **Vigilancia (security guards)**: Need to verify visitor authorisations, log entries/exits.
- **Contadores / accounting firms**: Some conjuntos outsource accounting — they need invoice and payment data exports.
- **Property management companies**: Manage multiple conjuntos — need multi-property dashboards.

---

## 4. Technology Landscape

### Option A: Next.js + Supabase + React Native (Expo)

| Aspect | Detail |
|---|---|
| **Frontend (Web)** | Next.js 14+ (App Router, RSC) — admin dashboard, resident portal |
| **Backend/DB** | Supabase (PostgreSQL, Auth, Realtime, Storage, Edge Functions) |
| **Mobile** | React Native with Expo — resident-facing app |
| **Pros** | Rapid development; Supabase handles auth/DB/realtime out of the box; strong TypeScript ecosystem; Expo simplifies mobile deployment; generous free tier for MVP |
| **Cons** | Supabase vendor lock-in; Row Level Security can get complex for multi-tenant PH; Edge Functions limited compared to full backend |
| **Best fit** | MVP / startup phase — fastest path to market with smallest team |

### Option B: Turborepo Monorepo — Next.js + NestJS + PostgreSQL + React Native

| Aspect | Detail |
|---|---|
| **Frontend (Web)** | Next.js (admin dashboard, resident portal) |
| **Backend** | NestJS (TypeScript, modular, OpenAPI generation) |
| **Database** | PostgreSQL with Prisma ORM |
| **Mobile** | React Native (Expo) |
| **Monorepo** | Turborepo for shared packages (types, validation schemas, UI components) |
| **Pros** | Full control over backend; easier to implement complex business logic (voting, coeficientes); better for scaling beyond MVP; shared code between web and API |
| **Cons** | More setup and infrastructure to manage; need to self-host or use a PaaS (Railway, Render, Fly.io); slower initial development |
| **Best fit** | Post-MVP / scale phase — when business logic complexity demands a dedicated backend |

### Option C: Flutter + NestJS + PostgreSQL

| Aspect | Detail |
|---|---|
| **Frontend (Mobile)** | Flutter (single codebase → iOS + Android) |
| **Frontend (Web)** | Flutter Web or separate Next.js admin panel |
| **Backend** | NestJS + PostgreSQL |
| **Pros** | Excellent mobile-first UX; single Dart codebase for both platforms; strong community in LatAm |
| **Cons** | Flutter Web still less mature than React-based alternatives; smaller TypeScript sharing story; hiring Flutter devs harder than React devs in Colombia |
| **Best fit** | If mobile experience is the primary differentiator and web is secondary |

### Third-Party APIs & Services Likely Needed

| Service | Purpose | Notes |
|---|---|---|
| **WhatsApp Business API** (via Meta Cloud API or BSP like Twilio, MessageBird/Bird, Gupshup) | Official PH notifications, reservation confirmations, voting invitations | Per-message pricing. Template messages charged; non-template messages free within 24h customer service window. Colombia getting COP billing from April 2026. |
| **Payment gateway** (PSE via PayU, Wompi, MercadoPago, ePayco)| Online cuota payments | PSE is the dominant bank-transfer method in Colombia. Credit/debit card support also needed. |
| **Push notifications** (Firebase Cloud Messaging, Expo Push) | In-app notifications | Free tier sufficient for MVP. |
| **Email service** (Resend, SendGrid, AWS SES) | Formal notices, receipts, assembly convocatorias | Low volume; any provider works. |
| **File storage** (Supabase Storage, AWS S3, Cloudflare R2) | Document library (actas, reglamentos, estados financieros) | R2 is cost-effective for storage-heavy use. |
| **Authentication** (Supabase Auth, Auth.js, Clerk) | User management, social login, magic links | Magic link via WhatsApp could be a killer feature. |
| **PDF generation** (React-PDF, Puppeteer) | Generate actas, invoices, voting certificates | Required for legal compliance. |

---

## 5. Risks & Unknowns

### Risk 1: WhatsApp Business API Compliance & Cost (HIGH)

- Meta enforces strict template message policies. Messages perceived as marketing may be blocked.
- Per-conversation pricing model changed July 2025 — now per-message for template messages. Costs could escalate for large conjuntos sending frequent broadcasts.
- **Mitigation**: Use utility templates (lower cost), batch non-urgent communications, use WhatsApp only for critical/official notices and keep social/community chat in-app.
- **Unknown**: Exact per-message pricing for Colombia in COP after April 2026 migration.

### Risk 2: Resident Adoption (HIGH)

- Even with WhatsApp integration, getting residents to engage (especially for voting, reservations) requires admin Champions.
- If the admin doesn't push adoption, the platform goes unused.
- **Mitigation**: Design for zero-download interaction where possible (WhatsApp-first). Make the admin's life measurably easier so they become the champion. Provide onboarding kits.

### Risk 3: Legal Compliance — Ley 675 & Ley 1581 (MEDIUM-HIGH)

- **Ley 675 de 2001**: Governs propiedad horizontal. Assembly voting must respect coeficientes de copropiedad, quorum rules, proxy (poder) requirements. Digital voting legality needs legal review — some PH reglamentos may require in-person votes.
- **Ley 1581 de 2012 (Habeas Data)**: Collecting resident data (names, unit numbers, phone numbers, payment status) requires explicit consent, purpose limitation, and data subject rights (access, rectification, deletion). Must appoint a data protection officer or responsible party. Privacy policy and data processing consent are mandatory.
- **Mitigation**: Engage a Colombian legal advisor specialising in PH law. Build consent flows into onboarding. Make voting module configurable (binding vs. advisory) to accommodate different reglamentos.
- **Unknown**: Whether fully digital assembly voting (without physical presence) is legally binding under all PH reglamentos.

### Risk 4: Fragmented Market — Many Small Conjuntos (MEDIUM)

- Most Colombian conjuntos are small (20–80 units). Revenue per property is low. Customer acquisition cost must be extremely low.
- **Mitigation**: Self-service onboarding. Freemium tier for small buildings. WhatsApp-based onboarding flow (admin signs up via WhatsApp, minimal web interaction).
- **Unknown**: Exact distribution of conjunto sizes in Colombia. No reliable public data.

### Risk 5: Payment Integration Complexity (MEDIUM)

- PSE (the dominant Colombian bank-transfer system) integration requires partnership with a payment gateway (PayU, Wompi, etc.). Certification process can take weeks.
- Handling cuota payments means dealing with partial payments, mora (late fees), paz y salvo certificates, and integration with PH accounting.
- **Mitigation**: Start with payment links (Wompi/MercadoPago hosted checkout) rather than full in-app payment processing. Add deeper integration in post-MVP.

---

## 6. Additional Pain Points (Beyond MVP)

Research identified these additional friction areas that could be addressed in future versions:

1. **Visitor & delivery management**: Security guards need a system to verify visitor authorisations. Residents want to pre-authorise guests via phone. Package tracking for deliveries (Rappi, MercadoLibre, etc.) is a growing need.

2. **Maintenance request tracking**: Residents report issues (leaky pipe, broken light in parking) but have no visibility into resolution. Administrators lose track of open requests.

3. **Financial transparency**: Residents want to see how their cuota is spent. Monthly financial reports are often delayed or opaque. A dashboard showing budget vs. actual spending would build trust.

4. **Pet registry & pet rules enforcement**: Increasingly contentious in conjuntos. Need to track pet registrations, vaccination records, and incident reports.

5. **Parking management**: Assigned vs. visitor parking. Unauthorized parking is a daily conflict. Some conjuntos have rotating or bookable parking spots.

6. **Community marketplace / classifieds**: Residents selling furniture, offering services (babysitting, tutoring), carpooling. Currently done in chaotic WhatsApp groups.

7. **Emergency alerts**: Gas leaks, earthquakes, security incidents. Broadcast to all residents immediately via WhatsApp + push + in-app with acknowledgment tracking.

8. **Document digitisation**: Most conjuntos have decades of paper actas, reglamentos, financial records. Scanning and organizing these would be valuable.

9. **Vendor/contractor management**: Tracking contracts with cleaning companies, elevator maintenance, gardening services. Contract expiry alerts, performance reviews.

10. **Noise complaints & coexistence issues**: Formal logging of complaints with timestamps, responses, and resolution tracking. Required by some reglamentos before escalating to legal action.

---

## 7. Research Summary

Colombia's propiedad horizontal sector (~120K+ properties) suffers from fragmented communication, manual administrative processes, and chronically low assembly participation — problems validated by the existence of competitors like Propiedata (800+ clients) and multiple smaller entrants. The key untapped opportunity is **WhatsApp Business API integration** — no competitor uses the official API for structured PH communications, despite WhatsApp being used by 95%+ of Colombian smartphone users. The primary risk is balancing WhatsApp API messaging costs with a pricing model affordable for small conjuntos (the majority of the market). Legal compliance with Ley 675 (PH governance) and Ley 1581 (data privacy) is non-negotiable and requires early legal counsel. The recommended approach is a mobile-first platform with WhatsApp as the primary notification/interaction channel, a web admin dashboard, and a freemium model to drive adoption in a market dominated by small properties.
