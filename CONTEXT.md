# Abandon All Words Context

> [!WARNING] Superseded / historical — see [docs/design/redesign.md](docs/design/redesign.md) for
> the current product model. Keep this file as vocabulary/history unless a newer design doc
> explicitly points back here.

This context defines the language used to discuss human-authored specs, source structure, intent
normalization, and consumer-owned execution behavior.

## Thesis

AAW lets the people who own requirements write user-journey tests in plain Markdown, so behavior can
be verified from the perspective of the people who define it rather than being re-encoded only
through developer bias.

The product succeeds only when pass/fail results happen for reasons the human author would
recognize. An honest diagnostic is better than a confident-but-wrong test. AAW should therefore make
wrong-reason outcomes loud and detectable, especially when specs are ambiguous, under-specified, or
missing technical bindings.

The economic bet is reusable developer-owned bindings. Developers still supply the concrete bridge
to selectors, endpoints, fixtures, handlers, and adapters, but that work should be occasional and
amortized across many stakeholder-authored specs.

## MVP Shape

The first credible proof should split the two hard problems:

- **Partial Experiment fallback:** normalization-hard and execution-stubbed. Proves deterministic
  structure, glossary-backed classification, ambiguity handling, and honest diagnostics on the
  richest DPS domain rule.
- **Flat Delivery Fee:** execution-real and normalization-easy. Proves the in-memory Playwright
  projection and binding-reuse story against a minimal fixture app.

## Non-Goals

- AAW will not guess how an application works without human-supplied vocabulary and bindings.
- AAW is not a test runner; it coordinates trusted tools.
- AAW is not Gherkin and not mere documentation.
- AAW will not promise correct tests from vague specs.
- AAW will not replace all hand-written tests, product discovery, QA judgment, or code review.

## Language

**Human Spec**: A Markdown-authored document written for humans first and analyzed into
source-backed artifacts. Human Specs may contain prose, headings, lists, tables, domain vocabulary,
examples, and ambiguous phrasing that needs validation. _Avoid_: Gherkin feature, prompt, test
script

**Surface Analysis**: The deterministic analysis phase that turns a **Human Spec** into source
structure. It may use parser libraries internally, but it should not rely on LLM advice to produce
accepted source structure. LLM Advisory consumes source artifacts later as untrusted suggestion
data. _Avoid_: LLM AST, raw parser output, model-shaped source structure

**Surface Artifact**: The canonical source-structure artifact produced by **Surface Analysis**. It
represents Markdown-derived structure such as headings, paragraphs, list items, tables, links,
source anchors, source order, and diagnostics, but not grammar candidates, browser behavior, or test
execution. _Avoid_: Intent tree, Playwright AST, generated test

**Semantic Tree**: An AAW-owned structural tree built from Markdown source structure after parsing.
The first Semantic Tree phase rebuilds explicit section containment from heading depth, preserves
statement lists, tables, table rows, table cells, and inline links with URLs, and avoids
interpreting terms, values, or operations as child nodes. _Avoid_: Flattened Markdown text,
LLM-owned AST, classification-as-structure

**Structural Node**: A deterministic **Semantic Tree** node that is a fact of the source document,
such as `document`, `section`, `statementList`, `statement`, `table`, `tableRow`, `tableCell`, or
`link`. Structural Nodes carry source anchors, heading path, role hints, text, metadata, and
children, but not accepted business meaning. _Avoid_: Intent node, resolved term node, generated
step

**Term Index**: A deterministic glossary artifact built from human-maintained Markdown glossary
files. It owns canonical term entries, aliases, relationships, links, source anchors, diagnostics,
and lookup keys. A Term Index is vocabulary evidence, not accepted interpretation of a spec
statement. _Avoid_: Technical binding registry, selector map, LLM-generated glossary

**Deterministic Classification**: The deterministic phase that scans **Semantic Tree** scenario
titles, statements, and table header/data cells against source-backed vocabularies and emits
candidate spans such as `Delivery Fee`, `DF`, `open`, or `save`. Classification records possible
source meaning with provenance and diagnostics, but it does not create structural nodes or
executable intents. _Avoid_: Classification-as-structure, accepted intent, hidden resolver

**Classification Artifact**: A schema-owned record of classified nodes, candidate spans, input
hashes, artifact hashes, provenance, and diagnostics. It is a replayable bridge between source
structure and later normalization. _Avoid_: Runtime plan, generated test file, accepted intent graph

**Classified Span**: A source-node-relative range that may refer to one or more glossary terms or
operation meanings. It preserves all exact-span candidates when a phrase is ambiguous and carries
deterministic provenance plus a source anchor for locks and diagnostics. _Avoid_: Resolved selector,
accepted field binding, normalized operation

**Evaluation Artifact**: A schema-owned comparison of deterministic and optional advisory
classification candidates against human-labeled ground truth. It currently scores term-span and
operation labels, records agreement buckets and ground-truth correctness status, supports negative
labels, and reports predictions outside labeled spans, so `advisory-only`, `conflict`, and unlabeled
model additions do not get mistaken for model value without adjudication. _Avoid_: Oracle-less model
score, production quality gate, accepted intent

**Source Fragment**: An older experimental source-anchored excerpt derived from a **Surface
Artifact**. Source Fragments may remain useful for advisory prompts or future extraction
experiments, but they are not the current canonical path for glossary-backed classification.
_Avoid_: Required intermediate output, generated step, accepted intent

**Grammar Graph**: An older experimental candidate graph built from **Source Fragments** before the
current structural-tree and classification spine. It may remain useful as research input, but it
should not be treated as the canonical AST or required normalization input. _Avoid_: Gherkin AST,
generated command list, LLM-owned parse tree

**Grammar Candidate**: A source-backed node inside the experimental **Grammar Graph**, such as a
possible domain term, quoted value, numeric value, or operation verb. Use current **Classified
Spans** for glossary-backed term candidates. _Avoid_: Accepted intent, resolved selector, runtime
argument

**Interpreter Pipeline**: The staged process that carries a **Human Spec** from discovery through
surface analysis, advisory interpretation, normalization, locking, dispatch, and reporting. Each
stage should have explicit inputs, outputs, diagnostics, and extension points. _Avoid_: Single
compiler pass, hidden prompt chain

**Extension Point**: A typed public hook where consumers can inspect, enrich, reject, transform, or
handle pipeline data without taking ownership of core schemas. Extension Points should receive
source anchors, active configuration, diagnostics access, and relevant helper APIs. _Avoid_:
Unstructured plugin escape hatch, monkey patch

**Visitor Family**: A group of related visitor callbacks for one pipeline phase or concern, such as
surface enrichment, vocabulary resolution, normalization, validation, dispatch, waiting, resource
mapping, or reporting. Visitor Families prevent one generic visitor from becoming a large switch
statement. _Avoid_: Single catch-all visitor, global callback

**Visitor Matcher**: A typed selector, pattern, predicate, or kind registration that decides when a
visitor callback runs. Visitor Matchers should be inspectable so consumers can understand which
callbacks handled a source node, candidate, intent, dependency edge, or dispatch event. _Avoid_:
Hidden if statement, implicit registration order

**Visitor Ordering**: The explicit phase, priority, and tie-break policy used to decide which
matching visitors run and in what order. Registration order may be a fallback tie-breaker, but it
should not be the only ordering rule. _Avoid_: Hidden callback precedence, accidental winner

**Match Trace**: An optional explanation of which visitor matchers ran, which matched, which were
rejected, and why one candidate or visitor result was accepted over another. Match Traces make
visitor behavior inspectable during authoring, debugging, and review. _Avoid_: Unexplainable
resolver behavior, silent precedence

**Visitor Context**: The stage-appropriate metadata and helpers passed to a visitor callback, such
as source anchors, node ancestry, active configuration, glossary matches, candidate interpretations,
diagnostics helpers, prior accepted intents, graph helpers, resource lookup helpers, or runtime
adapter handles. _Avoid_: Unstructured options bag, global mutable state

**Visitor Result**: The structured output returned by a visitor callback, such as candidate data,
accepted transformations, diagnostics, dependency edges, resource mappings, dispatch results, or
artifact patches. Visitor Results let the framework apply changes, record provenance, and validate
artifacts. _Avoid_: Direct artifact mutation, hidden side effect

**Visitor Module**: A consumer-owned module discovered from configured visitor roots. Visitor
Modules export Visitor Export Groups for one or more Visitor Families, and are loaded recursively by
the runner before normalization or dispatch. _Avoid_: Hardcoded visitor import, single central
callback file

**Visitor Export Group**: A named export from a Visitor Module that groups related registrations by
Visitor Family, such as surface, vocabulary, normalize, dispatch, resources, waits, or report. Each
group contains named visitor functions that receive injected Visitor Context. Visitor Export Groups
make module loading inspectable without requiring one default catch-all object. _Avoid_:
Unstructured default export, mixed visitor bag

**Visitor Function**: A function inside a Visitor Export Group. It receives a single injected
Visitor Context argument containing the relevant state, metadata, helper methods, and stage
capabilities for that visitor family. _Avoid_: Static visitor data, positional callback arguments

**Artifact Patch**: A schema-bounded change request against a canonical or candidate artifact. The
framework applies Artifact Patches after ordering, validation, and provenance recording rather than
letting visitors mutate artifacts in place. _Avoid_: Mutable shared artifact, untracked rewrite

**Diagnostic**: A source-anchored structured message emitted by the framework, LLM Advisory, a
visitor, a validator, a wait evaluator, or a runtime handler. Diagnostics should include severity,
code, provenance, and enough context for authoring tools or CI to explain the issue. _Avoid_:
Message-only warning, hidden exception

**Diagnostic Policy**: The caller-owned rule that decides whether diagnostics are acceptable for a
specific mode, such as authoring, normalization, CI, runtime dispatch, or report generation. The
same diagnostic can be advisory in an editor and fatal in CI. _Avoid_: Hardcoded failure behavior,
visitor-owned run policy

**LLM Advisory**: Bounded model assistance used for candidate readings, ambiguity detection,
linguistic normalization, and authoring feedback. LLM Advisory can propose interpretations, but it
does not own canonical artifacts. _Avoid_: LLM authority, model-owned schema

**Advisory Source**: A non-authoritative provider of candidate meaning, such as a general LLM,
fine-tuned model, embedding retrieval, RAG pipeline, glossary retriever, reviewed lock history,
domain classifier, or multi-model comparison. Advisory Sources produce evidence for normalization
but do not mutate canonical artifacts directly. _Avoid_: Hidden resolver, single hardcoded prompt

**Local Advisory Provider**: An **Advisory Source** that runs through a local or self-hosted model
runtime, such as Ollama, and returns the same **Advisory Artifact** contract as hosted providers.
Local Advisory Providers are useful for free/offline experimentation, privacy-sensitive specs, and
comparing model behavior without changing normalization semantics. _Avoid_: Separate local-only AST,
runtime-specific canonical output

**Advisory Artifact**: A schema-owned record of advisory suggestions, rationales, confidence,
alternatives, and diagnostics produced by one or more **Advisory Sources**. Advisory Artifacts make
model and retrieval feedback inspectable before **Intent Normalization** accepts, rejects, or marks
meaning as ambiguous. _Avoid_: Raw model text, prompt-only side channel

Term suggestions may carry a typed `termId` when they refer to a known **Term Index** entry. Generic
details remain useful context, but evaluation treats typed `termId` as the only scorable glossary
identity. A term suggestion without `termId` is still model activity at that source span; it is
recorded as an unresolved prediction rather than being parsed from prose details.

**Candidate Interpretation**: A proposed reading of source text that can help normalization but must
be validated before it becomes accepted intent. Candidate Interpretations are useful when different
authors express the same meaning in different linguistic styles. _Avoid_: Accepted intent, hidden
guess

**Candidate Dependency Edge**: A proposed **Dependency Edge** produced by LLM Advisory, a visitor,
or another non-authoritative stage. Candidate Dependency Edges may explain possible ordering,
readiness, or semantic dependency, but they are not accepted graph structure until validated or
locked. _Avoid_: Implicit accepted dependency, hidden scheduler hint

**Intent Normalization**: The future phase that resolves the **Semantic Tree**, **Term Index**,
**Classification Artifact**, optional **Advisory Artifacts**, context, and consumer resolution rules
into source-backed **Canonical Intents**. _Avoid_: Free-form prompt response, resource mapping,
LLM-owned normalization

**Intent Artifact**: The canonical, serializable product output of **Intent Normalization**. It
contains accepted intents, partial intents, source anchors, diagnostics, and schema metadata, but no
concrete runtime resources. _Avoid_: Runtime dispatch, generated Playwright file

**Intent Artifact Schema Validation**: Runtime validation of **Intent Artifact** records and graph
references against the active schema version. Validation rejects unknown v0 intent kinds, unknown
resolution statuses, unknown v0 dependency edge kinds, missing source anchors, invalid group or edge
references, and concrete runtime resources inside canonical payloads. _Avoid_: Type-only contract,
silent malformed artifact

**Schema Adapter**: An internal boundary around the runtime validation library used to validate
schema-owned artifacts. The adapter keeps public artifacts and pipeline code from depending directly
on Valibot details, preserving the option to change validation libraries later. _Avoid_: Scattered
validator imports, schema-library-shaped domain code

**Schema Public API Boundary**: The rule that public consumers receive stable artifact types and
validation functions rather than raw validation-library schema objects. Raw Valibot schemas stay
internal while the artifact shape is still evolving. _Avoid_: Exported Valibot schema contract,
schema-library leakage

**Intent Resolution Status**: The normalization status of source-backed meaning inside an **Intent
Artifact**, such as accepted, partial, unsupported, or ambiguous. Execution may use only accepted
intents, but non-accepted statuses remain part of the artifact for diagnostics, authoring, review,
and debug output. _Avoid_: Dropped source, vague normalization error

**Intent Graph**: The dependency-aware structure inside an **Intent Artifact**. It preserves stable
source order while also allowing explicit dependencies, grouped intents, readiness requirements, and
non-flat relationships between accepted intents. _Avoid_: Flat step list only, hidden async chain

**Dependency Edge**: A source-backed relationship between intents that affects ordering, readiness,
or interpretation. Dependency Edges should carry provenance so consumers can distinguish source
order, explicit author wording, section or table structure, visitor decisions, and accepted advisory
suggestions. _Avoid_: Hidden inferred order, unexplainable scheduler rule

**V0 Dependency Edge Vocabulary**: The first generic **Dependency Edge** relationship set: after,
requires, waitsFor, uses, and guards. Domain relationships such as overrides, fills, fallsBackTo, or
competesWith should remain payload or domain metadata unless execution ordering or projection
requires graph semantics. _Avoid_: Domain-specific graph edge by default, hidden execution link

**Dependency Provenance**: Metadata that explains why a **Dependency Edge** exists. Provenance lets
the system start with conservative inference while leaving room for richer dependency inference
later without changing the core graph shape. _Avoid_: Opaque dependency, model-only rationale

**Execution Projection**: A derived ordered view of an **Intent Graph** that a dispatcher can run.
The projection may be sequential for v1, but it should be derived from explicit order and dependency
metadata rather than treated as the whole artifact. _Avoid_: Canonical execution-only list

**Build-Time Test Projection**: An ephemeral projection created while tests are being built or
loaded. It turns accepted source-backed meaning into test-runner registrations in memory, without
writing intermediary test files to disk. _Avoid_: Generated test file, committed test artifact

**Test Entrypoint**: A small consumer-owned test script target that points the test runner at a
library-owned runner file plus configuration. The Test Entrypoint delegates discovery, visitor
loading, normalization, projection, and in-memory test registration to AAW. _Avoid_: Generated spec
file, hand-written duplicate test wrapper

**Debug Artifact**: An opt-in file or report emitted only to inspect, explain, or troubleshoot the
pipeline. Debug Artifacts are not required for execution and are never the source of truth. _Avoid_:
Required intermediate output, committed generated source

**Canonical Intent**: A schema-defined normalized instruction with a stable namespaced kind and
typed payload. A Canonical Intent captures source-backed meaning without embedding selectors,
endpoint routes, fixture implementations, or runtime handles. _Avoid_: Step definition, selector
command, endpoint binding

**Canonical Intent Record**: The artifact record for one **Canonical Intent**. It carries stable
identity, **V0 Intent Vocabulary** kind, **Intent Resolution Status**, source reference, optional
**Intent Group** reference, runtime-agnostic **Intent Payload**, optional execution policy, guards,
wait conditions, provenance, and diagnostics, but excludes concrete runtime resources and generated
test code. _Avoid_: Runtime command object, generated test step

**Core Intent Vocabulary**: The small closed set of top-level **Canonical Intent** kinds supported
by an intent schema version. Consumers can add meaning through payloads, arguments, extensions,
visitors, handlers, and resource mappings, but should not invent arbitrary top-level kinds. Core
intent kinds describe source-backed meaning, not the runtime system that fulfills it. _Avoid_:
Consumer-owned top-level kind, domain-specific core kind, Playwright kind, MSW kind

**V0 Intent Vocabulary**: The first locked **Core Intent Vocabulary**: **Setup Intent**, **Action
Intent**, **Assertion Intent**, **Capture Intent**, and **Wait Intent**. Unknown top-level
**Canonical Intent** kinds should fail schema validation; extensibility belongs in payload metadata,
extensions, visitors, handlers, resource mappings, guards, groups, and graph edges. _Avoid_:
Provisional extra kind, consumer-specific top-level kind

**Intent Group**: A structural container for related **Canonical Intents**, such as a scenario,
case, section, table row, or inherited context area. Intent Groups organize and scope intent
resolution but are not executable top-level intent kinds. _Avoid_: Case intent, context intent,
scenario command

**Intent Group Record**: The artifact record for one **Intent Group**. It carries stable identity,
group kind, source reference, parent group reference, title or label, role metadata, inherited
policy or guards, context, and diagnostics so hierarchy remains inspectable without becoming
executable intent. _Avoid_: Group string only, hidden section role

**Table Intent Group**: An **Intent Group** derived from a source table or matrix. The table
provides row identity, column roles, inherited section meaning, and row-scoped context; individual
rows or cells may normalize into ordinary intents. _Avoid_: Table intent, matrix command

**Business Rule Context**: Source-backed product rule text that informs normalization, vocabulary,
and later assertions without automatically becoming executable intent. Business Rule Context becomes
an **Assertion Intent** only when source structure frames it as a check, expected outcome, or
scenario-specific verification. _Avoid_: Automatic rule test, hidden assertion

**Inherited Setup Context**: Source-backed context inherited by one or more specs that can normalize
into **Setup Intents** when it describes required runtime state, such as logged-in users or active
business entities. Inherited setup context differs from safety or environment policy, which
constrains where and how execution may run. _Avoid_: Global hidden setup, environment command

**Safety Policy**: Source-backed or configured rules that constrain whether a scenario is allowed to
run, such as forbidding write scenarios against production. Safety Policy informs diagnostics and
execution gating, not the core intent vocabulary. _Avoid_: Safety intent, production setup command

**Intent Execution Policy**: Source-backed metadata that changes how an intent or **Intent Group**
should be considered for execution, such as optionality, skip behavior, or conditional
applicability. Execution policy is not a top-level intent kind. _Avoid_: Optional intent, skip
command

**Intent Guard**: A source-backed condition attached to an intent or **Intent Group** that describes
when it applies. Intent Guards represent conditional meaning without creating an `if` intent kind.
_Avoid_: If intent, branch command, hidden conditional

**Intent Payload**: The typed source-backed data transported by a **Canonical Intent**. Payloads may
carry generic values, domain descriptions, definitions, references, wait requirements, and bounded
extension data, but they should not contain concrete runtime resources. _Avoid_: Raw bag of values,
runtime state

**Intent Argument**: A typed source-backed value inside a **Canonical Intent**, such as a UI target
description, domain target description, network target description, text value, number value, or
path reference. _Avoid_: Unanchored primitive, hidden binding

**Intent Extension**: A schema-bounded area inside an **Intent Payload** for consumer-specific
metadata, domain hints, or project policy. Intent Extensions create room for proprietary meaning
without expanding the core kind vocabulary casually. _Avoid_: Free-form top-level intent, bypassed
schema

**Setup Intent**: A descriptive **Canonical Intent** that states required starting state, data
shape, availability, absence, permission, feature flag, controlled failure policy, retry behavior,
or operation outcome before or during runtime actions. Setup Intents do not prescribe how that state
or condition is fulfilled. _Avoid_: Fixture command, MSW command, database seed instruction

**Action Intent**: A descriptive **Canonical Intent** that represents something an actor or system
does, such as opening, creating, saving, uploading, validating, retrying, reordering, or
calculating. Action Intents stay broad at the top level; routing and fulfillment should be guided by
typed metadata such as actor, operation, target, inputs, modality, and domain meaning. _Avoid_: UI
action kind, system action kind, Playwright command

**Operation Meaning**: The source-backed operation carried inside an **Action Intent**, such as add,
remove, move, reorder, fill, set, select, upload, download, validate, calculate, retry, or save.
Operation Meaning is action metadata, not a top-level intent kind. _Avoid_: Add intent, remove
intent, reorder intent

**Operation Outcome Meaning**: A source-backed statement that an operation succeeds, fails, is
rejected, explains an error, or produces a result. Outcome meaning may normalize into **Setup
Intents** when it describes controlled scenario behavior and into **Assertion Intents** when it
describes an observed expected result. Section role and source structure decide the distinction.
_Avoid_: Success intent, failure intent, rejected intent

**Assertion Intent**: A descriptive **Canonical Intent** that represents an expected outcome, state,
value, ordering, absence, presence, or unchanged condition. Assertion Intents stay broad at the top
level; routing and fulfillment should be guided by typed metadata such as subject, expectation,
expected value, comparison details, evidence type, and domain meaning. _Avoid_: UI assertion kind,
network assertion kind, Playwright expect command

**Absence Meaning**: A source-backed statement that something does not exist, is not visible, is not
used, or should not contribute to an outcome. Absence Meaning belongs inside a **Setup Intent** when
it is a precondition and inside an **Assertion Intent** when it is an expected result. _Avoid_:
Absence intent, negative intent kind

**Capture Intent**: A descriptive **Canonical Intent** that binds a source-backed value, reference,
or produced artifact for later use by other intents. Capture Intents make reuse and dependencies
explicit without saying whether the value comes from UI text, a network response, fixture state,
file output, or a domain adapter. _Avoid_: Hidden action metadata, Playwright text read, runtime
variable assignment

**Wait Intent**: A descriptive **Canonical Intent** that represents an explicit author-requested
wait as a meaningful step in the scenario. Wait Intents differ from **Wait Conditions**, which may
also appear as readiness metadata attached to another intent or dependency edge. _Avoid_: Implicit
readiness metadata, Playwright wait command

**Wait Condition**: A schema-bounded readiness requirement carried by an intent or dependency edge.
Wait Conditions can describe waiting for another intent, a source-backed target, a duration, a
network condition, or a domain condition without embedding concrete selectors or runtime handles.
_Avoid_: Playwright wait command, free-form wait JSON

**Wait Evaluator**: A consumer-owned runtime callback that decides whether a **Wait Condition** is
satisfied in the current environment. Wait Evaluators may use Playwright, MSW, fixtures, domain
adapters, or other runtime state, but those resources are not serialized into the intent artifact.
_Avoid_: Normalizer rule, canonical resource binding

**Cleanup Policy**: The runner-owned or consumer-owned lifecycle rule that restores environment,
fixture, mocked network, or adapter state outside the canonical intent graph. Cleanup is not a v0
core intent kind unless the source text describes product behavior that should instead normalize
into ordinary action and assertion intents. _Avoid_: Cleanup intent, fixture reset step

**Intent Dispatcher**: The runtime coordinator that walks an **Execution Projection**, respects
dependency and wait metadata, invokes wait evaluators, and delivers accepted intents to handlers.
_Avoid_: Intent handler, normalizer

**Fulfillment Strategy**: The consumer-owned runtime choice for satisfying a descriptive intent,
such as using MSW, fixtures, browser setup, file IO, domain adapters, or real application state. A
Fulfillment Strategy belongs to handlers and mappings, not canonical intent payloads. _Avoid_:
Serialized selector, embedded handler name

**Normalization Visitor**: A consumer-provided callback that helps resolve **Semantic Tree**
structure, **Term Index** entries, **Classification Artifact** spans, vocabulary hints, and optional
advisory candidates into accepted, partial, unsupported, or ambiguous **Canonical Intents**.
Normalization Visitors should be source-backed and side-effect-light. _Avoid_: Runtime handler,
parser rule

**Intent Visitor**: A broader consumer-provided callback that receives source-backed intent or
surface metadata and contributes consumer-specific resolution, transformation, diagnostics, or
dispatch behavior. _Avoid_: Gherkin step definition, hidden runtime command

**Intent Handler**: Runtime consumer-owned logic that receives a dispatched **Canonical Intent** and
performs behavior through tools such as Playwright, MSW, fixtures, or application-specific adapters.
_Avoid_: Normalizer, LLM callback

**Resource Mapping**: The consumer-owned mapping from source-backed arguments to concrete resources
such as selectors, routes, fixtures, MSW handlers, page helpers, or domain adapters. _Avoid_:
Glossary entry, intent payload

**Intent Lock**: A persisted record of accepted normalization choices keyed to source content and
source anchors. Intent Locks preserve reviewed choices without adding hidden annotations to the
Human Spec. _Avoid_: Inline hidden metadata, fuzzy reuse

## Example Dialogue

Product expert: "I wrote that a Delivery Fee save should fail once and then work after retrying."

Developer: "That stays in the Human Spec as product language. Surface Analysis anchors the sentence,
the Semantic Tree preserves its section context, deterministic classification identifies glossary
terms, and optional LLM Advisory may suggest a reading. Intent Normalization can later turn accepted
meaning into a source-backed setup intent plus a retry action."

Product expert: "So does the spec mention MSW?"

Developer: "No. DPS-owned Intent Handlers decide whether that setup intent is fulfilled through MSW,
fixtures, or another adapter."
