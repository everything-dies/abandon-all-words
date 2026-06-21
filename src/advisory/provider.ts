import { mock } from "./mock.js";
import { openai } from "./openai.js";
import type { AdvisoryProvider } from "./types.js";

type Options = {
  provider: string;
  apiKey?: string;
  model?: string;
};

const defaultModel = "gpt-5.5";

export function from(input: Options): AdvisoryProvider {
  switch (input.provider) {
    case "mock":
      return mock();
    case "openai":
      return openai({
        apiKey: requireApiKey(input.apiKey),
        model: input.model ?? defaultModel,
      });
    default:
      throw new Error(`Unknown advisory provider "${input.provider}".`);
  }
}

export function apiKey(): string | undefined {
  return process.env["AAW_OPENAI_API_KEY"] ?? process.env["OPENAI_API_KEY"];
}

export function model(): string {
  return process.env["AAW_OPENAI_MODEL"] ?? defaultModel;
}

function requireApiKey(value: string | undefined): string {
  if (value !== undefined && value.length > 0) {
    return value;
  }

  throw new Error("Set AAW_OPENAI_API_KEY or OPENAI_API_KEY to run the OpenAI advisory provider.");
}
