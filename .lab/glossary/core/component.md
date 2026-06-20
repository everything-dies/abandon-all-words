# Component

A pricing building block used to configure schemes, assignments, and overrides.

Aliases: pricing component, price component, fee component, component

## Meaning

Components are the parts DPS combines to produce the final pricing outcome. Some components define
core order conditions, such as Delivery Fee and Minimum Order Value. Others add extra fees,
discounts, or surcharges under specific conditions.

Different assignments can provide different components. If a higher-priority assignment does not
define a component, DPS may use the component from a lower-priority assignment.

## Related concepts

- [Base Component](base-component.md): Delivery Fee and Minimum Order Value.
- [Add-on Component](add-on-component.md): extra pricing elements such as Service Fee or Bad Weather
  Surcharge.
- [Assignment Hierarchy](assignment-hierarchy.md): decides which assignment provides each component.
- [Component Override](../assignments/component-override.md): replaces a component for a vendor
  group or country-level case.

## Spec-writing notes

- Mention the exact component when possible.
- If a spec expects a component to be absent, say whether it should be empty, hidden, or shown as
  zero.
