# Query API stress map

Fernando proposed five deliberately hard scenarios:

1. relational variant matrix;
2. inheritance-by-delta;
3. temporal/conditional/negative UI;
4. property-style invariants;
5. fuzzy/model-escalated resolution.

I captured the map at `.feedback/2026-06-24T-query-api-stress-map.md`.

My recommendation:

- do #1 + #2 next as one lab-only spike: relational variant matrix + copy/patch delta;
- defer temporal/property/fuzzy until the relational query layer exists.

Reason:

- p206 proved subject sets and filters;
- #1 extends that into table/row/cell addressing, cross-cell references, aggregation, and
  comparatives;
- #2 is the write-side optic over the same structure: clone another denotation and patch facets.

This is the next smallest stress that tells us whether the query API is becoming a real relational
language rather than a tree walker with filters.
