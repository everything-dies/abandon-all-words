# Abandon All Words Context

This context defines the language used to discuss human-authored specs, source structure, intent
normalization, and consumer-owned execution behavior.

## Language

**Human Spec**: A Markdown-authored document written for humans first and analyzed into
source-backed artifacts. Human Specs may contain prose, headings, lists, tables, domain vocabulary,
examples, and ambiguous phrasing that needs validation. _Avoid_: Gherkin feature, prompt, test
script

**Surface Analysis**: The deterministic analysis phase that turns a **Human Spec** into source
structure. It may use parser libraries and bounded LLM advice internally, but the accepted output is
owned by the project schema. _Avoid_: LLM AST, raw parser output

**Surface Artifact**: The canonical source-structure artifact produced by **Surface Analysis**. It
represents headings, blocks, sentences, phrases, links, tables, source anchors, diagnostics, and
grammar relations, but not browser behavior or test execution. _Avoid_: Intent tree, Playwright AST,
generated test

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

**Candidate Interpretation**: A proposed reading of source text that can help normalization but must
be validated before it becomes accepted intent. Candidate Interpretations are useful when different
authors express the same meaning in different linguistic styles. _Avoid_: Accepted intent, hidden
guess

**Candidate Dependency Edge**: A proposed **Dependency Edge** produced by LLM Advisory, a visitor,
or another non-authoritative stage. Candidate Dependency Edges may explain possible ordering,
readiness, or semantic dependency, but they are not accepted graph structure until validated or
locked. _Avoid_: Implicit accepted dependency, hidden scheduler hint

**Intent Normalization**: The phase that resolves a **Surface Artifact** into source-backed
**Canonical Intents** using the glossary, vocabulary hints, context, candidate interpretations, and
consumer resolution rules. _Avoid_: Free-form prompt response, resource mapping

**Intent Artifact**: The canonical, serializable product output of **Intent Normalization**. It
contains accepted intents, partial intents, source anchors, diagnostics, and schema metadata, but no
concrete runtime resources. _Avoid_: Runtime dispatch, generated Playwright file

**Intent Graph**: The dependency-aware structure inside an **Intent Artifact**. It preserves stable
source order while also allowing explicit dependencies, grouped intents, readiness requirements, and
non-flat relationships between accepted intents. _Avoid_: Flat step list only, hidden async chain

**Dependency Edge**: A source-backed relationship between intents that affects ordering, readiness,
or interpretation. Dependency Edges should carry provenance so consumers can distinguish source
order, explicit author wording, section or table structure, visitor decisions, and accepted advisory
suggestions. _Avoid_: Hidden inferred order, unexplainable scheduler rule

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

**Core Intent Vocabulary**: The small closed set of top-level **Canonical Intent** kinds supported
by an intent schema version. Consumers can add meaning through payloads, arguments, extensions,
visitors, handlers, and resource mappings, but should not invent arbitrary top-level kinds. _Avoid_:
Consumer-owned top-level kind, domain-specific core kind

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
shape, availability, absence, failure policy, or operation outcome before runtime actions proceed.
Setup Intents do not prescribe how that state is fulfilled. _Avoid_: Fixture command, MSW command,
database seed instruction

**Wait Condition**: A schema-bounded readiness requirement carried by an intent or dependency edge.
Wait Conditions can describe waiting for another intent, a source-backed target, a duration, a
network condition, or a domain condition without embedding concrete selectors or runtime handles.
_Avoid_: Playwright wait command, free-form wait JSON

**Wait Evaluator**: A consumer-owned runtime callback that decides whether a **Wait Condition** is
satisfied in the current environment. Wait Evaluators may use Playwright, MSW, fixtures, domain
adapters, or other runtime state, but those resources are not serialized into the intent artifact.
_Avoid_: Normalizer rule, canonical resource binding

**Intent Dispatcher**: The runtime coordinator that walks an **Execution Projection**, respects
dependency and wait metadata, invokes wait evaluators, and delivers accepted intents to handlers.
_Avoid_: Intent handler, normalizer

**Fulfillment Strategy**: The consumer-owned runtime choice for satisfying a descriptive intent,
such as using MSW, fixtures, browser setup, file IO, domain adapters, or real application state. A
Fulfillment Strategy belongs to handlers and mappings, not canonical intent payloads. _Avoid_:
Serialized selector, embedded handler name

**Normalization Visitor**: A consumer-provided callback that helps resolve **Surface Artifact**
structure, glossary matches, vocabulary hints, and candidate interpretations into accepted, partial,
unsupported, or ambiguous **Canonical Intents**. Normalization Visitors should be source-backed and
side-effect-light. _Avoid_: Runtime handler, parser rule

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
LLM Advisory may suggest that it means a temporary save failure, and Intent Normalization can turn
that into a source-backed setup intent plus a retry action."

Product expert: "So does the spec mention MSW?"

Developer: "No. DPS-owned Intent Handlers decide whether that setup intent is fulfilled through MSW,
fixtures, or another adapter."
