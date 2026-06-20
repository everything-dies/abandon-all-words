@generated
@source.dps-user-manual.page-153
@area.assignments
@domain.dps-assignments-experiments-shared
Feature: Experiment - import ASA for price elasticity test, start flow

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Experiment - import ASA for price elasticity test, start flow
    When Variants' Delivery Fee within an elasticity test setup. In effect, this will automatically populate the Experiment's Target Group with the vendors associated with the ASA, as well as
    And the variants' values based on a set ratio of the ASA's delivery fee (Control). A current limitation of this automation is that only one Target Group can be configured this way. Experiment: Import Automatic Assignment for Price Elasticity test (1/3)
    And Choose an Automatic Assignment
    And Press Import As
    And Select ASA for Price Elasticity Test
    Then the expected DPS UI state should be visible
