# Long Distance Fee

An extra fee applied when delivery distance exceeds configured thresholds.

Aliases: LDF, Long Distance Fee, long-distance surcharge

## Meaning

Long Distance Fee is an add-on component used in markets where delivery distance needs to be priced
separately from the regular Delivery Fee. It can help with regulatory, contractual, or
fleet-efficiency constraints.

It uses distance or travel-time tiers. Each tier can have a fixed fee value.

## Relationships

- Related to [Distance Based Delivery Fee](distance-based-delivery-fee.md): another distance-related
  fee, but not the same component.
- Related to [Campaign](../assignments/campaign.md): may exclude Long Distance Fee so an incentive
  is not changed by an add-on.
- Related to [Subscription](../assignments/subscription.md): can also use LDF exclusion.

## Spec-writing notes

- Include the delivery distance or travel time tier.
- If a campaign should remove LDF, explicitly say the Long Distance Fee should be excluded.
