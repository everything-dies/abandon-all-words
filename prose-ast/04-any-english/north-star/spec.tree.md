# North-star AST — structure illustration

> A digestible view of how the AST segments [`spec.md`](spec.md). **Not** all 520 nodes — a
> representative slice showing the *kinds* of segments and the cross-cutting structure. The full tree is
> [`spec.ast.json`](spec.ast.json) (520 nodes: 1 Document · 38 Sentence · 193 Phrase · 288 Token).

## The key thing to check against your mental model

**The node tree is only four levels deep:** `Document → Sentence → Phrase → Token`. Everything else —
**sections, list nesting, tables, cross-links, coref** — is carried as **attributes / bindings on the
sentence nodes (stand-off)**, *not* as extra node levels. So there are **no `Section` nodes, no
nested-list nodes, no `Table`/`Row` nodes** — a section is the `headingPath` attr, nesting is
`listItem.parentText`, a table is `attrs.table`, a cross-link is `attrs.links`. The diagram below uses
**solid edges = the node tree** and **dotted edges = attribute-bindings (references), not tree edges.**

```mermaid
flowchart TD
    Doc[["Document"]]

    %% Document's direct children are the 38 sentences (siblings). Section = an attr, not a node level.
    Doc --> A["Sentence · §Starting point<br/>'A Delivery Fee component named Control DF exists'"]
    Doc --> B["Sentence · §Steps<br/>'Click on Create New Experiment button'"]
    Doc --> C["Sentence · §Steps<br/>'Fill the initial fields'<br/>attrs.links = [→ §Initial fields]"]
    Doc --> D["Sentence · §Initial fields<br/>markdownKind: tableCell<br/>attrs.table.rowValues = {Name, Value}"]
    Doc --> E["Sentence · §Imported…<br/>'On the Control row:'"]
    Doc --> F["Sentence · §Imported…<br/>'Select … on Delivery fee field'<br/>attrs.listItem.parentText = 'On the Control row:'"]

    %% Linguistic depth lives UNDER a sentence (constituency phrases nesting tokens)
    B --> BP["Phrase · VP"]
    BP --> BV(["Token · Click<br/>VERB · deprel=root"])
    BP --> BN["Phrase · NP (obj)"]
    BN --> BNT(["Token · button<br/>NOUN · deprel=obj"])

    %% NER enrichment is a token attr
    A --> AENT(["Token · 'Control DF'<br/>attrs.entity.type (NER)"])

    %% Stand-off bindings (attributes, NOT tree edges):
    C -. "link binding<br/>(deterministic)" .-> D
    F -. "listItem parent<br/>(scope)" .-> E

    classDef sent fill:#fff8e1,stroke:#f9a825,color:#000;
    classDef ph fill:#e8f0fe,stroke:#4285f4,color:#000;
    classDef tok fill:#e6f4ea,stroke:#34a853,color:#000;
    class A,B,C,D,E,F sent;
    class BP,BN ph;
    class BV,BNT,AENT tok;
```

## How to read it

| Layer | In the tree as | Example |
|---|---|---|
| **Document** | the root node | the whole spec |
| **Sentence** | direct children of Document (flat) | each bullet / table cell / heading statement (38 of them) |
| **Phrase** | nested under a sentence (constituency) | `VP`, `NP (obj)` |
| **Token** | leaves | `Click` (VERB/root), `button` (NOUN/obj) |
| **Section** | `sentence.attrs.headingPath` (attr) | `…> Steps` |
| **List nesting** | `sentence.attrs.listItem.parentText` (attr) | `Select … ⊂ On the Control row:` |
| **Table** | `sentence.attrs.table` (attr: columns + rowValues) | `{Name: Experiment Name, Value: This_is_my_test_experiment}` |
| **Cross-link** | `sentence.attrs.links[].target` (binding → section) | `Fill the initial fields → §Initial fields` |
| **NER** | `token.attrs.entity.type` (attr) | a UI label / id tagged by NER |
| **Coref** | `node.attrs.refersTo` (binding → antecedent) | _(enrichment; see the evaluation)_ |

## The open design question

The structure is **flat-tree + rich stand-off attributes**, not a **deep structural tree** (no Section /
list / table nodes). The query API can absolutely reconstruct hierarchy from the attrs
(`headingPath`, `listItem.parentText`), but if your mental model expects to *traverse* sections and
nested lists as **nodes** (`section > subsection > item > item`), that's a different shape we'd design in.
This is the thing to react to.
