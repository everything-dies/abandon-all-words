@generated
@source.dps-user-manual.page-154
@area.assignments
@domain.dps-assignments-experiments-shared
Feature: Experiment - price elasticity variant percentage setup

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Experiment - price elasticity variant percentage setup
    When Set up the percentage for each Variant as a ratio of Control
    And Press Continue To Rounding Logic
    Then the expected DPS UI state should be visible
