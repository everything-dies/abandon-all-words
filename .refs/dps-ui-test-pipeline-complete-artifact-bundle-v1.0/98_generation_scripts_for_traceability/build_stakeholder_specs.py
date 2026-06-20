from pathlib import Path
import json, re, shutil, zipfile, csv
from datetime import datetime, timezone

SRC = Path('/mnt/data/dps-ui-specs-from-user-manual-v0.1')
MANIFEST = json.loads((SRC/'manifest.json').read_text(encoding='utf-8'))['entries']
OUT = Path('/mnt/data/dps-human-written-spec-samples-v0.2')
ZIP = Path('/mnt/data/dps-human-written-spec-samples-v0.2.zip')
LATEST = Path('/mnt/data/dps-human-written-spec-samples-latest.zip')

if OUT.exists(): shutil.rmtree(OUT)
OUT.mkdir(parents=True)

# ---------- parsing ----------
def section(text, heading):
    pat = rf"^## {re.escape(heading)}\s*$"
    lines = text.splitlines()
    start=None
    for i,l in enumerate(lines):
        if re.match(pat, l):
            start=i+1; break
    if start is None: return ''
    end=len(lines)
    for j in range(start, len(lines)):
        if lines[j].startswith('## '):
            end=j; break
    return '\n'.join(lines[start:end]).strip()

def bullets(sec):
    out=[]
    for l in sec.splitlines():
        l=l.strip()
        if l.startswith('- '): out.append(l[2:].strip())
    return out

def para(sec):
    # first non-empty non-bullet paragraph
    for block in re.split(r'\n\s*\n', sec):
        block=block.strip()
        if block and not block.startswith('-'):
            return re.sub(r'\s+', ' ', block)
    return ''

def clean(s):
    for a,b in {'“':'"','”':'"','‘':"'",'’':"'",'–':'-','—':'-','\ufb01':'fi','\ufb02':'fl','\u00a0':' '}.items():
        s=s.replace(a,b)
    s=re.sub(r'\s+', ' ', s).strip()
    return s

def sentence(s):
    s=clean(s)
    if not s: return ''
    if not s.endswith(('.', '?', '!', ':')):
        s += '.'
    return s

def canonical_line_key(s):
    s=clean(s).lower()
    s=s.replace('\"','').replace('"','').replace("'",'')
    s=re.sub(r'^(press|click|open|choose|select) ', lambda m: {'press':'open ', 'click':'open ', 'choose':'open ', 'select':'open ', 'open':'open '}[m.group(1)], s)
    s=re.sub(r'[^a-z0-9]+',' ',s).strip()
    # Collapse common exact navigation concepts.
    for phrase in ['open price schemes','open components','open validate','open campaigns','open subscriptions']:
        if s == phrase:
            return phrase
    return s

def slug_sample(title):
    t = re.sub(r'\([^)]*\)', '', title)
    t = re.sub(r'[^A-Za-z0-9]+', ' ', t).strip()
    words = [w for w in t.split() if w.lower() not in {'create','configure','rule','component','type','case','assignments','dps','the','a','an'}]
    return ' '.join(words[:5]) or 'Sample Record'

def normalize_step(step, title):
    s=clean(step)
    # Deterministic sample values that look human-written.
    sample = slug_sample(title)
    replacements = [
        (r'^Set a meaningful Base Component Name$', f'Fill "Base Component Name" with a unique value like "Sample {sample}".'),
        (r'^Set a meaningful Component Name$', f'Fill "Component Name" with a unique value like "Sample {sample}".'),
        (r'^Set a meaningful Assignment Name$', f'Fill "Assignment Name" with a unique value like "Sample {sample}".'),
        (r'^Set a meaningful Assignment Rule Name$', f'Fill "Assignment Rule Name" with a unique value like "Sample {sample}".'),
        (r'^Set a meaningful Campaign Name$', f'Fill "Campaign Name" with a unique value like "Sample {sample}".'),
        (r'^Set a meaningful Subscription Rule Name$', f'Fill "Subscription Rule Name" with a unique value like "Sample {sample}".'),
        (r'^Set a meaningful Experiment Name$', f'Fill "Experiment Name" with a unique value like "Sample {sample}".'),
        (r'^Set a meaningful Override Rule Name$', f'Fill "Override Rule Name" with a unique value like "Sample {sample}".'),
        (r'^Define an Experiment Hypothesis$', 'Fill "Experiment Hypothesis" with a short explanation of what this experiment should prove.'),
        (r'^Select Drive Distance \(Kilometers\) or Drive Time \(Minutes\).*', 'Select either "Drive Distance (Kilometers)" or "Drive Time (Minutes)" for this sample.'),
        (r'^Input Drive Distance or Drive Time thresholds.*', 'Fill at least one distance or time threshold and the matching Delivery Fee.'),
        (r'^Click Add More Intervals.*', 'Add another interval when the story needs more threshold rows.'),
        (r'^Click Remove to take off unwanted thresholds$', 'Remove an interval when the story covers deleting an unwanted threshold.'),
        (r'^Set the Delivery Fee$', 'Fill "Delivery Fee" with a valid amount like "2.50".'),
        (r'^Input a Minimum Order Value$', 'Fill "Minimum Order Value" with a valid amount like "10.00".'),
        (r'^Input a Flat Minimum Order Value$', 'Fill "Flat Minimum Order Value" with a valid amount like "10.00".'),
        (r'^Set the desired Service Fee value$', 'Fill "Service Fee" with a valid amount like "1.00".'),
        (r'^Set the desired Priority Fee$', 'Fill "Priority Fee" with a valid amount like "1.50".'),
        (r'^Set the desired Saver Fee$', 'Fill "Saver Fee" with a valid amount like "0.50".'),
        (r'^Set the desired Logistics Fee value$', 'Fill "Logistics Fee" with a valid amount like "1.25".'),
        (r'^Save the component configuration$', 'Save the component configuration.'),
        (r'^Save the automatic assignment$', 'Save the automatic assignment.'),
        (r'^Save the subscription rule$', 'Save the subscription rule.'),
        (r'^Save the campaign$', 'Save the campaign.'),
        (r'^Save the experiment$', 'Save the experiment.'),
        (r'^Request access when the information is correct$', 'Request access when the information is correct.'),
        (r'^Open the Service Desk application access request form$', 'Open the Service Desk application access request form.'),
        (r'^Continue from the welcome page$', 'Press "Continue" on the welcome page.'),
        (r'^Start the attributes step so namespaces can be selected$', 'Press "Start" in the Attributes step.'),
        (r'^Search for "Dynamic Pricing Service \(logistics-dynamic-pricing\)"$', 'Search for "Dynamic Pricing Service (logistics-dynamic-pricing)".'),
    ]
    for pat, repl in replacements:
        if re.match(pat, s, re.I):
            return repl
    # Quote common buttons/tab names in simple ways without overdoing it.
    s = re.sub(r'^Select ([A-Za-z][A-Za-z ]+)$', lambda m: f'Choose "{m.group(1).strip()}".', s)
    s = re.sub(r"^Click [\"']?([^\"'.]+)[\"']?\.?$", lambda m: f'Press "{m.group(1).strip()}".', s)
    if s.lower().startswith('wait for the save comment prompt') or s.lower().startswith('wait for the save-comment prompt'):
        return 'The save-comment prompt should appear.'
    return sentence(s)

def prelude_for(path, title):
    p=path.lower()
    t=title.lower()
    lines=[]
    if '/external/access-request/' in p:
        lines.append('For this case only, use the external access-request wizard instead of the DPS Dashboard.')
    elif 'src/logged/dps/access/' in p and 'entity-selection' not in p:
        lines.append('Use a logged-in Ops Portal user.')
    elif 'src/logged/dps/' in p:
        lines.append('Start from the DPS Dashboard with a logged-in user.')
        lines.append('Use staging and an active Global Entity unless this case explicitly says otherwise.')
    if 'price-schemes/components' in p:
        lines.extend(['Open "Price Schemes".', 'Open "Components".'])
        if 'delivery-fee' in p: lines.append('Choose "Delivery Fee".')
        elif 'minimum-order-value' in p: lines.append('Choose "Minimum Order Value".')
        elif 'fleet-delay' in p: lines.append('Choose "Fleet Delay".')
        elif 'basket-value' in p: lines.append('Choose "Basket Value".')
        elif 'service-fee' in p: lines.append('Choose "Service Fee".')
        elif 'priority-fee' in p: lines.append('Choose "Priority Fee".')
        elif 'saver-fee' in p: lines.append('Choose "Saver Fee".')
        elif 'bad-weather' in p: lines.append('Choose "Bad Weather Surcharge".')
        elif 'long-distance' in p: lines.append('Choose "Long Distance Fee".')
        elif 'payment-method' in p: lines.append('Choose "Payment Method Fee".')
        elif 'logistics-fee' in p: lines.append('Choose "Logistics Fee".')
    elif 'assignments/automatic-assignment' in p:
        lines.append('Open "Automatic Assignments".')
    elif 'assignments/component-overrides' in p:
        lines.append('Open "Automatic Assignments" and choose "Component Overrides".')
    elif 'assignments/subscriptions' in p:
        lines.append('Open "Subscriptions".')
    elif 'assignments/campaigns' in p:
        lines.append('Open "Campaigns".')
    elif 'assignments/experiments/standard' in p:
        lines.extend(['Open "Experiments".', 'Choose "Standard Experiments".'])
    elif 'assignments/experiments/incentive' in p:
        lines.extend(['Open "Experiments".', 'Choose "Incentive Experiments".'])
    elif 'assignments/experiments/subscriber' in p:
        lines.extend(['Open "Experiments".', 'Choose "Subscriber Experiments".'])
    elif 'assignments/experiments/switchback' in p:
        lines.extend(['Open "Experiments".', 'Choose the Switchback testing flow.'])
    elif 'assignments/experiments/multi-armed-bandit' in p:
        lines.extend(['Open "Experiments".', 'Open an experiment that supports Multi-Armed Bandit settings.'])
    elif 'validate/vendors' in p:
        lines.extend(['Open "Validate".', 'Choose "Vendors".'])
    elif 'validate/validator' in p:
        lines.extend(['Open "Validate".', 'Choose "Validator".'])
    # Remove duplicates while preserving order, ignoring quotes/punctuation.
    out=[]; seen=set()
    for l in lines:
        k=canonical_line_key(l)
        if k not in seen:
            out.append(l); seen.add(k)
    return out

def intent_from_old(text):
    m=re.search(r'Intent candidate: `([^`]+)`', text)
    return m.group(1) if m else ''

def strip_intro_step(steps):
    # Remove generic sentence from old generator.
    return [s for s in steps if not s.lower().startswith('perform this ui micro-story')]

def write_case(entry):
    old_path=SRC/entry['path']
    old=old_path.read_text(encoding='utf-8')
    title=entry['title']
    goal=para(section(old, 'Intent')) or entry.get('goal','') or title
    steps=strip_intro_step(bullets(section(old, 'Source spec')))
    expected=bullets(section(old, 'Expected visible behavior'))
    intent=intent_from_old(old)
    normalized=[normalize_step(s,title) for s in steps]
    prelude=prelude_for(entry['path'], title)
    # Avoid repeated prelude lines when old steps already include them.
    all_lines=[]
    seen_keys=set()
    for l in prelude+normalized:
        l=sentence(l)
        k=canonical_line_key(l)
        if l and k not in seen_keys:
            all_lines.append(l); seen_keys.add(k)
    # Add save-comment micro-story for save flows where not already covered.
    joined=' '.join(all_lines).lower()
    if any('save' in l.lower() for l in all_lines) and 'src/logged/dps' in entry['path'] and 'comment prompt' not in joined and 'comment field' not in joined:
        comment_lines=[
            'When the save-comment prompt appears, write a short reason for the change.',
            'Save the comment prompt.'
        ]
        for l in comment_lines:
            if canonical_line_key(l) not in {canonical_line_key(x) for x in all_lines}: all_lines.append(l)
    expected_norm=[]
    for e in expected:
        e=sentence(e)
        if e not in expected_norm: expected_norm.append(e)
    runtime = 'yes' if entry.get('runtime_candidate') else 'no - stakeholder/reference only'
    # Compose file.
    lines=[]
    lines.append(f'# Slide {entry["page"]:03d} - {title}')
    lines.append('')
    lines.append(f'Source slide: DPS User Manual, slide {entry["page"]}.')
    lines.append(f'Runtime candidate: {runtime}.')
    lines.append('')
    lines.append('## What this story demonstrates')
    lines.append('')
    lines.append(sentence(goal))
    lines.append('')
    lines.append('## Human-written source spec sample')
    lines.append('')
    lines.append(sentence(goal))
    lines.append('')
    for l in all_lines:
        lines.append(l)
    if expected_norm:
        lines.append('')
        for e in expected_norm:
            lines.append(e)
    lines.append('')
    lines.append('## Compiler interpretation notes')
    lines.append('')
    if intent:
        lines.append(f'- Candidate intent: `{intent}`.')
    lines.append('- This is source sugar for the Vite plugin, not hand-maintained Gherkin.')
    lines.append('- The compiler should resolve field names, buttons, tabs, table rows, and notifications through the UI catalog.')
    lines.append('- The source spec intentionally uses user-visible labels and avoids DOM selectors, CSS classes, network calls, and fixed sleeps.')
    lines.append('')
    return '\n'.join(lines)

def write_context(entry):
    old_path=SRC/entry['path']
    old=old_path.read_text(encoding='utf-8')
    title=entry['title']; page=entry['page']
    steps=bullets(section(old, 'Source spec')) or bullets(section(old,'Expected visible behavior'))
    lines=[]
    lines.append(f'# Slide {page:03d} - {title}')
    lines.append('')
    lines.append(f'Source slide: DPS User Manual, slide {page}.')
    lines.append('Runtime candidate: no - inherited vocabulary/context sample.')
    lines.append('')
    lines.append('## Human-language context fragment sample')
    lines.append('')
    lines.append('For this folder and its descendants, the compiler may use the following vocabulary and constraints unless a child fragment explicitly overrides them.')
    lines.append('')
    for s in steps:
        lines.append(f'- {normalize_step(s,title)}')
    lines.append('')
    lines.append('## Compiler interpretation notes')
    lines.append('')
    lines.append('- This fragment is inherited by child case files during Vite plugin traversal.')
    lines.append('- It exists to reduce repetition and keep case files focused on UI behavior.')
    lines.append('')
    return '\n'.join(lines)

# ---------- root docs ----------
root_contexts = {
'src/_context.spec.md': '''# Root context

Every descendant file is a human-language source spec sample for the DPS UI automation compiler.

The author-facing files should read like small user stories, not generated Gherkin and not Playwright code.
The compiler may generate canonical Gherkin, Cucumber support files, Playwright execution plans, and metadata from these files.

Use visible UI language only: tabs, buttons, fields, table rows, dialogs, notifications, and menus.
Do not use CSS selectors, DOM classes, internal React component names, network calls, or fixed sleeps.
''',
'src/logged/_context.spec.md': '''# Logged-in context

All descendant cases start with a logged-in user unless a child fragment explicitly overrides that context.

For mutation flows, use a write-capable DPS persona.
For validation-only flows, a read-capable DPS persona is enough.
''',
'src/logged/dps/_context.spec.md': '''# DPS dashboard context

All descendant cases run inside the Dynamic Pricing Service Dashboard.

Use staging by default.
Select the intended country and Global Entity before editing Price Schemes, Assignments, Campaigns, Experiments, Subscriptions, Optimizations, or Validation inputs.
Do not run mutation stories against production unless a local source spec explicitly overrides the environment and safety mode.
''',
'src/external/_context.spec.md': '''# External workflow context

All descendant cases describe workflows outside the DPS Dashboard, such as access requests.

They are useful stakeholder examples and may become automated later, but they are not ordinary DPS Dashboard runtime candidates by default.
''',
'src/logged/dps/price-schemes/_context.spec.md': '''# Price Schemes context

All descendant stories use visible Price Schemes navigation, component tabs, and form labels.

Use unique names in create flows so table-row assertions can find the created record reliably.
''',
'src/logged/dps/assignments/_context.spec.md': '''# Assignments context

All descendant stories use visible assignment surfaces such as Automatic Assignments, Component Overrides, Subscriptions, Campaigns, and Experiments.

When a story changes priority, save the new order and assert that the visible order persists.
''',
'src/logged/dps/validate/_context.spec.md': '''# Validate context

All descendant stories use the Validate tab to inspect vendor configuration or simulate pricing with the DPS Validator.

Use safe staging vendors and deterministic customer/order inputs for repeatable validation.
'''
}
for rel, content in root_contexts.items():
    p=OUT/rel; p.parent.mkdir(parents=True, exist_ok=True); p.write_text(content.strip()+'\n', encoding='utf-8')

# write cases
new_manifest=[]
all_specs=[]
for e in MANIFEST:
    text = write_context(e) if e['kind']=='context' else write_case(e)
    # Put under same path but add stakeholder folder root. Keep filenames.
    out=OUT/e['path']
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(text, encoding='utf-8')
    new_manifest.append({
        'slide': e['page'], 'title': e['title'], 'kind': e['kind'], 'runtimeCandidate': e['runtime_candidate'], 'path': e['path'], 'goal': e.get('goal','')
    })
    all_specs.append((e, text))

# readme
readme=f'''# DPS human-written UI spec samples

This package is intended for stakeholder review.

It contains sample human-language source specs derived from the uploaded `DPS User Manual`. The selected slides are the ones that describe how a user interacts with the DPS app or a closely related setup surface: open a dashboard, select an entity, create or edit components, configure assignments, upload files, inspect vendors, or run the DPS Validator.

## What this package is

- Human-written style examples for the future Vite plugin source API.
- Concrete UI micro-stories using visible labels such as fields, tabs, buttons, rows, menus, dialogs, and notifications.
- Source sugar that a build-time compiler could later turn into Gherkin/Cucumber/Playwright artifacts.

## What this package is not

- It is not generated Gherkin.
- It is not Playwright code.
- It is not ready-to-run automation.
- It is not a promise that every slide maps one-to-one to an executable test.

## Counts

- Source slides represented: {len(new_manifest)}.
- Runtime-candidate case files: {sum(1 for m in new_manifest if m['runtimeCandidate'])}.
- Context/vocabulary fragments: {sum(1 for m in new_manifest if m['kind']=='context')}.

## Recommended stakeholder reading order

1. `STAKEHOLDER_PREVIEW.md` for a curated impression.
2. `ALL_SPECS_BY_SLIDE.md` for the full slide-by-slide sample set.
3. `src/**` for the folder-based source-spec shape.
4. `SPEC_INDEX.md` for navigation.
'''
(OUT/'README.md').write_text(readme.strip()+'\n', encoding='utf-8')

# index
idx=['# Spec index', '', '| Slide | Runtime? | Kind | Title | Path |', '| ---: | --- | --- | --- | --- |']
for m in new_manifest:
    idx.append(f"| {m['slide']} | {'yes' if m['runtimeCandidate'] else 'no'} | {m['kind']} | {m['title'].replace('|','/')} | `{m['path']}` |")
(OUT/'SPEC_INDEX.md').write_text('\n'.join(idx)+'\n', encoding='utf-8')

with open(OUT/'SPEC_INDEX.csv','w',encoding='utf-8',newline='') as f:
    w=csv.DictWriter(f,fieldnames=['slide','runtimeCandidate','kind','title','path','goal'])
    w.writeheader(); w.writerows(new_manifest)

(OUT/'manifest.json').write_text(json.dumps({
    'version':'0.2',
    'generatedAt': datetime.now(timezone.utc).isoformat(),
    'sourceManual':'DPS User Manual (1).pdf',
    'purpose':'Stakeholder-facing human-written source spec samples, one file for each selected usage-oriented slide.',
    'baselineDocuments':['ui-test-pipeline-living-strategy-v0.9','dps-natural-language-scenario-samples-v0.6'],
    'selectedSlideCount':len(new_manifest),
    'runtimeCandidateCount':sum(1 for m in new_manifest if m['runtimeCandidate']),
    'entries':new_manifest,
}, indent=2), encoding='utf-8')

# all specs in one doc
all_lines=['# All DPS human-written spec samples by slide', '', 'This file concatenates the stakeholder-facing source spec samples. Each section is also available as an individual file under `src/**`.', '']
for e, text in all_specs:
    all_lines.append(f'---\n')
    all_lines.append(text.strip())
    all_lines.append('')
(OUT/'ALL_SPECS_BY_SLIDE.md').write_text('\n'.join(all_lines), encoding='utf-8')

# stakeholder preview curated samples
preview_pages=[13,14,22,40,44,49,58,88,91,136,140,160,171,219,223,224]
preview_lines=['# Stakeholder preview - DPS human-written spec samples', '', 'These examples show the intended authoring style: concrete UI stories, visible labels, no CSS selectors, and no generated Gherkin in the source.', '']
for e,text in all_specs:
    if e['page'] in preview_pages:
        # include through source spec section and expected behavior, skip compiler notes for readability.
        t=text.split('## Compiler interpretation notes')[0].strip()
        preview_lines.append('---')
        preview_lines.append('')
        preview_lines.append(t)
        preview_lines.append('')
(OUT/'STAKEHOLDER_PREVIEW.md').write_text('\n'.join(preview_lines).strip()+'\n', encoding='utf-8')

# zip
if ZIP.exists(): ZIP.unlink()
with zipfile.ZipFile(ZIP, 'w', zipfile.ZIP_DEFLATED) as z:
    for path in sorted(OUT.rglob('*')):
        if path.is_file():
            z.write(path, path.relative_to(OUT.parent))
if LATEST.exists(): LATEST.unlink()
shutil.copy2(ZIP, LATEST)
print(ZIP)
print('files', sum(1 for p in OUT.rglob('*') if p.is_file()), 'specs', len(new_manifest))
