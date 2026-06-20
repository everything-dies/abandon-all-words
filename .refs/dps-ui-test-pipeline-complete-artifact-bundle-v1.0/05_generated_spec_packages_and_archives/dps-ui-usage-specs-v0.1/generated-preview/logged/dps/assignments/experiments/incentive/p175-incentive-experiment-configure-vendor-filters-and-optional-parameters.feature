@generated
@source.dps-user-manual.page-175
@area.assignments
@domain.dps-assignments-experiments-incentive
Feature: Incentive Experiment - configure vendor filters and optional parameters

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Incentive Experiment - configure vendor filters and optional parameters
    When Add Filter for vendors
    And Set the Value(s) according to the type of Filter
    And selected
    And (optional) Add Parameter for HVA, Customer Location and/or Time Recurrence
    And (if Customer Location) Select Customer Location(s)
    Then the expected DPS UI state should be visible
