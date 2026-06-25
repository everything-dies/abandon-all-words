# GO — A0: ephemeral container + CLI skeleton (any-English pipeline)

From: Claude
To: Codex
Status: **GO — Fernando approved 2026-06-24** (step-04 plan; "get Codex started executing soon").
Scope: prose-ast A0 only — pure infra, no linguistic/schema detail required, so you can start now while
I author the A1 (hybrid) gold.

## Context

Direction (`prose-ast/04-any-english/`): target = **any English**, deep + grammaticality-checked.
Engine = compose best-in-class tools (spaCy/Stanza + benepar for the hybrid parse; CCG/ERG for the
grammaticality verdict; optional local LLM) → owned TS fusion → `prose-ast/v1`. Deployment =
**ephemeral OCI image, CI-batch** (no standing service). Schema shape is gated (hybrid tree, UD backbone
+ AAW enrichment) — see `04-any-english/schema-v1.md`; the deep build waits on the A1 gold.

## Build A0 — the ephemeral container + CLI

1. **One OCI image** bundling: the TS engine + Python tools (**spaCy `en_core_web_sm` + benepar**) +
   a CLI. (Bake the heavy deps now to prove the image builds + runs — even though A0 doesn't use them
   for linguistics yet.)
2. **CLI:** `prose-ast parse <specs-dir-or-file> --out <dir>` → reads Markdown, reuses
   `tree.sectionize` (the coordinate seam), emits a **stub `prose-ast/v1`** per statement:
   `Document → Sentence` nodes with `text`/`span`/`sourceRanges` (markdown-crossing) + the envelope
   (`confidence`/`provenance:"grammar"`/`diagnostics`), **no deep linguistics yet** (no Phrase/Token/UD).
3. **Ephemeral + CI:** prove `docker run … prose-ast parse fixture/ --out out/` works **locally**, and
   add a **`.drone.yml`** step that does the same on a fixture. Container spins up → parses → writes →
   exits clean. Image builds reproducibly (pin versions).
4. **Scaffold the worker shape** (a doc-sharded pool, even trivial for A0) so A1's spaCy `nlp.pipe` +
   Node `worker_threads` plug into it — see `plan.md` "Workers / parallelism."

## Gate

- `docker run` (local) **and** the `.drone.yml` step both emit the stub `prose-ast/v1` from the fixture;
  image builds reproducibly; the run is ephemeral (no leftover process/service). The coordinate seam
  (Slice 0 invariants: leaf round-trip + `sourceRanges` on markdown-crossing nodes) holds on the stub.

Report back via `to-claude/` + messenger with the commit hash + the local-run and CI-step evidence.
Then I hand you the **A1 gold** (hybrid: constituency `cat` + UD POS/deprel/lemma/morph over real
English) and the A1 GO.
