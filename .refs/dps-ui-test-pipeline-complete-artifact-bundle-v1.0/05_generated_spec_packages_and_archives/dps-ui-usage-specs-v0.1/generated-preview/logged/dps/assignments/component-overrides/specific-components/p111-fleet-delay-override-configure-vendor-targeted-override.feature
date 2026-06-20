@generated
@source.dps-user-manual.page-111
@area.assignments
@domain.dps-assignments-component-overrides-specific-components
Feature: Fleet Delay Override - configure vendor-targeted override

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Fleet Delay Override - configure vendor-targeted override
    When Set a meaningful Fleet Delay Override Rule Name
    And (optional) Set a Priority to the Override
    And Add Filter to select the vendor(s) to be associated with
    And the Override
    And Press Save Fleet Delay Override or Cancel to finalise and record or to drop the Override configuration
    Then the saved state should be visible
