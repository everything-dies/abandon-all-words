@generated
@source.dps-user-manual.page-130
@area.assignments
@domain.dps-assignments-subscriptions
Feature: Subscription - reorder priorities and save rule

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Subscription - reorder priorities and save rule
    When If necessary, create more Priority with Add Condition
    And The hierarchy of Priorities can be re-arranged by dragging a Priority at the desired rank. Priorities at the top take precedence on the ones below
    And Press Save Subscription Rule or Cancel to finalise and record or to drop the Assignment configuration
    Then the saved state should be visible
