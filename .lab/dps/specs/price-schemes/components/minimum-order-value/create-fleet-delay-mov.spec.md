# Create a Fleet Delay Minimum Order Value component

- Given there are no Minimum Order Value components named "Fleet Delay MOV".
- And saving a Minimum Order Value component succeeds.
- When I open Price Schemes.
- And I choose Components.
- And I choose Minimum Order Value.
- And I create a new component.
- And I fill "Base Component Name" with "Fleet Delay MOV".
- And I select "Fleet Delay Dependent" as the Minimum Order Value type.
- And I fill "Flat Minimum Order Value" with "10.00".
- And I add a Fleet Delay threshold from "0" to "10" minutes with Minimum Order Value "10.00".
- And I add another Fleet Delay threshold from "10" to "20" minutes with Minimum Order Value
  "12.00".
- And I save the component.
- Then a saved confirmation appears.
- And the Minimum Order Value table contains "Fleet Delay MOV".
- And the Minimum Order Value component "Fleet Delay MOV" has two Fleet Delay thresholds.
