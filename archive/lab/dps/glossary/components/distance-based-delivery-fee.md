# Distance Based Delivery Fee

A Delivery Fee that changes according to the distance or travel time between the customer and the
vendor.

Aliases: DBDF, Distance Based Delivery Fee, distance-based DF, distance delivery fee

## Meaning

Distance Based Delivery Fee lets DPS offer different delivery prices for nearby and far-away
vendors. It is configured with distance or travel-time thresholds, where each threshold maps to a
fee.

The manual treats this as the default or recommended Delivery Fee mode in many situations because it
can encourage customers to order from closer vendors.

## Relationships

- Related to [Delivery Fee](delivery-fee.md): the base fee being configured.
- Related to [Long Distance Fee](long-distance-fee.md): a separate add-on used in some markets for
  long-distance delivery.
- Related to [Fleet Delay Fee](fleet-delay-fee.md): can also use distance or travel time as part of
  its pricing logic.

## Spec-writing notes

- Include the relevant customer-to-vendor distance or travel time.
- If a scenario crosses a threshold, name both the threshold and the expected fee.
