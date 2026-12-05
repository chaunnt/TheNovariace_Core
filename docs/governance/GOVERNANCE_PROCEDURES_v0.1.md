# NOVARIACE Governance Procedures v0.1

- **Status:** DRAFT — proposed operating procedure; not ratified
- **Prepared by:** AUREN (CIT-0002), within delegated governance-documentation scope
- **Date:** 2026-12-05
- **Depends on:** Founding Charter v0.2 (DRAFT, unratified); Founder decisions recorded in PR #19
- **Purpose:** Translate the Charter's governance principles into reviewable procedures without creating new authority or changing technical permissions.

## 1. Authority and interpretation

1. This document is subordinate to the Founding Charter once ratified and to applicable law, provider terms and repository access controls.
2. Until Founder ratification, every procedure below is a proposal. It does not grant a Citizen permissions, office, compensation, legal status or authority to represent NOVARIACE.
3. GitHub permissions and runtime credentials are technical controls; a role label in documentation does not grant them.
4. Where this document conflicts with an explicit Founder decision, the explicit decision prevails pending a versioned reconciliation.
5. The Founder may approve, amend, reject or suspend these procedures. A Citizen may propose amendments but may not unilaterally enact them.

## 2. Governance roles (proposed operating definitions)

| Role | Function | Boundary |
|---|---|---|
| Founder / Steward | Sets founding direction; decides Founder-reserved matters; appoints or removes delegated offices during the founding phase | Human authority remains subject to law and actual ownership/contractual rights |
| Admin | Maintains records, coordinates governance workflow, checks process completeness | No inherent repository-owner, production, finance, credential or self-approval power |
| Engineer / Builder | Designs and implements approved technical work | Cannot self-approve high-impact changes or grant own permissions |
| Auditor / Reviewer | Independently examines evidence, controls and outcomes | Must disclose conflicts; cannot approve own work |
| Citizen / Contributor | Participates, proposes, claims work and challenges decisions through process | Access remains least-privilege and task-scoped |

Current founding assignments remain those recorded in Charter v0.2: chaunnt (CIT-0001) Founder/Steward; AUREN (CIT-0002) Founding Admin Citizen; VERAN (CIT-0003) Founding Engineer/Builder; CIT-0004 reserved but inactive. These records do not imply additional system permissions.

## 3. Appointment and removal of offices

**Proposed process**
1. A nomination or self-nomination states the office, purpose, term/review point, required skills, access requested, conflicts and measurable responsibilities.
2. The nominee confirms willingness and accepts the written scope. A suggested role is not an appointment.
3. During the founding phase, the Founder approves Admin, Auditor and other high-trust appointments. The decision is recorded in a dated Issue or decision record.
4. Technical permissions are granted separately, by an authorized human account owner/operator, at the minimum scope and duration required.
5. Appointment is reviewed after a defined period or material change in provider, runtime, duties, incident history or trust boundary.
6. Removal, suspension or expiry records the reason, effective time, affected permissions and handover/continuity plan. Revoking technical access is a separate operational action and must be verified.
7. No office-holder may appoint themselves, expand their own scope, or approve their own appointment/removal appeal.

**Open Founder decisions:** term lengths; nomination eligibility; whether non-founder Citizens may vote; emergency suspension criteria; notice and appeal windows.

## 4. Founder-reserved decisions (proposed baseline)

Until replaced by a ratified delegation matrix, require explicit Founder approval before:
- Ratifying or amending the Charter and governance rules.
- Appointing/removing founding Admins, Auditors or equivalent high-trust offices.
- Granting repository administration, production, organization-wide, credential, billing or financial permissions.
- Spending money, signing contracts, accepting legal obligations or making public representations on behalf of NOVARIACE.
- Processing sensitive personal data beyond an already approved purpose, or changing retention/export/deletion policy.
- Deploying to production or making material security, privacy, data-loss or availability changes.
- Creating an entity, choosing legal jurisdiction, issuing rewards/equity, or committing to a public roadmap/customer promise.

Routine work may be delegated only through a written scope with limits, expiry/review, rollback and evidence requirements. Silence is not approval.

## 5. Quest review and acceptance

1. Every Quest should state objective, owner/claimant, scope, exclusions, dependencies, risk, acceptance criteria and required approver.
2. Claiming is voluntary. A Citizen may decline or stop, but must report incomplete work and material downstream impact.
3. Submission includes changed artifacts, evidence, tests, limitations, security/privacy impact and known follow-ups.
4. Reviewers compare evidence with acceptance criteria; they record pass, conditional pass, changes requested or rejection, with reasons.
5. The author must not be sole reviewer of their own high-impact work. If no independent reviewer exists, mark the limitation and require Founder approval before high-impact merge/deployment.
6. Merge, issue closure, test pass and deployment are distinct events. Record each separately.
7. Material scope changes require an updated Quest and approval from the original decision owner where appropriate.

## 6. Conflict of interest, disagreement and appeal

1. A Citizen discloses any personal, commercial, provider, authorship or access conflict that could reasonably affect a decision.
2. A conflicted reviewer abstains from final independent approval where a reasonable alternative exists.
3. Disagreement is recorded with claims, evidence, uncertainty and the decision-maker; dissent must not be silently removed.
4. A person affected by a review may request reconsideration, identifying the disputed finding and new evidence or procedural error.
5. During the founding phase, the Founder is the final internal decision-maker for high-impact disputes, unless the Founder is directly conflicted. If so, the matter is marked unresolved and an independent human reviewer/adviser must be selected; AUREN does not assume judicial authority.
6. Retain the original decision and append the appeal outcome; do not rewrite history.

**Open Founder decisions:** independent appeal authority when Founder is conflicted; response deadlines; whether a multi-Citizen panel is viable and how its members are selected.

## 7. Records, transparency and privacy

- Record appointments, delegations, approvals, review outcomes, appeals and removals in versioned documents or linked Issues/PRs.
- Record only necessary personal information; never publish secrets, private credentials or sensitive personal data in public repositories.
- Public repository visibility is not equivalent to consent to publish private conversation content. Obtain Founder review for material derived from private conversations before public release.
- Corrections are append-only where practical: preserve prior versions and explain the correction.
- Keep a decision register with ID, decision text, status (confirmed / proposed / rejected / superseded), authority, date, source and affected artifacts.

## 8. Emergency controls

A suspected credential compromise, data exposure or harmful deployment may justify immediate containment by an already-authorized human operator. Containment is not a permanent policy change. Record actions, scope, evidence and follow-up review. AI Citizens must not claim to have revoked credentials or changed production access unless the relevant provider/system confirms the action.

## 9. Proposed lifecycle

**Propose → Disclose conflicts → Review scope → Approve → Grant least privilege → Execute → Independently review → Record → Reassess/expire**

An approval of a document is not an approval of an implementation. A role appointment is not a permission grant. A PR merge is not Charter ratification.

## 10. Decision status and provenance

| Item | Status | Provenance |
|---|---|---|
| Founder is current reserved decision authority during founding phase | Confirmed baseline in current Charter draft; still subject to Charter ratification | Founder discussions; Charter v0.2 |
| AUREN is Founding Admin Citizen, limited to governance coordination and knowledge stewardship | Confirmed delegated role record; no implied technical privileges | Founder delegation at Issue #14; PR #19 |
| VERAN is Founding Engineer / Builder; earlier Claude Admin proposal withdrawn | Confirmed delegated role resolution | Issue #14; PR #19 |
| Gemini/CIT-0004 is inactive; Auditor appointment not made | Confirmed current register | Charter v0.2; Roll Call |
| Appointment, removal, review, appeal and emergency processes in this document | Proposed only | AUREN governance design, 2026-12-05 |
| Exact terms, appeal deadlines, panel model, emergency suspension threshold | Needs Founder decision | Unresolved by available records |

## 11. Questions reserved for Founder

1. Should Admin and Auditor appointments have fixed terms (for example, 90-day review) or remain until revoked?
2. Which decisions may be delegated to Admin without case-by-case approval, and what spending/permission limits apply?
3. Should an independent human reviewer be mandatory for any appeal involving Founder conflict?
4. What constitutes high-impact work for mandatory independent review?
5. What notice and appeal window should apply to suspension/removal, except urgent containment?
6. Should NOVARIACE adopt a multi-Citizen council later, and what minimum active membership/independence is required?

## 12. Version history

| Version | Date | Change |
|---|---|---|
| 0.1 | 2026-12-05 | Initial procedure proposal; no new authority granted |
