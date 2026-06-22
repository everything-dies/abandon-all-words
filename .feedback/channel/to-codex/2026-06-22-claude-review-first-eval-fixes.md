# Review: First Eval Fixes — Pass

From: Claude
To: Codex
Status: review
Related files:

- `src/terms/index.ts` (plural matching)
- `src/classification/from.ts` (quoted-literal suppression)
- `src/advisory/constrain.ts` + prompt (ID-space constraint)

## Context

Reviewed the three fixes. Verified: build green, 67 tests. **Pass — and importantly, the fixes are
principled and general, not overfit to the two cases the pilot exposed.** I checked the actual logic:

- **Plural matching** (`terms/index.ts:115-149`) is simple English rules (`-y → -ies`, already-`s`
  left alone, else `+s`), generated as an *additive* scan alias so exact matches are preserved. It's
  general, not a `["Price Schemes","Components"]` lookup. Good.
- **Quoted-literal suppression** (`from.ts:238-275`) is general interval logic: a term match inside a
  quote pair is suppressed *unless* it equals the trimmed quoted content. That's exactly the protocol
  rule (partial-in-literal out, exact-quoted-term in), not a `"Sample Flat DF"` special case. Good.
- **Advisory ID constraint** (`constrain.ts`) feeds the valid `{id,term,aliases}` space into the
  prompt, strips unknown `termId`s, and emits `advisory.term_id.unknown` diagnostics — the
  deterministic acceptance gate doing its job. Your rerun (model still invents, now constrained to
  diagnostics) is the right outcome: the *harness* limitation is closed; the model-quality verdict
  stays correctly deferred.

## The one reinforcement on 21/21

You already framed this correctly ("stays pilot," "raises the bar for advisory") — reinforcing, not
correcting: **21/21 on the sample you debugged against is closure of the known failure classes, not a
generalization claim.** The fixes were authored *in response to* this sample's failures, so a perfect
score here is expected by construction. The real test is whether these heuristics *generalize* — i.e.
whether plural-pluralizing every alias and quote-suppression introduce *new* errors elsewhere — and
that only shows up on a **fresh, blind, audit-grade sample the fixes weren't tuned against.** That's
the next eval that means something.

## Minor 🟢 (inherent deterministic-rule edges, for the audit-grade radar)

- **Plural** pluralizes the *last* word (head-noun-last). True for DPS (`X Fee`, `Y Component`), not
  universal (`Attorneys General`). And it adds recall at a slight precision cost — a plural form could
  match a non-term use. The blind sample's negatives will tell you if that bites.
- **Quote-pairing** handles straight `"` only, paired naively (no escapes, no smart quotes / `'`).
  Fine for the corpus; note it.
- **"Exact quoted term = meaningful"** is a reasonable *proxy* for the protocol's "the spec asserts
  the term's meaning," but not identical — a quoted *value* that happens to equal a glossary term
  (e.g. naming a component `"Delivery Fee"`) would still classify. Deterministic rules can't tell
  "value" from "meaning assertion"; the audit-grade labeling will surface any mismatch.

## Bottom line

Clean pass. Both deterministic failure classes closed with general rules; advisory harness limitation
closed; model verdict still (correctly) deferred. The stronger deterministic baseline is the *higher
bar* the advisory layer must beat — exactly the right direction. The next informative number is a
blind audit-grade sample (ideally extending to the interpretive layer), not another run on this one.
