import assert from "node:assert/strict";
import test from "node:test";

import { operations } from "../../src/index.js";

void test("exposes a closed operation vocabulary", () => {
  assert.equal(operations.vocabulary.length, operations.ids.length);
  assert.deepEqual(
    operations.vocabulary.map((item) => item.id),
    operations.ids,
  );
  assert.equal(operations.find({ id: "save" }).partialGroup, "persist");
});

void test("scans DPS workflow operations with stable operation ids", () => {
  const matches = operations.scan({
    text: [
      "Open Price Schemes.",
      "Choose Components.",
      "Create a new component.",
      "Save the component.",
    ].join(" "),
  });

  assert.deepEqual(
    matches.map((match) => [match.text, match.operationId]),
    [
      ["Open", "open"],
      ["Choose", "choose"],
      ["Create", "create"],
      ["Save", "save"],
    ],
  );
});

void test("keeps phrase forms as the longest operation match", () => {
  const matches = operations.scan({
    text: 'There is no Delivery Fee component named "Sample Flat DF".',
  });

  assert.deepEqual(
    matches.map((match) => [match.text, match.operationId]),
    [["There is no", "exist"]],
  );
});

void test("matches inflected forms without matching inside longer words", () => {
  const matches = operations.scan({
    text: "Saving a component succeeds, but savings reports are unrelated.",
  });

  assert.deepEqual(
    matches.map((match) => [match.text, match.operationId]),
    [
      ["Saving", "save"],
      ["succeeds", "succeed"],
    ],
  );
});

void test("groups near-equivalent display operations for partial scoring", () => {
  const matches = operations
    .scan({
      text: "A saved confirmation appears and Delivery Fee is shown.",
    })
    .filter((match) => match.partialGroup === "display");

  assert.deepEqual(
    matches.map((match) => [match.operationId, match.partialGroup]),
    [
      ["appear", "display"],
      ["show", "display"],
    ],
  );
});

void test("covers DPS domain resolution operations", () => {
  const matches = operations.scan({
    text: "The campaign overrides ASA, while empty slots fall through to lower assignments.",
  });

  assert.deepEqual(
    matches
      .filter((match) => ["fallback", "override"].includes(match.operationId))
      .map((match) => [match.text, match.operationId, match.partialGroup]),
    [
      ["overrides", "override", "replacement"],
      ["fall through", "fallback", "fallback"],
    ],
  );
});

void test("does not partial-group polarity opposites", () => {
  assert.notEqual(
    operations.find({ id: "fail" }).partialGroup,
    operations.find({ id: "succeed" }).partialGroup,
  );
  assert.notEqual(
    operations.find({ id: "check" }).partialGroup,
    operations.find({ id: "uncheck" }).partialGroup,
  );
  assert.notEqual(
    operations.find({ id: "preserve" }).partialGroup,
    operations.find({ id: "replace" }).partialGroup,
  );
});
