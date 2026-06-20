@generated
@source.dps-user-manual.page-036
@area.assignments
@domain.dps-assignments-vendor-filters
Feature: Vendor Group Filters and Tags

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Vendor Group Filters and Tags
    When Open a flow that targets vendors, such as ASA, Campaigns, Overrides, or Experiments
    And Open Vendor Group Filters
    And Add filters such as Chain ID, Chain Name, Customer Types, Delivery Types, Name, Tags, Vendor IDs, Vertical Type, Zone IDs, or Zone Names
    And Do not use the deprecated Price Scheme IDs filter
    And Apply the selected filter values
    And The targeted vendor scope should reflect the selected filters
    Then the expected DPS UI state should be visible
