@generated
@source.dps-user-manual.page-014
@area.access
@domain.dps-access-dashboard
Feature: Select Country and Global Entity

  Background:
    Given I am using the appropriate Ops Portal

  Scenario: Select Country and Global Entity
    When Open the Country selector
    And Select the country of interest
    And Open the Global Entity selector at the top right
    And Select the target Global Entity ID
    And The selected Country and Global Entity should be active before editing Price Schemes, Campaigns, Automatic Assignments, Experiments, Subscriptions, or Optimizations
    Then the expected DPS UI state should be visible
