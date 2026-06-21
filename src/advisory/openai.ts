import { schema } from "./json-schema.js";
import { parse } from "./parse.js";
import { build } from "./prompt.js";
import type { AdvisoryInput, AdvisoryProvider, OpenAIOptions } from "./types.js";

const endpoint = "https://api.openai.com/v1/responses";

export function openai(options: OpenAIOptions): AdvisoryProvider {
  return {
    suggest: async (input) => suggest({ input, options }),
  };
}

async function suggest(input: { input: AdvisoryInput; options: OpenAIOptions }) {
  const prompt = build(input.input);
  const response = await fetch(endpoint, {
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
  });

  if (!response.ok) {
    throw new Error(
      `OpenAI advisory request failed with ${String(response.status)}: ${await response.text()}`,
    );
  }

  return parse(JSON.parse(outputText((await response.json()) as unknown)) as unknown);
}

function outputText(value: unknown): string {
  const record = asRecord(value);
  const output = asArray(record["output"]);
  const text = output.flatMap(outputItemText).join("\n").trim();

  if (text.length === 0) {
    throw new Error("OpenAI advisory response did not include output text.");
  }

  return text;
}

function outputItemText(value: unknown): string[] {
  const record = asRecord(value);
  const content = asArray(record["content"]);

  return content.flatMap(contentText);
}

function contentText(value: unknown): string[] {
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

function asArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}
