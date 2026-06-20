@generated
@source.dps-user-manual.page-178
@area.assignments
@domain.dps-assignments-experiments-incentive
Feature: Incentive Experiment - select components for control and variations

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Incentive Experiment - select components for control and variations
    When Add Component Type for the experiment
    And Select component for Control and Variation(s) for each added component type
    Then the expected DPS UI state should be visible
