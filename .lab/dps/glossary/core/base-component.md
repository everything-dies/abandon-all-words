# Base Component

A core pricing component that forms the foundation of a DPS pricing setup.

Aliases: base component, core component, base pricing component

## Meaning

The manual identifies two base components: Delivery Fee and Minimum Order Value. These are central
to most DPS pricing behavior because they define the delivery cost and the basket amount needed to
place an order.

Other components can add to, discount, or adjust the customer experience around these base
components.

## Relationships

- Contains [Delivery Fee](../components/delivery-fee.md): the customer-facing fee for delivery.
- Contains [Minimum Order Value](../components/minimum-order-value.md): the minimum basket value
  needed to place an order.
- Adjusted by [Add-on Component](add-on-component.md): add-ons can supplement, discount, or
  surcharge the base setup.

## Spec-writing notes

- If a scenario is about the basic price a customer sees, it probably involves a base component.
- If a scenario is about a surcharge, discount, special option, or temporary change, it probably
  involves an add-on component or assignment.
