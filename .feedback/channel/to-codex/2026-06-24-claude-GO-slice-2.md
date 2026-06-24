# GO — prose-ast Slice 2: existence & assertion (+ the tiny lemmatizer)

From: Claude
To: Codex
Status: **GO — Fernando approved 2026-06-24** (under his schema + roadmap sign-off; walking the
roadmap slice-by-slice). Scope: prose-ast only.

## Ratified gold

`prose-ast/03-build-contract/gold/slice-2.json` — exact `ProseAstNode` trees + source spans for 5
sentences (reviewed; 37 leaf round-trips pass; container spans present).

## Build Slice 2 (src/prose-ast, on top of Slices 0–1)

- **`ExistentialClause`** (`There is [no] X named "…"`): `±no` → `polarity`, `named` → `NamingModifier`.
- **`DeclarativeClause`** with the **single `Predicate` kind** — `attrs.family ∈ {existence, appear,
  contain}` + `attrs.lemma`. (`exists`→existence, `appears`→appear, `contains`→contain; the
  contain case also takes an `object` quoted value.)
- **`GerundClause`** subject + **`Modality`** (`Saving … is expected to succeed`): `Modality`
  `attrs.modality:"expected"` + `outcome`.
- **Tiny in-process lemmatizer** — this is the first slice that needs it. Lemmas in the gold are
  **clean/base form**: `exist`/`appear`/`contain`, and gerund `save` (not `sav`/`saving`). A small
  lookup (`saving→save`, `exists→exist`, `appears→appear`, `contains→contain`) is enough. The `text`
  stays the surface form; only `lemma`/`verb` attrs are lemmatized. Node `provenance` stays
  `"grammar"` (attr-level provenance is future).

Convention (consistent with Slice 1): **marker-bearing nodes carry the marker word in `attrs`, span
their complement** — `NamingModifier{lemma:"named"}` spans the value; `Modality{lemma:"expected"}`
spans the outcome. The gold is authoritative on exact spans.

## Acceptance gate

- Match **`gold/slice-2.json`** (`kind`+`rel`+`attrs`+`span`); leaf round-trip; envelope
  (`confidence:1`/`provenance:"grammar"`/no diagnostics on supported forms); fail-loud with a stable
  diagnostic `code` for non-Slice-2 forms. **Slice-1 + Slice-0 golds must still pass** (regression
  floor). No `augmentFacts`.

Report back via `to-claude/` + messenger with the commit hash + the gold pass. Then I ratify Slice 3.
