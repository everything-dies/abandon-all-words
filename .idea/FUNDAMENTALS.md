# What this is about

This project is currently a TypeScript library and CLI for turning human-written Markdown specs into
deterministic, source-backed testing artifacts. The long-term execution path is a library-owned
runner that registers tests in memory during build or test startup. Vite, Playwright, MSW, and other
tooling integrations are integration targets, not the identity of the project.

The pipeline starts with deterministic source analysis, glossary indexing, and classification. LLM
Advisory may help normalize varied human phrasing, but it remains opt-in, untrusted suggestion data
until deterministic code, visitors, locks, or humans accept it. Consumer-owned handlers decide how
accepted meaning eventually becomes browser interactions, mocked network behavior, fixture setup,
assertions, or reports.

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
structure, the Term Index and deterministic classification provide canonical vocabulary evidence,
and LLM Advisory can suggest non-authoritative interpretations when enabled. Consumer-owned handlers
decide how accepted intents become Playwright actions, MSW behavior, fixture setup, assertions, or
reports.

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
should behave can also become the foundation for in-memory test-runner registrations. Generated
files may exist as explicit debug, export, or compatibility artifacts, but they should not be
required in the normal execution path.

The long-term goal is not only to make test creation faster. The deeper goal is to make product
understanding more explicit, more collaborative, and more verifiable.

# Product thesis

AAW lets the people who own product requirements write user-journey tests in plain Markdown, so
behavior can be verified from the perspective of the people who define it rather than being
re-encoded only through developer bias.

The core promise is not that every vague sentence becomes a correct test. The promise is that a
human-readable product flow can become source-backed test behavior when the required product
vocabulary and technical bindings exist, and that unsupported or ambiguous meaning becomes a clear
diagnostic instead of a confident guess.

The one failure mode that voids the promise is a wrong-reason outcome: a test passes or fails
because AAW misread the prose, not because the application behaved the way the author meant. A false
pass is worse than no test because it gives developers false confidence. The quality bar for the MVP
is therefore:

> Does every pass and every fail happen for a reason the human author would recognize?

An honest "this sentence cannot be faithfully tested yet" diagnostic is a successful outcome. A
silent wrong-reason pass is the critical failure.

The economic bet is binding reuse. AAW should reduce developer load only if occasional
developer-authored bindings, visitors, resource mappings, and handlers cover many
stakeholder-authored specs. If developers must hand-bind almost every new term in almost every new
spec, AAW has added work rather than removed it.

# Usage and first configuration

The first user-facing shape should be installable as a development dependency inside a consuming
application:

```shell
yarn add --dev @everything-dies/abandon-all-words
```

The consuming application should then expose a script for the workflow it wants to run. The current
experimental CLI uses explicit subcommands. For project loading and advisory smoke testing:

```json
{
  "scripts": {
    "aaw:project": "aaw project --config .aaw/e2i.json",
    "aaw:advise": "aaw advise --spec path/to/spec.md --config .aaw/e2i.json"
  }
}
```

The final end-to-intent test workflow may later expose a `test:e2i` script, but that command shape
depends on the library-owned runner and in-memory test registration work. The current CLI requires a
subcommand.

The configuration file should start small. In the current loader, it identifies where the glossary,
human-authored specs, and consumer-owned visitor modules live:

```json
{
  "glossary": "some/path/to/customer/business-logic/definitions",
  "specs": "some/path/to/customer/human-specs",
  "visitors": "some/path/to/customer/visitors"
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

## Deterministic glossary index

The first machine-readable glossary artifact is a deterministic Term Index. It is generated from the
same Markdown files that humans maintain; it should not require authors to add IDs, frontmatter,
schema tags, endpoint names, selectors, or implementation bindings.

The index derives concept identity from the file path and first level-one heading. It derives lookup
vocabulary from:

- the canonical heading, such as `Delivery Fee`;
- the optional `Aliases:` line, such as `DF`, `delivery cost`, or `Delivery Fee component`;
- reference Markdown files, such as acronym lists that link `APAC` to `Namespace`;
- relationship links inside sections such as `Relationships`.

The index may expose entries, aliases, relationships, links, normalized lookup keys, and source
anchors. These are deterministic facts about the source documents. They are not accepted
interpretations of a spec sentence yet.

This distinction matters:

- `Delivery Fee` being a glossary entry is a source-backed vocabulary fact.
- `DF` resolving to `Delivery Fee` through an alias is a deterministic lookup result.
- `Delivery Fee` being a `Kind of` `Base Component` is a source-backed relationship fact when the
  glossary contains that linked relationship.
- A sentence in a spec using `DF` as a setup target, assertion target, UI label, API field, or
  calculation input is still interpretation work for classification and normalization.

The Term Index should therefore feed later classification, Advisory prompts, retrieval context,
ambiguity diagnostics, and visitor metadata, but it should not mutate the structural tree or create
term nodes inside source structure. Terms, values, operations, and relationships discovered inside
spec statements remain resolution data with provenance, confidence, diagnostics, and review policy.

## Deterministic classification

The first classification artifact should be deterministic and glossary-backed, then extended with
closed interpretive vocabularies. It scans scenario titles, statement text, and table cells from the
Structural Semantic Tree against the Term Index and the Operation Vocabulary. It emits candidate
spans such as `Delivery Fee`, `DF`, `Delivery Fee component`, `open`, `save`, or `resolve`.

Classification does not create new structural nodes and does not produce executable intents. A
classified span is still candidate resolution data:

- it points to the statement that contained the phrase;
- it records source-node-relative `start` and `end` offsets;
- it keeps all exact-span candidate terms or operation meanings when the phrase is ambiguous;
- it carries deterministic provenance, including which stage created it;
- it records source and content hashes so later review, caching, locks, and debug artifacts can tell
  whether the input changed.

This keeps the source tree stable while allowing later stages to ask sharper questions. For example,
`Delivery Fee` may be a UI label, a business concept, an assertion target, a fixture value, or a
technical binding hint depending on surrounding verbs, section role, glossary relationships, and
consumer-provided visitors. Likewise, `save` may be a visible button action, expected operation
outcome, retry target, or persistence assertion. The deterministic classifier should only say: "this
phrase may refer to these glossary concepts or operation meanings."

LLM Advisory may compare its own linguistic suggestions against deterministic classification, but it
should not silently replace the deterministic artifact. The first `evaluation/v0` harness records
term-span and operation agreement buckets:

- both deterministic classification and LLM Advisory agree;
- deterministic classification found a candidate and advisory did not;
- advisory found a candidate and deterministic classification did not;
- both found candidates but disagree.

Those buckets are only the agreement matrix. They do not prove whether advisory added value, because
`advisory-only` may be correct or wrong and `conflict` does not identify the winner.
`evaluation.from` therefore scores both deterministic classification and advisory suggestions
against human-labeled ground truth. Ground truth may include negative labels with no expected term
or operation, and predictions outside any labeled source become unlabeled false-positive outcomes.
Advisory term suggestions use typed `termId` as the only scorable glossary identity; advisory
operation suggestions use typed `operationId` from the closed Operation Vocabulary. Suggestions
without typed IDs remain unresolved predictions so they cannot be mistaken for absence or
correctness. The buckets then become evidence for improving the deterministic parser, glossary
authoring, advisory prompts, or review policy. They are not permission for the LLM to become the
canonical AST owner.

Term-span convergence is intentionally bounded. After the first blind ASA sample, the project gets
at most two additional blind term-span samples. If a fresh sample lands at 95% or higher before
fixes and exposes no more than one new deterministic failure class, term-span classification is
converged enough. If both samples expose new classes, only general failure classes should be fixed,
then deterministic term polishing stops unless a failure invalidates the eval harness itself. The
2026-06-22 Validator and Vendor Details samples consume that window, so the next thesis-relevant
work should move to interpretive classification: operation meaning, role, intent direction,
dependencies, and a capable-model advisory comparison.

Operation meaning is the first interpretive layer. Its vocabulary is closed and provisional.
`partialGroup` values are used only for near-synonym partial scoring, such as `appear` versus
`show`. Polarity or direction opposites such as `succeed` versus `fail`, `check` versus `uncheck`,
and `preserve` versus `replace` must not share a partial group.

A second load-bearing assumption remains separate from LLM value: whether a library-owned entrypoint
can register Playwright tests in memory from configuration without generated intermediary files. A
small Playwright integration spike should de-risk that execution path before the runtime layer
grows.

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

The primary author is anyone who can mentally walk a flow and put it into words: product owner,
product manager, designer, support specialist, QA engineer, domain expert, developer, agent, or a
permitted end user. Authors should not need Playwright, MSW, TypeScript, selector, endpoint, or
fixture knowledge to describe expected product behavior.

Specs may describe behavior that does not exist yet. A failing test can be a TDD seed for a ticket,
as long as the failure is traceable to source meaning and not to a silent misread.

Developers and implementation-aware agents still own the technical bridge: glossary-adjacent
bindings, selectors, endpoint descriptions, fixtures, MSW capabilities, resource mappings, visitor
modules, handlers, wait evaluators, and debug tooling. That work should be occasional and amortized,
not repeated per spec.

The workflow should make that boundary visible:

- Non-technical authors describe journeys, product state, business outcomes, failure paths, and
  assertions in Markdown.
- Developers connect reusable product vocabulary to concrete application capabilities.
- QA and product reviewers inspect diagnostics, locks, debug artifacts, and right-reason failures.
- Agents may draft, challenge, classify, or repair source documents, but deterministic artifacts,
  locks, and human review decide what becomes executable.

# Core workflow

The happy path should be explicit about where determinism is required and where LLM assistance is
allowed.

1. A human or agent writes a Markdown Human Spec.
2. Source discovery finds the spec, glossary roots, visitor roots, configuration, and assistive
   technical files. Future configuration inheritance may add inherited context.
3. Surface Analysis turns the Human Spec into a schema-owned Surface Artifact: headings, paragraphs,
   list items, tables, links, source anchors, and source order.
4. Structural Semantic Tree analysis may rebuild explicit section containment from Markdown heading
   depth. This phase owns only deterministic source structure: document, section, statement list,
   statement, table, table row, table cell, and link nodes. Term, value, and operation
   classifications are resolution data, not structural nodes.
5. Glossary Indexing turns human-maintained glossary Markdown into a deterministic Term Index:
   canonical entries, aliases, source links, relationship labels, relationship targets, and lookup
   keys with source anchors.
6. Deterministic Classification scans Structural Semantic Tree scenario titles, statements, and
   table cells against the Term Index and emits source-backed candidate term spans with provenance,
   input hashes, ambiguity diagnostics, and source-relative offsets.
7. LLM Advisory may optionally inspect bounded source context, including the raw Human Spec,
   selected Surface Artifact structure, Structural Semantic Tree statements, Term Index entries,
   deterministic classifications, source anchors, retrieved context, and vocabulary hints.
8. LLM Advisory returns Candidate Interpretations, ambiguity explanations, linguistic normalization
   suggestions, or candidate intents. These suggestions are advisory data, not the canonical AST.
9. Future Intent Normalization resolves the Structural Semantic Tree, the Term Index, deterministic
   classifications, optional Advisory Artifacts, and consumer resolution rules into an Intent
   Artifact using deterministic schema validation.
10. Ambiguity becomes source-anchored diagnostics or Partial Intent Artifacts. The system should not
    silently guess.
11. Reviewed choices can be persisted in Intent Locks keyed to source content and source anchors.
12. Runtime dispatch derives an Execution Projection from the accepted Intent Graph, evaluates
    dependencies and wait conditions, and invokes consumer-owned Intent Visitors, Intent Handlers,
    resource mappings, and wait evaluators.
13. DPS-specific handlers decide whether an intent becomes Playwright behavior, MSW manipulation,
    fixture setup, file IO, domain calculation, assertion logic, or an unsupported-intent
    diagnostic.
14. Failures are reported back against the original source anchors and canonical intents, with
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

## Shared schema primitives

Runtime schemas for source positions, anchors, source references, diagnostic severity, and semantic
metadata should share one internal primitive layer. Source anchors are the traceability backbone of
every artifact, so `line`, `column`, `offset`, `path`, and `source.text` must validate consistently
across intent artifacts, advisory artifacts, tree artifacts, term indexes, locks, diagnostics, and
future debug artifacts.

Raw validation-library schemas remain internal. Public consumers should receive stable TypeScript
types and parse/safe-parse helpers, not raw Valibot schemas. Internally, new artifact schemas should
compose shared primitives instead of copying point, anchor, source, severity, or metadata record
definitions into every module.

## Stable source identity

Artifact source paths should be stable across machines and checkouts whenever the framework creates
documents from configured roots. Discovery may use absolute filesystem paths for IO, but the
`SourceDocument.path` stored in artifacts should be normalized to a portable source path such as
`glossary/components/delivery-fee.md` or `specs/price-schemes/create-flat.spec.md`.

Stable source paths protect cache keys, debug artifacts, snapshots, replay, relationship resolution,
and source-anchored diagnostics from machine-specific prefixes such as a user's home directory.
Direct low-level APIs may still accept an explicit `SourceDocument.path`; in that case the caller
owns the identity it passes in.

## Advisory egress

LLM Advisory is allowed to inspect spec and glossary content only through an explicit provider
choice. The default CLI advisory provider should be deterministic and local, such as `mock`, so
human specs and proprietary business glossary content do not leave the machine by accident.

The default CI path should also stay deterministic: classification, validation, locks, dispatch, and
`mock` or skipped advisory. Running a real local model in CI is an explicit opt-in mode because it
has operational cost: model downloads, CPU/RAM pressure, daemon startup, warmup, and runtime
variation. Teams that need real local advisory in CI should prefer cached or pre-provisioned runner
images over pulling a model during every job.

Remote providers such as OpenAI are useful, but they should be opt-in and documented. Before remote
advisory is part of a default CI or shared test path, the framework needs an explicit egress policy,
bounded payloads, diagnostic-based failure handling, timeout behavior, and a redaction or allowlist
story. Regardless of provider, Advisory output remains untrusted suggestion data until a
deterministic stage, visitor, lock, or human decision accepts it.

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

Executable statements should usually be written as Markdown list items:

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
consecutive prose lines into one paragraph. The structural tree can also represent paragraph
sentences as statements, but list items are the safer default for author-maintained executable
content.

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
defines product terms and relationships; the structural tree preserves source statements, and
deterministic classification first records which glossary terms may be present. Later normalizers
can resolve each statement into typed intent, state, action, assertion, relationship, or operation
outcome records.

Intent kinds should classify generic behavior, not proprietary domain concepts. Domain meaning
travels through typed arguments and payload fields such as UI target descriptions, domain target
descriptions, network target descriptions, text values, number values, path references, operation
outcomes, relationship labels, and bounded extension metadata.

The source structure can be deeper than a flat list of steps. A paragraph can contain several
sentences whose meanings depend on earlier sentences, section context, table rows, glossary links,
or previously introduced entities. Surface Analysis and the Structural Semantic Tree should preserve
that source structure. The Term Index and deterministic classification then provide source-backed
candidate meaning, starting with term spans and later expanding toward values, operations, and
roles. Future normalization decides which source meaning becomes setup, action, assertion, capture,
wait, unsupported, partial, or ambiguous intent.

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

Current exported API surfaces include:

- `surface.discover`, `surface.read`, and `surface.parse` for source discovery and Markdown surface
  parsing.
- `tree.sectionize` and `tree.structuralKinds` for deterministic structural containment.
- `terms.index`, `terms.find`, and `terms.scan` for glossary indexing and lookup.
- `operations.vocabulary`, `operations.find`, and `operations.scan` for the closed operation label
  space.
- `classification.from` for deterministic glossary-backed term spans and operation spans over
  structural nodes.
- `advisory.from`, `advisory.mock`, `advisory.ollama`, and `advisory.openai` for opt-in advisory
  providers.
- `advisory.parse` and `advisory.safeParse` for advisory artifact validation.
- `intent.parse` and `intent.safeParse` for current intent artifact validation experiments.
- `config.load` and `runner.load` for current project loading.
- `visitors.collect` for grouped consumer visitor modules.

Current experimental advisory command:

```shell
aaw advise \
  --spec .lab/dps/specs/price-schemes/components/delivery-fee/create-flat.spec.md \
  --config .lab/dps/.aaw/e2i.json \
  --provider ollama \
  --focus glossary-and-intents
```

For local/free experimentation, `--provider ollama` sends the same advisory request to a local
Ollama server. It defaults to `http://localhost:11434` and `llama3.1`. A consumer can override those
with `AAW_OLLAMA_BASE_URL`, `AAW_OLLAMA_MODEL`, `--base-url`, or `--model`. The Ollama adapter owns
the provider metadata stamped into the returned Advisory Artifact; the model text is not trusted to
identify itself.

Local providers should start with stricter request and response budgets than hosted models. Early
Ollama smoke testing showed that a full advisory schema plus raw glossary and grammar context can
reach tens of thousands of prompt tokens and make small local models slow or brittle. The local path
therefore needs bounded glossary context, bounded suggestion counts, and eventually a compact
candidate-response schema that the adapter can stamp into the full Advisory Artifact.

The OpenAI provider reads `AAW_OPENAI_API_KEY` or `OPENAI_API_KEY`, uses `AAW_OPENAI_MODEL` when
provided, and otherwise defaults to the current first OpenAI advisory model configured by the
library. `--provider mock` runs the same artifact path without network access and is meant only for
contract tests and offline debugging.

RAG and embeddings should be modeled as context-producing Advisory Sources, not as a new parsing
authority. The first useful shape is a bounded context pack assembled from glossary fragments and
developer-maintained assistive material such as REST schemas, endpoint descriptions, selector
registries, fixture catalogs, MSW capabilities, and reviewed lock history. That context pack can be
sent to OpenAI, Ollama, or a later provider, and the response must still come back as advisory
suggestions before deterministic normalization accepts anything.

Current experimental structural tree API:

```ts
const artifact = tree.sectionize({
  document: {
    path: ".lab/dps/specs/price-schemes/components/delivery-fee/create-flat.spec.md",
    content,
  },
});
```

`tree.sectionize` returns a `tree/v0` artifact with a `document` root and structural children only.
It rebuilds heading containment, groups list items and paragraph sentences as statements, preserves
table row/cell scope, and keeps inline Markdown links as `link` nodes with URL metadata. It does not
classify terms, values, or operations.

Candidate future API surfaces:

- Configuration object
- CLI commands
- Programmatic compiler API
- Test-runner integration API
- Vite plugin API if needed
- MSW integration API
- LLM provider API
- Cache API
- Reporter API
- Debugging API

The future test-runner integration should be config-driven. A consumer should be able to make a test
script point at a library-owned runner file and pass a config file. The runner would read the
config, discover Human Specs, glossary files, and Visitor Modules, then register tests in memory
with the test runner.

Example shape:

```json
{
  "scripts": {
    "test:e2i": "playwright test path/to/library-owned-runner --config=.aaw/e2i.json"
  }
}
```

This runner does not exist yet. The exact command shape still needs to be verified against
Playwright package resolution, but the ownership boundary is fixed: consumers should not need to
write a local generated spec file or manually import every visitor.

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

Current and candidate handshakes:

- Markdown discovery to Surface Analysis
- Surface Analysis to Surface Artifact schema validation
- Surface Artifact to Structural Semantic Tree
- Glossary Markdown discovery to Term Index
- Structural Semantic Tree and Term Index to deterministic Classification Artifact
- Classification Artifact to span-level diagnostics and future locks
- Structural Semantic Tree, Term Index, Classification Artifact, and optional Advisory Artifact to
  future Intent Normalization
- LLM Advisory to untrusted Advisory Artifact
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
- Structural Semantic Tree construction
- Term Index construction
- Deterministic Classification Artifact construction
- Future normalization context construction
- LLM Advisory invocation
- Advisory Artifact validation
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

The current loader reads one configuration file. Each of `glossary`, `specs`, and `visitors` may be
a string or string array, and relative paths resolve from the configuration file that declared them.

Future configuration files should support inheritance. The effective configuration for a source node
would be built by walking from the root toward that node, merging configuration files found along
the path, and letting nearer declarations override inherited values. This keeps nested product areas
portable and avoids requiring every local configuration to know the repository root layout.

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
- The effective loaded configuration should be printable for debugging.

For the first specs slice, defaults should also be conservative:

- Markdown is the only accepted spec format.
- Missing specs directory is a configuration error when spec execution is requested.
- Executable statements should usually be authored as Markdown list items, while paragraph sentences
  remain supported structural statements for prose-heavy specs.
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
  `surface.parse`, `terms.index`, `classification.from`, `visitors.collect`, or `runner.load`.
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

The MVP should prove two different risks, in order:

1. **Normalization-hard, execution-stubbed:** use the Partial Experiment fallback spec to prove the
   engine can preserve source structure, resolve glossary-backed candidate meaning, surface
   ambiguity, and produce honest diagnostics for the richest domain prose without needing the DPS
   UI.
2. **Execution-real, normalization-easy:** use the flat Delivery Fee journey against a minimal
   fixture app to prove the Playwright dispatch and binding-reuse story end to end.

These two specs test different halves of the bet. Partial Experiment validates the domain-resolution
engine. Flat Delivery Fee validates the stakeholder-facing product promise. Doing only the first
risks producing a clever normalizer with no product proof; doing only the second risks producing a
demo that collapses on real domain complexity.

The MVP should define:

- the supported Markdown shapes: sectioned product rules and decision tables first, prose accepted
  as source but gated by diagnostics and review;
- the first deterministic classification surface: source-anchored terms and operations across
  scenario titles, statements, and table header/data cells, then values, roles, intent direction,
  and dependencies;
- the first binding reuse target, such as a small DPS pricing vocabulary covering most new pricing
  specs without new developer work;
- the first build-time or test-load projection path that registers tests in memory;
- the first debug artifacts or export previews, explicitly marked as inspection aids;
- the failure reporting contract, especially source anchors and right-reason diagnostics;
- what remains intentionally unsupported.

# Non-goals

- AAW will not guess how an application works. It depends on human-supplied product vocabulary,
  bindings, visitors, resource mappings, and handlers.
- AAW is not a test runner. It is glue over trusted tools such as Playwright and, later, MSW.
- AAW is not Gherkin and not mere documentation. It keeps Gherkin's collaboration value but replaces
  step definitions with deterministic classification, consumer-owned handlers, and optional advisory
  evidence.
- AAW will not promise correct tests from vague specs. Under-specified or impossible specs should
  produce diagnostics, not best-effort executable guesses.
- AAW will not replace all hand-written tests, product discovery, QA judgment, code review, or
  accessibility and selector discipline.
- AAW will not support every Playwright feature in version one.
- AAW will not become a full requirements-management platform.

# Constraints and assumptions

TODO: Capture known constraints.

Candidate constraints:

- Library and CLI first; Vite only if it proves necessary as an integration target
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
