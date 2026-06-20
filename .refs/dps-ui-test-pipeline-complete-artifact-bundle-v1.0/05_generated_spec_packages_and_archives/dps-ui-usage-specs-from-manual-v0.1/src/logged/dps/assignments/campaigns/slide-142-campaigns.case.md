# Slide 142 - Campaigns (7/7)

Source: `DPS User Manual`, slide 142.
Generated status: seed spec, review before execution.
Generated target: human-language source spec for the Vite plugin.

## Source intent

The manual slide describes how a user interacts with DPS UI for: Campaigns (7/7).

## Inherited and local context

Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.
Assume the intended country and Global Entity are selected before mutating DPS data.
Use test vendors or safe staging vendors when a vendor filter is required.

## Case

Use Campaigns (7/7).

(optional) Under Conditions, click Add Parameter for Customer Attributes (if Customer Attributes) Select Attribute(s).
(if condition is active) Select Range or Exact.
(if condition is active) Set From and To values, or set the exact value desired.
(if condition is active) Select values to target.
(if condition is active) Check the Include Null Values box to have Users with no attribute value be included in the targeting.

The relevant assignment list should contain the created or updated item.

## Compiler hints

- Suggested macro: `assignments.campaigns.campaigns`.
- Source slide: `142`.
- Source folder: `logged/dps/assignments/campaigns`.
- Prefer role, label, and accessible-name based locators when compiling to Playwright.
- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.

## Manual phrases retained for review

- (optional) Under Conditions, click Add Parameter for Customer Attributes (if Customer Attributes) Select Attribute(s)
- (if condition is active) Select Range or Exact
- (if condition is active) Set From and To values, or set the exact value desired
- (if condition is active) Select values to target
- (if condition is active) Check the Include Null Values box to have Users with no attribute value be included in the targeting
