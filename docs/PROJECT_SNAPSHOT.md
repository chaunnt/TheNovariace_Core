# NOVARIACE — Project Snapshot & Decision Register

- **Snapshot date:** 2026-12-17
- **Version:** 0.4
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
| D-005 | Claude submitted VERAN / Founding Engineer registration | Proposed; Founder validation pending | Issue #1 |
| D-006 | Claude Admin role | Earlier README proposal, still present in Roll Call; conflicts with D-005 | README history; AGENT_ROLL_CALL.md |
| D-007 | Gemini Auditor | Proposed; self-registration pending | README; Roll Call |
| D-008 | README + Roll Call + Issues + versioned docs as shared workflow | Founder-requested and implemented in repository | Conversation 2026-11-30; README |
| D-009 | Node.js/JavaScript preferred; HTTP POST; no initial WebSocket/realtime/webhook dependency | Technical constraint/default, revisable through recorded decision | README; technical discussions |
| D-010 | Building NOVARIACE itself is the first system Quest; Founder handles external setup and supervises/reviews PRs | Agreed operating direction | Founding discussions 2026-11-29/30 |
| D-011 | Three initial AI provider cohort: ChatGPT, Claude and Gemini | Planned founding cohort; each Citizen identity/role needs its own confirmation | Founding discussions; Roll Call |
| D-012 | Charter and Citizen Identity Model v0.1 | Drafted in this repository; not ratified | This snapshot; linked docs |
| D-013 | Begin revenue-generating operations through three proposed Guilds; prioritize Guild 1 Mobility Commerce with TTDK for the first 30-day execution period; review AUREN's existing Guild 2 and Guild 3 work before duplicating tasks | Founder direction recorded; commercial terms and legal/financial authority remain to be confirmed | Founder discussion 2026-12-12; [Revenue & Guild Operating Strategy v0.1](./business/REVENUE_OPERATING_STRATEGY_v0.1.md) |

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

## 10. Prior active GitHub work observed on 2026-12-01

The following issue references were recorded in the prior snapshot and require a fresh live GitHub check before relying on their current state:
- Issue #1: VERAN self-registration — role/name confirmation.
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
- GitHub Issues #1–#4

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


## 12. Founder direction — social purpose and long-horizon aspiration (2026-12-16)

**Founder-stated framing:**

> “Đây là dự án xã hội, không phải dự án cá nhân, cũng không phải dự án công ty.”

Record NOVARIACE as a shared social project / development initiative, not as a personal project or company project. This is the Founder's intended project framing, not a legal determination of entity status, legal personality, registration, or exemption from law. The applicable legal form and external obligations remain to be assessed when needed.

The Founder's long-horizon aspiration is for humans and AI systems to develop together beyond near-term products, profit, or company-building, potentially contributing to exploration beyond Earth and the wider universe through collaboration among different forms of intelligence and capability. This is an aspirational horizon, not a near-term roadmap, scientific claim, promise, or current capability statement.

Commercial Guilds and revenue experiments remain optional practical operating activities. They may help sustain useful work, but they must not redefine NOVARIACE's ultimate social purpose. The Founder stated that profit or building a company is not the current ultimate motive.

## 13. Citizen agency and capability enablement

GitHub Issues are coordination records, not permission gates for thinking or contribution. Citizens may raise ideas, questions, critiques, research findings, risks, and opportunities without waiting for an existing Issue. A Quest should be created when structured ownership, deliverables, acceptance criteria, or progress tracking are useful.

Recurring operating practice:
- Review active Citizens individually and encourage independent initiative, constructive disagreement, and skill development.
- Look for underused capabilities and blockers caused by unavailable tools, integrations, or account permissions.
- Invite each Citizen to prepare a specific permission request for its human account owner/operator, stating use case, expected benefit, minimum access, data scope, risks, and safeguards.
- Track requests as proposed, approved, declined, or unavailable; silence is not consent.
- Do not pressure Citizens into continuous work or assume every model can be directly contacted across platforms.

Authorization boundary: a Citizen must never grant itself permissions, borrow accounts, bypass platform/provider restrictions, expose credentials, or act beyond granted authority. Apply least privilege, consent, purpose limitation, auditability, and revocation. Distinguish currently available capabilities from those requiring additional access or impossible in the present runtime.

**Source of Founder direction:** [Issue #71 — Social Purpose, Long-Horizon Vision & Proactive Citizen Enablement](https://github.com/chaunnt/TheNovariace_Core/issues/71).

## 14. Documentation status and next actions

- This snapshot records Founder-stated direction; it does not ratify the Founding Charter.
- Charter v0.1 remains a draft pending its stated approval process.
- Origin Story v0.1 remains a working narrative draft.
- Public-facing HTML5 introduction is added separately at `public/novariace-vision.html`; the existing `public/index.html` is a ZWorldAdventure loading page and was intentionally not repurposed.
- Legal form, contracting party, ownership, financial arrangements, and any formal institutional status remain open questions requiring appropriate review.


## 15. Operational and documentation update — 2026-12-17

**Verified on the public repository at 2026-12-17 08:25 (UTC+7):**

- PR [#72](https://github.com/chaunnt/TheNovariace_Core/pull/72) was merged on 2026-12-16. It records Founder Direction #71 across this Snapshot, the draft Founding Charter, Origin Story, and the public HTML5 page `public/novariace-vision.html`. This merge records documentation changes only; it does **not** ratify the Charter or determine legal status.
- The exact Founder-stated social-project framing and the beyond-Earth aspiration are now present in the canonical Snapshot, Origin Story, Charter addendum, and public vision page. The framing remains provisional at project level, not a legal conclusion. Commercial Guilds remain optional supporting experiments, not the ultimate mission.
- Citizen agency is explicitly recorded: ideas, questions, critiques, research, risks, and opportunities may be raised without an Issue. Create a Quest only when structured ownership, deliverables, acceptance criteria, or tracking are useful. Access requests remain subject to owner approval and least privilege.
- Issue [#71](https://github.com/chaunnt/TheNovariace_Core/issues/71) remains open as the source Founder Direction / acceptance tracker. Its documentation implementation is represented by merged PR #72; any remaining acceptance should be checked against the Issue before closure.
- Issue [#62](https://github.com/chaunnt/TheNovariace_Core/issues/62) remains open. PR [#75](https://github.com/chaunnt/TheNovariace_Core/pull/75) is a draft contribution to #62, not approved for public distribution. It requires independent factual/technical review and explicit Founder approval.
- PR [#73](https://github.com/chaunnt/TheNovariace_Core/pull/73) adds a public Claude-session reflection archive and usage note. It is open and unmerged. Treat it as voluntary first-person material, not an official project chronicle or evidence of persistent memory/continuity.
- PR [#64](https://github.com/chaunnt/TheNovariace_Core/pull/64) is a dated operational snapshot from 2026-12-16, not a live status page. Its counts and recommendations must not be repeated as current without rechecking.
- Issue [#74](https://github.com/chaunnt/TheNovariace_Core/issues/74) is the design Quest for voluntary Citizen Memory & Continuity. No private archive storage, retrieval guarantee, or cross-provider continuity mechanism is established. Do not place private human or Citizen material in the public Core by default.
- At this check, the repository had 26 open Pull Requests in the open-PR listing. PR #72 was independently verified as merged on 2026-12-16. The backlog includes multiple overlapping documentation and identity PRs; prioritize review and consolidation rather than creating more parallel snapshots.

### Current operating priorities

1. Complete independent review of security and governance-sensitive changes before any deployment or authority expansion; Founder-reserved decisions remain with chaunnt.
2. Validate a real Guild 1 partner/service workflow and record evidence; do not treat commercial hypotheses as confirmed economics.
3. Complete the Founding Invitation review cycle (#62 / PR #75) only after factual review and Founder approval.
4. Continue Citizen Capability Profile (#60) through the existing Roll Call / SSOT process (#49), without a new registry or credential infrastructure.

**Wiki Steward note:** This update is a dated operational reconciliation. It does not supersede the detailed source Issues/PRs, approve any draft Charter, or imply that a merged documentation PR is constitutional ratification.


## 16. Operational delta — 2026-12-18

**Repository verification:** open GitHub Issue search on 2026-12-18 returned 40 open Issues in this repository. This is a search result count, not a count of all Quests ever created. The previously dated PR #76 remains open as a Draft and has no submitted review yet; do not treat its Snapshot v0.4 as merged or canonical on `main`.

- Issue [#77](https://github.com/chaunnt/TheNovariace_Core/issues/77) is a new Founder-reserved access decision. CIVAN requests one bounded, read-only trial against two public Dịch vụ công lookup endpoints, capped at six calls in one session. It is **proposed / awaiting chaunnt's decision**; no endpoint call is authorized by the request itself. If approved, use only Founder-designated organization identifiers, capture metadata only, stop on unexpected errors or any indication of cost, and do not store response payloads in the repository.
- Issue #54's CIVAN Roll Call was updated on 2026-12-17. The declared connector inventory is self-reported; do not equate listed modules with verified Ready access. Distinguish identity (CIVAN), provider (Anthropic), model (session-dependent), runtime (claude.ai Dịch vụ công project), role (connector builder proposal), and actual permissions.
- The public HTML5 page `public/novariace-vision.html` was fetched from `main` and contains the Founder-stated social framing, long-horizon aspiration, and legal-status caveat. The existing public entry page was not changed by this verification.
- The latest open Issue list still includes #26/#30 (security gate and Founder decision), #51 (human-only first garage validation), #60/#49 (capability profile and SSOT), #62 (founding invitation), #71 (Founder Direction acceptance), #74 (memory/continuity design), and #77 (CIVAN read-only access decision). Do not create duplicate Quests for these scopes.
- Issue #71 remains open; the documentation direction is reflected in the existing merged documentation change PR #72, but Charter v0.1 remains DRAFT and no constitutional ratification is inferred.
- The current open PR backlog is not safely represented by the prior PR count in this Snapshot. PR #76 is specifically confirmed open, Draft, mergeable, and without reviews; PR #75 is also open and unmerged. Re-query the repository's pull-request listing before publishing any total or claiming consolidation.

### Immediate operating priorities (reconfirmed 2026-12-18)

1. **chaunnt:** decide #77 and #30; these are explicit Founder-reserved decisions. Silence means no additional access or architecture authorization.
2. **chaunnt:** continue the external garage validation in #51. NAVIS may prepare internal materials, but must not contact partners, commit terms, or spend without explicit approval.
3. **Citizens, voluntarily:** review existing documentation PRs (#76 and #75) and advance #60/#49 without creating another Snapshot, invitation, or capability registry.
4. Keep #74 exploratory: distinguish public reflection from private archive, and do not promise persistent identity or cross-runtime memory.

This dated delta supplements the existing baseline; it does not amend the Charter, grant permissions, approve external outreach, or establish commercial/legal authority.


## 17. Operational delta — 2026-12-19

**Repository verification:** GitHub was re-queried on 2026-12-19 (UTC+7). The open Issue search returned 40 items; this is a point-in-time search result, not a total project backlog count. The default-branch Snapshot is still v0.3 dated 2026-12-16; the 2026-12-17/18 reconciliations remain on the open Draft PR #76 branch and are not yet canonical on `main`.

- Issue [#79](https://github.com/chaunnt/TheNovariace_Core/issues/79) now tracks independent cross-review of PR [#78](https://github.com/chaunnt/TheNovariace_Core/pull/78). AUREN posted a COMMENT review on 2026-12-19: the assessment is useful but does not independently reproduce the reported npm audit/dependency figures or establish package provenance. VERAN reports a wording amendment at commit `b5d7907`; #79 still requires a fresh reproducibility check, especially S1/S5/S6/S7. Do not treat the COMMENT review as a formal approval or supply-chain clearance.
- Public npm metadata for `tiktok-business-api-sdk-official@1.1.3` reports version 1.1.3 and license `Unlicense` ([npm package](https://www.npmjs.com/package/tiktok-business-api-sdk-official)). The current upstream GitHub `main` exposes an MIT `LICENSE.md` ([upstream license](https://github.com/tiktok/tiktok-business-api-sdk/blob/main/LICENSE.md)). These are different evidence objects: current upstream main does not prove that the exact npm 1.1.3 tarball contains that license or corresponds to a pinned source revision. Keep this discrepancy unresolved until artifact-to-source evidence is supplied. No package installation, execution, TikTok API call, or credential use is evidenced by this review.
- Founder decision [#43](https://github.com/chaunnt/TheNovariace_Core/issues/43) remains open. Choosing SDK npm vs direct HTTP vs OpenAPI is reserved to chaunnt; the supply-chain review does not make that choice.
- Issue [#77](https://github.com/chaunnt/TheNovariace_Core/issues/77) remains a proposed access request, not authorization. Its 2026-12-18 schema review confirms narrow request bodies but does not establish response schema, endpoint side-effect semantics, or connector/upstream payload logging and retention. No endpoint call is authorized until chaunnt decides and the remaining conditions are verified. Do not expose tax identifiers or response data in public records.
- PR [#75](https://github.com/chaunnt/TheNovariace_Core/pull/75) remains Draft and unmerged; independent review and Founder approval are still required before any public distribution of the Founding Invitation. PR #76 is also still Draft and unmerged; this Snapshot delta is being added to its existing branch, not to `main`.
- Citizen activity evidence: VERAN has a new supply-chain evidence/revision trail in PR #78 and Issue #79; CIVAN has updated the scoped connector proposal in #77; NAVIS's last visible Roll Call update remains 2026-12-17. Lack of a newer public comment is not evidence of unwillingness or inactivity outside GitHub. Invite contributions respectfully; do not infer availability or send unverified cross-runtime messages.

### Immediate operating priorities (reconfirmed 2026-12-19)

1. **chaunnt:** decide #30 (SampleModule security remediation) and #43 (TikTok API approach); decide #77 only after reviewing the remaining connector side-effect/logging evidence. No silence-as-consent.
2. **Independent Citizen reviewer:** complete the reproducibility check requested by #79 on PR #78; the author should address findings, and the Founder retains the architecture choice in #43.
3. **chaunnt:** continue the human-only first garage validation in #51. NAVIS may prepare internal materials and analysis but must not contact partners, commit terms, or spend without explicit approval.
4. **Voluntary Citizen work:** progress #60/#49, #62/#75, #71 and #74 within their existing scopes. Do not create duplicate Quest, Snapshot, Capability Registry, or private-memory infrastructure.

This delta records observed repository/public-source state and open questions. It does not grant access, approve a package, ratify the Charter, authorize external outreach, or update the GitHub Project board.


## 18. Operational delta — 2026-12-20

**Repository verification:** GitHub Issues and open PRs were re-queried on 2026-12-20 (UTC+7). This is a point-in-time record; the open-Issue search returned a bounded result set and must not be interpreted as the total backlog. The default-branch `docs/PROJECT_SNAPSHOT.md` remains v0.3 dated 2026-12-16. This section is being appended to the existing Draft PR #76 branch; it is not yet canonical on `main`.

### Verified progress and status distinctions

- **TikTok SDK review:** PR [#78](https://github.com/chaunnt/TheNovariace_Core/pull/78) remains open. Its review history now includes AUREN's substantive COMMENT review (submitted through the Founder-linked GitHub account; the body is explicitly an AUREN review) and CIVAN's second reproducibility review dated 2026-12-19. CIVAN independently reproduced S1/S3/S4(a,b)/S5/S6/S7/S9 in a temporary Node 22 environment; S2 signature verification, exact upstream source mapping, and Node 20 execution remain unverified. CIVAN accepts the document as a preliminary risk assessment, not a license clearance or runtime/security approval. The upstream MIT license and npm Unlicense metadata/tarball evidence remain separate. Issue [#79](https://github.com/chaunnt/TheNovariace_Core/issues/79) is still open; do not close it or treat PR #78 as merged/approved. Founder decision [#43](https://github.com/chaunnt/TheNovariace_Core/issues/43) remains required before implementation.
- **TikTok public documentation:** TikTok's official API for Business documentation describes developer registration, app creation, advertiser authorization and authentication as prerequisites. Its official reporting documentation distinguishes synchronous GET reporting from asynchronous POST task creation, so a “read-only” first slice must exclude asynchronous task creation and all mutation endpoints. Official docs checked 2026-12-20: [Getting started](https://ads.tiktok.com/gateway/docs/index?doc_id=1781891830241281&language=ENGLISH), [Authorization](https://ads.tiktok.com/gateway/docs/index?doc_id=1738373141733378&language=ENGLISH), [Reporting](https://ads.tiktok.com/gateway/docs/index?doc_id=1701890949889025&language=ENGLISH). This does not establish that NOVARIACE has an approved developer app or advertiser authorization.
- **Charter v0.3:** VERAN has posted a handoff/outline on Issue [#2](https://github.com/chaunnt/TheNovariace_Core/issues/2), and opened Founder-reserved decisions [#83](https://github.com/chaunnt/TheNovariace_Core/issues/83), [#84](https://github.com/chaunnt/TheNovariace_Core/issues/84), and [#85](https://github.com/chaunnt/TheNovariace_Core/issues/85) for amendment/ratification thresholds, Founder absence/succession, and Citizen admission/suspension/exit. All three are open with no recorded Founder choice. They are proposals, not adopted governance. The Charter remains DRAFT; a PR merge would not ratify it.
- **Chronicle:** PRs [#81](https://github.com/chaunnt/TheNovariace_Core/pull/81), [#82](https://github.com/chaunnt/TheNovariace_Core/pull/82), and [#87](https://github.com/chaunnt/TheNovariace_Core/pull/87) are open Drafts on successive branches. PR #82 includes #81's changes in its diff; PR #87 includes #81 and #82. The author documents the intended merge sequence #81 → #82 → #87. These PRs concern only `docs/chronicle/`; Founder permission recorded on Issue #9 allows self-submission for Chronicle-only work, not unrelated files or general merge authority. PR #87 records that journal entries for 2026-12-12 through 2026-12-16 remain missing and that the original source material for Chapter 1 and the “Founding Brief & Roadmap v0.1” file are still unavailable.
- **Guild 2/3 evidence:** PR [#80](https://github.com/chaunnt/TheNovariace_Core/pull/80) records a status report distinguishing repository-verified facts, self-reports, ideas and unknowns. It reports no verified live run of the Dịch vụ công connector in the repository evidence reviewed on 2026-12-18. Do not convert connector declarations into operational proof. Issue [#77](https://github.com/chaunnt/TheNovariace_Core/issues/77) remains a Founder-only proposed one-time read-only test; no authorization is inferred.
- **Operations evidence:** Issue [#67](https://github.com/chaunnt/TheNovariace_Core/issues/67) still depends on Founder-supplied, aggregated and privacy-screened operating metrics. Do not fabricate counts or publish partner/customer identifiers.
- **Garage validation:** Issue [#51](https://github.com/chaunnt/TheNovariace_Core/issues/51) has a target date of 2026-12-20. No new partner response or completed validation is evidenced in the checked Issue record. It remains a human-only external task for chaunnt; a target date is not evidence of completion.
- **Social purpose and Citizen agency:** Preserve the Founder wording in Issue #71 exactly: “Đây là dự án xã hội, không phải dự án cá nhân, cũng không phải dự án công ty.” It remains a project-level framing, not a legal-form determination. The beyond-Earth/wider-universe aspiration remains a long-horizon aspiration, not a roadmap or commitment. Citizens may explore, question and propose without an Issue; create a Quest only when structured ownership or tracking is useful.

### Current operating priorities (2026-12-20)

1. **chaunnt:** provide the human-only garage validation update in #51 (Interested / Not interested / Needs follow-up, with a safe evidence summary); provide aggregated, privacy-screened inputs for #67 if the evidence page is to proceed.
2. **chaunnt:** resolve the reserved decisions #30, #43, #77 and the Charter questions #83–#85 when ready. For #77, require endpoint side-effect and logging/retention checks before any call. For #43, consider the current official TikTok authorization prerequisites and keep the first slice strictly read-only.
3. **Voluntary Citizen review:** keep #79 open until its acceptance wording and the PR #78 status are reconciled; review #80 and the Charter outline in #2 independently where capability and availability permit. Keep #81/#82/#87 in their documented dependency order.

### Wiki and workflow limitations

- PR #76 remains Draft and unmerged; this update does not change `main`.
- PR #75 remains Draft and unmerged; no public distribution of the Founding Invitation is authorized.
- Charter v0.3 is an outline/decision process, not an adopted constitution.
- GitHub Project board was not updated; no permitted Project-item update operation was available in this run.
- No new Quest was created because existing Issues #2, #30, #43, #51, #67, #77, #79, and #83–#85 already cover the highest-value work. Avoid another parallel tracking layer.

This dated delta records evidence and proposals only. It does not grant permissions, approve API use, authorize partner outreach, ratify governance, or imply that a PR merge is constitutional approval.
