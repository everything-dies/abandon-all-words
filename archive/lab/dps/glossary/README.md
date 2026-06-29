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

## Relationships

- Kind of [Concept A](path/to/concept-a.md): when this concept is a specialized form of another
  concept.
- Adjusts [Concept B](path/to/concept-b.md): when this concept changes the value or behavior of
  another concept.

## Spec-writing notes

- Guidance for writing human specs that mention this concept.
```

Keep technical details out of these files. Endpoints, selectors, fixtures, permissions, database
fields, and Playwright details should live in separate assistive files maintained by developers or
agents.

Relationship bullets should start with a small business-language label, followed by a Markdown link
and a short explanation:

```md
- Targets [Vendor](core/vendor.md): the rule applies only to selected vendors.
- Overrides [Automatic Scheme Assignment](assignments/automatic-scheme-assignment.md): the rule
  replaces the default component when both apply.
```

Use durable product semantics, not implementation structure. Prefer labels such as `Kind of`,
`Contains`, `Targets`, `Applies to`, `Requires`, `Provides`, `Provided by`, `Used by`,
`Applies when`, `Calculated from`, `Adjusts`, `Adjusted by`, `Overrides`, `Overridden by`,
`Excludes`, `Has priority over`, `Orders`, `Ordered by`, `Resolved by`, `Resolved into`,
`Filled by`, `Falls back to`, `Compared with`, `Funded by`, `Competes with`, `Can combine with`,
`Shown in`, and `Shows`. Use `Related to` only when the relationship is still broad or unclear.

## Folders

- [`core`](core): foundational DPS concepts.
- [`components`](components): pricing pieces that can appear in schemes and assignments.
- [`assignments`](assignments): ways pricing configurations are applied, prioritized, and combined.
- [`pricing-logic`](pricing-logic): discount, incentive, targeting, and calculation concepts.
- [`validation`](validation): concepts used when inspecting or simulating DPS results.
- [`reference`](reference): acronym and terminology reference.
