# Human Spec Testing

> Historical reference: this imported context predates the current AAW direction. Current repo
> vocabulary lives in `/CONTEXT.md` and centers Structural Semantic Tree, Term Index, deterministic
> Classification Artifact, optional LLM Advisory, and in-memory test projection rather than managed
> LLM normalization or generated test files.

This context describes a human-authored markdown language whose text is preserved as deterministic source structure and normalized into canonical intents before later layers attach concrete resources and behavior.

## Language

**Human Spec**:
A markdown-authored instruction document written for humans first and parsed into lexical and grammatical structure. A **Human Spec** may contain precise instructions, proprietary vocabulary, domain terms, and ambiguous phrases that need validation.
_Avoid_: Feature file, Gherkin scenario, prompt

**Spec Tree**:
An ambiguous umbrella term for structured **Human Spec** output. Prefer **Surface Artifact** for deterministic source and grammar structure, and **Intent Artifact** for normalized product output.
_Avoid_: Canonical output, final artifact

**Surface Tree**:
A domain-agnostic lexical and grammatical representation of **Human Spec** text. A **Surface Tree** contains both a containment tree and grammar-level relation graph, and does not represent test semantics, browser behavior, mocks, assertions, proprietary vocabulary meaning, or execution intent.
_Avoid_: Executable intent tree, test model, Playwright AST

**Surface Artifact**:
The emitted canonical source-structure output for a parsed **Human Spec** or **Spec Block**. A **Surface Artifact** contains the relevant **Surface Tree**, **Surface Relations**, and **Source Anchors** needed for diagnostics, tooling, and intent anchoring.
_Avoid_: Runtime test plan, semantic model, generated test

**File-Level Emission**:
The first emission strategy for **Surface Artifacts**, where a changed **Human Spec** file is reparsed and re-emitted as a whole. **Spec Blocks** still keep stable anchors so later block-level emission can be introduced without changing traversal concepts.
_Avoid_: Whole repository emission, mandatory block-level cache

**Partial Surface Artifact**:
A **Surface Artifact** emitted when some grammar or relation details cannot be resolved. A **Partial Surface Artifact** preserves deterministic structure where possible and includes diagnostics for unresolved or ambiguous parts.
_Avoid_: Failed file, silent guess

**Diagnostic Policy**:
The caller-owned rule for deciding whether **Surface Artifact** diagnostics are acceptable. The surface compiler emits diagnostic severities and codes, but **Diagnostic Policy** decides whether a run fails.
_Avoid_: Compiler-owned test failure policy, hidden enforcement

**Surface Diagnostic**:
A diagnostic emitted by the **Surface Compiler** about lexical, grammatical, markdown, source, or normalization uncertainty in a **Surface Artifact**.
_Avoid_: Pattern failure, runtime error

**Pattern Diagnostic**:
A diagnostic emitted by the **Consumer Resolution Layer** about **Traversal Pattern** matching, unresolved **Resolution Slots**, **Binding Ambiguity**, or **Resolution Graph** issues.
_Avoid_: Surface parse diagnostic, browser error

**Authoring Report**:
A presentation-layer view that combines **Surface Diagnostics**, **Pattern Diagnostics**, and optional **Match Traces** for humans or tools. An **Authoring Report** does not replace the underlying artifacts, matches, or diagnostics.
_Avoid_: Core artifact, merged internal model

**Output Mode**:
The caller-selected format for programmatic or command-line output. **Output Mode** can produce structured JSON for integrations and human-readable authoring feedback for tools that choose to display it.
_Avoid_: CLI-only output, human-only output, machine-only output

**Diagnostic Anchor**:
The source range and artifact IDs attached to a diagnostic. A **Diagnostic Anchor** lets the same diagnostic support editor feedback and programmatic inspection.
_Avoid_: Message-only diagnostic, unanchored warning

**Traversal Pattern**:
A consumer-authored expression that searches a **Surface Artifact** for a grammatical shape and produces matched values for a later callback. A **Traversal Pattern** describes how to find text structure, not what behavior should execute.
_Avoid_: Generated command, semantic rule, test step implementation

**Candidate Traversal**:
An opt-in traversal mode where **Traversal Patterns** may match **Surface Candidates** in addition to canonical categories and relations. **Candidate Traversal** is explicit so default matching remains predictable.
_Avoid_: Implicit candidate match, unstable default traversal

**Alternative Traversal**:
An explicit traversal mode that returns all canonical and candidate alternatives for a matching request. **Alternative Traversal** is intended for debugging, visualization, and advanced ambiguity-aware resolvers.
_Avoid_: Default duplicate matching, hidden ambiguity expansion

**Match Provenance**:
Metadata on a **Pattern Match** that explains whether the match came from canonical structure or **Candidate Traversal**. **Match Provenance** prevents duplicate-looking matches from hiding their source.
_Avoid_: Unexplained candidate match, duplicate source-span match

**Surface Helper**:
A traversal helper named after surface grammar, such as a noun phrase, verb, modifier, or determiner. **Surface Helpers** belong to the domain-agnostic traversal layer.
_Avoid_: Consumer intent helper, runtime action helper

**Intent Helper**:
A consumer-defined helper that expresses a domain or workflow concept on top of **Surface Helpers** and **Resolution Slots**. **Intent Helpers** are not part of the surface compiler's core vocabulary.
_Avoid_: Core grammar category, parser-owned concept

**Pattern Match**:
The values resolved by a **Traversal Pattern** from a **Surface Artifact**. A **Pattern Match** may include nodes, spans, relations, source anchors, and metadata selected by the pattern.
_Avoid_: Runtime action, browser command, mock definition

**Match Trace**:
An optional explanation of how a **Traversal Pattern** matched or failed. A **Match Trace** records clause-level successes, failures, provenance, and unresolved slots for debugging and authoring tools.
_Avoid_: Hidden resolver behavior, unexplainable match

**Trace Mode**:
The caller-selected level of **Match Trace** generation. **Trace Mode** can disable tracing, record failed matches only, or record all matching activity.
_Avoid_: Always-on trace, hidden debug setting

**Derived Binding**:
A consumer-produced value created from a **Pattern Match** for later pattern resolution. A **Derived Binding** can be consumed by other patterns but is not itself a terminal behavior.
_Avoid_: Side effect, runtime command

**Binding Value**:
The explicit value carried by a **Consumer Binding** or **Derived Binding**. A **Binding Value** may be a primitive, source-backed reference, or collection, but it should not hide side effects or implicit mutation.
_Avoid_: Hidden mutable object, implicit command

**Terminal Callback**:
A consumer callback that acts on fully resolved pattern values. A **Terminal Callback** is where behavior is attached after matching and binding have completed.
_Avoid_: Intermediate resolver, parser callback

**Consumer Binding**:
A consumer-defined interpretation attached to **Consumer Vocabulary** or a **Pattern Match**. A **Consumer Binding** may give meaning to nouns, verbs, acronyms, aliases, or other proprietary language within a matching context, but it is not produced by the surface compiler.
_Avoid_: Surface category, parser-owned meaning

**Candidate Resolver**:
A reusable consumer-defined resolver that can propose **Consumer Bindings** when a **Resolution Context** asks for them. A **Candidate Resolver** does not finalize meaning globally.
_Avoid_: Global binding, final dictionary entry

**Resolution Context**:
The active pattern, surrounding grammar, and consumer-defined constraints used to resolve a **Consumer Binding**. A **Resolution Context** allows the same source phrase to resolve differently in different patterns.
_Avoid_: Global dictionary lookup, parser-owned semantics

**Resolution Graph**:
The dependency graph between **Traversal Patterns**, **Candidate Resolvers**, and **Derived Bindings** during consumer-side resolution. A **Resolution Graph** must detect cycles and report diagnostics rather than recursing indefinitely.
_Avoid_: Registration-order recursion, infinite matching

**Binding Ambiguity**:
A consumer-side condition where multiple **Candidate Resolvers** or **Derived Bindings** can satisfy the same **Resolution Context** without an explicit precedence rule. **Binding Ambiguity** is reported as a diagnostic rather than silently choosing a winner.
_Avoid_: Implicit best match, nondeterministic winner

**Binding Precedence**:
An explicit consumer-defined rule for choosing between otherwise valid **Candidate Resolvers** or **Derived Bindings** in a **Resolution Context**. **Binding Precedence** must be inspectable and deterministic.
_Avoid_: Declaration-order winner, hidden tie-break

**Resolution Slot**:
The typed position in a **Resolution Context** that asks for a compatible **Binding Value**. A **Resolution Slot** can constrain both surface grammar shape and consumer-defined value kind; **Binding Precedence** applies within a **Resolution Slot**, not globally across unrelated resolver families.
_Avoid_: Global precedence pool, untyped match position

**Surface Normalization**:
The deterministic step that converts package-specific parser output into this project's **Surface Artifact** schema. **Surface Normalization** owns the public categories and relation terms.
_Avoid_: Exposing upstream parser ASTs, package-owned schema

**Surface Compiler**:
The internal library layer that parses **Human Specs** into **Surface Artifacts**. The **Surface Compiler** is separate from consumer-side resolution and does not attach domain or execution meaning.
_Avoid_: Consumer DSL, Playwright compiler, semantic resolver

**Parser Library**:
The programmatic package that provides the **Surface Compiler** and related artifact APIs. The **Parser Library** is primarily imported by other libraries rather than used directly as an end-user CLI.
_Avoid_: Test runner CLI, Playwright integration library

**Async Parser API**:
The default programmatic parser API that returns promises for file, directory, cache, worker, and advisory-capable parsing. **Async Parser API** is the public contract even when a specific parse does not use network or LLM assistance.
_Avoid_: Sync-first public parser API

**Consumer Resolution Layer**:
The separate library layer that consumes **Surface Artifacts** through **Traversal Patterns**, **Resolution Slots**, **Candidate Resolvers**, and callbacks. The **Consumer Resolution Layer** is built on top of the **Surface Compiler** output.
_Avoid_: Surface compiler, grammar parser

**Main Library**:
The higher-level package that depends on the **Parser Library**, exposes **Intent Artifacts** as the primary product output, and connects mapped intents to Playwright, MSW, and related testing tools.
_Avoid_: Parser library, surface compiler

**Intent Artifact**:
The canonical product output that represents a **Human Spec** as schema-defined **Canonical Intents** with source anchors. An **Intent Artifact** is separate from a **Surface Artifact** and is the action-like artifact consumers primarily handle.
_Avoid_: Surface artifact, grammar tree, raw LLM response

**Canonical Intent**:
A schema-defined action-like normalized instruction with a **Namespaced Kind** and **Intent Payload**, such as filling a UI target, clicking a UI target, asserting a state, or serving a described network response. A **Canonical Intent** captures parsed details and source-backed context, but not concrete selectors, endpoint routes, or resource bindings.
_Avoid_: Grammar match, Playwright command, selector, endpoint route, consumer binding

**Intent Payload**:
The typed source-backed details carried by a **Canonical Intent**, including parsed entities, values, path references, setup relations, repeat counts, readiness requirements, and provenance. An **Intent Payload** is serializable and descriptive; it is not a resolved runtime object.
_Avoid_: Reducer state, runtime resource, loaded file content, hidden binding

**Wait Condition**:
A serializable readiness requirement carried by an **Intent Payload**, usually inside `waitFor`. A **Wait Condition** may have an `id`, a **Namespaced Kind**, and a schema-bounded payload for values such as durations, source-backed targets, or references to other intents, but it does not contain resolved selectors, endpoint bindings, or runtime handles.
_Avoid_: Temporal graph, selector wait, runtime wait handle, free-form wait JSON

**Intent Argument**:
A typed, source-backed value inside a **Canonical Intent**, such as a UI target description, domain target description, network target description, text value, number value, path value, or response description. Every **Intent Argument** keeps source text or a **Source Anchor** so downstream mapping remains inspectable.
_Avoid_: Unanchored primitive, runtime resource, selector, concrete endpoint route, hidden binding

**Argument Kind**:
The namespaced string that classifies an **Intent Argument**, such as `ui.target`, `domain.target`, `network.target`, `value.text`, or `value.path-ref`. Core **Argument Kinds** stay generic; consumer extensions may add namespaced kinds, but domain-specific target kinds are discouraged.
_Avoid_: delivery-fee target kind, unnamespaced custom kind, runtime resource kind

**Namespaced Kind**:
A lowercase dot-separated kind string whose segments may use hyphens, such as `ui.fill`, `ui.drag-and-drop`, `network.serve`, or `value.path-ref`. **Namespaced Kinds** are used for core and extension identifiers so schema names remain readable and collision-resistant.
_Avoid_: camelCase kind, arbitrary label, unversioned plugin id

**Core Intent Vocabulary**:
The small closed set of top-level **Canonical Intent** kinds supported by a given **Intent Schema Version**. The **Core Intent Vocabulary** is controlled by the library so normalizer output remains stable and comparable across consumers.
_Avoid_: Arbitrary custom intent kind, consumer-owned top-level kind

**V1 Core Intent Vocabulary**:
The first **Core Intent Vocabulary**, limited to `setup.group`, `setup.state`, UI interaction and assertion kinds, `network.serve`, `system.ambiguous`, and `system.unsupported`. **V1 Core Intent Vocabulary** deliberately excludes storage, cookies, and broad domain configuration until concrete corpus pressure justifies schema expansion.
_Avoid_: Broad automation vocabulary, domain setup vocabulary

**Network Serve Intent**:
A **Canonical Intent** that declares what response should be served for a source-backed network target description. A **Network Serve Intent** uses author-facing serving language and leaves concrete endpoint details to **Resource Mapping**.
_Avoid_: HTTP mock, route interceptor, MSW handler, concrete endpoint binding

**Setup Intent**:
A **Canonical Intent** that declares initial state or grouped setup conditions before interactions occur. A **Setup Intent** is source-backed and relation-limited; it does not bind domain resources or execute setup by itself.
_Avoid_: Domain configure command, database seed command, hidden resource binding

**Setup Group**:
A parent **Setup Intent** that preserves a source block grouping multiple setup conditions, such as a `Start with:` block followed by bullets. A **Setup Group** owns child setup intents in the canonical artifact even when execution tools later consume a flattened ordered view.
_Avoid_: Flattened canonical setup, anonymous setup batch

**Setup Relation**:
The constrained relation inside a **Setup Intent** that describes how a source-backed target should initially exist, such as absent, present, containing a value, equal to a value, counted, empty, or loaded from a source. **Setup Relations** keep setup expressive without turning setup into arbitrary domain commands.
_Avoid_: Free-form setup verb, domain action, execution command

**Intent Extension**:
A schema-bounded extension area inside a **Canonical Intent** for consumer-specific metadata or domain hints. An **Intent Extension** must not replace the **Core Intent Vocabulary** or bypass validation.
_Avoid_: Free-form top-level intent, raw plugin command

**Intent Normalization**:
The step that narrows varied **Human Spec** wording into **Canonical Intents**. **Intent Normalization** may use managed LLM output, but its accepted result must validate against the **Intent Schema Version**.
_Avoid_: Grammar traversal, free-form prompt response

**Managed LLM Normalization**:
A curated LLM workflow used by the **Main Library** to produce candidate **Intent Artifacts** from **Human Specs** and **Surface Artifacts**. **Managed LLM Normalization** is constrained by schema validation, diagnostics, and artifact locking.
_Avoid_: Arbitrary model output, parser-owned grammar structure

**Normalizer Input**:
The bounded input given to **Managed LLM Normalization**, consisting of raw **Human Spec** text plus selected **Surface Artifact** structure such as anchors, blocks, lists, tables, links, and prose fragments. **Normalizer Input** does not include consumer resource bindings.
_Avoid_: Raw text only, consumer binding context, execution context

**Vocabulary Hint**:
A bounded project-provided description of **Consumer Vocabulary**, such as a known term, alias, or coarse kind. A **Vocabulary Hint** can help **Managed LLM Normalization** preserve proprietary language, but it must not include executable bindings or concrete resources.
_Avoid_: Resource mapping, selector binding, executable resolver

**Intent Schema Version**:
The explicit version of the **Intent Artifact** shape and supported **Canonical Intent** vocabulary. **Intent Schema Version** evolves independently from **Surface Schema Version**.
_Avoid_: Surface schema version, implicit model-version schema

**Locked Intent Artifact**:
An accepted **Intent Artifact** stored or emitted so unchanged source and compatible normalization inputs reuse the same canonical output. **Locked Intent Artifacts** make product behavior reproducible without claiming that every cold LLM call is byte-identical forever.
_Avoid_: Fresh model guess, mathematical model determinism

**Intent Lock**:
The persisted form of a **Locked Intent Artifact**, including accepted intents and authoring choices such as **Ambiguity Resolution**. An **Intent Lock** is keyed to source content and anchors so edited source invalidates stale choices.
_Avoid_: Inline hidden markdown annotation, unkeyed editor choice

**Strict Span Invalidation**:
The v1 rule that any source-span content change invalidates the corresponding **Intent Lock** entry. **Strict Span Invalidation** favors regenerating too much over preserving stale normalized intent data.
_Avoid_: Fuzzy lock reuse, similarity-based intent preservation

**Resource Mapping**:
The consumer-owned mapping from source-backed intent arguments, such as `password field` or `checkout endpoint`, to concrete UI, API, storage, or domain resources. **Resource Mapping** belongs outside **Intent Normalization** and is one concern inside a broader **Intent Handler**.
_Avoid_: LLM binding, parser binding, raw selector in spec

**Intent Handler**:
Consumer-owned logic that receives a **Canonical Intent** and decides what to do with its **Intent Payload**. An **Intent Handler** may resolve resources, read referenced files, call Playwright or MSW, update local state, or reject the intent as unsupported.
_Avoid_: Normalizer, parser callback, LLM execution

**Intent Dispatch**:
The runtime event delivered to an **Intent Handler** after an **Intent Artifact** has been loaded for execution. **Intent Dispatch** may include consumer context, resolved resources, and loaded file content, but those runtime enrichments are not written back into the serialized artifact.
_Avoid_: Intent artifact, serialized canonical output, normalizer result

**Intent Dispatcher**:
The runtime coordinator that reads a linear **Intent Artifact**, evaluates **Wait Conditions**, and delivers **Intent Dispatch** events to registered **Intent Handlers**. The **Intent Dispatcher** orchestrates sequencing but does not own consumer-specific resource resolution.
_Avoid_: Intent handler, normalizer, execution adapter

**Dispatch Failure**:
A runtime failure emitted when an **Intent Handler** or **Wait Evaluator** cannot complete its work. A **Dispatch Failure** stops v1 dispatch by default and should carry source-backed diagnostic context.
_Avoid_: Silent continuation, artifact-level onFailure policy

**Dispatch Diagnostic**:
A source-backed diagnostic emitted during **Intent Dispatch**, usually for **Dispatch Failure**, missing handlers, unresolved resources, or failed wait conditions. A **Dispatch Diagnostic** points back to the originating **Canonical Intent** and source anchor.
_Avoid_: Unanchored runtime error, adapter-only stack trace

**Wait Evaluator**:
A consumer-provided runtime function that satisfies a **Wait Condition** kind in the current execution environment. A **Wait Evaluator** may use resolved resources or adapter APIs, but those details remain outside the **Intent Artifact**.
_Avoid_: Serialized wait condition, normalizer output, hidden global wait

**Resolved Resource**:
The concrete resource produced by **Resource Mapping**, such as a Playwright locator, route pattern, endpoint handler, fixture provider, or domain object reference. **Resolved Resources** never appear inside **Intent Artifacts**.
_Avoid_: Intent argument, source text, normalizer output

**Value Reference**:
A serializable source-backed value carried by a **Canonical Intent**, such as literal text, a number, structured inline data, or a path reference. A **Value Reference** identifies external files by path and does not inline or load file contents during **Intent Normalization**.
_Avoid_: Loaded file content, runtime object, non-serializable value

**Partial Intent Artifact**:
An **Intent Artifact** that preserves accepted **Canonical Intents** while carrying anchored ambiguity or unsupported-source diagnostics. A **Partial Intent Artifact** is inspectable for authoring tools, but execution should fail unless ambiguity is explicitly allowed.
_Avoid_: Silent guess, failed whole artifact, executable ambiguity

**Ambiguity Resolution**:
The authoring action of choosing between candidate **Canonical Intents** for an ambiguous source span. **Ambiguity Resolution** can be performed by an editor or other authoring tool and should produce a locked, unambiguous artifact when possible.
_Avoid_: Hidden model tie-break, execution-time guess

**Execution Adapter**:
The layer that applies mapped **Canonical Intents** to a concrete tool such as Playwright, MSW, cookies, or local storage. An **Execution Adapter** consumes resolved resources; it does not decide what the **Human Spec** means.
_Avoid_: Intent normalizer, surface compiler

**Public Surface Artifact**:
A **Surface Artifact** exposed for tooling, visualization, editor integrations, and custom traversal systems. A **Public Surface Artifact** remains inspectable even when the **Intent Artifact** is the primary product output.
_Avoid_: Hidden internal AST, opaque parse result

**Surface Schema Version**:
The explicit version of the public **Surface Artifact** shape. Every **Public Surface Artifact** carries a **Surface Schema Version** so tools can declare compatibility with artifact formats.
_Avoid_: Implicit package-version schema, unversioned artifact

**JSON Surface Artifact**:
A **Public Surface Artifact** serialized in a JSON-compatible shape. **JSON Surface Artifacts** are the v1 format for inspection, caching, diffs, and tooling.
_Avoid_: Opaque binary artifact, runtime-only object

**Indexed Surface Artifact**:
A **JSON Surface Artifact** whose canonical storage uses flat indexed arrays of nodes, relations, and diagnostics. An **Indexed Surface Artifact** can render nested views, but does not store deeply nested trees as the source of truth.
_Avoid_: Deeply nested canonical tree, relation-hostile artifact

**Deterministic Artifact Order**:
The stable ordering used when serializing **Indexed Surface Artifacts**. Nodes are ordered by source position, while relations and diagnostics are sorted by deterministic keys rather than parser discovery order.
_Avoid_: Parser discovery order, nondeterministic JSON

**Canonical Containment**:
The parent-child structure stored directly on nodes in an **Indexed Surface Artifact**. **Canonical Containment** is exposed through traversal like a relation, but is not duplicated in the grammar relation array.
_Avoid_: Duplicate contains relation, inconsistent child graph

**Surface Metadata**:
Surface-level descriptive data attached to tokens, spans, and relations to improve traversal ergonomics. **Surface Metadata** may include grammatical aliases, source details, normalized text, and parser evidence, but not domain or execution meaning.
_Avoid_: Domain annotation, runtime command, business meaning

**Grammatical Mood**:
Surface metadata describing whether a clause appears imperative, declarative, interrogative, or unknown. **Grammatical Mood** is lexical or grammatical information, not execution intent.
_Avoid_: Test action, command semantics

**Surface Vocabulary**:
The project-owned set of public node categories, relation types, and metadata names used in **Surface Artifacts**. **Surface Vocabulary** starts small but is versioned so it can expand deliberately.
_Avoid_: Upstream parser vocabulary, fixed full grammar taxonomy

**Unknown Surface Category**:
A first-class **Surface Vocabulary** category for source spans that are preserved but not confidently classified. An **Unknown Surface Category** keeps the **Surface Tree** traversable while diagnostics explain the uncertainty.
_Avoid_: Dropped text, silent omission

**Parser Evidence**:
Unstable parser-specific observations used to explain or debug **Surface Normalization**. **Parser Evidence** may include package tags, labels, or confidence values, but consumers should not treat it as the stable API contract.
_Avoid_: Public category, stable metadata, consumer-owned meaning

**Surface Candidate**:
A deterministic alternative grammar classification or relation retained when **Surface Normalization** finds more than one plausible surface reading. **Surface Candidates** provide material for later traversal without becoming semantic guesses.
_Avoid_: LLM guess, domain interpretation, hidden discarded parse

**Surface Certainty**:
A project-owned metadata band describing how confidently **Surface Normalization** assigned a category, relation, or grammatical feature. **Surface Certainty** is stable metadata, while raw package confidence remains **Parser Evidence**.
_Avoid_: Raw parser confidence as API, hidden uncertainty

**Certainty Threshold**:
The deterministic rule that decides whether a parser candidate becomes stable **Surface Metadata** or remains only **Parser Evidence**. Candidates below the **Certainty Threshold** become unknown categories or fallback relations in the public artifact.
_Avoid_: Low-confidence stable classification, hidden guess

**Consumer Vocabulary**:
The proprietary or domain-specific words and phrases used by a **Human Spec** author. **Consumer Vocabulary** may appear in a **Surface Tree**, but its meaning belongs to later interpretation layers.
_Avoid_: Built-in domain model, compiler-owned semantics

**Surface Relation**:
A grammar-level relationship between tokens or spans in a **Surface Tree**. A **Surface Relation** describes how text parts connect, such as one word modifying another or one span heading another, without deciding domain meaning.
_Avoid_: Domain relationship, business rule, execution relationship

**Relation Anchor**:
The deterministic identity of a **Surface Relation**, derived from its type and endpoint **Source Anchors**. A **Relation Anchor** lets diagnostics and tools refer to a grammar connection directly.
_Avoid_: Anonymous edge, allocation-order relation id

**Fallback Surface Relation**:
A first-class **Surface Relation** used when a grammar-level connection is preserved but cannot be classified more narrowly. A **Fallback Surface Relation** keeps the relation graph traversable while diagnostics explain the uncertainty.
_Avoid_: Semantic relation, dropped relation, hidden guess

**Source Anchor**:
The deterministic source coordinates that identify a token, span, or relation in a **Surface Tree**. A **Source Anchor** is derived from the **Human Spec** location rather than generation order.
_Avoid_: Random id, allocation counter

**Source Text**:
The exact text slice from a **Human Spec** represented by a token or span. **Source Text** is preserved exactly, while normalized text may be provided as **Surface Metadata** for traversal convenience.
_Avoid_: Rewritten text, normalized-only text

**Trivia**:
Whitespace and formatting text around meaningful tokens or spans. **Trivia** is preserved through source ranges and original files, but is not represented as nodes by default.
_Avoid_: Whitespace node, lost formatting

**Punctuation Token**:
A token node for punctuation that can affect grammatical structure or authoring feedback. **Punctuation Tokens** are emitted by default even though whitespace **Trivia** is not.
_Avoid_: Dropped punctuation, whitespace token

**Spec Block**:
The smallest authoritative unit of meaning in a **Human Spec**. A **Human Spec** contains one or more **Spec Blocks**, and each **Spec Block** may contain sentence-level instructions, tables, fixtures, or other markdown structures.
_Avoid_: Whole file as unit, isolated sentence as unit

**Sentence Node**:
A sentence-level child node inside a prose **Spec Block**. A **Sentence Node** supports sentence-level traversal while preserving the surrounding **Spec Block** as the authoritative markdown unit.
_Avoid_: Sentence as spec block, flattened block text

**Prose Fragment**:
A sentence-like prose unit that is incomplete, punctuation-light, or not confidently segmentable as a full sentence. A **Prose Fragment** is preserved for traversal rather than forced into a guessed sentence structure.
_Avoid_: Dropped fragment, aggressive sentence guess

**Markdown Structure**:
The block-level structure created by markdown syntax, such as headings, paragraphs, list items, tables, and fenced blocks. **Markdown Structure** shapes **Spec Blocks**, but markdown marker characters are not emitted as prose grammar tokens by default.
_Avoid_: Markdown marker token stream, prose-only parsing

**Heading Scope**:
The structural context created by markdown headings around later **Spec Blocks**. **Heading Scope** is exposed for traversal, but heading text does not become parser-owned domain meaning.
_Avoid_: Semantic section label, ignored heading

**List Structure**:
The order, nesting, and item boundaries created by markdown lists. **List Structure** is exposed as surface structure without deciding whether the list represents steps, examples, options, or another consumer concept.
_Avoid_: Semantic step list, flattened list text

**Literal Spec Block**:
A **Spec Block** whose content is preserved as structured or literal markdown content rather than parsed as prose. Tables and fenced blocks are **Literal Spec Blocks** by default.
_Avoid_: Forced sentence parse, prose reinterpretation

**LLM Assistance**:
Model-based help used to classify, normalize, flag ambiguity, or suggest interpretations for difficult **Human Spec** language. **LLM Assistance** cannot define **Surface Artifact** structure, and any accepted **Intent Artifact** must pass schema validation and locking.
_Avoid_: LLM parser, raw model artifact

**LLM Advisory**:
An optional report where **LLM Assistance** explains, flags, or comments on deterministic **Surface Candidates**. **LLM Advisory** does not add canonical candidates to the **Surface Artifact** in v1.
_Avoid_: LLM-generated artifact, canonical LLM candidate

**Managed LLM Review**:
A curated **LLM Advisory** workflow used by the **Main Library** as a quality gate for human-authored specs. **Managed LLM Review** is separate from **Managed LLM Normalization** and does not become the source of canonical **Surface Artifact** structure.
_Avoid_: Arbitrary model parser, model-owned artifact

**Review Provider**:
The LLM provider used for **Managed LLM Review**. The default **Review Provider** is managed and curated; custom providers are advanced integrations that must satisfy explicit compatibility checks.
_Avoid_: Arbitrary equivalent model, unchecked custom provider

**Review Conformance**:
Behavioral compatibility checks for a custom **Review Provider**. **Review Conformance** verifies expected review behavior without requiring exact LLM wording.
_Avoid_: Exact response snapshot, unchecked provider

**Review Cache**:
A cache of **Managed LLM Review** results keyed separately from canonical parse output. A **Review Cache** depends on the **Surface Artifact** hash, **Review Provider** identity, provider version, and review schema version.
_Avoid_: Mixed parser cache, unversioned model cache

**Review Schema Version**:
The explicit version of the **Managed LLM Review** output shape. **Review Schema Version** evolves independently from **Surface Schema Version** because review reports and parser artifacts can change for different reasons.
_Avoid_: Reusing surface schema version, unversioned review output

## Flagged Ambiguities

**Spec Tree**:
Earlier notes used **Spec Tree** for the deterministic parsed output. The resolved terminology is **Surface Artifact** for deterministic source and grammar structure, and **Intent Artifact** for normalized product output.

## Example Dialogue

Developer: "Can the model decide what this step means?"

Domain expert: "It can normalize the step into a Canonical Intent, but it cannot define the Surface Artifact structure."

Developer: "So if the model gives two plausible meanings?"

Domain expert: "Then the Intent Artifact should carry ambiguity diagnostics until the author or consumer mapping resolves it."

Developer: "Where does the compiler decide meaning: sentence by sentence or file by file?"

Domain expert: "At the Spec Block level. Sentences are parsed inside blocks, but the block provides the local context."

Developer: "Should the first tree say that a sentence means clicking a button or mocking an endpoint?"

Domain expert: "No. The first tree is a Surface Tree. It only describes the text's lexical and grammatical shape."

Developer: "What is the primary product output now?"

Domain expert: "The Intent Artifact. The Surface Artifact supports source anchoring, diagnostics, and tooling."

Developer: "Can the LLM output a Playwright command directly?"

Domain expert: "No. Managed LLM Normalization produces Canonical Intents, and Resource Mapping plus Execution Adapters attach concrete behavior later."

Developer: "How do we keep LLM-normalized output reproducible?"

Domain expert: "By validating it against an Intent Schema Version and accepting it as a Locked Intent Artifact."

Developer: "What if the spec uses proprietary language?"

Domain expert: "The Surface Tree preserves that Consumer Vocabulary as text. It does not decide what the vocabulary means."

Developer: "How do consumers find useful context around a word?"

Domain expert: "They traverse Surface Relations and enclosing spans. The node does not own domain meaning, but it knows where it sits grammatically."

Developer: "Is the output only a nested tree?"

Domain expert: "No. The Surface Tree also exposes Surface Relations so consumers can traverse grammar connections directly."

Developer: "Are relations only between individual words?"

Domain expert: "No. Token relations are the primitive anchors, but span relations are also exposed so consumers can traverse phrases directly."

Developer: "How do we keep node identities stable?"

Domain expert: "Use Source Anchors. Identity comes from where the text appears, not from parser allocation order."

Developer: "When does the parser emit output?"

Domain expert: "It emits a Surface Artifact when Human Specs change or when no usable prior artifact exists."

Developer: "Does a small edit require rebuilding every spec?"

Domain expert: "No. File-Level Emission reparses the changed Human Spec file, while preserving Spec Block anchors for future finer-grained emission."

Developer: "What happens when one sentence is ambiguous?"

Domain expert: "The parser can emit a Partial Surface Artifact with diagnostics instead of guessing or failing the whole file."

Developer: "Does the surface compiler decide whether warnings fail CI?"

Domain expert: "No. It emits diagnostics. Diagnostic Policy belongs to the caller."

Developer: "Do consumers receive the AST from whichever NLP package we use?"

Domain expert: "No. Surface Normalization converts parser output into our own Surface Artifact vocabulary."

Developer: "Should the artifact stay minimal?"

Domain expert: "No. Rich Surface Metadata makes traversal APIs easier to write, as long as it stays lexical and grammatical."

Developer: "Can consumers depend on every parser detail we expose?"

Domain expert: "No. Surface Metadata is stable; Parser Evidence is explanatory and may change when parser packages change."

Developer: "Should we define a complete grammar taxonomy before implementation?"

Domain expert: "No. Start with a small Surface Vocabulary, version it, and extend it as traversal needs become concrete."

Developer: "What happens to text the parser cannot classify?"

Domain expert: "It remains in the Surface Tree as an Unknown Surface Category, with diagnostics explaining the uncertainty."

Developer: "What happens to a grammar connection the parser cannot classify?"

Domain expert: "It remains in the relation graph as a Fallback Surface Relation, with diagnostics explaining the uncertainty."

Developer: "Can the parser lowercase or rewrite terms?"

Domain expert: "No. Source Text is preserved exactly; normalized text is additional Surface Metadata."

Developer: "How do consumers express their own interpretation rules?"

Domain expert: "They write Traversal Patterns over Surface Artifacts and receive Pattern Matches in callbacks."

Developer: "Who decides that DF means Delivery Fee?"

Domain expert: "The consumer does, through Consumer Bindings. The surface compiler only preserves and structures the text."

Developer: "Does a phrase always resolve to the same value?"

Domain expert: "No. A Resolution Context can make the same phrase resolve differently depending on the active pattern and surrounding grammar."

Developer: "Can reusable helpers resolve nouns globally?"

Domain expert: "No. Candidate Resolvers can be reused, but they only propose bindings inside a Resolution Context."

Developer: "Can a match produce values for later matches?"

Domain expert: "Yes. It can produce Derived Bindings. Terminal Callbacks attach behavior only after resolution is complete."

Developer: "Can a binding represent more than a primitive?"

Domain expert: "Yes. A Binding Value can be a primitive, reference, or collection, but it must stay explicit and source-backed."

Developer: "What happens when patterns depend on each other?"

Domain expert: "The consumer layer resolves them through a Resolution Graph and reports cycles deterministically."

Developer: "What if two bindings both match?"

Domain expert: "That is Binding Ambiguity unless the consumer has supplied an explicit precedence rule."

Developer: "Can registration order decide the winner?"

Domain expert: "Not by default. Binding Precedence must be explicit so matches stay deterministic and inspectable."

Developer: "Does precedence compare every resolver in the system?"

Domain expert: "No. Precedence is scoped to the active Resolution Slot."

Developer: "What makes a value compatible with a slot?"

Domain expert: "The slot can require both a surface grammar shape and a consumer-defined value kind."

Developer: "Should the core DSL include helpers like target or resource?"

Domain expert: "No. The core exposes Surface Helpers. Consumers build Intent Helpers for their mental model."

Developer: "Are parsing and consumer resolution the same library layer?"

Domain expert: "No. The Surface Compiler creates Surface Artifacts, and the Consumer Resolution Layer uses those artifacts separately."

Developer: "Can consumers inspect raw surface output?"

Domain expert: "Yes. Public Surface Artifacts are exposed for tooling and custom use, even if the resolution layer is the main API."

Developer: "How do tools know whether they can read an artifact?"

Domain expert: "They inspect the Surface Schema Version carried by every Public Surface Artifact."

Developer: "What is the first public artifact format?"

Domain expert: "A JSON Surface Artifact so tools and users can inspect, cache, and diff it."

Developer: "Is the canonical JSON a deeply nested tree?"

Domain expert: "No. It is an Indexed Surface Artifact with flat nodes and relations; tools can render nested views."

Developer: "Where is containment stored?"

Domain expert: "Canonical Containment lives on node parent and child fields; traversal can expose it as a relation-like view."

Developer: "Can tools point at a specific grammar relation?"

Domain expert: "Yes. Relation Anchors give Surface Relations deterministic identities."

Developer: "How do diagnostics point back to the artifact?"

Domain expert: "Diagnostic Anchors include source ranges and node or relation IDs when available."

Developer: "What order are artifacts serialized in?"

Domain expert: "They use Deterministic Artifact Order so diffs do not depend on parser discovery order."

Developer: "Does whitespace become tree nodes?"

Domain expert: "No. Trivia is recoverable from source ranges and files, but not emitted as nodes by default."

Developer: "Does punctuation become tree nodes?"

Domain expert: "Yes. Punctuation Tokens are emitted because punctuation can affect grammar and tooling."

Developer: "Do markdown markers become grammar tokens?"

Domain expert: "No by default. Markdown Structure defines blocks and spans, while marker characters stay out of the prose token stream."

Developer: "Are tables and fenced blocks parsed as prose?"

Domain expert: "No by default. They are Literal Spec Blocks unless a later layer explicitly interprets them."

Developer: "Do headings matter?"

Domain expert: "Yes. Heading Scope provides structural context, but not parser-owned semantic meaning."

Developer: "Do lists matter?"

Domain expert: "Yes. List Structure preserves order, nesting, and item boundaries without deciding what the list means."

Developer: "What if a list item has multiple sentences?"

Domain expert: "The list item remains the Spec Block, and its sentences become Sentence Nodes inside it."

Developer: "What if punctuation is missing or prose is incomplete?"

Domain expert: "Use conservative segmentation and preserve unclear text as a Prose Fragment with diagnostics or metadata."

Developer: "Can the surface compiler classify imperatives?"

Domain expert: "Yes, as Grammatical Mood metadata, not as execution intent."

Developer: "Where do confidence values live?"

Domain expert: "Raw package confidence is Parser Evidence; project-owned Surface Certainty can be stable metadata."

Developer: "Does low certainty still become a stable classification?"

Domain expert: "No. Certainty Thresholds keep low-certainty candidates in evidence and emit unknown categories or fallback relations."

Developer: "Does the artifact keep alternative grammar readings?"

Domain expert: "Yes. Surface Candidates retain deterministic alternatives without turning them into semantic guesses."

Developer: "Can the LLM add new canonical candidates?"

Domain expert: "No in v1. LLM Advisory can comment on deterministic Surface Candidates, but cannot create canonical artifact structure."

Developer: "Can the Main Library require LLM review?"

Domain expert: "Yes. Managed LLM Review can be required as a Main Library quality gate, while the Parser Library remains deterministic."

Developer: "Can users bring their own model?"

Domain expert: "Yes, through a Review Provider interface, but custom providers must pass compatibility checks and are not treated as equivalent by default."

Developer: "How do custom Review Providers prove compatibility?"

Domain expert: "Through Review Conformance scenarios that check behavior, not exact wording."

Developer: "Are LLM review results cached with parser artifacts?"

Domain expert: "No. Review Cache is separate and keyed by artifact hash, provider identity, provider version, and review schema version."

Developer: "Does review output use the same schema version as surface artifacts?"

Domain expert: "No. Review Schema Version is separate because review output evolves independently from Surface Artifacts."

Developer: "Can consumers match non-canonical grammar candidates?"

Domain expert: "Yes through explicit Candidate Traversal, not by default."

Developer: "What if canonical and candidate structures match the same span?"

Domain expert: "Treat it as one match by default and expose Match Provenance."

Developer: "Can tools inspect every alternative match?"

Domain expert: "Yes through explicit Alternative Traversal, mainly for debugging and ambiguity-aware resolvers."

Developer: "How do users debug why a pattern did or did not match?"

Domain expert: "Enable a Match Trace to inspect clause-level successes, failures, provenance, and unresolved slots."

Developer: "Are match traces always generated?"

Domain expert: "No. Trace Mode controls whether traces are disabled, failed-only, or complete."

Developer: "Is all authoring feedback the same kind of diagnostic?"

Domain expert: "No. Surface Diagnostics come from parsing; Pattern Diagnostics come from consumer resolution."

Developer: "Can diagnostics and traces be shown together?"

Domain expert: "Yes, through an Authoring Report that presents separate core data together."

Developer: "Is output for humans or machines?"

Domain expert: "Both. Output Mode can emit structured JSON for integrations and human-readable output for tools."

Developer: "Is the parser itself the end-user CLI?"

Domain expert: "No. The Parser Library is programmatic; the Main Library is more likely to expose CLI and test-runner workflows."

Developer: "Is the parser API synchronous?"

Domain expert: "No. The public parser contract is an Async Parser API, with sync helpers only for pure in-memory parsing if needed."
