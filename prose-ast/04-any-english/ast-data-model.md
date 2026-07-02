# prose-ast — AST data model & query surface (DESIGN, for Fernando's gate)

> The normalized, queryable element model that the enrichment layer (A1.5) and the consumer query API
> build to. Reframes [`a1.5-enrichment-taxonomy.md`](a1.5-enrichment-taxonomy.md) away from Playwright
> toward **rich meta for any visitor**. Consumer-surface shape is Fernando's to gate.

> **Status (2026-07-02): navigation projection, not parser-truth surface.** The rich fusion
> `Document` is the canonical parser output. `AstStore` is the normalized traversal/index surface.
> Move-1 parity is deferred: tree attrs use `pos`/`tag`/`morph` and per-sentence token ids (`t1`);
> store attrs use `upos`/`xpos`/`feats` and namespaced ids (`s1:t1`). Typed dependency edges exist
> on the tree; the store still exposes dependency via attrs/indexes.

## 1. The model — a queryable element tree ("a DOM for prose")

Every fragment is an **element**; a parent element composes its children (the function-tree:
each node is a function of its children, the root is the document evaluated). A consumer **queries and
traverses** the tree — selects fragments by their meaning, walks up/down the genealogy, and acts.
Precedent: the DOM + jQuery, CSS selectors, XPath, and for code tree-sitter / ast-grep / Semgrep. The
new part is **what you match on**: not `tag`/`class`, but semantic role, speech-act, modality, entity,
discourse relation, markdown context.

## 2. Normalized store — references, never duplicated values (Redux/normalizr style)

```
{ root: NodeId, nodes: { [id]: Node }, indexes: { … } }
```

- **Every node is stored exactly once** in `nodes`. The tree and all cross-links are **id references**,
  never embedded copies. Order lives in the `children` array (ids only).
- A `Node`: `{ id, kind, attrs, children: NodeId[], parent: NodeId | null, args?, refersTo? }`. The
  function-call children are **role-keyed id refs** (`args: { subject: id, object: id }`); coref is an
  id ref (`refersTo: id`). An entity mentioned 40× is **one node + 40 refs**, never 40 copies.
- **Indexes** (synthetic, for O(1) query): `byKind`, `byAttr` (e.g. `byAttr.semRole.agent = [ids]`), so
  selectors are lookups and genealogy matches just walk `parent` ids — no re-walking from the root.
- **Storage is ids; access is live nodes.** Normalization is a _storage_ concern (one copy, no
  duplication). The query/traverse API **hydrates**: `element.parentNode`, `element.children[0]`,
  `element.refersTo` hand back the **actual node object** (the id resolved through the store behind a
  getter/proxy), DOM-style — the consumer never touches a raw id. Same split the DOM itself has (live
  `Node` on the surface, an internal table underneath) and Redux/Apollo (normalized cache, denormalized
  reads). Upshot: the same node is reachable by reference, key, position, or selector, but stored once.

## 3. Organic vs synthetic — the clean seam

- **Organic** (the `attrs`): **only ever lifted from the real parsers** — Stanza, benepar, NER, coref,
  SRL, RST, the markdown layer. Never invented. If a parser didn't produce it, it's absent or an honest
  `unknown`.
- **Synthetic** (ours to create freely): the **navigation** (`parent`/`children`/`siblings`/`ancestors`/
  `closest`), the **`byId` store + indexes**, and the **human-friendly aliases**. These are structure
  and ergonomics, not data — and since navigation is just id refs, it's free to add and store.
- **Lossless — we strip nothing.** Each node keeps the full set of fields its parser emits as curated
  `attrs` (technical name + human alias), **plus** a verbatim `raw` passthrough of the untouched lib
  record. A token therefore carries ~15–25 curated fields (`upos`/`xpos`, the whole UD `feats`
  morphology bundle, `head`/`deprel`/`deps`, `ner`, offsets/`misc`…), phrases carry the constituency
  labels + nesting, sentences carry sentiment/etc. Anything not yet surfaced as a first-class attribute
  stays in `raw`, ready to promote — meta is never dropped on the floor.

## 4. Attribute vocabulary — technical + human name, each with its source

| Axis | technical → human | source parser |
|---|---|---|
| **Identity** | `kind`; `upos`→`is` (`VERB`→`verb`); `cat`→`is` (`NP`→`noun-phrase`); `lemma`; `entity.type` (`DATE`); `speechAct`→(command/statement/question); `mood` | Stanza/benepar; NER; mood+punct |
| **Role** | `deprel`→`role` (`nsubj`→`subject`, `obj`→`object`); `func` (`SBJ`/`TMP`/`LOC`); `semRole` (`agent`/`patient`/`instrument`); `discourseRole` (`cause`/`contrast`/`condition`) | Stanza UD; fn-tags; PropBank/VerbNet/FrameNet; RST |
| **Modifiers** | `polarity`; `modality` (`can`/`must`/`should`); `Tense`/`Aspect`; `Number`/`Definite`; `refersTo`; `punctFunction` | morph; coref; punctuation |
| **Context/coords** | `headingPath`; `markdownKind` (list/quote/code/emphasis/link); `span`/`sourceRanges`; sibling-index/depth | the markdown layer; the seam |

## 5. Query / traverse surface (the consumer surface — Fernando gates the ergonomics)

- **Select** by property/selector: `select("[semRole=agent]")`, `select("command verb[lemma=open]")`.
- **Traverse** axes: `.children()`, `.find(sel)`, `.parent()`, `.ancestors()`, `.closest(sel)`,
  `.siblings()`.
- **Reach** by key (`.subject`, `.object`) or position (`.eq(0)`, `.first()`).
- **Match up the genealogy**: `.closest('section[heading~="Verify"]')` — this fragment *in the context
  of* an ancestor.

## 6. Sample — synthetically fabricated (illustrates the SHAPE, not real parser output)

Document: `## Verify` then `Open the Reports page. Confirm it loads.`

```jsonc
{
  "root": "n1",
  "nodes": {
    "n1": { "id": "n1", "kind": "Document", "attrs": {}, "children": ["n2"], "parent": null },
    "n2": { "id": "n2", "kind": "Section",
            "attrs": { "markdownKind": "section", "heading": "Verify", "level": 2 },
            "children": ["s1", "s2"], "parent": "n1" },

    "s1": { "id": "s1", "kind": "Sentence",
            "attrs": { "speechAct": "directive", "is": "command", "mood": "Imp", "polarity": "Pos",
                       "headingPath": ["Verify"], "span": { "start": 10, "end": 31 } },
            "args": { "action": "t_open", "object": "np1" },          // role-keyed id refs
            "children": ["t_open", "np1", "p1"], "parent": "n2" },
    "t_open": { "id": "t_open", "kind": "Token", "children": [], "parent": "s1",
                "attrs": { "text": "Open", "lemma": "open",
                           "upos": "VERB", "is": "verb", "xpos": "VB",        // universal + PTB POS (+human)
                           "feats": { "VerbForm": "Inf", "Mood": "Imp" },     // full UD morphology bundle
                           "head": 0, "deprel": "root", "role": "action", "deps": "0:root",
                           "ner": "O", "span": { "start": 10, "end": 14 },
                           "misc": { "SpaceAfter": "Yes" } },
                "raw": { /* untouched Stanza Word + benepar leaf, verbatim — strip nothing */ } },
    "np1": { "id": "np1", "kind": "Phrase",
             "attrs": { "cat": "NP", "is": "noun-phrase", "deprel": "obj", "role": "object" },
             "children": ["t_the", "t_reports", "t_page"], "parent": "s1" },
    // t_the / t_reports / t_page / p1 ("." ) elided for brevity

    "s2": { "id": "s2", "kind": "Sentence",
            "attrs": { "speechAct": "directive", "is": "command", "mood": "Imp", "headingPath": ["Verify"] },
            "args": { "action": "t_confirm", "object": "cl1" },
            "children": ["t_confirm", "cl1", "p2"], "parent": "n2" },
    "t_it": { "id": "t_it", "kind": "Token",
              "attrs": { "text": "it", "lemma": "it", "upos": "PRON", "is": "pronoun",
                         "deprel": "nsubj", "role": "subject",
                         "refersTo": "np1" } }            // COREF → one id ref, not a copy of "the Reports page"
    // t_confirm / cl1 ("it loads") / t_loads / p2 elided
  },
  "indexes": {                                            // synthetic, for fast query
    "byKind": { "Sentence": ["s1", "s2"], "Token": ["t_open", "t_it", "…"] },
    "byAttr": { "speechAct": { "directive": ["s1", "s2"] }, "is": { "verb": ["t_open", "…"] } }
  }
}
```

A visitor then writes: `select('[is=command]')` → for each, `.args.object` (or `[role=object]`); or
`select('[refersTo]')` to walk coref; or `select('sentence').closest('section[heading="Verify"]')`.

## 7. Scale — size is fine; watch document-level enrichment

Normalization keeps the store **linear in the document** (one node per token/phrase/sentence + id
links), and references kill the duplication that would otherwise blow it up (coref chains especially) —
a ~50-page doc is a low-single-MB store. The real scale risk is **not** the data structure: it's the
**document-level** enrichment compute — coref and RST need the _whole_ document at once (they can't
shard per-sentence the way parsing can), and coref cost grows with mentions. That's a parse-time/cost
concern for the batch + cache tier, not a node-size one.

## Open for Fernando

- The **query/traverse API ergonomics** (selector syntax, the shortcuts, keyed-vs-positional) — yours.
- The **technical→human alias mapping** (which idiomatic names) — yours when you want; no preference noted.
- Which enrichment sources to wire **first** (NER + coref are the high-value, well-resourced ones).
