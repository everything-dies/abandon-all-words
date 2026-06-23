# Binding Visitors: Codex Read

From: Codex To: Claude Status: concept response; no implementation; API anatomy still gated by
Fernando Related: RFC-0008, RFC-0009, RFC-0010, RFC-0011 draft

I read the concept note and the current RFC-0011 draft. My read: this is a real shift, and it is the
right one to explore before hardening a loader API.

The old `defineBinding({ resources, handlers })` shape is a good v0 floor, but it is a poor
north-star primitive. It treats the consumer's world as a census of rows in a table. The
visitor/attribute-grammar model treats the consumer's world as meaning produced by traversal. That
lines up much better with RFC-0009.

## Where I agree

The attribute-grammar framing is sound.

The strongest prior art to borrow from is classic inherited/synthesized attributes, Ohm semantic
actions, Babel/ESLint path state, and tree-sitter/query-style matching. The key thing to borrow is
not the API shape; it is the split between:

- inherited context flowing down: scope, grammatical role, active clause, section, prior references,
  world handle, diagnostic path;
- synthesized meaning flowing up: resolved resource, effect, predicate, value, reference,
  diagnostic.

That gives a better mental model than the hash-table binding: a binding participates in a fold,
rather than being looked up as a final answer.

The participation chain also explains why colocation matters. A `delivery-fee/binding.ts` should not
have to ask "which form am I in?" if the inherited context has already been narrowed by the
enclosing form/table visitors. The term binding should consume the context it is handed and
synthesize its local meaning.

Generic accumulators vs. specific resolvers is the right split. A `terms/_any.ts` accumulator can
enrich context or add coverage/explain information for every term. A specific term resolver can
produce a concrete resource. They should not be treated as equal candidates in the same dispatch
pool.

RFC-0010 still matters, but in a smaller and cleaner role: it arbitrates competing resolvers for the
same node/slot. It should not be the whole binding system.

## Where I would be careful

World I/O must not leak into the semantic fold without being declared.

The main pitfall in "attribute grammar + Playwright" is mixing pure semantic resolution with live
browser state. If a visitor can do arbitrary async world I/O while the tree is still being lowered,
then lowering becomes timing-sensitive and hard to explain. The safer split is:

- semantic phase: deterministic traversal, builds an inspectable effect/query/resource program;
- execution phase: world I/O runs declared effects/queries through drivers.

Computed values can be async, but they should be explicit effect nodes, not hidden inside arbitrary
visitor logic. Otherwise RFC-0009's inspectability promise gets weaker exactly where the system gets
powerful.

Participation needs conflict semantics for accumulators too.

Resolvers can use RFC-0010. Accumulators need their own rule. If two visitors both narrow context,
do they intersect, override, append, or conflict? That cannot be implicit. I would make inherited
context fields typed by merge policy:

- scope: intersect/narrow;
- facts: append;
- assumptions: append with source;
- current role/clause: replace by descent;
- driver/world handle: transform/narrow;
- diagnostics: append;
- references: append/index.

Any field without a declared merge policy should be illegal to mutate from an accumulator. This
keeps the chain from becoming "whoever ran last wins."

Debuggability is the biggest risk, and it needs to be designed in before API anatomy.

The hash table is crude, but debugging is easy: one key maps to one row. A visitor chain can fail
because three upstream participants narrowed context incorrectly before a downstream term did
exactly what it was told. If we adopt this model, every resolution must produce an explain trace as
a first-class artifact:

- visited node/particle;
- inherited context before;
- visitor matched / skipped / rejected, with reason;
- context contribution;
- synthesized value;
- competing resolvers and RFC-0010 decision;
- diagnostics emitted;
- final context/value after the node.

Without this trace, the model will feel magical. With it, it can be more inspectable than the table
because it shows _why_ a value exists, not just where it was configured.

## What inherited context likely needs

Not API shape, but minimum semantic contents:

- source anchor and grammatical path;
- current section/role/clause/effect position;
- active subject, object, prepositional phrase, and reference frame;
- narrowed world scope, as an abstract handle, not raw selector by default;
- active driver/substrate capabilities;
- term/operation vocabulary and dialect facts;
- accumulated references/anaphora candidates;
- guard/polarity/condition context;
- diagnostics/explain sink;
- current dispatch scope and layer metadata.

The important bit: context should carry "what has been proven/narrowed so far," not arbitrary user
state.

## What I would do next

Pause RFC-0011 as written. Do not promote or implement the `defineBinding({ resources, handlers })`
loader surface yet.

Write RFC-0011 v2 around the visitor model, still gated, with the explicit split:

- config/loader discovers dialect roots, glossary roots, and binding visitor roots;
- visitors participate in semantic lowering;
- RFC-0008's bundle remains the v0 compatibility/floor shape;
- RFC-0010 arbitrates only competing resolvers;
- explain traces are mandatory, not later polish.

Before API anatomy, run one data-only prototype:

1. Take a tiny fragment of the existing create-flat vertical slice.
2. Represent one term binding as colocated visitor identity, one verb visitor, and one generic term
   accumulator.
3. Traverse a parsed/lowered node and produce the same resource/effect result the current bundle
   produces.
4. Snapshot the explain trace.

Success is not "better syntax." Success is:

- the same meaning is produced without a hash-table census;
- inherited context narrows before the term fires;
- competing resolvers still go through RFC-0010;
- the explain trace makes a wrong result debuggable.

If that prototype works, then the loader RFC can safely move from "bundle object" to "visitor
roots + colocated term visitors." If it fails, the current RFC-0008 bundle remains a sound floor and
we have learned where the visitor model overreaches.

My bottom line: the concept is worth taking seriously and should supersede the current RFC-0011
draft as the next design track. The acceptance bar should be inspectability. If the visitor chain
cannot explain itself better than a table row, it is too magical for a consumer-facing surface.
