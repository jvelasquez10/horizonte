# Project Roadmap — APP Propiedad Horizontal

> Status: Draft  
> Date: 2026-03-26  
> Sources: `.agents/01-research.md`, `.agents/02-requirements.md`

---

## Modular Architecture Decision

### Recommendation: Per-Tenant Feature Flags over Microservices

The platform is built as a **single, unified codebase**. All module code exists in the same application. What varies per-conjunto is which modules are **enabled**, controlled by:

1. A `conjunto_modules` table in the database mapping `(conjunto_id, module_slug, enabled)`.
2. A Next.js middleware layer that checks module access on every protected route.
3. A UI layer that hides navigation entries for disabled modules.

**Why NOT include everything from the start:**
- WhatsApp Business API charges per message. A flat pricing model would make small conjuntos (the market majority) unviable or would destroy margin.
- Research confirms ~70%+ of Colombian conjuntos are 20–80 units. Showing a 30-unit admin 9 active modules creates cognitive overload and kills activation.
- Modular pricing creates an upsell path: start cheap → grow → unlock modules.
- Some conjuntos have no common areas, no security staff, or no paid administrator. Forcing unused modules wastes their attention.

**Why NOT build separately deployable microservices:**
- Solo/small team. The operational overhead of separate services kills velocity.
- All modules share the same auth, tenant context, and notification pipeline — splitting them creates more coupling, not less.
- Feature flags achieve the same business outcome at a fraction of the complexity.

### Module Tiers

| Tier | Slug | Price Model | Modules Included |
|------|------|-------------|-----------------|
| **Esencial** | `essential` | Free (30-day trial, then COP $80K/month) | Onboarding (I), Auth (A), Communications — up to 200 messages/month (B) |
| **Básico** | `basic` | COP $180K/month | Esencial + Reservations (C) + Document Library (F) |
| **Estándar** | `standard` | COP $320K/month | Básico + Assembly & Voting (D) + Financial Tracking manual (E) |
| **Completo** | `complete` | COP $480K/month | Estándar + Maintenance Requests (G) + Visitor Authorization (H) + Online Payments via Wompi (E-online) + Unlimited WhatsApp messages |

> Pricing is per-conjunto per month, regardless of unit count up to 200 units. Add ~COP $800/unit/month above 200 units.

---

## 1. MVP Definition

### Goal
Enable a Colombian conjunto administrator to onboard their property, send official WhatsApp notices, manage common-area reservations, and track manual payments — all from a mobile-responsive web app — within a free 30-day trial.

### MVP Scope (MUST HAVE only)

| FR-IDs | Module | Rationale |
|--------|--------|-----------|
| FR-057–FR-060 | I: Onboarding | Zero adoption without it |
| FR-001–FR-009 | A: Auth & Users | Foundation for all other modules |
| FR-010–FR-013, FR-015–FR-016 | B: Communications (basic) | Core differentiator vs. WhatsApp group chaos |
| FR-017–FR-024 | C: Reservations | Second-most requested pain point after comms |
| FR-036–FR-038, FR-041–FR-042 | E: Financial (manual only) | Payment status visibility, paz y salvo; PSE deferred |
| NFR-011–NFR-016 | Security baseline | Non-negotiable pre-launch |
| NFR-021, NFR-023 | Legal baseline | Ley 1581 consent + audit log |

### Explicitly Deferred from MVP

| Feature | Reason for Deferral |
|---------|---------------------|
| Assembly & Voting — Module D (FR-025–FR-035) | Legal complexity (Ley 675 coeficiente-weighted quorum, digital proxies) requires dedicated testing with real conjuntos before it can be trusted for binding governance. Core value — comms, reservations, financial tracking — is fully deliverable without it. Targeted for v1.1. |
| Online payments — PSE/Wompi (FR-039–FR-040) | Wompi merchant certification takes weeks; manual payment tracking delivers 80% of the value faster |
| Document Library (FR-043–FR-046) | Low friction to defer; admins can share via WhatsApp link initially |
| Maintenance Requests (FR-047–FR-051) | Valuable but not blocking core workflow |
| Visitor Authorisation (FR-052–FR-056) | Requires security guard training; deferred to v1.1 |
| Push notifications (NFR, FR-012 partial) | EmailWhatsApp covers MVP; push requires app install |
| Multi-administrator support | Single admin assumed per conjunto for v1 |
| Native mobile app | Mobile-responsive web covers MVP needs |

### MVP Success Criteria

- ≥ 5 real conjuntos onboarded and active within 60 days of launch.
- ≥ 3 reservations successfully created and confirmed via WhatsApp across beta conjuntos.
- Average onboarding time ≤ 30 minutes (measured in usability test with 3 administrators).
- Zero critical (CVSS ≥ 7) security vulnerabilities at launch.
- OWASP Top 10 audit passed before production deployment.

---

## 2. Technical Architecture Recommendation

### Recommended Stack: Next.js 15 + Supabase + Vercel

**Chosen over NestJS monorepo (Option B) because:** solo/small team, fastest time to market, Supabase handles auth/realtime/storage/RLS out of the box, generous free tier for MVP validation. Migration path to a dedicated NestJS backend is feasible post-v2 if scale demands it.

| Layer | Technology | Justification |
|-------|------------|---------------|
| **Web App** | Next.js 15 (App Router, RSC, TypeScript) | SSR for SEO, responsive admin + resident portal in one codebase |
| **Auth** | Supabase Auth (magic links, email+password, MFA) | Handles magic link via email; WhatsApp magic link via custom Edge Function |
| **Database** | Supabase PostgreSQL + Prisma ORM | Prisma for type-safe queries; Supabase RLS for tenant isolation |
| **Realtime** | Supabase Realtime | Live quorum counter in assembly view |
| **File Storage** | Supabase Storage | Documents, maintenance photos |
| **Background Jobs** | Supabase Edge Functions (Deno) | WhatsApp broadcast queue, PDF generation |
| **WhatsApp** | Meta Cloud API (direct) | Lower per-message cost vs. BSP; requires Meta Business account verification |
| **Email** | Resend | Simple SDK, generous free tier |
| **Payments (v1.1)** | Wompi Colombia | PSE + card; Colombian gateway, COP billing |
| **PDF** | `@react-pdf/renderer` | Actas, paz y salvo, receipts |
| **Hosting** | Vercel (Next.js) + Supabase cloud | Zero DevOps for MVP |
| **Validation** | Zod | Schema validation shared between frontend and Edge Functions |

### System Components

┌─────────────────────────────────────────────────────────────┐
│ CLIENTS │
│ Browser (admin dashboard) │ Browser (resident portal) │
│ WhatsApp (resident-facing) │ WhatsApp (security guard) │
└─────────────────┬───────────────────────┬───────────────────┘
│ │
┌─────────▼───────────────────────▼──────────┐
│ Next.js 15 App │
│ /app/(admin)/... /app/(resident)/... │
│ /app/(security)/... /app/api/webhooks/... │
│ Middleware: tenant + module-access check │
└─────────┬───────────────────────┬───────────┘
│ │
┌─────────▼──────┐ ┌──────────▼──────────┐
│ Supabase │ │ Meta Cloud API │
│ - PostgreSQL │ │ (WhatsApp Business) │
│ - Auth │ └─────────────────────┘
│ - Storage │
│ - Realtime │ ┌─────────────────────┐
│ - Edge Fns │─────▶ Resend (email) │
└─────────────────┘ └─────────────────────┘


### Data Model — Key Entities

conjuntos
├── id, name, address, city, total_units, whatsapp_phone_number_id
└── subscription_tier, trial_ends_at, is_active

conjunto_modules ← feature flag table
└── conjunto_id, module_slug, enabled_at

units
└── conjunto_id, unit_number, floor, tower, coeficiente, type

unit_residents ← junction: user ↔ unit
└── user_id, unit_id, role (owner|renter), is_primary

users
└── id, name, email, phone, consent_given_at, consent_version

notices
└── conjunto_id, category, title, body, sent_at, created_by

notice_deliveries
└── notice_id, user_id, delivered_at, read_at, channel

common_areas
└── conjunto_id, name, capacity, rules (JSONB)

reservations
└── common_area_id, unit_id, starts_at, ends_at, status, confirmed_at

assemblies  ← schema defined at MVP; feature implemented in v1.1
└── conjunto_id, title, scheduled_at, quorum_threshold, voting_mode

assembly_attendees  ← v1.1
└── assembly_id, user_id, unit_id, attended_as (self|proxy), proxy_for_unit_id

ballot_items  ← v1.1
└── assembly_id, title, description, order

votes ← immutable, append-only  ← v1.1
└── ballot_item_id, unit_id, voter_id, choice, voted_at

financial_accounts
└── unit_id, cuota_amount, billing_day

transactions
└── account_id, type (charge|payment), amount, recorded_by, external_ref

documents
└── conjunto_id, category, name, file_url, version, uploaded_by

maintenance_requests
└── unit_id, category, description, status, photo_urls (array)

visitor_authorisations
└── unit_id, visitor_name, visitor_id_number, valid_from, valid_until

access_logs
└── authorisation_id, entry_at, exit_at, logged_by


### Key Technical Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Multi-tenancy model | Shared database, tenant column on every table, Supabase RLS | Simplest for MVP; RLS enforces isolation at DB level |
| Module gating | `conjunto_modules` table + Next.js middleware | One DB query at auth time; cached in session; no code duplication |
| WhatsApp delivery | Meta Cloud API webhook + Edge Function queue | Edge Function retries on failure; webhook confirms delivery |
| Assembly quorum (v1.1) | Supabase Realtime subscription on `assembly_attendees` | Push updates to all open dashboards without polling |
| PDF generation | Edge Function calling `@react-pdf/renderer` | Keeps PDF logic server-side; avoids browser memory issues for large actas |
| Voting immutability (v1.1) | `votes` table is INSERT-only; no UPDATE/DELETE RLS policy | Enforced at database level, not just application level |

---

## 3. Sprint Plan

> Assumes 1 developer, full-time. Each sprint = 1 week unless noted.

---

### Sprint 0 — Foundation (1 week)
**Tasks:**
- Init Turborepo monorepo: `apps/web` (Next.js 15), `packages/db` (Prisma schema + client), `packages/validators` (Zod schemas)
- Configure Supabase project: PostgreSQL, Auth, Storage buckets
- Implement `conjuntos`, `units`, `users`, `unit_residents`, `conjunto_modules` schema + migrations
- Configure Supabase RLS policies for tenant isolation
- Set up Vercel project + GitHub Actions CI (lint, type-check, migration check)
- Implement Next.js middleware: session validation + module-access guard

**Deliverable:** Deployable skeleton with working login, tenant isolation confirmed via RLS tests, module toggle working end-to-end.

---

### Sprint 1 — Onboarding & User Management (2 weeks)
**Tasks:**
- Administrator registration flow: email+password, MFA setup, Ley 1581 consent screen
- Conjunto registration form (FR-057): name, address, city, units count
- CSV bulk-import for units with validation preview (FR-058–FR-059)
- WhatsApp resident invite dispatch via Meta Cloud API template (FR-060)
- Resident magic-link authentication flow (FR-003)
- Role assignment UI: Administrator, Resident (owner/renter), Board Member, Security Guard (FR-001–FR-002)
- Subscription tier selection + module toggle UI in admin settings
- Resident directory page (admin view)

**Deliverable:** An administrator can register, import their unit list from CSV, and send WhatsApp invitations. Residents can accept and log in. Demo-able end-to-end onboarding.

---

### Sprint 2 — Communications (2 weeks)
**Tasks:**
- Meta Cloud API webhook receiver + delivery status handler (FR-013)
- Notice composer UI: category selector, resident targeting (FR-011, FR-014)
- WhatsApp template message dispatch queue via Edge Function
- Multi-channel emergency broadcast: WhatsApp + email (FR-012)
- Notice inbox for residents (web view)
- Automated payment reminder scheduler (FR-015): cron Edge Function
- Resident notification opt-out preferences (FR-016)
- Delivery receipt dashboard for administrators (FR-013)

**Deliverable:** Administrator broadcasts an emergency notice; all residents receive it on WhatsApp within 30 seconds; admin sees delivery/read status per resident.

---

### Sprint 3 — Reservations (1.5 weeks)
**Tasks:**
- Common-area definition UI for admins (FR-017): name, capacity, hours, booking rules
- Availability calendar for residents (FR-018)
- Reservation conflict check using DB-level lock (FR-019)
- Auto-approve or manual-approve toggle per common area (FR-021)
- WhatsApp confirmation message with reservation details (FR-020)
- Cancellation flow with configurable lead-time enforcement (FR-022)
- Per-resident weekly limit enforcement (FR-023)
- Admin calendar view across all common areas (FR-024)

**Deliverable:** Resident books the salón social from their phone; receives WhatsApp confirmation; admin sees the booking on calendar; double-booking attempt is rejected.

---

### Sprint 4 — Financial Tracking (1 week)
**Tasks:**
- Unit financial account setup: cuota amount, billing cycle (FR-036)
- Manual payment recording form for administrators (FR-037)
- Resident account statement view: charges, payments, balance (FR-038)
- CSV payment ledger export (FR-042)
- *Paz y salvo* PDF generation for zero-balance units (FR-041)

**Deliverable:** Admin records a cash payment; balance updates; resident sees their statement; paz y salvo is downloadable.

---

### Sprint 5 — Hardening & Launch Prep (1.5 weeks)
**Tasks:**
- OWASP Top 10 audit: input validation (Zod on all API routes), CSRF tokens, SQL injection review, auth header checks (NFR-016)
- Rate limiting on all API routes (NFR-014)
- File upload malware scan integration (ClamAV via Edge Function or VirusTotal API) (NFR-015)
- Audit log implementation for votes, consents, payments (NFR-021)
- WCAG 2.1 AA pass on all core flows (NFR-017–NFR-020)
- Performance test: 200 concurrent users, verify NFR-001 thresholds
- Privacy policy + consent screen in Spanish (NFR-023)
- Data export endpoint for Ley 1581 subject requests (NFR-022)
- End-to-end smoke test on staging with a real WhatsApp sandbox number

**Deliverable:** All MUST HAVE NFRs verified. OWASP checklist complete. Platform ready for beta.

---

### Sprint 6 — Beta & Iteration (1 week)
**Tasks:**
- Onboard 2–3 real conjuntos in beta (goal: ≥ 1 completes an assembly on the platform)
- Usability test onboarding flow with 3 administrators (target: ≤ 30 min, FR-009/US-009)
- Fix top-5 usability issues from beta feedback
- WhatsApp Business API production number verification (if not done; allow 2-week buffer)
- Monitoring: Vercel Analytics, Supabase metrics dashboards

**Deliverable:** At least 1 real conjunto fully onboarded with active residents using communications and reservations. Onboarding under 30 minutes confirmed. Bug backlog triaged.

---

**Total MVP Timeline: ~8.5 weeks (≈ 9 weeks with buffer)**

---

## 4. Roadmap (Post-MVP)

### v1.1 — Assembly & Voting (3 weeks post-MVP)
**Theme:** Deliver the highest-value governance feature once the core platform is stable and real conjuntos are active.
- Assembly creation with agenda items and voting mode (binding/advisory) (FR-027, FR-034)
- *Convocatoria* dispatch: WhatsApp + email, 15-day enforcement (FR-028)
- Digital *poder*/proxy submission with timestamp record (FR-029)
- Coeficiente-weighted quorum calculator per Ley 675 (FR-025–FR-026)
- Realtime quorum progress bar via Supabase Realtime (FR-030)
- Ballot UI: A favor / En contra / Abstención per agenda item (FR-031)
- Vote immutability enforcement at RLS level + confirmation receipt (FR-032)
- PDF *acta* generation: attendees, coeficientes, results, timestamps (FR-033)
- Full voting audit log (FR-035)

### v1.2 — Online Payments & Document Library (4 weeks post-v1.1)
**Theme:** Remove manual friction from the administrator's financial workflow.
- Online cuota payment via PSE + card through Wompi (FR-039–FR-040)
- Automatic receipt via WhatsApp + email on successful payment (FR-040)
- Document library (FR-043–FR-046): upload, categorise, version, browse
- Payment webhook handling + idempotent transaction recording
- Paz y salvo auto-issue on payment confirmation

### v1.3 — Maintenance & Visitor Authorization (3 weeks post-v1.2)
**Theme:** Close the operational loop for administrators and unlock the Completo tier.
- Maintenance request submission with photo attachments (FR-047–FR-051)
- WhatsApp notification on status change for maintenance requests (FR-049)
- Visitor pre-authorisation by residents (FR-052–FR-053)
- Security guard search + entry/exit logging UI (FR-054–FR-055)
- Resident WhatsApp notification on visitor check-in (FR-056)

### v1.4 — Polish, Analytics & Board Tools (2 weeks post-v1.3)
**Theme:** Build trust with the *consejo de administración* and administrators who want data.
- Financial summary dashboard: budget vs. actual, overdue units chart (US-021)
- Board member approval workflow for assembly decisions (US-022)
- Notice read-rate analytics dashboard for administrators (US-002)
- Admin mobile experience audit + PWA manifest (add-to-homescreen)
- WhatsApp delivery failure retry logic with fallback to email

### v2.0 — Native Mobile App & Multi-Property (3 months post-v1.4)
**Theme:** Become the primary interface for residents, not just administrators.
- React Native (Expo) app for residents: reservations, voting, maintenance, payments
- Push notifications via Expo Push / Firebase Cloud Messaging
- Multi-property management dashboard for property management companies (US-010)
- Biometric authentication for mobile (Face ID / fingerprint)
- Offline-first reservation lookup for security guards

### v2.1 — Expanded Modules (Parking, Pets, Marketplace)
**Theme:** Grow ARPU by unlocking post-v2 out-of-scope items as premium add-ons.
- Parking management module (bookable + assigned spots)
- Pet registry (vaccination records, incident log)
- Community marketplace / classifieds board
- Noise complaint formal workflow with escalation

---

## 5. Risks & Mitigations

| # | Risk | Probability | Impact | Mitigation |
|---|------|-------------|--------|------------|
| 1 | **WhatsApp Business API approval delay** — Meta can take 2–4 weeks to verify a Business account and approve template messages. | High | High | Start Meta Business verification on day 1 of Sprint 0, in parallel with development. Build email as full fallback for every WhatsApp touchpoint. Pre-fill template messages to maximise first-attempt approval rate. |
| 2 | **Supabase RLS complexity breaks tenant isolation** — As the schema grows, RLS policies become hard to reason about and may allow cross-tenant data leakage. | Medium | Critical | Enforce schema-level tenant column on every table. Write automated integration tests that attempt cross-tenant access and assert rejection. Review RLS policies every sprint. |
| 3 | **Digital assembly voting legality challenged (pre-v1.1)** — A copropietario or board may dispute the legal validity of a digital vote under their reglamento interno, especially for binding resolutions. | Medium | High | Default all voting to "advisory" mode (FR-034). Add in-app legal disclaimer on assembly creation. Engage a Colombian PH lawyer before v1.1 ships — this is a pre-ship gate for that release. Document the legal advisory in the terms of service. |
| 4 | **WhatsApp message cost overrun** — If early conjuntos send high-volume broadcasts, WhatsApp API costs could exceed subscription revenue, especially on Esencial tier. | Medium | Medium | Enforce hard monthly cap of 200 messages on Esencial tier at API gateway level. Monitor cost per tenant via Meta Business Manager. Escalate plan automatically when cap is near. |
| 5 | **CSV import data quality problems** — Most administrators have unit data in informal Excel files with inconsistent formatting, missing coeficientes, or duplicate entries. | High | Medium | Build a robust CSV validator with clear Spanish-language error messages (FR-059). Provide a downloadable CSV template during onboarding. Offer a 30-minute onboarding assist call for the first 20 conjuntos to reduce early churn. |

---

## 6. Open Questions

Decisions requiring a human answer before development begins:

| # | Question | Why It Matters |
|---|----------|---------------|
| 1 | **Who operates the WhatsApp Business API account?** Will the platform use a single Meta WABA (phone number) on behalf of all conjuntos, or will each conjunto connect their own WABA? | Single WABA is simpler but messages come from a generic number (lower trust). Per-conjunto WABA is higher trust but creates an onboarding dependency on Meta approval per property. This changes the onboarding flow and message template strategy. |
| 2 | **Has a Colombian PH lawyer been consulted on digital voting under Ley 675?** | Determines whether binding voting can be offered in v1.1, or if it must be advisory-only indefinitely. This is a pre-ship gate for the Assembly module — must be resolved before v1.1 development begins. |
| 3 | **What is the target launch date?** | 10.5 weeks of sprints + Meta API approval time (allow 3 weeks buffer) = ~13–14 weeks total. A hard launch date would determine if Sprint 6 (hardening) can be full-length or must be compressed. |
| 4 | **Is there an existing conjunto willing to be the first beta tester?** | Beta access to a real conjunto is critical for Sprint 7. Without it, validation is theoretical. |
| 5 | **Will the platform handle Wompi merchant registration, or will each conjunto register their own Wompi account?** | Platform-level merchant = simpler UX but requires collecting payout bank details per conjunto and handling Colombian financial regulation around acting as a payments intermediary. Per-conjunto Wompi = slower onboarding but no regulatory risk. This decision must be made before v1.1. |