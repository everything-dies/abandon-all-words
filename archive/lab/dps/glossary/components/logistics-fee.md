# Logistics Fee

A standalone fee used when market regulations require logistics costs to be separated from other
fees.

Aliases: Logistics Fee, logistics cost fee, logistics charge

## Meaning

Logistics Fee is an add-on component. The manual says it exists for specific market regulations that
require logistics costs to be shown separately from other operational fees such as Service Fee.

The manual advises against using this fee unless it is needed for market or tax compliance.

## Relationships

- Related to [Service Fee](service-fee.md): logistics costs are often integrated into Service Fee
  unless separation is required.
- Related to [Component Override](../assignments/component-override.md): Logistics Fee can have
  targeted overrides.
- Related to [Global Entity](../core/global-entity.md): regulations may differ by market or entity.

## Spec-writing notes

- Include why the fee should exist in the scenario, especially if it is regulation-driven.
- Say whether the fee is absolute or percentage based.
