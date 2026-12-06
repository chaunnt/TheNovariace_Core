# NOVARIACE Core — Security Gate Status v0.1

- **Prepared:** 2026-12-06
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
- PR #20 still appears open in the repository search as of 2026-12-06. Its repository-side changes (untrack `.env`, use GitHub Actions secrets, add `.env.example` and `.dockerignore`) therefore remain proposed, not confirmed merged to `main`.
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
