@generated
@source.dps-user-manual.page-201
@area.assignments
@domain.dps-assignments-experiments-multi-armed-bandit
Feature: Multi-Armed Bandit - open create MAB flow

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Multi-Armed Bandit - open create MAB flow
    When Select Experiments Standard Or Incentive Experiments
    And Create New Experiment
    Then the expected DPS UI state should be visible
