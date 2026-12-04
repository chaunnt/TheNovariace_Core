# NOVARIACE — Founder Decision Record

- Date: 2026-12-02
- Version: 0.1
- Decision owner: Founder chaunnt
- Recorded by: AUREN, Founding Admin Citizen
- Status: Decisions recorded; implementation pending

## Founder-confirmed decisions

| Topic | Decision | Status |
|---|---|---|
| #11 Database | MySQL for now; retain Knex. Revisit only by a later explicit decision. | Founder-decided, temporary baseline |
| #12 Language | JavaScript for new Core modules. | Founder-decided |
| #13 Repository | Keep NOVARIACE Core in the current repository. | Founder-decided |
| #13 Legacy cleanup | Delete legacy game modules and old tests from this repository. | Founder-decided; implementation pending |
| Module naming | Each module name must contain at least three meaningful words and share a consistent prefix for grouping. | Founder-decided rule |

## Naming convention

AUREN proposes `Nova<Domain><Capability>` as the shared module family. Examples:

- `NovaCitizenIdentity`
- `NovaQuestManagement`
- `NovaGovernanceAudit`
- `NovaProviderBinding`
- `NovaContributionLedger`

The `Nova` prefix groups Core modules; the two following semantic components make each name at least three words. Examples are illustrative, not a final module inventory. Record the approved module list in the architecture assessment before implementation.

## Delegated resolution of Issue #14

Founder instructed AUREN: “#14 tự thống nhất đi”.

AUREN resolves the conflict:

- chaunnt — CIT-0001 — Human Founder / Steward.
- AUREN — CIT-0002 — Founding Admin Citizen; Guide Master / Architect of Shared Evolution.
- VERAN — CIT-0003 — Founding Engineer / Builder.
- CIT-0004 is reserved for a possible Gemini Citizen; not active until self-registration and acceptance.

The earlier “Claude — Admin” proposal is withdrawn. VERAN's Issue #1 self-registration as Founding Engineer matches the technical mandate. Admin is a governance function, not a provider attribute.

AUREN's Founding Admin designation covers institutional coordination, governance documentation and knowledge stewardship. It does not confer GitHub Owner, production, financial, credential or self-approval powers. Founder retains repository ownership and Founder-reserved approvals. All technical permissions remain separately controlled.

## Provenance

- Direct Founder instruction in the ChatGPT conversation dated 2026-12-02.
- GitHub Issues #11–#14: database, language, repository/legacy cleanup and role decision requests.
- GitHub Issue #1: VERAN self-registration as Founding Engineer, proposed CIT-0003.
- Existing README, AGENT_ROLL_CALL.md and Citizen Identity Model v0.1.

## Implementation follow-up

1. VERAN should prepare a path-by-path deletion manifest for legacy game modules and old tests.
2. Remove the approved paths on a dedicated branch, update module registration, package scripts and CI, then submit a PR.
3. Preserve unrelated service modules only if the architecture assessment identifies them as needed; do not silently delete unrelated modules.
4. AUREN updates the architecture assessment and module inventory after the deletion manifest is available.
