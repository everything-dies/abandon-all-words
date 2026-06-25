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
  AdvisoryResult,
  AdvisoryProvider,
  AdvisoryProviderMeta,
  OllamaOptions,
} from "./types.js";

const path = "/api/chat";
const provider: AdvisoryProviderMeta = {
  name: "ollama",
  model: "llama3.1",
};
const defaultTimeoutMs = 30_000;
const localLimits = {
  alternatives: 2,
  glossary: 12,
  suggestions: 6,
};

export function ollama(options: OllamaOptions): AdvisoryProvider {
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
  readonly options: OllamaOptions;
}): Promise<AdvisoryResult> {
  return retry({
    attempt: () => once(input),
    retries: input.options.retries ?? 0,
  });
}

async function once(input: {
  readonly input: AdvisoryInput;
  readonly options: OllamaOptions;
}): Promise<AdvisoryResult> {
  const prompt = build(input.input, localLimits);
  const response = await request({
    fetch: transport(input.options),
    init: {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: input.options.model,
        messages: [
          {
            role: "system",
            content: prompt.developer,
          },
          {
            role: "user",
            content: `${prompt.user}\n\nReturn as JSON.`,
          },
        ],
        stream: false,
        format: schema,
        options: {
          num_predict: 2048,
          temperature: 0,
        },
      }),
    },
    provider: "ollama",
    timeoutMs: input.options.timeoutMs ?? defaultTimeoutMs,
    url: endpoint(input.options.baseUrl),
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
                provider: "ollama",
                status: response.value.status,
              })
            : unavailable({
                provider: "ollama",
                reason: "http-error",
                status: response.value.status,
              }),
      };
}

async function read(input: {
  readonly model: string;
  readonly response: Response;
}): Promise<AdvisoryResult> {
  const payload = await json({ provider: "ollama", response: input.response });

  if (!payload.ok) {
    return payload;
  }

  const text = content(payload.value);

  if (!text.ok) {
    return text;
  }

  const parsed = parseJson({ provider: "ollama", text: text.value });

  if (!parsed.ok) {
    return parsed;
  }

  const artifact = safeParse(parsed.value);

  return artifact.success
    ? {
        ok: true,
        value: stamp({
          artifact: artifact.output,
          name: "ollama",
          model: input.model,
        }),
      }
    : {
        ok: false,
        error: {
          kind: "schema-invalid",
          provider: "ollama",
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

function content(value: unknown): Result<string, AdvisoryError> {
  const record = asRecord(value);
  const message = asRecord(record["message"]);
  const messageContent = message["content"];

  return typeof messageContent === "string" && messageContent.length > 0
    ? {
        ok: true,
        value: messageContent,
      }
    : {
        ok: false,
        error: malformed({ provider: "ollama" }),
      };
}

function transport(options: OllamaOptions): AdvisoryFetch {
  return options.fetch ?? fetch;
}

function endpoint(baseUrl: string): string {
  return `${baseUrl.replace(/\/+$/u, "")}${path}`;
}

function asRecord(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}
