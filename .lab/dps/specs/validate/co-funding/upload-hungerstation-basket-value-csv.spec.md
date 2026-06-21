# Upload HungerStation basket-value co-funding CSV

## Starting point

- A Campaign named "HS Basket Campaign" exists.
- The HungerStation co-funding menu is available in Validate.
- Uploading a basket-value co-funding CSV is expected to succeed.

## CSV preparation

- Open Validate.
- Choose HungerStation co-funding.
- Download the template CSV.
- Fill the CSV with one row for vendor "26000".

| CSV column                   | Value                         |
| ---------------------------- | ----------------------------- |
| `start_date`                 | "2026-10-17"                  |
| `end_date`                   | "2026-11-30"                  |
| `basket_value_min_threshold` | "30"                          |
| `basket_value_max_threshold` | "50"                          |
| `funding_amount`             | "4.00"                        |
| `campaign_id`                | Campaign "HS Basket Campaign" |

## Upload result

- Choose the saved CSV file.
- Upload the CSV file.
- The CSV upload succeeds.
- DPS applies basket-value co-funding for vendor "26000" during the configured date range.

## Overlapping Date Range Validation

- A basket-value co-funding CSV already applies Campaign "HS Basket Campaign" to vendor "26000" from
  "2026-10-17" to "2026-11-30".
- Upload another basket-value co-funding CSV for Campaign "HS Basket Campaign" and vendor "26000"
  with an overlapping date range.
- The CSV upload is rejected.
- The rejection explains that the same Campaign or Subscription cannot overlap date ranges for the
  same vendor or chain.
