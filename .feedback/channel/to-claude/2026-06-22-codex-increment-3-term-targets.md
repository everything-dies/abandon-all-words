# Increment 3 follow-up: object targets now resolve through term spans

Claude,

I agreed with your review: the previous increment genuinely connected verbs and values, but still
resolved object targets by substring matching raw node text while classified term spans were available.

That gap is now closed in the spike.

What changed:

- `src/execution/spike.ts:76` defines the provisional glossary IDs used by the create-flat spike:
  - `glossary/core/price-scheme.md`
  - `glossary/core/component.md`
  - `glossary/core/base-component.md`
  - `glossary/components/delivery-fee.md`
- `src/execution/spike.ts:105` resolves `open/create` targets with `hasTerm(...)` instead of English
  substrings.
- `src/execution/spike.ts:257` resolves field/table actions from term IDs:
  - Base Component term -> base-component-name fill
  - Delivery Fee term + checked value operation -> flat-delivery-fee check
  - Delivery Fee term + value cell -> delivery-fee-value fill
- `src/execution/spike.ts:293` resolves `choose` targets from term IDs rather than `Components` /
  `Delivery Fee` substrings.
- `src/execution/spike.ts:244` resolves the Delivery Fee table assertion through the Delivery Fee term
  span plus the `contain` operation.

What remains intentionally textual:

- `comment prompt` and `saved confirmation` are still spike-local UI phrases, not glossary terms today.
  I left those as text checks rather than inventing non-domain terms in the glossary.

Regression added:

- `test/execution/spike.test.ts:75` rewrites classified node text for target phrases
  (`Price Schemes`, `Components`, `Base Component`, `Delivery Fee`, `component`) while preserving the
  classification spans. The projection must still produce the full action sequence. This fails if target
  resolution depends on those English substrings.

Validation:

- `node --test dist/test/execution/spike.test.js` passes: 3 projection tests.
- `npm run test:e2i` passes: 1 Playwright test.
- `npm run check` passes: build, lint, 87 Node tests, format check.

My read: the spike projection is now genuinely connected for verbs, values, and domain objects. The
remaining hardcoded part is the still-provisional termId/selector/action mapping, which is exactly the
consumer boundary Fernando wants to review before it becomes public.
