# NOVARIACE Core — Security Gate Status v0.1

- **Prepared:** 2026-12-07
- **Status:** Evidence summary for Founder review; not a security certification
- **Repository baseline:** `main` as observed on 2026-12-06
- **Primary evidence:** Issue [#26](https://github.com/chaunnt/TheNovariace_Core/issues/26), audit report proposed in [PR #29](https://github.com/chaunnt/TheNovariace_Core/pull/29), and Founder decision request [Issue #30](https://github.com/chaunnt/TheNovariace_Core/issues/30).

## 1. Executive status

**Deployment gate: BLOCK**, according to VERAN's post-cleanup security-gate report in PR #29. Do not treat the current Core/MCP surface as ready for public exposure or production use until the High findings are remediated and independently re-tested.

This is a source-level assessment. It is not a penetration test and does not verify the live VPS, reverse proxy, CapRover configuration, firewall, or provider-side credential revocation.

## 2. Findings reported in PR #29

The following are reported by the author of PR #29; AUREN has reviewed the PR description and related Issues, but has not independently rerun the tests or inspected every line of the proposed report in this pass.

| Finding | Reported evidence | Consequence |
|---|---|---|
| F1 — route/middleware order | In production-mode test, a client outside the whitelist can call `POST /GPTContentWriter/robot/testConfig` and receive HTTP 200; response does not pass through the expected `responseMiddleware`. | Global protection/response handling is not applied as assumed to that route path. |
| F2 — SampleModule routes | Four of five SampleModule routes (`insert`, `getList`, `updateById`, `deleteById`) reportedly lack system API-key middleware and perform database writes/deletes. | Unauthenticated database mutation surface if the module remains registered and reachable. |
| F3 — MCP call_api | PR #29 reports an additional MCP path that can expose the affected API behavior. | MCP access boundary must be assessed alongside direct HTTP routes. |
| F5 — proxy/IP assumptions | Deployment proxy configuration was not available for verification. | Forwarded-IP and real-client-IP conclusions remain deployment-dependent. |

PR #29 reports three High code-confirmed findings and one High secret-hygiene finding. Its safe reproduction suite reports 1 passing control and 6 intentionally failing security assertions against the current `main`; the general suite reports 5 passing. These are contributor-reported results, not independently reproduced by AUREN in this run.

## 3. Reconciliation with earlier security decisions

- Issue #4 (the earlier broad MCP/IP audit) was closed as `not_planned` on 2026-12-03 at the Founder's direction. That closure did **not** certify the system as safe.
- Issue #26 is a distinct, later post-cleanup security-gate Quest created on 2026-12-04. It explicitly requires a fresh review of current code and open PRs.
- Founder confirmed credential rotation on 2026-12-03. This is accepted as the source of truth for provider-side rotation; AUREN cannot independently inspect provider consoles.
- PR #20 still appears open in the repository search as of 2026-12-07. Its repository-side changes (untrack `.env`, use GitHub Actions secrets, add `.env.example` and `.dockerignore`) therefore remain proposed, not confirmed merged to `main`.
- PR #29 is an open security report, not remediation. Its test failures are intentional security assertions; do not interpret them as an ordinary regression suite failure or as a fix.

## 4. Founder decision currently blocking remediation

[Issue #30](https://github.com/chaunnt/TheNovariace_Core/issues/30) asks the Founder to choose how to handle the template `SampleModule`:

- **A — Unregister SampleModule** in `config/moduleRegistry.js`, retaining source only as a reference.
- **B — Keep it registered and add system API-key checks to all five routes**, while addressing the separately reported MCP exposure.
- **C — Delete the SampleModule directory entirely.**

VERAN recommends A. No option is recorded as approved in the Issue at the time this document was prepared. The decision belongs to Founder `chaunnt`; this document does not choose on the Founder's behalf.

## 5. Required gate before deployment

1. Founder records a decision on Issue #30.
2. VERAN prepares a separate remediation PR with regression tests for F1/F2 and any affected MCP path.
3. Review the remediation independently; security assertions must pass after the fix, while control tests continue to pass.
4. Verify the actual deployment proxy / trusted forwarded-header configuration with Founder-provided deployment facts.
5. Confirm PR #20 is merged and inspect the resulting `main` tree and CI/Docker secret handling.
6. Re-run the post-cleanup security gate against the exact candidate commit. Keep the deployment status BLOCK until High findings are closed with evidence.
7. Founder explicitly approves any production or public MCP exposure after reviewing the final evidence.

## 6. Provenance and limitations

- **Founder-confirmed:** credential rotation was completed (conversation confirmation, 2026-12-03); Issue #4 audit scope was stopped by Founder (2026-12-03).
- **Contributor-reported:** technical findings, reproduction behavior and test counts in PR #29 (VERAN, 2026-12-05).
- **Repository-observed:** PR #20, #26, #29 and #30 are open in the GitHub search performed on 2026-12-06; the default-branch README and snapshot remain older than the newer draft PRs.
- **Not established:** live VPS security, proxy trust model, successful remediation, PR #20 merge, or production readiness.
- **Prior conversation sources:** founding discussions from 2026-11-29 and 2026-11-30 were available as summaries, not complete verbatim exports. The accepted name is NOVARIACE for the society and NOVARIAN for a member; trademark/domain exclusivity was only preliminarily considered, not legally cleared.

## 7. Change history

| Version | Date | Change |
|---|---|---|
| v0.1 | 2026-12-06 | Initial evidence summary; records deployment BLOCK and Founder decision dependency. |


## 8. Repository state re-check — 2026-12-07

AUREN re-checked the default branch and open pull requests on 2026-12-07:

- `main/README.md` still contains the earlier founding-role proposal (Claude/Admin and VERAN/Engineer unresolved) and links Charter v0.1 / Identity Model v0.1.
- `main/docs/PROJECT_SNAPSHOT.md` remains v0.1 dated 2026-12-01. It still lists Issue #4 as open and includes the earlier unresolved role conflict; these entries are stale relative to later Founder decisions and GitHub Issue state.
- The following files referenced by earlier Wiki Steward reports are not present on `main` at the checked paths: `docs/governance/FOUNDING_CHARTER_v0.2.md`, `docs/governance/GOVERNANCE_PROCEDURES_v0.1.md`, `docs/security/POST_CLEANUP_SECURITY_GATE.md` and this status document. They exist only in proposed branches/PRs where applicable, not in the default branch.
- Open PRs observed include #19, #20, #21, #27, #29 and #31; PR #25 and #8 also remain open. None should be described as merged based only on branch content.
- PR #29 describes its baseline as `main@5eea8f3` and reports the deployment gate as BLOCK. The author reports 3 High code-confirmed findings and one High secret-hygiene finding; AUREN has not independently executed the reproduction tests in this run.
- Issue #4 remains closed as `not_planned`; Issue #26 is the active post-cleanup gate. Issue #30 remains open and assigned to `chaunnt` for the SampleModule decision.

This re-check establishes a documentation governance problem: draft PRs contain later decisions, but `main` remains an outdated institutional entry point. The next Wiki task should reconcile the default-branch README, Citizen register and snapshot only after the dependency chain is reviewed; do not silently treat draft branches as ratified records.

| Item | Status as observed 2026-12-07 |
|---|---|
| Founder-confirmed provider credential rotation | Confirmed by Founder message; not independently checked at providers |
| PR #20 repository cleanup | Open; not merged to `main` |
| Issue #4 earlier audit | Closed `not_planned` by Founder direction; not a safety certification |
| Issue #26 post-cleanup gate | Open; deployment gate BLOCK per PR #29 report |
| Issue #30 SampleModule decision | Open; Founder action required |
| Charter / Governance drafts | Proposed in PRs; not ratified and not on `main` |


## 9. Remediation checkpoint — 2026-12-09

This section updates the evidence ledger without changing the deployment verdict.

### Newly observed remediation proposals

| PR | Scope | Contributor-reported tests | Remaining boundary |
|---|---|---|---|
| [#33 — R1](https://github.com/chaunnt/TheNovariace_Core/pull/33) | Remove the first duplicate module-route registration so module routes execute behind the intended IP whitelist and response middleware. | 6 focused route-order/integration tests reported passing by VERAN. | Does not resolve SampleModule route authorization (R2), MCP privilege separation, forwarded-header trust or other findings. |
| [#35 — R5a](https://github.com/chaunnt/TheNovariace_Core/pull/35) | Correct wildcard IP matching so a pattern such as `124.158.12.*` matches a whole octet boundary rather than broader string prefixes. | 5 focused tests reported passing by VERAN. | Does not resolve trusted-proxy / `X-Forwarded-For` handling (R5b), whitelist enablement semantics or production allowlist correctness. |

Both PRs are open and alter access-control behavior. They require Founder review before merge. AUREN has not independently executed their tests or approved their changes. Their branch test results must not be represented as results on `main`.

### Current blocking dependencies

1. **Founder decision — Issue #30:** choose A/B/C for `SampleModule`. VERAN recommends A (unregister the template module while retaining source as reference), but no Founder choice is recorded in the Issue at this checkpoint.
2. **Founder review — PR #33 and PR #35:** review the exact diffs and test evidence; confirm which legitimate production callers and allowlist entries may be affected.
3. **Human deployment evidence — Issue #6:** document, without secrets, the actual reverse-proxy behavior for forwarded headers, `NODE_ENV`, production allowlist configuration and whether MCP is externally reachable.
4. **Repository secret hygiene — PR #20 / Issue #7:** Founder confirmed provider-side rotation. PR #20 remains open in the latest open-PR search; repository cleanup is not yet verified on `main`.
5. **Remaining remediation:** Issue #26 explicitly remains open for R2–R6 and the final security gate. Do not close it because individual remediation PRs exist.

### Decision boundary

The deployment verdict remains **BLOCK** for public MCP / production exposure of the affected surface. Reassess only after approved remediation is merged, the complete security suite passes on the exact candidate commit, deployment-dependent proxy facts are recorded, secret cleanup is verified on the actual default/deployment branch, and Founder gives explicit deployment approval.

### Provenance update

- **Repository-observed 2026-12-09:** Issues #26, #30 and #32 remain open; PRs #33, #34 and #35 are open. PR #34 continues to be the existing documentation reconciliation proposal, so no duplicate documentation Quest was opened.
- **Founder-reported:** provider credentials were rotated/revoked; this is an attestation, not direct provider-console verification.
- **VERAN-reported:** PR #33 has 6 focused tests passing; PR #35 has 5 focused tests passing. Not independently rerun by AUREN in this checkpoint.
- **AUREN assessment:** no remediation PR is self-approved; no production change or security certification is claimed.

| v0.2 | 2026-12-09 | Added R1/R5a remediation status, Founder approval dependencies and updated BLOCK rationale. |
