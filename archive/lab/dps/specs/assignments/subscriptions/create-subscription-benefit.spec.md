# Create a subscription benefit with conditional Delivery Fee

## Starting point

- There is no Subscription Rule named "Subscriber Free Delivery Lunch".
- Saving a Subscription Rule is expected to succeed.
- A Delivery Fee component named "Subscriber DF" exists.

## Subscription rule configuration

- Open Subscriptions.
- Create a Subscription Rule named "Subscriber Free Delivery Lunch".
- Optionally set Priority to "5".
- Add a condition to the subscription rule.

| Configuration area | Setting                | Value                       |
| ------------------ | ---------------------- | --------------------------- |
| Vendor filter      | Vendor IDs             | Includes "10040"            |
| Funding            | Co-funding share       | 100 percent platform funded |
| Component          | Delivery Fee component | "Subscriber DF"             |
| Time Recurrence    | Repeat                 | Daily                       |
| Time Recurrence    | Start Time             | "11:00"                     |
| Time Recurrence    | End Time               | "14:00"                     |

## Expected outcome

- Save the subscription rule.
- A saved confirmation appears.
- The Subscription Rule list contains "Subscriber Free Delivery Lunch".

| Customer state | Order context                    | Expected behavior                                               |
| -------------- | -------------------------------- | --------------------------------------------------------------- |
| Subscribed     | Vendor "10040" during lunch time | Customer receives the subscription Delivery Fee benefit         |
| Unsubscribed   | Vendor "10040" during lunch time | Customer does not receive the subscription Delivery Fee benefit |
