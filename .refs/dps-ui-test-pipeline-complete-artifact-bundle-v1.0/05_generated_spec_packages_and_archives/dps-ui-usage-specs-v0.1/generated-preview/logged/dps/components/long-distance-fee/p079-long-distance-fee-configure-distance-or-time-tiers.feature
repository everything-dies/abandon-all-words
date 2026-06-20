@generated
@source.dps-user-manual.page-079
@area.components
@domain.dps-components-long-distance-fee
Feature: Long Distance Fee - configure distance or time tiers

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Long Distance Fee - configure distance or time tiers
    When Select Drive Distance (Kilometers) or Drive Time (Minutes) depending on the desired type of metric for configuration - Time or Distance
    And Enter Drive Distance or Drive Time thresholds with the Delivery Fee corresponding to the threshold
    And Enter Fee for the desired Drive Distance or Drive Time tier
    And Press Add More Intervals if additional Drive Distance/ Drive Time thresholds are needed
    And Save the configuration, or cancel to drop
    And the component configuration
    Then the saved state should be visible
