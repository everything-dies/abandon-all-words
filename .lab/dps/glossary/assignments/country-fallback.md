# Country Fallback

The lowest-priority pricing setup used when no higher assignment supplies a needed component.

Aliases: Country Fallback, fallback, fallback scheme

## Meaning

Country Fallback is the last resort in the DPS assignment hierarchy. If no higher-priority
assignment supplies a component, DPS can use the fallback value. If even fallback does not supply
the component, it remains empty.

Fallbacks help prevent missing prices in worst-case scenarios.

## Relationships

- Related to [Assignment Hierarchy](../core/assignment-hierarchy.md): Country Fallback is the lowest
  ranked assignment.
- Related to [Final Configuration](../validation/final-configuration.md): may include fallback
  components when no higher layer provides them.
- Related to [Automatic Scheme Assignment](automatic-scheme-assignment.md): normally sits above
  Country Fallback.

## Spec-writing notes

- Use fallback scenarios to describe missing or incomplete higher-priority pricing setups.
- State whether fallback should be used or whether the component should remain empty.
