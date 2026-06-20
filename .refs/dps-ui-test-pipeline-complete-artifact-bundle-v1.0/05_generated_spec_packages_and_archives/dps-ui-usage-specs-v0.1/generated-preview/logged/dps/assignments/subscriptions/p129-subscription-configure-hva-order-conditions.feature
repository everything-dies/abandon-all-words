@generated
@source.dps-user-manual.page-129
@area.assignments
@domain.dps-assignments-subscriptions
Feature: Subscription - configure HVA order conditions

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Subscription - configure HVA order conditions
    When (if condition is active) Select a subject on which to apply
    And the HVA condition
    And (Un)Tick Number of Orders is less than and set values in the empty field
    And (Un)Tick Days since first order is less than and set values in the empty field
    Then the expected DPS UI state should be visible
