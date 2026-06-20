@generated
@source.dps-user-manual.page-174
@area.assignments
@domain.dps-assignments-experiments-incentive
Feature: Incentive Experiment - configure variants, share, incentive flag, ASA import

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Incentive Experiment - configure variants, share, incentive flag, ASA import
    When Set the Number of Variations for the experiment
    And Set the Total Participant Share. The share will be equally split between the Control and Variation groups
    And Tick Is Incentive box to flag Control and/or Variant(s) as incentive. Only when it's ticked will DPS return strikethrough prices for incentives. At least one variant must marked as incentive
    And (optional) Select an ASA to import a configuration from. Press Import once selected
    Then the expected DPS UI state should be visible
