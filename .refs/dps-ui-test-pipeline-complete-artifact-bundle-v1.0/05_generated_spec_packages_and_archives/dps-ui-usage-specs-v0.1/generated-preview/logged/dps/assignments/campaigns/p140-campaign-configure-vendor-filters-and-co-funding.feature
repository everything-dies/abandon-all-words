@generated
@source.dps-user-manual.page-140
@area.assignments
@domain.dps-assignments-campaigns
Feature: Campaign - configure vendor filters and co-funding

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Campaign - configure vendor filters and co-funding
    When Add Filter to select the vendor(s) to be associated with
    And the Campaign
    And Set the Value(s) according to the type of Filter
    And selected
    And (optional) Adjust the Co-funding cursor to define the benefit's funding share
    Then the expected DPS UI state should be visible
