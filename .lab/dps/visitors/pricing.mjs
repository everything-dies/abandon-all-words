export const vocabulary = {
  terms(context) {
    return {
      source: context.meta?.source,
      values: [
        "Automatic Scheme Assignment",
        "Campaign",
        "Component Override",
        "Delivery Fee",
        "Partial Experiment",
        "Zero Component",
      ],
    };
  },
  relationships(context) {
    return context.methods?.relationships?.(["falls back to", "overrides", "filled by"]) ?? [];
  },
};

export const normalize = {
  setup(context) {
    return context.methods?.match?.([
      "exists",
      "does not exist",
      "is expected to succeed",
      "fails first then succeeds",
    ]);
  },
  assertions(context) {
    return context.methods?.match?.(["contains", "uses", "is filled by", "is not filled by"]);
  },
};

export const dispatch = {
  handlers(context) {
    return context.methods?.bind?.(["playwright", "msw", "fixtures"]);
  },
};
