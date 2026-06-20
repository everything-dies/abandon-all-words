@generated
@source.dps-user-manual.page-162
@area.assignments
@domain.dps-assignments-experiments-standard
Feature: Standard Experiment - configure variants, share, and optional ASA import

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Standard Experiment - configure variants, share, and optional ASA import
    When Set the Number of Variations for the experiment
    And Set the Total Participant Share. The share will be equally split between the Control and Variation groups
    And (optional) Select an ASA to import a configuration from. Press Import once selected
    Then the expected DPS UI state should be visible
