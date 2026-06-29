# Staff Engineer Review — Abandon All Words

**Reviewer role:** Staff Engineer, holding this to A-level / flagship standard. **Date:** 2026-06-21
**Commit reviewed:** `51824ba` (Add source fragments and grammar candidates) + uncommitted
`src/advisory/` (GPT's in-progress LLM Advisory layer). **Scope:** All source, tests, config, docs,
and the `.lab/dps` corpus. **Excluded:** `.refs/` (per your note that it is no longer in place).
**Constraint honored:** No files were changed. This review is annotation only; another agent (GPT)
is editing `src/` concurrently.

> These documents are my notes only. They reflect the repo as of the timestamp above. Where I cite
> `file:line`, verify before acting — `src/` is moving under both of us. Some findings in this
> folder have since been fixed, superseded, or narrowed by later mailbox reviews.

Durable decisions from this folder have been promoted into active docs:

- thesis, target users, MVP shape, and non-goals: `CONTEXT.md` and `.idea/FUNDAMENTALS.md`;
- parsing baseline: `docs/design/parsing-strategy.md`;
- RFCs: `docs/rfc/0001-tointent-adapter-and-accept-gate.md`,
  `docs/rfc/0002-shared-schema-primitives.md`, and `docs/rfc/0003-local-first-advisory-runtime.md`.

---

## One-paragraph verdict

This is a genuinely well-built codebase attached to a genuinely under-decided product. The
engineering discipline is high — clean functional modules, source anchoring threaded everywhere, a
schema-adapter boundary, a closed-vocabulary intent artifact with real runtime validation, strict
TypeScript, green build/lint/tests. But you have built the **two easy, deterministic ends of the
pipeline** (parse Markdown → surface artifact; validate a hand-authored intent artifact) and left
the **entire hard, uncertain middle** — grammar→intent normalization, glossary resolution, LLM
behavior, dispatch — unbuilt or as a toy. Meanwhile the controlling vision document still says the
product is a "Vite plugin" (it is not), and a ~50-term ontology plus a "locked" v0 vocabulary have
been frozen _before_ a single real spec has traveled the full path. The risk is not code quality.
The risk is **building a constitution for a country with no citizens yet**, and discovering the
constitution was wrong only after it is expensive to change.

## What is genuinely strong (keep doing this)

- **Determinism boundaries are well-conceived.** The "Surface Artifact is schema-owned and never
  mutated by the LLM; the accepted Intent Artifact is the second deterministic boundary; locks
  capture accepted choices" model (`CONTEXT.md` §Determinism) is the right spine for a system that
  mixes deterministic parsing with nondeterministic LLM help.
- **Schema-adapter pattern is real, not aspirational.** `src/schema/validate.ts` hides Valibot
  behind `parse`/`safeParse`; ADR-0001 documents the trade-off. Public code does not import Valibot.
- **The intent artifact validator is the most mature thing here and it is good.** Closed picklists
  for kinds/statuses/edges, `strictObject` rejecting unknown keys, and a custom `isRecord` check
  that _rejects concrete runtime resources_ (e.g. a `Date`) from semantic payloads
  (`src/intent/data.ts`, `src/intent/schema.ts`, tested in `test/intent/artifact.test.ts`). This is
  exactly the kind of invariant that protects the "no runtime handles in canonical artifacts" rule.
- **Source anchoring is threaded end to end.** Every block, fragment, and grammar node carries a
  `SourceReference`. The traceability promise is actually being honored in the data model.
- **The ubiquitous language is unusually coherent.** `CONTEXT.md` is better-written than most
  production design docs. The discipline of "_Avoid_:" counter-examples per term is excellent.
- **Tooling is honest.** Strict TS with `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`,
  `noPropertyAccessFromIndexSignature`; ESLint enforcing the stated style. Build/lint/test all green
  (24 tests pass).

## Top risks, ranked

| #   | Risk                                                                                         | Severity    | Where                              |
| --- | -------------------------------------------------------------------------------------------- | ----------- | ---------------------------------- |
| 1   | Product thesis & MVP scope are literally `TODO`                                              | 🔴 Critical | `01-strategic-risks.md`            |
| 2   | The high-value, high-uncertainty middle of the pipeline is empty; only the safe ends exist   | 🔴 Critical | `02-architecture-and-pipeline.md`  |
| 3   | Ontology/schema locked before behavior validated it ("schema-before-behavior")               | 🔴 Critical | `01`, `02`                         |
| 4   | Vision/code drift — `FUNDAMENTALS.md` says "Vite plugin"; reality is a CLI/lib               | 🟠 High     | `01-strategic-risks.md`            |
| 5   | Visitor framework over-designed vs. used (loader exists; nothing invokes a visitor)          | 🟠 High     | `02-architecture-and-pipeline.md`  |
| 6   | Core/consumer boundary already leaking (`DPS\|ASA\|DF` hardcoded in core)                    | 🟠 High     | `02`, `03`                         |
| 7   | DPS overfitting + sunk cost (70 glossary + 14 specs before core is proven)                   | 🟡 Medium   | `01-strategic-risks.md`            |
| 8   | Concrete code issues: cartesian grammar edges, dropped links, discovery boundary, schema dup | 🟡 Medium   | `03-code-findings.md`              |
| 9   | Runtime-dep weight & test strategy gaps                                                      | 🟢 Low–Med  | `04-dependencies-tooling-tests.md` |

## How to read this folder

- `01-strategic-risks.md` — the product/strategy grilling. Read this first.
- `02-architecture-and-pipeline.md` — the pipeline gap, the visitor gap, the boundary leak.
- `03-code-findings.md` — concrete, line-referenced code issues.
- `04-dependencies-tooling-tests.md` — deps, toolchain, and what the tests do/don't cover.
- `05-grilling-questions.md` — the question queue. This is where I want answers from you.

A note on `.feedback/` itself: it is not currently in `.gitignore`, so it will show as untracked.
Your call whether to ignore it or keep it as a reviewed artifact.
