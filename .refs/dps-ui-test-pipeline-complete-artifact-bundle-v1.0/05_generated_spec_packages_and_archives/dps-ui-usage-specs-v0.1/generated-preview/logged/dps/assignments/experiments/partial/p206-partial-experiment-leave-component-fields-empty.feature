@generated
@source.dps-user-manual.page-206
@area.assignments
@domain.dps-assignments-experiments-partial
Feature: Partial Experiment - leave component fields empty

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Partial Experiment - leave component fields empty
    When Open an experiment that supports partial component configuration
    And Leave one or more component fields empty
    And Save or review the experiment
    And The empty component fields should be treated as inherited from lower-priority assignments
    And Select a zero-value component only when the intention is to explicitly return zero for that component
    Then the saved state should be visible
