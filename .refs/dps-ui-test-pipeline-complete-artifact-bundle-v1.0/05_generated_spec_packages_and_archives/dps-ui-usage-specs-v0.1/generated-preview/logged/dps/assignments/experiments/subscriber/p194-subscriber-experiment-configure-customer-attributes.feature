@generated
@source.dps-user-manual.page-194
@area.assignments
@domain.dps-assignments-experiments-subscriber
Feature: Subscriber Experiment - configure customer attributes

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Subscriber Experiment - configure customer attributes
    When Customer Attributes
    And (if Customer Attributes) Select Attribute(s)
    And (if condition is active) Select Range or Exact
    And (if condition is active) Set From and To values, or set the exact value desired
    And (if condition is active) Select values to target
    And (if condition is active) Check the Include Null Values box to have
    And Users with no attribute value be included in the targeting
    Then the expected DPS UI state should be visible
