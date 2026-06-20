from pathlib import Path

primary = Path('/mnt/data/ui-test-pipeline-living-strategy-v0.6.md')
md = primary.read_text()
md = md.replace('**Version:** 0.6  ', '**Version:** 0.7  ')
md = md.replace('**Current version:** 0.6.', '**Current version:** 0.7.')
md = md.replace('- **Version 0.6 focus:** Added directory-scoped metadata inheritance and a source-metadata versus executable-tags split so scenario files can stay readable while the compiler receives complete typed attributes.', '- **Version 0.6 focus:** Added directory-scoped metadata inheritance and a source-metadata versus executable-tags split so scenario files can stay readable while the compiler receives complete typed attributes.\n- **Version 0.7 focus:** Reframed the core implementation as a Vite plugin / pre-Gherkin source compiler that uses AST analysis, build-time macro expansion, repository traversal, and generated Cucumber/Playwright artifacts.')
md = md.replace('- [1.4 Macro expansion boundary](#14-macro-expansion-boundary)', '- [1.4 Macro expansion boundary](#14-macro-expansion-boundary)\n- [1.5 Build-time compiler boundary](#15-build-time-compiler-boundary)')
md = md.replace('- [4.7 Macro expansion after intent resolution](#47-macro-expansion-after-intent-resolution)', '- [4.7 Macro expansion after intent resolution](#47-macro-expansion-after-intent-resolution)\n- [4.8 AST-backed source sugar and generated Gherkin](#48-ast-backed-source-sugar-and-generated-gherkin)')
md = md.replace('- [7.6 Source metadata versus executable tags](#76-source-metadata-versus-executable-tags)', '- [7.6 Source metadata versus executable tags](#76-source-metadata-versus-executable-tags)\n- [7.7 Repository traversal as a compiler feature](#77-repository-traversal-as-a-compiler-feature)')
md = md.replace('- [11. Runner architecture options](#11-runner-architecture-options)', '- [11. Runner architecture options](#11-runner-architecture-options)\n- [11.4 Path C: Vite plugin pre-Gherkin compiler](#114-path-c-vite-plugin-pre-gherkin-compiler)')
md = md.replace('- [13. Proposed core architecture](#13-proposed-core-architecture)', '- [13. Proposed core architecture](#13-proposed-core-architecture)\n- [13.1 Vite plugin build-time architecture](#131-vite-plugin-build-time-architecture)')
md = md.replace('- [14. North-star example](#14-north-star-example)', '- [14. North-star example](#14-north-star-example)\n- [14.1 Author-facing source sugar compiled to Gherkin](#141-author-facing-source-sugar-compiled-to-gherkin)')

old_pipeline = '''```text
Gherkin text
  -> parsed feature/scenario/step structure
  -> optional lightweight NLP normalization
  -> typed intent tuple
  -> composable action/entity resolution
  -> macro expansion
  -> validated execution plan
  -> deterministic Playwright actions
  -> health signal + traces + ownership metadata
```'''
new_pipeline = '''```text
Human-friendly source files
  -> Vite plugin repository traversal
  -> directory metadata accumulation
  -> AST-backed source-sugar parsing
  -> optional lightweight NLP normalization
  -> typed intent tuple
  -> composable action/entity resolution
  -> build-time macro expansion
  -> generated Gherkin + scenario manifest + support code
  -> Cucumber-JS/Gherkin execution on its own terms
  -> deterministic Playwright actions
  -> health signal + traces + ownership metadata
```

Gherkin can still be authored directly, but the more powerful version treats Gherkin as the generated interchange layer that Cucumber consumes.'''
md = md.replace(old_pipeline, new_pipeline, 1)

# Insert 1.5 after 1.4 section before Selector note
marker = '''So macros should be treated as catalog-backed plan templates, not as magic natural-language shortcuts.

Selector note:'''
insert_15 = '''So macros should be treated as catalog-backed plan templates, not as magic natural-language shortcuts.

### 1.5 Build-time compiler boundary

The clarified core architecture is a Vite plugin that acts as a pre-Gherkin compiler. The plugin is responsible for discovering source files, visiting nested folders, accumulating inherited metadata, parsing the human-friendly API into an AST, expanding macros, and generating the Cucumber/Gherkin and Playwright-facing boilerplate.

The critical shift is this:

```text
Author-facing source syntax is allowed to be nicer than Gherkin.
Generated output must still speak normal Gherkin/Cucumber.
```

This gives the project more expressive freedom without forking Gherkin or forcing Cucumber to understand custom syntax. Cucumber receives generated `.feature` files, tags, scenario names, canonical steps, manifests, and support code that already conform to its expectations.

The Vite plugin should therefore own:

```text
File traversal
Directory-scope metadata inheritance
Source AST extraction
Macro expansion
Generated `.feature` files
Generated scenario manifests
Generated support imports or step bindings
Incremental rebuild diagnostics
```

Cucumber-JS and Playwright should own:

```text
Gherkin parsing and scenario execution
Step definition invocation
Browser lifecycle
Assertions
Trace and screenshot capture
Reporting hooks
```

Selector note:'''
md = md.replace(marker, insert_15, 1)

# Update design thesis short sentence
md = md.replace('> Build a spec compiler and health orchestration platform, not a free-form natural-language-to-Playwright macro system.', '> Build a Vite-powered pre-Gherkin spec compiler and health orchestration platform, not a free-form natural-language-to-Playwright macro system.')
md = md.replace('- Intent-to-plan macros over direct English-to-Playwright macros.', '- Build-time source macros over runtime guessing.\n- Intent-to-plan macros over direct English-to-Playwright macros.')

# Insert section 3.1 before section 4
marker = '## 4. Controlled language and lexical analysis'
insert_31 = '''### 3.1 Gherkin can be a generated target

After the Vite-plugin clarification, Gherkin should be understood in two ways:

```text
Direct mode:
  A user writes `.feature` files directly.
  The compiler parses and validates them.

Generated mode:
  A user writes a friendlier project DSL.
  The Vite plugin compiles that source into `.feature` files.
  Cucumber sees only generated Gherkin.
```

Generated mode is likely the better long-term model for the most human-friendly API. It lets the project design a nicer source syntax while still preserving interoperability with Cucumber-JS, Gherkin tags, formatters, reports, and step definitions.

In this model, Cucumber is not asked to understand repository metadata inheritance, macros, nested source scopes, or AST-level syntax sugar. The compiler resolves those concerns before Cucumber runs.

''' + marker
md = md.replace(marker, insert_31, 1)

# Insert section 4.8 before section 5
marker = '## 5. Business-level steps versus UI-mechanics steps'
insert_48 = '''### 4.8 AST-backed source sugar and generated Gherkin

The source API can be designed as syntax sugar because the Vite plugin can parse it before Cucumber sees anything. This source layer can be TypeScript, Markdown-like text, YAML, or a mixed approach, but TypeScript macro calls are especially attractive because they can be parsed as an AST and type-checked.

Example source-sugar intent:

```ts
scenario('Admin approves a pending invoice', ({ given, when, then }) => {
  given('a pending invoice exists')
  when('approve invoice')
  then('invoice is approved')
})
```

The compiler should not execute this source directly. It should lower it into a typed intermediate form:

```json
{
  "title": "Admin approves a pending invoice",
  "steps": [
    { "phase": "Given", "verb": "ensure", "entity": "invoice", "state": "pending" },
    { "phase": "When", "verb": "approve", "entity": "invoice" },
    { "phase": "Then", "verb": "assert", "entity": "invoice", "state": "approved" }
  ]
}
```

Then it can emit canonical Gherkin:

```gherkin
Scenario: Admin approves a pending invoice
  Given a pending invoice exists
  When I approve the invoice
  Then the invoice is approved
```

This keeps the authoring API friendly, while the generated artifact remains ordinary Gherkin.

''' + marker
md = md.replace(marker, insert_48, 1)

# Insert 7.7 before section 8
marker = '## 8. Scale model for real-time health checks'
insert_77 = '''### 7.7 Repository traversal as a compiler feature

A Vite plugin can treat the repository as a source graph rather than as a flat set of `.feature` files. This is where folder inheritance becomes much more powerful.

Recommended traversal behavior:

```text
1. Start at the configured specs root.
2. Walk every nested directory.
3. At each directory, load optional scope files.
4. Merge scope metadata into the inherited context.
5. Parse all case/spec files in that directory.
6. Produce effective metadata for every scenario.
7. Emit generated Gherkin, manifests, and diagnostics.
```

A directory can declare broad context once:

```ts
// dps/assignments/campaigns/scope.testmeta.ts
export default meta.scope({
  product: 'dps',
  area: 'campaigns',
  persona: 'dps-write',
  env: 'staging',
  tier: 'p1',
  idPrefix: 'dps.assignment.campaign',
  fixtures: ['context.active-geid']
})
```

A scenario file deeper in the tree can stay small:

```ts
caseMeta({
  case: 'time-recurring.create',
  fixtures: ['components.campaign-overrides']
})
```

The compiler derives the full metadata:

```yaml
id: dps.assignment.campaign.time-recurring.create
product: dps
area: campaigns
persona: dps-write
env: staging
tier: p1
fixtures:
  - context.active-geid
  - components.campaign-overrides
```

This inheritance model should be visible through diagnostics. Authors should be able to inspect the effective scenario metadata before running the generated tests.

''' + marker
md = md.replace(marker, insert_77, 1)

# Replace Current leaning section to include Path C before current leaning
marker = '### 11.3 Current leaning'
insert_114 = '''### 11.3 Path C: Vite plugin pre-Gherkin compiler

The Vite plugin owns source discovery, source parsing, AST analysis, macro expansion, metadata inheritance, and generated artifacts. Cucumber-JS and Playwright then run the generated artifacts.

Good when:

```text
You want the author-facing API to be friendlier than raw Gherkin.
You want macros and AST analysis to run at build time.
You want nested folder metadata inheritance to be resolved before Cucumber sees the files.
You want generated boilerplate rather than hand-maintained repetitive tags and steps.
You want Cucumber-JS/Gherkin interoperability without asking Gherkin to understand your custom syntax.
```

This path can still produce plain `.feature` files, Cucumber support code, scenario manifests, and Playwright routine imports.

### 11.4 Current leaning'''
md = md.replace(marker, insert_114, 1)
md = md.replace('For the proposed scale and continuous-health ambition, the better default is probably:\n\n```text\nGherkin as authoring/spec source\nCompiler creates deterministic test plan\nPlaywright Test as execution engine\nCucumber-compatible semantics where useful\n```\n\nThis keeps the best parts of Gherkin while leaning on Playwright\'s execution strengths.', 'For the proposed scale and continuous-health ambition, the better default is now Path C:\n\n```text\nHuman-friendly source API\nVite plugin source compiler\nGenerated Gherkin and scenario manifest\nCucumber-JS for Gherkin semantics and reporting\nPlaywright routines for browser execution\n```\n\nThis keeps the best parts of Gherkin while allowing the project to design a much friendlier source language and avoid hand-maintained boilerplate.')

# Update Proposed core architecture code block maybe replace entire section before ## 14
start = md.index('## 13. Proposed core architecture')
end = md.index('## 14. North-star example')
new_sec13 = '''## 13. Proposed core architecture

```text
Authoring surface
  - human-friendly case/spec files
  - optional direct `.feature` files
  - autocomplete from DSL taxonomy
  - effective metadata preview
  - ambiguity warnings

Spec repository
  - source case/spec files
  - optional `.feature` files
  - directory metadata scope files
  - suite manifests
  - domain catalog
  - selector catalog
  - fixture catalog
  - macro catalog
  - routine library
  - ownership metadata

Vite plugin source compiler
  - traverse repository
  - accumulate metadata from parent directories
  - parse source files into ASTs
  - normalize phrases and run optional NLP helper
  - produce typed intent tuples
  - resolve intent tuples against the capability matrix
  - expand macros into an execution DAG
  - validate tags, fixtures, selectors, dependencies, and macro contracts
  - emit generated Gherkin, manifests, and support code
  - reject ambiguous specs before runtime

Generated artifacts
  - `.generated/features/**/*.feature`
  - `.generated/scenarios.manifest.json`
  - `.generated/support/**/*.ts`
  - `.generated/diagnostics.json`
  - optional generated Playwright tests for direct-run mode

Cucumber-JS / Gherkin layer
  - parse generated feature files
  - apply normal Gherkin semantics
  - expose tags and scenario metadata
  - invoke generated or generic step definitions

Execution planner
  - select scenarios by tier/risk/area
  - resolve fixtures
  - topologically sort rare DAG journeys
  - shard isolated tests
  - quarantine known flaky tests

Runner
  - Playwright execution
  - leaf routine executor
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

### 13.1 Vite plugin build-time architecture

A practical implementation can split plugin work into build phases.

```text
configResolved
  Read project root, generated output directory, source globs, and environment mode.

buildStart
  Traverse the source tree.
  Build the directory metadata graph.
  Load catalogs and macro definitions.
  Create the scenario compilation graph.

transform / custom parser
  Parse source-sugar files into ASTs.
  Extract cases, steps, macro calls, local metadata, and imports.
  Normalize natural-language fragments into candidate intents.

compile phase
  Merge inherited metadata.
  Resolve intent tuples against the capability matrix.
  Expand macros into execution DAGs.
  Validate safety, fixtures, selectors, owners, and generated tags.

emit phase
  Write generated `.feature` files.
  Write scenario manifests.
  Write step binding code or virtual support modules.
  Write diagnostics for editor feedback and CI.

watch/dev mode
  Watch changed source files and scope files.
  Recompile only affected scenarios where possible.
  Surface author-friendly diagnostics quickly.
```

The plugin should prefer deterministic generated files for Cucumber execution. Virtual modules are useful for manifests, runtime registries, and dev-time integration, but generated `.feature` artifacts make debugging and reporting easier because authors and engineers can inspect exactly what Cucumber received.

A useful artifact boundary is:

```text
Source API file:
  dps/assignments/campaigns/time-recurring/create.case.ts

Generated Gherkin:
  .generated/features/dps/assignments/campaigns/time-recurring/create.feature

Generated manifest:
  .generated/manifests/dps.assignment.campaign.time-recurring.create.json

Generated support registry:
  .generated/support/scenarioRegistry.ts
```

The generated manifest is the bridge between readable Gherkin and deterministic Playwright execution. It can contain the expanded plan, selectors, fixtures, macro versions, ownership, source locations, and safety annotations.

'''
md = md[:start] + new_sec13 + md[end:]

# Insert 14.1 before section 15
marker = '## 15. Final recommendation'
insert_141 = '''### 14.1 Author-facing source sugar compiled to Gherkin

An author-friendly source file could look like this:

```ts
// dps/assignments/campaigns/time-recurring/create.case.ts
import { scenario, caseMeta } from '@health-spec/dsl'

caseMeta({
  case: 'time-recurring.create',
  fixture: ['components.campaign-overrides']
})

scenario('Pricing operator creates a daily lunch campaign with override components', ({ given, when, then, and }) => {
  given('active GEID is selected')
  when('create a daily lunch campaign with component overrides')
  then('campaign is saved')
  and('campaign appears in the campaign list')
})
```

A parent folder can contribute inherited metadata:

```ts
// dps/assignments/campaigns/scope.testmeta.ts
import { scope } from '@health-spec/dsl'

export default scope({
  product: 'dps',
  area: 'campaigns',
  persona: 'dps-write',
  env: 'staging',
  tier: 'p1',
  idPrefix: 'dps.assignment.campaign',
  fixture: ['context.active-geid']
})
```

The Vite plugin can compile those files into Gherkin:

```gherkin
@id.dps.assignment.campaign.time-recurring.create
@product.dps
@area.campaigns
@persona.dps-write
@env.staging
@tier.p1
@fixture.context.active-geid
@fixture.components.campaign-overrides
Feature: DPS campaign assignments

  Scenario: Pricing operator creates a daily lunch campaign with override components
    Given active GEID is selected
    When I create a daily lunch campaign with component overrides
    Then the campaign is saved
    And the campaign appears in the campaign list
```

And a manifest:

```json
{
  "id": "dps.assignment.campaign.time-recurring.create",
  "source": "dps/assignments/campaigns/time-recurring/create.case.ts",
  "generatedFeature": ".generated/features/dps/assignments/campaigns/time-recurring/create.feature",
  "metadata": {
    "product": "dps",
    "area": "campaigns",
    "persona": "dps-write",
    "env": "staging",
    "tier": "p1",
    "fixtures": ["context.active-geid", "components.campaign-overrides"]
  },
  "plan": [
    { "node": "fixture.ensure", "fixture": "context.active-geid" },
    { "node": "macro.expand", "macro": "campaign.create.timeRecurring.withOverrides" },
    { "node": "assert.recordSaved", "entity": "campaign" },
    { "node": "assert.listContains", "entity": "campaign" }
  ]
}
```

This is the cleanest version of the architecture: humans maintain a small, readable source file; the compiler owns noisy metadata, macro expansion, generated Gherkin, and Playwright/Cucumber boilerplate.

''' + marker
md = md.replace(marker, insert_141, 1)

# Add concern before Appendix B
marker = '## Appendix B. Open decision register'
insert_c008 = '''
### C-008: Vite plugin as the core implementation boundary

- **Status:** Integrated.
- **Area:** Compiler architecture / build-time generation.
- **Concern:** The core solution should be built as a Vite plugin using macros and AST analysis to generate tests at build time. The plugin can traverse arbitrarily deep folders, accumulate metadata at each directory level, and generate whatever Gherkin/Cucumber/Playwright boilerplate is necessary.
- **Integrated response:** Added Section 1.5, Section 3.1, Section 4.8, Section 7.7, Section 11.3, Section 13.1, and Section 14.1. Conclusion: model the system as a pre-Gherkin source compiler. The author-facing API can be syntax sugar, but generated artifacts must speak normal Gherkin/Cucumber.

''' + marker
md = md.replace(marker, insert_c008, 1)

# Add D-012 before Appendix C
marker = '## Appendix C. Change log'
insert_d012 = '''
### D-012: Source compiler implementation model

- **Status:** Proposed.
- **Options:** Runtime Cucumber-only parsing; standalone CLI compiler; Vite plugin pre-Gherkin compiler; Playwright-only code generator.
- **Current leaning:** Use a Vite plugin as the primary source compiler. Let it traverse source files, parse ASTs, accumulate metadata, expand macros, and emit generated Gherkin plus manifests and support code.

''' + marker
md = md.replace(marker, insert_d012, 1)

# Add changelog v0.7 before Appendix D
marker = '## Appendix D. Reference links'
insert_v07 = '''
### Version 0.7 - 2026-05-27

Reframed the implementation model around a Vite plugin acting as a pre-Gherkin compiler. Added build-time source traversal, AST-backed syntax sugar, directory metadata accumulation, generated Gherkin artifacts, scenario manifests, support code generation, and a concrete source-sugar-to-Gherkin example.

''' + marker
md = md.replace(marker, insert_v07, 1)

# Add reference links
md = md.replace('- [Babel plugin macros](https://github.com/kentcdodds/babel-plugin-macros)', '- [Vite Plugin API](https://vite.dev/guide/api-plugin)\n- [Vite glob import](https://vite.dev/guide/features#glob-import)\n- [Babel plugin macros](https://github.com/kentcdodds/babel-plugin-macros)')

# Add glossary entries after Spec compiler? append at end
append_glossary = '''

### Generated Gherkin artifact

A `.feature` file produced by the source compiler. It should be ordinary Gherkin that Cucumber can parse without knowing about the custom source DSL.

### Pre-Gherkin source layer

The human-friendly source syntax that exists before generated `.feature` files. This layer can use TypeScript macros, Markdown-like syntax, YAML, or direct Gherkin.

### Scenario manifest

A generated machine-readable file that maps a scenario ID to effective metadata, source locations, macro versions, fixtures, selectors, and execution plan nodes.

### Source DSL AST

The abstract syntax tree produced from the author-facing source file before it is lowered into intent tuples and generated Gherkin.

### Vite plugin spec compiler

The Vite plugin responsible for repository traversal, metadata accumulation, AST parsing, macro expansion, validation, and generated Cucumber/Playwright artifacts.

### Virtual module

A module exposed by a Vite plugin through `resolveId` and `load`, often useful for generated registries, manifests, or runtime integration without requiring a physical source file.
'''
md = md + append_glossary

Path('/mnt/data/ui-test-pipeline-living-strategy-v0.7.md').write_text(md)

# DPS companion update
p = Path('/mnt/data/dps-natural-language-scenario-samples-v0.2.md')
dps = p.read_text()
dps = dps.replace('**Version:** 0.2  ', '**Version:** 0.3  ')
dps = dps.replace('**Primary strategy document tracked:** `ui-test-pipeline-living-strategy-v0.6`', '**Primary strategy document tracked:** `ui-test-pipeline-living-strategy-v0.7`')
dps = dps.replace('`ui-test-pipeline-living-strategy-v0.6`', '`ui-test-pipeline-living-strategy-v0.7`')
dps = dps.replace('version 0.2 adopts the metadata-inheritance refinement introduced in the primary strategy v0.6.', 'version 0.2 adopts the metadata-inheritance refinement introduced in the primary strategy v0.6, and version 0.3 adopts the Vite-plugin source-compiler refinement introduced in the primary strategy v0.7.')
dps = dps.replace('- [3.5 More idiomatic scenario metadata style](#35-more-idiomatic-scenario-metadata-style)', '- [3.5 More idiomatic scenario metadata style](#35-more-idiomatic-scenario-metadata-style)\n- [3.6 Vite-plugin source sugar example](#36-vite-plugin-source-sugar-example)')
dps = dps.replace('Gherkin text\n  -> optional lightweight NLP normalization', 'Human-friendly DPS source file\n  -> Vite plugin traversal and metadata accumulation\n  -> AST-backed macro/source parsing\n  -> generated Gherkin and scenario manifest\n  -> optional lightweight NLP normalization')
dps = dps.replace('| Directory-scoped metadata inheritance | Version 0.2 adds scope-file examples and reduces noisy per-scenario metadata. |', '| Directory-scoped metadata inheritance | Version 0.2 adds scope-file examples and reduces noisy per-scenario metadata. |\n| Vite plugin source compiler | Version 0.3 shows DPS cases as source sugar that compiles into generated Gherkin and manifests. |')
# Insert section 3.6 before detailed samples
marker = '## 4. Detailed scenario samples'
insert_36 = '''### 3.6 Vite-plugin source sugar example

Under the primary strategy v0.7 model, DPS scenarios do not have to be authored directly as verbose `.feature` files. They can be written in a smaller source API and compiled by the Vite plugin.

Parent scope:

```ts
// dps/assignments/campaigns/scope.testmeta.ts
import { scope } from '@health-spec/dsl'

export default scope({
  product: 'dps',
  area: 'campaigns',
  persona: 'dps-write',
  env: 'staging',
  tier: 'p1',
  idPrefix: 'dps.assignment.campaign',
  fixture: ['context.active-geid']
})
```

Scenario source:

```ts
// dps/assignments/campaigns/time-recurring/create.case.ts
import { scenario, caseMeta } from '@health-spec/dsl'

caseMeta({
  case: 'time-recurring.create',
  fixture: ['components.campaign-overrides']
})

scenario('Pricing operator creates a daily lunch campaign with override components', ({ given, when, then, and }) => {
  given('active GEID is selected')
  when('create a daily lunch campaign with component overrides')
  then('campaign is saved')
  and('campaign appears in the campaign list')
})
```

Generated Gherkin:

```gherkin
@id.dps.assignment.campaign.time-recurring.create
@product.dps
@area.campaigns
@persona.dps-write
@env.staging
@tier.p1
@fixture.context.active-geid
@fixture.components.campaign-overrides
Feature: DPS campaign assignments

  Scenario: Pricing operator creates a daily lunch campaign with override components
    Given active GEID is selected
    When I create a daily lunch campaign with component overrides
    Then the campaign is saved
    And the campaign appears in the campaign list
```

Generated manifest sketch:

```json
{
  "id": "dps.assignment.campaign.time-recurring.create",
  "source": "dps/assignments/campaigns/time-recurring/create.case.ts",
  "generatedFeature": ".generated/features/dps/assignments/campaigns/time-recurring/create.feature",
  "macro": "campaign.create.timeRecurring.withOverrides",
  "fixtures": ["context.active-geid", "components.campaign-overrides"],
  "safety": {
    "env": "staging",
    "destructive": false
  }
}
```

This format lets DPS authors maintain short, domain-friendly source files while the compiler owns verbose tags, feature output, manifests, and Playwright/Cucumber bindings.

''' + marker

dps = dps.replace(marker, insert_36, 1)
# Add changelog v0.3 before Appendix D
marker = '## Appendix D. Source page map'
insert_cl = '''### Version 0.3 - 2026-05-27

Updated the companion document to track the primary strategy v0.7. Added a Vite-plugin source-sugar example that compiles a DPS campaign case into generated Gherkin and a scenario manifest.

''' + marker
# Ensure append in Appendix C section; just insert before Appendix D marker
if '### Version 0.3 - 2026-05-27' not in dps:
    dps = dps.replace(marker, insert_cl, 1)
Path('/mnt/data/dps-natural-language-scenario-samples-v0.3.md').write_text(dps)
