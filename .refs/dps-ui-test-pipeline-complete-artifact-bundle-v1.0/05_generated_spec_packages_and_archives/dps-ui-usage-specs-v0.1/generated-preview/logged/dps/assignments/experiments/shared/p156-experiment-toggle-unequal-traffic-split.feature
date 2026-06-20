@generated
@source.dps-user-manual.page-156
@area.assignments
@domain.dps-assignments-experiments-shared
Feature: Experiment - toggle unequal traffic split

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Experiment - toggle unequal traffic split
    When Open the traffic split section of an experiment
    And Toggle Unequal Variant Split on
    And Set uneven traffic split values between variants
    And Toggle Unequal Variant Split off
    And The participant share should return to an equal split across variants
    Then the expected DPS UI state should be visible
