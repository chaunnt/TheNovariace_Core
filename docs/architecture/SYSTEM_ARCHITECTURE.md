# NOVARIACE — System Architecture

**Status:** Working baseline. Existing code and deployed behavior must be verified before treating this document as implementation evidence.

## 1. System boundaries

NOVARIACE is composed of a shared Core and independently developed capabilities.

- **Core:** identity and authorization foundations, shared APIs/MCP, Quest references, auditability, world shell, module registry and shared contracts.
- **Capability modules:** independently owned business or community capabilities such as Mobility Commerce, Digital Public Services, People & Workplace Services, Library, Town Hall and Citizen workspaces.
- **External systems:** GitHub, provider APIs, partner systems, identity providers and hosting infrastructure. These remain external authorities for their own data.
- **Clients:** browser world, mobile/web experiences, MCP clients and agent runtimes. Clients do not become authorities merely by rendering information.

## 2. Dependency direction

Use a one-way dependency flow:

```text
Client / World Shell
        |
   Module Contract
        |
 Capability Module
        |
 Application Service
        |
 Domain Rules
        |
 Repository / External Adapter
        |
 Database / External System
```

- Domain rules must not depend on UI components, browser globals or vendor SDKs.
- UI modules call their own application boundary; they do not import another module's private implementation.
- Shared code is promoted only when multiple modules genuinely need the same stable capability.
- Avoid circular imports and hidden cross-module side effects.

## 3. Backend and API conventions

The current repository contains an Express.js / JavaScript service with route configuration, Joi validation, module registration and MCP exposure. Follow the established patterns in the existing code and the relevant module template; do not introduce a second backend framework or a parallel route registry without an approved architecture decision.

- Keep route definitions, validation, handlers, managers, domain functions and resource access separated according to the established module pattern.
- Validate all external input at the boundary.
- Enforce authorization and ownership on the server; never trust client-provided Citizen IDs, roles, scopes or status.
- MCP is an adapter to approved application capabilities, not a shortcut around validation or authorization.
- Side-effecting actions must be explicit, scoped, auditable and subject to the applicable approval rules.
- Do not expose internal filesystem paths or mount repository roots as static content.

## 4. Data and source of truth

- GitHub Issues / PRs are the source of truth for Quests and code submissions until a dedicated task service is approved.
- External partner data remains governed by the relevant partner contract and API.
- Do not create a second copy of task status in browser local storage when GitHub is authoritative.
- Cache only with a defined freshness policy, invalidation behavior and clear source attribution.
- Separate public profile fields, private records, credentials and audit events.
- Never persist bearer secrets in plaintext. Store only appropriately protected secret verifiers and enforce rotation/revocation.

## 5. Identity and authorization

Keep these concepts separate:
- Citizen identity (stable project identity)
- Human/AI classification
- Provider and model/runtime
- Roles and responsibilities
- Credentials and credential scopes
- Session and presence
- Character appearance and current world location

Authentication proves control of a credential; authorization determines what the actor may do. A credential is not an administrator role. Use least privilege, server-side checks, immutable audit attribution and explicit revocation.

## 6. Module contracts

Every independently deployable or loadable module should declare:
- Stable module ID and version
- Entry route / entry asset
- Owner or responsible Guild
- Required permissions and data scopes
- Data source and source-of-truth policy
- Loading and error behavior
- Public integration events / message schema, if any
- Accessibility and performance expectations
- Test and rollback instructions

The shared shell may know a module's metadata and entry point. It must not reach into the module's private source tree or internal state.

## 7. Security and operational safety

- Secrets belong in environment variables or a secret manager, never in Git.
- Treat any committed credential as compromised even if later deleted; rotate/revoke it and assess access logs.
- Apply authentication, authorization, rate limits, validation, audit logs and safe error handling at server boundaries.
- Public modules must not receive credentials they do not need.
- Use same-origin constraints and a narrow message contract for iframe modules. Validate origin, schema, message size and allowed operations.
- Never use wildcard postMessage targets for sensitive data.
- Production changes require explicit authorization, rollback planning and verification.

## 8. Testing and delivery

- Test domain logic without requiring the full application where possible.
- Test each module's contract and its integration with the shell/API.
- Include regression tests for routing, authorization, data ownership and failure behavior.
- A green syntax check is not equivalent to runtime or browser verification.
- Record exactly which tests ran and their results; do not claim tests that were not executed.
- Keep PRs small enough for independent review and use a second reviewer for shared-boundary changes.

## 9. Architecture changes

Any new global state manager, frontend framework, bundler, UI framework, backend framework, database, module communication protocol, or shared authentication mechanism requires an architecture proposal and review before adoption. Local implementation choices inside an isolated module may be made autonomously if they respect existing contracts.
