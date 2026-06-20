# Global Entity

The country or operational entity selected in DPS for viewing and editing pricing configurations.

Aliases: Global Entity, GEID, Global Entity ID, entity

## Meaning

DPS configurations are associated with a selected Global Entity. Users choose the country and Global
Entity before creating or editing price schemes, campaigns, assignments, experiments, subscriptions,
or optimizations.

The selected entity matters because the same type of configuration can exist in different countries
or operational contexts.

## Relationships

- Related to [Namespace](namespace.md): controls which entities a user can access.
- Related to [Permission](permission.md): determines whether a user can read or change DPS
  configurations.
- Related to [Dynamic Pricing Service](dynamic-pricing-service.md): the dashboard where the entity
  is selected.

## Spec-writing notes

- If the expected behavior differs by country or entity, name the entity in the spec.
- Do not assume a rule applies globally unless the scenario explicitly says so.
