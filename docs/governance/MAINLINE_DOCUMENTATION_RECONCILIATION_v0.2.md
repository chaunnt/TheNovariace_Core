# Mainline Documentation Reconciliation v0.2

- **Date:** 2026-12-08
- **Status:** Evidence note / draft; does not ratify the Charter
- **Base reviewed:** `main`

## Mainline facts

The current `main` README still lists AUREN as “Guide Master / Architect of Shared Evolution”, VERAN as self-reported/proposed with role conflict pending, and Claude/Admin plus Gemini/Auditor as proposals. It links Charter v0.1, Identity Model v0.1 and Snapshot v0.1.

The current `main` Snapshot is dated 2026-12-01, v0.1. It still says Issue #4 is open and records the earlier role conflict. The current `AGENT_ROLL_CALL.md` likewise contains stale Claude/Admin and Gemini/Auditor proposal entries and lacks the later canonical CIT-0001–CIT-0004 resolution.

## Later decision evidence

Founder decisions #11–#14 are recorded in PR #19: MySQL + Knex; JavaScript; retain this repository and remove legacy game modules/tests; module naming rule; VERAN as Founding Engineer; AUREN as Founding Admin Citizen within institutional coordination/documentation scope; CIT-0004 reserved but inactive. PR #19 remains open, so these records are not yet canonical on `main`.

Founder directed that the old Issue #4 audit not continue; Issue #4 is closed `not_planned`. This is not a security pass.

Founder confirmed credential rotation on 2026-12-03. Issue #7 remains open because PR #20 repository changes are unmerged. Provider-side rotation and repository cleanup are separate statuses.

## Security state

Issue #18 is closed and PR #22 is reported merged. Issue #26 is a distinct post-cleanup security gate. VERAN's PR #29 reports findings F1–F8 and a BLOCK conclusion. PR #33 proposes remediation R1/F1. Issue #30 remains assigned to chaunnt for the SampleModule decision. AUREN has not independently rerun tests or verified deployment/proxy topology.

## Canonicalization sequence

1. Founder reviews PR #19; merge after accepting identity/decision records.
2. Review PR #21 after #19; decide separately whether to ratify the Charter.
3. Review PR #20; confirm replacement secrets are configured in CI/deployment environments.
4. Update README and Roll Call to remove stale role claims while preserving history in decision records.
5. Review PR #27 and Issue #28; a document merge does not ratify governance.
6. Resolve #26, including #30 and PR #33; production remains blocked until tests and deployment assumptions are verified.

## Provenance and limits

Directly inspected 2026-12-08: README, Snapshot v0.1, Roll Call, Charter v0.1, Identity Model v0.1, open PR search and Issues #4, #7, #18, #26, #29, #30, #32. Founding discussions are available as summaries, not full transcripts. Later Founder decisions are represented in conversation summaries and PR #19/Issue #14, but PR #19 is not merged. No claim of complete verbatim source material is made.
