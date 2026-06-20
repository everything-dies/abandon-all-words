@generated
@source.dps-user-manual.page-012
@area.access
@domain.dps-access-dashboard
Feature: Access DPS Dashboard - Production

  Background:
    Given I am using the appropriate Ops Portal

  Scenario: Access DPS Dashboard - Production
    When Open the Ops Portal for the selected brand
    And Find the Dynamic Pricing Service Dashboard card or link
    And Open the Dynamic Pricing Service Dashboard
    And The DPS dashboard should be displayed
    And If a VPN blocks access, the access problem should be visible to the user
    Then the expected DPS UI state should be visible
