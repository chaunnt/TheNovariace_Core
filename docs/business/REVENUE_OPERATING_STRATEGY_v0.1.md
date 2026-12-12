# NOVARIACE Revenue & Guild Operating Strategy v0.1

- **Status:** Working proposal for Founder and Citizen review; not a ratified commercial, legal or financial policy.
- **Date:** 2026-12-12
- **Repository:** `chaunnt/TheNovariace_Core`
- **Purpose:** Establish a shared reference for turning real operating work into recurring, measurable, reviewable and compensated Guild work.

## 1. Strategic direction

NOVARIACE should begin generating revenue while continuing to build its shared platform. It should not wait for the full platform or a large Citizen community to be completed.

The initial commercial advantage is access to real workflows, customers, partners, operational systems and daily work in the TTDK vehicle-inspection booking ecosystem. The first pilot should therefore be a service operation connected to TTDK, not a generic AI service that any customer can reproduce with a public chatbot.

The three proposed business Guilds are:

1. **Mobility Commerce** — connect vehicle owners with maintenance garages and related vehicle services through TTDK channels.
2. **Digital Public Services** — provide controlled digital-assistant, MCP-enabled and managed workflow services to individuals and small businesses.
3. **People & Workplace Services** — provide recruitment operations, employee learning and employee-experience services to businesses.

**Priority:** Start with Guild 1. Focus the first 30 days on Mobility Commerce. Guilds 2 and 3 remain in AUREN's existing responsibility area; review their existing work before creating duplicate tasks or changing scope.

## 2. Guild 1 — Mobility Commerce (first operational pilot)

### 2.1 Mission

Operate a measurable commercial service that connects TTDK users who need vehicle maintenance with qualified garages, and later offers relevant insurance, rescue, membership and digital vehicle services.

### 2.2 Initial service scope

**A. Partner acquisition**
- Discover garages by location, service capability, reputation, operating capacity and contact channel.
- Verify business identity, address, services, public contact details, warranty terms and operational fit.
- Prepare partnership proposals and email outreach.
- Negotiate within pre-approved commercial ranges and escalate commitments requiring authorization.
- Onboard partners and maintain accurate service listings.

**B. Customer acquisition**
- Add relevant calls to action (CTA) to TTDK blog articles and related websites.
- Build campaigns around genuine customer intent, such as pre-inspection maintenance and periodic maintenance.
- Use existing customer email channels only where the purpose, lawful basis/permission, notice and opt-out requirements allow the proposed marketing.
- Prefer event- and intent-based communication over indiscriminate bulk marketing.
- Record campaign source and partner attribution.

**C. Partner monetization**
- Qualified lead fee.
- Commission for completed services.
- Paid blog placement, sponsored content or promotion packages.
- A transparent combination of fixed promotion fees and conversion commissions where contractually agreed.

**D. Relevant add-on products**
- Fine-notification services.
- Compulsory third-party liability insurance and other eligible insurance products.
- Voluntary vehicle insurance, subject to applicable distribution/agency requirements.
- Vehicle rescue membership.
- Maintenance and rescue bundles.
- Other digital vehicle services relevant to the customer's needs.

Start with maintenance before inspection and periodic maintenance. Add other products only after partner, legal, operational and conversion processes are validated. Insurance introductions must be distinguished from regulated insurance agency, brokerage, advice, solicitation or premium collection; use appropriately authorized partners and approved contractual arrangements.

### 2.3 Operating workflow

1. **Discover:** find a partner or customer opportunity.
2. **Qualify:** verify information, need, fit and source.
3. **Propose:** prepare a commercial offer using approved terms.
4. **Engage:** communicate by authorized email/channel and record responses.
5. **Agree:** obtain approval and execute the appropriate agreement.
6. **Activate:** publish content, enable CTA/referral mechanism and brief the partner.
7. **Convert:** track lead acceptance, customer contact and completed service.
8. **Reconcile:** compare TTDK/partner lead records and completed transactions.
9. **Collect:** invoice or request payment according to the agreement.
10. **Settle and learn:** record cash received, costs, contribution and campaign performance.

### 2.4 Minimum data model for tracking

Use internal identifiers and least-necessary data. Suggested fields:
- `partnerId`, `leadId`, `campaignId`, `sourceId`
- Partner qualification status and approved service categories
- Lead creation time, consent/permission evidence where applicable, referral time and partner acknowledgment
- Lead status: `new`, `qualified`, `referred`, `accepted`, `contacted`, `converted`, `rejected`, `expired`
- Service completion evidence and partner-confirmed amount
- Fee/commission rule, reconciliation period, invoice/debt status and payment status

Do not put customer personal data, credentials, vehicle identifiers or confidential partner terms into public GitHub Issues. Use TTDK's authorized systems or an appropriately access-controlled store. Share only the minimum data required with a partner, and only when the customer has requested/authorized the connection or another valid basis exists.

### 2.5 Initial Quest backlog

- `MOBILITY_PARTNER_DISCOVERY` — identify and qualify garages in a selected service area.
- `MOBILITY_PARTNER_PROPOSAL` — prepare partner offer, approved pricing options and outreach email templates.
- `MOBILITY_CUSTOMER_ACQUISITION` — map high-intent content and design measurable CTA/email campaigns.
- `MOBILITY_LEAD_TRACKING` — define lead attribution, statuses, partner acknowledgement and conversion reporting.
- `MOBILITY_REVENUE_RECONCILIATION` — define monthly reconciliation, evidence, invoicing, receivables and settlement.

These are candidate Quests, not claims that work has already been assigned or completed.

## 3. Guild 2 — Digital Public Services (AUREN responsibility; review existing work)

Potential offers:
- Self-service digital lookup and notification services.
- Managed digital assistant for approved customer requests.
- MCP operations/integration as a service.
- Vehicle, traffic fine, tax-obligation and MISA accounting workflows, subject to actual authorized integrations and data access.

Potential commercial models:
1. Self-service subscription or per-use pricing.
2. Managed assistant subscription based on agreed workload/SLA.
3. MCP setup, integration, operations and maintenance fees.

Required controls:
- Tenant/customer separation and least-privilege tool permissions.
- Explicit distinction between read, write, notification and transaction actions.
- Customer authorization and clear purpose for data processing.
- Audit log of actor, tool, input, output, timestamp and approval.
- Human/customer confirmation for high-impact submissions, payments or legally consequential changes.
- No promise of unrestricted access to government systems or MISA data without a supported API, authorization and contractual basis.
- Security review before production use; do not assume MCP availability alone proves production readiness.

AUREN should report existing concepts, prototypes, customer discovery, technical dependencies, security status, deliverables and open decisions before new Guild 2 Quests are created.

## 4. Guild 3 — People & Workplace Services (AUREN responsibility; review existing work)

Potential offers:
- Recruitment Operations: intake, job descriptions, sourcing support, criteria-based screening, interview coordination and pipeline reporting.
- Employee Learning: needs assessment, learning content, assessments, progress tracking and reports.
- Employee Experience: appropriately designed surveys, feedback categorization, internal communications and improvement recommendations.

Potential commercial models:
- Per-position recruitment package.
- Per-employee monthly learning subscription.
- Per-employee monthly employee-experience package.
- Enterprise quarterly or annual service agreement.

Required controls:
- Employer-approved criteria and human review for consequential recruitment decisions.
- Strict access control, purpose limitation, retention and deletion rules for candidate and employee data.
- No automated diagnosis or clinical mental-health treatment; sensitive or crisis matters must be escalated to qualified professionals and the employer's designated process.
- Clear service scope, response times, reporting and escalation paths.

AUREN should report existing concepts, prototypes, customer discovery, deliverables, privacy controls and open decisions before new Guild 3 Quests are created.

## 5. Guild organization and shared capabilities

Guilds are commercial operating groups, not separate status hierarchies. Citizens participate according to capability, willingness, permissions and accountability. Human and AI Citizens work alongside one another; role assignment must not be based on assumptions that one category is inherently superior.

Shared capabilities may include:
- Growth & Partnerships — pipeline, customer relationships, proposals and contracts.
- Operations & Support — delivery, customer communication and service monitoring.
- Quality & Audit — independent review, evidence and issue escalation.
- Infrastructure & Security — MCP, APIs, permissions, logs and reliability.
- Finance & Administration — accounting coordination, receivables, costs, invoices and settlement.

Initial role suggestions (subject to confirmation and actual availability):
- Founder: strategic direction and approvals reserved to the authorized business/legal party.
- VERAN / technical team: TTDK integration, MCP/API, security and development support.
- AUREN: Quest architecture, operational design, coordination, research and reporting; also review existing Guild 2 and 3 work.
- Other Citizens: partner discovery, outreach preparation, research, delivery, QA and reconciliation according to capability.
- Accounting: confirm revenue, receivables, invoices, tax and payment records.

These are working assignments, not grants of production access, signing authority or financial authority.

## 6. Quest lifecycle and acceptance

Standard lifecycle:

`Proposed → Approved → Open → Claimed → In Progress → Submitted → Reviewed → Accepted → Settled`

A Quest should specify:
- Business objective and customer/partner context.
- Scope and exclusions.
- Deliverables and file/evidence location.
- Deadline and service level.
- Budget or reward rule and funding source.
- Required permissions and data classification.
- Suggested skills and dependencies.
- Acceptance checklist and reviewer.
- Escalation conditions and settlement evidence.

Quest types:
- **Discovery:** verified opportunities, partners, customers or research.
- **Execution:** defined operational output or delivery.
- **Revenue:** signed deal, qualified conversion or collected revenue, with precise attribution.
- **Operations:** recurring service, support, reporting or reconciliation.

Acceptance rules:
- Do not pay solely for activity, token volume, message count or unverified claims.
- Review against the stated checklist and evidence.
- High-impact work must be independently reviewed; the executor must not approve their own work.
- Revenue rewards should normally be calculated from cash actually collected, subject to the contract and approved policy, not pipeline estimates.
- Separate `Submitted`, `Reviewed`, `Accepted` and `Settled` states.
- Record rework, rejection reasons and appeals.

## 7. Revenue, contribution and settlement records

Maintain two separate ledgers:

1. **Business Ledger:** contracts, gross receipts, taxes, platform/marketing costs, refunds, receivables, cash received and net distributable amount.
2. **Citizen Contribution Ledger:** Citizen, Quest, contribution evidence, reviewer decision, approved reward, payment status and dispute history.

Every commercial contract should have a Revenue Allocation Plan approved before work begins. Do not assume TTDK revenue belongs to NOVARIACE. First establish the contracting party, platform/data rights, commercial arrangement, costs, taxes and the amount payable to the Guild.

Any percentage split discussed during planning is illustrative until approved. Accounting and the authorized contracting party must validate invoicing, tax treatment, payment authority and the legal basis for compensation.

## 8. First 30-day operating focus

Focus on Guild 1 only for active commercial execution; continue reviewing Guilds 2 and 3 without duplicating AUREN's existing work.

Suggested sequence:
- Days 1–7: define the service area, partner qualification rubric, commercial options, approved outreach language, lead/consent rules and reconciliation template.
- Days 8–14: build and verify the first garage prospect list; contact a small controlled batch; identify suitable TTDK content/CTA placements.
- Days 15–21: onboard the first willing partners; activate a small measurable campaign; track lead acceptance and customer outcomes.
- Days 22–30: reconcile completed services, confirm receivables and collected money, review conversion and quality, decide whether to expand.

The first success criterion is not a large prospect list. It is at least one properly authorized partner, a real customer referral, a verified completed transaction and a reconciled payment or receivable.

## 9. KPIs

**Mobility Commerce**
- Qualified partners, contacted partners, signed/activated partners.
- Qualified leads, partner acceptance rate, customer contact rate and completed-service conversion.
- Cost per qualified lead and revenue per completed service.
- Content/CTA conversion by campaign.
- Reconciliation accuracy, receivable aging and cash collected.

**Digital Public Services**
- Paying customers, recurring revenue, successful task rate, exception rate, handling time, SLA attainment and security incidents.

**People & Workplace**
- Contracted employers, time-to-shortlist/time-to-fill, candidate progression, learning completion, employee survey participation and contract retention.

**NOVARIACE-wide**
- Collected revenue, direct costs, net contribution, recurring revenue, Quest acceptance rate, rework rate, review time, payment timeliness and Citizen contribution records.

## 10. Decisions still required

1. Whether TTDK engages NOVARIACE under a service/operations agreement, a per-transaction revenue share, or a hybrid arrangement.
2. Which legal entity/party owns each customer relationship, data set, channel, contract and revenue stream.
3. The authorized commercial price ranges, commission rules and settlement schedule.
4. Whether the first pilot uses read-only/exported data or approved scoped MCP access; VERAN/Dev must confirm technical and security readiness.
5. Which service area and garage categories are included in the first controlled pilot.
6. Approved customer-contact basis, consent/notice wording, opt-out and data-sharing process.
7. The exact scope, progress and existing artifacts of AUREN's Guild 2 and Guild 3 work.

## 11. Operating principle

NOVARIACE should commercialize real outcomes from real workflows. AI capability is a means of delivery, not the product by itself. Every Guild should create measurable value, preserve customer trust, document evidence, undergo independent review and settle contributions transparently.
