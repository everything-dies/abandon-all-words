@generated
@source.dps-user-manual.page-067
@area.components
@domain.dps-components-service-fee
Feature: Service Fee - configure percentage type

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Service Fee - configure percentage type
    When Set a meaningful Base Component Name
    And Select Percentage for the type
    And Set the desired Service Fee value as a percentage of
    And the Basket Value
    And (optional) Set the Minimum and Maximum values for
    And the Service Fee
    And Save the configuration, or cancel to drop
    And the component configuration
    Then the saved state should be visible
