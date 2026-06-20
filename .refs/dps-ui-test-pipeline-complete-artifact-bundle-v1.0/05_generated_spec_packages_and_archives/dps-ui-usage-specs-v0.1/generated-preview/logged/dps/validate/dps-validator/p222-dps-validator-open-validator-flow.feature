@generated
@source.dps-user-manual.page-222
@area.validate
@domain.dps-validate-validator
Feature: DPS Validator - open validator flow

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: DPS Validator - open validator flow
    When Open the Validate tab
    And Open Validator
    And The DPS Validator page should appear
    And The page should allow Customer Details, Subscription details, and Order Details to be entered
    Then the validation output should be visible
