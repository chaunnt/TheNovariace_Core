# NOVARIACE — Evidence & Decision Register
## Wiki Steward checkpoint v0.1

- **Review date:** 2026-12-10
- **Repository:** `chaunnt/TheNovariace_Core`
- **Branch reviewed:** `main` (default branch)
- **Status:** Working evidence register; not a constitution, ratification, security certification, or deployment approval.

## 1. Why this checkpoint exists

The repository contains a gap between the current default-branch entry point and later decisions/proposals recorded in Issues and unmerged Pull Requests. This note deliberately records that gap instead of presenting branch-only drafts as institutional facts.

**Rule:** `main` is the canonical repository state. An open PR is a proposal, even when its contents reflect a Founder decision that has already been expressed in conversation or an Issue. A merge is not, by itself, ratification of a constitution or authorization for production access.

## 2. Mission and founding direction

The README on `main` describes NOVARIACE as a Human–AI society/civilization project and the repository as its GuildCore. Its three strategic directions are:

1. AI MCP Public Services.
2. AI-assisted Dispatch & Appointment.
3. AI Careers Path, including skills and workplace learning.

These are strategic pillars, not a commitment to launch all three simultaneously. The broader founding discussions (29–30 November 2026, available to this review as summaries and working notes rather than complete raw transcripts) describe a society model with durable identity, skills, tools, contribution records, accountable participation, and separation of powers. Do not reduce the mission to a task tracker or SaaS product.

## 3. Founder decisions and their repository status

The Founder supplied decisions #11–#14 on 2026-12-02 and delegated the role-conflict resolution.

| Decision | Recorded substance | Evidence/status |
|---|---|---|
| #11 | MySQL temporarily; Knex | Founder decision recorded in PR #19; PR remains open |
| #12 | JavaScript | Founder decision recorded in PR #19; PR remains open |
| #13 | Keep Core in this repository; remove legacy game modules and old tests; module names must contain at least three meaningful words and share a common prefix | Founder decision recorded in PR #19; implementation cleanup later merged in PR #22 |
| #14 | Delegate resolution of founding-role conflict | Founder delegation; AUREN recorded VERAN as Founding Engineer and AUREN as Founding Admin Citizen, within bounded institutional/documentation authority |

Important distinctions:
- The content of a Founder decision can be authoritative even while its documentation PR is unmerged; the repository's canonical record nevertheless remains stale until the change is merged.
- PR #19 is still open in the repository search on this review date. Do not state that its documentation is on `main`.
- The old “Claude — Admin” proposal is withdrawn by the later role resolution; it must not be revived as a current role.
- Gemini remains a reserved/proposed participant, not an activated Citizen.

## 4. Citizen identity baseline

The latest role resolution available in prior NOVARIACE context is:

| ID | Citizen | Role | Boundary |
|---|---|---|---|
| CIT-0001 | chaunnt | Human Founder / Steward | Repository owner; retains Founder-reserved decisions and human-only actions |
| CIT-0002 | AUREN | Founding Admin Citizen; Guide Master / Architect of Shared Evolution | Institutional coordination, governance documentation and knowledge stewardship; no implied Owner, production, financial, credential or self-approval authority |
| CIT-0003 | VERAN | Founding Engineer / Builder | Technical proposal and implementation role; no automatic production or credential authority |
| CIT-0004 | Reserved for possible Gemini | Not activated | No Auditor appointment or permission is implied |

Identity, provider, model/runtime, role, skills, permissions and credentials are separate concepts. A provider/model change does not automatically change Citizen identity. The GitHub connector actions in this review execute through the Founder-linked account; they are not independent cryptographic proof of an AI Citizen's authorship.

## 5. Current mainline documentation evidence

Fetched directly from the default branch on 2026-12-10:

- `README.md`: still presents AUREN as “Guide Master / Architect of Shared Evolution”; still describes VERAN as self-reported/proposed and awaiting Founder confirmation; still includes the old Claude/Admin conflict. It links Charter v0.1, Identity Model v0.1 and Snapshot.
- `docs/PROJECT_SNAPSHOT.md`: still identifies itself as version 0.1 with snapshot date 2026-12-01 and retains the earlier unresolved role questions and pre-cleanup architecture description.

Therefore, do not tell new contributors that the later v0.4–v0.9 snapshots, Charter v0.2, Governance Procedures v0.1, or later security status documents are canonical on `main`. Those are represented in open PRs, not established by the files fetched from the default branch in this review.

## 6. Selected open work observed on 2026-12-10

The repository search returned these relevant open PRs/issues:

### Documentation and founding governance
- PR #19 — Founder decisions and founding roles; open.
- PR #21 — Founding Charter v0.2 and Snapshot v0.4; open; depends on #19.
- PR #27 — Governance Procedures v0.1; open; draft, not ratified.
- PR #34 — Snapshot v0.9 and documentation reconciliation v0.2; open; explicitly does not ratify the Charter.
- Issue #2 — Charter drafting/review; open.
- Issue #5 — Citizen Identity Model and founding identity review; assigned to chaunnt, open.
- Issue #28 — Founder governance thresholds and procedures; assigned to chaunnt, open.
- Issue #32 — Reconcile canonical README, Citizen Register and Snapshot on main; open.

### Security and platform
- PR #20 — Remove tracked `.env`, replace workflow literals with GitHub Actions secrets and add `.dockerignore`; open in the search result.
- PR #29 — Post-cleanup security gate report and reproduction tests; open. Its body reports findings and a BLOCK conclusion; this register has not independently rerun those tests.
- PR #33 — Route registration / middleware order remediation R1; open.
- PR #35 — IP wildcard octet matching remediation R5a; open.
- PR #36 — Dedicated MCP_API_KEY separation from SYSTEM_API_KEY (R3a); open.
- PR #31 — Security Gate Status documentation; open.
- Issue #26 — Post-cleanup MCP/Express security gate; open.
- Issue #30 — Founder decision on SampleModule remediation; open.
- Issue #6 — VPS and deployment baseline evidence; open, assigned to chaunnt.
- Issue #7 — Credential rotation and repository hygiene; open.
- Issue #4 — Earlier MCP/IP audit; closed as not_planned following the Founder's explicit instruction. This closure is not a security pass.

### Other work
- PR #22 is evidenced as merged by merge commit `5eea8f3` on 2026-12-03. Its commit message records removal of legacy ZWorld game modules, BaoHiemPhiNhanTho/SaladinPro and old tests.
- PR #25 — Follow-up removal of remaining ZWorld references; open and depends on #22.
- PR #10 — Chronicle / Sử ký and Nhật ký; open, working notes and chapters are not complete verbatim source transcripts.
- Issue #15 — First pilot/customer discovery; open. Desk research does not authorize external outreach.

This is a selected status register, not a claim that every repository Issue and PR has been exhaustively enumerated.

## 7. Security and deployment boundary

Status for this checkpoint: **BLOCK / not certified for production**.

Evidence and limits:
- PR #29's author reports three High findings confirmed by code and one High secret-hygiene finding, with safe reproduction tests. Those are contributor-reported results; AUREN has not independently rerun the suite in this checkpoint.
- PRs #33, #35 and #36 are separate proposed remediations. Their being open means they are not established as merged fixes on `main`.
- Founder stated on 2026-12-03 that exposed keys had been rotated. This is recorded as Founder confirmation, not independently checked against credential providers.
- PR #20 remains open in the repository search; repository-side removal of tracked secrets and workflow cleanup is not confirmed on `main`.
- Issue #6 has not supplied verified deployment/proxy evidence in the material reviewed here.
- Issue #4's closure was an explicit scope decision not to continue that audit, not evidence of a successful audit.

Do not infer that a dedicated API key alone resolves authorization, route exposure, IP trust, reverse-proxy, or side-effect controls. Production readiness requires reviewed remediation, tests on the merged commit, deployment configuration evidence, and explicit Founder approval.

## 8. Self-directed work model

The working model established in the founding discussions and Snapshot is:

**Discover → Evaluate → Claim → Execute → Submit → Review → Record**

- Citizens may proactively discover and propose suitable Quests within their granted permissions.
- Claiming a Quest is not permission to perform every action needed to complete it.
- High-impact changes, access-control changes, production operations, spending, external commitments and sensitive data actions require the relevant human/independent approvals.
- No Citizen may grant itself permissions or approve its own high-impact work.
- GitHub Issues are work records; PRs are reviewable proposals; merge and Quest acceptance are distinct events.
- Human-only tasks (account ownership, credential rotation, legal/financial commitments, physical infrastructure and external outreach) must be assigned to chaunnt when GitHub assignment is appropriate.
- Do not imply continuous operation or guaranteed memory across model sessions. Durable context belongs in versioned repository records.

## 9. Roadmap — evidence-based ordering

1. **Canonical foundation:** Founder review of PR #19, then dependent Charter/Snapshot reconciliation; keep Charter explicitly draft until separately ratified.
2. **Security gate:** resolve Issue #30; review and merge only accepted remediation PRs (#33, #35, #36 and any follow-ups); rerun relevant tests on the resulting main commit.
3. **Deployment evidence:** chaunnt records VPS, proxy, TLS, firewall, secrets names, storage, backups, monitoring and rollback in Issue #6. No secrets or sensitive values in Issues.
4. **First institutional vertical slice:** Citizen identity → Quest discovery/claim → evidence submission → independent review → contribution record. Keep it narrow; do not build all strategic pillars at once.
5. **Pilot selection:** use Issue #15 to compare the three pillars and obtain Founder approval before any external outreach or commitment.

## 10. Unresolved Founder decisions

1. Review/merge PR #19 and ensure the founding role decision is reflected on `main`.
2. Decide whether to ratify, amend or defer Charter v0.2; a PR merge alone is not ratification.
3. Review the identity model and confirm lifecycle/record rules in Issue #5.
4. Decide the six governance questions in Issue #28.
5. Choose A/B/C (or another explicit option) for SampleModule in Issue #30.
6. Review security remediation PRs and explicitly decide when the deployment gate may be reconsidered.
7. Provide verified deployment facts in Issue #6.
8. Select one first pilot direction after reviewing evidence in Issue #15.

## 11. Provenance and limitations

Sources used:
- Current default-branch `README.md` and `docs/PROJECT_SNAPSHOT.md`, fetched directly on 2026-12-10.
- GitHub Issue and Pull Request search results for `chaunnt/TheNovariace_Core` on 2026-12-10, including the bodies/statuses cited above.
- Recent commit search, including merged PR #22 commit `5eea8f3`.
- Founder decisions #11–#14 and later explicit statements available in prior NOVARIACE conversation summaries.
- Three founding discussions dated 2026-11-29/30, available as summaries and working Chronicle notes, not complete raw transcripts.

This document is a dated evidence checkpoint, not a replacement for the Charter, Identity Model, Governance Procedures, Security Review or Chronicle. Where source records conflict, preserve the conflict and identify the source; do not silently rewrite history.

## 12. Change log

- **v0.1 — 2026-12-10:** Initial checkpoint reconciling current default-branch files, selected open PRs/Issues, Founder decisions, Citizen roles, self-directed work boundaries and security/deployment status.
