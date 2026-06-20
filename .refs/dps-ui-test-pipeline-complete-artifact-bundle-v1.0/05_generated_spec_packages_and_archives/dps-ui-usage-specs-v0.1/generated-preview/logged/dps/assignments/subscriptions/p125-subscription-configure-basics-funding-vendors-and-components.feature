@generated
@source.dps-user-manual.page-125
@area.assignments
@domain.dps-assignments-subscriptions
Feature: Subscription - configure basics, funding, vendors, and components

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Subscription - configure basics, funding, vendors, and components
    When Set a meaningful Subscription Rule Name
    And (optional) Set a Priority to the Subscription
    And Add Filter to select the vendor(s) to be associated with
    And the Subscription
    And (optional) Adjust the Co-funding cursor to define the benefit's funding share
    And Select component(s) to be associated with the filtered vendor(s)
    Then the expected DPS UI state should be visible
