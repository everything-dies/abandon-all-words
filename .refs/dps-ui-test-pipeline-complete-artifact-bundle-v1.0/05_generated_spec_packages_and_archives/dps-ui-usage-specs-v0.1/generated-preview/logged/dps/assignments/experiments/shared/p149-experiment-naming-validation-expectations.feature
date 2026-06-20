@generated
@source.dps-user-manual.page-149
@area.assignments
@domain.dps-assignments-experiments-shared
Feature: Experiment - naming validation expectations

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Experiment - naming validation expectations
    When Start creating or editing an experiment
    And Enter an inconsistent or duplicate Experiment Name
    And The system should expose validation or review feedback when the name can impact analysis or create later problems
    And Replace it with a meaningful, unique Experiment Name
    And The experiment should be allowed to continue
    Then the expected DPS UI state should be visible
