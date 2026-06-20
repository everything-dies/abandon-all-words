# Permission

The level of access a user has in DPS.

Aliases: Permission, read access, write access, DPS access

## Meaning

Permissions determine whether a user can view DPS information or create and change configurations.
The manual distinguishes read and write permissions, with write including read behavior.

Invalid combinations of namespace and permission can prevent users from accessing DPS correctly.

## Relationships

- Related to [Namespace](namespace.md): defines the scope of access.
- Related to [Global Entity](global-entity.md): the entity a user can select after access is
  granted.
- Related to [Dynamic Pricing Service](dynamic-pricing-service.md): the system where permissions
  apply.

## Spec-writing notes

- If a scenario is about creating, editing, saving, or deleting, the user needs write access.
- If a scenario is only about viewing or validating, read access may be enough.
