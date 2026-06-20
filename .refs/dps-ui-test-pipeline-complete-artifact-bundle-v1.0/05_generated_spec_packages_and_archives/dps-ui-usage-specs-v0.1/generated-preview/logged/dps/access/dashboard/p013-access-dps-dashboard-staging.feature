@generated
@source.dps-user-manual.page-013
@area.access
@domain.dps-access-dashboard
Feature: Access DPS Dashboard - Staging

  Background:
    Given I am using the appropriate Ops Portal

  Scenario: Access DPS Dashboard - Staging
    When Open the DH Ops Portal in staging
    And Open the Dynamic Pricing Service Dashboard
    And In DPS, open the Global Entity selector at the top right
    And Select the target Global Entity from the drop-down
    And Ignore country selection in staging
    And The selected Global Entity should become active
    Then the expected DPS UI state should be visible
