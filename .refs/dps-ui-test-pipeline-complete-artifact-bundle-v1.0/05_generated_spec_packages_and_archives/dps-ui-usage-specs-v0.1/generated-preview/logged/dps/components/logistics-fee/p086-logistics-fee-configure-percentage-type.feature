@generated
@source.dps-user-manual.page-086
@area.components
@domain.dps-components-logistics-fee
Feature: Logistics Fee - configure percentage type

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Logistics Fee - configure percentage type
    When Set a meaningful Base Component Name
    And Select Percentage for the type
    And Set the desired Logistics Fee value as a percentage of
    And the Basket Value
    And (optional) Set the Minimum and Maximum values for
    And the Logistics Fee
    And Save the configuration, or cancel to drop
    And the component configuration
    Then the saved state should be visible
