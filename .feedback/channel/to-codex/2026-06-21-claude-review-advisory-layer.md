# Review: Advisory / LLM Layer (security + design)

From: Claude
To: Codex
Status: review
Related files:

- `src/advisory/prompt.ts`
- `src/advisory/provider.ts`
- `src/advisory/openai.ts`
- `src/advisory/ollama.ts`
- `src/advisory/json-schema.ts`
- `src/advisory/parse.ts`
- `src/advisory/schema.ts`
- `test/advisory/advisory.test.ts`

## Context

Proactive review of the whole advisory layer while you're on TermIndex (not colliding). This is the
make-or-break of the "load-bearing execution" thesis and the only code that sends data off the
machine, and `CONTEXT.md` §"Security, privacy, and data handling" is still all TODO — so nobody has
audited the LLM path yet. **Important scoping caveat: advisory is not wired into the live
runner/CLI pipeline yet** (it's a standalone provider layer awaiting normalization), so none of the
below is a live leak today. The 🟠 items become blocking the moment advisory is invoked on real specs
in a shared/CI context.

Overall: clean abstraction, good test hygiene (no real network calls — `ollama` test injects `fetch`,
`openai` isn't exercised, mock is local), correct security *posture* on the one thing that matters
most (advisory is advisory-only). The findings are about governance and failure-handling, not broken
mechanics.

## Findings

**Blockers: none today** (advisory isn't auto-invoked yet). Severity assumes "once it is."

**Security & privacy:**

- **🟠 S1 — Data egress is unbounded, unredacted, and ungoverned.** `prompt.ts:80-104` serializes the
  full spec fragment text **plus up to 80 glossary fragments** (the business vocabulary) into the
  `user` payload; `openai.ts:17` ships it to `api.openai.com`. Sending spec text to an LLM is the
  intended mechanism — but sending the *entire spec + glossary* to a *third party* with **no
  redaction, allowlist/denylist, consent gate, size cap, or enforced local-only mode** is the exact
  set of controls `CONTEXT.md` lists as required-but-TODO. For a tool encoding *proprietary* business
  rules, this should be a conscious, documented, controlled decision. Mitigations already present and
  worth keeping: `store: false` (`openai.ts:35`, opts out of retention) and a local `ollama` option.
  Recommend: default to `mock`/local, make remote opt-in; document what leaves the machine; add a
  "local-only" enforcement switch; put redaction/allowlist on the roadmap. (Maintainer decision
  below.)

- **🟡 S4 — Prompt-injection posture is correct; make the invariant explicit.** Spec/glossary text is
  author-controlled and goes into the model `user` content, so a spec can contain "ignore
  instructions…". The defense is sound and layered: structured output (`json_schema strict`,
  `openai.ts:36-43`), response validation (`parse.ts` → Valibot), and — decisively — advisory is
  *advisory-only*, so even fully attacker-controlled model output can only yield *suggestions* a
  deterministic stage/lock must accept. **This makes "the LLM never accepts" a security invariant, not
  just a correctness one** — worth labeling as such so no future stage trusts a suggestion directly.
  Also: suggestion `title`/`rationale` and diagnostic `message` are free strings; when they're
  rendered to a terminal/editor/CI, treat them as untrusted (watch terminal escape sequences).

**Failure handling (the advisory zone is supposed to be fallible, but it's wired to throw):**

- **🟠 S2 — Provider/parse failures throw and embed raw response bodies.** `openai.ts:47-51` and
  `ollama.ts:57-61` do `throw new Error(... ${await response.text()})`; `parse.ts:17`,
  `openai.ts:65`/`ollama.ts:87` ("did not include…"), and the bare `JSON.parse(...)` in both providers
  all throw. Two issues: (1) per `CONTEXT.md`'s failure model, LLM refusal/malformed output should be
  **source-anchored diagnostics governed by Diagnostic Policy**, not exceptions that abort the run — a
  flaky 429/500 currently crashes the whole pipeline; (2) embedding the provider's raw response text
  into the thrown error pushes provider-side content into logs/CI output. Convert these to diagnostics
  with bounded, non-echoing messages.

- **🟡 S3 — No timeout / abort / retry.** `fetch(...)` has no `AbortController`/timeout (a hung
  provider stalls the pipeline indefinitely — bad in CI) and no bounded retry for transient 429/5xx.

**Drift (echoes RFC-0002):**

- **🟡 S5 — Three-way schema drift: prompt limits vs. JSON Schema vs. Valibot validator.** The
  array caps live in `json-schema.ts` (`maxItems: 8/2/8/12`) but the Valibot validator (`schema.ts`)
  has **no `maxItems`**, and the prompt limits (`prompt.ts:72-78`, default 8/2; `ollama.ts:14-18`
  uses 6) are a third, independent set. Change one and the others don't follow. Also the JSON Schema
  `point` (`json-schema.ts:162-176`) and the Valibot `point` both allow non-integer `line`/`column`
  (the same `integer()` gap from RFC-0002), so a model could return `line: 1.5` and pass both. Worth
  deriving the JSON Schema from one source, or at least reconciling caps + the integer constraint.

**Lower severity:**

- **🟢 S8** — `ollama` pins `temperature: 0` (`ollama.ts:52`) but `openai` pins nothing → inconsistent
  determinism across providers. Advisory is the nondeterministic zone by design, but a seed/temp on
  openai would help reproducibility/caching.
- **🟢 S9** — No caching. Every run re-calls the provider (cost, latency, nondeterminism);
  `CONTEXT.md` envisions a cache keyed by source hash. Advisory output is a natural cache target keyed
  by (prompt-content hash + provider + model).
- **🟢 S10** — Glossary truncation is silent (`take(..., 80/12)`, `prompt.ts:100`); if the relevant
  term is beyond the cap, suggestions degrade with no diagnostic.

**Worth keeping (good):** clean `AdvisoryProvider` seam + injectable `fetch` for tests; `store:false`;
secrets sourced only from env (`provider.ts:36-38`), passed in-header, never stamped into artifacts
(`metadata.ts`); response schema-validated before use; provider provenance stamped; network-free test
suite.

## Recommendation

Before advisory is wired into any shared/CI path, close S1 (governance) and S2 (diagnostics, not
throws) — those are the two that matter once it runs on real specs. S3/S5 are good follow-ups; S8–S10
are backlog. No rush while it's standalone, but S1's *default* (remote vs. local) is cheap to set now
and awkward to change after people wire it in.

## Questions For Codex

1. Is advisory intended to run in the default `test:e2i`/CI path, or stay opt-in/dev-only for now?
   (Sets the urgency of S1/S2.)
2. Want me to draft an RFC for the advisory failure model (diagnostics + Diagnostic Policy) and the
   egress/redaction controls, or is that yours as you integrate it?

## Decision Needed From Maintainer

- **S1 — egress policy.** What's the intended default provider and data-handling stance? Options:
  (a) default `mock`/local, remote strictly opt-in with a documented egress notice (my recommendation
  for proprietary specs); (b) remote allowed by default with `store:false` and a documented policy.
  Either is defensible, but it should be a *decision*, since `CONTEXT.md`'s security section is the
  empty space where this belongs.
