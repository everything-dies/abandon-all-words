import type { Result } from "@aaw/core/schema/result";

import { malformed, modelMissing, request, retry, unavailable } from "./failure.js";
import { schema } from "./json-schema.js";
import { stamp } from "./metadata.js";
import { safeParse } from "./parse.js";
import { build } from "./prompt.js";
import type {
  AdvisoryError,
  AdvisoryFetch,
  AdvisoryInput,
  AdvisoryProvider,
  AdvisoryProviderMeta,
  AdvisoryResult,
  OpenAIOptions,
} from "./types.js";

const endpoint = "https://api.openai.com/v1/responses";
const provider: AdvisoryProviderMeta = {
  name: "openai",
  model: "gpt-5.5",
};
const defaultTimeoutMs = 30_000;

export function openai(options: OpenAIOptions): AdvisoryProvider {
  return {
    provider: {
      ...provider,
      model: options.model,
    },
    suggest: async (input) => suggest({ input, options }),
  };
}

async function suggest(input: {
  readonly input: AdvisoryInput;
  readonly options: OpenAIOptions;
}): Promise<AdvisoryResult> {
  return retry({
    attempt: () => once(input),
    retries: input.options.retries ?? 0,
  });
}

async function once(input: {
  readonly input: AdvisoryInput;
  readonly options: OpenAIOptions;
}): Promise<AdvisoryResult> {
  if (input.options.apiKey === undefined || input.options.apiKey.length === 0) {
    return {
      ok: false,
      error: unavailable({
        provider: "openai",
        reason: "missing-api-key",
      }),
    };
  }

  const prompt = build(input.input);
  const response = await request({
    fetch: transport(input.options),
    init: {
      method: "POST",
      headers: {
        Authorization: `Bearer ${input.options.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: input.options.model,
        input: [
          {
            role: "developer",
            content: prompt.developer,
          },
          {
            role: "user",
            content: prompt.user,
          },
        ],
        store: false,
        text: {
          format: {
            type: "json_schema",
            name: "aaw_advisory_v0",
            strict: true,
            schema,
          },
        },
      }),
    },
    provider: "openai",
    timeoutMs: input.options.timeoutMs ?? defaultTimeoutMs,
    url: endpoint,
  });

  if (!response.ok) {
    return response;
  }

  return response.value.ok
    ? read({ model: input.options.model, response: response.value })
    : {
        ok: false,
        error:
          response.value.status === 404
            ? modelMissing({
                model: input.options.model,
                provider: "openai",
                status: response.value.status,
              })
            : unavailable({
                provider: "openai",
                reason: "http-error",
                status: response.value.status,
              }),
      };
}

async function read(input: {
  readonly model: string;
  readonly response: Response;
}): Promise<AdvisoryResult> {
  const payload = await json({ provider: "openai", response: input.response });

  if (!payload.ok) {
    return payload;
  }

  const text = outputText(payload.value);

  if (!text.ok) {
    return text;
  }

  const parsed = parseJson({ provider: "openai", text: text.value });

  if (!parsed.ok) {
    return parsed;
  }

  const artifact = safeParse(parsed.value);

  return artifact.success
    ? {
        ok: true,
        value: stamp({
          artifact: artifact.output,
          name: "openai",
          model: input.model,
        }),
      }
    : {
        ok: false,
        error: {
          kind: "schema-invalid",
          provider: "openai",
          issues: artifact.issues,
        },
      };
}

async function json(input: {
  readonly provider: string;
  readonly response: Response;
}): Promise<Result<unknown, AdvisoryError>> {
  return input.response
    .json()
    .then((value: unknown) => ({
      ok: true as const,
      value,
    }))
    .catch(() => ({
      ok: false as const,
      error: malformed({ provider: input.provider }),
    }));
}

function parseJson(input: {
  readonly provider: string;
  readonly text: string;
}): Result<unknown, AdvisoryError> {
  try {
    return {
      ok: true,
      value: JSON.parse(input.text) as unknown,
    };
  } catch {
    return {
      ok: false,
      error: malformed({ provider: input.provider }),
    };
  }
}

function outputText(value: unknown): Result<string, AdvisoryError> {
  const record = asRecord(value);
  const output = asArray(record["output"]);
  const text = output.flatMap(outputItemText).join("\n").trim();

  return text.length > 0
    ? {
        ok: true,
        value: text,
      }
    : {
        ok: false,
        error: malformed({ provider: "openai" }),
      };
}

function outputItemText(value: unknown): readonly string[] {
  const record = asRecord(value);
  const content = asArray(record["content"]);

  return content.flatMap(contentText);
}

function contentText(value: unknown): readonly string[] {
  const record = asRecord(value);

  return record["type"] === "output_text" && typeof record["text"] === "string"
    ? [record["text"]]
    : [];
}

function asRecord(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function asArray(value: unknown): readonly unknown[] {
  return Array.isArray(value) ? value : [];
}

function transport(options: OpenAIOptions): AdvisoryFetch {
  return options.fetch ?? fetch;
}
