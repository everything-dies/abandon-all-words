@generated
@source.dps-user-manual.page-171
@area.assignments
@domain.dps-assignments-experiments-incentive
Feature: Incentive Experiment - open create experiment flow

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Incentive Experiment - open create experiment flow
    When Select Experiments Incentive Experiments
    And Create New Experiment
    Then the expected DPS UI state should be visible
