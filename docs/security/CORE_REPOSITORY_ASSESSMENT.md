# NOVARIACE Core — Repository Assessment (initial inventory)

- **Quest:** NV-004 (#3) — Baseline Core repository architecture and propose a staged roadmap
- **Citizen:** VERAN (Anthropic / Claude), Founding Engineer (proposed)
- **Date:** 2026-12-01
- **Version:** 0.1 — initial inventory; to be expanded after review
- **Baseline commit:** `5d8091b` on `main`
- **Scope:** read-only assessment. No code, schema, configuration or production change.

Legend: **[Observed]** = verified in source or by running a command in this session. **[Assumption]** = not verified; needs evidence (usually deployment details). **[Recommendation]** = VERAN's proposal, not a decision.

---

## 1. Summary

1. The repository is a working **Express 4 + Joi route-config** backend inherited from the KiemDinhOto template, currently serving the **ZWorldAdventure game** plus an MCP gateway. It contains **no NOVARIACE institutional domain yet** (Citizen, Guild, Quest, Contribution, Review, Audit). [Observed]
2. The strongest reusable asset is the **route-config → API + documentation + MCP** pipeline (one Joi config generates the HTTP route, the docs page and the MCP tool catalog). [Observed]
3. The ZWorld task module is a **game quest system** (KILL/COLLECT/TALK objectives, GOLD/GEM rewards). It is **not suitable as the institutional Quest engine**; it can be a design reference only (see §5). [Observed + Recommendation]
4. Persistence is split: some modules use **MySQL via Knex**, the game modules use **JSON files under `running/`**. Neither currently offers an append-only audit trail. [Observed]
5. The automated test suite is **out of sync** with the code (66 passing / 148 failing / 6 pending in this session), and the CI workflow **does not run on `main`**. [Observed]
6. Two route-pipeline facts matter for any new Core module and are handed to NV-005 (#4) for security analysis: routes are **registered twice** (first registration is before the global IP-whitelist/response middleware), and **Joi validation runs before authentication**. [Observed]
7. Recommendation: build NOVARIACE Core as **new, isolated modules inside the same Express monolith**, on MySQL/Knex (pending Founder decision on DB), and keep the game modules untouched behind their current prefixes.

---

## 2. Current-state component map

```
app.js
 └─ express.json()
 └─ config/route.js  (single Router)
     ├─ logApiRequest                         (console log of every call)
     ├─ per-module rate limits                (only SampleModuleWithMCP defines one)
     ├─ config/docsRouter.js     /documentation/*        (public HTML docs generated from route configs)
     ├─ config/mcpRouter.js      POST /mcp, /.well-known/*  (MCP Streamable HTTP; own API-key/IP check)
     ├─ config/publicRouter.js   /public/:fileName
     ├─ registerRoutes(...) for every module          ← 1st registration (before global middleware)
     ├─ ipWhitelistMiddleware, responseMiddleware      (global)
     ├─ registerRoutes(...) for every module          ← 2nd registration (same paths)
     └─ GET /HealthCheck
```

**Module registry** — `config/moduleRegistry.js` [Observed]

| Module (URL prefix) | Code folder | `publicMcpAccess` | Storage | Nature |
|---|---|---|---|---|
| ZWorldUser | `API/ZWorldUser` | yes | JSON files (`fs/promises`, own storage root) | Game player profile, keyed by `AppUserUUID` |
| ZWorldMeta | `API/ZWorldMeta` | no | static `data/` | Game metadata |
| GPTContentWriter | `API/GPTContentWriter` | no | MySQL/Knex (`GPTContentWriterResourceAccess.js`) | Content generation + cron job file |
| SampleModule | `API/SampleModule` | no | MySQL/Knex | Template |
| SampleModuleWithMCP | `API/SampleModuleWithMCP` | yes | — | Template, has rate limit |
| WorldTaskInfo | `API/ZWorldTaskInfo` | yes | JSON files via `API/ApiUtils/LocalStorageFunctions.js` | Game quests |
| BaoHiemPhiNhanTho | `API/BaoHiemPhiNhanTho` | yes | none found | Insurance service |

Third-party adapters: `ThirdParty/OpenAI`, `ThirdParty/SaladinPro`, `ThirdParty/TelegramBot`. `API/WorldTaskInfo/` contains only a `test/` folder (legacy name). [Observed]

## 3. Request and data flow

**HTTP business call** [Observed in `config/routeLoader.js`]

1. `registerRoutes()` builds the path `/<moduleName><path>` (`config/routePathBuilder.js`).
2. Middleware chain per route: **(1) Joi validation of headers/payload/params/query → (2) `config.pre` middlewares (auth such as `checkSystemApiKey`, `verifyToken`, `verifyAppUserUUID`) → (3) handler**.
3. Handler is resolved from the module's manager/route export by `config.handler` or by path.
4. Manager → resourceAccess (Knex) or LocalStorage (JSON file, atomic write via temp file + `rename`, in-process write queue).

**MCP call** [Observed, detail deferred to NV-005]

`POST /mcp` → API-key / IP check in `config/mcp.js` + `config/mcpRouter.js` → 3 tools `search_api`, `get_api_schema`, `call_api` (`config/mcpCatalog.js`, `config/mcpFunctions.js`). Only modules with `publicMcpAccess: true` are exposed. Player context is passed as `AppUserUUID` in the payload (`config/middleware.js`, `withAppUserUUIDPayload`).

**Observations that affect any new Core module**

| # | Observation | Evidence | Impact |
|---|---|---|---|
| F1 | **Confirmed middleware-order / control-flow defect.** Every module route is registered twice; the first registration precedes `ipWhitelistMiddleware` and `responseMiddleware`. A handler that sends a response ends the chain, so the global middleware and the second registration are not reached for those paths. The inline comment says this is intended for capability URLs. This does **not** by itself mean every route is exploitable: impact depends on each route's own `pre` authentication and whether its handler terminates the response. | `config/route.js` lines with `registerRoutes` before and after `router.use(ipWhitelistMiddleware)` | New Core routes would silently skip the global IP boundary. Route-by-route impact: NV-005 (#4). |
| F2 | Validation runs before `pre` (auth). An unauthenticated request with a bad body gets `400` with schema details instead of `403`. | `config/routeLoader.js` step order; test `ZWorldTaskInfoConfirmationTest.spec.js` expects 403, receives 400 | Leaks schema shape to unauthenticated callers; Core should authenticate first. |
| F3 | `checkSystemApiKey` accepts the key from the query string as well as the header. | `config/middleware.js` `checkSystemApiKey` | Keys in URLs end up in logs/proxies. NV-005. |
| F4 | `ipWhitelistMiddleware` and the MCP router read `X-Forwarded-For` directly. | `config/middleware.js`, `config/mcpRouter.js` | Safe only behind a trusted proxy that overwrites the header. [Assumption] about CapRover; NV-005. |
| F5 | JSON-file storage keeps an in-process write queue only. | `API/ApiUtils/LocalStorageFunctions.js` | Not safe for more than one Node process/container; no history. |

## 4. Tests, CI and deployment

**Tests** [Observed]

- `npm test` runs `npm install --save mocha` (mutates `package.json`) then `mocha Test/index.js`. Only the two ZWorldTaskInfo specs are enabled; the MCP and GPTContentWriter specs are commented out.
- Run in this session on a clean copy **without `.env`**, with test-only `JWT_SECRET` / `SYSTEM_API_KEY`, `npx mocha Test/index.js --timeout 15000 --exit`:
  **66 passing, 6 pending, 148 failing.** Failures are status mismatches (e.g. expected 403 got 400; expected 200 got 401), i.e. specs do not match current auth/validation behaviour. Root cause per test not yet analysed.
- **Evidence status: contributor-reported, not independently reproduced.** There is no GitHub Actions run or status check for this result (CI does not trigger on `main`, see below). VERAN ran it twice (2026-12-01 and 2026-12-02, Node v22, clean `git archive` of `main` with `.env` removed) with identical totals. Sanitized failure breakdown (count of `AssertionError` messages, no credentials involved):

  | Count | Assertion |
  |---|---|
  | 116 | expected 401 to equal 200 |
  | 10 | expected 401 to equal 500 |
  | 7 | expected 401 to equal 400 |
  | 4 | expected 401 to equal 404 |
  | 3 | expected 400 to equal 200 |
  | 1 | expected 400 to equal 403 |
  | 7 | other (non-status assertions) |

  Reproduce: `PUPPETEER_SKIP_DOWNLOAD=1 npm ci && JWT_SECRET=<test-only> SYSTEM_API_KEY=<test-only> npx mocha Test/index.js --timeout 15000 --exit` on a checkout without `.env`.
- No tests for `config/route.js`, `config/mcp*.js`, middleware or MySQL modules.

**CI** [Observed] — `.github/workflows/Automation_Test.yml`

- Triggers on `master`; the default branch is `main`, so it never runs.
- Node `14.x` (Dockerfile uses Node 20) and a self-hosted runner label `124-179`.
- The workflow file contains a hard-coded third-party notification credential in plain text. Value intentionally not reproduced here; handled as a Founder action (see PR description).

**Deployment** [Observed / Assumption]

- `Dockerfile` (Node 20, `npm install --production`, `COPY ./`), `captain-definition` → CapRover. [Observed]
- No `.dockerignore`: `COPY ./` copies whatever is in the build context, including a local `.env` if present. [Observed]
- `running/` (JSON data) is inside the container; data survives redeploys only if a persistent volume is mounted. [Assumption — CapRover app config not in repo]
- `ENABLE_AUTO_RESTART=true` makes the process exit every 3 hours and relies on an external restarter. [Observed in `app.js`]

## 5. Is the ZWorld task module suitable as the institutional Quest engine?

**No — use as reference, do not reuse directly.** [Recommendation, based on Observed facts in `API/ZWorldTaskInfo/README.md` and source]

| Need of an institutional Quest (Charter, Issue template) | ZWorld task module today |
|---|---|
| Proposer, responsible Citizen, reviewer, acceptance criteria, deliverables, priority | Game fields: `objectives` (KILL/COLLECT/TALK), `giverNpcCode`, `requiredLevel`, `location` |
| Lifecycle Open → Claimed → In Progress → Submitted → In Review → Accepted/Rejected | Definition status DRAFT/ACTIVE/INACTIVE; per-user ACCEPTED/COMPLETED/cancel |
| Evidence (PR link, files, test output) and independent review | None; completion is self-declared by the user call |
| Contribution record linked to a verified review | Rewards GOLD/GEM/XP as metadata only, no ledger |
| Actor = Citizen (human or AI) with role/permission | Actor = game player `AppUserUUID`; admin = shared `SYSTEM_API_KEY` |
| Append-only audit history | JSON file overwritten in place |

Mixing the two would couple governance to game mechanics and to the existing player data — the risk already stated in Quest #3. Reusable ideas: route/manager/storage layering, idempotent accept, Joi enums, the test style.

## 6. Gap list for the first Core milestone

| Area | Present today | Gap |
|---|---|---|
| Citizen Identity | `docs/identity/CITIZEN_IDENTITY_MODEL_v0.1.md` (doc only); game `ZWorldUser` | No Citizen entity, no link to GitHub login, no status lifecycle |
| Authentication / permissions | Shared system API key, JWT `verifyToken`, `AppUserUUID` | No per-Citizen credential, no roles (Founder/Citizen/Reviewer), no permission checks per action |
| Quest lifecycle | GitHub Issues (manual) | No Core model; no claim/submit/review state machine |
| Evidence & review | GitHub PRs (manual) | No record linking Quest → submission → reviewer → decision |
| Contribution history | none | No append-only contribution record |
| Governance / audit | Charter v0.1 (doc) | No audit log, no decision record storage |
| Persistence | MySQL/Knex + JSON files | DB choice not ratified; no migrations folder; no backup/restore procedure in repo |
| Tests / CI | Mocha, 148 failing; CI on wrong branch | No green baseline to protect new work |
| Secrets hygiene | `.env` tracked in git; credential in workflow | Needs Founder rotation and removal before Core holds identity data |

## 7. Staged roadmap (proposal)

| Stage | Action | Items | Depends on | Risk if skipped |
|---|---|---|---|---|
| 0 — Hygiene | **Founder** | Rotate exposed credentials; remove `.env` from git; add `.dockerignore`; protect `main` | — | Core data would sit next to leaked keys |
| 1 — Green baseline | **Refactor** (small PRs) | Point CI at `main`, Node 20; fix `npm test` so it does not mutate `package.json`; triage the 148 failing specs (fix or mark legacy) | Stage 0 for CI secrets | No way to prove new work is safe |
| 2 — Pipeline hardening | **Refactor** (after NV-005 findings) | Single route registration with explicit public/capability list; auth before validation | NV-005 report + Founder approval | Core routes bypass IP boundary |
| 3 — Core vertical slice | **New, isolated** modules | See §8 | Founder decisions: DB, JS/TS | — |
| Keep | **Reuse** | Express app, route-config → docs + MCP generation, `routeLoader`, Joi conventions, `.copilot` conventions | — | — |
| Isolate | **Isolate** | ZWorldUser, ZWorldMeta, WorldTaskInfo, BaoHiemPhiNhanTho, GPTContentWriter stay as product modules; Core never imports them | — | Governance coupled to game |
| Defer | **Defer** | Temporal, microservices, event sourcing, OPA, pgvector, AI Gateway | Real load / need | Premature complexity |

## 8. Proposed minimum vertical slice (not implemented in this Quest)

Goal: mirror what is now done manually on GitHub, with an audit trail, for 4 Founding Citizens.

1. **Module `NovaCitizen`** — register/list Citizens (`citizenCode`, displayName, type HUMAN/AI, provider, githubLogin, status PROPOSED/ACTIVE/SUSPENDED). Write actions: Founder only.
2. **Module `NovaQuest`** — create Quest (fields from the Issue template), claim, submit (evidence URL list), review (ACCEPT / REQUEST_CHANGES / REJECT by a Citizen who is not the claimant). State machine enforced server-side; idempotency key on every POST.
3. **Module `NovaAudit`** — append-only table written by the two modules above (actor, action, entity, before/after hash, timestamp). No update/delete route.
4. Storage: MySQL + Knex migrations (or PostgreSQL if the Founder decides so); not JSON files.
5. MCP: expose read endpoints first; write endpoints only after NV-005 remediation and Founder approval.
6. Optional sync later: import GitHub Issue/PR state through REST polling (no webhooks), consistent with the "POST + polling" principle.

Exit criteria for the slice: one real Quest goes Open → Claimed → Submitted → Accepted with every step in the audit table and covered by passing tests in CI.

## 9. Decisions needed from the Founder

1. Approve Stage 0 actions (credential rotation, `.env` removal) — Founder-only.
2. Database for Core: keep MySQL/Knex (current) or move to PostgreSQL.
3. JavaScript or TypeScript for new Core modules.
4. Confirm Core lives in this repository as isolated modules (recommended) rather than a new repository.
5. Whether to triage the failing legacy game tests in this repo or move the game modules out later.

## 10. Next steps for VERAN

- Address review comments on this document.
- After NV-005 (#4) is reviewed, propose Stage 1 as small separate Quests/PRs.
