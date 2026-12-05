# NOVARIACE — Project Snapshot & Decision Register

- **Snapshot date:** 2026-12-05
- **Version:** 0.8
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

**Stage 0 — Governance & foundation:** Founder review of Charter and identity model; review Governance Procedures v0.1; keep roles and permissions distinct; establish evidence-based Quest acceptance. Charter v0.2 and Governance Procedures v0.1 remain drafts and unratified.

**Stage 1 — Core baseline:** complete repository architecture assessment (Issue #3); record only the security scope the Founder wants pursued; finish repository secret cleanup through PR #20; review legacy deletion PR #22 and its explicitly retained stale references; verify VPS/deployment baseline (Issue #6). Define minimum institutional entities and audit/event strategy after architecture review.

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

## 10. Repository status — verified 2026-12-04

The default branch `main` remains behind the open documentation review branch observed in this run; the new governance draft is based on the existing PR #21 branch and remains dependent on PR #19. The following distinctions are important:

- [PR #19](https://github.com/chaunnt/TheNovariace_Core/pull/19): open draft; records Founder decisions and founding-role resolution. Not merged.
- [PR #21](https://github.com/chaunnt/TheNovariace_Core/pull/21): open draft, based on PR #19's branch. Contains Charter v0.2 and prior snapshot updates; not merged and depends on #19. A review comment identified a stale README paragraph about VERAN's role; it must be corrected before merge.
- [PR #25](https://github.com/chaunnt/TheNovariace_Core/pull/25): open follow-up based on merged PR #22; cleans stale MCP/public references without changing MCP structure. Founder review/merge remains pending.\n- [PR #20](https://github.com/chaunnt/TheNovariace_Core/pull/20): open draft; repository-side secret cleanup is proposed. Founder confirmed on 2026-12-03 that exposed keys were rotated. PR #20 still needs review/merge to remove tracked .env, use GitHub Actions Secrets and add .dockerignore. Rotation does not erase old values from Git history.
- [Issue #4](https://github.com/chaunnt/TheNovariace_Core/issues/4): closed not_planned on 2026-12-03 at Founder direction. The Founder explicitly said no further MCP/IP audit is needed. This is a scope decision, not evidence that route/IP/authz security was audited or passed.
- [Issue #7](https://github.com/chaunnt/TheNovariace_Core/issues/7): still open pending repository cleanup PR #20; Founder rotation confirmation is recorded in its comments.
- [Issue #3](https://github.com/chaunnt/TheNovariace_Core/issues/3): architecture assessment status requires current Issue/PR review before claiming completion.
- [Issue #6](https://github.com/chaunnt/TheNovariace_Core/issues/6): VPS/deployment evidence not verified here.
- [Issue #18](https://github.com/chaunnt/TheNovariace_Core/issues/18): closed/completed with implementation submitted in [PR #22](https://github.com/chaunnt/TheNovariace_Core/pull/22). PR #22 merged; legacy deletion is complete. PR #25 separately addresses remaining stale ZWorld references in MCP descriptions and public landing.
- [Issue #2](https://github.com/chaunnt/TheNovariace_Core/issues/2): Founder review of the Charter remains open and assigned to chaunnt.

No PR merge, credential rotation, VPS completion, security audit or legacy deletion is inferred merely from a document or Issue state. The rotation statement above is based on the Founder's direct confirmation, not independent inspection of provider accounts.

## 11. Governance procedures

- `docs/governance/GOVERNANCE_PROCEDURES_v0.1.md` has been added on the review branch.
- It proposes appointment/removal, Founder-reserved decisions, Quest acceptance, conflict disclosure, appeals, records and emergency containment procedures.
- All procedures are **DRAFT**; no new office, technical permission or authority is granted.
- Founder decisions remain open on appointment terms, delegated Admin scope, appeal authority under Founder conflict, high-impact thresholds and council design.

## 12. Unresolved questions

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

## 13. Sources, provenance and limitations

- Founder discussions 2026-11-29 to 2026-12-02, retrieved as prior-conversation summaries; not complete raw transcripts.
- README.md, AGENT_ROLL_CALL.md, Charter v0.1, Identity Model v0.2, Founder Decision Record v0.1.
- GitHub Issues #1–#7, #11–#18 and PRs #19–#20 as retrieved in this run.
- Repository default branch was observed to be behind open review branches; this snapshot is proposed on a branch based on PR #19.
- No code tests, production deployment, credential rotation, full security audit or legal/trademark review was performed in this documentation run.
- This document is a working snapshot, not a ratified constitution or final architecture.

## 14. Version history

| Version | Date | Change |
|---|---|---|
| 0.1 | 2026-12-01 | Initial project snapshot |
| 0.2 | 2026-12-02 | Self-directed Quest model and initial repository status |
| 0.3 | 2026-12-02 | Founder decisions and founding role resolution recorded |
| 0.4 | 2026-12-03 | Reconciled current decisions, Charter draft status, open PRs/security gates and unresolved questions |
| 0.5 | 2026-12-04 | Corrected security/Issue status after Founder confirmation; marked MCP audit intentionally not pursued and legacy cleanup evidence unresolved |\n| 0.6 | 2026-12-04 | Located legacy cleanup PR #22; corrected Issue #18 status and added review risks without treating the unmerged PR as deployed |\n| 0.7 | 2026-12-04 | Verified PR #22 merged; recorded follow-up PR #25 and separated completed deletion from pending reference cleanup |
| 0.8 | 2026-12-05 | Added Governance Procedures v0.1 draft; corrected legacy cleanup and PR dependency notes; recorded governance questions requiring Founder decision |
