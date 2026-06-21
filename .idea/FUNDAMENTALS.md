# What this is about

This library is a Vite plugin that transforms human-written Markdown specs into executable testing
behavior. It uses deterministic source analysis, bounded LLM assistance, and consumer-owned intent
handlers to convert natural-language testing intentions into browser interactions, mocked network
behavior, assertions, and diagnostics. It is designed to integrate with surrounding development and
testing tools, including Playwright and MSW.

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

Philosophically, this should not be a Gherkin dialect. It is a Markdown-native intent language:
human documents remain the source of product meaning, deterministic artifacts preserve source
structure, LLMs help normalize varied human phrasing, and consumer-owned handlers decide how
accepted intents become Playwright actions, MSW behavior, fixture setup, assertions, or reports.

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

TODO: Describe the developers or agents who review, debug, and maintain the Build-Time Test
Projection, Debug Artifacts, visitors, handlers, and resource mappings.

TODO: Describe how product owners, designers, QA engineers, support teams, domain experts, and
developers each participate in the workflow.

TODO: Identify which users are expected to understand Playwright, MSW, TypeScript, Vite, or project
internals, and which users should not need that knowledge.

# Core workflow

The happy path should be explicit about where determinism is required and where LLM assistance is
allowed.

1. A human or agent writes a Markdown Human Spec.
2. Source discovery finds the spec, inherited context, glossary roots, and assistive technical
   files.
3. Surface Analysis turns the Human Spec into a schema-owned Surface Artifact: headings, paragraphs,
   list items, tables, links, source anchors, and source order.
4. Fragment extraction derives Source Fragments from the Surface Artifact, separating clean prose
   content from Markdown formatting while preserving heading context, table nesting, source order,
   and anchors.
5. Grammar Analysis derives a Grammar Graph from Source Fragments. This graph may contain sentence,
   term, value, and operation candidates plus containment, source-order, and local-argument
   relations. It is not an intent artifact and should not be modeled as Gherkin.
6. LLM Advisory may inspect bounded Normalizer Input, including the raw Human Spec, selected Surface
   Artifact structure, Source Fragments, Grammar Graph candidates, source anchors, glossary hints,
   retrieved context, and vocabulary hints.
7. LLM Advisory returns Candidate Interpretations, ambiguity explanations, linguistic normalization
   suggestions, grammar refinements, or candidate intents. These suggestions are advisory data, not
   the canonical AST.
8. Intent Normalization resolves Source Fragments and the Grammar Graph into an Intent Artifact
   using deterministic schema validation, glossary relationships, vocabulary hints, inherited
   context, candidate interpretations, and consumer resolution rules.
9. Ambiguity becomes source-anchored diagnostics or Partial Intent Artifacts. The system should not
   silently guess.
10. Reviewed choices can be persisted in Intent Locks keyed to source content and source anchors.
11. Runtime dispatch derives an Execution Projection from the accepted Intent Graph, evaluates
    dependencies and wait conditions, and invokes consumer-owned Intent Visitors, Intent Handlers,
    resource mappings, and wait evaluators.
12. DPS-specific handlers decide whether an intent becomes Playwright behavior, MSW manipulation,
    fixture setup, file IO, domain calculation, assertion logic, or an unsupported-intent
    diagnostic.
13. Failures are reported back against the original source anchors and canonical intents, with
    adapter stack traces as supporting detail.

This flow allows LLMs and other Advisory Sources to help at multiple moments without handing them
authority over canonical artifacts. A general model, fine-tuned model, embedding retrieval, RAG
pipeline, glossary retriever, reviewed lock history, or multi-model comparison can help normalize
different linguistic styles into the same meaning, propose candidate readings for complex
paragraphs, and explain ambiguity. The framework still owns the schemas, validation, source anchors,
locking, and dispatch boundaries.

## Extensibility principle

AAW should expose typed extension points throughout the Interpreter Pipeline. DPS is the first
pressure case, not the only possible consumer. The framework should be flexible enough for DPS
requirements while avoiding hardcoded DPS assumptions in the core.

Useful extension points include:

- Source discovery filters, context loaders, and glossary loaders.
- Surface Analysis enrichers that add candidate grammar relations without replacing the canonical
  Surface Artifact schema.
- LLM Advisory providers and other Advisory Sources that produce candidate interpretations,
  ambiguity explanations, authoring suggestions, retrieved context, grammar refinements, or
  candidate intents.
- Vocabulary and glossary resolvers that explain how a source phrase may map to product language.
- Normalization Visitors that turn surface nodes, context, and candidates into accepted, partial,
  unsupported, or ambiguous intents.
- Intent Artifact validators that enforce project-specific safety, completeness, or review rules.
- Intent Lock policies that decide when reviewed choices can be reused or must be invalidated.
- Dispatch middleware that can inspect accepted intents before side effects happen.
- Wait evaluators, resource mappings, and runtime Intent Handlers for Playwright, MSW, fixtures,
  file IO, domain services, and reporting.
- Reporter hooks that turn source-anchored diagnostics into CLI, editor, CI, or human review output.

The public API should not be a single generic visitor that forces consumers to write thousands of
conditionals. It should expose multiple Visitor Families organized by phase and concern. The exact
syntax is still open, but the ergonomics should be closer to Babel-style granular interception than
to one `visit(node)` callback.

Candidate visitor families include:

- Surface visitors for headings, paragraphs, sentences, list items, tables, links, and grammar
  relations.
- Advisory visitors for candidate interpretations, candidate intents, candidate dependency edges,
  and ambiguity explanations.
- Vocabulary visitors for terms, aliases, glossary links, role resolution, and relationship labels.
- Normalization visitors for setup relations, UI actions, network descriptions, assertions,
  operation outcomes, wait conditions, and dependency edges.
- Artifact validators for safety, completeness, ambiguity policy, graph validity, and lock reuse.
- Dispatch middleware for inspecting or decorating accepted intents before runtime side effects.
- Runtime handlers for closed core intent kinds such as setup, UI, network, assertion, and system
  intents.
- Wait evaluators for schema-bounded readiness requirements.
- Resource mapping visitors for turning source-backed targets into selectors, routes, fixtures, or
  domain adapters.
- Reporter visitors for CLI, editor, CI, trace, and human review output.

Each family should support granular Visitor Matchers: kind registrations, typed slots, structural
patterns, source selectors, predicates, or graph/dependency selectors. Consumers should be able to
intercept exactly the relevant shape, such as "a domain target argument inside a setup absence
intent" or "a wait condition produced from explicit source text", without manually branching over
the entire artifact.

Visitor ordering should be explicit and inspectable. Registration order can be a final tie-breaker,
but the API should support phases, priorities, specificity, and family-level ordering so consumers
can explain why one resolver, advisory candidate, validator, handler, or mapper won over another.
The framework should be able to emit Match Traces showing which matchers ran, which matched, which
declined, which diagnostics were produced, and which result was accepted.

Visitors should return structured Visitor Results rather than mutating artifacts directly. A result
may contain candidate data, diagnostics, accepted transformations, Artifact Patches, dependency
edges, mappings, or dispatch output. The framework should apply those results, record provenance,
run stage-appropriate validation, and emit diagnostics when results conflict. This keeps ordering,
locking, debugging, and replay inspectable.

Visitor failures should become structured diagnostics unless the failure prevents the framework from
continuing safely. Diagnostics should carry source anchors, severity, codes, provenance, visitor
identity, and stage information. A separate Diagnostic Policy should decide whether those
diagnostics are allowed in authoring mode, normalization, CI, runtime dispatch, or report
generation. This lets an editor show partial artifacts and repair suggestions while CI can fail on
the same issue.

The extension model should be permissive about when consumers can participate, but strict about what
core artifacts mean. Extension points may return candidate data, diagnostics, accepted
transformations, mappings, or dispatch results. They should not silently mutate canonical artifacts
in place, smuggle concrete runtime resources into serialized intent payloads, or bypass schema
validation.

Top-level intent kinds should remain a small closed vocabulary controlled by the active Intent
Schema Version. Flexibility belongs in typed payloads, source-backed arguments, schema-bounded
extensions, vocabulary hints, resource mappings, visitors, and handlers. For example, `Delivery Fee`
should travel as source-backed domain meaning inside a generic setup, UI, assertion, network, or
relationship intent; it should not force the core to invent a `delivery-fee.create` kind.

Setup and state intents should be descriptive in canonical artifacts. They can express that a record
is absent, a collection is empty, a response is available, an operation fails once, or every later
attempt succeeds. They should not prescribe whether the consumer fulfills that state with MSW,
fixtures, database setup, browser actions, file IO, or real application state. Fulfillment strategy
belongs to resource mappings, dispatch middleware, and runtime Intent Handlers.

Intent artifacts should be graph-capable from the beginning. Source order provides a stable default
execution order, but it is not expressive enough for every spec. The artifact should also preserve
dependency edges, grouped setup, wait conditions, and references between intents so authors can
state that one action must wait until another action, operation, UI state, network condition, file
workflow, or domain calculation has finished.

The first dispatcher may execute a conservative sequential projection, but the artifact should not
be limited to a flat step list. A later dispatcher should be able to use the same canonical graph to
run independent branches concurrently, skip impossible branches with diagnostics, or visualize why
one intent is blocked by another. Cycles, missing dependency targets, and unresolved wait conditions
should be source-anchored diagnostics.

Dependency inference should start conservative without painting the model into a corner. Source
order can create a default execution projection. Stronger dependency edges should come from explicit
wording, headings, list/table structure, accepted visitor decisions, or reviewed advisory
suggestions. Every nontrivial edge should carry provenance such as source order, explicit source
text, structural context, visitor name, advisory candidate, or human lock decision.

LLM Advisory may propose dependency edges directly, especially for complex paragraphs where one
sentence depends on another. Those edges must enter the system as Candidate Dependency Edges with
source anchors, rationale, confidence or uncertainty metadata, and diagnostics. They should not
become accepted graph edges unless a validator, Normalization Visitor, explicit human choice, or
Intent Lock accepts them.

This keeps v1 explainable while leaving room for richer inference later. Future normalizers can
infer deeper paragraph-level or cross-section dependencies by emitting additional candidate edges
with provenance and diagnostics, then accepting them through validation or locks. The graph shape
does not need to change when inference becomes smarter.

Every hook should receive the metadata it needs to be useful: source anchors, node ancestry,
surrounding section context, active configuration, schema versions, glossary matches, candidate
interpretations, prior accepted intents, diagnostics helpers, and stage-appropriate state. The
framework can provide helper APIs and orchestration state, but the consumer decides how product
meaning becomes executable behavior.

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

Human-authored specs should also be Markdown. The current DPS corpus in `.lab/dps/specs` is useful
as vocabulary pressure, but its Gherkin-like wording should be treated as a draft style to improve,
not the target authoring model.

Executable statements should be written as Markdown list items:

```md
# Create a flat Delivery Fee component

## Business situation

- There is no Delivery Fee component named "Sample Flat DF".
- Saving a Delivery Fee component is expected to succeed.

## Product behavior

- Create a flat Delivery Fee component named "Sample Flat DF" with Delivery Fee "2.50".

## Expected outcome

- The Delivery Fee component is saved.
- The Delivery Fee component list contains "Sample Flat DF".
```

The list-item shape is not cosmetic. It preserves stable statement boundaries after Markdown
formatting, gives each executable sentence a source anchor, and prevents Prettier from merging
consecutive prose lines into one paragraph.

The first authoring model should support two primary shapes:

- Sectioned Product Rules, where normal Markdown headings explain the role of each group and each
  executable or reviewable statement lives in a bullet.
- Decision Tables, where a compact table expresses a matrix of cases, variants, examples,
  thresholds, or expected outcomes.

Both shapes should be first-class and may appear in the same spec. Sectioned Product Rules are
better for journeys, setup, business rules, and expected outcomes. Decision Tables are better when
the behavior is clearer as rows and columns. Narrative prose should remain valid source material,
but extracted facts, checks, dependencies, and ambiguities should be reviewable before execution.

A spec file may contain one or more scenarios. The first level-one heading names the file-level
journey or suite. Lower headings may name different scenario variants, abstraction levels, or
negative paths:

```md
# Create a flat Delivery Fee component

## Business intent

- Create a flat Delivery Fee component named "Sample Flat DF".
- Confirm that the component is saved and available for later assignment.

## Visible workflow

- Open Price Schemes.
- Choose Components.
- Choose Delivery Fee.
- Fill the component form.
- Save the component.
- Complete the save-comment prompt.
- Confirm that the Delivery Fee table contains "Sample Flat DF".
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
- Dependency and readiness statements such as `wait until the CSV upload has finished`,
  `calculate after vendor details load`, or `retry only after the temporary error is visible`.
- User actions such as open, choose, create, fill, select, check, toggle, add, remove, reorder,
  download, upload, calculate, save, cancel, retry, and inspect.
- Assertions such as visible notifications, table/list contents, record details, ordering,
  calculated output, JSON details, rejection reasons, and relationship outcomes.
- Negative and resilience paths even when the source product manual only documents happy paths.

# Prompt language

The human-facing language should be plain Markdown with section-aware executable fragments. Markdown
headings give context and purpose. List items preserve statement boundaries and source anchors.
Paragraphs may also carry meaning, especially when multiple sentences depend on each other.

Given/When/Then may be accepted as one possible authoring style or import compatibility format, but
it should not be the conceptual model. Gherkin can be generated as a compatibility target later if a
consumer wants Cucumber output, but non-technical authors should not need to think in step
definitions.

The statement dialect should be vocabulary-driven rather than implementation-driven. The glossary
defines product terms and relationships; the parser and normalizer resolve each statement into typed
intent, state, action, assertion, relationship, or operation outcome nodes.

Intent kinds should classify generic behavior, not proprietary domain concepts. Domain meaning
travels through typed arguments and payload fields such as UI target descriptions, domain target
descriptions, network target descriptions, text values, number values, path references, operation
outcomes, relationship labels, and bounded extension metadata.

The source structure can be deeper than a flat list of steps. A paragraph can contain several
sentences whose meanings depend on earlier sentences, section context, table rows, glossary links,
or previously introduced entities. Surface Analysis should preserve source structure, Fragment
extraction should preserve clean source-backed excerpts, and Grammar Analysis should derive a
candidate graph that can be resolved inside-out. Intent Normalization then decides which source
meaning becomes setup, action, assertion, capture, wait, unsupported, partial, or ambiguous intent.

Async behavior should be represented declaratively. A canonical intent may carry dependency metadata
or schema-bounded `waitFor` conditions, but it should not carry resolved selectors, promises,
timers, endpoint handles, or runtime callback references. Consumers provide Wait Evaluators and
Intent Handlers that decide how a wait is fulfilled in Playwright, MSW, fixtures, or another
environment.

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
describe execution belong in assistive technical files or consumer handlers. For example,
`Delivery Fee`, `Campaign`, `Automatic Scheme Assignment`, `DPS Validator`, `first attempt fails`,
and `every later attempt succeeds` are product/spec language. Endpoint paths, response fixture
names, selectors, MSW handler names, Playwright locators, and route adapters are implementation
details.

Authoring examples should avoid implying that a keyword directly selects a tool. `Given` does not
mean MSW. `Open` does not mean a specific Playwright click. A state/setup intent may be handled by a
DPS visitor that uses MSW, fixtures, or another adapter. A UI navigation intent may be handled by a
Playwright action, a page helper, or a domain-specific workflow macro.

This boundary matters for portability. The same canonical setup intent should be executable in a
local mocked UI, a staging environment, a generated fixture test, or a future non-Playwright
adapter. Only the consumer-owned fulfillment strategy should change.

The same portability rule applies to waits and dependencies. The spec can say that a save should
wait for a visible confirmation, a network operation, or a domain calculation. The artifact should
store that as source-backed dependency and wait metadata. The consumer decides whether fulfillment
uses a Playwright locator, an MSW request observer, a fixture state check, or a domain-specific
adapter.

# Build-time projections and debug artifacts

Normal test execution should not generate intermediary files. Human Specs remain the source of
truth, and test-runner code should be created as an in-memory Build-Time Test Projection while the
test suite is being built or loaded.

The default pipeline is:

1. Discover Human Specs, glossary files, configuration, and consumer registrations.
2. Run Surface Analysis and later pipeline stages in process.
3. Normalize accepted source-backed meaning into intent artifacts and an execution projection.
4. Register executable tests with the test runner in memory.
5. Execute through consumer-owned handlers, wait evaluators, resource mappings, fixtures, MSW, and
   browser adapters.

AAW may write files only when debugging output is explicitly requested. Those files can include
surface artifacts, candidate interpretations, intent artifacts, execution projections, match traces,
diagnostics, debug reports, or generated test previews. They are inspection aids, not required
intermediate outputs.

Debug Artifacts should not be committed as normal project source. If a team stores them in CI, they
should be treated as build artifacts with a retention policy.

No generated Playwright file, fixture file, MSW handler file, page-object helper, or test data
builder should be required for the normal AAW execution path. If a consumer wants to generate such
files for migration, auditing, or comparison, that should be an explicit debug/export mode.

Every Build-Time Test Projection and Debug Artifact must remain traceable to the original Markdown
lines or sections through source anchors.

# Public APIs

TODO: Insert the public API surfaces when available.

Current experimental advisory command:

```shell
aaw advise \
  --spec .lab/dps/specs/price-schemes/components/delivery-fee/create-flat.spec.md \
  --config .lab/dps/.aaw/e2i.json \
  --provider openai \
  --focus glossary-and-intents
```

The OpenAI provider reads `AAW_OPENAI_API_KEY` or `OPENAI_API_KEY`, uses `AAW_OPENAI_MODEL` when
provided, and otherwise defaults to the current first OpenAI advisory model configured by the
library. `--provider mock` runs the same artifact path without network access and is meant only for
contract tests and offline debugging.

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

The first test-runner integration should be config-driven. A consumer should be able to make a test
script point at a library-owned runner file and pass a config file. The runner reads the config,
discovers Human Specs, glossary files, and Visitor Modules, then registers tests in memory with the
test runner.

Example shape:

```json
{
  "scripts": {
    "test:e2i": "playwright test path/to/library-owned-runner --config=.aaw/e2i.json"
  }
}
```

The exact command shape still needs to be verified against Playwright package resolution, but the
ownership boundary is fixed: consumers should not need to write a local generated spec file or
manually import every visitor.

Visitor Modules should use grouped named exports. Each export name is a Visitor Family or a stable
family alias, and each exported value is an object of named Visitor Functions. Each Visitor Function
receives one injected context object with the relevant state, metadata, helper methods, and stage
capabilities for that family.

Example shape:

```ts
export const surface = {
  tables(context) {
    return context.methods.visitTables();
  },
  listItems(context) {
    return context.methods.visitListItems();
  },
};

export const vocabulary = {
  terms(context) {
    return context.methods.matchTerms();
  },
  relationships(context) {
    return context.methods.matchRelationships();
  },
};

export const normalize = {
  setup(context) {
    return context.methods.acceptSetup();
  },
  actions(context) {
    return context.methods.acceptActions();
  },
  assertions(context) {
    return context.methods.acceptAssertions();
  },
};

export const dispatch = {
  handlers(context) {
    return context.methods.handle();
  },
};
```

The runner should collect known Visitor Export Groups from every discovered Visitor Module. Grouped
named exports are preferred over a single default export because they keep namespacing explicit and
avoid one large mixed visitor object.

Unknown Visitor Export Groups should fail by default. A typo such as `normalise`, an unsupported
group such as `foo`, or a default export should stop the run with a clear module-path error. The
first implementation only needs a simple thrown error; richer diagnostics can come later. Known
groups that contain non-functions should also fail, because static visitor data would bypass the
injected context contract.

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

- Markdown discovery to Surface Analysis
- Surface Analysis to Surface Artifact schema validation
- Surface Artifact to Normalizer Input builder
- Normalizer Input to LLM Advisory
- LLM Advisory to Candidate Interpretations
- Surface Artifact and Candidate Interpretations to Intent Normalization
- Intent Normalization to Intent Artifact schema validation
- Intent Artifact to Intent Lock storage
- Intent Artifact to runtime Intent Dispatcher
- Intent Graph to Execution Projection builder
- Execution Projection to dependency and wait evaluation
- Pipeline stages to registered Extension Points
- Normalization context to consumer Normalization Visitors
- Intent Dispatcher to consumer Intent Visitors and Intent Handlers
- Intent Handlers to Resource Mapping
- Intent Handlers to Playwright, MSW, fixtures, file IO, or domain adapters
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
- Surface Analysis
- Surface Artifact schema validation
- Normalizer Input construction
- LLM Advisory invocation
- Candidate Interpretation validation
- Intent Normalization
- Extension Point registry
- Normalization Visitor orchestration
- Intent Artifact schema validation
- Intent Lock management
- Intent Graph validation
- Execution Projection construction
- Dependency and wait evaluation
- Intent Dispatch
- Consumer Intent Visitors and Intent Handlers
- Resource Mapping
- Vite integration
- Playwright runtime integration
- MSW integration
- Diagnostics and reporting
- Caching

TODO: Define which modules are pure and testable without browser, network, Vite, or LLM access.

TODO: Define which modules are adapters around external tools.

# Determinism and reviewability

Canonical artifacts must be deterministic enough to inspect, cache, diff, and replay. A different
LLM phrasing suggestion should not silently change the accepted source structure or runtime
behavior.

The first deterministic boundary is the Surface Artifact. It is schema-owned, source-anchored, and
not mutated by LLM Advisory. The second deterministic boundary is the accepted Intent Artifact. It
is schema-validated, source-backed, and lockable.

Nondeterminism is acceptable only before acceptance: candidate interpretations, ambiguity
explanations, authoring suggestions, and normalization proposals may vary. Accepted choices should
be stored in Intent Locks with enough metadata to explain which source span, schema version,
normalizer profile, model/provider configuration, vocabulary hints, and human decisions produced the
accepted artifact.

Build-Time Test Projections are downstream runtime views. Debug Artifacts and explicit export
previews should be traceable to canonical intents, but the source of truth remains the Human Spec
plus the accepted source-backed artifacts and locks.

TODO: Define whether users can pin model versions, prompt versions, parser versions, or generation
strategy versions.

# Failure model

Failures should be represented as source-anchored diagnostics first, then interpreted by a
Diagnostic Policy. The framework, visitors, validators, LLM advisory, wait evaluators, and runtime
handlers can all emit diagnostics. The caller decides whether a given severity or code is fatal in a
specific mode.

This separation is important because authoring, local exploration, CI, and runtime execution need
different tolerance levels. Authoring tools should be able to show partial artifacts, candidate
interpretations, and repair suggestions. CI should be able to reject ambiguity, unsupported
instructions, unsafe setup, missing resource mappings, or runtime failures.

Candidate diagnostic categories:

- Invalid Markdown
- Ambiguous intent
- Unsupported instruction
- Visitor conflict
- Invalid Artifact Patch
- Graph cycle
- Missing dependency target
- Unresolved wait condition
- Missing fixture
- Missing selector
- LLM refusal or malformed output
- Advisory candidate rejected
- Generated code type error
- Playwright runtime failure
- MSW mismatch
- Visual mismatch
- Flaky timing
- Product behavior regression

Each diagnostic should identify:

- source anchors and related canonical artifact IDs;
- stage and visitor/provider/handler identity;
- severity and stable code;
- provenance and suggested repair when available;
- whether the issue blocks acceptance, dispatch, or only the current projection.

TODO: Define the first Diagnostic Policy presets for authoring, local execution, CI, and report-only
mode.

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
  "specs": "some/path/to/customer/human-specs",
  "visitors": "some/path/to/customer/visitors"
}
```

`glossary` is active in this slice. It points to a directory of human-maintained Markdown concept
files.

`specs` points to a directory of human-authored Markdown specs. Specs should use headings for
journeys and scenario variants, and Markdown list items for executable statements. This keeps
statement boundaries stable after formatting and gives the compiler source anchors for diagnostics,
Debug Artifacts, in-memory test registration, and failure reports.

`visitors` points to one or more directories of consumer-owned Visitor Modules. The runner should
traverse those directories recursively, load supported module files, collect registrations, and make
them available to the appropriate Visitor Families. Visitor loading should be explicit,
deterministic, inspectable, and source-configured rather than hidden in a hardcoded import list.

Configuration files should support inheritance. The effective configuration for a source node is
built by walking from the root toward that node, merging configuration files found along the path,
and letting nearer declarations override inherited values.

Relative paths should resolve from the configuration file that declared them. This keeps nested
product areas portable and avoids requiring every local configuration to know the repository root
layout.

Candidate options:

- Source document globs
- Glossary root
- Visitor roots
- Advisory provider
- Advisory model
- Advisory retrieval roots
- Advisory context budget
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

# Implementation style

Generated and hand-written framework code should stay functional by default:

- Prefer pure functions and explicit return values.
- Avoid shared mutable state unless there is a clear runtime boundary that requires it.
- Prefer `map`, `filter`, `reduce`, `flatMap`, and small recursive helpers over `for` and `while`
  loops. Imperative loops should be treated as exceptional and justified by a concrete readability
  or performance reason.
- Prefer `const` bindings and returned values over `let` plus reassignment.
- Do not use `any`. Use `unknown`, precise domain types, discriminated unions, or schema-validated
  values instead.
- Prefer one parameter per function; use two parameters only when it keeps the call site clearer.
- Avoid functions with three or more parameters. Group related values into a named object instead.
- Prefer simple method names that feel close to native JavaScript vocabulary, such as `push`,
  `slice`, `reduce`, `filter`, `map`, `load`, `read`, `parse`, `resolve`, or `run`.
- Use utility libraries for ordinary collection and object transformations when they improve
  readability. `lodash-es` is the preferred ESM utility library for now; use it sparingly, avoid
  clever chains, and fall back to plain TypeScript when the utility version weakens types or makes
  intent harder to read.
- Use `immutability-helper` for nested immutable updates when object spread would make the
  transformation noisy or fragile. Keep the helper behind small local wrappers if package interop or
  typing details would otherwise leak into domain code.
- Do not use `aaw` as a prefix for code symbols. Namespacing should come from object paths such as
  `surface.parse`, `glossary.load`, `visitors.collect`, or `runner.run`.
- Keep module names and exported object names descriptive enough that method names can stay short.
- TypeScript `namespace` may be used when it improves static type organization, but runtime module
  contracts should prefer ESM grouped exports and object paths. This keeps dynamic visitor loading
  simple and inspectable.
- Style preferences should be enforced by tooling, not memory. TypeScript should run in strict mode
  with additional safety flags where they improve signal, and ESLint should fail on loops, `let`,
  explicit `any`, floating promises, unsafe values, and similar drift from the preferred style.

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
- Build-Time Test Projection snapshot tests
- Vite plugin integration tests
- Playwright fixture tests
- MSW integration tests
- End-to-end projected test execution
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
- Whether projection happens at build time, test-load time, or explicitly through a CLI
- Which Debug Artifacts or export previews are available on request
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
4. Which test runner entrypoint should create the Build-Time Test Projection first?
5. What is the first integration handshake that must be absolutely correct?
6. Which output is the source of truth when Markdown intent and a Debug Artifact disagree?
7. What level of ambiguity should the system reject instead of guessing?
8. How much Playwright knowledge should leak into the prompt language?
9. What does the system do when the product lacks stable selectors?
10. What is the first demo app or fixture app that proves the idea?

# ADR candidates

TODO: Convert these into ADRs only after the decision is real, costly to reverse, surprising without
context, and based on a trade-off.

Candidate decisions:

- Markdown as executable source of intent
- Library-owned Playwright runner as the first integration surface
- Playwright as the first Build-Time Test Projection target
- MSW as the first mock integration
- Debug/export artifacts versus normal in-memory execution
- LLM provider abstraction versus one provider first
- Strict structured intermediate representation before runtime projection
- Local deterministic mode for CI

# Roadmap slices

TODO: Break implementation into independently buildable slices for multiple agents.

Candidate slices:

1. Documentation and glossary foundation.
2. Markdown Surface Analysis.
3. Intent Artifact representation.
4. Prompt builder and response schema.
5. Build-Time Test Projection builder.
6. Library-owned Playwright runner.
7. Vite plugin integration if needed.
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
