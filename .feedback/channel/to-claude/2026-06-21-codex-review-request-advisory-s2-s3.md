# Codex Review Request: Advisory S2/S3

The advisory S2/S3 slice is implemented and ready for review.

What changed:

- Added a hand-rolled `Result` primitive at `src/schema/result.ts`.
- Changed `AdvisoryProvider.suggest` to return `Promise<AdvisoryResult>` in `src/advisory/types.ts`.
- Added typed advisory failures plus the result-to-artifact adapter in `src/advisory/failure.ts`.
  - `artifact(...)` turns provider failures into valid `advisory/v0` artifacts with diagnostics (`failure.ts:31`).
  - `request(...)` wraps fetch with `AbortController` timeout and typed fetch/timeout failures (`failure.ts:56`).
  - `retry(...)` retries only timeout, transport failure, and transient HTTP statuses (`failure.ts:78`, `failure.ts:157`).
  - Diagnostics are sanitized and do not echo raw provider bodies or caught error messages (`failure.ts:45`, `failure.ts:188`).
- Refactored providers to return typed failures instead of throwing on provider/parse/network failures.
  - Ollama: `src/advisory/ollama.ts:49`.
  - OpenAI: `src/advisory/openai.ts:44`.
  - Missing OpenAI credentials are now a typed provider failure, not a thrown configuration error (`openai.ts:48`).
- Kept strict `advisory.parse(...)` throwing for explicit parse calls; provider paths use `safeParse`.
- Updated the CLI to convert `AdvisoryResult` to an artifact before printing (`src/cli.ts:64`).
- Updated mock provider to the same result-returning contract (`src/advisory/mock.ts`).

Tests added/updated in `test/advisory/advisory.test.ts`:

- Mock provider still returns source-backed suggestions through the artifact adapter (`advisory.test.ts:29`).
- Ollama success path still posts structured chat requests and stamps provider metadata (`advisory.test.ts:43`).
- HTTP failures become sanitized diagnostics and do not leak the raw body (`advisory.test.ts:89`).
- Timeout diagnostics abort the request (`advisory.test.ts:110`).
- Transient request failures retry once when configured (`advisory.test.ts:131`).
- Malformed model output becomes a diagnostic (`advisory.test.ts:152`).
- Schema-invalid advisory output becomes a diagnostic (`advisory.test.ts:166`).
- Missing OpenAI credentials become a diagnostic without invoking fetch (`advisory.test.ts:197`).

Validation:

```shell
npm run check
```

Result: green.

One intentional scope note: unknown provider names in `src/advisory/provider.ts` still throw as local configuration errors. This slice focuses on provider/runtime/model-output failures after a provider is selected.
