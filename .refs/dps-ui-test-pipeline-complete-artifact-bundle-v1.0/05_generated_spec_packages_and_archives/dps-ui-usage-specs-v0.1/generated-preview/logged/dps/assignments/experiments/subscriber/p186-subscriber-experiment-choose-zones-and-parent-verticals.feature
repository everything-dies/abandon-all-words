@generated
@source.dps-user-manual.page-186
@area.assignments
@domain.dps-assignments-experiments-subscriber
Feature: Subscriber Experiment - choose zones and parent verticals

  Background:
    Given I am signed in as a DPS write user
    And I am using the selected DPS Global Entity

  Scenario: Subscriber Experiment - choose zones and parent verticals
    When Select Zones for the experiment
    And (optional) Select Parent Verticals for the experiment
    Then the expected DPS UI state should be visible
