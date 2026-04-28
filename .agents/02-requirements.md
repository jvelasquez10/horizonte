# Requirements Document — APP Propiedad Horizontal

> Status: Draft  

> Date: 2026-03-26  
> Source: `.agents/01-research.md`

---

## 1. Product Vision

**Vision**: A mobile-first platform that gives Colombian residential condo communities (*conjuntos cerrados*) a single, legally-compliant channel for official communication, common-area reservations, and assembly governance — meeting residents where they already are: WhatsApp.

**Problem statement**: Administrators of Colombian *propiedad horizontal* communities manage critical operations — notices, reservations, voting, payment tracking — through disconnected channels: personal WhatsApp groups, paper circulars, and spreadsheets. This creates lost information, double bookings, chronically low assembly quorum, and zero audit trail. Residents are uninformed, disengaged, and frustrated.

**Success metrics**:
- ≥ 70% of registered residents in an onboarded conjunto interact with at least one notification per month within 90 days of launch.
- Administrators report ≥ 50% reduction in time spent on reservation conflict resolution (measured via post-launch survey at 6 months).
- Assembly quorum achieved on first call in ≥ 60% of assemblies held through the platform (baseline: chronically below 50% per research).
- Monthly active conjunto retention ≥ 80% at 12 months post-activation.
- Average onboarding time for a new administrator ≤ 30 minutes (measured in usability testing).

---

## 2. User Stories

### Persona: Carlos — Part-Time Administrator

| ID | Story | Priority |
|----|-------|----------|
| US-001 | As an administrator, I want to send an official notice to all residents through WhatsApp so that I do not need to print or post physical circulars. | MUST HAVE |
| US-002 | As an administrator, I want to see which residents have read an official notice so that I can follow up with those who have not acknowledged it. | SHOULD HAVE |
| US-003 | As an administrator, I want to manage common-area reservations from a single calendar so that I can prevent double bookings without manual coordination. | MUST HAVE |
| US-004 | As an administrator, I want to view the payment status of every unit at a glance so that I can identify overdue accounts without cross-referencing spreadsheets. | MUST HAVE |
| US-005 | As an administrator, I want to call a virtual assembly with a digital voting ballot so that I can achieve legal quorum without requiring all owners to attend in person. | MUST HAVE |
| US-006 | As an administrator, I want to generate a signed PDF *acta* of every assembly automatically so that there is a permanent legal record of decisions. | MUST HAVE |
| US-007 | As an administrator, I want to upload documents (reglamento, financial reports, actas) to a shared library so that residents can access them at any time. | SHOULD HAVE |
| US-008 | As an administrator, I want to receive and track maintenance requests from residents so that open issues do not get lost. | SHOULD HAVE |
| US-009 | As an administrator, I want to onboard my conjunto by myself in ≤ 30 minutes so that I do not depend on technical support. | MUST HAVE |
| US-010 | As an administrator managing multiple conjuntos, I want a single dashboard to switch between properties so that I can manage all clients without separate logins. | NICE TO HAVE |

### Persona: María — Busy Resident / Copropietaria

| ID | Story | Priority |
|----|-------|----------|
| US-011 | As a resident, I want to receive official complex notices on WhatsApp so that I don't miss critical alerts in a noisy group chat. | MUST HAVE |
| US-012 | As a resident, I want to book a common area (salón social, BBQ zone) from my phone so that I can confirm availability and reserve without calling anyone. | MUST HAVE |
| US-013 | As a resident, I want to cancel or modify my reservation up to 24 hours in advance so that the space becomes available for others. | MUST HAVE |
| US-014 | As a resident, I want to vote in an assembly from my phone so that I do not have to attend a weeknight meeting in person. | MUST HAVE |
| US-015 | As a resident, I want to see my current cuota balance and payment history so that I know what I owe and have paid. | MUST HAVE |
| US-016 | As a resident, I want to pay my cuota online (PSE or card) so that I do not need to make a bank transfer manually. | SHOULD HAVE |
| US-017 | As a resident, I want to report a maintenance issue with a photo and description so that the administrator receives it immediately. | SHOULD HAVE |
| US-018 | As a resident, I want to pre-authorise a visitor by name and ID so that security can verify them without calling me. | SHOULD HAVE |
| US-019 | As a resident, I want to access the conjunto's reglamento and past assembly minutes so that I can refer to rules without asking the administrator. | SHOULD HAVE |

### Persona: Don Jorge — Board President (*Consejo de Administración*)

| ID | Story | Priority |
|----|-------|----------|
| US-020 | As a board member, I want to see the agenda, attendees, and quorum status of an assembly in real time so that I can verify legal compliance. | MUST HAVE |
| US-021 | As a board member, I want to view a financial summary (budget vs. actual) so that I can hold the administrator accountable. | SHOULD HAVE |
| US-022 | As a board member, I want to approve or reject decisions through the platform so that there is an auditable record of board actions. | SHOULD HAVE |

### Persona: Vigilancia — Security Guard

| ID | Story | Priority |
|----|-------|----------|
| US-023 | As a security guard, I want to look up a pre-authorised visitor by name or ID so that I can grant or deny entry in under 30 seconds. | SHOULD HAVE |
| US-024 | As a security guard, I want to log each visitor entry and exit so that there is a timestamped access record. | SHOULD HAVE |

---

## 3. Functional Requirements

### Module A: Authentication & User Management

| ID | Requirement |
|----|-------------|
| FR-001 | The system shall support role-based access control with at least four roles: Administrator, Resident, Board Member, and Security Guard. |
| FR-002 | Each role shall have a distinct set of permissions that restricts access to only the features relevant to that role. |
| FR-003 | Residents shall be able to authenticate via a magic link sent to their registered WhatsApp number or email address. |
| FR-004 | Administrators shall authenticate via email and password with multi-factor authentication available. |
| FR-005 | The system shall support a resident being associated with one or more units in a conjunto (owner with multiple units). |
| FR-006 | Each unit shall be assignable to one owner-resident (*copropietario*) and optionally one or more renter-residents (*arrendatarios*). Only the copropietario holds voting rights. |
| FR-007 | Administrators shall be able to invite residents by uploading a CSV file with unit number, name, phone, and email. |
| FR-008 | The system shall collect and record explicit data-processing consent from each user at registration, compliant with Ley 1581 de 2012. |
| FR-009 | Users shall be able to request deletion of their personal data through the platform, with a maximum 15-business-day processing window. |

### Module B: Official Communications & Notifications

| ID | Requirement |
|----|-------------|
| FR-010 | The system shall send official notices to all residents via WhatsApp Business API template messages. |
| FR-011 | The system shall support at least four notice categories: General, Urgent/Emergency, Assembly Convocatoria, and Scheduled Maintenance. |
| FR-012 | Emergency notices shall be delivered via WhatsApp, push notification (if app installed), and email simultaneously. |
| FR-013 | The system shall record a delivery receipt and read timestamp for each notice per recipient. |
| FR-014 | Administrators shall be able to target notices to a subset of residents (e.g., specific floor, tower, or unit range). |
| FR-015 | The system shall send automated payment-due reminders via WhatsApp at configurable intervals (e.g., 7 days before due date, on due date, 7 days after). |
| FR-016 | Residents shall be able to opt out of non-mandatory notice categories (e.g., community classifieds) without losing access to emergency or official notices. |

### Module C: Common-Area Reservations

| ID | Requirement |
|----|-------------|
| FR-017 | Administrators shall be able to define common areas with a name, description, capacity, available hours, and maximum booking duration. |
| FR-018 | Residents shall be able to view available time slots for any common area and submit a reservation request. |
| FR-019 | The system shall prevent two reservations from overlapping for the same common area and time slot. |
| FR-020 | Reservation confirmation shall be sent to the resident via WhatsApp within 60 seconds of approval. |
| FR-021 | Administrators shall be able to configure whether reservations require manual approval or are automatically confirmed. |
| FR-022 | Residents shall be able to cancel a confirmed reservation up to a configurable lead time (default: 24 hours before). |
| FR-023 | The system shall enforce per-resident reservation limits configurable by the administrator (e.g., 1 reservation per common area per week). |
| FR-024 | Administrators shall see a calendar view of all reservations across all common areas. |

### Module D: Assembly Governance & Voting

| ID | Requirement |
|----|-------------|
| FR-025 | The system shall calculate quorum for each assembly based on the sum of *coeficientes de copropiedad* of attending or represented units, as required by Ley 675 de 2001. |
| FR-026 | A unit's *coeficiente de copropiedad* shall be stored at the unit level and used as the vote weight for all ballot items. |
| FR-027 | Administrators shall be able to create an assembly with a date, agenda items, and a deadline for proxy submission. |
| FR-028 | The system shall send a formal *convocatoria* to all *copropietarios* via WhatsApp and email at least 15 calendar days before the assembly date. |
| FR-029 | *Copropietarios* shall be able to submit a digital *poder* (proxy) authorising another resident to vote on their behalf, with a record of the authorisation timestamp. |
| FR-030 | The system shall display real-time quorum progress as residents check in or register their digital attendance. |
| FR-031 | Ballot items shall support at least three vote options: *A favor*, *En contra*, *Abstención*. |
| FR-032 | Votes shall be immutable once submitted; the system shall display a confirmation receipt to the voter. |
| FR-033 | The system shall generate a signed PDF *acta de asamblea* that includes: attendees, coeficientes represented, quorum percentage, ballot results per agenda item, and timestamps. |
| FR-034 | Administrators shall be able to configure whether a voting session is binding or advisory, to accommodate different *reglamentos internos*. |
| FR-035 | The complete voting record (who voted for what, when) shall be stored and downloadable by administrators for legal audit purposes. |

### Module E: Financial Tracking

| ID | Requirement |
|----|-------------|
| FR-036 | The system shall store a monthly cuota amount per unit, configurable by the administrator. |
| FR-037 | Administrators shall be able to record manual payments (cash, bank transfer) against a unit account. |
| FR-038 | Residents shall be able to view their account statement showing charges, payments, and current balance. |
| FR-039 | The system shall support online payment via PSE (bank transfer) and credit/debit card through an integrated Colombian payment gateway (Wompi or equivalent). |
| FR-040 | Upon successful payment, the system shall issue a digital payment receipt to the resident via WhatsApp and email. |
| FR-041 | The system shall generate a *paz y salvo* certificate for units with a zero or credit balance, downloadable as PDF. |
| FR-042 | Administrators shall be able to export a full payment ledger in CSV format. |

### Module F: Document Library

| ID | Requirement |
|----|-------------|
| FR-043 | Administrators shall be able to upload documents in PDF format to a shared library, assigning each a category (e.g., *Reglamento*, *Actas*, *Finanzas*, *Circulares*). |
| FR-044 | All authenticated residents shall be able to browse and download documents from the library. |
| FR-045 | Each document shall record the upload date, uploader name, and version number. |
| FR-046 | Document storage shall enforce a maximum file size of 25 MB per file. |

### Module G: Maintenance Requests

| ID | Requirement |
|----|-------------|
| FR-047 | Residents shall be able to submit a maintenance request with a text description, category (e.g., plumbing, electrical, common area), and up to 3 photo attachments (each ≤ 10 MB). |
| FR-048 | Each maintenance request shall have a status cycle: *Recibida → En revisión → En progreso → Resuelta → Cerrada*. |
| FR-049 | Residents shall receive a WhatsApp notification whenever the status of their request changes. |
| FR-050 | Administrators shall be able to add internal notes and a resolution description to each request. |
| FR-051 | Administrators shall see a list view of all open requests, sortable by date and category. |

### Module H: Visitor Authorisation (Security)

| ID | Requirement |
|----|-------------|
| FR-052 | Residents shall be able to pre-authorise a visitor by entering the visitor's full name, ID document type and number, and expected visit date/time window. |
| FR-053 | Security guards shall be able to search for an authorisation by visitor name or ID number. |
| FR-054 | The system shall display the authorisation status (valid, expired, not found) within 5 seconds of a search query. |
| FR-055 | Security guards shall log the actual entry and exit time for each visitor, creating a timestamped access record. |
| FR-056 | Residents shall receive a WhatsApp notification when their pre-authorised visitor checks in. |

### Module I: Conjunto Onboarding

| ID | Requirement |
|----|-------------|
| FR-057 | An administrator shall be able to register a new conjunto by providing: name, address, city, total units, and administrator contact details. |
| FR-058 | Administrators shall be able to bulk-import unit data (unit number, floor/tower, coeficiente, owner name, owner contact) via CSV upload. |
| FR-059 | The system shall validate CSV imports and display a summary of errors (e.g., missing coeficiente, duplicate unit numbers) before committing the import. |
| FR-060 | The system shall send WhatsApp invitations to residents once the administrator activates the conjunto. |

---

## 4. Non-Functional Requirements

### Performance

| ID | Requirement |
|----|-------------|
| NFR-001 | API responses for read operations (listing reservations, viewing notices, checking payment status) shall complete in ≤ 500 ms at the 95th percentile under a load of 200 concurrent users. |
| NFR-002 | WhatsApp template messages shall be dispatched to the WhatsApp Business API within 30 seconds of the administrator triggering a broadcast. |
| NFR-003 | The web admin dashboard shall achieve a Largest Contentful Paint (LCP) of ≤ 2.5 seconds on a 4G mobile connection (simulated 20 Mbps). |
| NFR-004 | PDF generation (acta, paz y salvo, payment receipt) shall complete in ≤ 10 seconds. |
| NFR-005 | Reservation conflict checks shall execute in ≤ 200 ms. |

### Scalability

| ID | Requirement |
|----|-------------|
| NFR-006 | The system shall support a single conjunto with up to 1,000 units without degradation of NFR-001 thresholds. |
| NFR-007 | The system architecture shall support multi-tenancy for at least 10,000 conjuntos simultaneously without cross-tenant data leakage. |
| NFR-008 | The notification pipeline shall be capable of delivering 50,000 WhatsApp messages within 60 minutes (batch broadcast scenario). |

### Availability

| ID | Requirement |
|----|-------------|
| NFR-009 | The platform shall maintain ≥ 99.5% uptime monthly (excluding scheduled maintenance windows communicated ≥ 24 hours in advance). |
| NFR-010 | Scheduled maintenance windows shall not exceed 2 hours per month and shall be performed between 01:00 and 05:00 Colombia time. |

### Security

| ID | Requirement |
|----|-------------|
| NFR-011 | All data in transit shall be encrypted using TLS 1.2 or higher. |
| NFR-012 | All personally identifiable information (PII) stored at rest shall be encrypted using AES-256. |
| NFR-013 | The system shall enforce a failed-login lockout after 5 consecutive failed attempts, with a 15-minute lockout period. |
| NFR-014 | API endpoints shall implement rate limiting of ≤ 100 requests per minute per authenticated user. |
| NFR-015 | File uploads shall be scanned for malware before being stored or made available for download. |
| NFR-016 | The system shall pass an OWASP Top 10 security audit before first production deployment. |

### Accessibility

| ID | Requirement |
|----|-------------|
| NFR-017 | All web interfaces shall conform to WCAG 2.1 Level AA standards. |
| NFR-018 | All form inputs shall have programmatically associated labels readable by screen readers. |
| NFR-019 | The minimum touch target size for interactive elements on mobile shall be 44 × 44 dp. |
| NFR-020 | Colour-alone shall never be the sole means of conveying status information (e.g., reservation confirmed vs. pending). |

### Legal & Privacy

| ID | Requirement |
|----|-------------|
| NFR-021 | The system shall maintain an audit log of all actions that modify assembly voting records, user consent records, and payment records, retaining logs for a minimum of 5 years. |
| NFR-022 | The platform shall provide a mechanism for administrators to export all data for a specific usuario or unit in machine-readable format (JSON or CSV) within 5 business days of a data subject request. |
| NFR-023 | The platform shall display a Spanish-language privacy policy and data processing notice compliant with Ley 1581 de 2012 before any personal data is collected. |

---

## 5. Constraints & Assumptions

### Technical Constraints

- The platform must support Android 10+ and iOS 15+ for any native mobile components.
- The platform must render correctly on Chrome 110+, Firefox 115+, Safari 16+, and the Samsung Internet browser (dominant in Colombia's mid-range Android market).
- WhatsApp interactions are limited to Meta-approved template messages for outbound notifications; free-form messaging is only available within a 24-hour customer service window opened by the resident.
- PSE integration requires a payment gateway intermediary (e.g., Wompi, PayU); direct bank integration is not available to third parties.

### Business Constraints

- The product must have a free-trial period sufficient for administrators to evaluate value before requiring payment (minimum 30 days free).
- The pricing model must be denominated in COP and must not require international credit cards for payment.
- The initial version is scoped for the Colombian market only; internationalisation (multi-language, multi-currency) is not required for v1.

### Legal Constraints

- Digital assembly voting via this platform constitutes advisory voting by default. Binding digital voting must be enabled only after the administrator confirms that their internal *reglamento* permits it (FR-034).
- The platform must not store copies of Colombian national ID (*cédula*) images or biometric data.

### Assumptions

- Administrators have a smartphone with WhatsApp installed and an active phone number registered with Meta's WhatsApp Business API.
- Conjuntos already have a list of unit owners (*copropietarios*) with phone numbers, which they will provide during onboarding.
- Each conjunto has a single primary administrator account; multi-administrator support is not assumed for v1.
- Residents in the target market have access to a smartphone with WhatsApp and an internet connection (mobile data or Wi-Fi).
- The *coeficientes de copropiedad* for each unit are available in the conjunto's founding documents (*escritura de constitución*) and can be provided by the administrator.

---

## 6. Out of Scope (v1)

The following features are explicitly excluded from the first version and may be considered for future releases:

1. **Full in-app accounting/bookkeeping** — The platform records payment receipts and balances but does not replace a full accounting system (e.g., generating NIIF-compliant financial statements or integrating with DIAN for tax reporting).
2. **Parking management** — Booking or tracking allocated and visitor parking spaces.
3. **Pet registry** — Registering pets, vaccination records, or incident logging.
4. **Community marketplace / classifieds** — Resident-to-resident buy/sell/services board.
5. **Vendor and contractor management** — Contract storage, expiry alerts, or performance reviews for external service providers.
6. **Physical access control integration** — The visitor authorisation module is a digital log only; it does not integrate with turnstile hardware, intercoms, or CCTV systems in v1.
7. **Multi-language support** — The platform will be Spanish (Colombia) only.
8. **Native iOS / Android app** — v1 targets a mobile-responsive web application; a native mobile app is a post-v1 priority.
9. **Noise complaint formal workflow** — Timestamped complaint/response/escalation workflows for coexistence issues.
10. **Document digitisation / OCR** — Scanning and indexing of legacy paper records.
11. **Multi-property management dashboard** — Aggregate view across multiple conjuntos for property management companies (US-010).