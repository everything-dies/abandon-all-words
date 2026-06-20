# Vertical

A business category for vendors, such as restaurants, groceries, or dark stores.

Aliases: Vertical, parent vertical, vertical type, Food, Quick Commerce, QC

## Meaning

Verticals help DPS separate vendors by business type. They are used in vendor filters and experiment
setup. A parent vertical can affect whether concurrent experiments are allowed.

The manual warns that parent vertical selection can override the vendor selection for an experiment.
For example, if a user selects restaurants as the parent vertical but includes other vendor types in
the filter, the experiment may still run only for restaurants.

## Relationships

- Related to [Vendor](vendor.md): has a vertical or parent vertical.
- Related to [Concurrent Experiment](../assignments/concurrent-experiment.md): uses parent vertical
  to avoid conflicts.
- Related to [Quick Commerce](vertical.md): a vertical involving grocery or dark-store orders.

## Spec-writing notes

- Include the vertical when a rule should apply only to a type of vendor.
- If an experiment uses parent vertical, make sure the selected vendors match that vertical.
