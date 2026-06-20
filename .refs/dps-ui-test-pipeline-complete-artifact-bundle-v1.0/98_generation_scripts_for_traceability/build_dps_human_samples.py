import json, re, shutil, csv
from pathlib import Path
from datetime import datetime, timezone
from docx import Document
from docx.shared import Pt, Inches, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.section import WD_SECTION
from docx.enum.style import WD_STYLE_TYPE
from docx.oxml import OxmlElement
from docx.oxml.ns import qn

ROOT = Path('/mnt/data/dps-ui-specs-from-user-manual-v0.1')
MANIFEST = ROOT/'manifest.json'
OUT_MD = Path('/mnt/data/dps-human-written-spec-samples-from-user-manual-v0.1.md')
OUT_DOCX = Path('/mnt/data/dps-human-written-spec-samples-from-user-manual-v0.1.docx')
LATEST_MD = Path('/mnt/data/dps-human-written-spec-samples-from-user-manual-latest.md')
LATEST_DOCX = Path('/mnt/data/dps-human-written-spec-samples-from-user-manual-latest.docx')
OUT_CSV = Path('/mnt/data/dps-human-written-spec-samples-index-v0.1.csv')

entries = json.loads(MANIFEST.read_text(encoding='utf-8'))['entries']

# More stakeholder-friendly labels for continuation slides.
TITLE_OVERRIDES = {
    125:'Configure Subscription basics, vendors, co-funding, and components',
    126:'Add Subscription condition parameters',
    127:'Configure Subscription location and daily recurrence',
    128:'Configure Subscription weekly recurrence',
    129:'Configure Subscription HVA condition',
    130:'Save Subscription rule and order priorities',
    136:'Configure Campaign basics',
    137:'Configure Campaign location and daily recurrence',
    138:'Configure Campaign weekly recurrence',
    139:'Configure Campaign HVA condition',
    140:'Configure Campaign vendors and co-funding',
    141:'Configure Campaign override components and save',
    154:'Configure Price Elasticity import settings',
    160:'Configure Standard Experiment basics',
    161:'Configure Standard Experiment zones and parent verticals',
    162:'Configure Standard Experiment variations and participant share',
    163:'Configure Standard Experiment vendors and parameters',
    164:'Configure Standard Experiment daily recurrence',
    165:'Configure Standard Experiment weekly recurrence',
    166:'Configure Standard Experiment components per variation',
    167:'Save Standard Experiment and target groups',
    172:'Configure Incentive Experiment basics',
    173:'Configure Incentive Experiment zones and parent verticals',
    174:'Configure Incentive Experiment variations, incentive flag, and import',
    175:'Configure Incentive Experiment vendors and parameters',
    176:'Configure Incentive Experiment daily recurrence',
    177:'Configure Incentive Experiment weekly recurrence',
    178:'Configure Incentive Experiment components per variation',
    179:'Configure Incentive Experiment HVA condition',
    180:'Save Incentive Experiment and target groups',
    185:'Configure Subscriber Experiment basics',
    186:'Configure Subscriber Experiment zones and parent verticals',
    187:'Configure Subscriber Experiment variations and participant share',
    188:'Configure Subscriber Experiment vendors, parameters, and co-funding mode',
    189:'Configure Subscriber Experiment daily recurrence',
    190:'Configure Subscriber Experiment weekly recurrence',
    191:'Configure Subscriber Experiment components per variation',
    192:'Configure Subscriber Experiment HVA condition',
    193:'Save Subscriber Experiment and target groups',
}

def read_section(path: Path, heading: str):
    text = path.read_text(encoding='utf-8')
    pat = re.compile(rf'^## {re.escape(heading)}\s*\n(.*?)(?=\n## |\Z)', re.S|re.M)
    m = pat.search(text)
    if not m:
        return ''
    return m.group(1).strip()

def extract_bullets(section: str):
    bullets = []
    for line in section.splitlines():
        line=line.strip()
        if line.startswith('- '):
            bullets.append(line[2:].strip())
    return bullets

def extract_paragraph(section: str):
    lines=[]
    for line in section.splitlines():
        line=line.strip()
        if not line or line.startswith('- '):
            continue
        if line.startswith('Perform this UI micro-story') or line.startswith('For this folder'):
            continue
        lines.append(line)
    return ' '.join(lines).strip()

def naturalize(s: str):
    s = s.strip()
    s = s.replace('Warning:', 'Warning: ')
    s = re.sub(r'\s+', ' ', s)
    s = s.replace(' (', ' (')
    # Make optional/conditional notation more human.
    s = re.sub(r'^\(optional\)\s*', 'Optionally, ', s, flags=re.I)
    s = re.sub(r'^\(if condition is active\)\s*', 'When the condition is active, ', s, flags=re.I)
    s = re.sub(r'^\(if ([^)]+)\)\s*', lambda m: f"When {m.group(1)}, ", s, flags=re.I)
    # Convert common implementation-ish manual phrasing into the desired source-spec tone.
    replacements = {
        'Set a meaningful Base Component Name': 'Fill "Base Component Name" with a meaningful unique value',
        'Click Save or Cancel to finalise and record or to drop the component configuration': 'Save the component',
        'Save the component configuration': 'Save the component',
        'Set a meaningful Subscription Rule Name': 'Fill "Subscription Rule Name" with a meaningful unique value',
        'Set a meaningful Campaign Name': 'Fill "Campaign Name" with a meaningful unique value',
        'Set a meaningful Experiment Name': 'Fill "Experiment Name" with a meaningful unique value',
        'When the configuration is ready, do not forget to toggle Activate Campaign ON': 'Turn on "Activate Campaign" when the campaign should be active',
        'When the configuration is ready, do not forget to toggle Activate Experiment ON': 'Turn on "Activate Experiment" when the experiment should be active',
        'Add Filter to select the vendor(s) to be associated with the Subscription': 'Add a vendor filter for the vendors associated with the subscription',
        'Select component(s) to be associated with the filtered vendor(s)': 'Select the components associated with the filtered vendors',
    }
    for a,b in replacements.items():
        if s == a:
            s = b
    s = s.replace('Input ', 'Fill ')
    s = s.replace('Click ', 'Click ')
    s = s.replace(' with a End Time', ' with an End Time')
    s = s.replace('a End Time', 'an End Time')
    # Lowercase common verbs after inserted adverbial prefixes.
    s = re.sub(r'^(Optionally,|When the condition is active,)\s+([A-Z])', lambda m: m.group(1) + ' ' + m.group(2).lower(), s)
    if s and s[-1] not in '.!?':
        s += '.'
    return s

def expected_for(e):
    p=e['path']; title=(TITLE_OVERRIDES.get(e['page']) or e['title']).lower()
    if e['kind']=='context':
        return ['Descendant specs can use this vocabulary or rule without repeating it.']
    if 'access-request' in p:
        return ['The external request review or submission state is visible.']
    if '/access/' in p or 'entity-selection' in p:
        return ['The DPS dashboard or the selected Global Entity state is visible.']
    if 'comments' in p:
        return ['The comment prompt, tooltip, search result, or configuration comment field is visible.']
    if 'co-funding' in p:
        return ['The co-funding template, upload control, or CSV validation state is visible.']
    if 'validate/validator' in p:
        if 'output' in title or e['page']==224:
            return ['The validator output shows fee sections, contributing assignments, IDs, and JSON details.']
        return ['The Validator form accepts the visible customer, subscription, and order inputs.']
    if 'validate/vendors' in p:
        return ['The Vendors table shows the filtered vendor row and the expected details panel or menu.']
    if 'priority' in p or 'reorder' in title:
        return ['The reordered priority list remains visible after saving.']
    if 'open-create' in p or title.startswith('open create') or title.startswith('open dps') or title.startswith('open component'):
        return ['The expected tab, page, drawer, dialog, form, or editor is visible.']
    if 'price-schemes/components' in p:
        return ['A save confirmation or comment prompt appears.', 'The created or updated component appears in the relevant table.']
    if 'assignments' in p:
        return ['A save confirmation or comment prompt appears.', 'The created or updated assignment, campaign, subscription, experiment, or override appears in the relevant table.']
    return ['The UI reflects the requested state through visible labels, fields, rows, or notifications.']

def group_for(e):
    p=e['path']
    if p.startswith('src/external/access-request'):
        return 'Appendix A - External access-request examples'
    if p.startswith('src/external/meal-for-one'):
        return 'Appendix B - External or manual request examples'
    if e['kind']=='context':
        return 'Context and vocabulary fragments'
    if '/access/' in p or 'entity-selection' in p:
        return 'Access and active entity selection'
    if '/comments/' in p:
        return 'Comments and searchability'
    if 'validate/co-funding' in p:
        return 'Validate - Basket-value co-funding upload'
    if 'price-schemes/components' in p:
        return 'Price Schemes - Components'
    if 'component-requirements' in p:
        return 'Assignments - Component requirements'
    if 'automatic-assignment' in p:
        return 'Assignments - Automatic Scheme Assignment'
    if 'component-overrides' in p:
        return 'Assignments - Component Overrides'
    if 'subscriptions' in p:
        return 'Assignments - Subscriptions'
    if 'campaigns' in p:
        return 'Assignments - Campaigns'
    if 'experiments/import-asa' in p or 'traffic-split' in p:
        return 'Assignments - Experiment import and traffic setup'
    if 'experiments/standard' in p:
        return 'Assignments - Standard Experiments'
    if 'experiments/incentive' in p:
        return 'Assignments - Incentive Experiments'
    if 'experiments/subscriber' in p:
        return 'Assignments - Subscriber Experiments'
    if 'experiments/switchback' in p or 'multi-armed-bandit' in p or 'experiments/partial' in p:
        return 'Assignments - Specialized experiment modes'
    if 'validate/vendors' in p:
        return 'Validate - Vendors'
    if 'validate/validator' in p:
        return 'Validate - DPS Validator'
    return 'Other DPS UI samples'

def case_name(title):
    # Human source file opening line. Title-case enough, but keep terms as-is.
    return title.rstrip('.') + '.'

def suggested_path(e):
    path=e['path']
    # Remove page prefix from file name for a more idiomatic future source name, but keep folder structure.
    pp=Path(path)
    name=pp.name
    name=re.sub(r'^p\d{3}-','',name)
    return str(pp.with_name(name))

# Build records.
records=[]
for e in entries:
    fp=ROOT/e['path']
    goal=extract_paragraph(read_section(fp,'Intent')) or e.get('goal') or e['title']
    steps=extract_bullets(read_section(fp,'Source spec'))
    steps=[naturalize(s) for s in steps if not s.startswith('Perform this UI micro-story')]
    title=TITLE_OVERRIDES.get(e['page'], e['title'])
    expected=[naturalize(s) for s in expected_for(e)]
    records.append({**e, 'display_title':title, 'goal':goal, 'steps':steps, 'expected':expected, 'group':group_for(e), 'suggested_path':suggested_path(e)})

# Group order.
group_order=[
'Access and active entity selection',
'Comments and searchability',
'Validate - Basket-value co-funding upload',
'Context and vocabulary fragments',
'Price Schemes - Components',
'Assignments - Component requirements',
'Assignments - Automatic Scheme Assignment',
'Assignments - Component Overrides',
'Assignments - Subscriptions',
'Assignments - Campaigns',
'Assignments - Experiment import and traffic setup',
'Assignments - Standard Experiments',
'Assignments - Incentive Experiments',
'Assignments - Subscriber Experiments',
'Assignments - Specialized experiment modes',
'Validate - Vendors',
'Validate - DPS Validator',
'Appendix A - External access-request examples',
'Appendix B - External or manual request examples',
'Other DPS UI samples']

# Markdown.
md=[]
md.append('# DPS human-written spec samples from User Manual')
md.append('')
md.append('Version: v0.1')
md.append('')
md.append('Primary strategy baseline: `ui-test-pipeline-living-strategy-v0.9`.')
md.append('')
md.append('Purpose: give stakeholders a concrete impression of how the author-facing specs could look before the Vite plugin compiles them into generated Gherkin, Cucumber-JS glue, and Playwright execution plans.')
md.append('')
md.append('This document is intentionally **not** a generated test tree. It is a consolidated sample catalogue. Each sample is written as if a non-technical or semi-technical DPS stakeholder were authoring the source spec directly.')
md.append('')
md.append('## Current authoring assumptions')
md.append('')
md.append('- Source files are controlled human language, not raw Gherkin, YAML, TypeScript, or Playwright.')
md.append('- Folder context is also human language and is inherited by nested cases unless a child fragment explicitly overrides it.')
md.append('- Specs describe visible UI behavior: opening tabs, filling fields, clicking buttons, selecting rows, seeing validation, seeing notifications, and checking table results.')
md.append('- Specs avoid implementation details: raw CSS selectors, class names, network calls, internal component state, and arbitrary waits.')
md.append('- The compiler resolves labels, synonyms, macros, fixtures, and selectors later.')
md.append('')
md.append('## Example inherited context fragments')
md.append('')
md.append('### `src/logged/_context.spec.md`')
md.append('')
md.append('```text')
md.append('All cases under this folder start as a logged-in user.')
md.append('Use an authenticated DPS session unless a child folder explicitly says the user is public.')
md.append('Use staging by default unless a child folder explicitly says production is allowed.')
md.append('```')
md.append('')
md.append('### `src/logged/dps/_context.spec.md`')
md.append('')
md.append('```text')
md.append('All cases under this folder use the Dynamic Pricing Service Dashboard.')
md.append('Select an active Global Entity before changing price schemes, assignments, campaigns, experiments, subscriptions, optimizations, or validation inputs.')
md.append('Do not use raw selectors in case files. Use visible labels and user-facing names.')
md.append('```')
md.append('')
md.append('## Quick representative examples')
md.append('')
representatives=[44,92,136,142,160,219,223]
for r in [rec for rec in records if rec['page'] in representatives]:
    md.append(f'### Slide {r["page"]} - {r["display_title"]}')
    md.append('')
    md.append(f'Suggested source path: `{r["suggested_path"]}`')
    md.append('')
    md.append('```text')
    md.append(case_name(r['display_title']))
    md.append('')
    for s in r['steps']:
        md.append(s)
    for ex in r['expected']:
        md.append(ex)
    md.append('```')
    md.append('')
md.append('## Slide-by-slide samples')
md.append('')
for group in group_order:
    grecs=[r for r in records if r['group']==group]
    if not grecs: continue
    md.append(f'### {group}')
    md.append('')
    for r in sorted(grecs, key=lambda x:x['page']):
        marker='runtime candidate' if r['runtime_candidate'] else ('context/vocabulary' if r['kind']=='context' else 'non-runtime example')
        md.append(f'#### Slide {r["page"]} - {r["display_title"]}')
        md.append('')
        md.append(f'- Source slide: `{r["page"]}`')
        md.append(f'- Suggested source path: `{r["suggested_path"]}`')
        md.append(f'- Automation status: `{marker}`')
        md.append('')
        lang='text'
        md.append(f'```{lang}')
        if r['kind']=='context':
            md.append(r['display_title'] + '.')
            md.append('')
            for s in r['steps']:
                md.append(s)
            for ex in r['expected']:
                md.append(ex)
        else:
            md.append(case_name(r['display_title']))
            md.append('')
            # Include goal if it is not identical-ish to title and adds meaning.
            if r['goal'] and r['goal'].lower().rstrip('.') != r['display_title'].lower().rstrip('.'):
                md.append(r['goal'].rstrip('.') + '.')
                md.append('')
            for s in r['steps']:
                md.append(s)
            for ex in r['expected']:
                md.append(ex)
        md.append('```')
        md.append('')
md.append('## Source coverage note')
md.append('')
md.append(f'This catalogue contains `{len(records)}` selected source samples from the DPS User Manual extraction: `{sum(1 for r in records if r["runtime_candidate"])}` runtime-candidate DPS Dashboard specs and `{sum(1 for r in records if not r["runtime_candidate"])}` context, vocabulary, or external workflow examples.')
md.append('')
md.append('Concept-only, glossary, support, and section-divider slides were not rewritten as executable source specs unless they provided vocabulary or workflow context.')
md.append('')
OUT_MD.write_text('\n'.join(md), encoding='utf-8')
shutil.copy2(OUT_MD, LATEST_MD)

# CSV index.
with open(OUT_CSV,'w',encoding='utf-8',newline='') as f:
    w=csv.DictWriter(f, fieldnames=['page','display_title','group','kind','runtime_candidate','suggested_path','source_path'])
    w.writeheader()
    for r in records:
        w.writerow({k:r[k] for k in ['page','display_title','group','kind','runtime_candidate','suggested_path'] } | {'source_path': r['path']})

# DOCX creation.
def set_cell_shading(cell, fill):
    tcPr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement('w:shd')
    shd.set(qn('w:fill'), fill)
    tcPr.append(shd)

def add_hyperlink(paragraph, text, url):
    # Simple external hyperlink helper, not used currently.
    part = paragraph.part
    r_id = part.relate_to(url, 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink', is_external=True)
    hyperlink = OxmlElement('w:hyperlink')
    hyperlink.set(qn('r:id'), r_id)
    new_run = OxmlElement('w:r')
    rPr = OxmlElement('w:rPr')
    u = OxmlElement('w:u'); u.set(qn('w:val'), 'single')
    color = OxmlElement('w:color'); color.set(qn('w:val'), '0563C1')
    rPr.append(u); rPr.append(color)
    new_run.append(rPr)
    t = OxmlElement('w:t'); t.text = text
    new_run.append(t)
    hyperlink.append(new_run)
    paragraph._p.append(hyperlink)


doc=Document()
sec=doc.sections[0]
sec.top_margin=Inches(0.65); sec.bottom_margin=Inches(0.65); sec.left_margin=Inches(0.65); sec.right_margin=Inches(0.65)
styles=doc.styles
styles['Normal'].font.name='Aptos'; styles['Normal'].font.size=Pt(9.5)
for st in ['Title','Heading 1','Heading 2','Heading 3']:
    try: styles[st].font.name='Aptos Display'
    except Exception: pass
styles['Title'].font.size=Pt(22)
styles['Heading 1'].font.size=Pt(16)
styles['Heading 2'].font.size=Pt(13)
styles['Heading 3'].font.size=Pt(11)
# Custom style for source blocks.
try:
    spec_style=styles.add_style('Source Spec Block', WD_STYLE_TYPE.PARAGRAPH)
except ValueError:
    spec_style=styles['Source Spec Block']
spec_style.font.name='Courier New'; spec_style.font.size=Pt(8.5)
spec_style.paragraph_format.left_indent=Inches(0.25)
spec_style.paragraph_format.space_after=Pt(1)
# meta style
try:
    meta_style=styles.add_style('Spec Meta', WD_STYLE_TYPE.PARAGRAPH)
except ValueError:
    meta_style=styles['Spec Meta']
meta_style.font.size=Pt(8.5); meta_style.font.color.rgb=RGBColor(90,90,90)
meta_style.paragraph_format.space_after=Pt(0)

p=doc.add_paragraph(style='Title')
p.alignment=WD_ALIGN_PARAGRAPH.CENTER
p.add_run('DPS Human-Written Spec Samples from User Manual')
p=doc.add_paragraph()
p.alignment=WD_ALIGN_PARAGRAPH.CENTER
p.add_run('Stakeholder sample catalogue - v0.1').italic=True
p=doc.add_paragraph()
p.alignment=WD_ALIGN_PARAGRAPH.CENTER
p.add_run('Baseline: ui-test-pipeline-living-strategy-v0.9').italic=True

for text in [
    'Purpose: give stakeholders a concrete impression of how the author-facing specs could look before the Vite plugin compiles them into generated Gherkin, Cucumber-JS glue, and Playwright execution plans.',
    'These samples are controlled human language. They intentionally avoid raw selectors, class names, internal component state, network calls, and arbitrary waits.',
    'Each sample references the source slide from the DPS User Manual and is phrased around visible UI behavior: open, choose, fill, check, save, see, filter, reorder, upload, and inspect.'
]:
    doc.add_paragraph(text)

doc.add_heading('Current authoring assumptions', level=1)
for bullet in [
    'Source files are controlled human language, not raw Gherkin, YAML, TypeScript, or Playwright.',
    'Folder context is also human language and is inherited by nested cases unless a child fragment explicitly overrides it.',
    'Specs describe visible UI behavior and avoid implementation details.',
    'The compiler resolves labels, synonyms, macros, fixtures, and selectors later.',
]:
    doc.add_paragraph(bullet, style='List Bullet')

doc.add_heading('Example inherited context fragments', level=1)
for heading, block in [
    ('src/logged/_context.spec.md', ['All cases under this folder start as a logged-in user.', 'Use an authenticated DPS session unless a child folder explicitly says the user is public.', 'Use staging by default unless a child folder explicitly says production is allowed.']),
    ('src/logged/dps/_context.spec.md', ['All cases under this folder use the Dynamic Pricing Service Dashboard.', 'Select an active Global Entity before changing price schemes, assignments, campaigns, experiments, subscriptions, optimizations, or validation inputs.', 'Do not use raw selectors in case files. Use visible labels and user-facing names.']),
]:
    doc.add_heading(heading, level=2)
    for line in block:
        doc.add_paragraph(line, style='Source Spec Block')

doc.add_heading('Quick representative examples', level=1)
for r in [rec for rec in records if rec['page'] in representatives]:
    doc.add_heading(f'Slide {r["page"]} - {r["display_title"]}', level=2)
    doc.add_paragraph(f'Suggested source path: {r["suggested_path"]}', style='Spec Meta')
    doc.add_paragraph(case_name(r['display_title']), style='Source Spec Block')
    for s in r['steps'] + r['expected']:
        doc.add_paragraph(s, style='Source Spec Block')

# Add a page break before full catalog.
doc.add_page_break()
doc.add_heading('Slide-by-slide samples', level=1)
for group in group_order:
    grecs=[r for r in records if r['group']==group]
    if not grecs: continue
    doc.add_heading(group, level=2)
    for r in sorted(grecs, key=lambda x:x['page']):
        marker='runtime candidate' if r['runtime_candidate'] else ('context/vocabulary' if r['kind']=='context' else 'non-runtime example')
        doc.add_heading(f'Slide {r["page"]} - {r["display_title"]}', level=3)
        doc.add_paragraph(f'Source slide: {r["page"]} | Automation status: {marker}', style='Spec Meta')
        doc.add_paragraph(f'Suggested source path: {r["suggested_path"]}', style='Spec Meta')
        if r['kind']=='context':
            doc.add_paragraph(r['display_title'] + '.', style='Source Spec Block')
            for s in r['steps'] + r['expected']:
                doc.add_paragraph(s, style='Source Spec Block')
        else:
            doc.add_paragraph(case_name(r['display_title']), style='Source Spec Block')
            if r['goal'] and r['goal'].lower().rstrip('.') != r['display_title'].lower().rstrip('.'):
                doc.add_paragraph(r['goal'].rstrip('.') + '.', style='Source Spec Block')
            for s in r['steps'] + r['expected']:
                doc.add_paragraph(s, style='Source Spec Block')

doc.add_heading('Source coverage note', level=1)
doc.add_paragraph(f'This catalogue contains {len(records)} selected source samples from the DPS User Manual extraction: {sum(1 for r in records if r["runtime_candidate"])} runtime-candidate DPS Dashboard specs and {sum(1 for r in records if not r["runtime_candidate"])} context, vocabulary, or external workflow examples.')
doc.add_paragraph('Concept-only, glossary, support, and section-divider slides were not rewritten as executable source specs unless they provided vocabulary or workflow context.')

doc.save(OUT_DOCX)
shutil.copy2(OUT_DOCX, LATEST_DOCX)

print(OUT_MD)
print(OUT_DOCX)
print(OUT_CSV)
print('records', len(records))
