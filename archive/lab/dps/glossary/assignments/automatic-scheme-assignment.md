# Automatic Scheme Assignment

The default assignment that associates vendors with one or more pricing schemes.

Aliases: ASA, Automatic Assignment, Automatic Scheme Assignment

## Meaning

Automatic Scheme Assignment connects pricing components to vendors. It can be configured with
conditions such as vendor type, location, time, or customer profile.

In the overall hierarchy, ASA sits low. Most other assignment methods take priority over it, except
Country Fallback which is lower.

## Relationships

- Kind of [Assignment](../core/assignment.md): ASA is one assignment type.
- Provides [Component](../core/component.md): ASA supplies components for vendors.
- Overridden by [Component Override](component-override.md): an override can replace specific ASA
  components.
- Has priority over [Country Fallback](country-fallback.md): country fallback is used only when no
  better assignment applies.

## Spec-writing notes

- Use ASA when describing the default pricing setup for a vendor.
- If another assignment should override ASA, name the higher-priority assignment and the component
  it changes.
