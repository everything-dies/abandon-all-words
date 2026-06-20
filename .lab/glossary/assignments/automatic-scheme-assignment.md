# Automatic Scheme Assignment

The default assignment that associates vendors with one or more pricing schemes.

Aliases: ASA, Automatic Assignment, Automatic Scheme Assignment

## Meaning

Automatic Scheme Assignment connects pricing components to vendors. It can be configured with
conditions such as vendor type, location, time, or customer profile.

In the overall hierarchy, ASA sits low. Most other assignment methods take priority over it, except
Country Fallback which is lower.

## Related concepts

- [Assignment](../core/assignment.md): ASA is one assignment type.
- [Component](../core/component.md): ASA provides components for vendors.
- [Component Override](component-override.md): can replace specific ASA components.
- [Country Fallback](country-fallback.md): used if no better assignment applies.

## Spec-writing notes

- Use ASA when describing the default pricing setup for a vendor.
- If another assignment should override ASA, name the higher-priority assignment and the component
  it changes.
