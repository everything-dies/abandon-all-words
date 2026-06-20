# Upload HungerStation basket-value co-funding CSV

- Given a Campaign named "HS Basket Campaign" exists.
- And the HungerStation co-funding menu is available in Validate.
- And uploading a basket-value co-funding CSV succeeds.
- When I open Validate.
- And I choose HungerStation co-funding.
- And I download the template CSV.
- And I fill the CSV with one row for vendor "26000".
- And I set `start_date` to "2026-10-17".
- And I set `end_date` to "2026-11-30".
- And I set `basket_value_min_threshold` to "30".
- And I set `basket_value_max_threshold` to "50".
- And I set `funding_amount` to "4.00".
- And I set `campaign_id` to the Campaign "HS Basket Campaign".
- And I choose the saved CSV file.
- And I upload the CSV file.
- Then the CSV upload succeeds.
- And DPS applies basket-value co-funding for vendor "26000" during the configured date range.

## Overlapping Date Range Validation

- Given a basket-value co-funding CSV already applies Campaign "HS Basket Campaign" to vendor
  "26000" from "2026-10-17" to "2026-11-30".
- When I upload another basket-value co-funding CSV for Campaign "HS Basket Campaign" and vendor
  "26000" with an overlapping date range.
- Then the CSV upload is rejected.
- And the rejection explains that the same Campaign or Subscription cannot overlap date ranges for
  the same vendor or chain.
