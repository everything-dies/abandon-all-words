# Calculate final pricing configuration in DPS Validator

## Starting point

- Vendor "10040" has an Automatic Scheme Assignment.
- A Payment Method Fee override applies to Cash on Delivery.
- The DPS Validator can calculate prices.

## Validator input

- Open Validate.
- Choose Validator.

| Input field        | Value               |
| ------------------ | ------------------- |
| Customer longitude | "46.6753"           |
| Customer latitude  | "24.7136"           |
| Subscriber state   | Unsubscribed        |
| Vendor             | "10040"             |
| Basket Value       | "50.00"             |
| Delivery Type      | "Platform Delivery" |
| Payment Method     | "Cash on Delivery"  |

## Expected output

- Calculate the final configuration.

| Output area | Expected result                                |
| ----------- | ---------------------------------------------- |
| Fees        | Delivery Fee is shown                          |
| Fees        | Service Fee is shown                           |
| Fees        | Minimum Order Value is shown                   |
| Fees        | Payment Method Fee is shown                    |
| Trace       | The assignment that produced each fee is shown |
| Details     | Validator JSON details can be opened           |
