@generated
@source.dps-user-manual.page-126
@area.assignments
@domain.dps-assignments-subscriptions
Feature: Subscription - add conditional priority parameters

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Subscription - add conditional priority parameters
    When (optional) Add Condition if the Subscription requires a configuration conditioned by location, time, and/or HVA
    And (if condition is active) In the 'Priority' tab, select a Component to associate with the condition(s)
    And (if condition is active) Add Parameter to add Customer Location, Time Recurrence, and/or HVA condition(s) Warning: It is possible to add multiple Time Recurrence parameters
    And for detailed time-related configurations
    Then the expected DPS UI state should be visible
