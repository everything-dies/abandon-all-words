import { intent } from "@aaw/aaw";
import { change } from "@aaw/aaw/change";

import assert from "node:assert/strict";
import test from "node:test";

type Fixture = {
  readonly schemaVersion: string;
  readonly groups: readonly FixtureGroup[];
  readonly intents: readonly FixtureIntent[];
  readonly edges: readonly FixtureEdge[];
  readonly diagnostics: readonly unknown[];
};

type FixtureGroup = {
  readonly id: string;
  readonly kind: string;
  readonly title?: string;
  readonly source: FixtureSource;
  readonly meta?: Record<string, unknown>;
};

type FixtureIntent = {
  readonly id: string;
  readonly kind: string;
  readonly status: string;
  readonly group?: string;
  readonly source: FixtureSource;
  readonly summary?: string;
  readonly payload: Record<string, unknown>;
  readonly meta?: Record<string, unknown>;
};

type FixtureEdge = {
  readonly id: string;
  readonly kind: string;
  readonly from: string;
  readonly to: string;
  readonly source: FixtureSource;
};

type FixtureSource = ReturnType<typeof source>;

void test("accepts a minimal v0 intent artifact", () => {
  const result = intent.safeParse(validArtifact());

  assert.equal(result.success, true);

  if (!result.success) {
    assert.fail("Expected the artifact to pass validation.");
  }

  assert.equal(result.output.schemaVersion, "intent/v0");
  assert.equal(result.output.intents[0]?.kind, "action");
  assert.equal(result.output.edges[0]?.kind, "after");
});

void test("exposes the locked v0 vocabulary", () => {
  assert.deepEqual(intent.kinds, ["setup", "action", "assertion", "capture", "wait"]);
  assert.deepEqual(intent.statuses, ["accepted", "partial", "unsupported", "ambiguous"]);
  assert.deepEqual(intent.edgeKinds, ["after", "requires", "waitsFor", "uses", "guards"]);
});

void test("rejects unknown top-level intent kinds", () => {
  const result = intent.safeParse(
    change(validArtifact(), {
      intents: {
        0: {
          kind: {
            $set: "network",
          },
        },
      },
    }),
  );

  assert.equal(result.success, false);
  assert.match(messages(result), /kind/);
});

void test("rejects unknown resolution statuses", () => {
  const result = intent.safeParse(
    change(validArtifact(), {
      intents: {
        0: {
          status: {
            $set: "resolved",
          },
        },
      },
    }),
  );

  assert.equal(result.success, false);
  assert.match(messages(result), /status/);
});

void test("rejects unknown dependency edge kinds", () => {
  const result = intent.safeParse(
    change(validArtifact(), {
      edges: {
        0: {
          kind: {
            $set: "blocks",
          },
        },
      },
    }),
  );

  assert.equal(result.success, false);
  assert.match(messages(result), /kind/);
});

void test("requires source anchors for groups, intents, and dependency edges", () => {
  const result = intent.safeParse(
    change(validArtifact(), {
      intents: {
        0: {
          source: {
            $unset: ["anchor"],
          },
        },
      },
    }),
  );

  assert.equal(result.success, false);
  assert.match(messages(result), /anchor/);
});

void test("rejects references to missing groups", () => {
  const result = intent.safeParse(
    change(validArtifact(), {
      intents: {
        0: {
          group: {
            $set: "missing-group",
          },
        },
      },
    }),
  );

  assert.equal(result.success, false);
  assert.match(messages(result), /missing-group/);
});

void test("rejects dependency edges pointing to missing intents", () => {
  const result = intent.safeParse(
    change(validArtifact(), {
      edges: {
        0: {
          to: {
            $set: "missing-intent",
          },
        },
      },
    }),
  );

  assert.equal(result.success, false);
  assert.match(messages(result), /missing-intent/);
});

void test("rejects duplicate ids inside artifact records", () => {
  const result = intent.safeParse(
    change(validArtifact(), {
      intents: {
        1: {
          id: {
            $set: "intent/open-price-schemes",
          },
        },
      },
    }),
  );

  assert.equal(result.success, false);
  assert.match(messages(result), /Duplicate id "intent\/open-price-schemes"/);
});

void test("rejects runtime resources in semantic metadata", () => {
  const result = intent.safeParse(
    change(validArtifact(), {
      intents: {
        0: {
          payload: {
            savedAt: {
              $set: new Date("2026-06-21T00:00:00.000Z"),
            },
          },
        },
      },
    }),
  );

  assert.equal(result.success, false);
  assert.match(messages(result), /semantic data/);
});

void test("throws formatted validation issues when parsing invalid artifacts", () => {
  assert.throws(
    () =>
      intent.parse(
        change(validArtifact(), {
          intents: {
            0: {
              kind: {
                $set: "network",
              },
            },
          },
        }),
      ),
    /intents\.0\.kind/,
  );
});

function messages(result: ReturnType<typeof intent.safeParse>): string {
  return result.success
    ? ""
    : result.issues
        .map((issue) => (issue.path.length > 0 ? `${issue.path}: ${issue.message}` : issue.message))
        .join("\n");
}

function validArtifact(): Fixture {
  return {
    schemaVersion: "intent/v0",
    groups: [
      {
        id: "scenario/create-delivery-fee",
        kind: "scenario",
        title: "Create a delivery fee",
        source: source("Create a delivery fee"),
        meta: {
          glossary: ["Delivery Fee", "Price Scheme"],
        },
      },
    ],
    intents: [
      {
        id: "intent/open-price-schemes",
        kind: "action",
        status: "accepted",
        group: "scenario/create-delivery-fee",
        source: source("Open Price Schemes"),
        summary: "Open the Price Schemes area.",
        payload: {
          action: "open",
          target: "Price Schemes",
        },
        meta: {
          confidence: 0.98,
        },
      },
      {
        id: "intent/see-delivery-fee",
        kind: "assertion",
        status: "accepted",
        group: "scenario/create-delivery-fee",
        source: source("I see Delivery Fee listed"),
        payload: {
          expectation: "visible",
          term: "Delivery Fee",
        },
      },
    ],
    edges: [
      {
        id: "edge/open-before-see",
        kind: "after",
        from: "intent/open-price-schemes",
        to: "intent/see-delivery-fee",
        source: source("I see Delivery Fee listed"),
      },
    ],
    diagnostics: [],
  };
}

function source(text: string) {
  return {
    text,
    anchor: {
      path: ".lab/dps/specs/price-schemes/components/delivery-fee/create-flat.spec.md",
      start: {
        line: 1,
        column: 1,
        offset: 0,
      },
      end: {
        line: 1,
        column: text.length + 1,
        offset: text.length,
      },
    },
  };
}
