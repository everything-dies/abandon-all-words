# Holdout

A customer group kept on a reference pricing setup for comparison.

Aliases: Holdout, holdout customer, frozen holdout

## Meaning

Holdout customers are selected by randomization and kept sticky by customer ID so the same customer
remains in the same behavior over time.

The manual explains that holdout customers may receive prices from a mix of frozen ASA configuration
and currently running campaigns, subscriptions, or other eligible assignments depending on
assignment type.

## Relationships

- Related to [Automatic Scheme Assignment](../assignments/automatic-scheme-assignment.md): frozen
  ASA configuration can supply holdout pricing.
- Can combine with [Campaign](../assignments/campaign.md): campaigns may still apply to holdout
  customers depending on the assignment.
- Can combine with [Subscription](../assignments/subscription.md): subscriptions may still apply to
  holdout customers depending on the assignment.
- Related to [Customer ID](../core/customer.md): helps keep holdout behavior consistent.

## Spec-writing notes

- Say whether the customer is in holdout.
- If the expected price comes from a frozen setup, distinguish it from current live configuration.
