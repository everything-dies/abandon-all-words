@generated
@source.dps-user-manual.page-070
@area.components
@domain.dps-components-priority-fee
Feature: Priority Fee - configure percentage over DBDF and fleet delay

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Priority Fee - configure percentage over DBDF and fleet delay
    When Set a meaningful Base Component Name
    And Set the desired Priority Fee as a percentage of DBDF + Fleet Delay
    And (optional) Set Minimum and Maximum Priority Fee values
    And Save the configuration, or cancel to drop
    And the component configuration
    Then the saved state should be visible
