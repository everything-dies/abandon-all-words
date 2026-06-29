# Switchback Experiment

An experiment that alternates between control and variation across zone-time units.

Aliases: Switchback, Switchback Test, Switchback Experiment

## Meaning

Switchback testing is used when pricing effects should be tested across time and geography rather
than only by individual customer assignment. The manual describes it as useful for testing surge
pricing effects.

Switchback tests are configured similarly to standard or incentive experiments, but they require
full population coverage for each variant and do not use parent vertical selection.

## Relationships

- Related to [Experiment](experiment.md): Switchback is one experiment type.
- Related to [Zone](../core/zone.md): customers are targeted by the zone they are in.
- Related to [Time Recurrence](../pricing-logic/time-recurrence.md): time periods matter for
  switchback behavior.

## Spec-writing notes

- Include the zones and time windows.
- Say which variant should be active in each zone-time unit.
