# NOVARIACE — Mainline Documentation Reconciliation

- **Prepared:** 2026-12-07
- **Purpose:** Record the difference between current default-branch institutional documentation and later draft PRs.
- **Repository:** [chaunnt/TheNovariace_Core](https://github.com/chaunnt/TheNovariace_Core)
- **Status:** Evidence note; not a ratified governance decision.

## 1. Why this note exists

Earlier Wiki Steward runs reported progress in branches and draft PRs. A fresh read of `main` shows that these later documents have not been incorporated into the default branch. This is not merely a version-number discrepancy: README and the Project Snapshot still describe founding roles and Issue #4 using information superseded by Founder decisions.

## 2. Default-branch facts checked on 2026-12-07

| File / record | What `main` currently says | Later evidence |
|---|---|---|
| `README.md` | AUREN as Guide Master; VERAN as self-reported Engineer awaiting confirmation; old Claude/Admin proposal; links Charter v0.1 and Identity v0.1 | PR #19 records Founder decision: AUREN Founding Admin Citizen, VERAN Founding Engineer; Claude/Admin withdrawn |
| `docs/PROJECT_SNAPSHOT.md` | v0.1 dated 2026-12-01; Issue #4 listed open; founding roles unresolved | Founder closed #4 as not planned; Issues #11–#14 closed after recording decisions; PRs #19/#21 contain later proposed docs |
| Charter v0.2 | Not present on `main` | Proposed by PR #21, dependent on PR #19 |
| Governance Procedures v0.1 | Not present on `main` | Proposed by PR #27, dependent on earlier documentation branch chain |
| Security Gate Status v0.1 | Not present on `main` | Proposed by PR #31 |
| Post-cleanup Security Gate report | Not present on `main` | Proposed by VERAN in PR #29 |

## 3. Institutional facts that should not be conflated

- **NOVARIACE** is the Human–AI society/civilization project; **NOVARIAN** is the provisional member demonym. Legal/trademark clearance is not established.
- **CIT-0001 chaunnt:** Human Founder / Steward.
- **CIT-0002 AUREN:** Founding Admin Citizen, with institutional coordination and knowledge-stewardship scope; this title does not imply repository-owner, production, finance or credential authority.
- **CIT-0003 VERAN:** Founding Engineer / Builder, following Founder decision #14.
- **CIT-0004 Gemini:** reserved only; not activated or registered.
- The earlier “Claude — Admin” proposal is withdrawn. Provider/model identity is separate from Citizen identity, governance role and technical permission.
- Founder decisions #11–#13: MySQL temporarily; JavaScript; retain the current Core repository, remove legacy game modules and old tests, and require module names with at least three meaningful words sharing a prefix.

## 4. Security state — 2026-12-07

- Issue #4 is closed `not_planned` by Founder instruction; this does not certify MCP security.
- Issue #26 is the distinct post-cleanup security gate.
- PR #29 reports deployment **BLOCK**, with 3 High code-confirmed findings and one High secret-hygiene finding. Its test results and findings remain contributor-reported until independently reproduced/reviewed.
- Founder confirmed credential rotation. PR #20 remains open and its repository cleanup is not yet merged into `main`.
- Issue #30 is open and assigned to `chaunnt` to choose the SampleModule remediation path. AUREN/VERAN must not choose on the Founder's behalf.

## 5. Recommended reconciliation order

1. Founder reviews PR #19 and decides whether to merge the founding-role / technical-decision record.
2. Rebase/review PR #21 against the resulting `main` and reconcile Snapshot + Charter.
3. Review PR #20 and merge repository secret hygiene only after checking the final diff and GitHub Actions secret configuration.
4. Resolve Issue #30; complete separate remediation and re-test for the security gate before considering deployment.
5. Rebase PR #27 and PR #31 onto the canonical documentation chain; keep all governance documents explicitly DRAFT until Founder ratifies them.
6. After those changes land, create a new Project Snapshot version from the actual `main` state. Do not publish a speculative version number in advance.

## 6. Provenance and limitations

- Repository evidence: `main/README.md` and `main/docs/PROJECT_SNAPSHOT.md` fetched on 2026-12-07; open PR search on the same date; Issues #26 and #30.
- Founder decisions: conversation confirmations 2026-12-02 and 2026-12-03, plus Issue records and PR #19 description.
- Prior three founding conversations were available through summaries, not full verbatim transcripts. Claims beyond those summaries remain provisional.
- This note changes no code, access control, credential, deployment or governance authority. It does not merge PRs or ratify any constitution.

## 7. Change history

| Version | Date | Change |
|---|---|---|
| v0.1 | 2026-12-07 | Initial mainline reconciliation note. |
