import {
  defaultBrowserHandlers,
  type BindingBundle,
  type BindingResolverInput,
} from "../../../src/execution/binding.js";

export const termIds = {
  automaticSchemeAssignment: "glossary/assignments/automatic-scheme-assignment.md",
  baseComponent: "glossary/core/base-component.md",
  component: "glossary/core/component.md",
  deliveryFee: "glossary/components/delivery-fee.md",
  priceScheme: "glossary/core/price-scheme.md",
} as const;

const selectors = {
  baseComponentName: { kind: "testId", value: "base-component-name" },
  chooseComponents: { kind: "testId", value: "choose-components" },
  chooseDeliveryFee: { kind: "testId", value: "choose-delivery-fee" },
  createComponent: { kind: "testId", value: "create-component" },
  deliveryFeeTable: { kind: "testId", value: "delivery-fee-table" },
  deliveryFeeValue: { kind: "testId", value: "delivery-fee-value" },
  flatDeliveryFee: { kind: "testId", value: "flat-delivery-fee" },
  openPriceSchemes: { kind: "testId", value: "open-price-schemes" },
  saveComment: { kind: "testId", value: "save-comment" },
  saveCommentSubmit: { kind: "testId", value: "save-comment-submit" },
  saveComponent: { kind: "testId", value: "save-component" },
  savedConfirmation: { kind: "testId", value: "saved-confirmation" },
} as const;

export const createFlatBinding: BindingBundle = {
  handlers: {
    ...defaultBrowserHandlers,
    assertion: {
      ...defaultBrowserHandlers.assertion,
      // PROVISIONAL EFFECT PROOF: this is not the public meaning of "provide".
      // It proves that a lowered effect can dispatch through the consumer binding.
      provide: {
        interaction: "assertText",
        roles: ["table"],
        value: "Delivery Fee",
      },
    },
  },
  resources: {
    terms: {
      [termIds.automaticSchemeAssignment]: {
        // PROVISIONAL ACTOR PROOF: this is not the public meaning of an actor.
        // It proves that a lowered effect can consume actor identity through the binding.
        navigation: selectors.chooseDeliveryFee,
      },
      [termIds.priceScheme]: {
        navigation: selectors.openPriceSchemes,
      },
      [termIds.component]: {
        create: selectors.createComponent,
        navigation: selectors.chooseComponents,
        save: selectors.saveComponent,
      },
      [termIds.baseComponent]: {
        field: selectors.baseComponentName,
      },
      [termIds.deliveryFee]: {
        navigation: selectors.chooseDeliveryFee,
        option: selectors.flatDeliveryFee,
        field: selectors.deliveryFeeValue,
        table: deliveryFeeTable,
      },
    },
    affordances: {
      saveCommentPrompt: {
        phrases: ["comment prompt", "save-comment prompt"],
        resources: {
          input: selectors.saveComment,
          submit: selectors.saveCommentSubmit,
        },
      },
      savedConfirmation: {
        phrases: ["saved confirmation"],
        resources: {
          status: {
            selector: selectors.savedConfirmation,
            value: "saved",
          },
        },
      },
    },
  },
};

function deliveryFeeTable(input: BindingResolverInput) {
  return input.value === undefined
    ? undefined
    : {
        selector: selectors.deliveryFeeTable,
      };
}
