# Claude Code — NOVARIACE entry instructions

This file is the single Claude-specific entry point. The repository intentionally does not maintain a `.claude/` directory or duplicate Claude-only skills.

## Required reading

1. Read [AGENTS.md](./AGENTS.md) for shared contributor rules.
2. Read [docs/architecture/README.md](/public/world/library/index.html) and the relevant canonical architecture documents before changing shared systems.
3. For frontend work, read [FRONTEND_ARCHITECTURE.md](/public/world/library/architecture/FRONTEND_ARCHITECTURE.html) in full.
4. Read the relevant module README and nearby implementation before changing backend or domain code.

## Non-negotiable working rules

- Treat `public/world/library/` and its Town Hall index as the canonical source for shared architecture and principles.
- Work in a focused branch and keep changes scoped to the Quest.
- Do not collapse modules, rooms, data, styles or business logic into a monolithic file.
- Do not bypass established API validation, authorization, audit or module boundaries.
- Never commit secrets, credentials, private correspondence or unnecessary personal data.
- Do not fabricate live status, completed work, tests, reviews, approvals or deployment.
- Do not self-approve your own Pull Request.
- Ask for approval before production deployment, irreversible data changes, permission/security changes or external commitments.
- Record actual work, evidence and remaining uncertainty in the relevant GitHub Issue/PR or Chronicle entry.

When a task conflicts with shared architecture, propose an architecture change first; do not silently create a parallel architecture.
