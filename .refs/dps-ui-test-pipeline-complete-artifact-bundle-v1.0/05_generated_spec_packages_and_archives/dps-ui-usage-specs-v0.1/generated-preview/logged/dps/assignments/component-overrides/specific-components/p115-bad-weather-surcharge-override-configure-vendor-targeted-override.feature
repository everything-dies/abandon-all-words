@generated
@source.dps-user-manual.page-115
@area.assignments
@domain.dps-assignments-component-overrides-specific-components
Feature: Bad Weather Surcharge Override - configure vendor-targeted override

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Bad Weather Surcharge Override - configure vendor-targeted override
    When Set a meaningful Bad Weather Surcharge Override Rule Name
    And (optional) Set a Priority to the Override
    And Add Filter to select the vendor(s) to be associated with
    And the Override
    And Press Save Bad Weather Surcharge Override or
    And Cancel to finalise and record or to drop the Override configuration
    Then the saved state should be visible
