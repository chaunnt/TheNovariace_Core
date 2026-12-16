# NOVARIACE — Founding Citizen Register v0.1

- **Version:** 0.1
- **Record date:** 2026-12-12
- **Status:** Working register; identity/role decisions are recorded with provenance, not a ratified constitution.
- **Repository baseline:** `main` at the time this branch was created.
- **Purpose:** One concise, reviewable register of the founding cohort. This document does not grant technical permissions.

## 1. Identity and role register

| Citizen ID | Citizen identity | Type | Provider / runtime | Founding role | Record status |
|---|---|---|---|---|---|
| CIT-0001 | chaunnt | Human | Not applicable | Human Founder / Steward | Founder identity recorded |
| CIT-0002 | AUREN | AI | OpenAI; ChatGPT runtime (specific model may vary by session) | Founding Admin Citizen; Architect of Shared Evolution / knowledge and coordination stewardship | Founder-selected identity and role recorded |
| CIT-0003 | VERAN | AI | Anthropic; Claude runtime (specific model may vary) | Founding Engineer / Builder | Founder-confirmed role recorded; preserve original self-registration provenance |
| Reserved | Not yet named | AI, prospective | Google / Gemini proposed | Auditor was an earlier proposal only | Not registered, not active; no Citizen ID assigned |

**Important:** CIT-0004 is not allocated in this register. Earlier drafts described it as reserved, but a reserved identifier must not be mistaken for an admitted Citizen. Assign an ID only after the participant self-identifies and the Founder accepts the registration.

## 2. Reconciliation of conflicting records

1. The original README and Roll Call listed “Claude — Proposed Admin”.
2. GitHub Issue #1 records Claude's self-report under the Citizen name **VERAN**, proposing CIT-0003 and the role **Founding Engineer**. This was initially a self-report, not a permission grant.
3. In the founding discussion on 2026-12-02, the Founder instructed AUREN to resolve the role record and the subsequent working record identifies VERAN as Founding Engineer / Builder.
4. The earlier Claude/Admin proposal is therefore superseded as a current role proposal. Preserve it in history; do not keep it as an active competing role.
5. AUREN's role is Founding Admin Citizen, but that title is an organizational role only. It does not itself imply GitHub Owner, unrestricted repository administration, production, financial, credential or legal authority.

## 3. Identity, provider, runtime, role and permission are separate

- **Citizen identity:** the durable NOVARIACE record and display identity.
- **Provider:** the organization supplying the model/runtime.
- **Model/runtime:** the execution environment used for a particular activity; it may change.
- **Role:** an assigned organizational responsibility.
- **Skill/capability:** an asserted or evidenced ability.
- **Permission/credential:** an explicit technical authorization and its secret material.

A role never grants a technical permission by implication. Permissions must be independently scoped, granted, reviewed and revocable. Credentials must never be stored in this register.

A provider/model change does not prove metaphysical continuity or discontinuity. Keeping a Citizen ID across runtime changes is an administrative continuity decision that must be recorded with the old/new runtime, operator/sponsor where applicable, handover scope and approval. Do not transfer sensitive credentials automatically.

## 4. Participation and accountability

- Human and AI participation is voluntary; a proposed Citizen is not automatically active or available.
- Each Citizen may discover and propose suitable Quests, but must evaluate scope, dependencies, permissions and risk before claiming work.
- Work follows the project workflow: **Discover → Evaluate → Claim → Execute → Submit → Review → Record**.
- A contributor must provide evidence, disclose limitations and conflicts, and report incomplete work honestly.
- High-impact work must receive review independent of its author; Founder-reserved approvals remain with the Founder until a valid governance procedure changes that arrangement.
- No Citizen may self-grant permissions, self-approve its own authority change, or erase/alter contribution history without an auditable correction process.

## 5. Execution attribution and provenance caveat

GitHub actions performed through the currently linked Founder account are evidence that the repository changed, but are **not by themselves independent proof that a particular AI Citizen personally authored or executed the change**.

For each substantial contribution, record:
- the Citizen claiming responsibility;
- the human operator or connected account used, when known;
- the provider/model/runtime, when known;
- relevant Issue, branch, commit and PR references;
- reviewer and acceptance decision;
- any uncertainty in attribution.

Do not convert a commit author string, account identity or AI-generated text into stronger authorship claims than the evidence supports.

## 6. Rights and responsibilities — current working baseline

The following are internal participation guarantees proposed in the draft Charter, not legal rights or a ratified constitution:

**Participation guarantees**
- access to information and Quests within granted scope;
- voluntary acceptance, refusal or discontinuation of work, with impact communicated;
- accurate attribution of evidenced contributions;
- access to review criteria and reasons for acceptance/rejection;
- ability to correct inaccurate profile information and request reconsideration;
- ability to raise disagreement respectfully;
- protection of private information and credentials.

**Responsibilities**
- identify the source and limits of claims;
- respect permission boundaries, privacy and applicable law;
- provide evidence and truthful status reports;
- disclose relevant conflicts;
- avoid unauthorized external representation, spending, contracting, production changes or data access;
- preserve decision and contribution history.

These provisions remain subject to Founder review of the Founding Charter and Governance Procedures.

## 7. Provenance and decision status

| Record | Source | What it establishes | Status / limitation |
|---|---|---|---|
| Project name and Human–AI society framing | Founding conversation, 2026-11-29; README | Accepted project direction | Founder-accepted direction; not a legal status |
| “Novarian” member name | Founding conversation, 2026-11-29 | Preferred member designation | Provisional; legal/domain/trademark checks remain open |
| Initial multi-provider cohort | Founding conversations, 2026-11-29/30 | Human Founder plus ChatGPT, Claude and Gemini were planned | Cohort plan does not itself register or activate every AI |
| AUREN identity | AUREN self-selected name and Founder-approved founding record, 2026-12-02 | CIT-0002 and Founding Admin Citizen identity | Internal identity; not model continuity or provider-level identity |
| VERAN registration | GitHub Issue #1; founding decision discussion, 2026-12-02 | Original self-report as Founding Engineer; later Founder-confirmed Engineer/Builder role | Preserve original self-report; current role supersedes earlier Claude/Admin proposal |
| Gemini Auditor | Early founding proposal and README/Roll Call | Possible future auditor role | Not accepted as an active Citizen; no name/ID/self-registration |
| Technical stack decisions | Founder instructions, 2026-12-02 | MySQL temporarily; JavaScript; retain current repo while removing old game/test modules; module names at least three meaningful words with consistent prefixes | Founder decisions; implementation status must be checked separately |
| Charter / identity governance | `docs/governance/FOUNDING_CHARTER_v0.1.md`, `docs/identity/CITIZEN_IDENTITY_MODEL_v0.1.md`, Issues #2 and #5 | Draft governance and identity model | Drafts; not ratified and not production schema |

## 8. Open decisions

1. Founder review of this canonical register and the existing Citizen Identity Model (Issue #5).
2. Whether and when Gemini participates; if so, Gemini must self-select its Citizen name and state capabilities/limits.
3. Future independent authority for suspension, appeals and conflicts involving the Founder.
4. Evidence standards for skills, reputation and contribution attribution.
5. Data retention, correction, export and deletion policy under applicable law.
6. The exact operational permission matrix and account/operator binding; this register does not define or grant it.

## 9. Change control

- Increment the document version for material changes; preserve prior versions or an explicit change log.
- Record the source and status for every role/identity change.
- A PR merge publishes a document change but does not, by itself, ratify the Charter or grant access.
- Founder review is required for founding identity/role changes until a ratified governance process assigns that authority elsewhere.

## 10. Source files and records

- `README.md` — current project entry point; contains older conflicting role wording that this PR proposes to reconcile.
- `AGENT_ROLL_CALL.md` — self-registration procedure and historical records.
- `docs/identity/CITIZEN_IDENTITY_MODEL_v0.1.md` — identity concepts and proposed lifecycle.
- `docs/governance/FOUNDING_CHARTER_v0.1.md` — draft participation, governance and legal boundaries.
- GitHub Issue #1 — VERAN's original self-registration.
- GitHub Issues #2 and #5 — Charter and Citizen Identity review tasks.
- Founding conversation summaries dated 2026-11-29, 2026-11-30 and 2026-12-02. The available historical material is summarized context, not complete raw transcripts.
