@generated
@source.dps-user-manual.page-184
@area.assignments
@domain.dps-assignments-experiments-subscriber
Feature: Subscriber Experiment - open create experiment flow

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Subscriber Experiment - open create experiment flow
    When Select Experiments Subscriber Experiments
    And Create New Experiment
    Then the expected DPS UI state should be visible
