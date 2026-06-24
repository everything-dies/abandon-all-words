import { binding } from "../../../../../../src/execution/world.js";

export function deliveryFee() {
  return binding({
    head: "Delivery Fee",
    roles: {
      container: {
        selector: "[data-testid='delivery-fee-table']",
      },
    },
  });
}
