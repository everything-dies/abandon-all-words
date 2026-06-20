@generated
@source.dps-user-manual.page-124
@area.assignments
@domain.dps-assignments-subscriptions
Feature: Subscription - reorder priority hierarchy

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Subscription - reorder priority hierarchy
    When Organise the hierarchy by dragging the Subscription
    And Save or Cancel changes
    Then the saved state should be visible
