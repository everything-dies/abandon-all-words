# Customer Location

The customer's geographic position used to determine pricing eligibility.

Aliases: Customer Location, customer longitude, customer latitude, longitude and latitude, customer
coordinates, location

## Meaning

Customer Location can affect campaigns, experiments, delivery distance, zone targeting, and
validator results. The DPS Validator requires longitude and latitude to simulate a customer order.

The manual notes that map tools may show coordinates as latitude then longitude, while DPS input
separates longitude and latitude.

## Relationships

- Related to [Zone](../core/zone.md): customer location determines which zone the customer belongs
  to.
- Related to [Distance Based Delivery Fee](../components/distance-based-delivery-fee.md): depends on
  customer-to-vendor distance.
- Related to [DPS Validator](dps-validator.md): requires customer coordinates for simulation.

## Spec-writing notes

- Include both longitude and latitude when simulating a customer result.
- If the scenario is about zone targeting, name the zone and provide a location inside or outside
  that zone.
