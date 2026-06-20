@generated
@source.dps-user-manual.page-102
@area.assignments
@domain.dps-assignments-component-overrides
Feature: Component Override - open priority editing

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Component Override - open priority editing
    When Component Overrides: Component Override Priority (1/2)
    And Select a Component Override of choice
    And Edit Priority
    Then the expected DPS UI state should be visible
