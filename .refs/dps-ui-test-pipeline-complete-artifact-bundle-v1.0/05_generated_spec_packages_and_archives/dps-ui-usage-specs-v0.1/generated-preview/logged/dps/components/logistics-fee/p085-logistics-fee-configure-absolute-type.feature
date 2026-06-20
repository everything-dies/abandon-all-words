@generated
@source.dps-user-manual.page-085
@area.components
@domain.dps-components-logistics-fee
Feature: Logistics Fee - configure absolute type

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Logistics Fee - configure absolute type
    When Set a meaningful Base Component Name
    And Select Absolute for the type
    And Set the desired Logistics Fee value
    And Save the configuration, or cancel to drop
    And the component configuration
    Then the saved state should be visible
