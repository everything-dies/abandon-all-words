@generated
@source.dps-user-manual.page-092
@area.assignments
@domain.dps-assignments-automatic-assignment
Feature: ASA - configure assignment basics and vendors

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: ASA - configure assignment basics and vendors
    When Set a meaningful Assignment Name
    And (optional) Set a Priority to the ASA
    And (optional) Select a Target Metric and set a Target value or metric to the ASA
    And Add Filter to select the vendor(s) to be associated with
    And the ASA
    And Select components to be associated with the filtered vendor(s)
    Then the expected DPS UI state should be visible
