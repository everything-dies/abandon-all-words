@generated
@source.dps-user-manual.page-101
@area.assignments
@domain.dps-assignments-component-overrides
Feature: Component Override - open create override flow

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Component Override - open create override flow
    When Automatic Assignments
    And Select the desired Component to override
    And Create New Override
    Then the expected DPS UI state should be visible
