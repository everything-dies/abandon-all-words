# Add-on Component

A pricing component that supplements or adjusts the base pricing setup.

Aliases: add-on component, partial component, add-on fee, partial component

## Meaning

Add-on components represent extra pricing behavior beyond the base Delivery Fee and Minimum Order
Value. They include Service Fee, Fleet Delay Fee, Basket Value discounts, Priority Fee, Saver Fee,
Bad Weather Surcharge, Cash on Delivery fee, and Long Distance Fee.

An add-on component may apply only when its own conditions are met.

## Related concepts

- [Base Component](base-component.md): the core pricing components that add-ons build around.
- [Assignment Hierarchy](assignment-hierarchy.md): determines which assignment supplies an add-on
  when several options exist.
- [Component Override](../assignments/component-override.md): can replace a specific add-on
  component.

## Spec-writing notes

- Be explicit about whether the add-on should increase, decrease, replace, or not affect the final
  price.
- If the add-on depends on a condition such as weather, payment method, basket value, or distance,
  include that condition in the spec.
