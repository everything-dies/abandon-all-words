@generated
@source.dps-user-manual.page-058
@area.components
@domain.dps-components-fleet-delay-fee
Feature: Fleet Delay Fee - percentage type, thresholds and values

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Fleet Delay Fee - percentage type, thresholds and values
    When (optional) Import Drive Distance Thresholds setup from an already existing Fleet Delay Fee component. Especially useful when creating similar component setup
    And Select Drive Distances (Kilometers) or Drive Time (Minutes) depending on the metric of interest
    And Set Drive Distance range and Add More Intervals if needed
    And Set Fleet Delay Thresholds and Add More Intervals if needed
    And Set Delivery Fee Surcharge/Discount Percentage value for each Minute or Kilometer range(s)
    And Save the configuration, or cancel to drop
    And the component configuration
    Then the saved state should be visible
