# DPS Glossary Draft

This glossary describes the main product concepts of Dynamic Pricing Service in language that PMs,
POs, pricing teams, QA, support, and domain experts can maintain.

Each entry follows a lightweight shape:

```md
# Concept Name

Short definition.

Aliases: common name, acronym, nearby phrase

## Meaning

Human explanation of what the concept means in DPS.

## Related concepts

- Concept A: how it relates.
- Concept B: how it relates.

## Spec-writing notes

- Guidance for writing human specs that mention this concept.
```

Keep technical details out of these files. Endpoints, selectors, fixtures, permissions, database
fields, and Playwright details should live in separate assistive files maintained by developers or
agents.

## Folders

- [`core`](core): foundational DPS concepts.
- [`components`](components): pricing pieces that can appear in schemes and assignments.
- [`assignments`](assignments): ways pricing configurations are applied, prioritized, and combined.
- [`pricing-logic`](pricing-logic): discount, incentive, targeting, and calculation concepts.
- [`validation`](validation): concepts used when inspecting or simulating DPS results.
- [`reference`](reference): acronym and terminology reference.
