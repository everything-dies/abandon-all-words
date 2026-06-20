@generated
@source.dps-user-manual.page-220
@area.validate
@domain.dps-validate-vendors
Feature: Validate Vendors - edit filters and open vendor details

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Validate Vendors - edit filters and open vendor details
    When Open the Validate Vendors result table
    And Edit an existing filter when the values need to change
    And Add another filter when needed
    And Open the details menu for a vendor row
    And Choose the vendor details action
    And The vendor assignment, scheme, and component details should be available
    Then the validation output should be visible
