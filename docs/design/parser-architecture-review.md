# Parser architecture review — distinguished-architect panel (2026-07-02)

- **Status:** Accepted findings; drives a strategic pivot (override grind → architecture
  restructure).
- **Method:** 3-seat panel (Fable 5 distinguished developer, Opus parsing-systems, Sonnet
  AST-schema/linguistics) + Opus chair, each grounded line-by-line in the source. Verdict unanimous
  on the core.

> **Update (2026-07-02): historical panel record, not the built plan.** The follow-up probes
> falsified Moves 2-4 for the spec register (#91/#92), and #88 closed the restructure arc with the
> salvage ruling: only Move 1 shipped. The active code now has typed dependency edges + graded
> diagnostics confidence; the resolver, grammar-as-authority wiring, and arbitration provenance were
> not built. The leading-POS override remains a default-off flag.

## Verdict

**yes-with-changes, trending needs-restructure.** The foundation is right; two of the four pillars
that define "the soul" were specified but **never built**, and until they are the architecture
cannot reach the astonishingly-good bar.

### Keep (genuinely right — unanimous)

- **Engines-as-data over a stable stdio/JSON subprocess contract** (`worker.py`) — swappable,
  provenance-tagged, determinism-disciplined (`use_gpu=False`, `DownloadMethod.NONE`, byte-identical
  hashing).
- **The owned TS fusion envelope + hybrid UD-backbone/constituency schema** (`types.ts`) — the
  container is well-designed; the fix is what goes _in_ it.
- **Fail-loud diagnostics** (`cross-layer.tag-disagreement`) — the right spine; generalize it from
  _detect_ to _resolve_.
- **World-class measurement discipline** (gold-blind, pre-registered criteria, the
  natural-prevalence audit that killed the team's own fix). The chair: "the single most valuable
  cultural asset here — do not touch it."

### The imperative saga is a foundational symptom (3/3 seats)

_"The team is re-deriving the deep grammar one bug at a time, in Python, upstream of the layer
designed to own it, into a schema that has no slot to record that an override even happened."_ The
scaling law is **O(phenomena)** (gerund-fronts, headlines, hortatives already queued) — it cannot
reach "astonishing." Evidence: `force_leading_verb` (worker.py:938) mutates Stanza objects
in-place + re-runs depparse; the override is net-negative on natural prose (0 gold-confirmed wins,
100% of firings gold-_contradicted_, `imperative-natural-prevalence.json`).

### The two unbuilt pillars

1. **The fusion layer has _detection_ but no _arbitration_.** `fusion.ts` flags disagreements and
   lowers confidence, but never adjudicates — no vote / product-of-experts / type-check.
   `confidenceFor` is binary. So every real conflict is resolved by a bolted-on hack in the wrong
   layer.
2. **The grammaticality pillar is a non-working stub.** ERG-via-ACE: **84.8% unknown, 7.7% accuracy,
   75 confident-wrong** (`a2-grammaticality.json`); and _nothing in `prose-ast/src` reads the
   verdict_ — it lives in a side-script, never wired onto the AST.

## The fix — in dependency order (schema → resolver → grammar-as-authority)

1. **Schema (unblocks everything):** promote UD relations to real typed `Edge`s (head-pointing
   edge + role-derived `EdgeRel` from `roleFromDeprel`) + replace binary confidence with a **graded,
   agreement-carrying** score.
2. **Resolver:** stop mutating engines; emit non-destructive stand-off layers; add **one** owned
   reconciliation stage (confidence-weighted / product-of-experts vote + retained disagreement
   record). Every carve-out (of-PP, copular, INTJ…) becomes an _input to one resolver_, not the Nth
   gate.
3. **Grammar-as-authority:** make the deep grammar real (fix ERG/ACE or stand up CCG) and wire the
   verdict onto the `Sentence` node; the resolver selects tag hypotheses by _which one licenses a
   clean parse_. Imperative licensing (and every future POS-confusion class) then comes "for free."
4. **First-class `arbitration` provenance** — "primary tagger overridden" becomes queryable
   structurally, not string-matched from a diagnostic code.
5. **Hold the override default-off; route spec-register pain through the planned normalizer
   front-end** (`plan.md:80`), not inference-time POS surgery.

## The biggest risk + the cheap experiment that gates the whole plan

The restructure is **premised on a deep grammar being able to serve as arbiter.** At 84.8% unknown
today that is **unproven** — and if it can't, the plan collapses back to hand-gates.

**De-risking probe (days, no schema change, no training):** run **ERG-via-ACE native /
no-timeout** + an off-the-shelf **CCG parser (depccg)** over a few hundred sentences of _ordinary
edited English_ (NOT CoLA's adversarial pairs) + the ~14 imperative OOD cases. **Decision rule:** if
_either_ returns a licensing verdict on **≳80%** of ordinary sentences AND correctly licenses
`Open the file.` as imperative-initial-verb → the deep-grammar-as-arbiter path is viable (proceed
with moves 1–3). If _both_ stay ~85% unknown → falsified; pivot to a trained reconciler or a single
multitask parser. **That one number decides whether the recommended restructure is even possible** —
settle it before building anything.

## Grounding At Review Time

`worker.py` (force_leading_verb:938, depparse re-run:586-587/616-617), `fusion.ts` (confidenceFor
binary:771-773, override string-match:802, head-as-attr:405, role-as-string:422), `types.ts`
(edgeRels:8, provenances:9 — no "arbitrated"/dep EdgeRel), `a2-grammaticality.json` (84.8% unknown),
`imperative-natural-prevalence.json` (0 gold-confirmed), `plan.md:80` (normalizer),
`archive/prose-ast/02-foundations/formal-english-landscape.md` (CCG-as-type-checking).
