# Living Strategy: Gherkin-to-Playwright UI Health Pipeline

Version 0.1 — baseline document prepared for non-linear feedback and appendices

Date: 2026-05-26

## Persistence model

This is a living document. Future concerns can be captured in Appendix A, integrated into the relevant section, and recorded in the change log. The purpose is to support non-linear review without losing unresolved topics.

## Executive verdict

The concept is strong, but the safer architecture is not free-form natural language directly translated into Playwright. The safer model is a constrained, versioned, business-facing DSL:

```text
Gherkin text
  -> parsed feature/scenario/step structure
  -> normalized canonical intent
  -> validated execution plan
  -> deterministic Playwright actions
  -> health signal + traces + ownership metadata
```

The system succeeds if non-technical people write inside a controlled language with autocomplete, linting, examples, and fast feedback.

## Core recommendation

Build a spec compiler and health orchestration platform, not a natural-language-to-Playwright macro system.

## Principles

- Constrained language over arbitrary English.
- Domain actions over UI click scripts.
- Fixtures over test dependencies.
- Parallel health tiers over one giant sequential loop.
- Tags and manifests over folder-order semantics.
- Compile-time validation over runtime guessing.
- Traceable failures over pass/fail noise.

## Appendices

### Appendix A. Feedback and concern register

| ID | Status | Concern | Category | Touched sections | Resolution / next integration | Notes |
|---|---|---|---|---|---|---|
| C-001 | Open | Baseline document created from the initial strategic response. | Document process | All | Seed concern register. | No user concern has been added yet. |

### Appendix B. Open decision register

| ID | Decision needed | Current recommendation | Status |
|---|---|---|---|
| D-001 | Who owns execution: Cucumber-JS or Playwright Test? | Prefer Playwright Test as execution engine for scale. | Open |
| D-002 | How constrained should the authoring language be? | Constrained DSL with synonym normalization. | Open |
| D-003 | How should ordered journeys be represented? | Rare explicit DAG or single scenario journey. | Open |
| D-004 | How should fixtures be created and cleaned up? | Fixture services with TTL and isolated scenario state. | Open |
| D-005 | Where should selector/domain catalogs live? | Versioned repository catalog close to tests. | Open |
| D-006 | How are duplicate and near-duplicate specs managed? | Spec linter and duplicate detector. | Open |

### Appendix C. Change log

| Version | Date | Change summary | Changed sections | Reason |
|---|---|---|---|---|
| 0.1 | 2026-05-26 | Created baseline living document and appendices for non-linear feedback. | All; Appendices A-C | User asked to persist the document. |
