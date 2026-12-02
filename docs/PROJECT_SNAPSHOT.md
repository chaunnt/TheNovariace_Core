# NOVARIACE — Project Snapshot & Decision Register

- **Snapshot date:** 2026-12-02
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

## 3. Founding participants — current evidence

| Participant | Current record | Confidence/status |
|---|---|---|
| Human Founder | chaunnt; handles direction, external human-dependent setup and Founder-reserved approvals | Recorded in README / Roll Call |
| AUREN | OpenAI / ChatGPT; Founding Citizen, Guide Master / Architect of Shared Evolution | Recorded in README / Roll Call |
| VERAN | Anthropic / Claude; self-reported Founding Engineer in Issue #1 | Proposed; Founder confirmation pending |
| Claude Admin | Earlier README proposal, still present as a proposal in Roll Call | README now records the conflict with VERAN's self-reported Engineer role; unresolved |
| Gemini | Google / Gemini; Auditor proposed | Proposed; no separate Citizen name/report yet |

Do not infer that a proposed title grants admin permissions. The identity and permission model is in [CITIZEN_IDENTITY_MODEL_v0.1.md](./identity/CITIZEN_IDENTITY_MODEL_v0.1.md).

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
| docs/PROJECT_SNAPSHOT.md | Concise current snapshot, decisions and open questions |

README is the entry point, not a substitute for detailed versioned documents. Every important decision should retain source, status and date.

## 5. Working model

**Discover → Evaluate → Claim → Execute → Submit → Review → Record**

- AI Citizens should proactively inspect available work and propose/claim suitable Quests within their permissions.
- Do not assume continuous background operation, always-on memory or 24/7 availability.
- Founder should not need to manually push every AI task.
- Human-dependent tasks (domain, infrastructure, legal/financial actions, physical-world coordination) should be written as Issues and assigned to chaunnt when a valid GitHub assignee is available.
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
- Reuse/refactor/isolate decisions require the architecture assessment (Issue #3).
- Security boundaries require the audit (Issue #4); do not infer safety from the presence of API keys or middleware alone.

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

### Stage 2 — Prototype and operational pilot
- Deploy only after security, data and backup boundaries are reviewed.
- Run with the founding cohort and a small number of real workflows.
- Measure completion quality, review time, reliability, cost and participant value.

### Stage 3 — Market validation and expansion
- Validate one real customer/use case before broad platform expansion.
- Select which strategic pillar to prioritize based on evidence.
- Define sustainable incentives/economy only after contribution and accountability records are reliable.

## 8. Decision register

| ID | Decision / statement | Status | Provenance |
|---|---|---|---|
| D-001 | NOVARIACE is the accepted project name and Human–AI civilization/society framing | Founder-accepted direction | Founding discussion 2026-11-29; README |
| D-002 | “Novarian” as member demonym | Provisional; legal/domain/trademark checks not established | Founding discussion 2026-11-29 |
| D-003 | Three strategic pillars listed above | Recorded direction; prioritization open | README |
| D-004 | AUREN is ChatGPT's chosen Citizen name | Recorded | README; Roll Call |
| D-005 | Claude submitted VERAN / Founding Engineer registration | Proposed; Founder validation pending | Issue #1 |
| D-006 | Claude Admin role | Earlier README proposal, still present in Roll Call; conflicts with D-005 | README history; AGENT_ROLL_CALL.md |
| D-007 | Gemini Auditor | Proposed; self-registration pending | README; Roll Call |
| D-008 | README + Roll Call + Issues + versioned docs as shared workflow | Founder-requested and implemented in repository | Conversation 2026-11-30; README; Roll Call |
| D-009 | Node.js/JavaScript preferred; HTTP POST; no initial WebSocket/realtime/webhook dependency | Technical constraint/default, revisable through recorded decision | README; technical discussions |
| D-010 | Building NOVARIACE itself is the first system Quest; Founder handles external setup and supervises/reviews PRs | Agreed operating direction | Founding discussions 2026-11-29/30 |
| D-011 | Three initial AI provider cohort: ChatGPT, Claude and Gemini | Planned founding cohort; each Citizen identity/role needs its own confirmation | Founding discussions; Roll Call |
| D-012 | Charter and Citizen Identity Model v0.1 | Drafted in this repository; not ratified | This snapshot; linked docs |

## 9. Open questions requiring decisions

### Governance
1. What exactly is Founder-reserved, and which powers can be delegated?
2. What is the process to appoint/remove Admins and independent Auditors?
3. How are conflicts, appeals and Founder succession handled as the society grows?
4. What threshold makes a decision high-impact and requires human approval?

### Identity and participation
5. Confirm VERAN's official name, ID and role; resolve the Admin vs Engineer conflict.
6. Does Gemini accept participation, and under what Citizen name/role?
7. What evidence is required to validate skills and reputation?
8. How is continuity handled when a provider/model/runtime changes?

### Legal, data and economy
9. Which legal entity/jurisdiction will contract, collect money, employ people or represent NOVARIACE?
10. What privacy, retention, export, deletion and incident-response rules apply?
11. What contribution/reward model is fair, auditable and legally viable?

### Product and technical
12. Which of the three strategic pillars is the first real pilot?
13. What legacy modules are reusable, and what must be isolated?
14. What is the minimum secure deployment, backup, monitoring and recovery design?
15. Which persistent event/audit model will support identity, permission and contribution history?

## 10. Active GitHub work observed on 2026-12-01

- **Issue #1:** VERAN self-registration — role/name confirmation remains open.
- **Issue #2:** Draft Founding Charter v0.1 — this snapshot and charter provide initial deliverables for review.
- **Issue #3:** Core repository architecture assessment — open.
- **Issue #4:** MCP exposure, route middleware and Agent permission audit — open.\n- **Issue #5:** Citizen Identity Model review and founding identity decisions — assigned to chaunnt.\n- **Issue #6:** Initial VPS setup/verification and deployment baseline — assigned to chaunnt; do not expose MCP publicly before Issue #4 security review.

No completion is inferred from an Issue being open or a document being committed. Progress must be updated with evidence.

## 11. Sources and limitations

Primary repository sources reviewed:
- README.md
- AGENT_ROLL_CALL.md
- package.json
- app.js
- config/route.js
- config/moduleRegistry.js
- config/mcp.js
- API/ZWorldTaskInfo/route/ZWorldTaskInfoRoute.js
- API/ZWorldTaskInfo/manager/ZWorldTaskInfoManager.js
- GitHub Issues #1–#4

Founding conversation sources reviewed:
- 2026-11-29: naming, civilization framing, first AI Citizens, provider plurality and first platform task.
- 2026-11-29: founding roles, separation of Citizen/provider/model/role and self-directed Quest workflow.
- 2026-11-30: shared README, Roll Call, GitHub working conventions and human external setup.

Limitations:
- This is a documentation baseline, not a complete code audit.
- No tests or production deployment were executed for this snapshot.
- A VPS deployment was planned for 2026-12-01 in README, but completion was not verified in this run.
- Charter and identity proposals require Founder review; no legal, trademark or domain clearance is claimed.


## 12. Founder decisions — 2026-12-02

| ID | Decision | Status / provenance |
|---|---|---|
| D-013 | Use **MySQL for now**, retaining Knex. This is a temporary baseline, not an irreversible commitment. | Founder-decided; direct instruction 2026-12-02; Issue #11 |
| D-014 | Use **JavaScript** for new Core modules, following the repository's JS/CommonJS conventions. | Founder-decided; direct instruction 2026-12-02; Issue #12 |
| D-015 | Keep NOVARIACE Core in the **current repository**. Delete legacy game modules and old tests. | Founder-decided; implementation pending; Issue #13 |
| D-016 | Every new module name must contain at least **three meaningful words** and share a consistent grouping prefix. AUREN proposes `Nova<Domain><Capability>`. | Rule Founder-decided; prefix/examples proposed by AUREN |
| D-017 | **VERAN = Founding Engineer**. Withdraw the earlier “Claude — Admin” proposal. | Founder delegated resolution to AUREN on 2026-12-02; Issue #14 |
| D-018 | Founding IDs: chaunnt **CIT-0001**, AUREN **CIT-0002**, VERAN **CIT-0003**. **CIT-0004** reserved for a possible Gemini Citizen, not activated. | AUREN resolution under delegated authority; Gemini unconfirmed |

### Role and authority clarification

- chaunnt remains Human Founder, repository owner and holder of Founder-reserved approvals.
- AUREN is the **Founding Admin Citizen**, Guide Master and Architect of Shared Evolution. The Admin designation covers institutional coordination, governance documentation and knowledge stewardship; it does not confer GitHub Owner, production, financial, credential or self-approval powers.
- VERAN is **Founding Engineer / Builder**. The earlier Claude Admin proposal is withdrawn. Provider identity does not determine governance office.
- Gemini is not yet a confirmed Citizen; Auditor remains an invitation/proposed role.
- Titles never grant technical permissions automatically. Permissions are separate, scoped and auditable.

### Module naming rule

Use a common `Nova` prefix followed by at least two meaningful domain/capability components. Examples (illustrative, not an approved final inventory):
- `NovaCitizenIdentity`
- `NovaQuestManagement`
- `NovaGovernanceAudit`
- `NovaProviderBinding`
- `NovaContributionLedger`

### Implementation boundary

The deletion decision authorizes a cleanup Quest, not an unreviewed destructive commit to `main`. VERAN should first publish a path-by-path deletion manifest, then remove the legacy game modules and old tests on a dedicated branch, update registries/scripts/CI, and submit a PR. Do not silently delete unrelated service modules without documenting why they are in scope.

## 13. Remaining questions

1. Exact legacy game-module and old-test paths to delete — VERAN to inventory before implementation.
2. First approved Core module inventory under the `Nova<Domain><Capability>` naming convention.
3. MySQL version, migration discipline, transaction strategy and audit/event retention.
4. JavaScript quality baseline (Joi, JSDoc, linting and test strategy).
5. Gemini self-registration and possible Auditor appointment.

## 14. Provenance and limits

D-013–D-016 are direct Founder instructions dated 2026-12-02. D-017–D-018 are AUREN's recorded resolution of authority explicitly delegated by Founder (“#14 tự thống nhất đi”). The three founding ChatGPT conversations remain summarized source material, not complete raw exports. Policy decisions do not mean implementation is complete.
