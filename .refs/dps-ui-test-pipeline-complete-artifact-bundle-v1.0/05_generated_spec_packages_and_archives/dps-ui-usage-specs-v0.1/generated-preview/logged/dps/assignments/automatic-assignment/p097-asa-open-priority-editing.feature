@generated
@source.dps-user-manual.page-097
@area.assignments
@domain.dps-assignments-automatic-assignment
Feature: ASA - open priority editing

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: ASA - open priority editing
    When Assignments: ASA Priority (1/2)
    And Edit Priority
    Then the expected DPS UI state should be visible
