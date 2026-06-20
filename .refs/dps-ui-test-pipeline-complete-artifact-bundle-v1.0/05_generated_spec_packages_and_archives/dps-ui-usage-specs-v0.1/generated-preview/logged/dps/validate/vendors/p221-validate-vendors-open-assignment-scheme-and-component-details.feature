@generated
@source.dps-user-manual.page-221
@area.validate
@domain.dps-validate-vendors
Feature: Validate Vendors - open assignment, scheme, and component details

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Validate Vendors - open assignment, scheme, and component details
    When Open a vendor details view from the Vendors validation table
    And Review Assignment Type ordering from highest to lowest priority
    And Click an Assignment Name
    And The selected assignment setup should open
    And Click a Scheme or Component link
    And The selected scheme or component setup should open
    Then the validation output should be visible
