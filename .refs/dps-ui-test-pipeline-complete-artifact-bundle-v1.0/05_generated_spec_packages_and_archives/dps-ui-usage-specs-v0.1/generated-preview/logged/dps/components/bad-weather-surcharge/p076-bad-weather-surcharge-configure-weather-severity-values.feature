@generated
@source.dps-user-manual.page-076
@area.components
@domain.dps-components-bad-weather-surcharge
Feature: Bad Weather Surcharge - configure weather severity values

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Bad Weather Surcharge - configure weather severity values
    When Set a meaningful Base Component Name
    And Set Surcharge values according to the weather condition and severity
    And Save the configuration, or cancel to drop
    And the component configuration
    Then the saved state should be visible
