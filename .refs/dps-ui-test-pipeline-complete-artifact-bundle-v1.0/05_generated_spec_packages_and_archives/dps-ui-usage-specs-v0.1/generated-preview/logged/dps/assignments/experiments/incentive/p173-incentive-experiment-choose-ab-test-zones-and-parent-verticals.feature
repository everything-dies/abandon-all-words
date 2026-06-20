@generated
@source.dps-user-manual.page-173
@area.assignments
@domain.dps-assignments-experiments-incentive
Feature: Incentive Experiment - choose AB test, zones, and parent verticals

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Incentive Experiment - choose AB test, zones, and parent verticals
    When Select AB Test
    And Select Zones for the experiment
    And (optional) Select Parent Verticals for the experiment
    Then the expected DPS UI state should be visible
