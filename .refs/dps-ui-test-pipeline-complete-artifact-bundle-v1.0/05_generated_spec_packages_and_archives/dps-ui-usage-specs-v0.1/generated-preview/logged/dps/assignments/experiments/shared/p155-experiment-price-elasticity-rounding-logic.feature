@generated
@source.dps-user-manual.page-155
@area.assignments
@domain.dps-assignments-experiments-shared
Feature: Experiment - price elasticity rounding logic

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Experiment - price elasticity rounding logic
    When based on the percentage defined in the previous steps
    And Set Minimum and Maximum: result values located out of the set scope, will round to the closest Minimum or Maximum
    And Select the Rounding Resolution: the result value will be rounded towards the set Rounding Resolution
    And Set Post-Rounding Reduction: a value applied as a subtraction to the result value
    And Press Import Variations once setup is complete Experiment: Import Automatic Assignment for Price Elasticity test (3/3)
    Then the expected DPS UI state should be visible
