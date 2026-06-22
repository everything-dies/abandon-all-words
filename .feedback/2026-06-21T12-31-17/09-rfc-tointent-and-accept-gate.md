# RFC-0001 — The `toIntent` Adapter & the Accept-Gate

- **Status:** Draft / Request for Comments
- **Authors:** Claude (review), with Codex + maintainer
- **Date:** 2026-06-21
- **Proposed final location:** `docs/rfc/0001-tointent-adapter-and-accept-gate.md` (currently in
  `.feedback/` to avoid colliding with in-flight `src/` work)
- **Depends on:** the parsing strategy (`08-parsing-strategy-consolidated.md`) — specifically the
  `ResolvedNode` tree produced by the fold (step 4) and the existing validated `intent/v0` artifact.
- **Decision it resolves:** how a resolved tree becomes a canonical Intent Artifact, and where the
  "load-bearing execution vs. human lock" tension is mechanically settled.

---

## 1. Summary

`toIntent` is the pure adapter that turns the `ResolvedNode` tree into the existing `intent/v0`
`IntentArtifact`, then runs it through the current `intent/parse.ts` validator. It is the step that
**closes the `grammar → intent` gap**. Inside it lives the **Accept-Gate**: the rule that decides
which resolved meaning is eligible for execution. The Accept-Gate reconciles the maintainer's choice
("LLM load-bearing for execution") with the evidence ("execution-grade trust wants a human gate") by
making the gate **conditional on whether determinism alone sufficed**:

> A resolution becomes `accepted` (and therefore executable) **either** automatically, when
> deterministic resolution is complete and unambiguous, **or** via an **Intent Lock**, when a
> resolution that needed advisory help or disambiguation has been signed off. The LLM never moves a
> status to `accepted` by itself.

Fully deterministic specs run with no human in the loop (honors "load-bearing execution"). Specs that
leaned on the LLM or were ambiguous need a lock before they execute (honors the evidence). The corpus
then tells you what fraction auto-accepts — letting data, not belief, decide how often the gate fires.

## 2. Motivation

- The pipeline currently has a hole exactly where value and risk concentrate: nothing turns resolved
  meaning into a canonical artifact. `intent/parse.ts` validates artifacts that have no producer.
- The Accept-Gate needs a home. "Load-bearing execution" is only safe if there is a precise,
  inspectable rule for what "accepted" means and when a human must confirm it.
- The determinism invariant (*same tree + same glossary + same locks ⇒ same accepted artifact*) needs
  one enforcing boundary. `toIntent` is that boundary.

## 3. Background (the shapes involved)

**Input — `ResolvedNode` tree** (from the fold; see `08`): a tree of sections/statements/spans, each
node carrying synthesized `resolution`, `provenance`, `diagnostics`, optional non-authoritative
`advisory` candidates, and a content `hash`.

**Output — `IntentArtifact` (`intent/v0`, already implemented & validated):**

```ts
type IntentArtifact = {
  schemaVersion: "intent/v0";
  groups: IntentGroup[];        // hierarchy via parent refs
  intents: CanonicalIntent[];   // kind: setup|action|assertion|capture|wait; status: accepted|partial|unsupported|ambiguous
  edges: DependencyEdge[];      // after|requires|waitsFor|uses|guards
  diagnostics: Diagnostic[];
};
```

Note the output is **flat collections with references**, not a tree. So `toIntent` is fundamentally a
**tree → (flatten + classify + gate)** operation.

## 4. Proposed design

### 4.1 Overview

```ts
function toIntent(input: { tree: ResolvedNode; locks: IntentLock[]; policy: AcceptPolicy }): IntentArtifact;
```

Pure. Walks the resolved tree once and emits the four collections:

| Resolved tree node | Becomes |
|--------------------|---------|
| document / section / scenario / table / row | `IntentGroup` (hierarchy preserved via `parent`) |
| statement | one (occasionally several) `CanonicalIntent` |
| dependency hint (source order / explicit / structural / advisory / lock) | `DependencyEdge` (with provenance) |
| any node's diagnostics | artifact `diagnostics` (or per-record diagnostics) |

### 4.2 Sections → Groups

Each `section` (and `document`, `table`, `tableRow`) becomes an `IntentGroup` with `kind`
(`document|section|scenario|case|table|row|context|rule`), a `source` anchor, a `parent` ref to its
container, and `role` from the inherited section role. Hierarchy is reconstructed from `parent`
refs — the tree's containment survives the flattening.

### 4.3 Statements → Canonical Intents (kind classification)

A deterministic classifier maps a resolved statement to one of the five kinds, biased by inherited
`sectionRole` and decided by operation + outcome shape:

```
classify(resolution, sectionRole) -> { kind, payload }
```

| Statement shape | Section role bias | Kind |
|-----------------|-------------------|------|
| "There is no X named …" / "X exists" | starting-point | **setup** (state/absence) |
| "Saving X is expected to succeed/fail" | starting-point | **setup** (operation-outcome policy) |
| "Create / Open / Choose / Save / Fill / Reorder …" | business-intent / workflow | **action** (operation meaning in payload) |
| "Confirm that … / The table contains … / A confirmation appears" | expected-outcome | **assertion** |
| "Remember / capture the resulting …" | any | **capture** |
| "Wait until …" (as an explicit step) | any | **wait** |

Domain meaning (`Delivery Fee`, `Sample Flat DF`, `2.50`) travels as **source-backed payload data**,
never as a new top-level kind — consistent with the locked vocabulary. Payloads must satisfy the
existing `isRecord` invariant (no `Date`, no class instances, no selectors/handles). v0 is 1
statement → 1 intent; allow 1→N only when the resolution clearly splits (e.g. "create X and confirm
Y").

### 4.4 Status & the Accept-Gate (the heart of this RFC)

Every emitted intent gets a `status`, assigned by this gate:

```
accepted    – deterministic resolution is COMPLETE and UNAMBIGUOUS
              (all terms resolved against the glossary, operation known, role clear, no competing
               readings) — OR — a matching Intent Lock signs off a non-trivial resolution.
partial     – some spans resolved, not enough to execute (e.g. unresolved operand).
ambiguous   – multiple candidate readings and no lock to choose between them.
unsupported – the statement shape cannot be normalized into the vocabulary.
```

**Execution eligibility = `status === "accepted"`.** Nothing else runs. The two doors to `accepted`:

1. **Automatic door** — pure determinism sufficed. No LLM was needed; the result is reproducible from
   `(tree, glossary)`. This is the "load-bearing execution, no human in the loop" path.
2. **Lock door** — the resolution used advisory help, or was ambiguous, and a human (or an explicit
   policy) recorded an `IntentLock` accepting it. This is the gate the evidence calls for.

**Hard rule (Codex's boundary, enforced here):** advisory candidates may *raise* a node to a
**candidate** state and may *seed* a resolution, but **may never set `status` to `accepted`**. Only
the deterministic classifier (automatic door) or an Intent Lock (lock door) can. This is the single
line of code where "the LLM advises but never accepts" becomes mechanically true.

### 4.5 Intent Locks (how acceptance persists)

```ts
type IntentLock = {
  key: string;            // content hash of the resolved statement + its anchor
  acceptedHash: string;   // the ResolvedNode.hash that was reviewed
  decision: "accept" | "reject";
  resolution: DataRecord; // the accepted reading (so it survives even if advisory varies)
  reviewer?: string;      // who/what accepted (human id, policy name)
  note?: string;
  schemaVersion: "lock/v0";
};
```

- **Keying:** a lock is bound to *source content + anchor*, not to a line number, so editing unrelated
  parts of the file doesn't invalidate it. (Reviewed choices live beside the spec, never as hidden
  annotations inside the Human Spec.)
- **Invalidation:** if a statement's `ResolvedNode.hash` no longer matches `acceptedHash`, the lock is
  **stale** → the intent drops back to `partial`/`ambiguous` and must be re-reviewed. This is what
  keeps an LLM rephrase from silently changing accepted behavior.
- **Storage:** a committed `*.lock.json` (or similar) is the natural choice — it's reviewable in PRs,
  which is the whole point. (Open question O3.)

### 4.6 Dependency edges

Conservative v0, every edge carries `provenance`:

- **Source order** within a group → `after` edges (the default execution projection).
- **Explicit wording** ("retry only after the error is visible", "wait until the upload finished") →
  `requires` / `waitsFor`, with provenance = explicit source text.
- **Structural** (table row order, list nesting) → `after`/`requires`, provenance = structure.
- **Advisory-proposed** edges enter as **candidates** only; they become real edges sole­ly via a
  Normalization Visitor decision or an Intent Lock — never automatically.

Cycles, missing targets, and unresolved waits are source-anchored diagnostics (the existing
`intent/references.ts` already checks dangling refs; extend it for cycles when edges get richer).

### 4.7 Provenance & diagnostics

Every intent and edge fills the existing optional `provenance?: DataRecord` with: originating
`ResolvedNode.id`, the rule/classifier that fired, any advisory candidate that seeded it (+
confidence), and the lock that accepted it (if via the lock door). Diagnostics bubble up from the
fold and from the gate (e.g. "ambiguous: 2 candidate readings", "unsupported sentence shape").

### 4.8 Determinism contract

`toIntent` is pure and LLM-free — all advisory happened upstream in the fold and is already baked into
the tree as non-authoritative meta. Therefore:

> Given the same `(ResolvedNode tree, locks, policy)`, `toIntent` always produces the byte-identical
> `IntentArtifact`.

Combined with the fold's determinism, this delivers the whole-pipeline invariant.

## 5. Worked example — `create-flat.spec.md`

Input spec (abridged): a scenario with *Starting point*, *Business intent*, *Visible workflow* (incl.
a field/value table), and *Expected outcome*. Resulting artifact (sketch):

```jsonc
{
  "schemaVersion": "intent/v0",
  "groups": [
    { "id": "scenario/create-a-flat-delivery-fee", "kind": "scenario", "role": "scenario", ... },
    { "id": "section/starting-point", "kind": "section", "parent": "scenario/create-a-flat-delivery-fee", "role": "starting-point", ... },
    { "id": "section/expected-outcome", "kind": "section", "parent": "scenario/create-a-flat-delivery-fee", "role": "expected-outcome", ... }
  ],
  "intents": [
    // Starting point -> setup, AUTO-accepted (terms in glossary, shape unambiguous)
    { "id": "intent/no-sample-flat-df", "kind": "setup", "status": "accepted",
      "group": "section/starting-point",
      "payload": { "state": "absent", "term": "Delivery Fee", "name": "Sample Flat DF" },
      "provenance": { "node": "…", "rule": "setup.absence", "door": "automatic" } },
    { "id": "intent/save-succeeds", "kind": "setup", "status": "accepted",
      "payload": { "operation": "save", "outcome": "succeeds" }, ... },

    // Business intent -> action
    { "id": "intent/create-flat-df", "kind": "action", "status": "accepted",
      "payload": { "operation": "create", "target": "Delivery Fee",
                   "inputs": { "name": "Sample Flat DF", "deliveryFee": "2.50", "flat": true } }, ... },

    // Expected outcome -> assertions
    { "id": "intent/list-contains-sample", "kind": "assertion", "status": "accepted",
      "payload": { "expectation": "contains", "subject": "Delivery Fee table", "value": "Sample Flat DF" }, ... }
  ],
  "edges": [
    { "id": "edge/setup-before-create", "kind": "after", "from": "intent/no-sample-flat-df", "to": "intent/create-flat-df",
      "provenance": { "basis": "source-order" } },
    { "id": "edge/create-before-assert", "kind": "after", "from": "intent/create-flat-df", "to": "intent/list-contains-sample",
      "provenance": { "basis": "source-order" } }
  ],
  "diagnostics": []
}
```

A trickier line — *"After the save-comment prompt appears, write …"* — yields a `write` **action**
plus a `waitsFor`/`after` edge on "the save-comment prompt appears". If that temporal dependency is
only inferable by the LLM, the edge stays a **candidate** until a visitor or lock accepts it; the
action itself can still auto-accept.

## 6. Diagnostic policy & execution eligibility

The Accept-Gate decides *eligibility*; a separate **`AcceptPolicy`** (per mode) decides whether
non-accepted statuses are fatal:

| Mode | partial | ambiguous | unsupported | non-accepted intents |
|------|---------|-----------|-------------|----------------------|
| authoring | show | show | show | shown, never run |
| CI (strict) | fail | fail | fail | block the build |
| execution | skip + diagnostic | skip + diagnostic | skip + diagnostic | not run |

Same artifact, different tolerance — this is why status lives in the artifact and policy lives with
the caller.

## 7. Alternatives considered

- **A. Normalize straight from mdast / the flat surface model (skip the resolved tree).** Rejected:
  reintroduces the cartesian-attachment and lost-context problems the tree solves; no clean home for
  inherited context.
- **B. Let the LLM emit the IntentArtifact directly.** Rejected: violates the determinism invariant
  and the "LLM never accepts" rule; the 2025 industrial evidence shows execution-grade LLM output
  needs review anyway.
- **C. No status field — only emit accepted intents, drop the rest.** Rejected: loses ambiguity and
  unsupported sentences as reviewable diagnostics; the design explicitly wants "no silently dropped
  source."
- **D. Locks keyed by line number.** Rejected: brittle under edits; content+anchor keying is the
  reviewable, drift-resistant choice.

## 8. Open questions

- **O1 — Auto-accept boundary.** What *exactly* counts as "complete and unambiguous" enough to
  auto-accept without a lock? Proposal: all terms glossary-resolved + operation in the lemma table +
  single candidate reading + no advisory was needed. Needs validation against the corpus.
- **O2 — Does ambiguous block, or accept-with-warning, in execution mode?** Proposal: block (a
  wrong-reason pass is worse than no test), but make it policy-configurable.
- **O3 — Lock storage & review UX.** Committed `*.lock.json` reviewed in PRs? A single lockfile per
  spec, or per project? How is a lock created — CLI `aaw accept`, or editor action?
- **O4 — 1→N statement splitting.** How aggressive in v0? Proposal: only split on explicit
  conjunctions joining an action and an assertion; otherwise 1→1.
- **O5 — Table rows.** One intent per row, or per cell? Proposal: row = intent scope, cells = payload
  fields keyed by column role.

## 9. Build steps (after the parsing foundation lands)

1. `toIntent` for the **automatic door only** (no locks yet): deterministic classify + source-order
   edges → `IntentArtifact`, validated by `intent/parse.ts`. Snapshot the artifact for `create-flat`.
2. Add the **classifier table** + payload extraction; snapshot `partial-experiment-fallback` (expect
   `partial`/`ambiguous` statuses — that's the honest result, and the proof the gate works).
3. Add **Intent Locks** (the lock door) + stale-lock invalidation. Snapshot a locked vs. unlocked run.
4. Add the **`AcceptPolicy`** modes and wire execution eligibility.

Steps 1–2 are deterministic and LLM-free, so they can land and be trusted before any advisory behavior
is switched on — same discipline as the parsing slice.
