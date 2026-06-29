# Vendor Group Filter

A condition used to choose which vendors an assignment targets.

Aliases: Vendor Group Filter, vendor filter, target vendors, vendor targeting

## Meaning

Vendor Group Filters select vendors for assignments, campaigns, overrides, and experiments. They can
include or exclude vendors by ID, chain, name, tags, marketing tags, vertical type, zone, delivery
type, customer type, activation date, key account status, and similar business attributes.

These filters are central to deciding which vendors receive a pricing setup.

## Relationships

- Related to [Vendor](../core/vendor.md): the business being selected.
- Related to [Assignment](../core/assignment.md): the configuration that applies to selected
  vendors.
- Used by [Campaign](../assignments/campaign.md): campaigns commonly use vendor filters.
- Used by [Component Override](../assignments/component-override.md): component overrides commonly
  use vendor filters.
- Used by [Experiment](../assignments/experiment.md): experiments commonly use vendor filters.

## Spec-writing notes

- Specify whether a filter includes or excludes vendors.
- Prefer business-readable criteria, such as "restaurants in zone A" or "vendors in chain 123", over
  vague phrases like "target vendors".
