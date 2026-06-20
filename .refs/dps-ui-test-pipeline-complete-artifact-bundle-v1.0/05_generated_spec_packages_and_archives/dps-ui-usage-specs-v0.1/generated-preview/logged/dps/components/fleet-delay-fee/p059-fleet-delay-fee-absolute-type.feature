@generated
@source.dps-user-manual.page-059
@area.components
@domain.dps-components-fleet-delay-fee
Feature: Fleet Delay Fee - absolute type

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Fleet Delay Fee - absolute type
    When Set a meaningful Base Component Name
    And Select Absolute for the type
    And (optional) Import Drive Distance Thresholds setup from an already existing Fleet Delay Fee component. Especially useful
    And when creating similar component setup
    And Select Drive Distances (Kilometers) or Drive Time (Minutes) depending on the metric of interest
    And Set Drive Distance range and Add More Intervals if needed
    And Set Fleet Delay Thresholds and Add More Intervals if needed
    And Set Delivery Fee Surcharge/Discount Percentage value
    And for each Minute or Kilometer range(s)
    And Save the configuration, or cancel to drop it
    Then the saved state should be visible
