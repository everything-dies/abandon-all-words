@generated
@source.dps-user-manual.page-113
@area.assignments
@domain.dps-assignments-component-overrides-specific-components
Feature: MOV Override - configure vendor-targeted override

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: MOV Override - configure vendor-targeted override
    When Set a meaningful Minimum Order Value Override Rule Name
    And (optional) Set a Priority to the Override
    And Add Filter to select the vendor(s) to be associated with
    And the Override
    And Press Save Minimum Order Value Override or Cancel to finalise and record or to drop the Override configuration
    Then the saved state should be visible
