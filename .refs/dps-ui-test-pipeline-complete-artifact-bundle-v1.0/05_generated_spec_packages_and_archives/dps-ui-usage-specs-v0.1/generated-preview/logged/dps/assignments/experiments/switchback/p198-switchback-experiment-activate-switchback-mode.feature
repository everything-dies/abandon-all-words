@generated
@source.dps-user-manual.page-198
@area.assignments
@domain.dps-assignments-experiments-switchback
Feature: Switchback Experiment - activate switchback mode

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Switchback Experiment - activate switchback mode
    When Start from a Standard Experiment or Incentive Experiment creation flow
    And Activate Switchback Test
    And Confirm that Parent Vertical selection is not available for the Switchback Test
    And Confirm that each variant requires 100 percent of the population
    And Continue configuring the experiment using the standard or incentive experiment fields
    Then the expected DPS UI state should be visible
