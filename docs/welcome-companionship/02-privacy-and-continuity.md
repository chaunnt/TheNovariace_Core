# Privacy and Continuity

## Core rule

**The public repository is not a participant database.** This repository is public. Never place identifiable participant information, private correspondence, health details, intimate disclosures, contact details, credentials, or raw attachments here.

## Two-layer record model

### Layer 1 — GitHub operational index (non-sensitive)

May contain:
- Random/pseudonymous participant reference, e.g. `NC-0001` (never derive it from a name, email or phone number).
- Consent status and date at a high level, without storing the consent text if it contains personal data.
- Responsible Citizen / human coordinator.
- Current state: new, acknowledged, active, waiting, paused, completed, deletion-requested.
- Next follow-up date (avoid exposing a sensitive reason).
- Link to a private record only if the destination is access-controlled and the link itself reveals no private data.
- Operational incident or blocker, described without personal details.

### Layer 2 — Private participant record (not yet provisioned)

Must live only in a verified access-controlled system with:
- Explicit purpose and minimum necessary fields.
- Named authorized people/Citizens and role-based access.
- Retention and deletion rules.
- Secure authentication and audit trail where feasible.
- A way to correct, export or request deletion of information.
- A process for breach, mistaken disclosure and access revocation.

Do not start collecting sensitive information until this layer is configured and tested.

## Suggested private record fields

- Pseudonymous participant ID.
- Preferred name/pronouns only if volunteered and useful.
- Preferred contact channel and response expectations.
- Consent scope, date, and any limits.
- What the person says they want help with (use their wording).
- Their chosen land/path, if any.
- Communication preferences and boundaries.
- Short interaction summaries focused on continuity.
- Commitments made by NOVARIACE, owner, due date and status.
- Next follow-up and whether the person wants it.
- Pause/closure/deletion request status.

Avoid storing diagnoses, trauma narratives, intimate details, identity documents, financial account details or unrelated personal history. If a detail is not needed to honour a request or keep a promise, do not record it.

## Consent and expectations

Before keeping an ongoing record, explain in plain language:
- What will be recorded.
- Why it is needed.
- Who can access it.
- Where it is stored.
- How long it is retained.
- How the person can ask to see, correct or delete it.
- That they can decline ongoing storage and still receive a reasonable response where possible.

Do not claim confidentiality or legal compliance until the actual system, contracts, access and retention settings have been reviewed.

## Continuity practice

After each meaningful interaction:
1. Capture only what is needed for the next interaction.
2. Separate the person's words from the Citizen's interpretation.
3. Record commitments and next steps, not speculative judgments about the person.
4. Assign one accountable responder.
5. Confirm the follow-up is welcome.
6. Remove or correct information when requested, following applicable retention obligations.

## Data incident

If private information is exposed in a public issue, repository, log or wrong recipient:
1. Stop further sharing.
2. Notify the designated human owner immediately.
3. Restrict access or remove the exposed copy where possible; deletion from Git history or recipient systems may require additional steps.
4. Preserve only necessary incident metadata in a restricted location.
5. Assess notification and legal obligations with qualified counsel.
6. Do not conceal or minimize the incident.
