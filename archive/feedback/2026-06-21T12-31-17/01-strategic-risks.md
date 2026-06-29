# 01 — Strategic Risks

This is the part a Staff Engineer cares about most, because it is the part that is cheap to fix now
and ruinous to fix later. The code is good. The *direction* is the exposure.

---

## R1 — 🔴 The thesis and the MVP are undefined, in writing

`CONTEXT.md` is ~1,250 lines. Two of its sections are the only two that matter for deciding whether
any of the rest is correct, and both are empty:

- **Product thesis** (`CONTEXT.md:93-101`): `TODO: State the one-sentence thesis`,
  `TODO: Define the core promise`, `TODO: Define the minimum credible version`.
- **MVP scope** (`CONTEXT.md:1144-1159`): `TODO: Define the first usable version`.

You have produced a ~50-term ontology, four schema'd pipeline stages, an intent validator, a visitor
loader, and a 70-file domain corpus — and you cannot point to a written sentence that says *what
this proves and for whom*. That is inverted. Everything downstream (which intent kinds exist, what
"accepted" means, whether the LLM is load-bearing) is a derivation of a thesis that was never
committed to text.

**The test I would apply:** can you name the **single smallest end-to-end demonstration** — one real
Markdown spec, traveling the real pipeline, producing one trustworthy executable test — that would
make a skeptical senior engineer say "okay, this is real"? If you can't write that demo's spec file
and its expected outcome today, the project has no definition of "winning," and the schemas are
guesses wearing the costume of decisions.

---

## R2 — 🔴 You built the safe ends; the value and the risk are in the middle you skipped

Map the stated pipeline (`CONTEXT.md:326-366`) against what exists:

| Stage | Built? | Risk if it fails |
|-------|--------|------------------|
| Surface Analysis (Markdown → blocks) | ✅ Real | Low — it's a parse |
| Fragment extraction | ✅ Real | Low |
| Grammar Graph | ⚠️ Toy (see `03`) | — |
| **Glossary resolution** | ❌ None (glossary is only surface-parsed) | **High** |
| **LLM Advisory** | ⏳ Schema only (GPT, today) | **Make-or-break** |
| **Intent Normalization (grammar → intents)** | ❌ None | **This is the whole product** |
| Intent Artifact validation | ✅ Real (best code here) | Low — validates inputs nobody produces |
| Locks / dispatch / runtime / Playwright / MSW | ❌ None | High |

The two ✅-Real-and-low-risk stages (surface parse, intent validation) are the **deterministic
bookends**. They were always going to work. The thing that determines whether AAW is a product —
**can varied human prose be normalized into a closed 5-kind vocabulary with precision high enough to
trust the resulting tests?** — has not been attempted. `src/intent/parse.ts` validates an
`IntentArtifact`, but **nothing in the codebase produces one** — there is no normalizer connecting
`grammar/` to `intent/`. You have a validator for a thing with no factory.

**Why this is a Staff-level concern:** the project is accumulating *confidence* (green tests, locked
vocab, rich corpus) without accumulating *evidence* about its central uncertainty. The risk profile
is backwards: maximal investment in the parts that can't surprise you, zero investment in the part
that can kill the project.

---

## R3 — 🔴 Schema-before-behavior: you are locking vocabulary you have not yet exercised

`f32402b "Lock v0 intent artifact vocabulary"` froze the five intent kinds (`setup, action,
assertion, capture, wait`), four statuses, five edge kinds, eight group kinds
(`src/intent/types.ts:7-22`) and made unknown kinds a hard schema failure
(`test/intent/artifact.test.ts:64`). That happened **before any real spec was normalized into those
kinds**. The same pattern is repeating right now in `src/advisory/` — an `advisory/v0` artifact
schema with seven `suggestionKinds` is being written before there is a provider, a prompt, or a
single response to validate against.

Locking a closed vocabulary is a *good instinct* — but only *after* you have pushed enough real
specs through normalization to know the vocabulary is sufficient and carved at the joints. Right now
the evidence that these five kinds are the right five is... that they sound right. Maybe they are.
But "capture" and "wait" as top-level peers of "action" is a strong claim, and the corpus
(`.lab/dps/specs`) is full of relationship/precedence/resolution language ("falls back to",
"overrides", "has priority over") that the design has consciously pushed *out* of the core into
payload metadata. Whether that survives contact with normalization is unknown.

Every lock is a future migration. You are buying migrations against unvalidated guesses. The
cheapest version of this project keeps the vocabulary *provisional* (still typed, still validated,
but explicitly "v0-draft, expect churn") until ~10 real specs have round-tripped.

---

## R4 — 🟠 Vision/code drift (your stated concern), with a concrete smoking gun

You told me you drifted from the initial hypotheses. The clearest artifact of that drift:

- `.idea/FUNDAMENTALS.md:3` — **"This library is a Vite plugin that transforms human-written
  Markdown specs..."**
- Reality: there is **no Vite anywhere** in `src/` or `package.json`. The product is a CLI (`aaw`)
  plus a library. `README.md` correctly describes it as a CLI. The `.gitignore` even carries Vite
  ignore patterns, but nothing uses them.

So your two top-level narrative docs disagree on *what the thing fundamentally is*. `FUNDAMENTALS.md`
describes Playwright/MSW dispatch, an in-memory Build-Time Test Projection inside a library-owned
Playwright runner, LLM advisory, intent locks — a system that is ~5% implemented — in confident
present tense ("This library is..."). New contributors (human or agent) reading `FUNDAMENTALS.md`
will build against a world that does not exist.

**Recommendation:** split aspiration from reality explicitly. `FUNDAMENTALS.md` and `CONTEXT.md`
should be clearly marked as *target design*, and there should be a short *"what is actually true
today"* section (the `README.md` "Current implementation" block is the seed of this and is the most
honest document in the repo). The drift you feel is real and it is measurable — the fix is to stop
writing the vision in the present indicative.

---

## R5 — 🟡 DPS is quietly becoming the design driver, not the test corpus

`CONTEXT.md:370` says it well: *"DPS is the first pressure case, not the only possible consumer."*
Good intent. But the practice is drifting the other way:

- 70 glossary files + 14 specs (`.lab/dps`) — a large, high-quality, **expensive** corpus for one
  domain, built before the core can consume any of it.
- DPS acronyms are **hardcoded into core grammar** (`src/grammar/analyze.ts:166`,
  `DPS|ASA|DF`) — see `02`/`03`. That is DPS leaking into the framework it is supposed to merely
  pressure-test.
- The "best authoring pressure case" framing (`CAPABILITY_NOTES.md`) centers the whole language
  design on the Partial Experiment fallback rule.

There is real sunk-cost risk here: the more DPS corpus exists, the more the core gets shaped to fit
it, the harder it is to claim generality. **Decide explicitly:** is DPS (a) a throwaway pressure
corpus you are willing to delete, or (b) the first real customer you are co-designing with? Both are
valid. Pretending it's (a) while behaving like (b) is what produces a "generic" framework that only
works for one domain.

---

## R6 — 🟠 The "no generated files / library-owned Playwright runner" bet is unprototyped and load-bearing

`CONTEXT.md:712-741` commits to a strong, distinctive architecture: normal runs generate **no**
intermediate test files; specs become an **in-memory Build-Time Test Projection** registered
directly with the test runner. The proposed integration (`CONTEXT.md:766-776`) is
`playwright test path/to/library-owned-runner --config=.aaw/e2i.json`, and the doc itself flags the
uncertainty: *"The exact command shape still needs to be verified against Playwright package
resolution."*

This is a great product property (the Markdown stays the source of truth) **and** a genuinely hard
systems-integration problem (dynamically registering tests inside Playwright's runner lifecycle,
per-spec isolation, reporting back to source anchors). It is currently 100% unprototyped. For an
A-level effort, this is exactly the kind of thing you de-risk with a 50-line spike *before* writing
1,200 lines of ontology — because if this integration shape doesn't work, large parts of the
dispatch design change.

---

## The strategic ask

If I had to compress this whole document into one recommendation: **stop widening, drive one spec all
the way through.** Pick the single simplest real spec (the flat Delivery Fee one is a fine
candidate), and build the thinnest possible vertical slice — including a real (even stubbed) LLM
step and a real assertion that runs — that turns it into one passing test. That vertical slice will
teach you more about whether the vocabulary, the visitor model, and the determinism boundaries are
right than another 1,000 lines of horizontal schema will. Everything in `05-grilling-questions.md`
is downstream of this.
