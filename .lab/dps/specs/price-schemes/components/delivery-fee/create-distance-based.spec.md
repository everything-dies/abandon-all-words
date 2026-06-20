# Create a distance-based Delivery Fee component

- Given there are no Delivery Fee components named "Distance DF".
- And saving a Delivery Fee component succeeds.
- When I open Price Schemes.
- And I choose Components.
- And I choose Delivery Fee.
- And I create a new component.
- And I fill "Base Component Name" with "Distance DF".
- And I select "Drive Distance (Kilometers)" as the Delivery Fee metric.
- And I add a Delivery Fee interval from "0" to "2" with Delivery Fee "1.50".
- And I add another Delivery Fee interval from "2" to "5" with Delivery Fee "2.50".
- And I add another Delivery Fee interval from "5" onward with Delivery Fee "3.50".
- And I remove any empty Delivery Fee interval.
- And I save the component.
- Then a saved confirmation appears.
- And the Delivery Fee table contains "Distance DF".
- And the Delivery Fee component "Distance DF" has three distance intervals.
