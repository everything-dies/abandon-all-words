# Use Valibot For Runtime Schema Validation

AAW uses Valibot for v0 runtime schema validation, hidden behind an internal schema adapter, because
its modular function-based API, small bundle profile, and type inference fit the library's style and
future Vite/editor use cases better than a chain-heavy validator. Zod remains a reasonable
alternative with a larger ecosystem, but the current validation surface is narrow and should avoid
coupling the rest of the codebase directly to any one schema library.
