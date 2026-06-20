# Slide 033 - Basket-value co-funding CSV field rules

Source slide: DPS User Manual, slide 33.
Runtime candidate: no - inherited vocabulary/context sample.

## Human-language context fragment sample

For this folder and its descendants, the compiler may use the following vocabulary and constraints unless a child fragment explicitly overrides them.

- CSV rows may identify vendors by vendor_id or chain_id.
- Start date and end date use YYYY-MM-DD and are inclusive.
- Basket value minimum and maximum thresholds are inclusive.
- Funding amount values are numeric with two possible decimals.
- Campaign, incentive experiment, and subscription IDs connect the row to the target assignment.
- The same campaign or subscription must not overlap date ranges for the same vendor or chain.

## Compiler interpretation notes

- This fragment is inherited by child case files during Vite plugin traversal.
- It exists to reduce repetition and keep case files focused on UI behavior.
