@generated
@source.dps-user-manual.page-187
@area.assignments
@domain.dps-assignments-experiments-subscriber
Feature: Subscriber Experiment - configure variants, share, unequal split, ASA import

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Subscriber Experiment - configure variants, share, unequal split, ASA import
    When Set the Number of Variations for the experiment
    And Set the Total Participant Share. The share will be equally split between the Control and Variation groups
    And Toggle Unequal Variant Split according to needs
    And (optional) Select an ASA to import a configuration from or an ASA for Price Elasticity test
    Then the expected DPS UI state should be visible
