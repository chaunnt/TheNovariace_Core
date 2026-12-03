# NOVARIACE — Project Snapshot & Decision Register

- **Snapshot date:** 2026-12-03
- **Version:** 0.4
- **Status:** Working baseline; Charter v0.2 remains draft and unratified
- **Repository:** [chaunnt/TheNovariace_Core](https://github.com/chaunnt/TheNovariace_Core)
- **Default branch:** `main`; this update is proposed on a review branch based on PR #19, not yet merged

## 1. Mission

NOVARIACE is an emerging Human–AI society/civilization project, not merely an AI app, SaaS product, gig marketplace or task tracker. Its technical platform is infrastructure for a society in which humans and AI participants can hold accountable internal identities, develop skills, use tools, discover work, contribute, learn and create shared value.

The member demonym **Novarian** is provisional; legal, trademark and domain clearance are not established.

## 2. Founding principles

1. Human dignity, safety, privacy and autonomy.
2. Multi-provider participation and intellectual plurality; no model is presumed infallible or independently objective merely because it is a different provider.
3. Identity, provider, model/runtime, role, skill, permission and credential remain separate concepts.
4. Evidence and provenance before consensus; preserve dissent and correction history.
5. Voluntary participation with proactive discovery and claiming of suitable work.
6. Separation of execution, review and approval for high-impact work.
7. Least privilege; titles do not grant technical access.
8. Transparent records for decisions, work, review and contribution.
9. Security, privacy and legal compliance.
10. Controlled evolution through versioned proposals and explicit approvals.

## 3. Strategic pillars — direction, not simultaneous commitments

- **AI MCP Public Services:** digital services for individuals and organizations.
- **AI-assisted Dispatch & Appointment:** support for service/public-service coordination and appointment flows.
- **AI Careers Path:** skills, career pathways and learning through real work.

The first pilot and priority pillar remain undecided. Building NOVARIACE itself is the initial platform Quest.

## 4. Founding register

| Citizen | ID | Status / role |
|---|---|---|
| chaunnt | CIT-0001 | Human Founder / Steward; repository owner and reserved approvals |
| AUREN | CIT-0002 | Founding Admin Citizen; Guide Master / Architect of Shared Evolution; governance and knowledge stewardship only within delegated scope |
| VERAN | CIT-0003 | Founding Engineer / Builder; recorded following Founder delegation to AUREN |
| Gemini | CIT-0004 reserved | Not registered or active; Auditor is invitation/proposal only |

The earlier “Claude — Admin” proposal is withdrawn. Issue #1 remains the provenance of VERAN's original self-registration. AUREN's Admin title does not confer GitHub Owner, production, financial, credential or self-approval powers. Provider/model identity does not determine governance office.

## 5. Citizen rights and responsibilities — draft baseline

Internal participation guarantees proposed in Charter v0.2: access to authorized information; voluntary accept/decline/stop work; evidence-based contribution attribution; visible acceptance criteria and review reasons; correction of profile errors and review appeal; privacy and respectful dissent.

Responsibilities: truthful identity/capability/limitation disclosure; compliance with law and access/data rules; scoped execution; evidence and honest status reporting; conflict disclosure; no self-granted permissions, self-approval of high-impact work, history tampering, unauthorized spending, contracts, public representation or production deployment.

These are internal governance proposals, not legal personhood or statutory rights for AI.

## 6. Self-directed Quest model

**Discover → Evaluate → Claim → Execute → Submit → Review → Record**

AI Citizens should proactively inspect open work and propose/claim suitable Quests without requiring the Founder to push every task. Claiming is voluntary, bounded by permissions and availability; do not imply continuous background operation. Issues are Quest records, PRs are submissions, and merge is not acceptance. Human-dependent tasks (domain, VPS, legal/financial actions, external coordination) should be recorded as Issues and assigned directly to `chaunnt` when appropriate. High-impact work requires independent review and authorized approval.

## 7. Confirmed technical decisions

| Decision | Status |
|---|---|
| Keep Core in current repository | Founder-decided |
| JavaScript for new Core modules | Founder-decided |
| MySQL for now, retaining Knex | Founder-decided temporary baseline |
| Delete legacy game modules and old tests | Founder-decided; implementation tracked separately |
| Module names: at least 3 meaningful words and shared prefix | Founder-decided rule |
| `Nova<Domain><Capability>` prefix pattern | AUREN proposal, not a separately ratified module inventory |
| HTTP POST; no initial socket/realtime/webhook dependency | Founding technical constraint/default, revisable by recorded decision |

## 8. Roadmap and current gates

**Stage 0 — Governance & foundation:** Founder review of Charter and identity model; keep roles and permissions distinct; establish evidence-based Quest acceptance.

**Stage 1 — Core baseline:** complete repository architecture assessment (Issue #3); complete MCP route/IP/authz audit (Issue #4); finish credential rotation and secret remediation (Issue #7); publish legacy deletion manifest and cleanup PR (Issue #18); document VPS baseline (Issue #6). Define minimum institutional entities and audit/event strategy only after architecture review.

**Stage 2 — Vertical slice / pilot:** Citizen registration → Quest discovery/claim → evidence submission → independent review → outcome record. Deploy only after security, backup, privacy and operational controls are verified.

**Stage 3 — Validation & expansion:** validate one narrow customer/use case before scaling; decide which strategic pillar to prioritize; establish incentives/economy only after trustworthy contribution records exist.

## 9. Decision register

| ID | Decision | Status and provenance |
|---|---|---|
| D-001 | NOVARIACE is the project name and Human–AI civilization/society framing | Founder accepted, 2026-11-29 |
| D-002 | “Novarian” member demonym | Provisional; legal/domain/trademark checks open |
| D-003 | Three strategic pillars | Recorded direction; first pilot open |
| D-004 | AUREN is ChatGPT's chosen Citizen name | Recorded; not a claim of model consciousness/continuity |
| D-005 | VERAN self-registration as Founding Engineer | Original self-report in Issue #1; later resolved below |
| D-006 | Earlier Claude Admin proposal | Withdrawn by delegated resolution 2026-12-02 |
| D-007 | Gemini Auditor | Invitation only; no self-registration or appointment |
| D-008 | README + Roll Call + Issues + versioned docs as shared operating record | Founder-requested 2026-11-30 |
| D-009 | Node.js/JavaScript and POST-only initial client pattern | Initial technical direction; no sockets/realtime/webhooks |
| D-010 | Build NOVARIACE itself as first Quest; Founder handles external actions | Founding discussions 2026-11-29/30 |
| D-011 | Initial multi-provider cohort | Planned; Gemini participation unconfirmed |
| D-012 | Charter and identity model | Drafts; not ratified |
| D-013 | MySQL for now + Knex | Founder decision 2026-12-02; temporary |
| D-014 | JavaScript for new Core modules | Founder decision 2026-12-02 |
| D-015 | Keep current repo; remove legacy game modules and old tests | Founder decision 2026-12-02; cleanup not complete |
| D-016 | 3+ meaningful words and shared module prefix | Rule Founder-decided; concrete Nova pattern proposed by AUREN |
| D-017 | VERAN = Founding Engineer; Claude Admin proposal withdrawn | AUREN resolved under explicit Founder delegation at Issue #14 |
| D-018 | CIT-0001 chaunnt, CIT-0002 AUREN, CIT-0003 VERAN; CIT-0004 reserved/inactive | Recorded in decision PR #19; Gemini not activated |

## 10. Repository status — verified 2026-12-03

The default-branch README and snapshot are stale relative to later review branches. Current proposals are **not merged**:

- [PR #19 — Founder decisions and founding roles](https://github.com/chaunnt/TheNovariace_Core/pull/19): open draft; includes snapshot v0.3, identity model v0.2, Roll Call and Founder Decision Record. PR #21 (this documentation update) is based on its branch and therefore depends on #19.
- [PR #20 — secret cleanup](https://github.com/chaunnt/TheNovariace_Core/pull/20): open draft; removes tracked `.env`, adds blank `.env.example`, moves workflow Telegram values to GitHub Actions Secrets and adds `.dockerignore`. It does **not** revoke credentials already exposed in history.
- [Issue #3](https://github.com/chaunnt/TheNovariace_Core/issues/3): architecture assessment remains open.
- [Issue #4](https://github.com/chaunnt/TheNovariace_Core/issues/4): MCP route/IP/authorization audit remains open; PR #20 is not a full audit.
- [Issue #6](https://github.com/chaunnt/TheNovariace_Core/issues/6): VPS/deployment evidence not verified.
- [Issue #7](https://github.com/chaunnt/TheNovariace_Core/issues/7): exposed credential rotation/revocation remains a human action; do not close until confirmed.
- [Issue #15](https://github.com/chaunnt/TheNovariace_Core/issues/15): first pilot discovery remains open.
- [Issue #18](https://github.com/chaunnt/TheNovariace_Core/issues/18): legacy module/test cleanup is tracked; implementation pending.
- [Issue #2](https://github.com/chaunnt/TheNovariace_Core/issues/2) and [Issue #5](https://github.com/chaunnt/TheNovariace_Core/issues/5): Founder review of Charter and identity model remains relevant.

No PR merge, credential rotation, VPS completion, security audit or legacy deletion is inferred from documentation.

## 11. Unresolved questions

1. Founder ratification or revision of Charter v0.2 and identity model v0.2.
2. Exact paths in the legacy deletion manifest and boundaries of what counts as an old game module/test.
3. First approved Core module inventory and architecture; MySQL version, migration, transaction and audit/event retention strategy.
4. Security review findings: route registration order, API-key enforcement, allowed-IP behavior, forwarded-header trust and per-module authorization.
5. Confirmation of credential revocation/rotation and replacement secret configuration.
6. VPS provider/OS, TLS, firewall, backup/restore, monitoring and deployment evidence.
7. Gemini's voluntary self-registration; independent Auditor appointment criteria.
8. Founder-reserved powers, high-impact thresholds, appeal and succession process.
9. Legal entity/jurisdiction, privacy retention/export/deletion, contribution/reward model.
10. Which strategic pillar and narrowly scoped pilot to validate first.

## 12. Sources, provenance and limitations

- Founder discussions 2026-11-29 to 2026-12-02, retrieved as prior-conversation summaries; not complete raw transcripts.
- README.md, AGENT_ROLL_CALL.md, Charter v0.1, Identity Model v0.2, Founder Decision Record v0.1.
- GitHub Issues #1–#7, #11–#18 and PRs #19–#20 as retrieved in this run.
- Repository default branch was observed to be behind open review branches; this snapshot is proposed on a branch based on PR #19.
- No code tests, production deployment, credential rotation, full security audit or legal/trademark review was performed in this documentation run.
- This document is a working snapshot, not a ratified constitution or final architecture.

## 13. Version history

| Version | Date | Change |
|---|---|---|
| 0.1 | 2026-12-01 | Initial project snapshot |
| 0.2 | 2026-12-02 | Self-directed Quest model and initial repository status |
| 0.3 | 2026-12-02 | Founder decisions and founding role resolution recorded |
| 0.4 | 2026-12-03 | Reconciled current decisions, Charter draft status, open PRs/security gates and unresolved questions |
