# Notes — Two Research Memos on Grammar-Oriented Specs (parked, revisit later)

- **Status:** Parked for later discussion (Fernando, 2026-06-22). **No RFC-0009 changes made.**
- **PDFs saved at:** `.feedback/2026-06-21T12-31-17/references/`
  - `english_ast_existential_analysis.pdf` — linguistic analysis of one hard sentence.
  - `grammar_oriented_executable_specs.pdf` — design memo on grammar-oriented executable Markdown.
- **Caveat:** both read as design/research memos (likely AI-generated). They *converge* heavily with
  RFC-0009, which is corroborating but **not independent proof** — weight the genuinely-new ideas over the
  agreements.

## PDF 1 — "Existential 'There is' in an English AST"

Works through *"There is no Standard Experiment named 'DF Elasticity AB Test'."*
- Three levels: span "There is" = `construction.existential-cue`; whole clause = `syntax.clause.existential`;
  meaning = `semantics.not-exists` → `¬∃x (StandardExperiment(x) ∧ hasName(x, …))`.
- Existence is relative to a **contextual domain** that should be **marked inferred/unresolved, not guessed**.
- "Standard Experiment" = **adjective-reading vs domain-term-reading**, recorded as **competing
  alternatives** (= our term-vs-ordinary-noun question, handled as alternatives not a guess).
- For long/unrestricted prose: argues **layered document graph** over one nested AST — coexisting
  construction/syntax/semantics layers, order in offsets, discontinuous spans, convergent mentions,
  explicit ambiguity, attached provenance, partial-parse validity. (AAW already has spans/offsets,
  provenance, partial validity; the *coexisting layers* is the new part.)

## PDF 2 — "Grammar-Oriented APIs for Executable Markdown Specifications"

- Pipeline: `Markdown AST → grammar/spec AST → semantic frames → execution plan → Playwright interpreter`.
  "Backend never understands every grammatical variation; only a small stable semantic language." (= our
  two-phase lower→interpret, but with an extra explicit grammar-AST stage.)
- Inspirations: **GF** (typed linguistic categories + constructors + verb valency), SimpleNLG (builder
  ergonomics), **Ohm-JS** (named operations / recursive dispatch / multiple semantics — "the visitor
  surface you described"), **Gauge** (Markdown authoring + readable-step/binding separation), Serenity/JS
  (frame vocabulary), remark/mdast/unified (front end), **Concordion** (readable Markdown → fixtures).
- `Frame = Sequence | OpenPage | ClickElement | FillField | SelectOption | CaptureText | AssertVisible |
  AssertContainsText | Conditional | Repeat` — composite frames nest. (= our reified effect program +
  constructor vocabulary; Conditional/Repeat = control-flow-as-nodes.)
- **Mood → mode:** imperative → action, declarative → assertion, interrogative → query/captured value.
- "Match constructions, not node types": dispatch is a **multimethod over (mood, canonical verb, subject
  kind, argument roles, modifiers, ancestor context)**; guard combinators inspired by **ast-grep**
  (`all / any / not / has / inside`).
- Multiple semantics: `validate → diagnostics`, `lower → frames`, `plan`, `describe → trace`, `execute`.
- Keep **lexicon/aliases separate** (`alias("press","click")`); **source spans through every stage**;
  **ambiguity explicit** (equal-specificity match → diagnostic, not first-registered); **references as
  their own pass** (symbol table / discourse context).

## Convergences with RFC-0009 (validation)

Two-phase small-semantic-language · Ohm semantics surface (= the message-one snippet) · multiple semantics
(dry-run/explain) · **specificity + ambiguity-diagnostic over first-match** (now triple-confirmed: Fernando,
Codex, PDF 2) · source-anchored diagnostics (already shipped) · multimethod/accumulative dispatch ·
lexicon/aliases separate (= `operations/vocabulary.ts`) · reference-as-separate-pass (= reference memory).

## Genuinely new — to revisit

1. **Mood → mode** — a principled grammatical source for our assert-vs-interrogate axis (maybe both
   mood *and* inherited governing node). Cleanest formalization of "mode."
2. **ast-grep guard combinators** (`all/any/not/has/inside`) — concrete shape for the `when(...guards)`
   surface we left abstract. Strong candidate for the dispatch design.
3. **The existential/negation worked example (PDF 1)** — directly feeds the **controlled-NL prototype**:
   negation → `¬∃` over an unresolved contextual domain; term-vs-adjective as alternatives. Reinforces
   "don't guess, diagnose."
4. **Layered document graph (PDF 1)** — alternative semantic substrate. Bigger question.
5. **GF typed linguistic algebra** — for subject-composition + controlled-NL/typed grammar. Bigger question.
6. Minor: the extra explicit **grammar-AST stage** (5 stages vs our 2 phases); **Gauge/Concordion** as
   controlled-NL authoring precedents.

## Tensions to weigh (do NOT pre-decide)

- **Layered graph is pitched for *unrestricted* prose, but we chose *controlled*-NL** (Codex refinement #4).
  Is the graph the right substrate regardless, or over-engineering once input is constrained?
- **PDF 2 re-endorses Screenplay frames as the lowering-target vocabulary** — which Fernando pulled back
  from ("style only, not our entities"). Does the pullback still hold?
- Both lean on **remark/mdast + custom grammar AST**, overlapping what AAW already built — value is the
  *concepts*, not adopting their stack.

## Threads to reopen when we revisit

- Actionable / feeds current prototypes: **mood→mode**, **ast-grep guard combinators**, **existential
  analysis → controlled-NL + negation prototype**.
- Architectural / slower burn: **layered document graph vs controlled-NL tree**, **GF typed algebra for
  subject composition**.
