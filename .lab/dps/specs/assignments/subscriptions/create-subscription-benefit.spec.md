# Create a subscription benefit with conditional Delivery Fee

- Given there are no Subscription Rules named "Subscriber Free Delivery Lunch".
- And saving a Subscription Rule succeeds.
- And a Delivery Fee component named "Subscriber DF" exists.
- When I open Subscriptions.
- And I create a Subscription Rule.
- And I fill "Subscription Rule Name" with "Subscriber Free Delivery Lunch".
- And I optionally set Priority to "5".
- And I add a vendor filter for Vendor IDs including "10040".
- And I set the co-funding share to "100" percent platform funded.
- And I select the Delivery Fee component "Subscriber DF".
- And I add a condition.
- And I add the Time Recurrence parameter.
- And I select Repeat Daily.
- And I set Start Time to "11:00".
- And I set End Time to "14:00".
- And I save the subscription rule.
- Then a saved confirmation appears.
- And the Subscription Rule list contains "Subscriber Free Delivery Lunch".
- And subscribed customers ordering from vendor "10040" during lunch time receive the subscription
  Delivery Fee benefit.
- And unsubscribed customers ordering from vendor "10040" do not receive the subscription Delivery
  Fee benefit.
