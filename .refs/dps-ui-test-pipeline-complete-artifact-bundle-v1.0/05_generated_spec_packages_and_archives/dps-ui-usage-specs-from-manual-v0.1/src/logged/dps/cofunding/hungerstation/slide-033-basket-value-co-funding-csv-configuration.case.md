# Slide 033 - Basket-Value Co-funding CSV Configuration (HungerStation) (2/4)

Source: `DPS User Manual`, slide 33.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: Basket-Value Co-funding CSV Configuration (HungerStation) (2/4).

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.

## Case

Use Basket-Value Co-funding CSV Configuration (HungerStation) (2/4).

Basket-Value Co-funding: Configuration - .csv (HungerStation) (2/4) vendor_id chain_id start_date end_date basket_value_min _threshold basket_value_max _threshold funding_amount campaign_id incentive_exp_i d funding_amount _subscription subscription_id 2025-10-17 2025-11-30 2025-10-18 2025-12-01 2025-10-19 2025-12-02 . One or the other field must be specified. . If a vendor is mapped to multiple campaign, the Priority rule between Campaigns apply ID from campaign/ exp./sub. . Format: YYYY-MM-DD . Date are inclusive . Day starts at 00:00:00 and ends at 23:59:59 ID from campaign/ exp./sub. Must be specified Must be specified . Must be specified . Value is inclusive Numeric value with 2 possible decimal . Last row to be left empty . Value is inclusive Numeric value with 2 possible decimal.
Optional OR mandatory if no funding_amou nt_subscription If campaign.
Optional: if empty applied to all Numeric integer If incentive experiment.
Optional OR mandatory if no funding_amou nt If subscription.
Optional: if empty applied.
to all Funding_amo unt will apply Funding_a mount_sub scription will apply ⚠It is not possible to have the same Campaign or Subscription applied to overlapping date ranges with the same vendor id or same chain.

## Compiler hints

- Suggested macro: `cofunding.hungerstation.basket.value.co.funding.csv.configuration`.
- Source slide: `33`.
- Source folder: `logged/dps/cofunding/hungerstation`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- Basket-Value Co-funding: Configuration - .csv (HungerStation) (2/4) vendor_id chain_id start_date end_date basket_value_min _threshold basket_value_max _threshold funding_amount campaign_id incentive_exp_i d funding_amount _subscription subscription_id 2025-10-17 2025-11-30 2025-10-18 2025-12-01 2025-10-19 2025-12-02 . One or the other field must be specified. . If a vendor is mapped to multiple campaign, the Priority rule between Campaigns apply ID from campaign/ exp./sub. . Format: YYYY-MM-DD . Date are inclusive . Day starts at 00:00:00 and ends at 23:59:59 ID from campaign/ exp./sub. Must be specified Must be specified . Must be specified . Value is inclusive Numeric value with 2 possible decimal . Last row to be left empty . Value is inclusive Numeric value with 2 possible decimal
- Optional OR mandatory if no funding_amou nt_subscription If campaign.
- Optional:  if empty applied to all Numeric integer If incentive experiment
- Optional OR mandatory if no funding_amou nt If subscription.
- Optional:  if empty applied
- to all Funding_amo unt will apply Funding_a mount_sub scription will apply ⚠It is not possible to have the same Campaign or Subscription applied to overlapping date ranges with the same vendor id or same chain.
