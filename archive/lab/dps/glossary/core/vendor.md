# Vendor

The restaurant, store, or business whose pricing setup is being configured or validated.

Aliases: vendor, vendor ID, vendor IDs, restaurant, store, partner, merchant

## Meaning

In DPS, pricing configurations are usually attached to vendors or vendor groups. A vendor can be
targeted by filters such as vendor ID, chain, name, tag, vertical, delivery type, activation date,
zone, or key account status.

The same vendor can be affected by different assignments depending on customer location, time,
experiment participation, subscription status, or active campaigns.

## Relationships

- Related to [Vendor Group Filter](../pricing-logic/vendor-group-filter.md): the way DPS selects
  which vendors an assignment targets.
- Related to [Assignment](assignment.md): connects pricing behavior to vendors.
- Related to [Validate](../validation/validate.md): can inspect a vendor's pricing configuration.
- Related to [DPS Validator](../validation/dps-validator.md): can simulate what a customer would see
  for a vendor.

## Spec-writing notes

- If a scenario depends on a specific vendor, include the vendor name, ID, chain, vertical, or
  filter condition.
- If a scenario depends on where the customer is located, mention the customer location as well as
  the vendor.
