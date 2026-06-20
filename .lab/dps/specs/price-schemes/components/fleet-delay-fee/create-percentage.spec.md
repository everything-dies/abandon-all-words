# Create a percentage Fleet Delay Fee component

- Given there are no Fleet Delay Fee components named "Fleet Delay Percentage".
- And saving a Fleet Delay Fee component succeeds.
- When I open Price Schemes.
- And I choose Components.
- And I choose Fleet Delay Fee.
- And I create a new component.
- And I fill "Base Component Name" with "Fleet Delay Percentage".
- And I select "Percentage" as the Fleet Delay Fee type.
- And I set the surcharge range from "0" to "5".
- And I import Drive Distance thresholds from "Existing Fleet Delay Template".
- And I select "Drive Time (Minutes)" as the Fleet Delay Fee metric.
- And I add a Drive Time interval from "0" to "15" minutes.
- And I add a Fleet Delay interval from "0" to "10" minutes.
- And I set the Delivery Fee surcharge percentage to "15".
- And I save the component.
- Then a saved confirmation appears.
- And the Fleet Delay Fee table contains "Fleet Delay Percentage".
