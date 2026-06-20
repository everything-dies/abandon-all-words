@generated
@source.dps-user-manual.page-133
@area.assignments
@domain.dps-assignments-campaigns
Feature: Campaign - open create campaign flow

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Campaign - open create campaign flow
    When Create New Campaign
    Then the expected DPS UI state should be visible
