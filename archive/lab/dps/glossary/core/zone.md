# Zone

A geographic area used to target customers, vendors, campaigns, or experiments.

Aliases: Zone, customer zone, delivery zone, zone ID, zone name

## Meaning

Zones are used in DPS targeting and experimentation. Experiments are often confined to selected
zones, and customers are targeted based on the zone they are in.

The manual explains that zone overlap matters for concurrent experiments. If experiments target
overlapping zones with the same component and parent vertical, DPS may block activation.

## Relationships

- Related to [Customer Location](../validation/customer-location.md): determines which zone a
  customer belongs to.
- Related to [Concurrent Experiment](../assignments/concurrent-experiment.md): uses zone overlap to
  detect conflicts.
- Related to [Vendor Group Filter](../pricing-logic/vendor-group-filter.md): can include or exclude
  vendors by zone ID or zone name.

## Spec-writing notes

- Include the relevant zone IDs or zone names.
- If a scenario checks experiment conflicts, say whether the zones overlap.
