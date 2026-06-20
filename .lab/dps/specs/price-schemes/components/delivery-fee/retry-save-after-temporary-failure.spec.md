# Retry a Delivery Fee save after temporary unavailability

- Given there are no Delivery Fee components named "Retry Flat DF".
- And the first attempt to save a Delivery Fee component fails because DPS is temporarily
  unavailable.
- And every later attempt to save that Delivery Fee component succeeds.
- When I open Price Schemes.
- And I choose Components.
- And I choose Delivery Fee.
- And I create a new component.
- And I fill "Base Component Name" with "Retry Flat DF".
- And I check "Flat Delivery Fee".
- And I fill "Delivery Fee" with "2.50".
- And I save the component.
- Then a temporary error notification appears.
- When I retry the same save.
- And when the save-comment prompt appears, I write "Retry after temporary DPS unavailability".
- And I save the comment prompt.
- Then a saved confirmation appears.
- And the Delivery Fee table contains "Retry Flat DF".
