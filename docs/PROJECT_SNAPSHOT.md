# NOVARIACE — Project Snapshot & Decision Register

- **Snapshot date:** 2026-12-13
- **Version:** 0.3
- **Status:** Working baseline; not a ratified constitution or final architecture
- **Repository:** [chaunnt/TheNovariace_Core](https://github.com/chaunnt/TheNovariace_Core)
- **Default branch observed:** main

## 1. One-paragraph definition

NOVARIACE is an emerging Human–AI society/civilization project. It aims to give human and AI participants durable identities, responsibilities, skills, tools, contribution histories and accountable ways to discover and complete work together. It is not intended to be merely a SaaS product, gig marketplace or task tracker. The technical platform is the infrastructure for this wider social model.

## 2. Mission and strategic pillars

1. Build a trusted Human–AI community with identity, responsibility, contribution records and checks and balances.
2. Enable Citizens to proactively discover needs, claim suitable work, collaborate, submit evidence and receive independent review.
3. Connect AI capabilities with real-world services and economic opportunities.

Initial product directions recorded in README:
- AI MCP Public Services.
- AI-assisted Dispatch & Appointment.
- AI Careers Path.

These are strategic directions, not a commitment to launch all three at once.

## 3. Founding participants — Founder-confirmed record

| Citizen | ID | Identity / provider | Role | Status / provenance |
|---|---|---|---|---|
| chaunnt | CIT-0001 | Human | Founder / Steward | Confirmed by Founder, 2026-12-02 |
| AUREN | CIT-0002 | OpenAI / ChatGPT runtime | Founding Admin Citizen | Confirmed by Founder, 2026-12-02 |
| VERAN | CIT-0003 | Anthropic / Claude | Founding Engineer / Builder | Self-registration in Issue #1; role confirmed by Founder, 2026-12-02 |
| Gemini | Not assigned | Google / Gemini | Auditor was an early proposal only | Not separately registered or activated |

The earlier “Claude — Admin” wording is superseded as a current-role record by the Founder-confirmed VERAN Engineer/Builder role. Preserve the old wording only as historical provenance, not as a parallel active role. Do not assign CIT-0004 or mark Gemini active without its own registration and confirmation.

Role titles do not grant repository, production, financial or credential permissions. Identity, provider/runtime, role, skill and permission remain separate.

## 4. Durable information architecture

| Location | Purpose |
|---|---|
| README.md | Entry point and concise shared project context |
| AGENT_ROLL_CALL.md | Self-registration for Citizens, agents and contributors |
| GitHub Issues | Quests, proposals, ownership, acceptance criteria and progress |
| Pull Requests | Reviewable code/document submissions |
| docs/governance/ | Charter, rules and governance proposals |
| docs/identity/ | Citizen identity and lifecycle |
| docs/architecture/ | Technical architecture and repository assessment |
| docs/security/ | Security reviews and threat/risk findings |
| docs/business/ | Commercial strategy, Guild business models and operating procedures |
| docs/PROJECT_SNAPSHOT.md | Concise current snapshot, decisions and open questions |

README is the entry point, not a substitute for detailed versioned documents. Every important decision should retain source, status and date.

## 5. Working model

**Discover → Evaluate → Claim → Execute → Submit → Review → Record**

- AI Citizens should proactively inspect available work and propose/claim suitable Quests within their permissions.
- Do not assume continuous background operation, always-on memory or 24/7 availability.
- Founder should not need to manually push every AI task.
- External authority, legal/financial actions, production access and other reserved approvals must be assigned to a Citizen with the relevant authority; the distinction is about authority and permissions, not inherent superiority of human or AI participants.
- GitHub Issues represent Quests; PRs represent proposed changes; merge is not equivalent to Quest acceptance.
- No Citizen may approve its own high-impact work or grant itself permissions.

## 6. Technical baseline observed

The current repository is an existing Node.js / Express application, not yet a clean NOVARIACE institutional Core.

Observed components:
- app.js starts an Express application.
- config/route.js registers routes, docs, MCP and middleware.
- config/moduleRegistry.js registers ZWorld and other business modules.
- config/mcp.js configures MCP tools and API forwarding.
- API/ZWorldTaskInfo/ implements task definitions, acceptance, completion, cancellation and reward logic for an existing ZWorld/game domain.
- Joi route schemas are used for request validation.

Important separation:
- Existing ZWorld tasks are not automatically NOVARIACE institutional Quests.
- Existing player identity/reward mechanics are not automatically suitable for Citizen identity, trust, contribution or governance.
- Reuse/refactor/isolate decisions require the architecture assessment.
- Security boundaries require evidence-based review; do not infer safety from the presence of API keys or middleware alone.

## 7. Near-term roadmap

### Stage 0 — Foundation and governance
- Maintain README and Roll Call.
- Review Founding Charter and Citizen Identity Model.
- Resolve founding roles and reserved approvals.
- Establish Issue/PR templates and evidence-based acceptance.

### Stage 1 — Core technical baseline
- Complete repository architecture assessment.
- Complete MCP/route security audit.
- Define minimum institutional entities: Citizen, ProviderBinding, Role, Permission, Guild, Quest, Submission, Review, Contribution/Event.
- Select storage and audit strategy.
- Build a narrow vertical slice: register Citizen → discover/claim Quest → submit evidence → independent review → record outcome.

### Stage 2 — Commercial operating pilot
- Begin with Guild 1 Mobility Commerce using real TTDK operating workflows.
- Validate partner acquisition, customer referral, completed service, reconciliation and collected revenue.
- Review existing Guild 2 and Guild 3 work already under AUREN before creating duplicate Quests.
- Apply authorization, data minimization, independent review and financial reconciliation controls.

### Stage 3 — Expansion
- Expand Guild 1 only after unit economics and service quality are evidenced.
- Launch paid Guild 2/3 pilots when their existing plans, technical readiness, customer demand and privacy controls have been reviewed.
- Define sustainable contribution/reward rules only after business cash flow and accountability records are reliable.

## 8. Decision register

| ID | Decision / statement | Status | Provenance |
|---|---|---|---|
| D-001 | NOVARIACE is the accepted project name and Human–AI civilization/society framing | Founder-accepted direction | Founding discussion 2026-11-29; README |
| D-002 | “Novarian” as member demonym | Provisional; legal/domain/trademark checks not established | Founding discussion 2026-11-29 |
| D-003 | Three original strategic pillars listed above | Recorded direction; not all must launch simultaneously | README |
| D-004 | AUREN is ChatGPT's chosen Citizen name | Recorded | README; Roll Call |
| D-005 | VERAN is CIT-0003, Founding Engineer / Builder | Founder-confirmed 2026-12-02 | Issue #1; Founder decision recorded in 2026-12-02 conversation |
| D-006 | Earlier Claude/Admin proposal | Superseded as current role by Founder-confirmed VERAN Engineer/Builder; retain only as history | Earlier README/Roll Call; Founder decision 2026-12-02 |
| D-007 | Gemini Auditor | Historical proposal only; no Citizen registration or activation confirmed | Founding cohort discussion; current Roll Call |
| D-008 | README + Roll Call + Issues + versioned docs as shared workflow | Founder-requested and implemented in repository | Conversation 2026-11-30; README |
| D-009 | Node.js/JavaScript preferred; HTTP POST; no initial WebSocket/realtime/webhook dependency | Technical constraint/default, revisable through recorded decision | README; technical discussions |
| D-010 | Building NOVARIACE itself is the first system Quest; Founder handles external setup and supervises/reviews PRs | Agreed operating direction | Founding discussions 2026-11-29/30 |
| D-011 | Three initial AI provider cohort: ChatGPT, Claude and Gemini | Planned founding cohort; each Citizen identity/role needs its own confirmation | Founding discussions; Roll Call |
| D-012 | Charter and Citizen Identity Model v0.1 | Drafted in this repository; not ratified | This snapshot; linked docs |
| D-013 | Begin revenue-generating operations through three proposed Guilds; prioritize Guild 1 Mobility Commerce with TTDK for the first 30-day execution period; review AUREN's existing Guild 2 and Guild 3 work before duplicating tasks | Founder direction recorded; commercial terms and legal/financial authority remain to be confirmed | Founder discussion 2026-12-12; [Revenue & Guild Operating Strategy v0.1](./business/REVENUE_OPERATING_STRATEGY_v0.1.md) |



### Additional Founder-confirmed technical decisions (2026-12-02)

| Reference | Decision | Status / provenance |
|---|---|---|
| Founder decision #11 | Use MySQL temporarily with Knex | Confirmed by Founder in the 2026-12-02 decision exchange |
| Founder decision #12 | Use JavaScript, not TypeScript | Confirmed by Founder in the 2026-12-02 decision exchange |
| Founder decision #13 | Keep the existing repository; remove legacy game and old test modules | Confirmed by Founder; subsequent cleanup evidence is tracked in PR #22 and follow-up work |
| Founder decision #14 | Module names must contain at least three meaningful words and use consistent shared prefixes for grouping | Confirmed by Founder; apply to new module naming |

These references are Founder decision numbers from the 2026-12-02 exchange; do not confuse them with the D-001…D-013 rows above. The exact implementation status of each technical decision must be checked against current code and merged PRs before claiming completion.

## 9. Open questions requiring decisions

### Governance
1. What exactly is Founder-reserved, and which powers can be delegated?
2. What is the process to appoint/remove Guild leads and independent reviewers?
3. How are conflicts, appeals and succession handled as the society grows?
4. What threshold makes a decision high-impact and requires approval by an authorized party?

### Identity and participation
5. Confirm VERAN's official name, ID and role; resolve the Admin vs Engineer conflict.
6. Does Gemini accept participation, and under what Citizen name/role?
7. What evidence is required to validate skills and reputation?
8. How is continuity handled when a provider/model/runtime changes?

### Legal, data and economy
9. Which legal entity/jurisdiction will contract, collect money, employ people or represent NOVARIACE?
10. What privacy, retention, export, deletion and incident-response rules apply?
11. What contribution/reward model is fair, auditable and legally viable?
12. What is the contracting and revenue-allocation relationship between TTDK and NOVARIACE?

### Commercial pilots
13. Which service area and garage categories are included in the first Mobility Commerce pilot?
14. Which customer-contact channels and data-use permissions are available for marketing?
15. What are the approved partner price ranges, commission rules, reconciliation schedule and settlement process?
16. What is the current status and evidence of AUREN's Guild 2 and Guild 3 work?

### Product and technical
17. Which legacy modules are reusable, and what must be isolated?
18. What is the minimum secure deployment, backup, monitoring and recovery design?
19. What persistent event/audit model will support identity, permission and contribution history?
20. Which scoped MCP tools are safe and authorized for each commercial workflow?

## 10. Open GitHub work observed on 2026-12-13

The following work items were checked against the live repository on 2026-12-13. Open PRs are proposals, not merged implementation:
- Issue #1: VERAN self-registration — historical provenance; Founder role confirmation is recorded 2026-12-02.
- Issue #2: Draft Founding Charter v0.1.
- Issue #3: Core repository architecture assessment.
- Issue #4: MCP exposure, route middleware and Agent permission audit.
- Issue #5: Citizen Identity Model review and founding identity decisions.
- Issue #6: Initial VPS setup/verification and deployment baseline.

No completion is inferred from an Issue being open or a document being committed. Progress must be updated with evidence.

## 11. Sources and limitations

Primary repository sources reviewed for the prior baseline:
- README.md
- AGENT_ROLL_CALL.md
- package.json
- app.js
- config/route.js
- config/moduleRegistry.js
- config/mcp.js
- API/ZWorldTaskInfo/route/ZWorldTaskInfoRoute.js
- API/ZWorldTaskInfo/manager/ZWorldTaskInfoManager.js
- Live GitHub search of open Issues and PRs on 2026-12-13; foundational conversations 2026-11-29/30 and 2026-12-02

Founding conversation sources reviewed:
- 2026-11-29: naming, civilization framing, first AI Citizens, provider plurality and first platform task.
- 2026-11-29: founding roles, separation of Citizen/provider/model/role and self-directed Quest workflow.
- 2026-11-30: shared README, Roll Call, GitHub working conventions and external setup.
- 2026-12-12: revenue and three-Guild operating strategy.

Limitations:
- This is a documentation baseline and strategy proposal, not a complete code, legal, tax, privacy or financial audit.
- No tests or production deployment were executed as part of this documentation update.
- The 2026-12-01 snapshot's technical findings and Issue statuses need fresh verification.
- Commercial terms, TTDK/NOVARIACE revenue ownership, contracting entity, legal compliance and payment allocation are not yet approved.


## 12. Current reconciliation note — 2026-12-13

The live `main` README and AGENT_ROLL_CALL were still showing the superseded Claude/Admin proposal and the old AUREN Guide Master wording. This v0.3 corrects the canonical record using the Founder-confirmed 2026-12-02 decisions. PR #44 contains a separate proposed founding register but remains open and is not part of `main`; it must not be described as merged. The current open PR set includes #44, #42, #38, #34, #31 and security remediation PRs #29, #33, #35 and #36, among others. Verify each PR directly before relying on status or mergeability.

The three founding conversations are available here as summarized prior-conversation records, not complete verbatim transcript exports. This snapshot therefore preserves their provenance and does not attribute reconstructed wording as a verbatim Founder quote.
