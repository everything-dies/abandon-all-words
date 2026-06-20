# Price Scheme

A pricing setup made from one or more pricing components.

Aliases: scheme, pricing scheme, price scheme

## Meaning

A price scheme describes the pricing pieces that can be used for a vendor or group of vendors. In
DPS, schemes are built from components such as Delivery Fee, Minimum Order Value, Service Fee, Fleet
Delay Fee, and other add-on components.

A scheme becomes meaningful when it is connected to vendors and conditions through an assignment.

## Relationships

- Contains [Component](component.md): a scheme is made from individual pricing pieces.
- Applies through [Automatic Scheme Assignment](../assignments/automatic-scheme-assignment.md): ASA
  is the default way a scheme is assigned to vendors.
- Adjusted by [Component Override](../assignments/component-override.md): an override can replace
  one component of an existing setup.
- Resolved into [Final Configuration](../validation/final-configuration.md): the final result after
  DPS applies all relevant rules.

## Spec-writing notes

- Avoid saying only "the scheme applies" if the expected result depends on a particular fee.
- Prefer naming the visible pricing outcome, such as "the customer sees a Delivery Fee of 2.50" or
  "the Minimum Order Value is 10.00".
