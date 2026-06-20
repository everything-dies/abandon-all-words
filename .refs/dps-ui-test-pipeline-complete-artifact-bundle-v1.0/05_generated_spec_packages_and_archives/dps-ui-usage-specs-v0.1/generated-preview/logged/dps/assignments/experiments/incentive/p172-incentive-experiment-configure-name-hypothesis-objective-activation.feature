@generated
@source.dps-user-manual.page-172
@area.assignments
@domain.dps-assignments-experiments-incentive
Feature: Incentive Experiment - configure name, hypothesis, objective, activation

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Incentive Experiment - configure name, hypothesis, objective, activation
    When When the configuration is ready, do not forget to
    And toggle Activate Experiment ON
    And Set a meaningful Experiment Name
    And Define an Experiment Hypothesis
    And Select an Experiment Objective
    Then the expected DPS UI state should be visible
