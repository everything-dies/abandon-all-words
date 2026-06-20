@generated
@source.dps-user-manual.page-202
@area.assignments
@domain.dps-assignments-experiments-multi-armed-bandit
Feature: Multi-Armed Bandit - enable MAB mode

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Multi-Armed Bandit - enable MAB mode
    When Start from a Standard Experiment or Incentive Experiment creation flow
    And Select an Experiment Objective
    And Enable Multi-Armed Bandit
    And The experiment should indicate that variant shares will be updated against the selected objective KPI
    Then the expected DPS UI state should be visible
