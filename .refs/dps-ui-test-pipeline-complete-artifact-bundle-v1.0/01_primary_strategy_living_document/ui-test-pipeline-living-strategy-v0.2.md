**Living Strategy: Gherkin-to-Playwright UI Health Pipeline**

*Version 0.2 — added Gherkin vocabulary/extensibility clarification and
DSL taxonomy notes*

<table>
<colgroup>
<col style="width: 100%" />
</colgroup>
<thead>
<tr class="header">
<th><p><strong>Purpose</strong></p>
<p>This document preserves the initial strategy and intentionally adds a
feedback and appendix structure so concerns can be addressed in any
order without losing unresolved sections.</p></th>
</tr>
</thead>
<tbody>
</tbody>
</table>

| **Document status** | Baseline / living draft                                                                                                                                                                                    |
|---------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **Version**         | 0.2                                                                                                                                                                                                        |
| **Prepared date**   | 2026-05-26                                                                                                                                                                                                 |
| **Primary goal**    | Stress-test a non-technical Gherkin authoring pipeline backed by deterministic Playwright execution.                                                                                                       |
| **Edit model**      | Future feedback can be appended as concerns, folded into sections, and tracked in the change log. Version 0.2 demonstrates the pattern by integrating concern C-002 without disturbing unrelated sections. |

# Contents

- 0\. How this living document should be maintained

- 1\. Executive verdict

- 2\. Design thesis

- 3\. Gherkin as an input format, not the automation engine

- 4\. Controlled language and lexical analysis

- 5\. Business-level steps versus UI-mechanics steps

- 6\. Persona, state, and fixture model

- 7\. Ordering, dependencies, folders, and taxonomy

- 8\. Scale model for real-time health checks

- 9\. Governance for a large spec estate

- 10\. UI and domain catalog

- 11\. Runner architecture options

- 12\. Observability and failure analysis

- 13\. Proposed core architecture

- 14\. North-star example

- 15\. Final recommendation

- Appendix A. Feedback and concern register

- Appendix B. Open decision register

- Appendix C. Change log

- Appendix D. Reference links

- Appendix E. Glossary

# 0. How this living document should be maintained

This document is designed for non-linear review. A future concern does
not need to follow the current section order. Each concern can be added
to Appendix A and then, when mature, folded into the relevant body
section without deleting unresolved topics.

## 0.1 Feedback protocol

1.  Capture the feedback as a numbered concern in Appendix A, even if
    the relevant section is not being revised yet.

2.  Classify the concern as architectural, product/governance,
    operational, implementation, scaling, security, or open research.

3.  Add or update the relevant body section only when the concern
    changes the strategy, risk model, or recommended design.

4.  Record every material edit in Appendix C so the history remains
    recoverable.

5.  Keep unresolved topics in the main body unless the decision register
    explicitly replaces or retires them.

## 0.2 Suggested syntax for future feedback

Concern: I disagree with section 7 because some workflows really are
stateful journeys.

Intent: Add nuance, not replace the whole section.

Desired output: Appendix concern + revised section 7.4 with options for
DAG-based journeys.

Concern: We may need product managers to write specs before selectors
exist.

Intent: Explore authoring lifecycle.

Desired output: New appendix note and section 10 update.

## 0.3 Edit policy

- Body sections contain the current integrated recommendation.

- Appendix A contains unresolved, deferred, or partially handled
  concerns.

- Appendix B contains decisions that still need an explicit choice.

- Appendix C records changes between versions.

- Resolved concerns should be marked as resolved rather than removed.

# 1. Executive verdict

The concept is strong, but the safest version is not free-form natural
language directly translated into Playwright. The safer architecture is
a constrained, versioned, business-facing DSL that accepts Gherkin-like
language, normalizes it into canonical intent, validates that intent,
and only then executes deterministic Playwright actions.

Gherkin text

-\> parsed feature/scenario/step structure

-\> normalized canonical intent

-\> validated execution plan

-\> deterministic Playwright actions

-\> health signal + traces + ownership metadata

The system succeeds only if “non-techie people can write specs” means
they write inside a controlled language with autocomplete, linting,
examples, and fast feedback. It becomes fragile if anyone can write
arbitrary English and expect the runtime to infer behavior perfectly.

## 1.1 Vocabulary extension boundary

Update from C-002: This verdict now explicitly assumes that authors will
stay within Gherkin syntax and design. The proposed DSL is not a
competing free-form grammar; it is a thin, controlled project vocabulary
layered on top of the executable parts of Gherkin.

Because the app has a bounded set of personas, entities, states, pages,
controls, and business actions, the taxonomy can remain intentionally
small while still allowing users to express how they actually use the
product.

The practical goal is therefore vocabulary governance: approved phrases,
synonyms, and parameter types should map to canonical intents, while
unsupported or ambiguous phrasing should be caught by the authoring tool
or linter before browser execution.

Selector note: Playwright code should generally look like this:

page.getByRole('button', { name: 'Save' })

This is Playwright-style API usage. The earlier example using
screen.getByRole resembles Testing Library usage rather than Playwright
page locators.

# 2. Design thesis

<table>
<colgroup>
<col style="width: 100%" />
</colgroup>
<thead>
<tr class="header">
<th><p><strong>Core recommendation</strong></p>
<p>Build a spec compiler and health orchestration platform, not a
natural-language-to-Playwright macro system.</p></th>
</tr>
</thead>
<tbody>
</tbody>
</table>

The strategic unit should not be “a sentence that magically becomes a
selector.” The strategic unit should be an explicit, typed, business
intent that can be traced back to the authored Gherkin phrase and
forward to deterministic Playwright behavior.

- Constrained language over arbitrary English.

- Domain actions over UI click scripts.

- Fixtures over test dependencies.

- Parallel health tiers over one giant sequential loop.

- Tags and manifests over folder-order semantics.

- Compile-time validation over runtime guessing.

- Traceable failures over pass/fail noise.

# 3. Gherkin as an input format, not the automation engine

Gherkin is useful because it gives a human-readable structure: Feature,
Rule, Scenario, Given, When, Then, And, But, tags, descriptions, and
data tables. However, Gherkin should be treated as the authoring format,
not as the whole automation architecture.

The pipeline should not ask “How do we translate any English sentence
into Playwright?” It should ask “How do we map approved business phrases
into a small set of typed test intents?”

@id.billing.invoice.save

@area.billing

@persona.admin

@tier.p1

@fixture.invoice-draft

Scenario: Admin saves an invoice draft

Given I am signed in as an admin

And an invoice draft exists

When I save the invoice

Then the invoice is saved

And I see a saved confirmation

Behind the scenes, the compiler can normalize that into an intent plan:

\[

{ type: 'auth.persona', persona: 'admin' },

{ type: 'fixture.ensure', fixture: 'invoice-draft' },

{ type: 'action.domain', action: 'invoice.save' },

{ type: 'assert.domain', assertion: 'invoice.isSaved' },

{ type: 'assert.ui.textVisible', text: 'Saved' }

\]

# 4. Controlled language and lexical analysis

The language-analysis layer should behave like a compiler. It can accept
synonyms, normalize wording, detect ambiguity, and produce a canonical
representation. It should not guess silently at runtime.

## 4.1 Canonical grammar

Given I am signed in as an {persona}

Given a {entity} exists

When I open the {page} page

When I click the {controlRole} named {string}

When I fill the {field} field with {string}

Then I should see {string}

Then the {entity} should be {state}

## 4.2 Example parameter types

persona: 'admin' \| 'manager' \| 'viewer' \| 'support-agent'

controlRole: 'button' \| 'link' \| 'checkbox' \| 'tab' \| 'menu item'

entity: 'invoice' \| 'customer' \| 'subscription' \| 'order'

state: 'saved' \| 'cancelled' \| 'approved' \| 'archived'

## 4.3 Synonym normalization

Examples such as “as a logged user with admin privileges”, “as an
admin”, and “logged in as administrator” should normalize to one
canonical step:

Given I am signed in as an admin

Ambiguous text should fail during compilation or linting. It should not
fail halfway through a browser run.

## 4.4 What Gherkin itself can and cannot extend

Gherkin does not provide a project-specific lexical-extension system
where a team invents new first-class keywords such as Persona:,
Control:, Action:, or AsA:. Its built-in vocabulary is structural:
Feature, Rule, Scenario, Given, When, Then, And, But, Background,
Examples, tags, doc strings, and data tables. Gherkin does support
localization of those structural keywords into many spoken languages,
but that is not the same thing as extending the grammar for one
application domain.

The main extension point is the text after Given, When, Then, And, or
But. Cucumber matches that trailing step text to step definitions. Those
step definitions can use Cucumber Expressions or regular expressions,
and Cucumber Expressions can define custom parameter types that convert
matched strings into domain objects.

For this project, the DSL should therefore live in four places:

- Step definitions: approved canonical phrases such as “I am signed in
  as an {persona}” or “I save the {entity}”.

- Custom parameter types: typed vocabularies such as {persona},
  {entity}, {page}, {state}, {field}, and {controlRole}.

- Structured arguments: data tables and doc strings for richer inputs
  that should not be squeezed into one sentence.

- Authoring-time tooling: autocomplete, linting, synonym normalization,
  ambiguity checks, and catalog validation before runtime.

A TypeScript sketch of the intended shape:

import { defineParameterType, Given, When } from '@cucumber/cucumber';

defineParameterType({

name: 'persona',

regexp: /admin\|manager\|viewer\|support agent\|administrator/,

transformer: (value: string) =\>

value === 'administrator' ? 'admin' : value,

});

Given('I am signed in as an {persona}', async function (persona) {

await this.auth.usePersona(persona);

});

When('I save the {entity}', async function (entity) {

await this.actions.perform(\`\${entity}.save\`);

});

In this model, “administrator” and “admin” are vocabulary concerns;
auth-state injection and Playwright selectors are implementation
concerns hidden behind the canonical intent.

# 5. Business-level steps versus UI-mechanics steps

The public authoring style for non-technical users should be declarative
and business-level:

When I save the invoice

Then the invoice is saved

Lower-level UI mechanics can exist for limited cases, but they should be
visibly classified and usually discouraged:

When I click the "Save" button

Then I should see "Saved"

If the whole estate becomes thousands of click-by-click scripts, it will
inherit the brittleness of manual UI scripts. A better compromise is to
allow authors to type naturally, then canonicalize common forms such as
“click Save”, “press Save”, and “hit the Save button” into either a
canonical UI step or a stronger domain action such as “When I save the
invoice”.

# 6. Persona, state, and fixture model

The phrase “as a logged user with admin privileges” should not mean “run
the login test first.” It should resolve to an isolated scenario state
such as a pre-authenticated admin persona, a storage-state fixture, or a
generated user for this scenario.

Given I am signed in as an admin

// resolves conceptually to:

await world.auth.usePersona('admin');

The key distinction is that scenarios should depend on fixtures, not on
earlier scenarios. Test dependencies create cascading failures; fixture
dependencies create reproducible states.

## 6.1 Fixture examples

- Persona fixture: admin, manager, viewer, support agent.

- Data fixture: invoice draft, existing customer, cancelled
  subscription.

- Environment fixture: feature flag on/off, tenant configuration,
  payment provider sandbox.

- Session fixture: storage state, seeded cookies, API-created login
  token.

- Cleanup fixture: TTL-based data cleanup, tenant reset, generated
  entity deletion.

# 7. Ordering, dependencies, folders, and taxonomy

Nested folders are useful for human navigation, but folder order should
not be the primary execution model. A sequence such as 001-login,
002-create-customer, 003-create-invoice, 004-save-invoice looks
organized, but it creates a fragile global story. If the second test
fails, the rest of the suite becomes noisy.

A healthier model is to define scenario requirements as metadata:

Scenario depends on:

\- persona: admin

\- fixture: invoice-draft

\- app area: billing

\- feature flag: new-invoice-editor

\- tenant state: clean

rather than:

Scenario depends on:

\- another scenario having run before it

## 7.1 Suggested repository structure

features/

billing/

invoices/

save-invoice.feature

approve-invoice.feature

auth/

login/

admin-login.feature

suites/

health.p0.yml

health.p1.yml

nightly-full.yml

billing-regression.yml

catalog/

personas.yml

fixtures.yml

actions.yml

pages.yml

selectors.yml

## 7.2 Suite manifest example

suite: health.p0

description: Critical production-like health checks

selection:

includeTags:

\- tier.p0

excludeTags:

\- destructive

\- flaky

execution:

mode: parallel

maxWorkers: 20

retryPolicy: conservative

quarantineFlaky: true

## 7.3 Handling genuinely ordered flows

- Option A: one scenario with ordered steps.

- Option B: one generated Playwright test containing the entire journey.

- Option C: an explicit DAG orchestrator that marks downstream nodes as
  blocked, not failed.

A dependency graph should be rare, explicit, and visible. It should not
be smuggled into folder names or file order.

# 8. Scale model for real-time health checks

A literal sequential loop of tens of thousands of UI tests is not a
real-time health check. It is a slow-moving regression crawler. Even
optimistic math becomes prohibitive:

10,000 tests x 10 seconds = 27.8 hours

20,000 tests x 15 seconds = 83.3 hours

50,000 tests x 20 seconds = 277.8 hours

The execution model should be tiered and sampled rather than one huge
serial list.

## 8.1 Suggested health tiers

| **Tier**               | **Purpose**                                               | **Execution style**                         |
|------------------------|-----------------------------------------------------------|---------------------------------------------|
| P0 health probes       | Tiny set of critical login, navigation, read/write flows. | Constant or very frequent, highly reliable. |
| P1 critical journeys   | Business-critical paths owned by product/domain teams.    | Frequent, parallel, isolated.               |
| P2 broad regression    | Larger rolling confidence set.                            | Continuous sharded execution.               |
| P3 long-tail scenarios | Generated or user-authored breadth.                       | Nightly, opportunistic, or on demand.       |

## 8.2 Dashboard signal

- Current health of critical paths.

- Recent failure trend and first-seen timestamp.

- Failure clusters rather than isolated noisy failures.

- Affected app areas and owners.

- Blocked downstream scenarios for the rare cases where DAG journeys
  exist.

- Mean time since last successful run per scenario or scenario group.

# 9. Governance for a large spec estate

At large scale, non-technical authoring needs guardrails. Without them,
“everyone can add tests” becomes “everyone can add entropy.”

## 9.1 Required controls

- Spec linter: rejects unknown phrases, vague assertions, missing owner,
  missing tier, or missing fixture.

- Canonicalizer: converts synonyms into approved canonical steps.

- Duplicate detector: flags exact and near-duplicate scenarios.

- Ambiguity detector: fails “click Save” when multiple Save buttons are
  plausible.

- Selector validator: checks that referenced UI concepts exist in the UI
  catalog.

- Fixture validator: ensures scenario data can be created independently.

- Risk classifier: tags destructive, slow, flaky, external-dependency,
  and production-unsafe scenarios.

- Ownership requirement: every scenario has a team or domain owner.

# 10. UI and domain catalog

Selectors should live in a UI/domain catalog, not directly inside every
step. This lets the author speak in product language while the
automation layer owns locator strategy.

actions:

invoice.save:

phrases:

\- save invoice

\- save the invoice

\- click save

\- press save

page: invoice-editor

locator:

role: button

name: Save

postconditions:

\- toast: Saved

\- entityState: saved

The author writes:

When I save the invoice

The runtime executes deterministic behavior such as:

await page.getByRole('button', { name: 'Save' }).click();

await expect(page.getByText('Saved')).toBeVisible();

The author should not need to know whether a locator uses role, label,
placeholder, text, test id, or another Playwright strategy.

# 11. Runner architecture options

There are two credible paths. The right one depends on whether the
organization wants Cucumber to own execution or Playwright to own
execution.

## 11.1 Path A: Cucumber-JS runner plus Playwright library

Cucumber owns execution. Step definitions call Playwright.

- Good when Cucumber reporting and BDD semantics are central.

- Good when classic Cucumber hooks, worlds, tags, and formatters are
  important.

- Less ideal when the team wants native Playwright test lifecycle
  features as the primary execution model.

## 11.2 Path B: Gherkin compiled into Playwright Test

Playwright owns execution. Gherkin is the source input that generates or
drives Playwright tests.

- Good when Playwright fixtures, tracing, parallelism, sharding,
  retries, and reports should be first-class.

- Good when the team is comfortable treating Gherkin as compile-time
  input.

- Recommended default for the scale and health-check ambition described
  here.

# 12. Observability and failure analysis

For a continuous health system, failed tests must be explainable to
non-engineers and actionable for engineers. Observability is part of the
product, not an afterthought.

## 12.1 Failure artifact requirements

- Canonical scenario and original authored text.

- Normalized intent AST.

- Resolved selectors and domain catalog entries.

- Persona and fixture state.

- App version, build, environment, and feature flags.

- Network errors and console errors.

- Screenshot, trace, and optionally video.

- Owner, failure cluster, first-seen timestamp, and last-known-good
  timestamp.

Without traces and clustering, tens of thousands of tests will produce
alert fatigue.

# 13. Proposed core architecture

Authoring surface

\- Gherkin editor

\- autocomplete from step catalog

\- synonym suggestions

\- preview of canonical form

\- ambiguity warnings

Spec repository

\- .feature files

\- suite manifests

\- domain catalog

\- selector catalog

\- fixture catalog

\- ownership metadata

Compiler

\- parse Gherkin

\- normalize text

\- map to canonical steps

\- produce intent AST

\- validate tags, fixtures, selectors, dependencies

\- reject ambiguous specs

Execution planner

\- select scenarios by tier/risk/area

\- resolve fixtures

\- topologically sort rare DAG journeys

\- shard isolated tests

\- quarantine known flaky tests

Runner

\- Playwright execution

\- isolated browser contexts

\- storage-state personas

\- API/database fixture setup

\- cleanup and TTL

Health system

\- stream results

\- cluster failures

\- publish dashboard

\- route to owners

\- expose current health score

# 14. North-star example

Non-technical author writes:

@area.billing

@persona.admin

@tier.p1

@fixture.invoice-draft

Scenario: Admin saves changes to an invoice

Given I am signed in as an admin

And an invoice draft exists

When I save the invoice

Then the invoice is saved

And I see a saved confirmation

The compiler sees:

{

"id": "billing.invoice.save",

"persona": "admin",

"fixtures": \["invoice-draft"\],

"intents": \[

{ "type": "auth.usePersona", "persona": "admin" },

{ "type": "fixture.ensure", "name": "invoice-draft" },

{ "type": "domainAction", "name": "invoice.save" },

{ "type": "domainAssert", "name": "invoice.saved" },

{ "type": "uiAssert", "kind": "textVisible", "text": "Saved" }

\]

}

The runtime executes:

await auth.usePersona('admin');

const invoice = await fixtures.ensure('invoice-draft');

await pages.invoiceEditor.open(invoice.id);

await actions.invoice.save();

await assertions.invoice.isSaved(invoice.id);

await expect(page.getByText('Saved')).toBeVisible();

This is healthier than directly translating arbitrary prose into
Playwright code.

# 15. Final recommendation

Build this as a spec compiler and health orchestration platform. The
riskiest parts of the initial concept are the sequential dependency idea
and the expectation that lexical analysis alone can safely infer UI
automation. The strongest version is a controlled Gherkin authoring
system backed by a typed domain catalog, deterministic Playwright
execution, fixture-based state injection, and a scheduler that treats
the suite as a continuously sampled health graph rather than a single
ordered list.

# Appendix A. Feedback and concern register

Use this appendix to capture concerns in any order. Concerns can later
be integrated into body sections without losing context.

| **ID** | **Status** | **Concern**                                                                                                                                                     | **Category**                    | **Touched sections** | **Resolution / next integration**                                                                                                 | **Notes**                                                                                  |
|--------|------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------|---------------------------------|----------------------|-----------------------------------------------------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------|
| C-001  | Open       | Baseline document created from the initial strategic response. Future feedback should be added here before or while revising the body.                          | Document process                | All                  | Use as the seed concern register.                                                                                                 | No user concern has been added yet.                                                        |
| C-002  | Integrated | Clarify that the executive verdict accepts Gherkin limitations and relies on a subtle DSL/taxonomy layered over Gherkin rather than arbitrary natural language. | Controlled language; DSL design | 1; 4                 | Updated the executive verdict and added section 4.4 explaining Gherkin extension points and where project vocabulary should live. | User asked whether Gherkin offers a built-in way to extend vocabulary or lexical behavior. |

# Appendix B. Open decision register

| **ID** | **Decision needed**                                              | **Current recommendation**                                                                                                                                        | **Alternatives**                                                                                        | **Status**                                   |
|--------|------------------------------------------------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------|---------------------------------------------------------------------------------------------------------|----------------------------------------------|
| D-001  | Who owns execution: Cucumber-JS or Playwright Test?              | Prefer Playwright Test as execution engine for scale.                                                                                                             | Cucumber-JS runner; hybrid adapter.                                                                     | Open                                         |
| D-002  | How constrained should the authoring language be?                | Constrained DSL with synonym normalization and a limited taxonomy of personas, entities, states, pages, controls, and actions.                                    | Free-form NL; strict templates only; custom Gherkin dialect fork.                                       | Open                                         |
| D-003  | How should ordered journeys be represented?                      | Rare explicit DAG or single scenario journey.                                                                                                                     | Folder/file order; external orchestrator only.                                                          | Open                                         |
| D-004  | How should fixtures be created and cleaned up?                   | Fixture services with TTL and isolated scenario state.                                                                                                            | Run previous tests; shared environment setup.                                                           | Open                                         |
| D-005  | Where should selector/domain catalogs live?                      | Versioned repository catalog close to tests.                                                                                                                      | Generated from app metadata; separate service.                                                          | Open                                         |
| D-006  | How are duplicate and near-duplicate specs managed?              | Spec linter and duplicate detector.                                                                                                                               | Manual review only.                                                                                     | Open                                         |
| D-007  | Should project vocabulary extend Gherkin itself or sit above it? | Keep Gherkin syntax intact; implement vocabulary through step definitions, custom parameter types, data tables, tags, catalogs, and linter/canonicalizer tooling. | Fork/patch Gherkin dialects; invent custom keywords; pre-process non-Gherkin files into .feature files. | Recommended / open for implementation detail |

# Appendix C. Change log

| **Version** | **Date**   | **Change summary**                                                                                                           | **Changed sections**                           | **Reason**                                                                                    |
|-------------|------------|------------------------------------------------------------------------------------------------------------------------------|------------------------------------------------|-----------------------------------------------------------------------------------------------|
| 0.1         | 2026-05-26 | Created baseline living document from the initial strategic response and added appendices for non-linear feedback.           | All; Appendices A-C                            | User asked to persist the document and support future non-sequential feedback.                |
| 0.2         | 2026-05-26 | Integrated feedback on the executive verdict and clarified whether Gherkin has built-in vocabulary/lexical extension points. | 1; 4.4; Appendices A-C; Appendix D; Appendix E | User confirmed the controlled DSL direction and asked how Gherkin vocabulary can be extended. |

# Appendix D. Reference links

These are the source families that informed the baseline strategy. They
are included as practical references for future implementation research,
not as final implementation choices.

- Playwright locators:
  [<u>https://playwright.dev/docs/locators</u>](https://playwright.dev/docs/locators)

- Playwright authentication:
  [<u>https://playwright.dev/docs/auth</u>](https://playwright.dev/docs/auth)

- Playwright parallelism:
  [<u>https://playwright.dev/docs/test-parallel</u>](https://playwright.dev/docs/test-parallel)

- Playwright trace viewer:
  [<u>https://playwright.dev/docs/trace-viewer</u>](https://playwright.dev/docs/trace-viewer)

- Cucumber Gherkin reference:
  [<u>https://cucumber.io/docs/gherkin/reference/</u>](https://cucumber.io/docs/gherkin/reference/)

- Cucumber better Gherkin guidance:
  [<u>https://cucumber.io/docs/bdd/better-gherkin/</u>](https://cucumber.io/docs/bdd/better-gherkin/)

- Cucumber tags and API guidance:
  [<u>https://cucumber.io/docs/cucumber/api/</u>](https://cucumber.io/docs/cucumber/api/)

- Cucumber anti-patterns:
  [<u>https://cucumber.io/docs/guides/anti-patterns/</u>](https://cucumber.io/docs/guides/anti-patterns/)

- Cucumber Expressions:
  [<u>https://github.com/cucumber/cucumber-expressions</u>](https://github.com/cucumber/cucumber-expressions)

- Cucumber-JS World documentation:
  [<u>https://github.com/cucumber/cucumber-js/blob/main/docs/support_files/world.md</u>](https://github.com/cucumber/cucumber-js/blob/main/docs/support_files/world.md)

- Cucumber-JS parallel execution:
  [<u>https://github.com/cucumber/cucumber-js/blob/main/docs/parallel.md</u>](https://github.com/cucumber/cucumber-js/blob/main/docs/parallel.md)

- Cucumber-JS formatters:
  [<u>https://github.com/cucumber/cucumber-js/blob/main/docs/formatters.md</u>](https://github.com/cucumber/cucumber-js/blob/main/docs/formatters.md)

- playwright-bdd project:
  [<u>https://github.com/vitalets/playwright-bdd</u>](https://github.com/vitalets/playwright-bdd)

- Cucumber Gherkin localization:
  https://cucumber.io/docs/gherkin/languages/

- Cucumber step definitions:
  https://cucumber.io/docs/cucumber/step-definitions/

- Cucumber configuration / parameter types, data tables, doc strings:
  https://cucumber.io/docs/cucumber/configuration/

- Cucumber-JS support file API / defineParameterType:
  https://github.com/cucumber/cucumber-js/blob/main/docs/support_files/api_reference.md

# Appendix E. Glossary

| **Term**                   | **Working meaning in this document**                                                                                                                                                                  |
|----------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Canonical step             | The approved normalized wording or intent that the runtime understands.                                                                                                                               |
| Controlled language        | A constrained subset of natural language supported by autocomplete, linting, and examples.                                                                                                            |
| Domain action              | A business-level action such as saving an invoice, not merely clicking a UI control.                                                                                                                  |
| Fixture                    | A reproducible precondition such as an authenticated persona or seeded entity.                                                                                                                        |
| Health probe               | A small, reliable scenario used to monitor the live health of critical paths.                                                                                                                         |
| Intent AST                 | A typed intermediate representation of what the scenario means.                                                                                                                                       |
| Quarantine                 | A mechanism for isolating flaky or noisy tests from health signals while retaining visibility.                                                                                                        |
| Gherkin structural keyword | A reserved keyword such as Feature, Scenario, Given, When, Then, And, But, Background, or Examples. These structure the feature file and are not the right place for application-specific vocabulary. |
| Cucumber Expression        | A readable expression syntax used by step definitions to match step text and capture typed parameters.                                                                                                |
| Custom parameter type      | A Cucumber extension point that maps a matched phrase such as admin, invoice, or archived into a typed domain value used by glue code.                                                                |
| DSL taxonomy               | The bounded project vocabulary of personas, entities, actions, states, pages, fields, and controls that non-technical authors may use.                                                                |
