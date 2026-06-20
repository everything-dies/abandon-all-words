@generated
@source.dps-user-manual.page-190
@area.assignments
@domain.dps-assignments-experiments-subscriber
Feature: Subscriber Experiment - configure weekly recurrence

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Subscriber Experiment - configure weekly recurrence
    When (if condition is active) Select Repeat Weekly for configuring Time Recurrence that happens on a constant weekly basis
    And (if condition is active) Toggle All Day ON if the configuration is for a full day. Toggle All Day OFF if the configuration requires time of the day adjustments
    And (if condition is active) Set a Start Time and a End Time
    And for the Weekly configuration if All Day toggle is OFF
    And Select the day(s) of the week in Repeat on for the Weekly based Time Recurrence
    Then the expected DPS UI state should be visible
