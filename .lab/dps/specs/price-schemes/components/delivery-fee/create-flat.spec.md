# Create a flat Delivery Fee component

## Intent-Level Scenario

- Given there are no Delivery Fee components named "Sample Flat DF".
- And saving a Delivery Fee component succeeds.
- When I create a flat Delivery Fee component named "Sample Flat DF" with Delivery Fee "2.50".
- Then I see that the Delivery Fee component was saved.
- And the Delivery Fee component list contains "Sample Flat DF".

## Workflow-Level Scenario

- Given there are no Delivery Fee components named "Sample Flat DF".
- And saving a Delivery Fee component succeeds.
- When I open Price Schemes.
- And I choose Components.
- And I choose Delivery Fee.
- And I create a new component.
- And I fill "Base Component Name" with "Sample Flat DF".
- And I check "Flat Delivery Fee".
- And I fill "Delivery Fee" with "2.50".
- And I save the component.
- And when the save-comment prompt appears, I write "Testing flat Delivery Fee creation".
- And I save the comment prompt.
- Then a saved confirmation appears.
- And the Delivery Fee table contains "Sample Flat DF".
