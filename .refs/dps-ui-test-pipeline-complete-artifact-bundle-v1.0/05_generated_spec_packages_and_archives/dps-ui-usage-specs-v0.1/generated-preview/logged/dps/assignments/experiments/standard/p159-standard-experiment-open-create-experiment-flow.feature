@generated
@source.dps-user-manual.page-159
@area.assignments
@domain.dps-assignments-experiments-standard
Feature: Standard Experiment - open create experiment flow

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Standard Experiment - open create experiment flow
    When Select Experiments Standard Experiments
    And Create New Experiment
    Then the expected DPS UI state should be visible
