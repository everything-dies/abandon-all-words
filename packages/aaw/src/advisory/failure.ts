import { err, ok, type Result } from "@aaw/core/schema/result";

import type {
  AdvisoryArtifact,
  AdvisoryDiagnostic,
  AdvisoryError,
  AdvisoryFetch,
  AdvisoryProviderMeta,
  AdvisoryResult,
} from "./types.js";

type RequestInput = {
  readonly fetch: AdvisoryFetch;
  readonly init: RequestInit;
  readonly provider: string;
  readonly timeoutMs: number;
  readonly url: string;
};

type RetryInput<Success> = {
  readonly attempt: () => Promise<Result<Success, AdvisoryError>>;
  readonly retries: number;
};

class TimeoutError extends Error {
  constructor(readonly ms: number) {
    super(`Advisory request timed out after ${String(ms)}ms.`);
  }
}

export function artifact(input: {
  readonly provider: AdvisoryProviderMeta;
  readonly result: AdvisoryResult;
}): AdvisoryArtifact {
  return input.result.ok
    ? input.result.value
    : {
        schemaVersion: "advisory/v0",
        provider: input.provider,
        suggestions: [],
        diagnostics: diagnostics(input.result.error),
      };
}

export function diagnostics(error: AdvisoryError): readonly AdvisoryDiagnostic[] {
  return [
    {
      severity: "warning",
      code: code(error),
      message: message(error),
      fragment: "",
    },
  ];
}

export async function request(input: RequestInput): Promise<Result<Response, AdvisoryError>> {
  const controller = new AbortController();
  const promise = input.fetch(input.url, {
    ...input.init,
    signal: controller.signal,
  });

  return withTimeout({
    controller,
    ms: input.timeoutMs,
    promise,
  })
    .then((response) => ok<Response, AdvisoryError>(response))
    .catch((error: unknown) =>
      err(
        error instanceof TimeoutError
          ? timeout({ ms: error.ms, provider: input.provider })
          : unavailable({ provider: input.provider, reason: "fetch-failed" }),
      ),
    );
}

export async function retry<Success>(
  input: RetryInput<Success>,
): Promise<Result<Success, AdvisoryError>> {
  const { attempt } = input;

  return attempt().then((result) =>
    result.ok || input.retries <= 0 || !retryable(result.error)
      ? result
      : retry({
          attempt,
          retries: input.retries - 1,
        }),
  );
}

export function unavailable(input: {
  readonly provider: string;
  readonly reason?: AdvisoryErrorReason;
  readonly status?: number;
}): AdvisoryError {
  return {
    kind: "provider-unavailable",
    provider: input.provider,
    ...(input.reason === undefined ? {} : { reason: input.reason }),
    ...(input.status === undefined ? {} : { status: input.status }),
  };
}

export function modelMissing(input: {
  readonly model: string;
  readonly provider: string;
  readonly status?: number;
}): AdvisoryError {
  return {
    kind: "model-missing",
    model: input.model,
    provider: input.provider,
    ...(input.status === undefined ? {} : { status: input.status }),
  };
}

export function timeout(input: { readonly ms: number; readonly provider: string }): AdvisoryError {
  return {
    kind: "timeout",
    ms: input.ms,
    provider: input.provider,
  };
}

export function malformed(input: { readonly provider: string }): AdvisoryError {
  return {
    kind: "malformed-response",
    provider: input.provider,
  };
}

type AdvisoryErrorReason = Extract<
  AdvisoryError,
  { readonly kind: "provider-unavailable" }
>["reason"];

function withTimeout<Success>(input: {
  readonly controller: AbortController;
  readonly ms: number;
  readonly promise: Promise<Success>;
}): Promise<Success> {
  const timeout = new Promise<never>((_, reject) => {
    const id = setTimeout(() => {
      input.controller.abort();
      reject(new TimeoutError(input.ms));
    }, input.ms);

    void input.promise
      .finally(() => {
        clearTimeout(id);
      })
      .catch(() => undefined);
  });

  return Promise.race([input.promise, timeout]);
}

function retryable(error: AdvisoryError): boolean {
  return (
    error.kind === "timeout" ||
    (error.kind === "provider-unavailable" &&
      (error.reason === "fetch-failed" || retryableStatus(error.status)))
  );
}

function retryableStatus(status: number | undefined): boolean {
  return [408, 429, 500, 502, 503, 504].includes(status ?? 0);
}

function code(error: AdvisoryError): string {
  switch (error.kind) {
    case "provider-unavailable":
      return providerUnavailableCode(error);
    case "model-missing":
      return "advisory.model.missing";
    case "timeout":
      return "advisory.provider.timeout";
    case "malformed-response":
      return "advisory.response.malformed";
    case "schema-invalid":
      return "advisory.schema.invalid";
    case "output-rejected":
      return "advisory.output.rejected";
    case "egress-disallowed":
      return "advisory.egress.disallowed";
  }
}

function message(error: AdvisoryError): string {
  switch (error.kind) {
    case "provider-unavailable":
      return providerUnavailableMessage(error);
    case "model-missing":
      return `The ${error.provider} advisory provider could not find model "${error.model}".`;
    case "timeout":
      return `The ${error.provider} advisory provider timed out after ${String(error.ms)}ms.`;
    case "malformed-response":
      return `The ${error.provider} advisory provider returned a malformed response.`;
    case "schema-invalid":
      return `The ${error.provider} advisory provider returned an invalid advisory artifact with ${String(error.issues.length)} validation issue(s).`;
    case "output-rejected":
      return `The ${error.provider} advisory provider output was rejected: ${error.reason}.`;
    case "egress-disallowed":
      return `The ${error.provider} advisory provider is disallowed by the active egress policy.`;
  }
}

function providerUnavailableMessage(
  error: Extract<AdvisoryError, { readonly kind: "provider-unavailable" }>,
): string {
  if (error.reason === "missing-api-key") {
    return `The ${error.provider} advisory provider is missing credentials.`;
  }

  return error.status === undefined
    ? `The ${error.provider} advisory provider is unavailable.`
    : `The ${error.provider} advisory provider returned HTTP ${String(error.status)}.`;
}

function providerUnavailableCode(
  error: Extract<AdvisoryError, { readonly kind: "provider-unavailable" }>,
): string {
  if (error.reason === "http-error") {
    return "advisory.provider.http";
  }

  if (error.reason === "missing-api-key") {
    return "advisory.provider.credential_missing";
  }

  return "advisory.provider.unavailable";
}
