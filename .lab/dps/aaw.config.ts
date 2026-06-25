import { defineConfig, msw, playwright } from "@aaw/aaw";

export default defineConfig({
  specs: "specs/price-schemes/components/delivery-fee/*.spec.md",
  glossary: "configured/glossary",
  bindings: "configured/bindings",
  drivers: {
    dom: playwright(),
    network: msw(),
  },
});
