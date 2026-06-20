@generated
@source.dps-user-manual.page-197
@area.assignments
@domain.dps-assignments-experiments-switchback
Feature: Switchback Experiment - open create switchback flow

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Switchback Experiment - open create switchback flow
    When Select Experiments Standard Or Incentive Experiments
    And Create New Experiment
    Then the expected DPS UI state should be visible
