# Small Order Fee

An extra fee that can allow a customer to place an order below the Minimum Order Value.

Aliases: SBF, Small Basket Fee, Small Order Fee, below-MOV fee

## Meaning

Small Order Fee is used when a basket is below the Minimum Order Value but the business still wants
to allow checkout. The fee compensates for the smaller basket.

The manual describes a hard MOV and a soft fee cap. The hard MOV is the lowest basket value allowed.
The soft cap limits how much extra fee can be added.

## Relationships

- Related to [Minimum Order Value](minimum-order-value.md): the threshold the basket is below.
- Related to [Basket Value](basket-value.md): the order amount used to decide whether the fee
  applies.
- Related to [Delivery Fee](delivery-fee.md): separate from the Small Order Fee unless a specific
  pricing setup combines them.

## Spec-writing notes

- State whether checkout should be blocked or allowed with a fee.
- Include the basket value, MOV, hard MOV, and expected fee if they matter.
