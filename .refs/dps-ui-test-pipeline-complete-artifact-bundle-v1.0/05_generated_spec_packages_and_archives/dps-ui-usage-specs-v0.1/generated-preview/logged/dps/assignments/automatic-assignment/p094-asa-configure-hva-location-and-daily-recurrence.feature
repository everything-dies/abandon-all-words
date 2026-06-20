@generated
@source.dps-user-manual.page-094
@area.assignments
@domain.dps-assignments-automatic-assignment
Feature: ASA - configure HVA, location, and daily recurrence

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: ASA - configure HVA, location, and daily recurrence
    When (if condition is active) Select a High Value Action Please be aware there are two different setups in DPS:
    And The standard is to just select the action. This uses the calculation done in the Customer Data Platform (CDP), based on the central logic described here
    And For talabat scpecifically there is the possibility to target by order counts and days-since-order manually
    And (if condition is active) Select a Location in the Customer Location tab if
    And the Parameter is active
    And (if condition is active) Select Repeat Daily for configuring Time Recurrence that happens on a constant daily basis. Set a Start Time and a End Time for the Daily configuration
    Then the expected DPS UI state should be visible
