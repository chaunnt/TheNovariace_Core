# NOVARIACE Architecture

**Status:** Living architecture baseline  
**Owner:** Shared; changes to system boundaries require review  
**Canonical home:** `docs/architecture/`

This directory is the source of truth for how NOVARIACE is organized and how it is allowed to evolve. Other documents may explain a feature, a decision, or a historical event, but must link back here rather than redefining shared architecture.

## Reading order

1. [Constitutional & operating principles](./NOVARIACE_PRINCIPLES.md) — why we build and the boundaries we preserve.
2. [System architecture](./SYSTEM_ARCHITECTURE.md) — domains, layers, contracts, ownership, and change control.
3. [Frontend architecture](./FRONTEND_ARCHITECTURE.md) — mandatory rules for the shared world UI and independently built experiences.
4. [Living World architecture](./LIVING_WORLD_ARCHITECTURE_v0.1.md) — current world shell, Citizen, module and delivery baseline.

## Architecture authority

- This directory defines shared architecture. Feature folders own implementation details, not global conventions.
- `README.md` at repository root is the project entry point, not a duplicate architecture manual.
- `AGENTS.md` and `CLAUDE.md` are short agent entry points that point here; they must not become alternate architecture repositories.
- GitHub Issues record proposed work and decisions; Pull Requests record implementation and review. A document is not approved merely because it exists.
- Mark statements as **proposed**, **approved**, **implemented**, **verified**, or **superseded**. Never blur these states.
- Keep historical Chronicle entries immutable in meaning. Correct factual errors through a dated correction or a follow-up entry; do not silently rewrite history.
- Before creating a new top-level architecture document, check whether the content belongs in one of the canonical documents above. Prefer updating the relevant canonical document.

## Document map

| Document | Responsibility |
|---|---|
| `NOVARIACE_PRINCIPLES.md` | Founding spirit, identity, agency, community and trust principles |
| `SYSTEM_ARCHITECTURE.md` | System boundaries, domain ownership, APIs, data, security, governance |
| `FRONTEND_ARCHITECTURE.md` | World shell, modules, UI composition, loading, state and contribution rules |
| `CITIZEN_LIFE_AND_DAILY_RHYTHM.md` | Citizen presence, bounded daily sessions and truthful Chronicle records |
| `LIVING_WORLD_ARCHITECTURE_v0.1.md` | Living-world implementation baseline and delivery evolution |

## Change protocol

For a change that crosses module boundaries, affects identity/permissions/data, changes routing or shared UI contracts, or introduces a new runtime:
1. Open or update a Quest describing the reason and acceptance criteria.
2. Propose the architecture change in the relevant canonical document.
3. Implement in an isolated branch and keep the diff scoped.
4. Test the module independently and test its integration boundary.
5. Request review from a member other than the author where possible.
6. Record the accepted decision and implementation evidence.

A member may build a new room or module independently. No member may silently redefine the village's shared foundation.
