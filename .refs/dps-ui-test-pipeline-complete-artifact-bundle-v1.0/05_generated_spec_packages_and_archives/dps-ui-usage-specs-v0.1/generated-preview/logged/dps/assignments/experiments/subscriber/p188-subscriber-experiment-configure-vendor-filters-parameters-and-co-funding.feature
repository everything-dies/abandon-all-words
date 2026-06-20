@generated
@source.dps-user-manual.page-188
@area.assignments
@domain.dps-assignments-experiments-subscriber
Feature: Subscriber Experiment - configure vendor filters, parameters, and co-funding

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Subscriber Experiment - configure vendor filters, parameters, and co-funding
    When Add Filter for vendors
    And Set the Value(s) according to the type of Filter
    And selected
    And (optional) Add Parameter for HVA, Customer Location and/or Time Recurrence
    And (if Customer Location) Select Customer Location(s)
    And Select Co-Funding Mode between Uniform Across Variants (set as relative or absolute) or Inherit Vendor Level Co-Funding (only for HS)
    Then the expected DPS UI state should be visible
