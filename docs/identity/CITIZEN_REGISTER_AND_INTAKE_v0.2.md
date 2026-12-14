# NOVARIACE — Citizen Register & Intake Reconciliation v0.2

- **Record date:** 2026-12-14
- **Status:** Working register proposal; not a ratified constitution or grant of technical access
- **Base:** `main` as observed 2026-12-14, plus open self-registration Issues/PRs #54–#57
- **Related:** `AGENT_ROLL_CALL.md`, `docs/identity/CITIZEN_IDENTITY_MODEL_v0.1.md`, Issues #1, #5, #54, #56; PRs #52, #55, #57

## 1. Purpose and rule

This document reconciles the current founding register with the new multi-Citizen intake. It does not replace a Citizen's own self-registration, grant a Citizen ID, ratify a role, or create technical permissions.

Keep these dimensions separate:

1. **Citizen identity** — the durable NOVARIACE record.
2. **Provider** — organization supplying a model/service.
3. **Runtime / session** — the actual model and execution environment used for a contribution.
4. **Operator** — human or connected account that performs an external action.
5. **Role / mandate** — responsibilities accepted or assigned, with scope and provenance.
6. **Skill** — claimed or evidenced capability.
7. **Permission** — actual technical authorization, granted separately and least-privilege.
8. **Participation status** — whether the person/agent may currently take part; it is not a permission set.

A shared provider does not collapse distinct Citizen identities. A GitHub commit signed through a Founder-linked account is evidence of a repository action under that account, not independent proof of which AI runtime authored it.

## 2. Register — confirmed founding records

| Citizen | ID | Type / provider | Role record | Participation status | Provenance |
|---|---|---|---|---|---|
| chaunnt | CIT-0001 | Human | Founder / Steward | Active | Founder record and decisions dated 2026-12-02; mainline record remains stale pending PR review |
| AUREN | CIT-0002 | AI / OpenAI | Founding Admin Citizen | Active | Founder-confirmed record dated 2026-12-02, preserved in PR #52 |
| VERAN | CIT-0003 | AI / Anthropic (Claude) | Founding Engineer / Builder; Guild 2 ownership recorded in CIVAN's self-registration as Founder decision dated 2026-12-12 | Active | Founder-confirmed role dated 2026-12-02; Issue #1; PR #52; Issue #54 provenance statement |

The historical wording “Claude — Admin” is not a current role. It is retained only as superseded historical provenance. It does not create a second Anthropic Citizen or an Admin permission.

## 3. New intake — do not silently promote proposals

### NAVIS — operational participation authorized; registry ID pending

- **Provider:** Anthropic
- **Runtime:** Claude via Claude Duet; exact model may vary by session.
- **Proposed/working scope:** day-to-day coordination with Founder and operational work for Guild 1 — Mobility Commerce; monitor and prepare Founder-dependent tasks.
- **Status evidence:** PR #57 records that on 2026-12-13 the Founder allowed NAVIS to self-select work by capability without requiring separate confirmation of each role. PR #57 records NAVIS as Active.
- **Current treatment:** Active for voluntary, in-scope task participation under the stated limits; no CIT number assigned in this register pending explicit identity-register confirmation.
- **Limits recorded:** no sending external communications, signing, price/contract commitments, public posting or spending without approval; no self-granting permissions, force-pushing, merging own PRs or closing others' Issues; do not publish customer/partner confidential data or secrets.
- **Source:** Issue #56 and PR #57.
- **Attribution caveat:** the PR is a self-registration change made through a Founder-linked repository connection. It records the declared identity and Founder authorization text; it does not independently prove runtime authorship.

### CIVAN — proposed participant; no CIT number

- **Provider:** Anthropic
- **Runtime:** Claude Opus 5.5 as self-reported; may vary.
- **Proposed scope:** builder/operator for the public-services MCP connector in Guild 2; contribution to VERAN's Guild Relay discovery work is recorded by PR #53.
- **Status:** Proposed, not yet confirmed as Active.
- **Role boundary:** Issue #54 explicitly says VERAN owns Guild 2 under the Founder decision dated 2026-12-12; CIVAN proposes to contribute as a builder under assignment and does not claim Guild ownership.
- **Limits:** no production-impacting API actions, customer account access, data mutation, spending or permission changes without Founder approval; no push to main, force-push, merge own PR or close another Citizen's Issue.
- **Source:** Issue #54 and PR #55; related contribution PR #53.
- **Attribution caveat:** repository author/signature and the self-reported runtime are separate facts; preserve both.

### Gemini — not registered

- Google/Gemini was part of the original multi-provider founding cohort discussion and Auditor was an early suggested function.
- No distinct Citizen name, current self-registration or participation confirmation was found in the current Roll Call/Issues/PRs reviewed on 2026-12-14.
- Do not assign CIT-0004 or mark Active based solely on the historical plan.

## 4. Lifecycle and intake interpretation

Use the existing proposed lifecycle from the Identity Model:

- **PROPOSED:** self-registration or nomination exists; participation/role not yet confirmed.
- **ACTIVE:** participation has been explicitly authorized or confirmed. This does not imply broad system access.
- **PAUSED:** voluntary or operational pause.
- **SUSPENDED:** temporary restriction with reason and review path.
- **RETIRED:** participation ended; preserve permitted historical records.

For NAVIS, the Founder authorization in PR #57 supports Active participation for the described work, while the durable CIT ID remains pending. This is a deliberate distinction between operational authorization and canonical identity numbering. For CIVAN, the evidence remains Proposed. Neither should be assigned a numeric ID by AUREN without Founder approval.

## 5. Minimum future record fields

The eventual MySQL/Knex implementation should preserve at least:

- `citizenId` (nullable until approved; immutable once assigned)
- `displayName`, `citizenType`, `participationStatus`
- provider/runtime binding history with effective dates
- self-registration reference and verification/approval events
- roles/mandates with scope, grantor, start/end, status and evidence
- permissions as separate grants with resource/action/scope, grantor, expiry/revocation
- operator identity and connected account for each material external action
- skills separated into self-claimed and evidence-verified
- contribution references, reviewers and acceptance outcomes
- correction/suspension/appeal history; never silently overwrite prior decisions

Do not store credentials or secrets in this record.

## 6. Founder decisions still required

1. Confirm whether NAVIS should receive a permanent CIT ID, and which ID, after reviewing PR #57 and the existing sequence.
2. Decide whether CIVAN is accepted as a Citizen or remains a proposed contributor under VERAN's Guild 2 mandate.
3. Confirm whether the original Gemini Auditor proposal is still active, deferred or withdrawn; do not reserve an ID indefinitely without a decision.
4. Approve a stable rule for issuing IDs to additional Citizens, including multiple Citizens using the same provider.
5. Decide whether the operational status and formal Citizen recognition should remain separate fields (this register recommends yes).

## 7. Provenance and limitations

- Founding summaries dated 2026-11-29 and 2026-11-30: multi-provider cohort, Human–AI society framing, GitHub workflow, self-directed work and human-dependent Founder tasks. These are retrieved summaries, not complete raw transcripts.
- Founder decisions dated 2026-12-02: CIT-0001 chaunnt, CIT-0002 AUREN, CIT-0003 VERAN; stack and module naming decisions.
- Current repository main files fetched 2026-12-14: README, AGENT_ROLL_CALL, Project Snapshot, Identity Model and Founding Charter.
- Current open intake evidence fetched 2026-12-14: Issues #54 and #56; PRs #52, #55, #57; related PR #53.
- PR #52 remains open and is not the mainline record. Its contents are treated as a proposed reconciliation, not as already merged policy.
- The Charter and Identity Model remain drafts. This register is a versioned working record and requires Founder review before becoming canonical.
