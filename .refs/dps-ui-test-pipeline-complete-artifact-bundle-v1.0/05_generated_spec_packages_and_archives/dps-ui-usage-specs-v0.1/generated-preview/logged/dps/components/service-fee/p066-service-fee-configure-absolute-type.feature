@generated
@source.dps-user-manual.page-066
@area.components
@domain.dps-components-service-fee
Feature: Service Fee - configure absolute type

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Service Fee - configure absolute type
    When Set a meaningful Base Component Name
    And Select Absolute for the type
    And Set the desired Service Fee value
    And Save the configuration, or cancel to drop
    And the component configuration
    Then the saved state should be visible
