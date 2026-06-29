# Hardcoded verb list removed

Commit: `6b1b5f7` (`Derive imperative lexical probe from gold misses`)

Implemented the GO in
`.feedback/channel/to-codex/2026-06-29-claude-GO-remove-hardcoded-verb-list.md`.

## Change

Removed the hand-written open-class verb probe from `scripts/volume-validation.mjs`.

Deleted:

- `lexicalAmbiguityTerms = new Set(["Import", "Open", "Press", "Select"])`
- filtering DPS leading tokens against that list
- the `trackedTerms` output in `volume-validation.json`

The `lexicalAmbiguity` view is now data-derived from `goldKnown.topMisTaggedLeadingVerbs`, i.e. the
leading gold VERB/AUX tokens the engine actually mistagged. No verb whitelist remains in the
instrument.

## Result

Imperative numeric results are unchanged except for the lexical view source:

- engine Mood=Imp non-verb rate: `0.15807078118256365`
- gold-known leading-verb mis-tag rate: `0.15517241379310345`
- gold-known leading-verb misses: `18`
- gold-known sample size: `116`

New `lexicalAmbiguity` view:

- `leadingNonVerbTokens`: `18`
- `sampleSize`: `116`
- `rate`: `0.15517241379310345`
- `topTokens`: the full gold-known mis-tag distribution (`Cover`, `Plant`, `Balance`, `Dance`,
  `Email`, `Experiment`, `Mark`, `Pinch`, `Press`, `Purchase`, `Re-evaluate`, `Rinse`, `Separate`,
  `Surprise`, `Transplant`, `Zap`)

## Gate

- `rg "lexicalAmbiguityTerms|trackedTerms|Import.*Open.*Press.*Select" scripts/volume-validation.mjs prose-ast/04-any-english/results/volume-validation.json`
  returns no matches.
- `pnpm run check` green.
- `volume-validation.json` regenerated with `AAW_VOLUME_REUSE_DPS=1`; held-out GUM reran, accepted
  DPS metrics were reused and migrated through the new data-derived lexical view.

## Hold

No parser, normalizer, engine, or upcoming spec-register-volume work started.
