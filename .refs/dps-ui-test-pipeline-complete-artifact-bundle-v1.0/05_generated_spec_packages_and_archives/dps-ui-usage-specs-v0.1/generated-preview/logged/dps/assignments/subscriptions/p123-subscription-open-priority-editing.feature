@generated
@source.dps-user-manual.page-123
@area.assignments
@domain.dps-assignments-subscriptions
Feature: Subscription - open priority editing

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Subscription - open priority editing
    When Assignments: Subscription Rules Priority (1/2)
    And Select Subscriptions
    And Edit Priority
    Then the expected DPS UI state should be visible
