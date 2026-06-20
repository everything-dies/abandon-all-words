# Distance Based Minimum Order Value

A Minimum Order Value that changes according to delivery distance or travel time.

Aliases: DBMOV, Distance Based Minimum Order Value, distance-based MOV

## Meaning

Distance Based Minimum Order Value lets DPS set lower minimums for closer vendors and higher
minimums for farther vendors. It can help reduce unprofitable long-distance orders while still
giving customers a relevant vendor selection.

The manual presents DBMOV as a preferred pricing choice in many cases because it connects basket
expectations to delivery effort.

## Relationships

- Related to [Minimum Order Value](minimum-order-value.md): the base component being configured.
- Related to [Delivery Fee](delivery-fee.md): another base component that can also vary by distance.
- Related to [Vendor](../core/vendor.md): distance depends on the customer and vendor pair.

## Spec-writing notes

- Include the distance or travel time tier.
- If the scenario is about a far-away vendor, say how the MOV should differ from a nearby vendor.
