# Component Override

A rule that replaces a specific component for selected vendors or at country level.

Aliases: Component Override, override, component override rule

## Meaning

Component Override lets DPS change one component without rebuilding the whole pricing setup. It can
target specific vendors or a broader country-level case.

Overrides exist for several components, including Service Fee, Priority Fee, Saver Fee, Fleet Delay,
Minimum Order Value, Bad Weather Surcharge, Payment Method Fee, and Logistics Fee.

## Relationships

- Overrides [Automatic Scheme Assignment](automatic-scheme-assignment.md): overrides usually replace
  components that would otherwise come from ASA.
- Ordered by [Assignment Hierarchy](../core/assignment-hierarchy.md): Component Override has a
  defined priority position.
- Targets [Vendor Group Filter](../pricing-logic/vendor-group-filter.md): vendor filters choose
  which vendors the override affects.

## Spec-writing notes

- Name the component being overridden.
- Say which vendors or vendor group should be affected.
- If priority matters among overrides, describe which override should take precedence.
