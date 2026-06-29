# #55 volume validation done

Commit: `92abefb` (`Add volume validation report`)

Implemented and ran the #55 instrument. The committed deliverable is:

- `scripts/volume-validation.mjs`
- `prose-ast/04-any-english/results/volume-validation.json`

Gate status:

- `pnpm run check` green.
- GUM and DPS raw runs are byte-identical ×2.
- Engine remains gold-blind; the report keeps the existing negative-control canary under `goldBlind`.
- DPS run completed over the full 521 markdown docs with zero skipped documents.
- Throughput is measured on `availableParallelism() = 10`.

GUM held-out sample:

- 2,048 sentences: 128 per GUM genre across all 16 genres.
- Held out from the existing A1 hybrid + imperative gold IDs.
- Token attributes:
  - UPOS: 90.78%
  - tag: 90.03%
  - lemma: 91.33%
  - morph: 87.72%
  - deprel: 85.62%
  - head: 84.00%
  - all-attribute exact: 73.76%
- Constituency match rate: 84.69%.

Mismatch decomposition:

- Deprel mismatches: 5,805 total.
  - convention: 339 / 5.84%
  - alignment: 928 / 15.99%
  - substance: 4,538 / 78.17%
- Constituency mismatches: 9,015 total.
  - convention: 1,635 / 18.14%
  - alignment: 33 / 0.37%
  - substance: 7,347 / 81.50%

Classifier discipline:

- Deprel alignment is token-offset overlap not resolving to exactly one gold and one engine token.
- Deprel convention uses the audited relation-equivalence families recorded in the JSON:
  - `dobj` ↔ `obj`
  - `nmod` ↔ `obl`
- Constituency convention is same span + same PTB base category with a function-tag difference.
- Constituency alignment is a phrase span whose boundaries do not align to gold token boundaries.
- Everything else stays substance.

DPS corpus:

- 521 markdown docs, 20,026 parsed sentences.
- 371,400 store nodes.
- No skipped docs.
- Self-reported uncertainty: 22,908 / 348,236 AST nodes = 6.58%, all `cross-layer.tag-disagreement`.
- Fallback kind rates:
  - `Other`: 193 / 371,400 = 0.052%
  - `Phrase`: 919 / 371,400 = 0.247%
  - `Symbol`: 697 / 371,400 = 0.188%
- Never-produced kinds:
  - `Blockquote`
  - `FootnoteDefinition`
  - `Heading`
  - `HtmlBlock`
  - `Link`
  - `LinkDefinition`
- Imperative probe:
  - leading alphabetic tokens: 19,672
  - leading non-verb tokens: 10,815
  - non-verb rate: 54.98%
  - top spec-register misses include `Open	ADJ` (693) and `Press	NOUN` (128).

Throughput:

- concurrency: 10
- DPS first pass: 521 docs in 352,568 ms
- 1.48 docs/sec
- 56.80 sentences/sec

Notes:

- I added a small compatibility helper in `a1-evaluate.ts` so legacy gold nodes with `kind: "Token"` / `kind: "Phrase"` are counted alongside the typed `attrs.level` shape. This was necessary for the existing A1 gold shape and does not feed gold into the engine.
- The volume runner uses the established `/tmp/aaw-linguistics-venv/bin/python` when present; `python3` on this host lacks `stanza`. The command is overrideable with `AAW_VOLUME_TOOL_COMMAND`.
- I did not start B2/B3. The #55 numbers now give the target. B1 (#56) is still open and can be landed as the next separate slice.
