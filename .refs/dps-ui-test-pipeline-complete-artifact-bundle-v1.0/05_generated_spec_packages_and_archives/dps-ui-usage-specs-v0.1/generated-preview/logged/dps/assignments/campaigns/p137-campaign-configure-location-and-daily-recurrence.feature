@generated
@source.dps-user-manual.page-137
@area.assignments
@domain.dps-assignments-campaigns
Feature: Campaign - configure location and daily recurrence

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Campaign - configure location and daily recurrence
    When (if condition is active) Select a Location in the Customer Location tab if the Parameter is active
    And (if condition is active) Select Repeat Daily for configuring Time Recurrence that happens on a constant daily basis
    And (if condition is active) Set a Start Time and a End Time
    And for the Daily configuration
    Then the expected DPS UI state should be visible
