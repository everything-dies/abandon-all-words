# Namespace

An access scope that determines which brands, countries, regions, or entities a user can access in
DPS.

Aliases: Namespace, access namespace, regional namespace, brand namespace

## Meaning

A namespace represents the part of DPS a user can see or work with. Namespaces can be
country-and-brand specific, regional, brand-wide, global, or all-encompassing depending on the
access request.

The manual describes namespaces as important for deciding which Global Entity IDs are available to a
user.

## Relationships

- Related to [Global Entity](global-entity.md): the entity selected inside DPS after access is
  granted.
- Related to [Permission](permission.md): determines whether the user can read or change
  configurations.
- Related to [Dynamic Pricing Service](dynamic-pricing-service.md): the application protected by
  namespace access.

## Spec-writing notes

- If a scenario depends on access, say which brand, country, region, or global access the user has.
- Do not use namespace language for pricing behavior unless the scenario is about access or entity
  selection.
