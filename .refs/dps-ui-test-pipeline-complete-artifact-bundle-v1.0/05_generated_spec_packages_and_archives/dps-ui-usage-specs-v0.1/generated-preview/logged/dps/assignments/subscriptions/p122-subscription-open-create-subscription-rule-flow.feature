@generated
@source.dps-user-manual.page-122
@area.assignments
@domain.dps-assignments-subscriptions
Feature: Subscription - open create subscription rule flow

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Subscription - open create subscription rule flow
    When Create Subscription Rule
    Then the expected DPS UI state should be visible
