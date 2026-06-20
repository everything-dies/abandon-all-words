@generated
@source.dps-user-manual.page-073
@area.components
@domain.dps-components-saver-fee
Feature: Saver Fee - configure percentage over DBDF

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Saver Fee - configure percentage over DBDF
    When Set a meaningful Base Component Name
    And Set the desired Saver Fee calculated as a percentage of Distance Based Delivery Fee
    And (optional) Set Minimum and Maximum Saver Fee values
    And Save the configuration, or cancel to drop
    And the component configuration
    Then the saved state should be visible
