@generated
@source.dps-user-manual.page-051
@area.components
@domain.dps-components-minimum-order-value
Feature: MOV - configure fleet delay MOV

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: MOV - configure fleet delay MOV
    When Set a meaningful Base Component Name
    And Enter a Flat Minimum Order Value
    And Enter Fleet Delay thresholds with the Minimum Order Value corresponding to said threshold
    And Press Add Fleet Delay Intervals if additional Fleet Delay thresholds are needed
    And Save the configuration, or cancel to drop
    And the component configuration
    Then the saved state should be visible
