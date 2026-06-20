@generated
@source.dps-user-manual.page-093
@area.assignments
@domain.dps-assignments-automatic-assignment
Feature: ASA - add conditional priority parameters

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: ASA - add conditional priority parameters
    When (optional) Add Condition if ASA requires a configuration conditioned by location and/or time
    And (if condition is active) In the 'Priority' tab, select a component to associate with the condition(s)
    And (if condition is active) Add Parameter to add Customer Location and/or Time Recurrence condition(s) Warning: It is possible to add multiple Time Recurrence parameters
    And for detailed time-related configurations
    Then the expected DPS UI state should be visible
