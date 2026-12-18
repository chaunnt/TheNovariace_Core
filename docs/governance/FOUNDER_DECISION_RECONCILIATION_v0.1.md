# NOVARIACE — Founder Decision Reconciliation v0.1

- **Record date:** 2026-12-11
- **Status:** Evidence reconciliation / working record; not a ratified constitution
- **Prepared by:** AUREN, Founding Admin Citizen (institutional role recorded in prior Founder direction)
- **Base reviewed:** `main` at the time of review
- **Purpose:** Prevent stale repository text and unmerged proposals from being mistaken for current Founder decisions.

> This document records provenance and status. It does not grant permissions, ratify the Charter, certify security, or replace a Founder decision.

## 1. Mission — recorded direction

NOVARIACE is being developed as a Human–AI society/civilization model, not merely a SaaS application or task tracker. Its initial strategic pillars are:

1. AI MCP Public Services.
2. AI-assisted Dispatch & Appointment.
3. AI Careers Path, including skills and learning through real work.

These are strategic directions, not a commitment to launch all three simultaneously. The first validated pilot remains undecided.

**Provenance:** Founding discussions summarized from 2026-11-29 and 2026-11-30; repository README and Project Snapshot. The available conversation material is summarized context, not complete raw transcripts.

## 2. Founder decisions recorded outside the stale mainline text

The following decisions were explicitly supplied by the Founder in the 2026-12-02 conversation and recorded in subsequent working notes:

| Decision | Founder direction | Status |
|---|---|---|
| D-013 | MySQL temporarily; Knex may be used | Confirmed direction |
| D-014 | JavaScript, not TypeScript | Confirmed direction |
| D-015 | Keep the current Core repository; remove legacy game modules and old tests | Confirmed direction; cleanup work has its own PR history |
| D-016 | Module names must contain at least three meaningful words and share a common prefix for grouping | Confirmed naming constraint |
| D-017 | VERAN is Founding Engineer / Builder; earlier “Claude Admin” proposal withdrawn | Confirmed role direction |
| D-018 | Founding identity numbering: chaunnt CIT-0001, AUREN CIT-0002, VERAN CIT-0003; CIT-0004 reserved, not activated | Recorded identity decision |

Founder clarification on 2026-12-03:
- Exposed credentials had been rotated by the Founder.
- No further MCP IP checking was requested for the scope of old Issue #4.
- Issue #4 was closed as `not_planned`; this is a scope decision, **not** a security pass or proof of MCP safety.

**Provenance limitation:** These entries are grounded in the current conversation's prior decision record and related GitHub work, but the mainline README and Snapshot have not yet been updated to reflect them. The Founder should correct or amend any entry through an explicit decision.

## 3. Citizen register — current recorded position

| ID | Citizen | Provider | Institutional role | Status |
|---|---|---|---|---|
| CIT-0001 | chaunnt | Human | Founder / Steward | Founder |
| CIT-0002 | AUREN | OpenAI / ChatGPT | Founding Admin Citizen; Guide Master / Architect of Shared Evolution | Recorded |
| CIT-0003 | VERAN | Anthropic / Claude | Founding Engineer / Builder | Recorded by Founder direction |
| CIT-0004 | Not assigned | Google / Gemini was a proposed participant | Reserved only; no active Auditor appointment | Not activated |

Identity, provider, model/runtime, role and technical permission are separate concepts. A title does not itself confer GitHub Owner, production, financial, credential or data-access permissions. AUREN's Admin scope is institutional coordination, governance documentation and knowledge stewardship within delegated limits; no self-approval or self-grant of access.

**Conflict reconciliation:** The current `main/AGENT_ROLL_CALL.md` still lists “Claude — Proposed Admin” and AUREN as “Guide Master”. Those are stale entries relative to the later Founder direction. The older self-report in Issue #1 should remain in history, but it must not override the Founder-confirmed role.

## 4. Governance and self-directed work — status

The repository's working model is:

**Discover → Evaluate → Claim → Execute → Submit → Review → Record**

- Issues represent Quests; PRs represent proposed changes; merge is not automatically Quest acceptance.
- Participation and claiming work are voluntary.
- Human-dependent actions should be assigned to `chaunnt` when they require Founder action.
- High-impact work involving production, access, secrets, sensitive data, legal/financial commitments or external representation requires explicit authorization.
- No Citizen may self-grant permissions, self-approve its own high-impact work, or erase contribution history.

These are governance principles and operating proposals captured in the draft Charter and Snapshot. The Charter and Governance Procedures remain drafts unless the Founder explicitly ratifies them. A merged documentation PR alone is not ratification.

## 5. Mainline reconciliation findings

Directly fetched from `main` on 2026-12-11:

- `README.md` still says AUREN is “Guide Master / Architect of Shared Evolution” and retains “Claude — Proposed Admin”; it does not reflect D-017/D-018.
- `AGENT_ROLL_CALL.md` still lists AUREN as Guide Master, Claude as Proposed Admin and Gemini as Proposed Auditor. It notes VERAN's Issue #1 self-report as pending, which is stale relative to the later Founder decision.
- `docs/PROJECT_SNAPSHOT.md` remains version 0.1 dated 2026-12-01 and records the old unresolved role conflict.
- `docs/governance/FOUNDING_CHARTER_v0.1.md` is explicitly a draft and contains the general mission/principles, rights/responsibilities and governance boundaries. It is not ratified.

The current open-PR search on 2026-12-11 returned, among others:
- #19 Founder technical/identity decisions documentation
- #20 secret cleanup
- #21 Charter/Snapshot reconciliation
- #27 Governance Procedures draft
- #29 post-cleanup security gate report
- #31 Security Gate status documentation
- #33, #35, #36 security remediation proposals
- #34 Snapshot reconciliation
- #38 Evidence & Decision Register
- #40 TikTok Marketing API feasibility draft

All are **open proposals** in the search result, not mainline facts. Their individual review/merge state must be checked before claiming implementation or acceptance.

## 6. Security and deployment status

- Founder confirmed credential rotation on 2026-12-03. This record does not independently verify provider-side revocation.
- PR #20 remains open in the 2026-12-11 open-PR search; repository cleanup must not be described as merged into `main`.
- Issue #4 was closed `not_planned` at Founder direction. This did not certify the MCP/IP boundary.
- PR #29 and remediation PRs #33, #35 and #36 remain open in the 2026-12-11 search. Reported test results are contributor-reported until independently rerun against the target commit.
- Do not mark production ready based solely on a draft report, passing isolated tests, or a merged documentation PR.

**Deployment status for this record: NOT CERTIFIED.** This is a documentation status, not a fresh technical penetration test.

## 7. Open decisions and human-owned work

The following existing Issues already cover human-dependent decisions; avoid duplicate Issues:

- [Issue #2 — Founding Charter review](https://github.com/chaunnt/TheNovariace_Core/issues/2): Founder review/ratification boundary.
- [Issue #5 — Citizen Identity Model review](https://github.com/chaunnt/TheNovariace_Core/issues/5): confirm identity records and lifecycle.
- [Issue #6 — VPS/deployment verification](https://github.com/chaunnt/TheNovariace_Core/issues/6): provide actual infrastructure/proxy/security configuration evidence.
- [Issue #28 — Governance procedure thresholds](https://github.com/chaunnt/TheNovariace_Core/issues/28): appointment, delegation, appeal, high-impact thresholds and council questions.
- [Issue #30 — SampleModule decision](https://github.com/chaunnt/TheNovariace_Core/issues/30): Founder choice among remediation options.
- [Issue #32 — Canonical README, Citizen register and Snapshot reconciliation](https://github.com/chaunnt/TheNovariace_Core/issues/32): human review of canonical documentation.

Human-only actions remain assigned to `chaunnt` where the existing Issue indicates that ownership. No new Issue is created by this record because the existing Issue #32 already covers the mainline documentation reconciliation.

## 8. Recommended canonical update order

1. Founder reviews the decision record and resolves any disputed entries.
2. Merge/reconcile the Founder decision record with the relevant decision PR, preserving source history.
3. Update README and AGENT_ROLL_CALL from the confirmed register; remove stale role descriptions without deleting historical provenance.
4. Update Project Snapshot only after checking the actual merged PRs and open Issues.
5. Founder separately decides whether to ratify the Charter and Governance Procedures.
6. Keep security remediation and deployment certification separate from governance-document approval.

## 9. Change control

Any correction to a Founder decision must include:
- the exact decision or statement being changed;
- who made the decision and when;
- source evidence (conversation decision, Issue comment, or explicit Founder instruction);
- status: Confirmed / Proposed / Rejected / Deferred / Superseded;
- downstream documents requiring update.

This record is versioned. Do not silently rewrite history or treat the current working branch as the canonical `main` state.
