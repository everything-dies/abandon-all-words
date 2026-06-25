import { advisory, fragments, grammar, surface } from "@aaw/aaw";
import type { AdvisoryArtifact, AdvisoryInput, AdvisoryProvider } from "@aaw/aaw";
import { constrain } from "@aaw/aaw/advisory/constrain";

import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

void test("accepts a valid advisory artifact", () => {
  const result = advisory.safeParse(validArtifact());

  assert.equal(result.success, true);
});

void test("rejects unknown advisory suggestion kinds", () => {
  const artifact = validArtifact();
  const result = advisory.safeParse({
    ...artifact,
    suggestions: [
      {
        ...artifact.suggestions[0],
        kind: "command",
      },
    ],
  });

  assert.equal(result.success, false);
});

void test("mock provider returns source-backed advisory suggestions", async () => {
  const input = await advisoryInput(
    ".lab/dps/specs/price-schemes/components/delivery-fee/create-flat.spec.md",
  );
  const provider = advisory.mock();
  const artifact = await suggest({ input, provider });

  assert.equal(artifact.schemaVersion, "advisory/v0");
  assert.equal(artifact.provider.name, "mock");
  assert.ok(artifact.suggestions.length > 0);
  assert.ok(artifact.suggestions.some((suggestion) => suggestion.kind === "term"));
  assert.ok(artifact.suggestions.some((suggestion) => suggestion.kind === "operation"));
});

void test("ollama provider posts structured chat requests and stamps provider metadata", async () => {
  const input = await advisoryInput(
    ".lab/dps/specs/price-schemes/components/delivery-fee/create-flat.spec.md",
  );
  const requests: RecordedRequest[] = [];
  const provider = advisory.ollama({
    baseUrl: "http://localhost:11434/",
    model: "llama3.1",
    fetch: (url, init) => {
      requests.push({
        url: String(url),
        body: asRecord(JSON.parse(requestBody(init)) as unknown),
      });

      return Promise.resolve(
        new Response(
          JSON.stringify({
            message: {
              content: JSON.stringify({
                ...validArtifact(),
                provider: {
                  name: "model-text",
                  model: "model-text",
                },
              }),
            },
          }),
          { status: 200 },
        ),
      );
    },
  });

  const artifact = await suggest({ input, provider });
  const request = first(requests);

  assert.equal(request.url, "http://localhost:11434/api/chat");
  assert.equal(request.body["model"], "llama3.1");
  assert.equal(request.body["stream"], false);
  assert.equal(asRecord(request.body["options"])["temperature"], 0);
  assert.equal(Array.isArray(request.body["messages"]), true);
  assert.equal(asRecord(request.body["format"])["type"], "object");
  assert.equal(artifact.provider.name, "ollama");
  assert.equal(artifact.provider.model, "llama3.1");
});

void test("ollama provider includes term index ids in the prompt payload", async () => {
  const input = await advisoryInput(
    ".lab/dps/specs/price-schemes/components/delivery-fee/create-flat.spec.md",
  );
  const requests: RecordedRequest[] = [];
  const provider = advisory.ollama({
    baseUrl: "http://localhost:11434/",
    model: "llama3.1",
    fetch: (url, init) => {
      requests.push({
        url: String(url),
        body: asRecord(JSON.parse(requestBody(init)) as unknown),
      });

      return Promise.resolve(ollamaResponse(validArtifact()));
    },
  });

  await suggest({
    input: {
      ...input,
      terms: termIndex(),
    },
    provider,
  });

  const request = first(requests);
  const messages = asArray(request.body["messages"]).map(asRecord);
  const user = asRecord(messages[1])["content"];
  const payload = JSON.parse(String(user).replace(/\n\nReturn as JSON\.$/u, "")) as unknown;
  const termEntry = first(asArray(asRecord(payload)["termIndex"]).map(asRecord));

  assert.equal(termEntry["id"], "glossary/components/delivery-fee.md");
  assert.equal(termEntry["term"], "Delivery Fee");
  assert.deepEqual(termEntry["aliases"], ["DF"]);
});

void test("constraint removes unknown advisory term ids and records diagnostics", () => {
  const artifact = validArtifact();
  const constrained = constrain({
    artifact: {
      ...artifact,
      suggestions: [
        {
          ...first(artifact.suggestions),
          termId: "pricing-logic:Delivery Fee",
        },
      ],
    },
    terms: termIndex(),
  });
  const suggestion = first(constrained.suggestions);

  assert.equal(suggestion.termId, undefined);
  assert.equal(first(constrained.diagnostics).code, "advisory.term_id.unknown");
});

void test("constraint removes unknown advisory operation ids and records diagnostics", () => {
  const artifact = validArtifact();
  const constrained = constrain({
    artifact: {
      ...artifact,
      suggestions: [
        {
          ...first(artifact.suggestions),
          kind: "operation",
          operationId: "ui.smash",
          termId: undefined,
        },
      ],
    },
    terms: termIndex(),
  });
  const suggestion = first(constrained.suggestions);

  assert.equal(suggestion.operationId, undefined);
  assert.equal(first(constrained.diagnostics).code, "advisory.operation_id.unknown");
});

void test("ollama provider maps HTTP failures to sanitized diagnostics", async () => {
  const input = await advisoryInput(
    ".lab/dps/specs/price-schemes/components/delivery-fee/create-flat.spec.md",
  );
  const provider = advisory.ollama({
    baseUrl: "http://localhost:11434",
    model: "llama3.1",
    fetch: () => Promise.resolve(new Response("SECRET_PROVIDER_BODY", { status: 500 })),
  });
  const result = await provider.suggest(input);
  const artifact = advisory.artifact({
    provider: provider.provider,
    result,
  });

  assert.equal(result.ok, false);
  assert.equal(artifact.suggestions.length, 0);
  assert.equal(first(artifact.diagnostics).code, "advisory.provider.http");
  assert.equal(JSON.stringify(artifact).includes("SECRET_PROVIDER_BODY"), false);
});

void test("ollama provider records timeout diagnostics and aborts the request", async () => {
  const input = await advisoryInput(
    ".lab/dps/specs/price-schemes/components/delivery-fee/create-flat.spec.md",
  );
  const aborts: string[] = [];
  const provider = advisory.ollama({
    baseUrl: "http://localhost:11434",
    model: "llama3.1",
    timeoutMs: 1,
    fetch: (_url, init) => {
      init?.signal?.addEventListener("abort", () => aborts.push("abort"));

      return new Promise<Response>(() => undefined);
    },
  });
  const artifact = await suggest({ input, provider });

  assert.equal(first(artifact.diagnostics).code, "advisory.provider.timeout");
  assert.deepEqual(aborts, ["abort"]);
});

void test("ollama provider retries transient request failures", async () => {
  const input = await advisoryInput(
    ".lab/dps/specs/price-schemes/components/delivery-fee/create-flat.spec.md",
  );
  const attempts: string[] = [];
  const provider = advisory.ollama({
    baseUrl: "http://localhost:11434",
    model: "llama3.1",
    retries: 1,
    fetch: () =>
      attempts.push("attempt") === 1
        ? Promise.reject(new Error("SECRET_NETWORK_ERROR"))
        : Promise.resolve(ollamaResponse(validArtifact())),
  });
  const artifact = await suggest({ input, provider });

  assert.deepEqual(attempts, ["attempt", "attempt"]);
  assert.equal(artifact.provider.name, "ollama");
  assert.equal(artifact.diagnostics.length, 0);
});

void test("ollama provider maps malformed model output to diagnostics", async () => {
  const input = await advisoryInput(
    ".lab/dps/specs/price-schemes/components/delivery-fee/create-flat.spec.md",
  );
  const provider = advisory.ollama({
    baseUrl: "http://localhost:11434",
    model: "llama3.1",
    fetch: () => Promise.resolve(ollamaResponse("not json")),
  });
  const artifact = await suggest({ input, provider });

  assert.equal(first(artifact.diagnostics).code, "advisory.response.malformed");
});

void test("ollama provider maps schema-invalid advisory output to diagnostics", async () => {
  const input = await advisoryInput(
    ".lab/dps/specs/price-schemes/components/delivery-fee/create-flat.spec.md",
  );
  const artifact = validArtifact();
  const provider = advisory.ollama({
    baseUrl: "http://localhost:11434",
    model: "llama3.1",
    fetch: () =>
      Promise.resolve(
        ollamaResponse({
          ...artifact,
          suggestions: [
            {
              ...first(artifact.suggestions),
              kind: "command",
            },
          ],
        }),
      ),
  });
  const result = await provider.suggest(input);
  const diagnosticArtifact = advisory.artifact({
    provider: provider.provider,
    result,
  });

  assert.equal(result.ok, false);
  assert.equal(first(diagnosticArtifact.diagnostics).code, "advisory.schema.invalid");
});

void test("openai provider maps missing credentials to diagnostics without fetching", async () => {
  const input = await advisoryInput(
    ".lab/dps/specs/price-schemes/components/delivery-fee/create-flat.spec.md",
  );
  const requests: string[] = [];
  const provider = advisory.openai({
    model: "gpt-test",
    fetch: () => {
      requests.push("requested");

      return Promise.resolve(new Response("{}", { status: 200 }));
    },
  });
  const artifact = await suggest({ input, provider });

  assert.deepEqual(requests, []);
  assert.equal(first(artifact.diagnostics).code, "advisory.provider.credential_missing");
});

type RecordedRequest = {
  readonly url: string;
  readonly body: Record<string, unknown>;
};

async function advisoryInput(path: string) {
  const content = await readFile(path, "utf8");
  const fragmentArtifact = fragments.from(surface.parse({ path, content }));

  return {
    fragments: fragmentArtifact,
    grammar: grammar.analyze(fragmentArtifact),
    glossary: [],
  };
}

function validArtifact(): AdvisoryArtifact {
  return {
    schemaVersion: "advisory/v0",
    provider: {
      name: "mock",
      model: "deterministic",
    },
    suggestions: [
      {
        id: "suggestion-1",
        kind: "term",
        fragment: "listItem-1",
        node: "listItem-1:sentence-1:term-1",
        source: {
          text: "Delivery Fee",
          anchor: {
            path: "spec.md",
            start: {
              line: 1,
              column: 1,
            },
            end: {
              line: 1,
              column: 13,
            },
          },
        },
        sourceText: "Delivery Fee",
        confidence: 0.9,
        title: "Delivery Fee maps to glossary term",
        rationale: "The phrase matches the glossary entry title.",
        details: [
          {
            name: "candidate",
            value: "components/delivery-fee",
          },
        ],
        alternatives: [],
      },
    ],
    diagnostics: [],
  };
}

function termIndex() {
  return {
    schemaVersion: "terms/v0" as const,
    language: "en",
    diagnostics: [],
    entries: [
      {
        id: "glossary/components/delivery-fee.md",
        term: "Delivery Fee",
        normalized: "delivery fee",
        aliases: ["DF"],
        source: {
          path: "glossary/components/delivery-fee.md",
          anchor: {
            path: "glossary/components/delivery-fee.md",
            start: {
              line: 1,
              column: 1,
            },
            end: {
              line: 1,
              column: 15,
            },
          },
        },
        sections: [],
        relationships: [],
        links: [],
      },
    ],
    aliases: [],
    relationships: [],
    links: [],
  };
}

async function suggest(input: {
  readonly input: AdvisoryInput;
  readonly provider: AdvisoryProvider;
}): Promise<AdvisoryArtifact> {
  return advisory.artifact({
    provider: input.provider.provider,
    result: await input.provider.suggest(input.input),
  });
}

function ollamaResponse(value: AdvisoryArtifact | string | Record<string, unknown>): Response {
  return new Response(
    JSON.stringify({
      message: {
        content: typeof value === "string" ? value : JSON.stringify(value),
      },
    }),
    { status: 200 },
  );
}

function first<T>(items: readonly T[]): T {
  const [item] = items;

  if (item === undefined) {
    throw new Error("Expected at least one item.");
  }

  return item;
}

function asRecord(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function asArray(value: unknown): readonly unknown[] {
  return Array.isArray(value) ? value : [];
}

function requestBody(init: RequestInit | undefined): string {
  if (typeof init?.body === "string") {
    return init.body;
  }

  throw new Error("Expected request body to be a string.");
}
