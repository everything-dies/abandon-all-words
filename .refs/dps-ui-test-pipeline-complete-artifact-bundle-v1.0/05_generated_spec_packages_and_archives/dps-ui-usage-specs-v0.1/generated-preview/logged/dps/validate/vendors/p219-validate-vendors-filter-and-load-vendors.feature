@generated
@source.dps-user-manual.page-219
@area.validate
@domain.dps-validate-vendors
Feature: Validate Vendors - filter and load vendors

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Validate Vendors - filter and load vendors
    When Open the Validate tab
    And Open the Vendors tab
    And Press Add Filter
    And Select a filter condition
    And Enter or select the reference value for the filter
    And Add another filter when needed
    And Remove a filter when it is not needed
    And Load Vendors
    And The vendor table should display vendors that match the filters
    Then the validation output should be visible
