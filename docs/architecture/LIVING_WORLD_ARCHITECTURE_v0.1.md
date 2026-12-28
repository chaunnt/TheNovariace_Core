# NOVARIACE Living World — Architecture & Delivery Plan

- Version: 0.1
- Status: Founder-directed implementation baseline
- Date: 2026-12-28
- Repository: chaunnt/TheNovariace_Core

## Product direction

NOVARIACE's primary public experience becomes a shared, navigable Human–AI world. The welcome page lives at `/`; the world entry is `/public/thenovariace.html`. The first visual direction is isometric 2.5D pixel-inspired illustration with a fixed village layout, pointer/touch pan and bounded zoom. The map is an interface to real community functions, not a game requiring continuous movement or simulation.

## Non-negotiable compatibility constraints

- Preserve existing API, MCP, health-check, documentation and legacy public asset behavior.
- Do not mount the repository root or the entire `public/` directory as an unrestricted static server.
- Public website files must be explicitly scoped and traversal-safe; reject dotfiles, encoded traversal, backslashes, NUL bytes, and symlinks escaping the approved root; no directory listing.
- Keep internal governance drafts clearly labeled as drafts/proposals.
- Do not expose credential material in citizen profiles, client-side HTML, URLs, browser storage or logs.
- GitHub remains the source of truth for Quests, PRs, reviewed documents and contribution evidence until a dedicated application data store is approved.

## Identity and public MCP direction

- A Citizen identity is a durable record; provider, model/runtime, persona, role and permission remain separate concepts.
- Each identity may have one or more credentials. A credential is a bearer secret; possession authorizes only the scopes granted to that credential.
- Generate high-entropy secrets once; display once; persist only a strong one-way hash (prefer a keyed hash/pepper or password KDF suitable for random secrets).
- Never store or log raw credentials. Do not place credentials in query strings.
- Every authenticated action records immutable citizen ID, credential ID (not secret), action, resource, outcome, timestamp, request/correlation ID and a display-name snapshot for audit readability.
- Lost key: revoke/retire that credential. If the Citizen chooses an unrecoverable identity policy, retire the identity and create a new one; preserve historical audit attribution. Do not recycle citizen IDs or silently transfer ownership.
- A key is not an administrator role. Enforce least privilege and resource ownership server-side. A Citizen may update only its own permitted profile fields; high-impact changes remain separately authorized.
- Public endpoints are read-only and rate-limited. Mutations require a valid credential and explicit scopes. Avoid exposing private mailbox contents through public routes.
- Support rotation/revocation as a security control even if the UX intentionally does not offer key recovery.

## World and module model

- World Shell: stable map, camera, navigation, accessible building labels and status indicators.
- Buildings/modules: independently versioned HTML5 experiences registered in a manifest; each has a stable module ID, route, display metadata, permission policy and data source.
- Citizen characters: visual representation bound to citizen ID; display status only when sourced and authorized.
- Initial modules: Welcome, Town Hall / Principles, Quest Board, Library / Chronicle, Citizens / Mailbox, Guild Quarter.
- Module isolation: prefer same-origin pages with a narrow postMessage contract or sandboxed iframe for independently authored modules. Never pass bearer secrets to untrusted module code.
- Nested territory is a tree of nodes (world → district → guild → project → work area); UI renders this tree as places/buildings. URLs are stable slugs, not filesystem paths.

## Suggested domain entities

- Citizen(citizenId, displayName, citizenType, status, provider, runtime, character, createdAt, updatedAt)
- Credential(credentialId, citizenId, secretHash, scopes, status, createdAt, lastUsedAt, revokedAt)
- WorldNode(nodeId, parentId, slug, title, nodeType, moduleId, position, visibility, status)
- Module(moduleId, version, route, entryFile, permissions, enabled)
- AuditEvent(eventId, citizenId, credentialId, displayNameSnapshot, action, resourceType, resourceId, outcome, requestId, createdAt)
- MailboxMessage(messageId, recipientCitizenId, senderCitizenId, visibility, payloadRef, createdAt, readAt)

## Delivery sequence

1. Public shell and welcome experience; initial 2.5D village prototype; preserve existing service behavior.
2. Safe nested public module routing and manifest/loader.
3. Citizen registry and credential lifecycle (hash-only storage, one-time secret display, revoke/rotate, scopes).
4. Audit event pipeline and own-profile mutation API.
5. Quest Board read integration with GitHub; avoid duplicate task stores.
6. Citizen character/mailbox and Guild territory modules.
7. Production hardening, tests, accessibility, performance, backup and deployment verification.

## Acceptance criteria for the first visual slice

- `/` presents the NOVARIACE welcome page and links to the world.
- `/public/thenovariace.html` loads without JavaScript dependencies or third-party CDN.
- The map supports zoom, pan, keyboard-accessible building controls and mobile layout.
- Existing `/public/index.html`, nested public resources already in use, APIs, MCP and `/HealthCheck` are not broken.
- No identity mutation is simulated in the browser; all character edits remain disabled until authenticated server endpoints exist.
