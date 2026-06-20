@generated
@source.dps-user-manual.page-224
@area.validate
@domain.dps-validate-validator
Feature: DPS Validator - inspect fee, assignment, and JSON output

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: DPS Validator - inspect fee, assignment, and JSON output
    When Run a DPS Validator calculation for a vendor and order context
    And Review Fee Details
    And Confirm that Delivery Fee, Service Fee, and Minimum Order Value sections can be shown when applicable
    And Review the Assignments section for the source assignment IDs
    And Click an assignment ID to open its setup within DPS
    And Review whether a Payment Method Fee override is applied
    And Open or intercept the attached JSON for detailed information
    Then the validation output should be visible
