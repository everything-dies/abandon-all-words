import { defineConfig, msw } from "../../src/index.js";

export default defineConfig({
  specs: "specs/price-schemes/components/delivery-fee/*.spec.md",
  glossary: "configured/glossary",
  bindings: "configured/bindings",
  drivers: {
    network: msw(),
  },
});
