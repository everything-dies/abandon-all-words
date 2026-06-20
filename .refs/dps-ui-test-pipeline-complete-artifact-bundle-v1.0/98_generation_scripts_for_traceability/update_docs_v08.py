from pathlib import Path
import re

base = Path('/mnt/data')
primary_in = base/'ui-test-pipeline-living-strategy-v0.7.md'
primary_out = base/'ui-test-pipeline-living-strategy-v0.8.md'
dps_in = base/'dps-natural-language-scenario-samples-v0.3.md'
dps_out = base/'dps-natural-language-scenario-samples-v0.4.md'

md = primary_in.read_text()
md = md.replace('**Version:** 0.7', '**Version:** 0.8', 1)
md = md.replace('- **Current version:** 0.7.', '- **Current version:** 0.8.', 1)
md = md.replace(
    '- **Version 0.7 focus:** Reframed the core implementation as a Vite plugin / build-time compiler that traverses the source tree, resolves inherited metadata, visits source ASTs, expands macros, and emits canonical Gherkin/Cucumber/Playwright artifacts.',
    '- **Version 0.7 focus:** Reframed the core implementation as a Vite plugin / build-time compiler that traverses the source tree, resolves inherited metadata, visits source ASTs, expands macros, and emits canonical Gherkin/Cucumber/Playwright artifacts.\n- **Version 0.8 focus:** Replaced YAML/TypeScript-style scope configuration with human-language context fragments. Folder inheritance is now modeled as natural-language scope specs that compile into typed context statements before generated Gherkin/Cucumber/Playwright artifacts are emitted.',
    1,
)
md = md.replace('- [1.5 Vite plugin as compiler host](#15-vite-plugin-as-compiler-host)', '- [1.5 Vite plugin as compiler host](#15-vite-plugin-as-compiler-host)\n- [1.6 Human-language context fragments as inheritable configuration](#16-human-language-context-fragments-as-inheritable-configuration)', 1)
md = md.replace('- [7.7 Deep traversal and inheritance in the build graph](#77-deep-traversal-and-inheritance-in-the-build-graph)', '- [7.7 Deep traversal and inheritance in the build graph](#77-deep-traversal-and-inheritance-in-the-build-graph)\n- [7.8 Folder structure as product language](#78-folder-structure-as-product-language)', 1)
md = md.replace('- [11.4 Path C: Vite plugin compiler plus generated Cucumber/Playwright artifacts](#114-path-c-vite-plugin-compiler-plus-generated-cucumberplaywright-artifacts)', '- [11.4 Path C: Vite plugin compiler plus generated Cucumber/Playwright artifacts](#114-path-c-vite-plugin-compiler-plus-generated-cucumberplaywright-artifacts)\n- [11.5 Path C refinement: source fragments are authoring input, not config files](#115-path-c-refinement-source-fragments-are-authoring-input-not-config-files)', 1)

# Refine 1.5 language
md = md.replace(
    'In this model, the human-authored source can be more friendly than raw canonical Gherkin. The source tree may contain `.feature` files, Markdown-like case files, TypeScript-based macro files, YAML scope files, or another controlled syntax. The Vite plugin becomes the build-time compiler that scans the tree, resolves inherited metadata, visits source ASTs, expands macros, and emits the boilerplate needed by Cucumber-JS, Gherkin, and Playwright.',
    'In this model, the human-authored source can be more friendly than raw canonical Gherkin. The author-owned source tree should contain human-language case files and human-language context fragments. TypeScript still exists for plugin implementation, macro definitions, handler code, and Playwright routines, but the inheritable configuration layer should not require YAML or TypeScript. The Vite plugin becomes the build-time compiler that scans the tree, resolves inherited natural-language context, visits source ASTs, expands macros, and emits the boilerplate needed by Cucumber-JS, Gherkin, and Playwright.',
    1,
)
md = md.replace('  -> directory metadata scope graph', '  -> directory context-fragment scope graph', 1)
md = md.replace('The generated `.feature` files are for Cucumber compatibility and reporting. The generated plan files are for explainability, debugging, scheduling, and health dashboards. The support code and routine imports connect the canonical scenario to deterministic Playwright behavior.',
'''The generated `.feature` files are for Cucumber compatibility and reporting. The generated plan files are for explainability, debugging, scheduling, and health dashboards. The support code and routine imports connect the canonical scenario to deterministic Playwright behavior.''', 1)

section_16 = r'''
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
'''
md = md.replace('## 2. Design thesis', section_16 + '\n## 2. Design thesis', 1)

# Replace 4.8 subsection bits
md = md.replace('| Metadata scope graph | Vite plugin | Represents inherited directory attributes and local overrides. |', '| Context-fragment scope graph | Vite plugin | Represents inherited human-language folder context and local overrides. |')
md = md.replace('The project can have multiple ASTs, but each should have a clear owner.', 'The project can have multiple ASTs or trees, but each should have a clear owner.')

# Replace 7.5-7.7 block
start = md.index('### 7.5 Directory-scoped metadata inheritance')
end = md.index('## 8. Scale model for real-time health checks')
new_75 = r'''### 7.5 Directory-scoped human-language context inheritance

Directory-scoped inheritance is still a good fit for this system, but the source of that inheritance should be human-language fragments rather than YAML or TypeScript configuration files.

Gherkin/Cucumber tags already have an inheritance model inside a feature file: tags placed on a `Feature` or `Rule` are inherited by child scenarios, and tags on a `Scenario Outline` are inherited by its `Examples`. That is useful, but it does not solve cross-file or folder-level inheritance. Folder-level inheritance should therefore remain a project-owned compiler feature that runs before Cucumber or Playwright execution.

Recommended source structure:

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

'''
md = md[:start] + new_75 + md[end:]

# Section 11.4 replacement and add 11.5
md = md.replace('You want to accumulate metadata from the file system before Cucumber sees the scenario.', 'You want to accumulate human-language context from the file system before Cucumber sees the scenario.')
section_115 = r'''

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
'''
md = md.replace('\n## 12. Observability and failure analysis', section_115 + '\n## 12. Observability and failure analysis', 1)

# Update 13 architecture block pieces
md = md.replace('  - friendly case syntax, Gherkin-compatible syntax, or constrained Markdown/TS DSL', '  - friendly case syntax, Gherkin-compatible syntax, or constrained Markdown-like DSL')
md = md.replace('  - preview of inherited metadata', '  - preview of inherited human-language context')
md = md.replace('  - _scope.yml / _scope.ts metadata files', '  - human-language context fragments such as _context.spec or _context.md')
md = md.replace('  - build metadata scope graph', '  - build context-fragment scope graph')
md = md.replace('  - validate tags, fixtures, selectors, dependencies, macro contracts, and safety rules', '  - validate context, tags, fixtures, selectors, dependencies, macro contracts, and safety rules')

# Append concern C-009 before Appendix B
c009 = r'''

### C-009: Inheritable configuration should be human-language fragments, not YAML or TypeScript

- **Status:** Integrated.
- **Area:** Authoring API / compiler architecture / folder inheritance.
- **Concern:** The inheritable config should not be represented as YAML or TypeScript files. It should be expressed as human-language specs or fragments dropped into folders. A fragment affects all nested files unless a child folder or local case explicitly states a different context. This should reduce redundancy, make the folder structure meaningful, and allow structures such as `src/logged/a/b/c` and `src/public/d/e/f` to express inherited execution context.
- **Integrated response:** Added Section 1.6, replaced Section 7.5 through Section 7.8, added Section 11.5, and updated the core architecture. Conclusion: folder inheritance should be implemented as human-language context fragments compiled by the Vite plugin into typed context statements. YAML/TypeScript remains appropriate for implementation internals, catalogs, macros, and routines, but not as the business-facing inheritable context layer.
'''
md = md.replace('\n\n## Appendix B. Open decision register', c009 + '\n\n## Appendix B. Open decision register', 1)

# Update D-011 and add D-013
md = md.replace(
'''### D-011: Directory metadata inheritance model

- **Status:** Proposed.
- **Options:** Keep all metadata as scenario tags; rely only on Cucumber feature-level tag inheritance; add directory-scoped metadata files; invent a custom Gherkin extension.
- **Current leaning:** Add directory-scoped metadata files resolved by the spec compiler. Treat Gherkin tags as local case markers and runner filters, not as the full typed metadata store.''',
'''### D-011: Directory context inheritance model

- **Status:** Revised by v0.8.
- **Options:** Keep all metadata as scenario tags; rely only on Cucumber feature-level tag inheritance; add directory-scoped machine config files; add directory-scoped human-language context fragments; invent a custom Gherkin extension.
- **Current leaning:** Use directory-scoped human-language context fragments resolved by the Vite plugin. Treat Gherkin tags as generated runner filters or optional local case markers, not as the full typed context store.'''
)
md = md.replace(
'''### D-012: Compiler host and artifact strategy

- **Status:** Accepted as the current architectural direction.
- **Options:** Runtime-only Cucumber glue; Playwright-BDD-style generation; standalone custom CLI; Vite plugin compiler; hybrid Vite plugin plus CLI wrapper.
- **Current leaning:** Use a Vite plugin as the compiler host. The plugin should generate canonical Gherkin, Cucumber support modules, execution plans, manifests, diagnostics, and TypeScript types. A thin CLI wrapper can invoke the same compiler in CI, but the source-of-truth implementation should remain the plugin/compiler package.''',
'''### D-012: Compiler host and artifact strategy

- **Status:** Accepted as the current architectural direction.
- **Options:** Runtime-only Cucumber glue; Playwright-BDD-style generation; standalone custom CLI; Vite plugin compiler; hybrid Vite plugin plus CLI wrapper.
- **Current leaning:** Use a Vite plugin as the compiler host. The plugin should generate canonical Gherkin, Cucumber support modules, execution plans, manifests, diagnostics, and TypeScript types. A thin CLI wrapper can invoke the same compiler in CI, but the source-of-truth implementation should remain the plugin/compiler package.

### D-013: Author-facing context source format

- **Status:** Proposed.
- **Options:** YAML scope files; TypeScript scope modules; JSON manifests; human-language context fragments; pure folder-name inference.
- **Current leaning:** Use human-language context fragments. Do not infer critical behavior from folder names alone; folder names provide grouping and ID hints, while fragments provide explicit inherited meaning.'''
)

# Add changelog v0.8 before reference links
v08change = r'''

### Version 0.8 - 2026-05-27

Replaced machine-oriented directory scope examples with human-language context fragments. Clarified that authors can drop a readable fragment into a folder and have it affect all nested cases unless overridden by a narrower fragment or local case. Updated the Vite plugin model, traversal behavior, diagnostics, architecture summary, concern register, decision register, and glossary to distinguish author-facing context fragments from implementation-side catalogs, macros, and routines.
'''
md = md.replace('\n## Appendix D. Reference links', v08change + '\n## Appendix D. Reference links', 1)

# Glossary additions/replacements
md = md.replace('### Directory-scoped metadata\n\nA project-owned metadata layer where folders declare defaults such as domain, area, environment, persona, tier, fixtures, capabilities, and ID prefixes. The spec compiler resolves these defaults before executing or generating tests.',
'''### Directory-scoped context

A project-owned inheritance layer where folders declare human-language defaults such as authentication mode, persona, environment, domain, area, fixtures, capabilities, safety rules, and ID hints. The spec compiler resolves this context before generating or executing tests.''')
md = md.replace('### Scope file\n\nA YAML or JSON sidecar file placed in a directory to declare inherited metadata for all nested feature files.',
'''### Context fragment

A human-language source fragment placed in a directory to declare inherited assumptions for all nested case files. Example: `All cases under this folder start as a logged-in user.` The compiler turns context fragments into typed scope statements.

### Scope statement

A typed compiler representation produced from a context fragment sentence. For example, `Use a DPS write persona` can compile into `{ "kind": "persona", "value": "dps-write" }`.''')
md = md.replace('### Source metadata\n\nMetadata optimized for human-authored source files. It may be short and partial because the compiler can complete it through inheritance.',
'''### Source context

Human-authored context optimized for readability. It may be short and partial because the compiler can complete it through inherited fragments and local case statements.''')
md = md.replace('The resolved tree of inherited metadata files and local case overrides that explains the effective domain, area, persona, environment, fixtures, capabilities, risk labels, and IDs for each generated scenario.',
'The resolved tree of inherited context fragments and local case overrides that explains the effective domain, area, persona, environment, fixtures, capabilities, risk labels, and IDs for each generated scenario.')
md = md.replace('### Vite plugin compiler\n\nA build-time compiler implemented as a Vite plugin. It discovers source files, resolves directory-scoped metadata, parses source syntax into ASTs, expands macros, emits generated artifacts, and validates scenarios before Cucumber-JS or Playwright runs.',
'''### Vite plugin compiler

A build-time compiler implemented as a Vite plugin. It discovers source files, resolves human-language context fragments, parses source syntax into ASTs, expands macros, emits generated artifacts, and validates scenarios before Cucumber-JS or Playwright runs.''')

primary_out.write_text(md)

# DPS companion update
s = dps_in.read_text()
s = s.replace('**Version:** 0.3', '**Version:** 0.4', 1)
s = s.replace('**Primary strategy document tracked:** `ui-test-pipeline-living-strategy-v0.7`', '**Primary strategy document tracked:** `ui-test-pipeline-living-strategy-v0.8`', 1)
s = s.replace('`ui-test-pipeline-living-strategy-v0.7`', '`ui-test-pipeline-living-strategy-v0.8`')
s = s.replace('version 0.3 adopts the Vite plugin compiler and generated-artifact model introduced in primary strategy v0.7.', 'version 0.3 adopts the Vite plugin compiler and generated-artifact model introduced in primary strategy v0.7; version 0.4 adopts the v0.8 refinement that inheritable context is expressed as human-language fragments rather than YAML or TypeScript scope files.')
s = s.replace('- [3.4 Metadata scopes and inherited attributes](#34-metadata-scopes-and-inherited-attributes)', '- [3.4 Human-language context fragments and inherited attributes](#34-human-language-context-fragments-and-inherited-attributes)')
s = s.replace('- [3.6 Vite plugin source-sugar examples](#36-vite-plugin-source-sugar-examples)', '- [3.6 Vite plugin source-sugar examples](#36-vite-plugin-source-sugar-examples)\n- [3.7 DPS folder structure as readable context](#37-dps-folder-structure-as-readable-context)')
s = s.replace('  -> Vite plugin traversal and inherited scope resolution', '  -> Vite plugin traversal and inherited context-fragment resolution', 1)
s = s.replace('  -> optional source-sugar case file', '  -> context fragments and optional source-sugar case file', 1)
s = s.replace('### 0.2 Relationship to `ui-test-pipeline-living-strategy-v0.8`', '### 0.2 Relationship to `ui-test-pipeline-living-strategy-v0.8`')
s = s.replace('| Directory-scoped metadata inheritance | Version 0.2 adds scope-file examples and reduces noisy per-scenario metadata. |', '| Directory-scoped context inheritance | Version 0.4 replaces scope-file examples with human-language context fragments. |')
s = s.replace('| Vite plugin build-time compiler | Version 0.3 adds examples where DPS source sugar is compiled into canonical Gherkin, generated plan JSON, and runner metadata. |', '| Vite plugin build-time compiler | Version 0.3 adds examples where DPS source sugar is compiled into canonical Gherkin, generated plan JSON, and runner metadata. Version 0.4 clarifies that folder-level context is also source sugar. |')

start = s.index('### 3.4 Metadata scopes and inherited attributes')
end = s.index('\n\n## 4. Detailed scenario samples')
new_dps_34 = r'''### 3.4 Human-language context fragments and inherited attributes

Version 0.4 changes the recommended DPS source style again. Instead of putting inherited values into `_scope.yml` or `_scope.ts`, the authoring tree should use readable context fragments that the Vite plugin compiles into typed context statements.

Recommended DPS example:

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

```text
# src/logged/_context.spec
All cases under this folder start as a logged-in user.
Use the staging environment unless a child folder says otherwise.
Use a DPS write persona.
Do not run these cases against production.
```

```text
# src/logged/dps/_context.spec
All cases in this folder are about DPS.
Use the web dashboard surface.
Every case assumes the user can access the DPS dashboard.
Build generated case IDs with the `dps` prefix.
```

```text
# src/logged/dps/assignments/_context.spec
All cases in this folder are about DPS assignments.
Every assignment case has an active Global Entity selected.
Assignment cases may use existing test components as fixtures.
Extend generated case IDs with `assignment`.
```

```text
# src/logged/dps/assignments/campaigns/_context.spec
All cases in this folder are about campaigns.
Use the Campaigns page as the default starting surface.
Campaign cases may create, edit, validate, or delete campaign assignments.
Extend generated case IDs with `campaign`.
```

```text
# src/logged/dps/assignments/campaigns/time-recurring/_context.spec
All cases in this folder are about time-recurring campaigns.
Use campaign override components when the case mentions delivery fee overrides.
Extend generated case IDs with `time-recurring`.
```

The local case file can then stay focused on behavior:

```text
# src/logged/dps/assignments/campaigns/time-recurring/create.case
Create a daily lunch campaign with override components.

Use the delivery fee override component "Smoke Campaign DF".
Target customer location "Lisbon".
Repeat the campaign daily from 12:00 to 14:00.
The campaign should be saved.
```

Resolved context:

```json
{
  "id": "dps.assignment.campaign.time-recurring.create",
  "domain": "dps",
  "area": "campaigns",
  "entity": "campaign",
  "environment": "staging",
  "authMode": "logged-in",
  "persona": "dps-write",
  "surface": "web-dashboard",
  "tier": "p1",
  "fixtures": [
    "context.active-geid",
    "components.campaign-overrides"
  ],
  "capabilities": [
    "campaign.create",
    "campaign.priority",
    "campaign.timeRecurrence"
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

### 3.5 More idiomatic scenario metadata style

The original style is explicit but noisy:

```gherkin
@id.dps.assignment.campaign.time-recurring.create
@area.campaigns
@persona.dps-write
@env.staging
@tier.p1
@fixture.components.campaign-overrides
Scenario: Pricing operator creates a daily lunch campaign with override components
```

The preferred source style is shorter because the folder fragments carry the common context:

```text
Create a daily lunch campaign with override components.
```

The compiler may emit full runner tags for Cucumber, Playwright, filtering, and reporting:

```text
@dps @campaigns @write @staging @p1 @fixture.components.campaign-overrides @case.create
```

This split keeps authoring clean while preserving operational context. Parent folders provide defaults; child folders can add fixtures and capabilities; a local case can override selected inherited values only through schema-approved natural-language phrases.

Recommended merge behavior for DPS samples:

| Attribute | Behavior | DPS example |
|---|---|---|
| `domain` | Singleton inherited default | `dps` from `src/logged/dps/_context.spec` |
| `area` | Singleton, narrower child override | `campaigns` overrides broad `assignments` |
| `environment` | Singleton, audited override | `staging` inherited for write flows |
| `persona` | Singleton, audited override | `dps-write` inherited for creation flows |
| `authMode` | Singleton, audited override | `logged-in` under `src/logged`, `public` under `src/public` |
| `tier` | Singleton with local override | `p1`, locally changed to `p0` for core health checks |
| `fixtures` | Additive set | `context.active-geid` plus `components.campaign-overrides` |
| `capabilities` | Additive set | `campaign.create`, `campaign.priority`, `campaign.timeRecurrence` |
| `idPrefix` | Derived from fragments and path | `dps.assignment.campaign.time-recurring` |
| `id` | Derived | `idPrefix` plus local case name |

### 3.6 Vite plugin source-sugar examples

Version 0.4 treats both context fragments and case files as source material for a build-time compiler. A DPS author may write a short folder context and a short case file; the Vite plugin generates the Cucumber-facing `.feature` file and the Playwright-facing execution plan.

Example source-sugar case file:

```text
# src/logged/dps/assignments/campaigns/time-recurring/create.case
Create a daily lunch campaign with override components.

Use the delivery fee override component "Smoke Campaign DF".
Schedule the campaign from 2026-06-01 to 2026-06-30.
Repeat it daily from 12:00 to 14:00.
The campaign should be saved.
```

Generated canonical Gherkin:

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

  Scenario: Pricing operator creates a daily lunch campaign with override components
    Given I am signed in to DPS as a pricing operator
    And the active DPS context is selected
    And the delivery fee component "Smoke Campaign DF" exists
    When I create a campaign named "Smoke Lunch Campaign"
    And I schedule it from "2026-06-01" to "2026-06-30"
    And I repeat the campaign daily from "12:00" to "14:00"
    And I set the delivery fee override component to "Smoke Campaign DF"
    Then the campaign "Smoke Lunch Campaign" is saved
```

Generated execution-plan sketch:

```json
{
  "id": "dps.assignment.campaign.time-recurring.create",
  "source": "src/logged/dps/assignments/campaigns/time-recurring/create.case",
  "generatedFeature": ".generated/features/dps/assignments/campaigns/time-recurring/create.feature",
  "contextChain": [
    "src/logged/_context.spec",
    "src/logged/dps/_context.spec",
    "src/logged/dps/assignments/_context.spec",
    "src/logged/dps/assignments/campaigns/_context.spec",
    "src/logged/dps/assignments/campaigns/time-recurring/_context.spec"
  ],
  "macros": [
    "context.useDpsWriteUser",
    "context.selectGlobalEntity",
    "component.ensure.deliveryFee",
    "campaign.create.withTimeRecurrence"
  ]
}
```

The generated artifacts are what Cucumber-JS and Playwright consume. The source files remain the convenient authoring layer.

### 3.7 DPS folder structure as readable context

The DPS source tree can express major product contexts without repeating them in every case:

```text
src/logged/dps/access
src/logged/dps/components/delivery-fee
src/logged/dps/assignments/campaigns
src/logged/dps/assignments/experiments
src/logged/dps/validate/vendor
src/logged/dps/validate/dps-validator
src/public/dps-access-help
```

A few examples:

```text
# src/logged/dps/components/delivery-fee/_context.spec
All cases in this folder are about Delivery Fee components.
Use the Price Schemes area and the Components tab.
Delivery Fee cases may create test-safe components.
```

```text
# src/logged/dps/validate/dps-validator/_context.spec
All cases in this folder are about the DPS Validator.
Use a read-only DPS persona unless a case explicitly creates setup data in staging.
Validator cases should not mutate existing production configuration.
```

```text
# src/public/dps-access-help/_context.spec
All cases in this folder are public help or access-navigation checks.
Do not assume the user is logged in.
Do not create or edit DPS configuration.
```

This lets folder structure carry product meaning while still keeping the meaning explicit and previewable through fragments.
'''
s = s[:start] + new_dps_34 + s[end:]

# Update detailed scenario inherited metadata label
s = s.replace('**Source path for inherited metadata:** `features/dps/assignments/campaigns/time-recurring/create.feature`', '**Source path with inherited context fragments:** `src/logged/dps/assignments/campaigns/time-recurring/create.case`')
s = s.replace('**Inherited metadata summary**', '**Inherited context summary**')

# Append concern and changelog
s = s.replace('| SC-007 | DPS samples should show generated Gherkin from source sugar. | Integrated | Version 0.3 adds source-sugar examples and generated artifact sketches. |', '| SC-007 | DPS samples should show generated Gherkin from source sugar. | Integrated | Version 0.3 adds source-sugar examples and generated artifact sketches. |\n| SC-008 | DPS inherited context should use human-language fragments, not YAML or TypeScript. | Integrated | Version 0.4 replaces `_scope.yml` examples with `_context.spec` examples and updates source-to-generated sketches. |')
s = s.replace('\n## Appendix B. Open questions', r'''

### SC-008: DPS inherited context should use human-language fragments, not YAML or TypeScript

- **Status:** Integrated.
- **Concern:** Folder inheritance should be authored as human-language fragments. A fragment placed in a DPS folder should affect nested cases unless a child folder or local case explicitly overrides it. This should make folders such as `src/logged/...` and `src/public/...` meaningful without requiring repetitive tags or machine-oriented scope files.
- **Integrated response:** Updated Sections 3.4 through 3.7. Replaced `_scope.yml` examples with `_context.spec` fragments, updated generated plan examples, and aligned this companion document with primary strategy v0.8.

## Appendix B. Open questions''', 1)
s = s.replace('| 0.3 | 2026-05-27 | Adopted the primary strategy v0.7 Vite plugin compiler model and added source-sugar-to-generated-Gherkin examples. |', '| 0.3 | 2026-05-27 | Adopted the primary strategy v0.7 Vite plugin compiler model and added source-sugar-to-generated-Gherkin examples. |\n| 0.4 | 2026-05-27 | Adopted the primary strategy v0.8 context-fragment refinement. Replaced YAML-style scope examples with human-language folder fragments and updated generated plan sketches. |')
s = s.replace('Adopted the primary strategy v0.7 implementation direction. Added Vite plugin source-sugar examples, generated canonical Gherkin examples, and execution-plan sketches to show how DPS-authored cases can compile into Cucumber/Playwright artifacts.', 'Adopted the primary strategy v0.7 implementation direction. Added Vite plugin source-sugar examples, generated canonical Gherkin examples, and execution-plan sketches to show how DPS-authored cases can compile into Cucumber/Playwright artifacts. Version 0.4 then adopted the primary strategy v0.8 refinement that inherited folder context is authored as readable fragments rather than YAML or TypeScript scope files.')

dps_out.write_text(s)
print(primary_out, dps_out)
