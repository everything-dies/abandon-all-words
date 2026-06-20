# What this is about

This library is a Vite plugin that transforms human-written prompts into Playwright test cases. It
uses an LLM fine-tuned specifically for this purpose, combined with libraries specialized in
instruction parsing, to convert natural-language testing intentions into executable browser tests.
It is designed to integrate with surrounding development and testing tools, including MSW.

The goal is to empower the people who understand the business rules, product specifications, edge
cases, and expected user behavior most deeply to define usage plans and diverse user journeys
themselves. These descriptions become part of a shared knowledge base: an ultra-explicit manual that
documents how the application should behave across scenarios, variations, and functional
expectations, while also enabling automated verification of everything described there.

At the same time, this approach avoids placing additional demands on the development team to
manually translate every requirement into test code. Tests written by the same people who
implemented a feature can also suffer from inherent bias: developers often test what they know they
built, rather than every way the feature might be used, misunderstood, combined with other flows, or
broken by future changes. This limits the confidence those tests can provide when significant
refactoring, redesign, or architectural changes are required.

AI-generated test code alone does not fully solve this problem either. During development, generated
code is frequently modified, rewritten, or discarded across iterations, which means the original
intent behind a test can easily become diluted or lost. By keeping the source of truth in
natural-language Markdown files, the system preserves the human reasoning, product expectations, and
business context behind each test case.

Consequently, anyone involved in shaping the product—project managers, product owners, designers,
developers, QA engineers, support teams, or domain experts—is welcome to describe and document
specific routines from their own perspective and experience. This also aligns naturally with
agent-based workflows, since the input is plain human language written in Markdown and can therefore
be read, extended, challenged, and maintained by both humans and AI agents.

Philosophically, this can be viewed as a second generation of Gherkin: a broader, more expressive
approach with an expanded vocabulary, designed for intensive use in testing UI behavior, visual
aspects, interaction flows, and product-specific expectations, without requiring every new test case
added to the codebase to be manually implemented in code.

# Why this exists

Modern applications often have far more expected behavior than their automated test suites actually
describe. Many business rules live in tickets, design discussions, product meetings, Slack threads,
QA notes, support conversations, or in the heads of people who understand the product deeply. Even
when these rules are eventually translated into tests, that translation usually depends on
developers or QA engineers manually turning human expectations into code.

This creates several problems.

First, the people who best understand the product are not always the people writing the tests.
Product owners, designers, support teams, QA specialists, and domain experts may know exactly how a
feature should behave, but they often cannot directly encode that knowledge into the test suite.

Second, automated tests tend to reflect implementation knowledge. Developers naturally test the
paths they know, the assumptions they made, and the cases they considered while building the
feature. This is useful, but it can also create blind spots. The resulting tests may confirm that
the implementation behaves as expected from the developer’s perspective, while missing scenarios
that matter from a user, business, or product perspective.

Third, documentation and verification are usually separated. Markdown documents, product specs, user
stories, and acceptance criteria describe intent, while Playwright tests verify behavior. Over time,
these two sources drift apart. The documentation may become stale, the tests may become hard to
understand, and the original reasoning behind a scenario may disappear.

These concerns are not only theoretical. Practical experience and academic research both suggest
that software requirements become more reliable when the people who understand the product, business
rules, user expectations, and operational edge cases are involved directly in defining what should
be verified. Existing practices such as Acceptance Test-Driven Development, Specification by
Example, and Behaviour-Driven Development are relevant here not because this library tries to
reproduce them, but because they demonstrate the value of turning stakeholder knowledge into
concrete, reviewable, and eventually executable examples.

In one industrial case study, product owners began writing acceptance tests in Gherkin. After that
shift, the team reported less rework, near-zero defects on new greenfield code after several months,
and a reduction of the overall defect rate to 4% by the end of a nine-month period. Other research
points in the same direction: executable acceptance tests can help communicate domain knowledge to
developers, shared examples can create a common language between stakeholders and implementation
teams, and empirical studies report improvements in collaboration, requirement clarity, requirement
tracking, and artifact reuse.

The lesson is that product knowledge should remain present, explicit, and reviewable throughout the
verification process. This library exists to reduce exactly that gap by allowing stakeholders to
describe the behaviors, routines, scenarios, exceptions, UI interactions, and expectations they care
about before that knowledge is compressed into implementation-specific test code.

Its purpose is to make human-readable product knowledge directly useful for automated testing.
Instead of treating documentation as passive text and tests as separate code, the library treats
Markdown as an executable source of intent. The same document that explains how the application
should behave can also become the foundation for generated Playwright tests.

The long-term goal is not only to make test creation faster. The deeper goal is to make product
understanding more explicit, more collaborative, and more verifiable.

# Product thesis

TODO: State the one-sentence thesis for the project.

TODO: Define the core promise in concrete terms: what can a user write, what does the plugin
generate, and what level of confidence should they gain from the result?

TODO: Define the minimum credible version of this promise. This should be narrow enough to build
first, but complete enough to prove the concept.

# Usage and first configuration

The first user-facing shape should be installable as a development dependency inside a consuming
application:

```shell
yarn add --dev @everything-dies/abandon-all-words
```

The consuming application should then expose a script for the workflow it wants to run. For the
end-to-intent testing workflow, the first proposed script shape is:

```json
{
  "scripts": {
    "test:e2i": "aaw --config=.aaw/e2i.json"
  }
}
```

The configuration file should start small. At this stage, it only needs to identify where the
glossary lives and where human-authored specs live:

```json
{
  "glossary": "some/path/to/customer/business-logic/definitions",
  "specs": "some/path/to/customer/human-specs"
}
```

The glossary is the first vocabulary source. The `specs` directory is the first executable source of
human intent. For now, the source language should be defined before the final test generation
contract or runner behavior, because the authoring ergonomics determine whether the library is worth
using.

## Glossary-first setup

The glossary is the first source of product meaning. It gives the compiler, LLM, and reviewing
humans a shared language before any browser action is generated.

The `glossary` setting points to a directory of human-maintained Markdown files. Those files should
be written for product owners, product managers, QA specialists, support teams, designers,
operations teams, and domain experts. They should not require knowledge of Playwright, selectors,
endpoints, TypeScript, MSW, Vite, or application internals.

The minimum useful glossary entry should be plain Markdown:

```md
# Delivery Fee

Fee paid by the customer for delivery.

Aliases: Delivery Fee, DF, delivery cost, Delivery Fee component

## Meaning

Delivery Fee is one of the base pricing components. It defines what the customer pays for delivery
before other discounts, surcharges, incentives, or add-on components are considered.

## Relationships

- Kind of [Base Component](../core/base-component.md): Delivery Fee is one of the core pricing
  values that a pricing setup must usually resolve.
- Has variant [Distance Based Delivery Fee](distance-based-delivery-fee.md): a Delivery Fee that
  changes by distance or travel time.
- Compared with [Standard Fee](../pricing-logic/standard-fee.md): the non-incentivized Delivery Fee
  used to show discounts.
- Adjusted by [Campaign](../assignments/campaign.md): a campaign can temporarily reduce or override
  Delivery Fee.

## Spec-writing notes

- Say whether the expected value is the final Delivery Fee the customer pays or the non-discounted
  fee used for comparison.
- If distance matters, specify the distance or travel time tier.
```

This shape is intentionally not frontmatter-driven. There is no required `id`, `kind`, endpoint
list, selector list, fixture list, or generated-code hint. Stable identity can be derived later from
the file path and heading, and richer machine metadata can be generated from the Markdown rather
than forced onto non-developer maintainers.

The glossary should describe product language, not implementation bindings. Technical mappings
belong in separate assistive files maintained by developers or agents. For example:

- Glossary Markdown explains what "Delivery Fee" means, which terms are aliases, and how it relates
  to campaigns, incentives, and standard fees.
- Assistive files can later map "Delivery Fee" to selectors, API responses, fixtures, MSW handlers,
  validation endpoints, or page-object helpers.
- Generated indexes can later derive stable keys, aliases, backlinks, and concept graphs from
  Markdown headings, paths, aliases, and links.

This separation lets the glossary remain safe for nontechnical contributors while still giving the
system enough structure to build useful retrieval context and intermediate state.

## Relationship dialect

Glossary relationships should describe business semantics, not storage shape. The relationship is
directional from the current glossary entry to the linked entry, and each bullet should explain why
the link matters in product language.

Recommended shape:

```md
## Relationships

- <Relation> [Linked Concept](relative-path.md): why the relationship matters.
```

Useful relation labels include:

- `Kind of`: the current concept is a business subtype or specialized form of the linked concept.
- `Has variant`: the linked concept is a named business variant of the current concept.
- `Part of`: the current concept is one piece of the linked concept.
- `Contains`: the current concept is made from, or groups, the linked concept.
- `Targets`: the current concept applies to the linked concept as an audience, vendor set, customer
  group, location, or condition.
- `Applies to`: the current concept is meant for the linked audience, status, or context.
- `Applies through`: the linked concept is the mechanism that makes the current concept active.
- `Applies when`: the linked concept is a condition for the current concept.
- `Requires`: the current concept needs the linked concept as business input or context.
- `Provides`: the current concept supplies the linked concept.
- `Provided by`: the linked concept supplies the current concept.
- `Used by`: the linked concept commonly uses the current concept.
- `Calculated from`: the current concept's value is derived from the linked concept.
- `Adjusts`: the current concept changes the linked concept's value.
- `Adjusted by`: the linked concept changes the current concept's value.
- `Overrides`: the current concept replaces the linked concept when both are active.
- `Overridden by`: the linked concept can replace the current concept.
- `Excludes`: the current concept removes the linked concept from a final outcome.
- `Has priority over`: the current concept wins over the linked concept in business resolution.
- `Orders`: the current concept defines the linked concept's place in priority or resolution order.
- `Ordered by`: the linked concept defines priority or resolution order for the current concept.
- `Resolved by`: the linked concept determines the current concept's final business outcome.
- `Resolved into`: the linked concept is the final business result of resolving the current concept.
- `Filled by`: the linked concept supplies missing parts of the current concept.
- `Falls back to`: the current concept uses the linked concept when no stronger business rule
  applies.
- `Compared with`: the linked concept is used as a baseline, control, or before/after reference.
- `Funded by`: the linked concept describes who pays for the current concept.
- `Competes with`: the current and linked concepts can both apply, and business resolution decides
  which one contributes.
- `Can combine with`: the current and linked concepts can both contribute when the business rules
  allow it.
- `Shown in`: the current concept appears in the linked validation, reporting, or review surface.
- `Shows`: the current concept displays or exposes the linked concept.
- `Related to`: use only when the relationship is genuinely broad or still unknown.

The dialect should stay small and ordinary. A domain team may add a new relation label when the
business meaning is clear, but it should avoid implementation-coupled wording such as "foreign key",
"table", "DTO", "resolver", "endpoint", "selector", or "page object". Terms like `belongs to` and
`has many` are useful analogies, but the glossary should prefer durable product meaning such as
`Kind of`, `Part of`, `Contains`, `Targets`, `Overrides`, and `Has priority over`.

One linked concept per bullet is preferred. Multiple links are acceptable only when the same
relation and explanation apply to all of them.

## Configuration inheritance

Configuration should be composable across a tree of source documents. A configuration inherits from
its nearest ancestors recursively, walking upward to the root and merging values declared along that
path. A value explicitly declared closer to the current node overrides the inherited value for that
node.

In practice, this means a repository can define broad defaults once and then narrow them for a
product area, feature area, market, business domain, or test workflow.

Example structure:

```txt
.aaw/e2i.json
docs/
  pricing/
    .aaw/e2i.json
    glossary/
      components/
        delivery-fee.md
    specs/
      checkout-pricing.md
  subscriptions/
    .aaw/e2i.json
    glossary/
    specs/
```

The effective configuration for `docs/pricing/specs/checkout-pricing.md` is built by merging the
root configuration with the nearest configuration files on the path to that spec. This allows common
settings to live at the root while pricing-specific glossary paths or strictness settings live
closer to the pricing documents.

For the glossary slice, this inheritance matters because teams may want:

- a shared company glossary at the root;
- a product-line glossary for broad product language;
- a feature-area glossary for terms that only make sense in one domain;
- a local glossary override for a market, vertical, experiment type, or regulatory variant.

The first implementation should keep inheritance simple and explainable:

- Object values merge recursively.
- Scalar values such as strings, booleans, and numbers override inherited values.
- Arrays should be treated cautiously. The default should be replacement unless a future
  configuration option explicitly declares append semantics.
- Relative paths resolve from the configuration file that declares them.
- The final effective configuration should be inspectable for debugging.

The system should reject ambiguous path inheritance rather than silently guessing. If two inherited
glossary roots define the same term heading or alias in a conflicting way, the compiler should
surface that conflict as a glossary ambiguity and ask for a human decision.

# Target users and roles

TODO: Describe the primary users who write natural-language test intent.

TODO: Describe the developers or agents who review, debug, and maintain the generated tests.

TODO: Describe how product owners, designers, QA engineers, support teams, domain experts, and
developers each participate in the workflow.

TODO: Identify which users are expected to understand Playwright, MSW, TypeScript, Vite, or project
internals, and which users should not need that knowledge.

# Core workflow

TODO: Describe the happy path from a human-authored Markdown file to a passing Playwright test.

Suggested stages:

1. A human or agent writes a Markdown scenario.
2. The plugin discovers the scenario.
3. The plugin parses the intent and extracts structured instructions.
4. The LLM converts the structured intent into a test plan or test implementation.
5. The generated Playwright test is written, cached, or exposed to the test runner.
6. The test runner executes the generated test.
7. Failures are reported back in a way that preserves the original human intent.

TODO: Describe how the workflow changes when the generated test is wrong, incomplete, flaky, or
ambiguous.

# Source documents

For the glossary slice, the accepted source format is Markdown.

Glossary files live under the directory declared by the `glossary` setting in the active
configuration. The exact folder structure under that directory is owned by the consuming application
and should reflect the knowledge boundaries of the people maintaining it.

One glossary Markdown file should describe one product concept. The file path and first heading
together provide the human identity of the concept. A generated index can later derive stable keys
from those values, but the human-authored file should not require an explicit ID.

The first version should not require frontmatter. A glossary file may use headings, paragraphs,
bullet lists, aliases, examples, and Markdown links. The recommended sections are:

- A level-one heading with the concept name.
- A short definition immediately after the heading.
- An `Aliases:` line for alternate names, acronyms, and common phrases.
- A `Meaning` section for product explanation.
- A `Relationships` section with Markdown links and small business-language relation labels.
- A `Spec-writing notes` section for guidance on how humans should mention the concept in specs.

Glossary files should not contain implementation details such as selectors, endpoints, database
fields, fixture factories, Playwright locators, or MSW handlers. Those belong in separate assistive
files and generated metadata.

## Human-authored specs

Human-authored specs should also be Markdown. The current exploratory shape is validated through the
DPS corpus in `.lab/dps/specs`.

Executable statements should be written as Markdown list items:

```md
# Create a flat Delivery Fee component

- Given there are no Delivery Fee components named "Sample Flat DF".
- And saving a Delivery Fee component succeeds.
- When I create a flat Delivery Fee component named "Sample Flat DF" with Delivery Fee "2.50".
- Then I see that the Delivery Fee component was saved.
- And the Delivery Fee component list contains "Sample Flat DF".
```

The list-item shape is not cosmetic. It preserves stable statement boundaries after Markdown
formatting, gives each executable sentence a source anchor, and prevents Prettier from merging
consecutive prose lines into one paragraph.

A spec file may contain one or more scenarios. The first level-one heading names the file-level
journey or suite. Lower headings may name different scenario variants, abstraction levels, or
negative paths:

```md
# Create a flat Delivery Fee component

## Intent-Level Scenario

- Given ...
- When ...
- Then ...

## Workflow-Level Scenario

- Given ...
- When ...
- And ...
- Then ...
```

This distinction is important:

- Intent-level specs describe the business action directly, such as creating a flat Delivery Fee
  component.
- Workflow-level specs describe the visible user journey through the UI, such as opening Price
  Schemes, choosing Components, choosing Delivery Fee, filling fields, saving, and handling a
  comment prompt.

Both levels should be first-class. Intent-level specs are easier for non-technical authors and can
expand through macros or known workflows. Workflow-level specs are necessary when the UI path itself
is the behavior under test.

Spec Markdown should still avoid implementation bindings. It may name visible product concepts,
business states, operation outcomes, files, dates, money, distances, durations, rows, variants, and
expected results. It should not name CSS selectors, endpoint paths, response fixture files, database
tables, reducers, page-object methods, or Playwright locators.

The first source shape should support:

- Context files or inherited context statements for environment, persona, safety, active entity,
  market, namespace, feature flags, and default fixture policy.
- State setup statements such as `there are no Delivery Fee components named "Sample Flat DF"`.
- Domain operation outcome statements such as `saving a Delivery Fee component succeeds`.
- Sequenced outcomes such as
  `the first attempt to save a Delivery Fee component fails because DPS is temporarily unavailable`
  followed by `every later attempt to save that Delivery Fee component succeeds`.
- User actions such as open, choose, create, fill, select, check, toggle, add, remove, reorder,
  download, upload, calculate, save, cancel, retry, and inspect.
- Assertions such as visible notifications, table/list contents, record details, ordering,
  calculated output, JSON details, rejection reasons, and relationship outcomes.
- Negative and resilience paths even when the source product manual only documents happy paths.

# Prompt language

The human-facing language should be plain Markdown with a small executable statement dialect inside
list items. It can borrow the readability of Given/When/Then without requiring valid Gherkin syntax
or Cucumber semantics.

The statement dialect should be vocabulary-driven rather than implementation-driven. The glossary
defines product terms and relationships; the parser and normalizer resolve each statement into typed
intent, state, action, assertion, relationship, or operation outcome nodes.

The smallest useful vocabulary is not only a list of verbs. It must cover the roles a product term
can play in a sentence. DPS shows why: the same phrase, such as "Delivery Fee", may be a component,
field, option, table, list, override target, calculated output, or assignment result depending on
the sentence.

The first vocabulary capability set should include:

- Context: persona, environment, permission, active Global Entity, market, namespace, production
  safety, and explicit overrides.
- State: empty collections, existing records, seeded records, generated names, scenario-local state,
  fixtures, inline tables, linked files, and CSV/JSON data.
- Domain operations: save, load, calculate, upload, import, retry, reject, succeed, fail
  temporarily, fail permanently, and reflect current state.
- UI actions: open, choose, create, edit, delete, fill, clear, select, check, uncheck, toggle, add,
  remove, reorder, search, filter, download, upload, inspect, save, cancel, and retry.
- Repeated structures: intervals, thresholds, filters, target groups, experiment variants, component
  slots, priority lists, and CSV rows.
- Conditions: `if condition is active`, `if All Day is off`, customer location, time recurrence,
  HVA, customer attributes, subscriber status, delivery type, payment method, and vendor filters.
- Optional behavior: optional priority, optional parent verticals, optional target groups, optional
  parameters, and skip/fixture policies for optional steps.
- Assertions: notification appears, validation appears, list/table contains, row has values, order
  persists, output shows a fee, JSON details are available, upload is rejected with a reason, and a
  relationship outcome holds.
- Relationships: overrides, falls back to, has priority over, applies to, targets, funded by,
  resolved into, filled by, and shown in.

The parser should not treat vocabulary recognition as success by itself. A term is only useful when
it can be resolved into the role required by the sentence and then into a typed node. Ambiguous
terms should produce compile-time diagnostics with candidate roles and suggested glossary fixes.

The source product manual should be used as a vocabulary pressure corpus. Each manual-derived
journey should test:

- Whether important terms and aliases are recognized.
- Whether terms resolve into the correct role for the sentence shape.
- Whether relationships from the glossary help explain business assertions.
- Whether unsupported or ambiguous phrases fail with useful diagnostics.
- Whether teams can extend vocabulary locally without changing AAW core.

Terms that describe product meaning belong in glossary Markdown or spec Markdown. Terms that
describe execution belong in assistive technical files. For example, `Delivery Fee`, `Campaign`,
`Automatic Scheme Assignment`, `DPS Validator`, `first attempt fails`, and
`every later attempt succeeds` are product/spec language. Endpoint paths, response fixture names,
selectors, MSW handler names, Playwright locators, and route adapters are implementation details.

# Generated artifacts

TODO: Define exactly what the plugin generates.

Candidate outputs:

- Playwright test files
- Test fixtures
- Page-object helpers
- MSW handlers
- Test data builders
- Traceability metadata
- Debug reports
- Intermediate structured plans

TODO: Define which artifacts are committed to source control and which are ephemeral build output.

TODO: Define how generated artifacts link back to the original Markdown lines or sections.

TODO: Define what must remain stable so generated code can be reviewed meaningfully across runs.

# Public APIs

TODO: Insert the public API surfaces when available.

Candidate API surfaces:

- Vite plugin API
- Configuration object
- CLI commands
- Programmatic compiler API
- Test-runner integration API
- MSW integration API
- LLM provider API
- Cache API
- Reporter API
- Debugging API

For each API, capture:

- Purpose
- Call site
- Input contract
- Output contract
- Error contract
- Stability level
- Example usage

# Handshakes and integration contracts

TODO: Insert the system handshakes when available.

Candidate handshakes:

- Markdown discovery to parser
- Parser to instruction model
- Instruction model to LLM prompt builder
- LLM response to generated test compiler
- Generated test compiler to Vite module graph
- Vite plugin to Playwright runner
- Test runtime to MSW
- Test runtime to browser context
- Failure reporter to source Markdown
- Cache layer to source hash
- Agent workflow to documentation updates

For each handshake, capture:

- Producer
- Consumer
- Data exchanged
- Timing
- Ownership
- Failure behavior
- Retry behavior
- Observability hooks

# Architecture boundaries

TODO: Define the major modules and what each owns.

Candidate boundaries:

- Source discovery
- Markdown parsing
- Instruction normalization
- Prompt construction
- LLM invocation
- Structured response validation
- Test generation
- Vite integration
- Playwright runtime integration
- MSW integration
- Diagnostics and reporting
- Caching

TODO: Define which modules are pure and testable without browser, network, Vite, or LLM access.

TODO: Define which modules are adapters around external tools.

# Determinism and reviewability

TODO: Define how the system keeps generated tests stable across runs.

TODO: Define where nondeterminism is acceptable and how it is surfaced.

TODO: Define how generated output can be diffed, reviewed, and trusted.

TODO: Define whether users can pin model versions, prompt versions, parser versions, or generation
strategy versions.

# Failure model

TODO: Define expected failure categories.

Candidate categories:

- Invalid Markdown
- Ambiguous intent
- Unsupported instruction
- Missing fixture
- Missing selector
- LLM refusal or malformed output
- Generated code type error
- Playwright runtime failure
- MSW mismatch
- Visual mismatch
- Flaky timing
- Product behavior regression

TODO: Define how each category is detected, reported, retried, or escalated to a human.

# Security, privacy, and data handling

TODO: Define what source content may be sent to an LLM provider.

TODO: Define how secrets, environment variables, access tokens, user data, fixtures, screenshots,
traces, and network payloads are handled.

TODO: Define redaction, allowlist, denylist, and local-only modes.

TODO: Define whether the plugin supports enterprise or self-hosted model providers.

# Configuration

The minimum configuration needed for the glossary-first slice is:

```json
{
  "glossary": "some/path/to/customer/business-logic/definitions",
  "specs": "some/path/to/customer/human-specs"
}
```

`glossary` is active in this slice. It points to a directory of human-maintained Markdown concept
files.

`specs` points to a directory of human-authored Markdown specs. Specs should use headings for
journeys and scenario variants, and Markdown list items for executable statements. This keeps
statement boundaries stable after formatting and gives the compiler source anchors for diagnostics,
generated artifacts, and failure reports.

Configuration files should support inheritance. The effective configuration for a source node is
built by walking from the root toward that node, merging configuration files found along the path,
and letting nearer declarations override inherited values.

Relative paths should resolve from the configuration file that declared them. This keeps nested
product areas portable and avoids requiring every local configuration to know the repository root
layout.

Candidate options:

- Source document globs
- Glossary root
- Output directory
- Generation mode
- LLM provider
- Model
- Prompt profile
- Cache directory
- Playwright project selection
- MSW mode
- Fixture locations
- Selector strategy
- Reporter configuration
- Strictness level

For the glossary slice, defaults should be conservative:

- Markdown is the only accepted glossary format.
- Missing glossary directory is a configuration error.
- Duplicate headings or aliases across the effective glossary are ambiguity errors unless the
  conflict is explicitly resolved.
- Technical bindings are not read from glossary Markdown.
- The effective merged configuration should be printable for debugging.

For the first specs slice, defaults should also be conservative:

- Markdown is the only accepted spec format.
- Missing specs directory is a configuration error when spec execution is requested.
- Executable statements are discovered from Markdown list items, not from arbitrary prose
  paragraphs.
- Headings, statement text, file paths, and line numbers are preserved as source anchors.
- Context files and inherited configuration may supply persona, market, namespace, safety, fixture
  policy, and feature-flag defaults.
- Intent-level and workflow-level scenarios are both valid source forms.
- Specs may describe product state, visible actions, business outcomes, operation failures, retries,
  calculations, uploads, downloads, filtering, ordering, and assertions.
- Specs must not require endpoint paths, selectors, fixture filenames, MSW handler names, database
  tables, reducers, or Playwright locators.
- Manual-derived journeys should be accepted as vocabulary pressure tests even when they cannot yet
  be fully executed.
- Ambiguous terms, unsupported sentence shapes, and missing technical bindings should fail with
  actionable diagnostics rather than silently generating weak tests.

TODO: Define defaults carefully for spec discovery, generation, test output, caching, model
selection, and runner integration.

# Developer and agent workflow

TODO: Define how humans and agents collaborate on the documents.

TODO: Define which files agents are allowed to edit directly and which files require human review.

TODO: Define the expected loop for an agent:

1. Read context and ADRs.
2. Read relevant source Markdown.
3. Generate or update implementation.
4. Run focused checks.
5. Update docs when terminology or decisions change.
6. Report unresolved questions.

TODO: Define how work should be divided across multiple agents without duplicating effort or
producing incompatible APIs.

# Testing strategy for this library

TODO: Define how this plugin tests itself.

Candidate test layers:

- Parser unit tests
- Instruction model validation tests
- Prompt snapshot tests
- LLM response contract tests
- Test generation snapshot tests
- Vite plugin integration tests
- Playwright fixture tests
- MSW integration tests
- End-to-end generated test execution
- Golden Markdown scenario corpus

TODO: Define which checks must run without network access or paid model calls.

# MVP scope

TODO: Define the first usable version.

For the MVP, decide:

- Supported Markdown shape
- Supported browser actions
- Supported assertions
- Supported mock data model
- Supported Playwright features
- Whether generation happens at build time, test time, or explicitly through a CLI
- Whether generated tests are committed or transient
- How failures are reported
- What is intentionally out of scope

# Non-goals

TODO: Define what this project explicitly will not do.

Candidate non-goals:

- Replacing all hand-written tests
- Guaranteeing correct tests from vague requirements
- Supporting every Playwright feature in version one
- Building a full requirements-management platform
- Replacing product discovery, QA judgment, or code review

# Constraints and assumptions

TODO: Capture known constraints.

Candidate constraints:

- Vite as the first integration target
- Playwright as the first browser automation target
- MSW as the first network mocking target
- TypeScript as the implementation language
- Markdown as the source of human intent
- LLM availability, latency, and cost
- CI compatibility
- Offline or deterministic test requirements

# Open questions for grilling

TODO: Maintain this as the question queue for `/grill-with-docs`.

Initial questions:

1. What is the smallest natural-language scenario that should compile into a useful Playwright test?
2. Who is the first target author: product, QA, developer, designer, support, or agent?
3. Is the Markdown source meant to be executable specification, product documentation, or both
   equally?
4. Should generated tests be committed, generated on demand, or hidden behind the Vite plugin module
   graph?
5. What is the first integration handshake that must be absolutely correct?
6. Which output is the source of truth when Markdown intent and generated code disagree?
7. What level of ambiguity should the system reject instead of guessing?
8. How much Playwright knowledge should leak into the prompt language?
9. What does the system do when the product lacks stable selectors?
10. What is the first demo app or fixture app that proves the idea?

# ADR candidates

TODO: Convert these into ADRs only after the decision is real, costly to reverse, surprising without
context, and based on a trade-off.

Candidate decisions:

- Markdown as executable source of intent
- Vite plugin as the first integration surface
- Playwright as the first generated test target
- MSW as the first mock integration
- Generated code committed versus ephemeral
- LLM provider abstraction versus one provider first
- Strict structured intermediate representation before code generation
- Local deterministic mode for CI

# Roadmap slices

TODO: Break implementation into independently buildable slices for multiple agents.

Candidate slices:

1. Documentation and glossary foundation.
2. Markdown scenario parser.
3. Instruction intermediate representation.
4. Prompt builder and response schema.
5. Generated Playwright code compiler.
6. Vite plugin integration.
7. Playwright execution harness.
8. MSW integration.
9. Diagnostics and traceability.
10. Cache and determinism layer.
11. Golden scenario corpus.
12. Demo application.

For each slice, capture:

- Goal
- Inputs
- Outputs
- Owned files
- Public contract touched
- Tests required
- Dependencies on other slices
- Handoff notes for another agent
