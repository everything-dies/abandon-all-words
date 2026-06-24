import { HttpResponse, http } from "msw";

import { binding, seedNetwork } from "../../../../../../src/execution/world.js";

export const deliveryFeeComponentsEndpoint = "https://aaw.local/api/dps/delivery-fee-components";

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

export function deliveryFeeComponentSeed(input: {
  name: string;
  type: "Delivery Fee" | "Flat Delivery Fee";
  value: string;
}) {
  return seedNetwork({
    description: `seed Delivery Fee component "${input.name}" through MSW`,
    handlers: [
      http.get(deliveryFeeComponentsEndpoint, () =>
        HttpResponse.json(
          {
            components: [
              {
                name: input.name,
                type: input.type,
                value: input.value,
              },
            ],
          },
          {
            headers: {
              "Access-Control-Allow-Origin": "*",
            },
          },
        ),
      ),
    ],
    trace: [`consumer: GET ${deliveryFeeComponentsEndpoint} -> Delivery Fee components`],
  });
}
