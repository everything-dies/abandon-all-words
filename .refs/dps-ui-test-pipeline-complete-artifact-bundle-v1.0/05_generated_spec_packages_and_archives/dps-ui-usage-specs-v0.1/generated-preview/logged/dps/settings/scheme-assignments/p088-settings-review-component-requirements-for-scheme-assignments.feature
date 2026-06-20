@generated
@source.dps-user-manual.page-088
@area.settings
@domain.dps-settings-scheme-assignments
Feature: Settings - review component requirements for scheme assignments

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Settings - review component requirements for scheme assignments
    When Scheme Assignments-such as Automatic Assignments, Campaigns, and Overrides-are pricing configurations within the DPS setup, structured through various components
    And For a comprehensive overview: In DPS select settings on top left corner that is before the global entity id
    And This provides a clear overview of the requirements of each component (columns) within all scheme assignments (rows)
    And It's a helpful reference when creating or reviewing scheme assignments
    Then the expected DPS UI state should be visible
