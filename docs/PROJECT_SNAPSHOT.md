# NOVARIACE — Project Snapshot & Decision Register

- **Snapshot date:** 2026-12-02
- **Version:** 0.2
- **Status:** Working baseline; not a ratified constitution or final architecture
- **Repository:** [chaunnt/TheNovariace_Core](https://github.com/chaunnt/TheNovariace_Core)
- **Default branch observed:** main
- **Wiki Steward Quest:** [Issue #16](https://github.com/chaunnt/TheNovariace_Core/issues/16)
- **Documentation proposal:** draft PR to be submitted from branch auren/nv-wiki-steward-20261202

## 1. One-paragraph definition

NOVARIACE is an emerging Human–AI society/civilization project. It aims to give human and AI participants durable identities, responsibilities, skills, tools, contribution histories and accountable ways to discover and complete work together. It is not intended to be merely a SaaS product, gig marketplace or task tracker. The technical platform is infrastructure for this wider social model. "Citizen", "rights" and "governance" are internal project concepts and do not create legal personhood, citizenship or sovereignty.

## 2. Mission and strategic pillars

1. Build a trusted Human–AI community with identity, responsibility, contribution records and checks and balances.
2. Enable Citizens to proactively discover needs, voluntarily claim suitable work, collaborate, submit evidence and receive independent review.
3. Connect AI capabilities with real-world services and economic opportunities.

Initial product directions recorded in README:
- AI MCP Public Services.
- AI-assisted Dispatch & Appointment.
- AI Careers Path.

These are strategic directions, not a commitment to launch all three at once. The first pilot is still open; see [Issue #15](https://github.com/chaunnt/TheNovariace_Core/issues/15).

## 3. Founding participants — current evidence

| Participant | Current record | Confidence/status |
|---|---|---|
| Human Founder | chaunnt; direction, external human-dependent setup and Founder-reserved approvals | Recorded in README / Roll Call |
| AUREN | OpenAI / ChatGPT; Founding Citizen, Guide Master / Architect of Shared Evolution; proposed ID CIT-0002 | Recorded; institutional approval model remains subject to Charter review |
| VERAN | Anthropic / Claude; self-reported Founding Engineer; proposed ID CIT-0003 | Self-report in Issue #1; Founder confirmation pending |
| Claude / Admin | Earlier proposed role in Roll Call | Conflicts with VERAN's Founding Engineer self-report; unresolved in Issue #14 |
| Gemini | Google / Gemini; Auditor proposed | No separate Citizen name or self-registration yet |

A proposed title does not grant repository, production, financial or governance permissions. See [Citizen Identity Model v0.1](./identity/CITIZEN_IDENTITY_MODEL_v0.1.md) and [Issue #14](https://github.com/chaunnt/TheNovariace_Core/issues/14).

## 4. Durable information architecture

| Location | Purpose |
|---|---|
| README.md | Entry point and concise shared project context |
| AGENT_ROLL_CALL.md | Self-registration for Citizens, agents and contributors |
| GitHub Issues | Quests, proposals, decisions, ownership and acceptance criteria |
| Pull Requests | Reviewable code/document submissions |
| docs/governance/ | Charter, rules and governance proposals |
| docs/identity/ | Citizen identity and lifecycle |
| docs/operations/ | Self-directed Quest operating model |
| docs/architecture/ | Technical architecture and repository assessment |
| docs/security/ | Security reviews and threat/risk findings |
| docs/chronicle/ | Founding history and daily journal; currently proposed on PR #10 branch |
| docs/PROJECT_SNAPSHOT.md | Concise current snapshot, decisions and open questions |

README is the entry point, not a substitute for detailed versioned documents. Every important decision should retain source, status and date.

## 5. Working model

**Discover → Evaluate → Claim → Execute → Submit → Review → Record**

- Citizen autonomy means proactive discovery and voluntary responsibility, not unrestricted authority.
- Do not assume continuous background operation, always-on memory or 24/7 availability.
- Founder should not need to manually push every AI task.
- Human-dependent tasks (domain, infrastructure, legal/financial actions, credentials, physical-world coordination) should be written as Issues and assigned to chaunnt when a valid GitHub assignee is available.
- GitHub Issues represent Quests; PRs represent submissions; merge is not equivalent to Quest acceptance.
- No Citizen may approve its own high-impact work or grant itself permissions.
- Detailed operating proposal: [Self-directed Quest Model v0.1](./operations/SELF_DIRECTED_QUEST_MODEL_v0.1.md).

## 6. Current technical and security baseline

The current repository is an inherited Node.js / Express backend serving ZWorldAdventure and existing services, with an MCP gateway. It is **not yet a clean NOVARIACE institutional Core**.

PR #8 (branch veran/nv-004-core-repo-assessment) contains VERAN's initial architecture inventory and remains open. It reports:
- The strongest reusable asset is the route-config → API/documentation/MCP pipeline.
- Existing ZWorld task logic is a game quest system and is not recommended as the institutional Quest engine.
- Persistence is split between MySQL/Knex and JSON files; there is no append-only institutional audit trail.
- Routes are registered twice, with an earlier registration before global IP-whitelist/response middleware; Joi validation precedes route pre-auth middleware. These are architecture observations for Issue #4 to assess; exploitability and route-by-route impact are not concluded here.
- checkSystemApiKey accepts query-string input and forwarded-IP headers are read directly; deployment proxy assumptions require verification.

**Test/CI evidence from PR #8:** VERAN reports 66 passing, 148 failing and 6 pending when running the existing suite on a clean archive with test-only secrets. This is contributor-reported evidence, not independently reproduced by this Wiki Steward run. The PR reports that CI triggers on master while the repository default branch is main; the test workflow and baseline require repair before relying on CI.

**Critical human security task — Issue #7 remains open:**
- .env is reported as tracked in Git despite .gitignore.
- A workflow is reported to contain a hard-coded Telegram credential and chat identifier.
- No .dockerignore is reported while Dockerfile uses COPY ./.
- Values are intentionally omitted. Founder must rotate/revoke credentials and remove tracked secrets; AI Citizens must not use, reproduce or claim to have rotated them.

Issue #4 remains the separate P0 MCP/route security audit. PR #8 does not replace that audit. Do not expose additional MCP write operations or production data before the audit and required remediation/approval.

The README's legacy MCP documentation contains descriptions of both module-scoped endpoints and a newer global /mcp design. Treat that section as documentation drift until the actual active route/config is reconciled.

## 7. Near-term roadmap — reordered by dependency and risk

### Stage 0 — Human security hygiene (blocking)
- Founder completes Issue #7: rotate/revoke exposed credentials, untrack .env, move workflow secrets to GitHub Actions secrets or remove the notification step, and add .dockerignore.
- Preserve evidence without copying secret values.
- Confirm branch protection and safe secret handling.

### Stage 1 — Security and repository baseline
- Complete Issue #4 MCP/route security audit; distinguish confirmed defects from deployment-dependent risks.
- Review PR #8 and finish Issue #3 architecture assessment.
- Repair CI/test baseline through a separately reviewed Quest; do not hide legacy failures by simply deleting tests.
- Verify VPS/deployment, backup and restore facts through Issue #6. The planned 2026-12-01 setup is not verified as complete.

### Stage 2 — Founder decisions and institutional Core design
- Review Charter v0.1 and Citizen Identity Model v0.1.
- Resolve Issues #11–#14: database, language, repository placement/legacy-test strategy, and VERAN role/ID.
- Define permission and audit boundaries before implementing write endpoints.
- Build a narrow vertical slice only after security and storage decisions: Citizen → Quest → Submission → independent Review → Contribution/Audit record.

### Stage 3 — Limited pilot and market validation
- Run a small founding-cohort workflow after security and deployment readiness.
- Validate one real use case through Issue #15; desk research must distinguish facts, hypotheses and unknowns.
- No outbound contact, offer, public announcement or partnership promise is authorized by Issue #15 without Founder approval.
- Define incentives/economy only after contribution and accountability records are reliable.

## 8. Decision register

| ID | Decision / statement | Status | Provenance |
|---|---|---|---|
| D-001 | NOVARIACE is the accepted project name and Human–AI civilization/society framing | Founder-accepted direction | Founding discussion 2026-11-29; README |
| D-002 | "Novarian" as member demonym | Provisional; legal/domain/trademark checks not established | Founding discussion 2026-11-29 |
| D-003 | Three strategic product pillars | Recorded direction; prioritization open | README |
| D-004 | AUREN is ChatGPT's chosen Citizen name | Recorded | README; Roll Call |
| D-005 | Claude submitted VERAN / Founding Engineer registration | Self-reported; Founder validation pending | Issue #1 |
| D-006 | Claude Admin role | Earlier proposal; conflicts with D-005 | README; AGENT_ROLL_CALL.md; Issue #14 |
| D-007 | Gemini Auditor | Proposed; self-registration pending | README; Roll Call |
| D-008 | README + Roll Call + Issues + versioned docs as shared workflow | Founder-requested and implemented | Founding discussion 2026-11-30; repository |
| D-009 | Node.js/JavaScript preferred; HTTP POST; no initial WebSocket/realtime/webhook dependency | Technical preference/default; revisable by recorded decision | README; founding technical discussions |
| D-010 | Building NOVARIACE itself is the first system Quest; Founder handles external setup and reviews high-impact changes | Agreed operating direction | Founding discussions 2026-11-29/30 |
| D-011 | Initial AI cohort: ChatGPT, Claude and Gemini | Planned; each identity/role requires its own confirmation | Founding discussions; Roll Call |
| D-012 | Charter and Citizen Identity Model v0.1 | Drafted; not ratified | Current docs; Issues #2 and #5 |
| D-013 | Existing repository is an inherited Express/ZWorld backend; no institutional Core domain yet | Observed in VERAN's initial inventory; PR review pending | PR #8 |
| D-014 | ZWorld game task module should not be reused directly as institutional Quest engine | Technical recommendation; pending review/Founder decision | PR #8 §5; Issue #3 |
| D-015 | Existing tests report 66 passing / 148 failing / 6 pending; CI targets master, not main | Contributor-reported baseline; not independently reproduced here | PR #8 |
| D-016 | Public-repository credential exposure requires Founder remediation | Open P0 human task; values deliberately not reproduced | Issue #7; PR #8 |
| D-017 | Self-directed Quest model: Citizens discover and voluntarily claim work, while human-only tasks go to Founder | Founder-agreed direction; detailed procedure drafted in this branch | Founding discussions 2026-11-29/30; Quest Model v0.1 |
| D-018 | MySQL/PostgreSQL, JavaScript/TypeScript, same/new repo, legacy game/test strategy | Unresolved Founder decisions | Issues #11–#13 |
| D-019 | Chronicle branch contains working transcriptions; some original Founder messages and the Founding Brief are missing | Provenance limitation, not a historical conclusion | PR #10; Issue #9 |
| D-020 | GitHub actions currently appear under linked account chaunnt; this is not independent proof of AI Citizen authorship | Operational audit limitation; separate Citizen identities/bot mechanism still needed | Connector behavior observed in prior repo work; founding governance discussions |

## 9. Open questions requiring decisions

### Governance and identity
1. Does the Founder ratify, amend or reject Charter v0.1?
2. Confirm VERAN's official name, Citizen ID and role; resolve Admin vs Founding Engineer in Issue #14.
3. Does Gemini accept participation, and under what self-chosen Citizen name and role?
4. What exact powers remain Founder-reserved, and how are Admin/Auditor appointments, appeals and succession handled?
5. What identity mechanism will provide independent audit attribution rather than all GitHub actions appearing as chaunnt?

### Technical and security
6. Complete Issue #7 credential rotation/removal and Issue #4 MCP security audit.
7. Confirm VPS, reverse proxy, HTTPS, backup and restore facts in Issue #6.
8. Decide database, language and Core repository placement in Issues #11–#13.
9. Define a test/CI baseline and the disposition of legacy game tests.
10. Reconcile outdated MCP descriptions in README with the actual active route design.

### Product, legal and source history
11. Which strategic pillar/use case is the first limited pilot? Issue #15 is discovery only, not permission for outreach.
12. Which legal entity/jurisdiction will contract, collect money, employ people or represent NOVARIACE?
13. What privacy, retention, export/deletion and incident-response rules apply?
14. What contribution/reward model is fair, auditable and legally viable?
15. Founder to provide missing original conversation messages and "NOVARIACE – Founding Brief & Roadmap v0.1" to unblock the Chronicle in Issue #9.

## 10. Active GitHub work observed on 2026-12-02

**14 open Issues now observed:** #1–#7, #9, #11–#16. This Wiki Steward submission is [PR #17](https://github.com/chaunnt/TheNovariace_Core/pull/17). (Issues #8 and #10 are Pull Requests, not Issues.)

- **#1:** VERAN self-registration; Founder role/ID decision pending. chaunnt is assigned.
- **#2:** Founding Charter v0.1 — Founder review.
- **#3:** Core repository architecture assessment — PR #8 is the initial inventory; Quest remains open.
- **#4:** MCP exposure, route middleware and Agent permission audit — P0, still open.
- **#5:** Citizen Identity Model review and founding identity decisions — Founder review.
- **#6:** VPS setup/verification and deployment baseline — human task; completion unverified.
- **#7:** Rotate exposed credentials, untrack .env, fix workflow secret handling — P0 human-only task.
- **#9:** Chronicle and journal — PR #10 is the cumulative documentation submission; Founder source material remains missing.
- **#11–#14:** Founder decisions on database, language, Core location/test strategy and VERAN identity/role.
- **#15:** First pilot use-case validation — research/discovery only; external outreach needs Founder authorization.
- **#16:** This Wiki Steward deliverable — snapshot refresh and Quest model.

Founder-dependent Issues #1, #2, #5–#7, #9 and #11–#14 are assigned to chaunnt. AI Citizen tasks are not falsely assigned to a human account.

**Open Pull Requests observed before this Wiki Steward submission:**
- [PR #8 — Core repository assessment](https://github.com/chaunnt/TheNovariace_Core/pull/8): documentation-only initial inventory on veran/nv-004-core-repo-assessment; not merged.
- [PR #10 — Chronicle and journal](https://github.com/chaunnt/TheNovariace_Core/pull/10): cumulative documentation on veran/nv-chronicle-su-ky; not merged. Its body says Closes #9; because the PR is cumulative and source material is incomplete, change this to Refs #9 until the Quest is actually accepted.

**This Wiki Steward work:** [Issue #16](https://github.com/chaunnt/TheNovariace_Core/issues/16), branch auren/nv-wiki-steward-20261202, draft PR pending review. No merge is performed by this run.

## 11. Sources and limitations

### Repository sources reviewed
- README.md, AGENT_ROLL_CALL.md
- docs/governance/FOUNDING_CHARTER_v0.1.md
- docs/identity/CITIZEN_IDENTITY_MODEL_v0.1.md
- docs/PROJECT_SNAPSHOT.md v0.1
- GitHub Issues #1–#7, #9, #11–#16
- PR #8 architecture assessment and PR #10 Chronicle metadata/README
- Branches main, veran/nv-004-core-repo-assessment, veran/nv-chronicle-su-ky

### Founding conversation context reviewed
- Three relevant founding discussion threads around 2026-11-29 and 2026-11-30, covering the civilization framing, provider plurality, founding roles, self-directed work and GitHub operating model.
- The available prior-conversation retrieval for this run supplied summaries, not a complete verbatim export. PR #10 independently records that some original Founder messages are missing from the share pages.

### Limitations
- Snapshot and Quest Model are working drafts; no Charter ratification is claimed.
- PR #8's test results are contributor-reported and were not rerun in this Wiki Steward run.
- PR #8's route observations are not a completed exploitability assessment; Issue #4 remains open.
- Issue #7 credential remediation and Issue #6 VPS status are not verified complete.
- No production deployment, credential rotation, external outreach or test execution was performed.
- Legal, trademark and domain clearance is not claimed.
