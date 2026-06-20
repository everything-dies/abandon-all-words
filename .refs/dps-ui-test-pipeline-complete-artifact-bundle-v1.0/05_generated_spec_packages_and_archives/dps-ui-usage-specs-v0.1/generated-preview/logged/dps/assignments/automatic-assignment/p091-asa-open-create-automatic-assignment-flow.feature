@generated
@source.dps-user-manual.page-091
@area.assignments
@domain.dps-assignments-automatic-assignment
Feature: ASA - open create automatic assignment flow

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: ASA - open create automatic assignment flow
    When Automatic Assignments
    And Create New Assignment
    Then the expected DPS UI state should be visible
