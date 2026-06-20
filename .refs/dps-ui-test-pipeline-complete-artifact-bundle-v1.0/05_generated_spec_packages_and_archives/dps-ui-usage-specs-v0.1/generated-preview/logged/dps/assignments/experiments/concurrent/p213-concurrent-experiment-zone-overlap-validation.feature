@generated
@source.dps-user-manual.page-213
@area.assignments
@domain.dps-assignments-experiments-concurrent
Feature: Concurrent Experiment - zone overlap validation

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Concurrent Experiment - zone overlap validation
    When Create or activate an experiment that targets a price component, parent vertical, and a set of zones
    And Try to activate another experiment with the same price component, same experiment type, same or overlapping zones, and the same parent vertical
    And The system should detect the zone overlap during activation
    And An error message should be displayed for the overlapping zones
    And Adjust the zones so that the experiments no longer overlap
    Then the expected DPS UI state should be visible
