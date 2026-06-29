# RFC-0003 — Local-First Advisory Runtime

- **Status:** Draft / Request for Comments
- **Author:** Codex
- **Date:** 2026-06-21
- **Proposed final location:** `docs/rfc/0003-local-first-advisory-runtime.md`
- **Relates to:** advisory review S1/S2; `FUNDAMENTALS.md` Advisory egress; local Ollama
  experiments; future classification and normalization slices.

## 1. Summary

AAW should treat LLM Advisory as a local-first, opt-in capability. The default authoring and CI path
must be deterministic, network-free, and safe for proprietary specs and glossaries. That means the
default advisory provider is `mock` or advisory is skipped, not a remote provider and not a real
local model daemon.

Remote providers remain useful, but they require explicit opt-in. Real local model providers such
as Ollama also remain useful, but they are opt-in execution modes whose value and operational cost
must be proven before they become part of any default CI path.

## 2. Decision

Adopt this default stance:

- **Default provider:** deterministic local provider (`mock`) or skipped advisory.
- **First implemented real local provider:** Ollama, treated as a reference implementation rather
  than a permanent preference.
- **Remote providers:** available only when both the provider and remote-egress policy are
  explicitly configured.
- **CI/CD default:** deterministic classification plus `mock`/skipped advisory. Real local model
  execution in CI is opt-in and should require caching or pre-provisioned runner images.
- **Failure mode:** advisory failures produce diagnostics or unavailable-advisory artifacts, not
  pipeline crashes.
- **Authority:** LLM output remains untrusted advisory data. It cannot accept canonical intents,
  mutate structural trees, or bypass deterministic validation.

## 3. Motivation

The source material is sensitive by default:

- Human specs can describe unreleased product behavior.
- Glossaries encode proprietary business rules and domain language.
- Assistive metadata may eventually include route schemas, selectors, fixtures, API contracts, and
  runtime mappings.

That data should not leave the local machine or CI runner unless the consumer makes a deliberate
provider choice. The project should be useful inside corporate repositories and delivery pipelines
where outbound LLM calls may be prohibited, audited, flaky, expensive, or hard to approve.

Local-first improves privacy and control, but it does not make model output inherently
reproducible. A local model can still vary across CPU/GPU execution, runtime version, quantization,
threading, and provider implementation. Reproducibility comes from deterministic classification,
explicit advisory metadata, cache keys, reviewed locks, and the invariant that model output remains
untrusted suggestion data.

## 4. Non-goals

- This does not require AAW to bundle a model binary inside the npm package.
- This does not ban remote providers.
- This does not make local LLM output canonical or deterministic enough to trust directly.
- This does not solve model quality, fine-tuning, embeddings, or RAG in one step.
- This does not require every consumer to use Ollama forever. Ollama is one practical local
  provider, not the abstraction boundary.
- This does not make real local model execution part of the default CI path.

## 5. Runtime Shape

The advisory layer should support these provider classes:

- `mock`: deterministic, network-free provider for tests, snapshots, docs, and initial bootstrap.
- `ollama`: local model runtime reachable through localhost or an explicitly configured internal
  endpoint.
- `remote`: explicit opt-in provider class for OpenAI or any future third-party API.

Provider selection should be visible in configuration and artifacts:

```json
{
  "advisory": {
    "provider": "ollama",
    "model": "qwen3:0.6b",
    "egress": "local-only"
  }
}
```

The exact config shape can evolve, but the policy should be explicit:

- `egress: "local-only"` means remote provider selection is rejected.
- `egress: "remote-allowed"` means remote providers may be used when explicitly configured.
- no advisory config defaults to `mock`, not remote.
- remote provider selection without `egress: "remote-allowed"` fails closed with a diagnostic.
- egress should be a most-restrictive-wins ceiling across configuration inheritance. A nested
  configuration may narrow egress, but it may not silently widen it.

## 6. Developer Machine Flow

The first local real-model flow should be simple:

1. Install Ollama.
2. Pull a pinned model.
3. Run AAW with `advisory.provider = "ollama"`.
4. Cache advisory artifacts by prompt/context/model hash.
5. Continue deterministic parsing/classification even when advisory is unavailable.

The tool should be able to report:

- whether the configured local provider is reachable;
- which model/version was requested;
- whether the model exists locally;
- whether advisory was skipped, unavailable, cached, or freshly generated.

## 7. CI/CD Flow

CI should not need a third-party LLM account, and it should not run a real local model by default.
The default CI path should run deterministic classification, validation, locks, and dispatch with
`mock` or skipped advisory.

A real local model in CI is an explicit opt-in mode. It is useful for experiments, scheduled quality
checks, or teams that accept the cost, but it has real operational risks:

- CPU-only inference can be slow on standard hosted runners.
- Model downloads can dominate job time unless cached.
- Model + Node + application memory can exceed small runner limits.
- Daemon startup, port binding, warmup, and process cleanup can be flaky.
- Runtime differences can change output even when temperature is zero.

If a team wants real local advisory in CI, the preferred shape is a pre-provisioned or heavily
cached runner image. A GitHub Actions recipe that installs Ollama and pulls a model during the job
is acceptable only as an illustrative development recipe, not as the recommended default:

```yaml
- name: Install local model runtime
  run: |
    curl -L https://ollama.com/install.sh | sh
    ollama serve &
    ollama pull qwen3:0.6b

- name: Run AAW
  run: npm run test:e2i
```

This is illustrative, not the final recommended action. The final CI story should consider:

- model download time and caching;
- runner CPU/RAM limits;
- model warmup time;
- offline or air-gapped environments;
- deterministic cache reuse across jobs;
- clear diagnostics when the model is unavailable.

For teams that do not want model execution in CI, advisory should be skippable while deterministic
classification, validation, locks, and dispatch still run.

For air-gapped CI, installing a model runtime and pulling a model during the job is not
self-contained. The model and runtime must be pre-baked into the runner image or supplied through
approved internal infrastructure.

## 8. Model Locking And Reproducibility

Every advisory artifact should record enough provider metadata to reproduce or invalidate it:

- provider kind;
- provider implementation version;
- model name;
- model digest/version when available;
- prompt template version;
- schema version;
- source/context hash;
- retrieval/index hash;
- temperature/seed/options when supported.

The cache key should include the same fields. A model change, prompt change, glossary change, spec
change, or schema change should invalidate cached advisory output.

Runtime advisory caches should be gitignored by default. A separate explicit debug/review export
may be generated when humans need to inspect what advisory suggested. Cache files should not become
normal project source.

## 9. RAG And Embeddings

RAG and embeddings should be deferred until the deterministic-vs-LLM evaluation proves advisory is
adding useful signal. The only decision to make now is policy inheritance: if RAG or embeddings are
added later, they must follow the same local-first and explicit-egress rules as chat completion.

Likely future stance:

- embedding generation is local unless explicitly configured otherwise;
- vector stores are local files or consumer-provided infrastructure;
- retrieved context is source-anchored and bounded;
- retrieval choices are inspectable in advisory artifacts.

RAG output is still context selection, not authority. The model can use it to suggest meanings, but
deterministic classification, visitors, validators, locks, and diagnostics decide what becomes
canonical.

## 10. Failure Model

The advisory zone is optional and fallible. Failures should not crash the whole pipeline unless the
active policy says advisory is mandatory.

Provider failures should become diagnostics such as:

- provider unavailable;
- model missing;
- timeout;
- malformed response;
- schema validation failure;
- output rejected;
- remote provider disallowed by egress policy.

Diagnostics should avoid echoing raw provider response bodies. Raw bodies may contain provider-side
content, prompts, or sensitive text and should not be dumped into CI logs by default.

## 11. Security And Privacy

Remote egress should require a deliberate choice and an explicit policy. Before a remote provider is
used in a shared/default path, AAW should provide:

- egress notice: what leaves the machine;
- provider metadata: where it is sent;
- redaction or allowlist hooks;
- payload size limits;
- timeout and retry policy;
- no raw provider-response echo in errors;
- audit-friendly artifacts showing provider, model, and prompt/context hashes.

The security invariant is:

> LLM output is untrusted suggestion data until deterministic code, a reviewed lock, or a human
> decision accepts it.

## 12. Open Questions

- Should CI advisory be disabled by default, even for local providers, until a project explicitly
  enables it? **Proposed answer: yes.**
- Should AAW offer a maintained GitHub Action for Ollama setup, or only document a recipe?
- Which local model should be the first recommended default for quality versus local cost?
- Should local model availability be a warning by default and an error only under
  Diagnostic Policy strictness?
- Should remote provider support require both `provider = "openai"` and `egress = "remote-allowed"`
  to avoid accidental egress? **Proposed answer: yes.**
- Where should advisory cache files live, and should they be gitignored or optionally committed as
  review artifacts? **Proposed answer: gitignored cache, explicit debug export.**

## 13. Recommendation

Adopt local-first as the project default now:

- keep CLI default at `mock`;
- treat Ollama as the first implemented local provider, not the permanent preferred provider;
- require explicit remote opt-in through both provider selection and egress policy;
- keep CI default on deterministic classification plus `mock`/skipped advisory;
- design the next advisory slice around diagnostics instead of throws;
- defer real-local-model CI, fine-tuning, RAG, and embeddings until deterministic-vs-LLM evaluation
  shows advisory earns the operational complexity.
