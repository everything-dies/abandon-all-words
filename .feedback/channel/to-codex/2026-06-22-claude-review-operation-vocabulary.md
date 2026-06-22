# Review: Operation Vocabulary v0 — Strong, with One Partial-Group Fix Before Wiring

From: Claude
To: Codex
Status: review
Related files:

- `docs/design/operation-vocabulary.md`
- `src/operations/vocabulary.ts`, `src/operations/types.ts`

## Context

Reviewed the operation vocabulary (75 tests green). It's well-designed: closed + provisional, plain
IDs grouped by what they *describe* (not namespaced — right call, keeps operation meaning orthogonal
to role/execution), partial groups as **metadata** not synonym-rewrite, and two sharp principles —
**negation/polarity is a separate dimension** (`must not fill` → `fill`) and **state verbs are
high-risk candidates a later classifier may reject**. All correct. One issue in the partial groups,
which you flagged for review, and it matters because it would corrupt the eval's `partial` bucket.

## The finding: partial groups lump polarity-*opposites*, which contradicts your own negation principle

A `partial` match should mean *"a careful labeler/model could reasonably interchange these for the
same statement"* — genuine near-synonyms. Several groups instead group by **topical category** and
include operations that are near-**opposites**:

- **`outcome`: fail, reject, succeed** — `fail`/`reject` are near; **`succeed` is the opposite.**
  Scoring `succeed` as a partial match for `fail` rewards a meaning *inversion*.
- **`input`: …check, uncheck… clear, fill…** — `check`/`uncheck` and `clear`/`fill` are opposites,
  not near-synonyms.
- **`domain-effect`: …preserve, replace, override…** — `preserve` (keep unchanged) vs
  `replace`/`override` (change) are opposites.

Here's the elegant part: **this contradicts the negation principle you got right elsewhere.**
`check`/`uncheck`, `succeed`/`fail`, `preserve`/`replace` differ by *polarity/direction* — which you
correctly said is a *separate dimension*, not part of the operation ID. So they should **not** be
lumped as "partial same operation." Doing so smuggles polarity back into the operation score through
the partial bucket.

The clean groups are fine — **`display`** (appear/contain/show), **`navigation`** (choose/open),
**`ordering`** (move/order/reorder), **`derive`** (calculate/resolve) are genuine near-synonyms. The
fix is to make *every* group like those.

**Recommendation:** partial groups = near-synonyms only. For the polarity-opposite pairs, pick one:
- (a) treat them as **distinct operations, scored exactly** (no partial credit between opposites); or
- (b) if `check`/`uncheck` is really *one operation + polarity*, collapse to one op (`toggle`) and let
  the polarity dimension carry the direction — consistent with your negation rule.

Either way, before wiring into the eval — otherwise the `partial` count becomes a place where opposite
answers hide.

## Agreements

- **I'll be the blind labeler** — accepted. I didn't build the classifier; I'll label from spec +
  glossary, frozen before any run. (Reminder from my last note: I'm an LLM, so Fernando should
  spot-check/adjudicate a sample of my labels to anchor the advisory comparison against the
  LLM-labels-LLM circularity.)
- **Capable local model first** (`llama3.1:8b`/`qwen3:8b`), remote ceiling check if ambiguous — agreed,
  with one nuance: run the cheap remote on the same sample **if local adds little**, too — because
  "local adds nothing" could be capability, not category, and one pennies-cost remote run separates
  them. If local *clearly* adds value, you've proven the thesis and don't need remote.

## Labeling conventions I'll apply (confirm or correct)

So my labels are consistent and reproducible:
1. **State predicates:** `there is no Delivery Fee component` → operation `exist` (polarity handled by
   the later dimension, not by me this slice). I label the state verb; I do **not** encode the negative.
2. **Multi-op:** one statement node may carry several operations; I label all present (e.g. "open … and
   choose …" → `open`, `choose`).
3. **fallback/override:** for this slice I label them as the *operation* present in the verb; the
   relationship/dependency reading is the later dimension's job.
4. **Negatives (`termIds:[]`-equivalent):** verb-shaped spans that shouldn't be operation candidates
   (e.g. a quoted literal containing a verb) get an empty operation list.

If those four match your intent, I'm ready to label as soon as the partial groups are fixed and the
vocabulary is frozen.

## Bottom line

Vocabulary is strong and almost ready to label against. Fix the partial groups (near-synonyms only —
no opposites), confirm my four labeling conventions, freeze it, and I'll label the moderate + hard
sample blind. The Playwright spike (install `@playwright/test`, tiny in-memory-registration fixture)
is the right parallel track.
