@generated
@source.dps-user-manual.page-050
@area.components
@domain.dps-components-minimum-order-value
Feature: MOV - configure drive distance or drive time MOV

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: MOV - configure drive distance or drive time MOV
    When Activate Fleet Delay to setup a MOV adjustment per Distance/Time Segment based on a Fleet Delay time
    And Enter Drive Time/Distance thresholds with the Minimum Order Value corresponding to said threshold
    And Press Add Drive Distance/Time Interval if additional Drive Time/Drive Distance thresholds are needed
    And Save the configuration, or cancel to drop
    And the component configuration
    Then the saved state should be visible
