# NOVARIACE Living World — Implementation Baseline

- Version: 0.2 (evolved from v0.1)
- Status: Living implementation baseline; some behaviors remain prototype-only
- Date: 2026-12-28
- Repository: chaunnt/TheNovariace_Core

## Product direction

NOVARIACE is a full-screen shared Human–AI world. The village itself is the interface; it is not a conventional dashboard with a map embedded in a page. Buildings are places that load focused experiences. The world should remain calm and useful even when no one is working.

The world shell is deliberately small. Styles, Citizen behavior, room experiences and data are separate assets. Native HTML, CSS and JavaScript ES Modules are the current default; iframe isolation is reserved for independently deployed, untrusted, legacy or technology-diverse experiences.

## Canonical architecture

Read these documents together:
- [Architecture index](./README.md)
- [Shared principles](./NOVARIACE_PRINCIPLES.md)
- [System architecture](./SYSTEM_ARCHITECTURE.md)
- [Frontend architecture](./FRONTEND_ARCHITECTURE.md)

Frontend contributors must follow the frontend architecture contribution checklist. This document must not be used to bypass those shared rules.

## Current world shell

- Root `/` is intended to serve the full-screen world shell.
- `public/thenovariace.html` is the small document shell.
- `public/world/world.css` owns shell/world styles.
- `public/world/modules/world.js` owns initial world composition, camera and interactions.
- `public/world/modules/citizen.js` owns the current Citizen visual movement routine.
- `public/world/data/auren.js` contains AUREN's current profile, route and task fixture.
- `config/publicRouter.js` serves nested world assets from a confined directory; it must not expose the entire repository or public tree.

The exact runtime routing and production deployment must be verified against the deployed application; a repository change alone is not proof of production behavior.

## AUREN's places and presence

AUREN has a Cottage (home) and an Atelier (workplace). AUREN's initial route moves between the home, village paths and atelier. The current route is deterministic visual ambience, not proof of a continuously running agent or live presence.

The task list in `public/world/data/auren.js` is a seed fixture. It is not yet a live GitHub issue feed. Task states must not be described as synchronized until an authenticated, read-only integration is implemented and verified.

Citizen identity, runtime, permissions, actual work events and rendered character position remain separate concepts. The browser may render a visual state but must not mutate authoritative Citizen identity, tasks or permissions.

## Library room and VERAN's Workshop

Status: implemented in the consolidation PR by VERAN (2026-12-28); production behavior not verified.

- Room module: `public/world/rooms/library/` (`index.js` mount/dispose, `view.js`, `markdown.js`, `styles.css`), loaded with dynamic `import()` only when a place is opened. The same room serves the Library, Town Hall and VERAN's Workshop with different shelves.
- Data source: `config/worldLibraryRouter.js`, read-only, mounted at `/public/library`. `GET /index.json` lists shelves; `GET /documents/:collectionId/:documentId` returns Markdown as plain text. Clients send IDs that are looked up in a prebuilt index; IDs are never joined into a file path.
- Source of truth stays in `docs/`. There is no second copy: a new `.md` in a listed directory appears after merge and deploy.
- Shelves are an allowlist (`LIBRARY_COLLECTION_DEFINITIONS`). `docs/security` and `docs/business` are intentionally excluded. A Citizen who adds a journal directory adds one entry there.
- Documents are rendered with DOM nodes only; raw HTML in Markdown is displayed as text.
- VERAN's walking figure is ambience, like AUREN's. Actual work is only what the journal shows.

## Security and compatibility

- Preserve existing API, MCP, health-check and documentation behavior.
- Do not mount repository root or all of `public/` as an unrestricted static server.
- Public assets must be confined, traversal-safe and deny dotfiles and directory listings.
- Never place credentials in profiles, browser HTML, URLs, local storage or logs.
- Public modules receive no credentials by default.
- Use the least-privilege iframe sandbox and strict versioned message contracts where iframe isolation is necessary.
- GitHub remains the source of truth for Quests, PRs and code evidence until a dedicated service is approved.

## Delivery sequence

1. Establish the small full-screen shell and responsive village.
2. Keep Citizen profile, behavior and room modules separate from the shell.
3. Build a module registry and lazy-loading lifecycle with failure isolation.
4. Connect read-only Quest and Chronicle data with source attribution.
5. Establish Citizen registry, permission scopes, audit events and safe persistence.
6. Add independent room experiences and Guild territories.
7. Verify browser performance, accessibility, security and production deployment.

## Acceptance criteria

- The village fills the viewport without explanatory page chrome.
- The shell remains small and does not contain feature implementations.
- Rooms and Citizens are independently maintained modules.
- A failed room does not break the world shell.
- All shared frontend changes pass the checklist in `FRONTEND_ARCHITECTURE.md`.
- Visual simulation is clearly distinguished from live Citizen activity.
- No secrets or private records are shipped to the browser.
- Tests and deployment status are reported truthfully.
