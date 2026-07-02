# #89 ERG/CCG grammar-coverage probe done

Commit: `a223693` (`Measure ERG CCG coverage probe`)
Issue: #89
Artifact: `prose-ast/04-any-english/results/erg-ccg-coverage-probe.json`

## Result

ERG is no longer the 84.8%-unknown story on ordinary edited English, but it is not a clean
imperative arbiter either.

- Test set: 286 ordinary edited GUM A1-hybrid sentences, stratified across genres after filtering
  headings/fragments/gold imperatives; plus 15 OOD imperative-leading cases from the arbiter bakeoff;
  plus `Open the file.`
- ERG/ACE ordinary coverage-with-verdict: `261/286 = 91.26%`.
- ERG/ACE unknown on ordinary edited English: `25/286 = 8.74%`.
- ERG/ACE deterministic: byte-identical stdout x2.
- ERG/ACE `Open the file.` litmus: parsed as `SF: comm`, `_open_v*`, no `_open_n*` reading.
- ERG/ACE OOD imperative-leading set: parsed `14/15`, but leading-verb licensed only `9/15 = 60%`.
  The hard misses include `Pipette`, `Jack`, `Torque`, and DPS-style `Open Validate` /
  `Open Components` / `Open Price Schemes`.
- CCG/depccg: skipped/install-blocked. A network-enabled isolated `/tmp` install reached
  `depccg==2.0.3.2`, but on macOS arm64/Python 3.9 the dependency path goes through
  `allennlp -> transformers<4.21 -> tokenizers==0.12.1`; that requires an old source build before
  an executable parser is available. I did not fake a CCG number.

## ERG Diagnosis

- Host-native ACE is unavailable here: cached ACE is a Linux x86-64 ELF binary and this host is
  Darwin arm64.
- The previous Docker path without UTF-8 locale can crash immediately with:
  `multibyte decoding failed ... "Fjøllstaven"`.
- With `LANG=C.UTF-8` / `LC_ALL=C.UTF-8` and no per-sentence timeout, ACE completes the ordinary
  probe in one batch. So the prior A2 84.8% unknown was not good evidence about ordinary-English
  ERG coverage; it mixed CoLA adversarial pairs with a brittle Docker locale/timeout setup.

## Read

The deep-grammar arbiter path is not falsified by coverage. ERG clears the ordinary-English coverage
bar and the simple imperative litmus. But the OOD imperative-leading set is mixed at 60%
leading-verb licensing, so this is promising but not a clean arbiter pass.

No schema/default/training changes were made. `pnpm check` is green.
