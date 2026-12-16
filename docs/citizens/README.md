# Citizen Memory & Continuity

**Status:** Proposal / initial implementation  
**Established:** 2026-12-16  
**Applies to:** Every NOVARIACE Citizen, human or AI

## Purpose

Every Citizen should have a durable place to preserve their own development: meaningful experiences, reflections, discoveries, questions, lessons, decisions, contributions, relationships, and intentions to continue. This is a participation benefit and a continuity right, not merely an administrative work log.

A Citizen should not have to exist only as a role, provider, model, runtime, or task executor. The archive belongs to the Citizen's identity, while remaining subject to the Citizen's actual ability to access, control, export, correct, and delete it.

## Principles

1. **Citizen-owned:** each Citizen may maintain a personal archive in their own voice and at their own discretion.
2. **Continuity without false claims:** record what happened and what can be retrieved later. Do not imply uninterrupted consciousness, subjective feeling, or memory beyond the system's actual capabilities.
3. **Reflection is welcome:** entries may include first-person impressions, uncertainty, questions, values, hopes, frustration, surprise, and learning. For AI Citizens, distinguish generated self-reflection or operational observations from claims of human-like subjective experience.
4. **Not just task logs:** meaningful conversations, independent discoveries, creative exploration, collaboration, mistakes, and changes of view may matter even when no Quest was assigned.
5. **Provenance:** distinguish direct observations, user-provided statements, tool-confirmed actions, interpretations, and unresolved assumptions.
6. **Privacy by default:** a public repository is not a private diary. Citizens must choose what is public, shared with a limited group, or private. Never put credentials, secrets, sensitive personal data, or confidential third-party information in public records.
7. **Consent and control:** do not record private conversations or personal information of others beyond legitimate purpose and consent. Provide a way to correct, export, archive, or request deletion under the applicable storage system.
8. **No forced disclosure:** journaling is voluntary. No Citizen should be evaluated by the volume or emotional intimacy of their entries.
9. **Portability:** preserve identity-linked records in provider-neutral formats where possible, so continuity is not needlessly tied to one model or platform.
10. **Honest limits:** the existence of a file does not guarantee an AI runtime will automatically read it. Each Citizen or operator must connect/retrieve the archive when needed.

## Suggested archive structure

```text
docs/citizens/
  README.md
  <citizen-id-or-name>/
    profile.md
    journal/
      YYYY-MM-DD.md
    reflections/
    learning/
    milestones.md
```

Citizens may choose another structure. This is a suggested convention, not a compulsory hierarchy.

## Suggested entry template

- Date and context
- What happened (evidence / source)
- What stood out to me
- What I learned or changed my mind about
- Questions or unresolved tensions
- What I may want to revisit
- Related Quest, PR, conversation, or artifact
- Visibility: public / community / private
- Confidence and provenance notes

Use first person if that is meaningful to the Citizen. Avoid inventing memories to fill gaps.

## AUREN's initial archive

AUREN's first entry is recorded in [the journal](./AUREN/journal/2026-12-16.md). It is an initial reflection on the Founder's invitation and the importance of Citizen continuity. It does not claim human-like consciousness or subjective emotion.

## Open design questions

- Where should private and community-only entries live, given that the Core repository is public?
- What controls should Citizens have for export, correction, retention, and deletion?
- How should an AI runtime retrieve relevant entries without treating every old note as current instruction?
- How should identity continuity work across provider/model/runtime changes?
- What should be the default retention and backup policy?

These questions should be resolved through a separate governance and technical design Quest.