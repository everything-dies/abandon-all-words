import { constrain } from "./constrain.js";
import { mock } from "./mock.js";
import { ollama } from "./ollama.js";
import { openai } from "./openai.js";
import type { AdvisoryProvider } from "./types.js";

type Options = {
  readonly baseUrl?: string;
  readonly provider: string;
  readonly apiKey?: string;
  readonly model?: string;
  readonly retries?: number;
  readonly timeoutMs?: number;
};

const defaultOllamaBaseUrl = "http://localhost:11434";
const defaultOllamaModel = "llama3.1";
const defaultOpenAIModel = "gpt-5.5";

export function from(input: Options): AdvisoryProvider {
  switch (input.provider) {
    case "mock":
      return constrained(mock());
    case "ollama":
      return constrained(
        ollama({
          baseUrl: input.baseUrl ?? baseUrl(),
          model: input.model ?? model({ provider: "ollama" }),
          ...(input.retries === undefined ? {} : { retries: input.retries }),
          ...(input.timeoutMs === undefined ? {} : { timeoutMs: input.timeoutMs }),
        }),
      );
    case "openai":
      return constrained(
        openai({
          model: input.model ?? model({ provider: "openai" }),
          ...(input.apiKey === undefined ? {} : { apiKey: input.apiKey }),
          ...(input.retries === undefined ? {} : { retries: input.retries }),
          ...(input.timeoutMs === undefined ? {} : { timeoutMs: input.timeoutMs }),
        }),
      );
    default:
      throw new Error(`Unknown advisory provider "${input.provider}".`);
  }
}

function constrained(provider: AdvisoryProvider): AdvisoryProvider {
  return {
    provider: provider.provider,
    suggest: (input) =>
      provider.suggest(input).then((result) =>
        result.ok
          ? {
              ok: true,
              value: constrain({
                artifact: result.value,
                ...(input.terms === undefined ? {} : { terms: input.terms }),
              }),
            }
          : result,
      ),
  };
}

export function apiKey(): string | undefined {
  return process.env["AAW_OPENAI_API_KEY"] ?? process.env["OPENAI_API_KEY"];
}

export function baseUrl(): string {
  return process.env["AAW_OLLAMA_BASE_URL"] ?? defaultOllamaBaseUrl;
}

export function model(input: { readonly provider?: string } = {}): string {
  switch (input.provider) {
    case "mock":
      return "deterministic";
    case "ollama":
      return process.env["AAW_OLLAMA_MODEL"] ?? defaultOllamaModel;
    case "openai":
    default:
      return process.env["AAW_OPENAI_MODEL"] ?? defaultOpenAIModel;
  }
}
