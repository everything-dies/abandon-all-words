import { expect, test } from "@playwright/test";

import { runBoundaryVertical } from "../bindings/boundary-vertical.js";

test("boundary vertical resolves a consumer-owned selector through the core Playwright world", async ({
  page,
}) => {
  const result = await runBoundaryVertical({ page });

  expect(result.description).toBe('Delivery Fee.as("container").shows("Delivery Fee")');
});
