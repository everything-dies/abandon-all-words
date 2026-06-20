# Living Strategy: Gherkin-to-Playwright UI Health Pipeline

**Version:** 0.9  
**Prepared date:** 2026-05-26  
**Status:** Living draft  
**Primary goal:** Stress-test a non-technical Gherkin authoring pipeline backed by deterministic Playwright execution.

## Document metadata

- **Document status:** Baseline / living draft.
- **Current version:** 0.9.
- **Edit model:** Future feedback can be appended as concerns, folded into sections, and tracked in the change log.
- **Version 0.2 focus:** Clarified that the DSL lives on top of Gherkin rather than extending Gherkin's structural grammar.
- **Version 0.3 focus:** Added lightweight NLP guidance: prefer `compromise` as an optional pre-canonicalization and linting helper; keep `retext`/NLCST as a possible prose-analysis tool. Also normalized the Markdown source to GitHub-flavored Markdown.
- **Version 0.4 focus:** Added composable and nested intent resolution: verbs and entities can be recognized independently, then resolved together through an action matrix and handler composition.
- **Version 0.5 focus:** Added macro expansion as a first-class layer between resolved intent tuples and deterministic execution plans.
- **Version 0.6 focus:** Added directory-scoped metadata inheritance and a source-metadata versus executable-tags split so scenario files can stay readable while the compiler receives complete typed attributes.
- **Version 0.7 focus:** Reframed the core implementation as a Vite plugin / build-time compiler that traverses the source tree, resolves inherited metadata, visits source ASTs, expands macros, and emits canonical Gherkin/Cucumber/Playwright artifacts.
- **Version 0.8 focus:** Replaced YAML/TypeScript-style scope configuration with human-language context fragments. Folder inheritance is now modeled as natural-language scope specs that compile into typed context statements before generated Gherkin/Cucumber/Playwright artifacts are emitted.
- **Version 0.9 focus:** Accepted explicit override language for inherited context and revised the testing philosophy around concrete UI micro-stories. The recommendation now distinguishes user-visible UI behavior from implementation-level DOM mechanics.

> This document is intentionally structured for non-linear review. Concerns can be added and resolved independently without deleting sections that have not been handled yet.

## Contents

- [0. How this living document should be maintained](#0-how-this-living-document-should-be-maintained)
- [1. Executive verdict](#1-executive-verdict)
- [1.3 Composable mapping boundary](#13-composable-mapping-boundary)
- [1.4 Macro expansion boundary](#14-macro-expansion-boundary)
- [1.5 Vite plugin as compiler host](#15-vite-plugin-as-compiler-host)
- [1.6 Human-language context fragments as inheritable configuration](#16-human-language-context-fragments-as-inheritable-configuration)
- [1.7 Explicit inheritance and concrete UI micro-stories](#17-explicit-inheritance-and-concrete-ui-micro-stories)
- [2. Design thesis](#2-design-thesis)
- [3. Gherkin as an input format, not the automation engine](#3-gherkin-as-an-input-format-not-the-automation-engine)
- [4. Controlled language and lexical analysis](#4-controlled-language-and-lexical-analysis)
- [4.6 Composable and nested intent resolution](#46-composable-and-nested-intent-resolution)
- [4.7 Macro expansion after intent resolution](#47-macro-expansion-after-intent-resolution)
- [4.8 Source-sugar AST and generated canonical Gherkin](#48-source-sugar-ast-and-generated-canonical-gherkin)
- [5. Business-level steps versus UI-mechanics steps](#5-business-level-steps-versus-ui-mechanics-steps)
- [5.1 Behavioral UI is not the same as implementation detail](#51-behavioral-ui-is-not-the-same-as-implementation-detail)
- [5.2 Philosophical drawbacks of UI-micro-story specs](#52-philosophical-drawbacks-of-ui-micro-story-specs)
- [5.3 Recommended balance: intent spine plus concrete UI leaves](#53-recommended-balance-intent-spine-plus-concrete-ui-leaves)
- [6. Persona, state, and fixture model](#6-persona-state-and-fixture-model)
- [7. Ordering, dependencies, folders, and taxonomy](#7-ordering-dependencies-folders-and-taxonomy)
- [7.5 Directory-scoped human-language context inheritance](#75-directory-scoped-human-language-context-inheritance)
- [7.6 Source context versus executable tags](#76-source-context-versus-executable-tags)
- [7.7 Deep traversal and inheritance in the build graph](#77-deep-traversal-and-inheritance-in-the-build-graph)
- [7.8 Folder structure as product language](#78-folder-structure-as-product-language)
- [8. Scale model for real-time health checks](#8-scale-model-for-real-time-health-checks)
- [9. Governance for a large spec estate](#9-governance-for-a-large-spec-estate)
- [10. UI and domain catalog](#10-ui-and-domain-catalog)
- [10.3 Action matrix and handler composition](#103-action-matrix-and-handler-composition)
- [10.4 Capability matrix as the central mapping layer](#104-capability-matrix-as-the-central-mapping-layer)
- [10.5 Macro catalog and expansion rules](#105-macro-catalog-and-expansion-rules)
- [11. Runner architecture options](#11-runner-architecture-options)
- [11.4 Path C: Vite plugin compiler plus generated Cucumber/Playwright artifacts](#114-path-c-vite-plugin-compiler-plus-generated-cucumberplaywright-artifacts)
- [11.5 Path C refinement: source fragments are authoring input, not config files](#115-path-c-refinement-source-fragments-are-authoring-input-not-config-files)
- [12. Observability and failure analysis](#12-observability-and-failure-analysis)
- [13. Proposed core architecture](#13-proposed-core-architecture)
- [13.1 Build-time artifact model](#131-build-time-artifact-model)
- [14. North-star example](#14-north-star-example)
- [15. Final recommendation](#15-final-recommendation)
- [Appendix A. Feedback and concern register](#appendix-a-feedback-and-concern-register)
- [Appendix B. Open decision register](#appendix-b-open-decision-register)
- [Appendix C. Change log](#appendix-c-change-log)
- [Appendix D. Reference links](#appendix-d-reference-links)
- [Appendix E. Glossary](#appendix-e-glossary)

## 0. How this living document should be maintained

This document is designed for non-linear review. A future concern does not need to follow the current section order. Each concern can be added to Appendix A and then, when mature, folded into the relevant body section without deleting unresolved topics.

### 0.1 Feedback protocol

1. Capture the feedback as a numbered concern in Appendix A, even if the relevant section is not being revised yet.
2. Classify the concern as architectural, product/governance, operational, implementation, scaling, security, or open research.
3. Add or update the relevant body section only when the concern changes the strategy, risk model, or recommended design.
4. Record every material edit in Appendix C so the history remains recoverable.
5. Keep unresolved topics in the main body unless the decision register explicitly replaces or retires them.

### 0.2 Suggested syntax for future feedback

```text
Concern: I disagree with section 7 because some workflows really are stateful journeys.
Intent: Add nuance, not replace the whole section.
Desired output: Appendix concern + revised section 7.4 with options for DAG-based journeys.
```

```text
Concern: We may need product managers to write specs before selectors exist.
Intent: Explore authoring lifecycle.
Desired output: New appendix note and section 10 update.
```

### 0.3 Edit policy

- Body sections contain the current integrated recommendation.
- Appendix A contains unresolved, deferred, or partially handled concerns.
- Appendix B contains decisions that still need an explicit choice.
- Appendix C records changes between versions.
- Resolved concerns should be marked as resolved rather than removed.

### 0.4 Markdown authoring standard

The Markdown source should remain GitHub-flavored Markdown compatible so it renders cleanly in preview tools and code review.

Rules for this document:

- Use fenced code blocks with language identifiers, such as `ts`, `gherkin`, `yaml`, `json`, or `text`.
- Use pipe tables only for simple tabular data.
- Avoid raw HTML tables and DOCX-derived tags.
- Avoid code blocks inside table cells.
- Keep the Markdown file as the canonical source and generate DOCX from it, not the reverse.

## 1. Executive verdict

The concept is strong, but the safest version is not free-form natural language directly translated into Playwright. The safer architecture is a constrained, versioned, business-facing DSL that accepts Gherkin-like language, normalizes it into canonical intent, validates that intent, and only then executes deterministic Playwright actions.

```text
Human-friendly source syntax
  -> Vite plugin discovery and directory-scope resolution
  -> source AST parsing / macro visitation
  -> generated canonical Gherkin-compatible structure
  -> optional lightweight NLP normalization
  -> typed intent tuple
  -> composable action/entity resolution
  -> macro expansion
  -> generated Cucumber/Playwright artifacts
  -> deterministic Playwright actions
  -> health signal + traces + ownership metadata
```

The system succeeds only if "non-techie people can write specs" means they write inside a controlled language with autocomplete, linting, examples, and fast feedback. It becomes fragile if anyone can write arbitrary English and expect the runtime to infer behavior perfectly.

### 1.1 Vocabulary extension boundary

The strategy assumes that authors stay within Gherkin syntax and design. The proposed DSL is not a competing free-form grammar; it is a thin, controlled project vocabulary layered on top of the executable parts of Gherkin.

Because the app has a bounded set of personas, entities, states, pages, controls, and business actions, the taxonomy can remain intentionally small while still allowing users to express how they actually use the product.

The practical goal is therefore vocabulary governance: approved phrases, synonyms, and parameter types should map to canonical intents, while unsupported or ambiguous phrasing should be caught by the authoring tool or linter before browser execution.

### 1.2 Lightweight NLP boundary

The NLP layer should improve mapping accuracy by helping the compiler recognize candidate intent, synonyms, phrase shapes, nouns, verbs, and domain terms. It should not be the authority that decides execution on its own.

The execution authority remains:

```text
Step catalog + Cucumber Expressions + custom parameter types + domain catalog + fixture catalog + selector catalog
```

A lightweight NLP helper such as `compromise` can sit before that authority:

```text
Raw step text
  -> tokenize / normalize / tag domain terms
  -> extract verb, entity, qualifiers, and context
  -> compose one or more candidate intents
  -> validate against approved catalog
  -> fail fast if ambiguous or unsupported
```

### 1.3 Composable mapping boundary

The mapping layer should not be a flat phrase dictionary where every possible phrase must be registered independently. It should be able to recognize smaller semantic parts and then resolve their combination.

For example, `approve` can be recognized as a domain verb, while `invoice`, `payment`, `user`, or `notification` can be recognized as domain entities. The final meaning is not the verb alone or the entity alone. The final meaning is the tuple plus context:

```text
phase + verb + entity + qualifiers + persona + current fixture state
```

That means `approve invoice`, `approve payment`, `approve user`, and `approve notification` can share some generic approval semantics while still dispatching to different implementation routines, postconditions, permissions, and setup requirements. Unsupported combinations should fail with a useful authoring message rather than falling back to a generic guess.


### 1.4 Macro expansion boundary

Macros fit naturally in the flow, but they should be placed after the system already knows what the user meant. They should not be the first parser of the user's English text.

The preferred boundary is:

```text
resolved intent tuple + capability matrix entry + scenario context
  -> macro expansion
  -> explicit execution plan
  -> Playwright runner
```

In this architecture, a macro is a named, typed, versioned expansion unit. It takes a resolved domain intent such as `approve.invoice` and expands it into lower-level plan nodes such as guards, fixture setup, navigation, UI action, API assertion, and cleanup.

That means macros can make the compiler and executor simpler:

```text
Compiler responsibility:
  Decide what the user meant.
  Validate that the intent is supported.
  Expand the matching macros into a plan.

Executor responsibility:
  Run plan nodes deterministically.
  Capture traces, screenshots, logs, and result metadata.
```

The important distinction is this:

```text
Good macro:
  approve.invoice -> guard + fixture + navigation + action + assertions

Risky macro:
  arbitrary English sentence -> guessed Playwright code
```

So macros should be treated as catalog-backed plan templates, not as magic natural-language shortcuts.

Selector note: Playwright code should generally look like this:

```ts
page.getByRole('button', { name: 'Save' })
```

This is Playwright-style API usage. The earlier example using `screen.getByRole(...)` resembles Testing Library usage rather than Playwright page locators.

### 1.5 Vite plugin as compiler host

The latest architectural clarification changes the implementation center of gravity: the compiler should be implemented as a Vite plugin rather than only as a runtime Cucumber glue layer.

In this model, the human-authored source can be more friendly than raw canonical Gherkin. The author-owned source tree should contain human-language case files and human-language context fragments. TypeScript still exists for plugin implementation, macro definitions, handler code, and Playwright routines, but the inheritable configuration layer should not require YAML or TypeScript. The Vite plugin becomes the build-time compiler that scans the tree, resolves inherited natural-language context, visits source ASTs, expands macros, and emits the boilerplate needed by Cucumber-JS, Gherkin, and Playwright.

```text
source tree
  -> Vite plugin file discovery
  -> directory context-fragment scope graph
  -> source parser / AST visitor
  -> controlled-language normalizer
  -> intent resolver
  -> macro expander
  -> artifact emitter
  -> generated .feature files + support code + execution plans
  -> Cucumber-JS / Gherkin / Playwright runtime
```

This is a good fit for the desired syntax-sugar model. Gherkin remains the interoperability protocol, not necessarily the only authoring surface. The generated output should speak Cucumber/Gherkin on its own terms, while the authored input can stay closer to the way non-technical users describe product behavior.

The plugin should produce inspectable artifacts, not hidden magic:

```text
.generated/features/**/*.feature
.generated/support/**/*.ts
.generated/plans/**/*.json
.generated/manifest.json
.generated/diagnostics.json
.generated/types/**/*.d.ts
```

The generated `.feature` files are for Cucumber compatibility and reporting. The generated plan files are for explainability, debugging, scheduling, and health dashboards. The support code and routine imports connect the canonical scenario to deterministic Playwright behavior.


### 1.6 Human-language context fragments as inheritable configuration

The inheritable configuration layer should itself be written in the same human-friendly language family as the cases. A folder can contain a small context fragment that describes what is true for every nested case unless a child folder or local case explicitly says otherwise.

This changes the mental model from this:

```text
folder contains YAML or TypeScript metadata
  -> compiler reads config
  -> scenarios inherit config
```

To this:

```text
folder contains a human-language context fragment
  -> compiler parses fragment into typed context statements
  -> nested cases inherit those statements
  -> generated Gherkin/Cucumber/Playwright artifacts receive the resulting typed context
```

Example:

```text
src/
  logged/
    _context.spec
    dps/
      campaigns/
        _context.spec
        time-recurring/
          _context.spec
          create.case
  public/
    _context.spec
    dps-help/
      faq.case
```

A fragment can be intentionally readable:

```text
# src/logged/_context.spec
All cases under this folder start as a logged-in user.
Use the staging environment unless a child folder says otherwise.
Use a DPS write persona.
Do not run these cases against production.
```

Another fragment can narrow the product area:

```text
# src/logged/dps/campaigns/_context.spec
All cases in this folder are about DPS campaigns.
Use the Campaigns page as the default starting surface.
Every campaign case has an active Global Entity selected.
Campaign cases may create, edit, validate, or delete campaign assignments.
```

A child folder can specialize further:

```text
# src/logged/dps/campaigns/time-recurring/_context.spec
All cases in this folder are about time-recurring campaigns.
Use campaign override components when the case mentions delivery fee overrides.
Build generated case IDs with the `dps.assignment.campaign.time-recurring` prefix.
```

The case itself can remain focused on behavior:

```text
# src/logged/dps/campaigns/time-recurring/create.case
Create a daily lunch campaign with override components.

Use the delivery fee override component "Smoke Campaign DF".
Schedule the campaign every day from 12:00 to 14:00.
The campaign should be saved and visible in the campaigns list.
```

The compiler may still emit ordinary Gherkin tags, Cucumber support code, Playwright routines, and plan JSON. The important point is that authors do not maintain a separate machine-oriented metadata file. They maintain readable context fragments that compile into typed metadata, fixtures, safety labels, defaults, and generated runner tags.


### 1.7 Explicit inheritance and concrete UI micro-stories

The inheritance model should prefer explicitness. A child folder or local case should not silently override important inherited context by merely restating a different value. For inherited properties such as persona, environment, authentication mode, safety, and product area, the author-facing language should require approved override phrases.

Recommended override style:

```text
For this folder only, override the inherited persona with DPS read access.
For this case only, use a public visitor instead of a logged-in user.
For this case only, use production read-only mode instead of staging.
```

This makes context changes auditable and prevents a deeply nested case from accidentally escaping a safety boundary.

The second refinement is about the level of detail in actual specs. Earlier versions leaned strongly toward business-level steps such as `When I save the invoice`. That is still useful, but the project goal is UI automation. Specs should be allowed to describe real user interaction with the interface: opening tabs, clicking buttons, filling fields, selecting options, seeing validation, observing notifications, and verifying rows in tables.

The balance is philosophical rather than purely technical:

```text
Good: describe how a user interacts with the product.
Bad: describe how the frontend implementation happens to be built.
```

So this is acceptable:

```gherkin
When I fill the "Base Component Name" field with "Smoke Flat DF"
And I check the "Flat Delivery Fee" option
And I fill the "Delivery Fee" field with "2.50"
And I save the component
Then I see a saved confirmation
And the component "Smoke Flat DF" appears in the Delivery Fee table
```

This is too implementation-coupled:

```gherkin
When I click `.MuiButtonBase-root:nth-child(3)`
And I set `[name="componentName"]` to "Smoke Flat DF"
And I wait for `/api/components` to return 200
Then `.toast-success` has class `visible`
```

The authoring system should therefore support concrete UI micro-stories, but compile them into semantic UI operations that use governed selectors, user-visible labels, and macro-generated assertions.

## 2. Design thesis

> Build a Vite-powered spec compiler and health orchestration platform, not a free-form natural-language-to-Playwright runtime translator.

The strategic unit should not be "a sentence that magically becomes a selector." The strategic unit should be an explicit, typed, business intent that can be traced back to the authored Gherkin phrase and forward to deterministic Playwright behavior.

- Constrained language over arbitrary English.
- Domain intent plus concrete, user-visible UI interaction over raw selector scripts.
- Composable intent tuples over monolithic phrase macros.
- Build-time source-sugar macros over runtime guessing.
- Behavioral UI micro-stories over implementation-level DOM mechanics.
- Intent-to-plan macros over direct English-to-Playwright macros.
- Fixtures over test dependencies.
- Parallel health tiers over one giant sequential loop.
- Tags and manifests over folder-order semantics.
- Compile-time validation over runtime guessing.
- Traceable failures over pass/fail noise.

## 3. Gherkin as an input format, not the automation engine

Gherkin is useful because it gives a human-readable structure: `Feature`, `Rule`, `Scenario`, `Given`, `When`, `Then`, `And`, `But`, tags, descriptions, data tables, and examples. However, in the Vite-plugin model, Gherkin should be treated as either one possible authoring format or as a generated compatibility target, not as the whole automation architecture.

The pipeline should not ask:

> How do we translate any English sentence into Playwright?

It should ask:

> How do we map approved business phrases into typed test intents?

Example:

```gherkin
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
```

Behind the scenes, whether the source was written directly in Gherkin or generated from friendlier syntax sugar, this should become an intent plan:

```json
[
  { "type": "auth.persona", "persona": "admin" },
  { "type": "fixture.ensure", "fixture": "invoice-draft" },
  { "type": "action.domain", "action": "invoice.save" },
  { "type": "assert.domain", "assertion": "invoice.isSaved" },
  { "type": "assert.ui.textVisible", "text": "Saved" }
]
```

Then the Playwright layer executes deterministic code.

## 4. Controlled language and lexical analysis

### 4.1 Compiler mindset

The language-analysis layer should behave like a compiler, not like a magic translator.

```text
Authored phrase
  -> normalization
  -> canonical phrase candidate
  -> typed intent
  -> validation
  -> execution plan
```

Ambiguous language should fail during authoring or compilation, not halfway through a browser run.

### 4.2 Controlled grammar examples

A useful controlled grammar might include patterns like these:

```gherkin
Given I am signed in as an {persona}
Given a {entity} exists
When I open the {page} page
When I click the {controlRole} named {string}
When I fill the {field} field with {string}
Then I should see {string}
Then the {entity} should be {state}
```

Custom parameter types could include:

```text
persona: admin | manager | viewer | support-agent
controlRole: button | link | checkbox | tab | menu item
entity: invoice | customer | subscription | order
state: saved | cancelled | approved | archived
```

### 4.3 Canonicalization examples

The authoring tool can accept several surface forms:

```text
as a logged user with admin privileges
as an admin
logged in as administrator
```

But the compiler should convert them into a canonical form:

```gherkin
Given I am signed in as an admin
```

The runtime should execute the canonical form, not arbitrary prose.

### 4.4 What Gherkin itself can and cannot extend

Gherkin does not offer a project-specific grammar extension system where teams invent new structural keywords such as `Persona:`, `Entity:`, `Action:`, or `AsA:` as first-class language constructs.

Gherkin's vocabulary is mostly structural: `Feature`, `Rule`, `Scenario`, `Given`, `When`, `Then`, `And`, `But`, `Background`, `Examples`, tags, data tables, doc strings, and comments. Gherkin also supports localization of structural keywords into spoken languages, but that is different from adding new application-specific grammar.

The extension point we want is therefore the Cucumber glue layer:

- Step definitions.
- Cucumber Expressions.
- Regular expressions where necessary.
- Custom parameter types.
- Data table and doc string transformations.
- Tags.
- A separate project catalog, linter, canonicalizer, and compiler.

Example:

```ts
import { defineParameterType, Given, When } from '@cucumber/cucumber';

defineParameterType({
  name: 'persona',
  regexp: /admin|administrator|manager|viewer|support agent/,
  transformer: (value: string) =>
    value === 'administrator' ? 'admin' : value,
});

Given('I am signed in as an {persona}', async function (persona) {
  await this.auth.usePersona(persona);
});

When('I save the {entity}', async function (entity) {
  await this.actions.perform(`${entity}.save`);
});
```

This gives the desired extensibility without mutating Gherkin itself.

### 4.5 Optional NLP helper: prefer `compromise` for this use case

`retext` / `unified` / NLCST is the more AST-like route for English prose, but `compromise` looks like the better first helper for this project.

The reason is practical: the mapping problem is not general-purpose document analysis. It is controlled intent recognition over short, repetitive, semi-structured test steps. For that, the useful operations are:

- Tokenization.
- Normalization.
- Part-of-speech tagging.
- Simple grammar interpretation.
- Domain word tagging.
- Pattern matching over tagged terms.
- Extracting verbs, nouns, people-like labels, dates, numbers, and short phrases.
- Transforming surface phrases into canonical phrases.

That fits `compromise` better than an NLCST-first architecture.

Recommended placement:

```text
Gherkin step text
  -> Cucumber keyword stripped away
  -> compromise-based normalization and tagging
  -> candidate canonical step(s)
  -> catalog validation
  -> Cucumber Expression / intent mapping
  -> Playwright execution plan
```

Important boundary: `compromise` should suggest and normalize. It should not silently choose between multiple valid product actions.

#### 4.5.1 Example: domain tagging with `compromise`

```ts
import nlp from 'compromise';

nlp.extend({
  tags: {
    Persona: { isA: 'Noun' },
    DomainEntity: { isA: 'Noun' },
    DomainAction: { isA: 'Verb' },
    Privilege: { isA: 'Noun' },
  },
  words: {
    admin: 'Persona',
    administrator: 'Persona',
    invoice: 'DomainEntity',
    customer: 'DomainEntity',
    save: 'DomainAction',
    approve: 'DomainAction',
    privileges: 'Privilege',
  },
});

export function canonicalizeStep(raw: string): string | null {
  // Keep generic cleanup outside compromise so the example is explicit.
  const normalized = raw.toLowerCase().replace(/[^a-z0-9\s]/g, ' ');
  const doc = nlp(normalized);

  if (doc.has('(logged|signed) in') && doc.has('#Persona')) {
    const persona = doc.match('#Persona').first().text();
    return `Given I am signed in as an ${persona}`;
  }

  if (doc.has('#DomainAction #DomainEntity')) {
    const action = doc.match('#DomainAction').first().text();
    const entity = doc.match('#DomainEntity').first().text();
    return `When I ${action} the ${entity}`;
  }

  return null;
}
```

The exact API may need adjustment during implementation, but the pattern is the point: use NLP as a small preprocessor that emits canonical controlled language, then let the deterministic catalog decide whether the result is valid.

#### 4.5.2 Example: candidate scoring rather than direct execution

```ts
type Candidate = {
  canonical: string;
  intent: string;
  confidence: number;
  reasons: string[];
};

function mapPhrase(raw: string): Candidate[] {
  const candidates = proposeCandidatesWithCompromise(raw);
  return candidates.filter(candidate => catalog.hasIntent(candidate.intent));
}
```

Runtime rule:

```text
0 candidates -> fail with suggestion.
1 high-confidence candidate -> canonicalize and continue.
2+ candidates -> fail as ambiguous and ask the authoring UI to disambiguate.
```

#### 4.5.3 Where `retext` / NLCST may still help

`retext` and NLCST remain useful if we later want prose-quality analysis for whole feature files:

- Spell checking.
- Readability checks.
- Style rules.
- Duplicate phrase detection.
- Warnings for vague assertions such as "it works" or "the page is correct".
- Custom plugins that inspect natural-language syntax trees across descriptions and scenario text.

However, for the initial mapping problem, `retext` is probably not the most direct tool. It gives a natural-language tree; it does not automatically understand the app's personas, entities, UI controls, or domain actions. We would still need a domain catalog and custom mapping logic.

#### 4.5.4 Recommended NLP posture

Use NLP for ergonomics, not authority.

```text
Good use:
  "administrator" -> "admin"
  "press Save" -> "click the button named Save"
  "as a logged user with admin privileges" -> "Given I am signed in as an admin"

Bad use:
  Guessing which Save button to click when there are multiple Save buttons.
  Guessing whether "close account" means deactivate, delete, suspend, or archive.
  Executing an unsupported phrase because the NLP layer produced something plausible.
```

The language layer should be explainable. Every canonicalization should be traceable:

```json
{
  "original": "as a logged user with admin privileges",
  "canonical": "Given I am signed in as an admin",
  "matchedTerms": ["logged", "admin", "privileges"],
  "catalogIntent": "auth.usePersona",
  "confidence": 0.94,
  "status": "accepted"
}
```

### 4.6 Composable and nested intent resolution

The previous model could sound like a flat mapping table:

```text
"approve invoice" -> invoice.approve()
"approve payment" -> payment.approve()
"approve user" -> user.approve()
```

That would work at small scale, but it would create too much duplication. The stronger model is composable: map the sentence into typed pieces, then resolve the pieces together.

```text
"approve the invoice"
  -> verb: approve
  -> entity: invoice
  -> phase: When
  -> context: persona, fixture state, current page, tenant, flags
  -> composite intent: invoice.approve
  -> execution plan: guards + navigation + entity-specific action + assertions
```

In this model, `approve` can provide generic approval behavior, while `invoice` can provide entity-specific behavior. The combination of `approve + invoice` can override either one when needed.

#### 4.6.1 Intent tuple

A useful intermediate representation is an intent tuple:

```ts
type StepPhase = 'Given' | 'When' | 'Then';
type DomainVerb = 'approve' | 'save' | 'create' | 'delete' | 'archive';
type DomainEntity = 'invoice' | 'payment' | 'user' | 'notification';

type IntentTuple = {
  phase: StepPhase;
  verb: DomainVerb;
  entity: DomainEntity;
  qualifiers: string[];
  persona?: string;
  fixtureState?: Record<string, unknown>;
  sourceText: string;
};
```

The phrase `When I approve the invoice` should not immediately call Playwright. It should first become an `IntentTuple`, then the resolver should decide whether that tuple is supported and how it should be executed.

#### 4.6.2 Resolver precedence

The resolver should use explicit precedence rules so the system is predictable:

```text
1. Exact composite handler with qualifier
   approve.invoice.overLimit

2. Exact composite handler
   approve.invoice

3. Entity-specific verb implementation
   invoice.handlers.approve

4. Generic verb implementation, only if explicitly allowed
   approve.default

5. Unsupported combination
   fail with suggested supported actions
```

This prevents unsafe behavior. For example, `approve notification` might mean mark as approved in one product area, but in another product area it may be nonsense. The system should not invent a meaning just because both words are known.

#### 4.6.3 Cucumber step as a generic dispatcher

Cucumber can expose a small number of generic controlled-language steps while the resolver handles the specific combination.

```ts
import { When } from '@cucumber/cucumber';

When('I {domainVerb} the {domainEntity}', async function (verb, entity) {
  const tuple = {
    phase: 'When',
    verb,
    entity,
    qualifiers: [],
    persona: this.persona,
    fixtureState: this.fixtures.currentState(),
    sourceText: `I ${verb} the ${entity}`,
  };

  const plan = await this.intentResolver.resolve(tuple);
  await this.executor.run(plan);
});
```

The step remains simple. The complexity is moved into the typed resolver and catalog, where it can be tested independently from browser automation.

#### 4.6.4 Catalog-driven action matrix

The action matrix should declare which verb/entity combinations are supported, which are forbidden, and which require a more specific phrase.

```yaml
verbs:
  approve:
    aliases:
      - authorize
      - accept
    kind: state-transition
    commonGuards:
      - requireAuthenticatedUser

entities:
  invoice:
    aliases:
      - bill
    loadRoutine: routines.invoice.loadCurrent
  payment:
    aliases:
      - payout
    loadRoutine: routines.payment.loadCurrent
  user:
    aliases:
      - account
    loadRoutine: routines.user.loadCurrent
  notification:
    aliases:
      - alert
    loadRoutine: routines.notification.loadCurrent

actionMatrix:
  approve:
    invoice:
      supported: true
      operation: invoice.approve
      composedRoutines:
        - guards.requireInvoiceApprover
        - routines.invoice.openApprovalView
        - routines.invoice.approve
        - assertions.invoice.isApproved
    payment:
      supported: true
      operation: payment.approve
      composedRoutines:
        - guards.requirePaymentApprover
        - routines.payment.openApprovalQueue
        - routines.payment.approve
        - assertions.payment.isApproved
    user:
      supported: false
      suggestion: "Use 'activate the user' or 'approve the user's access request'."
    notification:
      supported: false
      suggestion: "Use 'acknowledge the notification' if the intent is to clear it."
```

This gives the authoring tool enough information to be helpful:

```text
Input: approve user
Result: unsupported combination
Suggestion: Use "activate the user" or "approve the user's access request".
```

#### 4.6.5 Nested composition of routines

A composite plan can be built from several layers:

```json
{
  "sourceText": "I approve the invoice",
  "tuple": {
    "phase": "When",
    "verb": "approve",
    "entity": "invoice"
  },
  "operation": "invoice.approve",
  "plan": [
    "guards.requireAuthenticatedUser",
    "guards.requireInvoiceApprover",
    "fixtures.ensureInvoiceSubmitted",
    "routines.invoice.openApprovalView",
    "routines.invoice.approve",
    "assertions.invoice.isApproved"
  ]
}
```

The important detail is that each layer contributes something different:

| Layer | Contribution |
|---|---|
| Verb | Generic meaning, aliases, broad preconditions, generic postconditions |
| Entity | Loading strategy, page ownership, entity states, entity-specific vocabulary |
| Composite action | Exact routine, permission model, supported/unsupported state transitions |
| Scenario context | Persona, fixture state, tenant, feature flags, current page, test tier |

#### 4.6.6 Failure modes to design for

The resolver should fail early for these cases:

```text
Known verb + unknown entity
  "approve the widget"

Known entity + unsupported verb
  "approve the notification" when the product only supports acknowledging notifications

Known verb + known entity + missing context
  "approve the invoice" when no invoice fixture exists or the invoice is already approved

Known combination + multiple valid interpretations
  "approve the user" could mean activate user, approve access request, or approve role change
```

The output should be an authoring diagnostic, not a browser failure.

```json
{
  "status": "unsupported",
  "sourceText": "I approve the user",
  "recognized": {
    "verb": "approve",
    "entity": "user"
  },
  "reason": "The combination approve.user is ambiguous in this product domain.",
  "suggestions": [
    "When I activate the user",
    "When I approve the user's access request",
    "When I approve the user's role change"
  ]
}
```


### 4.7 Macro expansion after intent resolution

Macros should be integrated as a middle layer between intent resolution and execution. The Cucumber step should still be small and generic, but it should hand off to the resolver and macro expander rather than directly executing browser actions.

```text
Gherkin step
  -> Cucumber Expression / parameter types
  -> optional NLP normalization
  -> intent tuple
  -> capability lookup
  -> macro expansion
  -> validated execution DAG
  -> leaf routine executor
```

A useful mental model is that macros produce an execution plan, while routines execute individual plan nodes.

```ts
export type ExecutionNodeKind =
  | 'guard'
  | 'fixture'
  | 'navigate'
  | 'uiAction'
  | 'apiAction'
  | 'assertion'
  | 'cleanup';

export type ExecutionNode = {
  id: string;
  kind: ExecutionNodeKind;
  routine: string;
  args?: Record<string, unknown>;
  dependsOn?: string[];
};

export type MacroInput = {
  tuple: IntentTuple;
  capability: Capability;
  context: CompileContext;
};

export type Macro = (input: MacroInput) => ExecutionNode[];
```

With that boundary, a macro can be tested without launching a browser:

```ts
const plan = expandMacro('invoice.approve', {
  tuple: {
    phase: 'When',
    verb: 'approve',
    entity: 'invoice',
    qualifiers: [],
    sourceText: 'I approve the invoice',
  },
  capability: capabilities['invoice.approve'],
  context: { persona: 'admin', environment: 'staging' },
});

expect(plan.map((node) => node.routine)).toEqual([
  'guards.requireAuthenticatedUser',
  'guards.requireInvoiceApprover',
  'fixtures.ensureInvoicePendingApproval',
  'navigation.invoice.openApprovalView',
  'actions.invoice.clickApprove',
  'assertions.invoice.isApproved',
]);
```

#### 4.7.1 Three macro levels

The platform can support three levels of macros, each with a different responsibility.

| Macro level | Example | Responsibility |
|---|---|---|
| Context macro | `auth.asAdmin` | Establish persona, tenant, locale, flags, or other scenario context. |
| Domain macro | `invoice.approve` | Expand a resolved business operation into guards, fixtures, navigation, action, and assertions. |
| Assertion macro | `invoice.shouldBeApproved` | Expand business postconditions into UI/API/database checks. |

These can be nested:

```text
invoice.approve
  expands auth.requireAuthenticated
  expands permissions.requireInvoiceApprover
  expands fixtures.invoice.pendingApproval
  expands navigation.invoice.approvalView
  expands ui.invoice.clickApprove
  expands assertions.invoice.approved
```

#### 4.7.2 Macro composition for `approve + entity`

For the user's example, `approve` and `invoice` can contribute different parts of the plan.

```ts
const approveBase = macro('approve.base', () => [
  node('guard', 'guards.requireAuthenticatedUser'),
  node('guard', 'guards.requireApprovalPermission'),
]);

const invoiceContext = macro('invoice.context', () => [
  node('fixture', 'fixtures.ensureInvoicePendingApproval'),
  node('navigate', 'navigation.invoice.openApprovalView'),
]);

const approveInvoice = macro('invoice.approve', compose(
  approveBase,
  invoiceContext,
  macro('invoice.approve.action', () => [
    node('uiAction', 'actions.invoice.clickApprove'),
    node('assertion', 'assertions.invoice.isApproved'),
  ]),
));
```

The phrase `approve payment` can reuse `approve.base` but choose a different entity context and action.

```ts
const paymentContext = macro('payment.context', () => [
  node('fixture', 'fixtures.ensurePaymentAwaitingReview'),
  node('navigate', 'navigation.payment.openRiskQueue'),
]);

const approvePayment = macro('payment.approve', compose(
  approveBase,
  paymentContext,
  macro('payment.approve.action', () => [
    node('uiAction', 'actions.payment.approveRiskReview'),
    node('apiAction', 'assertions.payment.ledgerEntryCreated'),
    node('assertion', 'assertions.payment.isApproved'),
  ]),
));
```

That gives reuse without pretending that every `approve` operation is the same.

#### 4.7.3 Build-time TypeScript macros versus pipeline macros

The word `macro` is overloaded. This document recommends pipeline macros first, not TypeScript or Babel compile-time macros as the core design.

```text
Pipeline macro:
  A project-owned expansion rule used by the spec compiler.
  Input: resolved intent.
  Output: execution plan nodes.

Build-time code macro:
  A JavaScript/TypeScript build transformation.
  Input: source code AST.
  Output: rewritten source code.
```

Build-time macros or custom transformers may still be useful later if the team decides to generate Playwright test files from the plan. However, the business behavior should not depend on hidden source-code rewriting. The safer first implementation is ordinary TypeScript modules that the spec compiler imports and executes to produce an explicit plan object.

#### 4.7.4 Macro expansion diagnostics

Every macro expansion should be visible in authoring and failure reports.

```json
{
  "sourceText": "I approve the invoice",
  "tuple": {
    "phase": "When",
    "verb": "approve",
    "entity": "invoice"
  },
  "capability": "invoice.approve",
  "expandedMacros": [
    "approve.base",
    "invoice.context",
    "invoice.approve.action",
    "invoice.approve.assertions"
  ],
  "plan": [
    "guards.requireAuthenticatedUser",
    "guards.requireInvoiceApprover",
    "fixtures.ensureInvoicePendingApproval",
    "navigation.invoice.openApprovalView",
    "actions.invoice.clickApprove",
    "assertions.invoice.isApproved"
  ]
}
```

This keeps the system debuggable for engineers and explainable to non-technical authors.


### 4.8 Source-sugar AST and generated canonical Gherkin

A Vite plugin compiler allows the project to separate three layers that would otherwise be mixed together:

```text
Author syntax:
  The human-friendly source that product, QA, or operations people write.

Canonical Gherkin:
  The generated executable specification that Cucumber understands.

Execution plan:
  The compiler-owned JSON/AST representation that the Playwright executor actually follows.
```

A source file might be intentionally lighter than canonical Gherkin:

```text
# features/dps/assignments/campaigns/time-recurring/create.case
case create: Pricing operator creates a daily lunch campaign

given signed in as a DPS pricing operator
given active DPS context is GV_PT
given delivery fee component Smoke Campaign DF exists
when create campaign Smoke Lunch Campaign
  schedule 2026-06-01 to 2026-06-30
  repeat daily 12:00 to 14:00
  use delivery fee override Smoke Campaign DF
then campaign Smoke Lunch Campaign is saved
```

The plugin can emit canonical Gherkin:

```gherkin
@id.dps.assignment.campaign.time-recurring.create
@dps
@campaigns
@staging
@p1
@persona.dps-write
@fixture.context.active-geid
@fixture.components.campaign-overrides
Feature: Time recurring campaign assignments

  Scenario: Pricing operator creates a daily lunch campaign
    Given I am signed in to DPS as a pricing operator
    And the active DPS context is "GV_PT"
    And the delivery fee component "Smoke Campaign DF" exists
    When I create a campaign named "Smoke Lunch Campaign"
    And I schedule it from "2026-06-01" to "2026-06-30"
    And I repeat the campaign daily from "12:00" to "14:00"
    And I set the delivery fee override component to "Smoke Campaign DF"
    Then the campaign "Smoke Lunch Campaign" is saved
```

And the same compilation can emit a plan artifact:

```json
{
  "id": "dps.assignment.campaign.time-recurring.create",
  "source": "features/dps/assignments/campaigns/time-recurring/create.case",
  "generatedFeature": ".generated/features/dps/assignments/campaigns/time-recurring/create.feature",
  "metadata": {
    "domain": "dps",
    "area": "campaigns",
    "persona": "dps-write",
    "env": "staging",
    "tier": "p1"
  },
  "macros": [
    "context.useDpsWriteUser",
    "context.selectGlobalEntity",
    "component.ensure.deliveryFee",
    "campaign.create.withTimeRecurrence"
  ]
}
```

This makes the compiler/execution step more straightforward because the runtime does not need to interpret every bit of authoring sugar. The build step reduces the source to canonical Gherkin and explicit execution plans before Cucumber-JS or Playwright starts.

#### 4.8.1 AST ownership

The project can have multiple ASTs or trees, but each should have a clear owner.

| AST or tree | Owner | Purpose |
|---|---|---|
| Source-sugar AST | Vite plugin | Represents the friendly authoring surface. |
| Context-fragment scope graph | Vite plugin | Represents inherited human-language folder context and local overrides. |
| Canonical Gherkin AST | Gherkin/Cucumber tooling or plugin emitter | Represents generated executable scenarios. |
| Intent AST / tuple graph | Project compiler | Represents resolved business meaning. |
| Execution DAG | Macro expander | Represents deterministic Playwright work. |

Do not put business meaning only in generated TypeScript text. Keep it in structured artifacts that can be linted, diffed, previewed, and reported.


## 5. Business-level steps versus UI-mechanics steps

The previous framing was useful but incomplete. It warned against turning specs into long sequences of clicks, but the product goal is UI automation. A UI testing language must let authors describe forms, fields, buttons, validation messages, notifications, tables, filters, dialogs, and visible page state.

The better distinction is not:

```text
business language good
UI language bad
```

The better distinction is:

```text
user-visible interaction good
implementation-coupled mechanics bad
```

A spec can be concrete without testing implementation. If a user sees a field named `Base Component Name`, fills it, presses `Save`, and expects a validation message, that is a product behavior. If the test depends on CSS classes, component library internals, DOM depth, network implementation, or debounce timing, that is implementation coupling.

### 5.1 Behavioral UI is not the same as implementation detail

A behavioral UI step describes the interface contract exposed to users:

```gherkin
When I fill the "Base Component Name" field with "Smoke Flat DF"
And I check the "Flat Delivery Fee" option
And I fill the "Delivery Fee" field with "2.50"
And I press "Save"
Then I see a saved confirmation
And the component "Smoke Flat DF" appears in the Delivery Fee table
```

An implementation detail describes how the frontend happens to be built today:

```gherkin
When I click the third button in the modal footer
And I set the second text input in the form to "Smoke Flat DF"
And I wait 500 milliseconds
Then the element with class "toast-success" is visible
```

The first version can survive internal refactors. The second version breaks when the DOM, CSS framework, component order, or timing changes.

### 5.2 Philosophical drawbacks of UI-micro-story specs

Concrete UI micro-stories are powerful, but they introduce several risks.

| Drawback | Why it matters | Mitigation |
|---|---|---|
| They can freeze the current UX | A valid redesign may break many tests even when the business capability still works. | Separate stable user contracts from incidental layout and sequencing. |
| They can over-assert intermediate state | Tests may fail because a spinner, toast, or modal changed, not because the product is unhealthy. | Assert intermediate UI only when it is part of the user promise or known risk. |
| They can create noisy documentation | Thousands of click/fill steps are hard for humans to read. | Keep a short case goal above concrete steps and group repeated step clusters with macros. |
| They can multiply maintenance | Field labels, button text, and table layout drift over time. | Govern labels through a UI catalog and generate selectors centrally. |
| They can hide business meaning | A sequence of clicks may not explain why the user is doing the task. | Preserve an intent spine: goal, context, action, outcome. |
| They can blur product behavior and implementation | Authors may start asserting CSS classes, hidden DOM attributes, request URLs, or component internals. | Lint forbidden implementation vocabulary and expose semantic alternatives. |

The philosophical risk is that the spec estate becomes a museum of the current UI rather than a living description of product behavior. The philosophical opportunity is that the spec estate becomes a precise, executable description of user effort.

### 5.3 Recommended balance: intent spine plus concrete UI leaves

Use a two-layer shape for authoring:

```text
Case goal / intent spine:
  What user goal is being exercised?
  Which context makes it meaningful?
  What outcome proves success?

Concrete UI leaves:
  Which visible controls does the user operate?
  Which visible feedback confirms the system responded?
  Which table row, notification, validation message, or output changed?
```

Example source-sugar case:

```text
Create a flat delivery fee component.

Open Price Schemes.
Choose Components.
Choose Delivery Fee.
Create a new component.
Fill "Base Component Name" with "Smoke Flat DF".
Check "Flat Delivery Fee".
Fill "Delivery Fee" with "2.50".
Save the component.
Add the comment "Smoke test component" when prompted.
The component "Smoke Flat DF" should appear in the Delivery Fee table.
```

Generated canonical Gherkin can remain explicit:

```gherkin
Scenario: Pricing operator creates a flat delivery fee component
  Given I am signed in to DPS as a pricing operator
  And the active DPS context is selected
  When I open the Price Schemes area
  And I choose the Components tab
  And I choose the Delivery Fee component type
  And I create a new component
  And I fill the "Base Component Name" field with "Smoke Flat DF"
  And I check the "Flat Delivery Fee" option
  And I fill the "Delivery Fee" field with "2.50"
  And I save the component
  And I add the comment "Smoke test component" when prompted
  Then the component "Smoke Flat DF" appears in the Delivery Fee table
```

The compiler should convert these UI leaves into semantic operations such as:

```json
[
  { "type": "navigation.openArea", "area": "priceSchemes" },
  { "type": "navigation.chooseTab", "tab": "components" },
  { "type": "ui.chooseComponentType", "componentType": "deliveryFee" },
  { "type": "ui.openCreateDialog", "entity": "component" },
  { "type": "form.fill", "field": "Base Component Name", "value": "Smoke Flat DF" },
  { "type": "form.check", "label": "Flat Delivery Fee" },
  { "type": "form.fill", "field": "Delivery Fee", "value": "2.50" },
  { "type": "record.save", "entity": "component" },
  { "type": "comments.addWhenPrompted", "text": "Smoke test component" },
  { "type": "table.assertRowVisible", "table": "Delivery Fee", "text": "Smoke Flat DF" }
]
```

This preserves the user-facing story while still keeping the Playwright layer governed, selector-safe, and refactorable.

### 5.4 Authoring rules of thumb

Preferred:

```text
Click or press controls by their visible name.
Fill fields by their visible label.
Select options by their visible label.
Assert user-visible validation, notification, row, dialog, output, or page state.
Keep each case goal readable before the detailed interaction sequence.
```

Avoid:

```text
CSS selectors, XPath, DOM order, component-library class names, request URLs, internal state names, arbitrary sleeps, or assertions about invisible implementation details.
```

Allowed with caution:

```text
data-testid references, API interception, network assertions, clock control, local storage setup, and backend fixture creation.
```

Those belong in macros, fixtures, routines, and diagnostics, not in business-authored case text.

## 6. Persona, state, and fixture model

The phrase:

```gherkin
Given I am signed in as an admin
```

should not mean:

```text
Run the admin-login scenario first.
```

It should mean one of these:

```text
usePersona('admin')
loadStorageState('admin')
createIsolatedAdminUserForThisScenario()
```

State should be modeled through fixtures, not through previous tests.

### 6.1 Scenario-local world

Each scenario should own its local execution state:

```text
current persona
current tenant
created entity IDs
current page object
cleanup handles
feature flags
clock/network mode
```

### 6.2 Fixture principles

Fixtures should be:

- Explicit.
- Idempotent when possible.
- Isolated per scenario or per worker.
- Cheap to create or load.
- Easy to clean up or expire.
- Traceable in failure reports.

### 6.3 Fixture examples

```yaml
fixtures:
  invoice-draft:
    entity: invoice
    state: draft
    owner: billing-platform
    setup: api
    cleanup: ttl

personas:
  admin:
    role: administrator
    authState: storage/admin.json
    permissions:
      - invoice:read
      - invoice:write
      - customer:read
```

## 7. Ordering, dependencies, folders, and taxonomy

Nested folders are useful for navigation, ownership, and discoverability. They should not be the main execution dependency mechanism.

Risky model:

```text
001-login.feature
002-create-customer.feature
003-create-invoice.feature
004-save-invoice.feature
005-delete-invoice.feature
```

This creates cascading failures: if test 002 fails, many later tests become noise.

Preferred model:

```text
Scenario depends on:
  - persona: admin
  - fixture: invoice-draft
  - app area: billing
  - feature flag: new-invoice-editor
  - tenant state: clean
```

Not:

```text
Scenario depends on:
  - another scenario having run before it
```

### 7.1 Directory structure

```text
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
```

### 7.2 Tags as taxonomy

Tags are good for classification:

```gherkin
@id.billing.invoice.save
@area.billing
@persona.admin
@tier.p1
@fixture.invoice-draft
@owner.finance-ops
@surface.web
@risk.high
@sideeffect.creates-data
```

But tags should not hide too much behavior. A reader should understand the scenario without knowing a secret tag language.

### 7.3 Suite manifests

Example:

```yaml
suite: health.p0
description: Critical production-like health checks
selection:
  includeTags:
    - tier.p0
  excludeTags:
    - destructive
    - flaky
execution:
  mode: parallel
  maxWorkers: 20
  retryPolicy: conservative
  quarantineFlaky: true
```

### 7.4 When ordering is legitimate

Some workflows are genuinely stateful journeys. Those should be modeled explicitly, not smuggled in through file names.

Valid options:

```text
Option A: one scenario with ordered steps.
Option B: one generated Playwright test containing the journey.
Option C: an explicit DAG orchestrator that marks downstream nodes as blocked, not failed.
```

A test dependency graph should be rare, visible, and explainable.


### 7.5 Directory-scoped human-language context inheritance

Directory-scoped inheritance is still a good fit for this system, but the source of that inheritance should be human-language fragments rather than YAML or TypeScript configuration files.

Gherkin/Cucumber tags already have an inheritance model inside a feature file: tags placed on a `Feature` or `Rule` are inherited by child scenarios, and tags on a `Scenario Outline` are inherited by its `Examples`. That is useful, but it does not solve cross-file or folder-level inheritance. Folder-level inheritance should therefore remain a project-owned compiler feature that runs before Cucumber or Playwright execution.

Recommended source structure, with fragment file names still provisional:

```text
src/
  logged/
    _context.spec
    dps/
      _context.spec
      assignments/
        _context.spec
        campaigns/
          _context.spec
          time-recurring/
            _context.spec
            create.case
  public/
    _context.spec
    dps-help/
      faq.case
```

Example logged context fragment:

```text
# src/logged/_context.spec
All cases under this folder start as a logged-in user.
Use the staging environment unless a child folder says otherwise.
Use a DPS write persona.
Do not run these cases against production.
```

Example DPS context fragment:

```text
# src/logged/dps/_context.spec
All cases in this folder are about DPS.
Use the web dashboard surface.
Every case assumes the user can access the DPS dashboard.
Build generated case IDs with the `dps` prefix.
```

Example assignments context fragment:

```text
# src/logged/dps/assignments/_context.spec
All cases in this folder are about DPS assignments.
Every assignment case has an active Global Entity selected.
Assignment cases may use existing test components as fixtures.
Extend generated case IDs with `assignment`.
```

Example campaign context fragment:

```text
# src/logged/dps/assignments/campaigns/_context.spec
All cases in this folder are about campaigns.
Use the Campaigns page as the default starting surface.
Campaign cases may create, edit, validate, or delete campaign assignments.
Extend generated case IDs with `campaign`.
```

Example time-recurring context fragment:

```text
# src/logged/dps/assignments/campaigns/time-recurring/_context.spec
All cases in this folder are about time-recurring campaigns.
Use campaign override components when the case mentions delivery fee overrides.
Extend generated case IDs with `time-recurring`.
```

Then the local case source can stay clean:

```text
# src/logged/dps/assignments/campaigns/time-recurring/create.case
Create a daily lunch campaign with override components.

Use the delivery fee override component "Smoke Campaign DF".
Schedule the campaign every day from 12:00 to 14:00.
The campaign should be saved and visible in the campaigns list.
```

The compiler resolves the inherited fragments into effective scenario context:

```json
{
  "id": "dps.assignment.campaign.time-recurring.create",
  "auth": {
    "mode": "logged-in",
    "persona": "dps-write"
  },
  "domain": "dps",
  "area": "campaigns",
  "entity": "campaign",
  "environment": "staging",
  "surface": "web-dashboard",
  "fixtures": [
    "context.active-geid",
    "components.campaign-overrides"
  ],
  "capabilities": [
    "campaign.create",
    "campaign.timeRecurrence"
  ],
  "safety": [
    "not-production",
    "writes-data"
  ],
  "source": {
    "path": "src/logged/dps/assignments/campaigns/time-recurring/create.case",
    "contextChain": [
      "src/logged/_context.spec",
      "src/logged/dps/_context.spec",
      "src/logged/dps/assignments/_context.spec",
      "src/logged/dps/assignments/campaigns/_context.spec",
      "src/logged/dps/assignments/campaigns/time-recurring/_context.spec"
    ]
  }
}
```

This context is then injected into intent resolution and macro expansion:

```text
parse source case
  -> resolve inherited human-language context fragments
  -> compile context statements into typed attributes
  -> merge typed attributes with local case statements
  -> derive scenario ID
  -> normalize behavior sentences
  -> resolve intent tuples with inherited context
  -> expand macros
  -> emit canonical Gherkin, support code, manifest, and execution plan
```

#### 7.5.1 Explicit override policy

For inherited properties and meta attributes, prefer explicit override language over implicit restatement.

Good:

```text
For this folder only, override the inherited persona with DPS read access.
For this case only, use production read-only mode instead of staging.
For this case only, use a public visitor instead of a logged-in user.
```

Risky:

```text
Use production.
Use a reader.
This is public.
```

The risky form may be acceptable for low-risk additive context, but not for safety, authentication, persona, environment, destructive behavior, or data mutation. The compiler should classify override attempts and require stronger language for sensitive fields.


#### 7.5.1 Context fragments compile into scope statements

A context fragment should not be treated as unstructured prose at runtime. The compiler should parse it into typed statements during the build.

Example source sentence:

```text
All cases under this folder start as a logged-in user.
```

Possible typed statement:

```json
{
  "kind": "auth.mode",
  "value": "logged-in",
  "scope": "descendants",
  "source": "src/logged/_context.spec"
}
```

Example source sentence:

```text
Use a DPS write persona.
```

Possible typed statement:

```json
{
  "kind": "persona",
  "value": "dps-write",
  "scope": "descendants",
  "source": "src/logged/_context.spec"
}
```

That keeps the source human-readable while giving the compiler a strict schema.

#### 7.5.2 Merge policy

The inheritance model should be schema-aware. Do not treat every inherited statement as a string tag that always accumulates.

| Attribute family | Recommended behavior | Notes |
|---|---|---|
| `auth.mode`, `persona`, `environment`, `domain`, `area`, `entity`, `surface`, `tier`, `owner` | Singleton, explicit child override | A child folder can narrow or replace a parent default only with an explicit override phrase. |
| `fixtures`, `capabilities`, `tags`, `featureFlags`, `dataRequirements` | Additive set with de-duplication | Parent folders can add common setup; child folders add narrower requirements. |
| `risk`, `sideEffects`, `destructive`, `productionSafety` | Mostly additive and monotonic | A child should not silently remove a parent safety label without a governance exception. |
| `idPrefix` | Derived from context statements and path segments | The final `id` is derived from the folder context plus the local case name. |
| `id` | Derived final value, not inherited directly | Prevents repeated IDs across many files. |
| `execution`, `parallelism`, `retryPolicy` | Explicit override, audited | Useful for rare serial or slow workflows. |

Example child override:

```text
# src/logged/dps/read-only/_context.spec
In this folder, use a DPS read-only persona instead of the DPS write persona.
Do not create, edit, or delete DPS configuration.
```

Example local override:

```text
# src/logged/dps/campaigns/validate-public-health.case
For this case only, run in production read-only mode.
Do not mutate DPS data.
Validate that the Campaigns page loads for the selected Global Entity.
```

The phrases `instead of`, `for this case only`, and `do not mutate` should not be casual decoration. They should compile into explicit override and safety statements. If the compiler sees a conflict without an approved override phrase, it should fail the build with an author-friendly diagnostic.

#### 7.5.3 Precedence order

Recommended precedence from broadest to narrowest:

```text
repository defaults
  -> root context fragments
  -> parent directory context fragments
  -> child directory context fragments
  -> feature-level or case-level context
  -> scenario-level statements
  -> examples-row statements, when applicable
```

If two layers set the same singleton field to different values, the narrower layer may override it only when the field schema allows override and the author used an explicit override phrase.

#### 7.5.4 Diagnostics

Every compiled scenario should be inspectable:

```text
Scenario: Pricing operator creates a daily lunch campaign with override components
Resolved ID: dps.assignment.campaign.time-recurring.create
Context sources:
  auth.mode=logged-in from src/logged/_context.spec
  persona=dps-write from src/logged/_context.spec
  environment=staging from src/logged/_context.spec
  domain=dps from src/logged/dps/_context.spec
  area=campaigns from src/logged/dps/assignments/campaigns/_context.spec
  fixture=context.active-geid from src/logged/dps/assignments/_context.spec
  fixture=components.campaign-overrides from src/logged/dps/assignments/campaigns/time-recurring/_context.spec
  case=create from create.case
```

This keeps inheritance transparent. Without diagnostics, human-language fragments could become another form of hidden magic.

### 7.6 Source context versus executable tags

The more idiomatic model is to separate authoring context from executable runner tags.

Source files should optimize for human readability:

```text
Create a daily lunch campaign with override components.
```

Parent context fragments provide the inherited assumptions:

```text
All cases under this folder start as a logged-in user.
Use a DPS write persona.
All cases in this folder are about campaigns.
```

The compiler can generate complete runner-facing tags or Playwright annotations:

```text
@dps @campaigns @write @staging @p1 @fixture.components.campaign-overrides @case.create
```

This gives both sides what they need:

```text
Human-authored source:
  clean, short, domain-readable context and behavior

Compiler context:
  typed, complete, validated, inheritable

Runner output:
  tag-rich, filterable, observable
```

The original style is valid but noisy:

```gherkin
@id.dps.assignment.campaign.time-recurring.create
@area.campaigns
@persona.dps-write
@env.staging
@tier.p1
@fixture.components.campaign-overrides
```

Prefer inherited human-language context plus a short local case marker if a marker is needed:

```text
case create: Create a daily lunch campaign with override components
```

If pure Gherkin is required with no precompiler, use feature-level tags as a fallback:

```gherkin
@dps @campaigns @dps-write @staging @p1
Feature: Campaign assignments

  @case.time-recurring.create
  @fixture.components.campaign-overrides
  Scenario: Pricing operator creates a daily lunch campaign with override components
```

That fallback benefits from native feature-to-scenario tag inheritance inside one file, but it still does not provide folder-level inheritance.

### 7.7 Deep traversal and inheritance in the build graph

If the compiler is a Vite plugin, deep file traversal becomes a first-class build concern rather than a runtime convention. The plugin should own discovery of source files and context fragments at any depth.

Recommended traversal behavior:

```text
1. Start from configured source roots.
2. Ignore generated output directories and dependency directories.
3. Sort paths deterministically for stable builds.
4. Build a directory context-fragment graph from root to leaf.
5. Resolve each case file with its inherited context stack.
6. Parse local source syntax into a source AST.
7. Attach effective context to each scenario node.
8. Emit generated artifacts and diagnostics.
```

Example plugin configuration:

```ts
// vite.config.ts
import { defineConfig } from 'vite';
import { dslTests } from './test-pipeline/vite-plugin-dsl-tests';

export default defineConfig({
  plugins: [
    dslTests({
      roots: ['src'],
      include: ['**/*.case', '**/*.feature', '**/*.spec.md'],
      contextFragments: ['_context.spec', '_context.md', '_given.md'],
      outDir: '.generated/dsl-tests',
      emit: {
        gherkin: true,
        cucumberSupport: true,
        executionPlans: true,
        manifest: true,
        types: true,
      },
    }),
  ],
});
```

The plugin should watch the whole dependency graph in development mode:

```text
case file changed
  -> recompile that case and affected generated feature

_context.spec changed
  -> recompile every descendant case

catalog or macro changed
  -> revalidate affected capabilities and plans

routine implementation changed
  -> no source recompilation required unless contracts changed
```

The compiler should expose the resolved inheritance chain for every scenario. This is especially important because inherited context is powerful but can become invisible if the authoring tool does not show it.

```json
{
  "scenario": "Pricing operator creates a daily lunch campaign",
  "resolvedId": "dps.assignment.campaign.time-recurring.create",
  "contextChain": [
    "src/logged/_context.spec",
    "src/logged/dps/_context.spec",
    "src/logged/dps/assignments/_context.spec",
    "src/logged/dps/assignments/campaigns/_context.spec",
    "src/logged/dps/assignments/campaigns/time-recurring/_context.spec",
    "src/logged/dps/assignments/campaigns/time-recurring/create.case"
  ],
  "effectiveContext": {
    "authMode": "logged-in",
    "domain": "dps",
    "area": "campaigns",
    "entity": "campaign",
    "environment": "staging",
    "persona": "dps-write",
    "tier": "p1"
  }
}
```

The context graph should be part of the generated manifest so CI, dashboards, and authoring tools can explain why a scenario has a certain persona, environment, owner, fixture, or tier.

### 7.8 Folder structure as product language

A meaningful folder structure can become part of the authoring API, but folder names should not be the only source of truth. The safest model is:

```text
Folder names:
  provide navigation, grouping, and ID hints

Context fragments:
  provide explicit inherited meaning

Compiler diagnostics:
  show the final interpreted meaning
```

For example:

```text
src/logged/a/b/c
src/public/d/e/f
```

can become meaningful if the folders contain context fragments such as:

```text
# src/logged/_context.spec
All cases under this folder start as a logged-in user.
```

```text
# src/public/_context.spec
All cases under this folder start as a public visitor.
Do not load stored login state.
Do not mutate application data.
```

A team may provide starter fragments for conventional folders such as `logged`, `public`, `staging`, `production-read-only`, or `admin`. The key is that the authoring preview should always show the inherited context, so users never need to guess what a folder means.

## 8. Scale model for real-time health checks

A sequential run of tens of thousands of browser tests is not a real-time health check.

Even optimistic math is brutal:

```text
10,000 tests x 10 seconds = 27.8 hours
20,000 tests x 15 seconds = 83.3 hours
50,000 tests x 20 seconds = 277.8 hours
```

The system should separate the estate into health tiers.

| Tier | Purpose | Cadence | Characteristics |
|---|---|---|---|
| P0 health probes | Current health of critical product paths | Constant or very frequent | Tiny, stable, high-signal |
| P1 critical journeys | Business-critical paths | Frequent | Parallel, isolated, owner-routed |
| P2 broad regression | Wide coverage | Continuous shards or scheduled runs | Rolling confidence, not real-time |
| P3 long tail | User-authored/generated edge coverage | Opportunistic, nightly, or on demand | Deduplicated and heavily governed |

The dashboard should report:

```text
Current health of critical paths
Recent failure trend
Failure clusters
Flaky versus new failures
Affected app areas
Owners
Blocked downstream scenarios
Mean time since last successful run per scenario
```

Not just:

```text
Passed: 18,432
Failed: 721
```

## 9. Governance for a large spec estate

The more accessible the authoring model becomes, the more governance is needed. Otherwise, the system will accumulate duplicate, vague, flaky, and unowned specs.

### 9.1 Required controls

```text
Spec linter
  Rejects unknown phrases, vague assertions, missing owner, missing tier, missing fixture.

Canonicalizer
  Converts synonyms into approved canonical steps.

Duplicate detector
  Flags exact and near-duplicate scenarios.

Ambiguity detector
  Fails "click Save" if multiple Save buttons are plausible.

Selector validator
  Checks that referenced UI concepts exist in the UI catalog.

Fixture validator
  Ensures scenario data can be created independently.

Risk classifier
  Tags destructive, slow, flaky, external-dependency, production-unsafe scenarios.

Ownership requirement
  Every scenario has an owning team or domain.
```

### 9.2 Spec lifecycle

A mature lifecycle should look like this:

```text
Draft spec
  -> authoring linter
  -> canonicalization preview
  -> catalog validation
  -> dry-run plan
  -> owner approval if new domain action is introduced
  -> merge
  -> health execution
  -> result feedback loop
```

## 10. UI and domain catalog

Selectors should not live directly in every Gherkin step. They should live in a UI/domain catalog.

Example:

```yaml
actions:
  invoice.save:
    phrases:
      - save invoice
      - save the invoice
      - click save
      - press save
    page: invoice-editor
    locator:
      role: button
      name: Save
    postconditions:
      - toast: Saved
      - entityState: saved
```

Then this:

```gherkin
When I save the invoice
```

maps to deterministic Playwright behavior:

```ts
await page.getByRole('button', { name: 'Save' }).click();
await expect(page.getByText('Saved')).toBeVisible();
```

The author should not need to know whether the app uses:

```ts
page.getByRole(...)
page.getByLabel(...)
page.getByTestId(...)
page.locator(...)
```

### 10.1 Catalog responsibilities

The catalog should answer:

```text
What entities exist?
What states can each entity have?
What personas can perform which actions?
Which pages expose those actions?
Which selectors implement those actions?
Which postconditions prove success?
Which actions are destructive or production-unsafe?
Which verb/entity combinations are valid, unsupported, or ambiguous?
Which qualifiers alter fixture, persona, page, or assertion behavior?
```

### 10.2 Selector strategy

Prefer selectors in this order when possible:

```text
Accessible role + name
Label
Placeholder
Text
Stable test id
CSS/XPath only as last resort
```

### 10.3 Action matrix and handler composition

The catalog should distinguish between atomic vocabulary and valid combinations.

Atomic vocabulary answers:

```text
Is "approve" a known verb?
Is "invoice" a known entity?
Is "admin" a known persona?
```

The action matrix answers:

```text
Is approve.invoice supported?
Is approve.payment supported?
Is approve.user ambiguous?
Is approve.notification actually a different action such as acknowledge.notification?
```

Implementation routines should be composable rather than duplicated for every phrase.

```ts
type Routine = (ctx: ExecutionContext) => Promise<void>;

type CompositeAction = {
  operation: string;
  routines: Routine[];
};

const approveInvoice: CompositeAction = {
  operation: 'invoice.approve',
  routines: [
    guards.requireAuthenticatedUser,
    guards.requireInvoiceApprover,
    fixtures.ensureInvoiceSubmitted,
    pages.invoiceApproval.open,
    actions.invoice.approve,
    assertions.invoice.isApproved,
  ],
};
```

This structure lets the platform reuse common routines while still keeping exact domain behavior explicit.

### 10.4 Capability matrix as the central mapping layer

The domain catalog should contain a capability matrix. This is the bridge between friendly language and concrete automation.

```text
verb + entity + qualifiers + context -> capability -> execution plan
```

The capability matrix lets the same verb behave differently across entities without losing governance.

```yaml
capabilities:
  invoice.approve:
    verb: approve
    entity: invoice
    owner: billing-platform
    allowedPersonas:
      - finance-manager
      - admin
    requiredFixture: invoice-pending-approval
    execution: ui
    implementation: actions/invoice/approve.ts

  payment.approve:
    verb: approve
    entity: payment
    owner: payments-platform
    allowedPersonas:
      - risk-analyst
      - admin
    requiredFixture: payment-awaiting-review
    execution: ui-plus-api-assertion
    implementation: actions/payment/approve.ts

  notification.approve:
    verb: approve
    entity: notification
    status: unsupported
    suggestions:
      - notification.send
      - notification.dismiss
      - notification.archive
```

This avoids two failure modes:

```text
Flat phrase dictionary:
  Each new phrase becomes a new one-off implementation.

Over-generic verb handler:
  approve(entity) becomes too magical and hides product-specific behavior.
```

The desired middle ground is a composable resolver with explicit per-entity capabilities.


### 10.5 Macro catalog and expansion rules

The macro catalog should sit beside the capability matrix. The capability matrix decides whether a combination is valid; the macro catalog decides how the valid combination expands.

```text
capability matrix:
  approve + invoice -> invoice.approve is supported

macro catalog:
  invoice.approve -> which plan nodes should be emitted
```

Example catalog shape:

```yaml
macros:
  approve.base:
    description: Common approval preconditions.
    emits:
      - kind: guard
        routine: guards.requireAuthenticatedUser
      - kind: guard
        routine: guards.requireApprovalPermission

  invoice.context:
    description: Establish an invoice ready to be approved.
    emits:
      - kind: fixture
        routine: fixtures.ensureInvoicePendingApproval
      - kind: navigate
        routine: navigation.invoice.openApprovalView

  invoice.approve:
    description: Approve a pending invoice through the UI and verify it.
    composes:
      - approve.base
      - invoice.context
    emits:
      - kind: uiAction
        routine: actions.invoice.clickApprove
      - kind: assertion
        routine: assertions.invoice.isApproved

  payment.approve:
    description: Approve a payment through risk review and verify ledger side effects.
    composes:
      - approve.base
      - payment.context
    emits:
      - kind: uiAction
        routine: actions.payment.approveRiskReview
      - kind: apiAction
        routine: assertions.payment.ledgerEntryCreated
      - kind: assertion
        routine: assertions.payment.isApproved
```

#### 10.5.1 Macro precedence

Macro resolution should follow the same safety model as intent resolution.

```text
1. Exact qualified macro
   invoice.approve.overLimit

2. Exact capability macro
   invoice.approve

3. Composite macro declared by the capability
   approve.base + invoice.context + invoice.approve.action

4. Explicit generic fallback, only when allowed
   approve.default + entity adapter

5. Unsupported or ambiguous
   fail during compilation
```

There should be no silent fallback from `approve.notification` to `approve.default` unless the capability matrix explicitly says that generic approval is safe for notifications.

#### 10.5.2 Macro contracts

Each macro should declare a contract:

```yaml
macro: invoice.approve
input:
  requiredPersonaCapabilities:
    - invoice.approve
  requiredFixtureStates:
    - invoice.pendingApproval
output:
  emittedNodes:
    - guard
    - fixture
    - navigate
    - uiAction
    - assertion
safety:
  production: forbidden
  destructive: false
  idempotency: requiresFreshFixture
ownership:
  team: billing-platform
  reviewers:
    - qa-platform
    - billing-frontend
```

The contract lets the compiler validate macro use before execution and lets the health scheduler choose where and when the scenario is safe to run.

#### 10.5.3 What macros should not do

Macros should not become an ungoverned escape hatch.

```text
Do not let macros parse arbitrary English.
Do not let macros guess unsupported actions.
Do not hide destructive side effects behind friendly names.
Do not let macros create cross-scenario dependencies.
Do not let macros bypass ownership, fixture, selector, or safety validation.
```

The macro layer should reduce boilerplate while increasing explicitness.

## 11. Runner architecture options

There are two credible architecture paths.

### 11.1 Path A: Cucumber-JS runner plus Playwright library

Cucumber owns execution. Step definitions call Playwright.

Good when:

```text
Cucumber reporting and BDD semantics are central.
You want classic Cucumber hooks, worlds, tags, and formatters.
You are comfortable building more of the Playwright lifecycle yourself.
```

### 11.2 Path B: Gherkin compiled into Playwright Test

Playwright owns execution. Gherkin is source input.

Good when:

```text
You want Playwright fixtures, tracing, parallelism, sharding, videos, retries, and reports.
You want generated Playwright tests from feature files.
You are comfortable treating Gherkin as compile-time input.
```

### 11.3 Current leaning

Before the Vite-plugin clarification, the default leaning was:

```text
Gherkin as authoring/spec source
Compiler creates deterministic test plan
Playwright Test as execution engine
Cucumber-compatible semantics where useful
```

That remains a viable runtime shape, but the implementation center should now move one level earlier: the Vite plugin should own build-time source discovery, human-language context inheritance, AST visitation, macro expansion, and artifact generation.


### 11.4 Path C: Vite plugin compiler plus generated Cucumber/Playwright artifacts

This is now the preferred architecture path.

```text
Vite plugin owns compilation.
Cucumber-JS owns Gherkin compatibility and BDD reporting where needed.
Playwright owns browser automation through deterministic routines.
```

Good when:

```text
You want a custom human-friendly authoring API.
You want to accumulate human-language context from the file system before Cucumber sees the scenario.
You want macros and AST transforms at build time.
You want generated boilerplate instead of hand-written glue for every case.
You want inspectable generated Gherkin, plans, and manifests.
```

Recommended artifact boundary:

| Artifact | Generated by | Consumed by | Purpose |
|---|---|---|---|
| `.generated/**/*.feature` | Vite plugin | Cucumber-JS | Canonical executable Gherkin. |
| `.generated/support/**/*.ts` | Vite plugin | Cucumber-JS / test runner | Step dispatchers, World wiring, hooks, routine registry. |
| `.generated/plans/**/*.json` | Vite plugin | executor, dashboard, diagnostics | Macro-expanded execution plans. |
| `.generated/manifest.json` | Vite plugin | scheduler, dashboard, CI | Scenario inventory and metadata. |
| `.generated/types/**/*.d.ts` | Vite plugin | TypeScript tooling | Typed virtual modules and authoring support. |

In this path, Cucumber does not need to understand the project-specific sugar. It only sees generated Gherkin and generated support code. This preserves compatibility while still allowing the source API to be much friendlier than raw Cucumber boilerplate.



### 11.5 Path C refinement: source fragments are authoring input, not config files

The Vite plugin should treat context fragments as first-class source input. They are not YAML-like configuration under another name. They are short controlled-language specifications that compile into context statements.

Recommended source categories:

| Source category | Authored by | Example | Compiler output |
|---|---|---|---|
| Context fragment | Product, QA, operations, or platform | `All cases under this folder start as a logged-in user.` | Typed context statements and inherited defaults. |
| Case file | Product, QA, operations, or engineers | `Create a daily lunch campaign with override components.` | Scenario AST, canonical Gherkin, execution plan. |
| Catalog file | Platform/engineering | `campaign.create` capability and synonyms | Resolver dictionary and validation rules. |
| Macro implementation | Engineering | `campaign.create.withTimeRecurrence` | Execution DAG templates. |
| Routine implementation | Engineering | `actions.campaign.save` | Playwright leaf routines. |

This split preserves the human-friendly API while keeping executable behavior governed and testable. Authors write context and cases; engineers maintain catalogs, macros, and routines.

## 12. Observability and failure analysis

For a continuous health system, failures must be explainable to non-engineers and actionable for engineers.

Each failure should produce:

```text
Canonical scenario
Original authored text
Normalized intent AST
Resolved selectors
Persona and fixture state
App version/build
Environment
Network errors
Console errors
Screenshot
Trace
Video, if enabled
Owner
Failure cluster
First-seen timestamp
Last-known-good timestamp
```

### 12.1 Failure clustering

The system should cluster failures by likely cause:

```text
Selector resolution failure
Authentication/setup failure
Fixture setup failure
Network/API failure
Assertion mismatch
Visual/UI behavior change
Known flaky signature
Environment outage
Product regression
```

### 12.2 Feedback to authors

A failed canonicalization should be written in author-friendly language:

```text
I understood "admin" and "invoice", but I could not map "close invoice".
Possible approved actions are:
  - save invoice
  - approve invoice
  - cancel invoice
  - archive invoice
```

## 13. Proposed core architecture

```text
Authoring surface
  - friendly case syntax, Gherkin-compatible syntax, or constrained Markdown-like DSL
  - autocomplete from step catalog
  - synonym suggestions
  - preview of canonical form
  - preview of inherited human-language context
  - ambiguity warnings

Spec repository
  - case files / .feature files
  - human-language context fragments such as _context.spec or _context.md
  - suite manifests
  - domain catalog
  - selector catalog
  - fixture catalog
  - macro catalog
  - routine library
  - ownership metadata

Vite plugin compiler
  - traverse source roots deeply
  - build context-fragment scope graph
  - parse source syntax into ASTs
  - normalize text
  - optionally run lightweight NLP helper
  - map to canonical steps
  - produce intent AST
  - resolve intent tuples against the capability matrix
  - expand macros into an execution DAG
  - validate context, tags, fixtures, selectors, dependencies, macro contracts, and safety rules
  - emit generated Gherkin, support code, plans, manifests, diagnostics, and types
  - reject ambiguous specs before runtime

Execution planner
  - select scenarios by tier/risk/area
  - resolve fixtures
  - topologically sort rare DAG journeys
  - shard isolated tests
  - quarantine known flaky tests

Runtime
  - Cucumber-JS consumes generated Gherkin and support code
  - Playwright executes leaf routines
  - isolated browser contexts
  - storage-state personas
  - API/database fixture setup
  - cleanup and TTL

Health system
  - stream results
  - cluster failures
  - publish dashboard
  - route to owners
  - expose current health score
```


### 13.1 Build-time artifact model

The Vite plugin should act like a compiler pipeline with explicit inputs, intermediate representations, and outputs.

```text
Inputs
  - source-sugar case files
  - optional raw .feature files
  - human-language context fragments
  - catalogs
  - macros
  - routine contracts
  - suite manifests

Intermediate representations
  - source AST
  - scope graph
  - canonical Gherkin model
  - intent tuple graph
  - macro-expanded execution DAG
  - diagnostics

Outputs
  - generated .feature files
  - generated Cucumber support modules
  - generated execution plans
  - generated manifest
  - generated type declarations
  - optional virtual modules for authoring and preview
```

The generated manifest is especially important because it becomes the bridge between build-time compilation and health orchestration.

```json
{
  "version": "0.7",
  "generatedAt": "2026-05-27T00:00:00.000Z",
  "scenarios": [
    {
      "id": "dps.assignment.campaign.time-recurring.create",
      "title": "Pricing operator creates a daily lunch campaign",
      "source": "features/dps/assignments/campaigns/time-recurring/create.case",
      "feature": ".generated/features/dps/assignments/campaigns/time-recurring/create.feature",
      "plan": ".generated/plans/dps.assignment.campaign.time-recurring.create.json",
      "metadata": {
        "domain": "dps",
        "area": "campaigns",
        "env": "staging",
        "persona": "dps-write",
        "tier": "p1"
      },
      "tags": [
        "@dps",
        "@campaigns",
        "@staging",
        "@p1"
      ]
    }
  ]
}
```

The build should support at least three modes:

```text
validate
  Parse, resolve, lint, and report diagnostics without emitting runtime artifacts.

emit
  Generate canonical artifacts without running browsers.

run
  Generate artifacts and invoke the chosen Cucumber/Playwright runtime.
```

This keeps local authoring fast and makes CI behavior explicit.


## 14. North-star example

Non-technical author writes:

```gherkin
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
```

The compiler sees:

```json
{
  "id": "billing.invoice.save",
  "persona": "admin",
  "fixtures": ["invoice-draft"],
  "intents": [
    { "type": "auth.usePersona", "persona": "admin" },
    { "type": "fixture.ensure", "name": "invoice-draft" },
    { "type": "domainAction", "name": "invoice.save" },
    { "type": "domainAssert", "name": "invoice.saved" },
    { "type": "uiAssert", "kind": "textVisible", "text": "Saved" }
  ]
}
```

The runtime executes:

```ts
await auth.usePersona('admin');
const invoice = await fixtures.ensure('invoice-draft');

await pages.invoiceEditor.open(invoice.id);
await actions.invoice.save();

await assertions.invoice.isSaved(invoice.id);
await expect(page.getByText('Saved')).toBeVisible();
```

This is healthier than directly translating arbitrary prose into Playwright code.

## 15. Final recommendation

Build this as a Vite-powered spec compiler and health orchestration platform, not as a natural-language-to-Playwright runtime translator.

The strongest design is:

```text
Constrained human-friendly authoring
  + generated canonical Gherkin
  + small domain DSL taxonomy
  + optional lightweight NLP normalization
  + composable verb/entity/context resolution
  + deterministic catalog validation
  + fixture-based state injection
  + Vite plugin build-time artifact generation
  + Playwright execution
  + continuous health orchestration
```

The riskiest parts remain:

```text
Treating arbitrary English as executable.
Encoding global order through folders or file names.
Letting tests depend on previous tests instead of fixtures.
Running tens of thousands of browser checks sequentially.
Allowing ungoverned user-authored specs to accumulate entropy.
```

The strongest updated posture for NLP is:

```text
Use compromise to make the controlled language easier to write.
Use composable verb/entity/context resolution to build candidate intents.
Use catalogs and Cucumber-style matching to decide what is valid.
Use Playwright to execute only validated intents.
```

## Appendix A. Feedback and concern register

### C-001: Non-linear feedback process

- **Status:** Open.
- **Area:** Document process.
- **Concern:** The document must support non-linear feedback without losing untouched topics.
- **Integrated response:** Added Section 0, Appendix A, Appendix B, and Appendix C.

### C-002: Gherkin vocabulary extension boundary

- **Status:** Integrated.
- **Area:** Language design.
- **Concern:** Authors should stay within Gherkin limitations, with a subtle DSL on top. Does Gherkin provide built-in vocabulary extension?
- **Integrated response:** Added Section 1.1 and Section 4.4. Conclusion: do not extend Gherkin grammar; extend the glue layer through step definitions, Cucumber Expressions, custom parameter types, tags, and catalogs.

### C-003: Lightweight NLP mapping

- **Status:** Integrated.
- **Area:** Lexical/NLP mapping.
- **Concern:** Could `retext`/`unified`/NLCST improve mapping? The user then clarified that `compromise` may be a better fit for lightweight NLP: tokenization, POS tagging, noun/verb matching, simple grammar interpretation, and transformations.
- **Integrated response:** Added Section 1.2 and Section 4.5. Conclusion: use `compromise` as an optional pre-canonicalization and linting helper; keep `retext`/NLCST as a possible later prose-quality analysis layer.

### C-004: GitHub-flavored Markdown output

- **Status:** Integrated.
- **Area:** Markdown publishing.
- **Concern:** Markdown snippets and formatting were not rendering well in markdownlivepreview.com.
- **Integrated response:** Rebuilt v0.3 Markdown source as GitHub-flavored Markdown: no HTML tables, fenced code blocks with language tags, normal Markdown links, and unescaped arrows inside code fences.

### C-005: Composable and nested mapping

- **Status:** Integrated.
- **Area:** Language design / intent resolution.
- **Concern:** Mapping should be composable and nested. A verb such as `approve` should resolve to a specific routine, an entity such as `invoice` should also resolve to entity-specific behavior, and the combination should decide the final execution. The system should support combinations such as `approve payment`, `approve user`, and `approve notification`, each with different behavior or explicit unsupported status.
- **Integrated response:** Added Section 1.3, Section 4.6, Section 10.3, and Section 10.4. Conclusion: use typed intent tuples plus an action matrix and resolver precedence rules, not a flat phrase-to-action dictionary.


### C-006: Macro placement in the compiler/execution flow

- **Status:** Integrated.
- **Area:** Compiler architecture / implementation model.
- **Concern:** Macros may make the compiler and execution step more straightforward. Where should they be integrated?
- **Integrated response:** Added Section 1.4, Section 4.7, Section 10.5, and updated Section 13. Conclusion: macros should sit after intent resolution and before execution, expanding resolved capabilities into explicit execution plan nodes. They should be pipeline macros, not the primary natural-language parser.


### C-007: Metadata tags should be more idiomatic and inherited through folders

- **Status:** Integrated.
- **Area:** Metadata model / taxonomy / compiler architecture.
- **Concern:** Verbose tags such as `@id.dps.assignment.campaign.time-recurring.create`, `@area.campaigns`, `@persona.dps-write`, `@env.staging`, `@tier.p1`, and `@fixture.components.campaign-overrides` are noisy. Authors should be able to inherit accumulated attributes from parent folders and override them locally.
- **Integrated response:** Added Section 7.5 and Section 7.6 in v0.6, then revised by C-009 in v0.8. Conclusion: use project-owned directory-scoped human-language context fragments plus a schema-aware merge policy. Keep authored source short; let the compiler resolve inherited context and emit full runner tags or annotations.


### C-008: Vite plugin as the core compiler and generator

- **Status:** Integrated.
- **Area:** Compiler architecture / build-time generation.
- **Concern:** The core solution should be implemented as a Vite plugin using macros and AST traversal to generate tests at build time. The plugin should traverse deeply nested files, accumulate metadata from each directory level, generate valid Gherkin/Cucumber syntax and support boilerplate, and let the human-friendly API remain syntax sugar over deterministic Playwright/Cucumber execution.
- **Integrated response:** Added Section 1.5, Section 4.8, Section 7.7, Section 11.4, and Section 13.1. Conclusion: the Vite plugin should be the compiler host. Gherkin becomes a generated compatibility target and/or supported input format. Cucumber-JS and Playwright should consume generated artifacts, not interpret the full source sugar at runtime.


### C-009: Inheritable configuration should be human-language fragments, not YAML or TypeScript

- **Status:** Integrated.
- **Area:** Authoring API / compiler architecture / folder inheritance.
- **Concern:** The inheritable config should not be represented as YAML or TypeScript files. It should be expressed as human-language specs or fragments dropped into folders. A fragment affects all nested files unless a child folder or local case explicitly states a different context. This should reduce redundancy, make the folder structure meaningful, and allow structures such as `src/logged/a/b/c` and `src/public/d/e/f` to express inherited execution context.
- **Integrated response:** Added Section 1.6, replaced Section 7.5 through Section 7.8, added Section 11.5, and updated the core architecture. Conclusion: folder inheritance should be implemented as human-language context fragments compiled by the Vite plugin into typed context statements. YAML/TypeScript remains appropriate for implementation internals, catalogs, macros, and routines, but not as the business-facing inheritable context layer.


### C-010: Inherited context overrides should be explicit

- **Status:** Integrated.
- **Area:** Authoring API / safety / compiler diagnostics.
- **Concern:** Inheritable properties and metadata should use explicit override wording, rather than silent or accidental restatement. The exact vocabulary can be defined later, but the design should prefer explicitness for safety-sensitive fields.
- **Integrated response:** Added Section 1.7 and Section 7.5.1. Conclusion: require approved override phrases for persona, environment, authentication mode, safety, and destructive/write behavior.

### C-011: Specs may need to describe actual UI interaction more concretely

- **Status:** Integrated.
- **Area:** Testing philosophy / UI authoring model.
- **Concern:** The actual specs should be less abstract and should describe how users interact with the UI: filling forms, triggering validation, seeing notifications, asserting rows appear or disappear from tables, and similar micro-stories. The challenge is to avoid testing frontend implementation details.
- **Integrated response:** Reworked Section 5. Conclusion: support concrete behavioral UI steps, but prohibit implementation-level mechanics. Keep an intent spine above semantic UI leaves.


## Appendix B. Open decision register

### D-001: Primary runner architecture

- **Status:** Open.
- **Options:** Cucumber-JS owns execution; Playwright Test owns execution; hybrid compiler.
- **Current leaning:** Lean toward Playwright Test owning execution with Gherkin as authoring source.

### D-002: Persona state strategy

- **Status:** Open.
- **Options:** Storage state; API-created users; shared seeded users; per-scenario users.
- **Current leaning:** Prefer storage state for common personas plus API-created data fixtures.

### D-003: Ordered journeys

- **Status:** Open.
- **Options:** Disallow; allow only within scenario; allow explicit DAG.
- **Current leaning:** Allow rare explicit DAGs, but mark downstream nodes as blocked rather than failed.

### D-004: Selector catalog ownership

- **Status:** Open.
- **Options:** QA-owned; frontend-owned; domain-team-owned.
- **Current leaning:** Prefer domain-team ownership with QA/platform review.

### D-005: Production safety

- **Status:** Open.
- **Options:** Run only in staging; allow production read-only; allow production write flows.
- **Current leaning:** Prefer staging by default; production only for carefully tagged read-only checks.

### D-006: Flaky test policy

- **Status:** Open.
- **Options:** Retry; quarantine; auto-disable; owner SLA.
- **Current leaning:** Prefer retry plus quarantine plus owner routing.

### D-007: Vocabulary extension model

- **Status:** Accepted.
- **Options:** Extend Gherkin grammar; use Gherkin plus glue-layer DSL; invent custom parser.
- **Current leaning:** Use Gherkin plus glue-layer DSL. Do not mutate Gherkin structural grammar.

### D-008: NLP helper strategy

- **Status:** Proposed.
- **Options:** No NLP; `compromise`; `retext`/NLCST; heavier ML/LLM layer.
- **Current leaning:** Prefer `compromise` first, as a small explainable preprocessor before deterministic catalog validation.

### D-009: Composable resolver model

- **Status:** Proposed.
- **Options:** Flat phrase dictionary; verb-first dispatch; entity-first dispatch; typed intent tuple plus action matrix.
- **Current leaning:** Use typed intent tuples plus an action matrix. Allow exact composite handlers to override generic verb or entity behavior, and fail early for unsupported or ambiguous combinations.


### D-010: Macro implementation model

- **Status:** Proposed.
- **Options:** Cucumber step macros; intent-to-plan pipeline macros; TypeScript/Babel build-time macros; generated Playwright code only.
- **Current leaning:** Use intent-to-plan pipeline macros first. Keep them as ordinary TypeScript modules or catalog entries that emit explicit execution nodes. Consider build-time code macros or custom transformers only later if generated Playwright code becomes useful.


### D-011: Directory context inheritance model

- **Status:** Revised by v0.8.
- **Options:** Keep all metadata as scenario tags; rely only on Cucumber feature-level tag inheritance; add directory-scoped machine config files; add directory-scoped human-language context fragments; invent a custom Gherkin extension.
- **Current leaning:** Use directory-scoped human-language context fragments resolved by the Vite plugin. Treat Gherkin tags as generated runner filters or optional local case markers, not as the full typed context store.


### D-012: Compiler host and artifact strategy

- **Status:** Accepted as the current architectural direction.
- **Options:** Runtime-only Cucumber glue; Playwright-BDD-style generation; standalone custom CLI; Vite plugin compiler; hybrid Vite plugin plus CLI wrapper.
- **Current leaning:** Use a Vite plugin as the compiler host. The plugin should generate canonical Gherkin, Cucumber support modules, execution plans, manifests, diagnostics, and TypeScript types. A thin CLI wrapper can invoke the same compiler in CI, but the source-of-truth implementation should remain the plugin/compiler package.

### D-013: Author-facing context source format

- **Status:** Accepted as the current authoring direction.
- **Options:** YAML scope files; TypeScript scope modules; JSON manifests; human-language context fragments; pure folder-name inference.
- **Current leaning:** Use human-language context fragments. Do not infer critical behavior from folder names alone; folder names provide grouping and ID hints, while fragments provide explicit inherited meaning.


### D-014: Override vocabulary for inherited context

- **Status:** Accepted direction; detailed vocabulary open.
- **Options:** Allow implicit restatement; require explicit override phrases for every inherited value; require explicit override phrases only for sensitive fields.
- **Current leaning:** Require explicit override phrases for sensitive fields such as persona, authentication mode, environment, safety, side effects, and destructive/write behavior. Allow additive low-risk context to accumulate through ordinary statements.

### D-015: UI spec granularity

- **Status:** Proposed.
- **Options:** Prefer only domain-level steps; allow concrete UI micro-stories; allow raw Playwright-like steps in author text.
- **Current leaning:** Allow concrete UI micro-stories that describe user-visible controls and feedback. Do not allow raw selectors, DOM implementation, component-library details, arbitrary sleeps, or hidden internal state in business-authored specs.


## Appendix C. Change log

### Version 0.1 - 2026-05-26

Created the baseline living strategy document with maintenance structure, major architecture sections, and appendices.

### Version 0.2 - 2026-05-26

Added vocabulary-extension clarification: Gherkin should remain the structural shell; project vocabulary should be implemented through step definitions, Cucumber Expressions, custom parameter types, tags, and catalogs.

### Version 0.3 - 2026-05-26

Added NLP helper guidance. Clarified that `compromise` is likely a better first fit than `retext`/NLCST for short controlled test-step mapping. Rebuilt Markdown as GitHub-flavored Markdown so fenced code blocks, links, and lists render correctly in common Markdown previewers. Wide register tables were replaced by heading-based entries for better DOCX and Markdown readability.

### Version 0.4 - 2026-05-26

Added composable and nested intent resolution. Introduced intent tuples, resolver precedence, an action matrix, and handler composition so phrases such as `approve invoice`, `approve payment`, `approve user`, and `approve notification` can be resolved as verb/entity/context combinations rather than as isolated phrase macros.


### Version 0.5 - 2026-05-26

Added macro placement guidance. Introduced pipeline macros as a layer after intent resolution and before execution. Added macro expansion diagnostics, macro catalog examples, macro precedence, macro contracts, and an updated core architecture showing macro expansion into an execution DAG.


### Version 0.6 - 2026-05-27

Added directory-scoped metadata inheritance. Introduced scope files, schema-aware merge behavior, source metadata versus executable runner tags, diagnostics for inherited attributes, and a cleaner authoring style where a local `@case.*` marker can derive a full scenario ID from parent scopes.


### Version 0.7 - 2026-05-27

Reframed the core implementation as a Vite plugin / build-time compiler. Added the Vite plugin compiler host, source-sugar AST model, generated canonical Gherkin target, deep traversal and scope graph behavior, generated artifact model, and an accepted decision that Cucumber-JS/Gherkin should consume generated artifacts rather than owning the project-specific syntax sugar at runtime.



### Version 0.8 - 2026-05-27

Replaced machine-oriented directory scope examples with human-language context fragments. Clarified that authors can drop a readable fragment into a folder and have it affect all nested cases unless overridden by a narrower fragment or local case. Updated the Vite plugin model, traversal behavior, diagnostics, architecture summary, concern register, decision register, and glossary to distinguish author-facing context fragments from implementation-side catalogs, macros, and routines.


### Version 0.9 - 2026-05-27

Accepted explicit override language as the preferred model for inherited context. Reworked the testing philosophy around UI detail: concrete micro-stories are valid when they describe user-visible behavior, but not when they encode DOM structure, CSS classes, component internals, network implementation, or timing hacks. Added the intent-spine plus concrete-UI-leaves model.

## Appendix D. Reference links

- [Gherkin reference](https://cucumber.io/docs/gherkin/reference/)
- [Cucumber step definitions](https://cucumber.io/docs/cucumber/step-definitions/)
- [Cucumber Expressions](https://github.com/cucumber/cucumber-expressions)
- [Cucumber tags](https://cucumber.io/docs/cucumber/api/#tags)
- [Cucumber anti-patterns](https://cucumber.io/docs/guides/anti-patterns/)
- [Better Gherkin guidance](https://cucumber.io/docs/bdd/better-gherkin/)
- [Cucumber-JS World docs](https://github.com/cucumber/cucumber-js/blob/main/docs/support_files/world.md)
- [Cucumber-JS parallel execution docs](https://github.com/cucumber/cucumber-js/blob/main/docs/parallel.md)
- [Cucumber-JS formatter docs](https://github.com/cucumber/cucumber-js/blob/main/docs/formatters.md)
- [Playwright locators](https://playwright.dev/docs/locators)
- [Playwright authentication](https://playwright.dev/docs/auth)
- [Playwright fixtures](https://playwright.dev/docs/test-fixtures)
- [Playwright parallelism](https://playwright.dev/docs/test-parallel)
- [Playwright Trace Viewer](https://playwright.dev/docs/trace-viewer)
- [playwright-bdd](https://github.com/vitalets/playwright-bdd)
- [compromise README](https://github.com/spencermountain/compromise)
- [compromise match syntax](https://compromise.cool/two/match/)
- [retext README](https://github.com/retextjs/retext)
- [unified package docs](https://unifiedjs.com/explore/package/unified/)
- [NLCST specification](https://github.com/syntax-tree/nlcst)
- [NLCST TypeScript guide through unified](https://unifiedjs.com/learn/guide/syntax-trees-typescript/#nlcst-natural-language)
- [GitHub basic Markdown syntax](https://docs.github.com/github/writing-on-github/getting-started-with-writing-and-formatting-syntax)
- [Babel plugin macros](https://github.com/kentcdodds/babel-plugin-macros)
- [Babel macros introduction](https://babeljs.io/blog/2017/09/11/zero-config-with-babel-macros)
- [ts-node third-party compilers and custom transformers](https://typestrong.org/ts-node/docs/compilers/)
- [Vite plugin API](https://vite.dev/guide/api-plugin)
- [Vite virtual modules convention](https://vite.dev/guide/api-plugin#virtual-modules-convention)

## Appendix E. Glossary

### Action matrix

A catalog table that declares which verb/entity combinations are supported, forbidden, or ambiguous, and which operation each supported combination maps to.

### Canonical step

The approved normalized step text that the runtime understands.

### Controlled language

A small, governed subset of natural language that authors are allowed to use.

### Composite handler

An implementation plan built from multiple routines, such as generic guards, entity loading, page navigation, entity-specific action, and postcondition assertions.

### Cucumber Expression

A Cucumber step-matching expression that can include typed parameters such as `{string}`, `{int}`, or custom parameter types.

### Custom parameter type

A project-defined Cucumber parameter type such as `{persona}`, `{entity}`, or `{state}`.

### Domain action

A business-level action such as `invoice.save`, not a raw UI click.

### DSL taxonomy

The bounded vocabulary of personas, entities, states, pages, controls, fixtures, and actions that authors can use.

### Fixture

A reproducible state setup required by a scenario.

### Gherkin structural keyword

A Gherkin-reserved word such as `Feature`, `Scenario`, `Given`, `When`, or `Then`.

### Health check

A continuously running signal about product health, not a CI gate.

### Intent AST

The structured representation of a scenario after canonicalization and validation.

### Intent tuple

A typed intermediate representation of a step, usually containing phase, verb, entity, qualifiers, persona, fixture state, and source text.

### NLCST

Natural Language Concrete Syntax Tree, a syntax-tree format for natural language.

### NLP helper

A lightweight lexical or grammar-analysis helper used before deterministic validation.

### Persona

A named user role/profile such as admin, manager, or viewer.

### Resolver precedence

The ordered rules that decide whether an exact composite handler, entity-specific handler, generic verb handler, or unsupported-combination error should apply.


### Build-time code macro

A source-code transformation such as a Babel macro or TypeScript custom transformer. Useful for generated code in some architectures, but not recommended as the first place to encode business behavior.

### Execution node

A typed unit in the generated execution plan, such as a guard, fixture setup, navigation step, UI action, API action, assertion, or cleanup step.

### Leaf routine

The concrete implementation that executes one execution node. A macro should expand into leaf routines, not hide all behavior inside one opaque function.

### Macro

A named, typed, versioned expansion unit that turns a resolved intent or capability into lower-level execution nodes.

### Macro catalog

The governed registry of available macros, their contracts, ownership, safety rules, composition rules, and emitted plan nodes.

### Macro expansion

The compiler phase that converts a resolved capability such as `invoice.approve` into an explicit execution plan or DAG.


### Directory-scoped context

A project-owned inheritance layer where folders declare human-language defaults such as authentication mode, persona, environment, domain, area, fixtures, capabilities, safety rules, and ID hints. The spec compiler resolves this context before generating or executing tests.

### Effective scenario context

The final typed context object produced after repository defaults, directory fragments, feature or case context, scenario statements, and examples-row statements have been merged.

### Context fragment

A human-language source fragment placed in a directory to declare inherited assumptions for all nested case files. Example: `All cases under this folder start as a logged-in user.` The compiler turns context fragments into typed scope statements.

### Scope statement

A typed compiler representation produced from a context fragment sentence. For example, `Use a DPS write persona` can compile into `{ "kind": "persona", "value": "dps-write" }`.

### Source context

Human-authored context optimized for readability. It may be short and partial because the compiler can complete it through inherited fragments and local case statements.

### Runner tag

A tag or annotation generated for Cucumber, Playwright, reporting, filtering, ownership, or observability. Runner tags can be more verbose than source tags because humans do not need to maintain them directly.

### Schema-aware merge

An inheritance policy where different metadata fields merge differently: some override as singletons, some accumulate as sets, some are derived, and some require governance before removal.

### Spec compiler

The layer that parses Gherkin, normalizes steps, validates catalogs, and produces execution plans.

### Step catalog

The approved set of canonical phrases and mappings to intents.

### UI catalog

The governed map of pages, controls, accessible names, selectors, and postconditions.

### Vite plugin compiler

A build-time compiler implemented as a Vite plugin. It discovers source files, resolves human-language context fragments, parses source syntax into ASTs, expands macros, emits generated artifacts, and validates scenarios before Cucumber-JS or Playwright runs.

### Source sugar

The human-friendly authoring syntax that may be easier to write than full canonical Gherkin. Source sugar can be Markdown-like, Gherkin-like, controlled prose, or generated from structured authoring forms, as long as the compiler can reduce it to canonical scenarios and execution plans. YAML or TypeScript may still be used for implementation internals, but they should not be required for business-facing inherited context.

### Generated canonical Gherkin

The `.feature` output emitted by the compiler so Cucumber-JS can run or report scenarios using standard Gherkin semantics.

### Artifact emitter

The compiler stage that writes generated `.feature` files, support modules, execution-plan JSON, manifests, diagnostics, and type declarations.

### Scope graph

The resolved tree of inherited context fragments and local case overrides that explains the effective domain, area, persona, environment, fixtures, capabilities, risk labels, and IDs for each generated scenario.

### Virtual module

A Vite/Rollup plugin pattern for exposing generated build-time information through importable module IDs such as `virtual:dsl-tests/manifest`. This is useful for local previews and tooling, but physical generated artifacts may still be preferable for Cucumber CLI compatibility.



### Behavioral UI step

A step that describes a visible user interaction or visible user feedback, such as filling a labeled field, pressing a named button, seeing validation text, or verifying a table row.

### Concrete UI leaf

A low-level but user-facing operation inside a larger case goal, such as `fill field`, `select option`, `press button`, `see notification`, or `assert row visible`.

### Intent spine

The small narrative structure that preserves why a case exists: context, user goal, meaningful action, and observable outcome. Concrete UI leaves should hang from this spine rather than replace it.

### Implementation-coupled step

A step that depends on DOM order, CSS class names, component-library internals, raw selectors, network routes, arbitrary waits, or other details that users do not perceive directly.

### Explicit override

A local context statement that intentionally replaces an inherited value using approved language such as `For this case only, override...` or `instead of...`. Explicit overrides are required for safety-sensitive inherited values.
