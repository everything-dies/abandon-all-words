@generated
@source.dps-user-manual.page-119
@area.assignments
@domain.dps-assignments-component-overrides-specific-components
Feature: Logistics Fee Override - configure vendors and optional customer condition

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Logistics Fee Override - configure vendors and optional customer condition
    When (optional) Set a Priority to the Override
    And Add Filter to select the vendor(s) to be associated with
    And the Override
    And (optional) Add Condition for customer according to your needs
    And Press Save Logistics Fee Override or Cancel to finalise and record or to drop the Override configuration
    Then the saved state should be visible
