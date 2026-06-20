@generated
@source.dps-user-manual.page-223
@area.validate
@domain.dps-validate-validator
Feature: DPS Validator - fill customer, subscription, and order inputs

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: DPS Validator - fill customer, subscription, and order inputs
    When Open the DPS Validator
    And Fill customer longitude and latitude
    And Optionally fill timestamp, User ID, and Customer ID
    And Toggle subscriber status when needed
    And Enter or select a vendor code from the auto-suggested list
    And Fill Basket Value
    And Optionally select Delivery Type
    And Optionally enter Schedule Delivery Time
    And Optionally select Conditions
    And Run the validator calculation
    Then the validation output should be visible
