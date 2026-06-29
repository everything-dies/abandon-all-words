import { defineConfig, playwright } from "@aaw/aaw";

export default defineConfig({
  specs: "specs/price-schemes/components/delivery-fee/*.spec.md",
  glossary: "configured/orphan-glossary",
  bindings: "configured/bindings",
  drivers: {
    dom: playwright(),
  },
});
