# Validate

The DPS area used to inspect vendor pricing setup or simulate customer pricing results.

Aliases: Validate, Validate tab, validation

## Meaning

Validate has two formats. Vendors mode displays a vendor's configuration details. Validator mode
displays pricing configuration details according to customer and order details.

This distinction matters because inspecting a vendor setup is not the same as simulating what a
specific customer sees.

## Relationships

- Related to [Vendor Validation](vendor-validation.md): shows vendor assignment, scheme, and
  component details.
- Related to [DPS Validator](dps-validator.md): simulates customer pricing results.
- Related to [Final Configuration](final-configuration.md): the resolved result shown after DPS
  applies hierarchy and conditions.

## Spec-writing notes

- Say whether the scenario validates a vendor setup or a customer order outcome.
- Include the filters or input details needed to reproduce the validation.
