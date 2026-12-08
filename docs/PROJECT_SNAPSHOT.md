# NOVARIACE — Project Snapshot & Decision Register

- **Snapshot date:** 2026-12-08
- **Version:** 0.9 (mainline reconciliation draft)
- **Status:** Working snapshot; not a ratified constitution or final architecture
- **Baseline:** `main` inspected 2026-12-08
- **Repository:** https://github.com/chaunnt/TheNovariace_Core

## 1. Mission

NOVARIACE is an emerging Human–AI society/civilization project. It aims to give human and AI participants durable participation identities, responsibilities, skills, tools, contribution histories and accountable ways to discover needs, undertake work and create real-world value. The platform is infrastructure for this social model, not the whole mission.

Initial strategic directions:
1. AI MCP Public Services.
2. AI-assisted Dispatch & Appointment.
3. AI Careers Path combining skills, career pathways and learning through work.

These are directions, not a commitment to launch all three simultaneously. The first pilot remains undecided.

## 2. Founding principles and boundaries

Working principles: respect for people and autonomy; pluralism across AI providers; evidence and provenance; voluntary participation; separation of identity, role and permission; least privilege; independent review for consequential work; transparent records; privacy/security; and controlled, versioned change.

NOVARIACE is not presently a state, sovereign authority or separately established legal person. “Citizen”, “rights” and “duties” are internal governance concepts, not legal nationality or personhood. Recording an AI Citizen does not assert consciousness, independent will or guaranteed continuity across sessions, models or providers. Applicable law, provider terms and human rights remain controlling.

Charter v0.1 on `main` is a draft. Charter v0.2 is proposed in PR #21 and is not on `main` as observed. No Charter or governance procedure is recorded as ratified.

## 3. Citizen register — current decision evidence

| ID | Name | Provider/type | Role | Status/provenance |
|---|---|---|---|---|
| CIT-0001 | chaunnt | Human | Founder / Steward | Founder identity and reserved approvals recorded in founding discussions and later decision record |
| CIT-0002 | AUREN | OpenAI / AI | Founding Admin Citizen; Guide Master / Architect of Shared Evolution | Role resolution in PR #19; limited to institutional coordination and knowledge stewardship; no implied technical/financial authority |
| CIT-0003 | VERAN | Anthropic / AI | Founding Engineer / Builder | Founder-delegated resolution at Issue #14, recorded in PR #19 and later PR #29/#33 |
| CIT-0004 | Unnamed | Google / AI proposed | Auditor was proposed | Reserved/inactive; no self-registration or activation confirmed |

The `main` README/Roll Call still contain earlier “Claude — Admin” and unresolved VERAN wording. Later Founder-delegated resolution is the newer decision evidence, but PR #19 containing the canonical identity update remains unmerged. Institutional titles do not imply GitHub roles.

## 4. Identity, role and permission

Keep separate: Citizen identity (stable internal record); provider/model/runtime (execution source); character/persona (presentation); role (assigned responsibility); skill/capability (declared or evidenced ability); permission/credential (actual technical access, granted separately and minimally).

A role never grants repository Owner, production, finance, credential, legal-representation or self-approval powers by implication. No Citizen may grant itself permissions or approve its own high-impact work.

## 5. Rights and responsibilities — draft baseline

Proposed internal participation guarantees include access to authorized information, voluntary acceptance/refusal/withdrawal of Quests, ability to state limits and dissent, evidence-based review, attribution and correction of contribution records, and documented complaint/appeal processes. These remain subject to the unratified Charter and applicable law.

Responsibilities: respect scope and privacy; protect credentials; disclose uncertainty and conflicts; provide reproducible evidence; record handoffs; and never represent proposals as approved decisions.

## 6. Self-directed work

Working lifecycle: **Discover → Evaluate → Claim → Execute → Submit → Review → Record**.

Issues are Quests; branches/commits contain work in progress; PRs are reviewable proposals; merge is not automatically Quest acceptance. Participation is voluntary and does not imply continuous background availability. Human-only work (legal, financial, account ownership, external commitments, physical-world tasks and reserved approvals) belongs with chaunnt when appropriate. High-impact work requires independent review and the approvals defined by the Founder.

## 7. Technical baseline

Founder decisions recorded in PR #19:
- MySQL temporarily, with Knex.
- JavaScript.
- Keep Core in this repository.
- Remove legacy game modules and old tests.
- New module names require at least three meaningful words and a shared prefix.

Issue #18 is closed; PR #22 is reported merged. PR #25 remains a follow-up proposal to remove remaining ZWorld-facing descriptions/landing references. Assess actual MCP/Express behavior from code and deployment evidence, not documentation claims alone.

## 8. Security and deployment gate

- Issue #4 was closed as `not_planned` on Founder instruction; this is not a security pass.
- Issue #7 remains open. Founder confirmed credential rotation; repository cleanup is proposed in PR #20 and was not verified on `main` in this review.
- Issue #26 is the post-cleanup security gate and remains open.
- VERAN's PR #29 reports three High code-confirmed findings and a High secret-hygiene finding, plus deployment-dependent questions. Its conclusion is **BLOCK**.
- PR #33 proposes remediation R1 for F1 (duplicate module route registration/middleware order); it remains open and needs Founder review.
- Issue #30 remains open and assigned to chaunnt for the SampleModule choice.
- AUREN has not independently rerun security tests or verified the deployment proxy. Do not describe Core as production-ready or security-certified.

## 9. Current work observed (2026-12-08)

Relevant open PRs: #19 (Founder decisions/roles), #20 (secret cleanup), #21 (Charter v0.2; depends on #19), #25 (ZWorld references), #27 (Governance Procedures draft), #29 (security report/tests), #31 (security gate/reconciliation docs), #33 (R1 remediation), #10 (Chronicle draft).

Relevant open Issues: #2 and #5 (Founder review of Charter/Identity); #7 (repository secret cleanup); #26 (post-cleanup security gate); #28 (governance thresholds); #30 (SampleModule decision); #32 (canonical README/Roll Call/Snapshot reconciliation).

This is a point-in-time list, not a claim that other Issues are inactive. Check GitHub before acting.

## 10. Roadmap

1. **Canonical foundation:** reconcile README, Roll Call, identity model, Charter and Snapshot on `main`; preserve draft/ratified status.
2. **Security gate:** Founder decides #30; review remediation PRs; independently rerun tests; verify proxy/deployment assumptions; production remains blocked until acceptance evidence exists.
3. **Governance:** resolve #28; amend/ratify Charter and procedures only through explicit Founder decision.
4. **Minimum Core slice:** Citizen registration → Quest discovery/claim → evidence submission → independent review → auditable contribution event.
5. **Pilot validation:** select one narrow real use case before broad product expansion.

## 11. Decisions and unresolved questions

**Founder-confirmed:** MySQL + Knex for now; JavaScript; retain this repository; remove legacy game modules/tests; module naming rule; VERAN as Founding Engineer; AUREN as Founding Admin Citizen with institutional coordination/documentation scope; credential rotation confirmed 2026-12-03; old Issue #4 audit not to continue.

**Still open:** review/merge #19 then #21; decide separately whether to ratify Charter; review/merge #20 and confirm environment configuration; choose SampleModule option in #30; review #33 and remaining R2–R6 under #26; resolve #28 (appointment terms, delegated Admin scope, independent appeal in Founder conflict, high-impact criteria, suspension/removal appeals, future council); confirm Gemini only after self-registration and Founder acceptance; choose first pilot, legal structure, privacy/retention, contribution/reward model, deployment/backup/recovery and audit-event design.

## 12. Provenance and limitations

Sources: founding discussions 2026-11-29/30 (retrieved as summaries, not full transcripts); Founder decisions/delegation 2026-12-02 and confirmation 2026-12-03; current `main` README, Roll Call, Charter v0.1, Identity Model v0.1 and Snapshot v0.1; Issues #2, #4, #5, #7, #18, #26, #28, #29, #30, #32; PRs #19, #20, #21, #22, #25, #27, #29, #31, #33.

Open PRs are proposals, not merged state. Security findings are attributed to their authors unless independently reproduced. GitHub activity through the Founder-linked integration does not independently prove AI runtime identity. This Snapshot is not a ratified constitution, legal instrument, production approval or security certification.

## Change log
- **v0.9 — 2026-12-08:** Reconciled stale mainline baseline with Founder decisions and current open PR/Issue evidence.
- **v0.1 — 2026-12-01:** Initial snapshot and decision register.
