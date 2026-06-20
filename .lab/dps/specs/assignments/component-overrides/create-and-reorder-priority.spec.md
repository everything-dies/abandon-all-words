# Create a Delivery Fee override and move it above another override

- Given an Automatic Scheme Assignment named "ASA Weekly Lunch" exists.
- And a Delivery Fee component named "Override Flat DF" exists.
- And there are no Delivery Fee Overrides named "Zone A Override".
- And saving a Delivery Fee Override succeeds.
- When I open Automatic Assignments.
- And I choose Component Overrides.
- And I choose Delivery Fee.
- And I create a new override.
- And I fill "Override Rule Name" with "Zone A Override".
- And I add a vendor filter for Zone Names including "Zone A".
- And I select the Delivery Fee component "Override Flat DF".
- And I save the override.
- Then a saved confirmation appears.
- And the Delivery Fee Override list contains "Zone A Override".
- When I edit Delivery Fee Override priority.
- And I move "Zone A Override" above "Country Default Override".
- And I save the priority order.
- Then the Delivery Fee Override priority list shows "Zone A Override" before "Country Default
  Override".
