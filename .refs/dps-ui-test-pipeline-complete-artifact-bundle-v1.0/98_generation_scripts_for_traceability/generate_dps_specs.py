import fitz
from pathlib import Path
import re, json, zipfile, shutil, textwrap, datetime
from collections import defaultdict

PDF = Path('/mnt/data/DPS User Manual (1).pdf')
OUT = Path('/mnt/data/dps-ui-usage-specs-from-manual-v0.1')
ZIP = Path('/mnt/data/dps-ui-usage-specs-from-manual-v0.1.zip')

selected_pages = [
    6,7,8,9,12,13,14,21,22,32,33,40,43,44,48,49,50,51,52,53,57,58,59,63,66,67,70,73,76,79,82,85,86,88,
    91,92,93,94,95,96,97,98,101,102,103,105,107,109,111,113,115,117,119,122,123,124,125,126,127,128,129,130,
    133,134,135,136,137,138,139,140,141,142,152,153,154,155,156,159,160,161,162,163,164,165,166,167,171,172,173,
    174,175,176,177,178,179,180,181,184,185,186,187,188,189,190,191,192,193,194,197,198,201,202,206,213,214,219,
    220,221,222,223,224
]

# Page-specific titles to avoid title extraction oddities.
title_overrides = {
    6: 'Access Request to DPS Dashboard in Production (1/2)',
    7: 'Access Request to DPS Dashboard in Production (2/2)',
    8: 'Access Request to DPS Dashboard in Staging (1/2)',
    9: 'Access Request to DPS Dashboard in Staging (2/2)',
    12: 'Access DPS Dashboard - Production',
    13: 'Access DPS Dashboard - Staging',
    14: 'Select Country and Global Entity',
    21: 'DPS Comments (1/2)',
    22: 'DPS Comments (2/2)',
    32: 'Basket-Value Co-funding Configuration (HungerStation) (1/4)',
    33: 'Basket-Value Co-funding CSV Configuration (HungerStation) (2/4)',
    40: 'Price Scheme: Create a Component',
    43: 'DF: Distance Based Delivery Fee',
    44: 'DF: Flat Delivery Fee',
    48: 'MOV: Selection',
    49: 'MOV: Flat MOV',
    50: 'MOV: Drive Distance/Time MOV',
    51: 'MOV: Fleet Delay MOV',
    52: 'MOV: Flat Small Basket Fee',
    53: 'MOV: Distance Based Small Basket Fee',
    57: 'Fleet Delay Fee Percentage Type (1/2)',
    58: 'Fleet Delay Fee Percentage Type (2/2)',
    59: 'Fleet Delay Fee Absolute Type',
    63: 'Basket Value Based Delivery Deal',
    66: 'Service Fee Absolute Type',
    67: 'Service Fee Percentage Type',
    70: 'Priority Fee',
    73: 'Saver Fee',
    76: 'Bad Weather Surcharge',
    79: 'Long Distance Fee',
    82: 'Payment Method Fee',
    85: 'Logistics Fee Absolute Type',
    86: 'Logistics Fee Percentage Type',
    88: 'Components Setup for each Scheme Assignment',
    91: 'Assignments: Create an Automatic Assignment',
    92: 'Automatic Assignment Configuration (1/5)',
    93: 'Automatic Assignment Configuration (2/5)',
    94: 'Automatic Assignment Configuration (3/5)',
    95: 'Automatic Assignment Configuration (4/5)',
    96: 'Automatic Assignment Configuration (5/5)',
    97: 'Assignments: ASA Priority (1/2)',
    98: 'Assignments: ASA Priority (2/2)',
    101: 'Component Overrides: Create a Component Override',
    102: 'Component Overrides: Component Override Priority (1/2)',
    103: 'Component Overrides: Component Override Priority (2/2)',
    105: 'Service Fee Overrides',
    107: 'Priority Fee Overrides',
    109: 'Saver Fee Overrides',
    111: 'Fleet Delay Overrides',
    113: 'Minimum Order Value Overrides',
    115: 'Bad Weather Surcharge Overrides',
    117: 'Payment Method Fee Override',
    119: 'Logistics Fee Overrides',
    122: 'Assignments: Create a Subscription',
    123: 'Assignments: Subscription Rules Priority (1/2)',
    124: 'Assignments: Subscription Rules Priority (2/2)',
    125: 'Subscriptions (1/6)',
    126: 'Subscriptions (2/6)',
    127: 'Subscriptions (3/6)',
    128: 'Subscriptions (4/6)',
    129: 'Subscriptions (5/6)',
    130: 'Subscriptions (6/6)',
    133: 'Assignments: Create a Campaign',
    134: 'Assignments: Campaigns Priority (1/2)',
    135: 'Assignments: Campaigns Priority (2/2)',
    136: 'Campaigns (1/7)',
    137: 'Campaigns (2/7)',
    138: 'Campaigns (3/7)',
    139: 'Campaigns (4/7)',
    140: 'Campaigns (5/7)',
    141: 'Campaigns (6/7)',
    142: 'Campaigns (7/7)',
    152: 'Experiment: Import Automatic Assignment as Target Groups',
    153: 'Experiment: Import Automatic Assignment for Price Elasticity Test (1/3)',
    154: 'Experiment: Import Automatic Assignment for Price Elasticity Test (2/3)',
    155: 'Experiment: Import Automatic Assignment for Price Elasticity Test (3/3)',
    156: 'Experiment: Traffic Split',
    159: 'Assignments: Create a Standard Experiment',
    160: 'Standard Experiments (1/8)',
    161: 'Standard Experiments (2/8)',
    162: 'Standard Experiments (3/8)',
    163: 'Standard Experiments (4/8)',
    164: 'Standard Experiments (5/8)',
    165: 'Standard Experiments (6/8)',
    166: 'Standard Experiments (7/8)',
    167: 'Standard Experiments (8/8)',
    171: 'Assignments: Create an Incentive Experiment',
    172: 'Incentive Experiments (1/10)',
    173: 'Incentive Experiments (2/10)',
    174: 'Incentive Experiments (3/10)',
    175: 'Incentive Experiments (4/10)',
    176: 'Incentive Experiments (5/10)',
    177: 'Incentive Experiments (6/10)',
    178: 'Incentive Experiments (7/10)',
    179: 'Incentive Experiments (8/10)',
    180: 'Incentive Experiments (9/10)',
    181: 'Incentive Experiments (10/10)',
    184: 'Assignments: Create a Subscriber Experiment',
    185: 'Subscriber Experiments (1/10)',
    186: 'Subscriber Experiments (2/10)',
    187: 'Subscriber Experiments (3/10)',
    188: 'Subscriber Experiments (4/10)',
    189: 'Subscriber Experiments (5/10)',
    190: 'Subscriber Experiments (6/10)',
    191: 'Subscriber Experiments (7/10)',
    192: 'Subscriber Experiments (8/10)',
    193: 'Subscriber Experiments (9/10)',
    194: 'Subscriber Experiments (10/10)',
    197: 'Assignments: Create a Switchback Test',
    198: 'Switchback Configuration Note',
    201: 'Assignments: Create a Multi-Armed Bandit Test',
    202: 'Multi-Armed Bandit Configuration Note',
    206: 'Partial Experiments',
    213: 'Concurrent Experiment - Zone Overlap Handling',
    214: 'Concurrent Experiment - Vendor Parent Vertical',
    219: 'Vendors (1/3)',
    220: 'Vendors (2/3)',
    221: 'Vendors (3/3)',
    222: 'DPS Validator',
    223: 'DPS Validator - Inputs',
    224: 'DPS Validator - Output',
}

section_context = {
    'external/access-request': 'These cases describe the external Service Desk access-request wizard used before accessing DPS.',
    'logged/dps/access': 'These cases assume a user can open the Ops Portal and navigate to the DPS Dashboard.',
    'logged/dps/comments': 'These cases cover comments shown while creating, saving, editing, searching, or reviewing DPS records.',
    'logged/dps/cofunding/hungerstation': 'These cases cover the HungerStation basket-value co-funding workflow in the Validate area.',
    'logged/dps/components': 'These cases configure DPS Price Schemes and Components. Use unique component names and avoid production mutation unless a local case explicitly overrides the environment.',
    'logged/dps/components/delivery-fee': 'These cases configure Delivery Fee components.',
    'logged/dps/components/minimum-order-value': 'These cases configure Minimum Order Value components and Small Basket Fee options.',
    'logged/dps/components/fleet-delay-fee': 'These cases configure Fleet Delay Fee components.',
    'logged/dps/components/basket-value': 'These cases configure Basket Value based Delivery Deal components.',
    'logged/dps/components/service-fee': 'These cases configure Service Fee components.',
    'logged/dps/components/priority-fee': 'These cases configure Priority Fee components.',
    'logged/dps/components/saver-fee': 'These cases configure Saver Fee components.',
    'logged/dps/components/bad-weather-surcharge': 'These cases configure Bad Weather Surcharge components.',
    'logged/dps/components/long-distance-fee': 'These cases configure Long Distance Fee components.',
    'logged/dps/components/payment-method-fee': 'These cases configure Payment Method Fee components.',
    'logged/dps/components/logistics-fee': 'These cases configure Logistics Fee components.',
    'logged/dps/assignments': 'These cases configure DPS Assignments. Vendor filters, conditions, priorities, and component selections should be expressed through user-visible UI language.',
    'logged/dps/assignments/automatic-assignment': 'These cases configure Automatic Scheme Assignments (ASA).',
    'logged/dps/assignments/component-overrides': 'These cases configure Component Overrides.',
    'logged/dps/assignments/subscriptions': 'These cases configure Subscription Rules.',
    'logged/dps/assignments/campaigns': 'These cases configure Campaigns and campaign-specific targeting or override components.',
    'logged/dps/assignments/experiments': 'These cases configure DPS Experiments.',
    'logged/dps/assignments/experiments/standard': 'These cases configure Standard Experiments.',
    'logged/dps/assignments/experiments/incentive': 'These cases configure Incentive Experiments.',
    'logged/dps/assignments/experiments/subscriber': 'These cases configure Subscriber Experiments.',
    'logged/dps/assignments/experiments/switchback': 'These cases configure Switchback tests through the experiment workflow.',
    'logged/dps/assignments/experiments/multi-armed-bandit': 'These cases configure Multi-Armed Bandit behavior through the experiment workflow.',
    'logged/dps/assignments/experiments/partial': 'These cases cover partial experiment behavior where intentionally empty component fields inherit from lower assignments.',
    'logged/dps/assignments/experiments/concurrent': 'These cases cover concurrent experiment activation behavior, zone overlap validation, and vendor parent vertical behavior.',
    'logged/dps/validate/vendors': 'These cases use Validate > Vendors to inspect vendor assignment, scheme, and component details.',
    'logged/dps/validate/validator': 'These cases use Validate > Validator to simulate a customer/order scenario and inspect calculated pricing output.',
}


def normalize_text(s: str) -> str:
    return (s.replace('\ufb01','fi').replace('\ufb02','fl').replace('’',"'")
             .replace('‘',"'").replace('“','"').replace('”','"').replace('–','-').replace('—','-')
             .replace('\u00a0',' '))

def slugify(s):
    s = normalize_text(s).lower()
    s = re.sub(r'\([^)]*\)', '', s)
    s = re.sub(r'[^a-z0-9]+', '-', s).strip('-')
    return re.sub(r'-+', '-', s)[:90] or 'case'

def get_title(doc, page_num):
    if page_num in title_overrides:
        return title_overrides[page_num]
    p=doc[page_num-1]
    spans=[]
    for b in p.get_text('dict')['blocks']:
        for line in b.get('lines',[]):
            for span in line.get('spans',[]):
                text=normalize_text(span['text'].strip())
                if text and 'Delivery Hero Proprietary' not in text and not text.isdigit():
                    spans.append((span['size'], span['bbox'][1], span['bbox'][0], text))
    big=[t for t in spans if t[0]>=15]
    if big:
        big=sorted(big, key=lambda x:(x[1],x[2]))
        # join same top row if close
        y0=big[0][1]
        parts=[x[3] for x in big if abs(x[1]-y0)<5]
        return ' '.join(parts)
    lines=clean_lines(p.get_text('text'))
    return lines[0] if lines else f'Slide {page_num}'

def clean_lines(text):
    text=normalize_text(text)
    lines=[]
    for raw in text.splitlines():
        line=raw.strip()
        if not line: continue
        if 'Delivery Hero Proprietary' in line: continue
        if re.fullmatch(r'\d+', line): continue
        if line in {'●','○','•','x','❌'}: continue
        # Drop image callout-only numbers etc.
        if re.fullmatch(r'[0-9 ]+', line): continue
        lines.append(line)
    return lines

def extract_instructions(doc, page_num, title):
    lines=clean_lines(doc[page_num-1].get_text('text'))
    title_parts=[x.strip() for x in re.split(r'[:\-]', title) if x.strip()]
    # Drop obvious headings and repeated title fragments.
    filtered=[]
    for line in lines:
        if line == title or line in title_parts:
            continue
        if line in {'Contents','Introduction to DPS','Access to DPS','Components','Assignments','Validate','Production Access','Staging Access'}:
            continue
        if line.startswith('Delivery Hero'):
            continue
        # These section headings are not instructions.
        if line in {'Base Components','Add-on /','Partial Components','Fee Details - Example','Assignments','JSON','Customer Details','Order Details'}:
            continue
        filtered.append(line)
    # Build rough steps by grouping continuations.
    starts = re.compile(r"^(?:\(?optional\)?|\(if condition is active\)|\(Un\)Tick|When |Once |For |In |To |Set |Select |Click |Check |Choose |Open |Go to |Add |Remove |Load |Download |Upload |Fill |Input |Activate |Define |Edit |See |Import |Organise |Save |Create |Request |Search |Use |Leave |Enable |Make sure|Review|Vendor:|Basket Value|Delivery Type|Schedule Delivery Time|Conditions|Timestamp|User ID|Customer ID)", re.I)
    steps=[]
    cur=''
    for line in filtered:
        if starts.match(line) or not cur:
            if cur:
                steps.append(cur.strip())
            cur=line
        else:
            # Join continuation line unless it looks like a table field line from CSV page.
            if cur.endswith('-'):
                cur += line
            else:
                cur += ' ' + line
    if cur: steps.append(cur.strip())
    # Keep nontrivial.
    steps=[s for s in steps if len(s)>5]
    # Remove remaining title-like repetition.
    steps=[s for s in steps if s != title and not s.startswith('Delivery Hero')]
    # Truncate very long conceptual paragraphs if not in usage pages? Keep first 12 instructions.
    return steps

def transform_step(s, title):
    s=normalize_text(s)
    # Remove numeric prefixes inside a line.
    s=re.sub(r'^\d+\s+', '', s).strip()
    # Fix frequent typos/OCR oddities.
    s=s.replace('scpecifically','specifically').replace('conﬁguration','configuration')
    # Canonicalize common manual phrasing.
    repl=[
        (r'^Set a meaningful Base Component Name$', 'Fill "Base Component Name" with a unique component name for this case.'),
        (r'^Set a meaningful (.+?) Name$', r'Fill "\1 Name" with a unique value for this case.'),
        (r'^Set a meaningful (.+?) Rule Name$', r'Fill "\1 Rule Name" with a unique value for this case.'),
        (r'^Set a meaningful (.+?) Override Rule Name$', r'Fill "\1 Override Rule Name" with a unique value for this case.'),
        (r'^When the configuration is ready, do not forget to toggle Activate (.+?) ON$', r'Turn "Activate \1" on when the configuration is ready.'),
        (r'^Click Save or Cancel to finalise and record or to drop the component configuration$', 'Save the component configuration.'),
        (r'^Click Save Assignment or Cancel to finalise and record or to drop the Assignment configuration$', 'Save the assignment configuration.'),
        (r'^Click Save Subscription Rule or Cancel to finalise and record or to drop the Assignment configuration$', 'Save the subscription rule.'),
        (r'^Click Save Campaign or Cancel to finalise and record or to drop the Assignment configuration$', 'Save the campaign.'),
        (r'^Click Save Experiment or Cancel to finalise or to drop the Experiment\.?$', 'Save the experiment.'),
        (r'^Save or Cancel changes$', 'Save the priority changes.'),
        (r'^Organise the hierarchy by clicking and dragging the ASA$', 'Drag an Automatic Assignment to the desired priority rank.'),
        (r'^Organise the hierarchy by clicking and dragging the Override$', 'Drag a Component Override to the desired priority rank.'),
        (r'^Organise the hierarchy by dragging the Subscription$', 'Drag a Subscription Rule to the desired priority rank.'),
        (r'^Organise the hierarchy by dragging the Campaign$', 'Drag a Campaign to the desired priority rank.'),
        (r'^Click Add More Intervals if additional (.+?) are needed$', r'Add another interval when this case needs additional \1.'),
        (r'^Click Add (.+?) if additional (.+?) are needed$', r'Add another \1 when this case needs additional \2.'),
        (r'^Add Filter to select the vendor\(s\) to be associated with(.+)$', 'Add a vendor filter for the target vendors.'),
        (r'^Set the Value\(s\) according to the type of Filter selected$', 'Fill the selected vendor-filter value.'),
        (r'^Click the three vertical points to display a vendor\'s assignment, scheme and component details$', 'Open the vendor row actions menu to display assignment, scheme, and component details.'),
        (r'^Load Vendors once a filter\(s\) is \(are\) parameterized$', 'Load vendors after the filters are parameterized.'),
        (r'^Remove a filter if needed$', 'Remove a vendor filter when the case covers filter removal.'),
        (r'^Edit Filter if need to modify values in filter or add another filter$', 'Edit the vendor filter when the case changes filter values or adds another filter.'),
        (r'^Click an Assignment Name to display a vendor\'s assignment$', 'Open an assignment from the assignment name.'),
        (r'^Click a Scheme/Component\(s\) to display a vendor\'s Scheme or Component\(s\)$', 'Open a scheme or component from the vendor details view.'),
        (r'^Go to tab: Validate$', 'Open the Validate tab.'),
        (r"^Click on 'Validator'$", 'Choose Validator.'),
        (r'^Add Customer, Subscription  and Order Details \(Next slide\)$', 'Fill customer, subscription, and order details.'),
    ]
    for pat, rep in repl:
        if re.match(pat, s, flags=re.I):
            return re.sub(pat, rep, s, flags=re.I)
    # Field-friendly aliases for visible inputs.
    simple_fields = [
        ('Set the Delivery Fee', 'Fill "Delivery Fee" with a valid amount'),
        ('Input a Minimum Order Value', 'Fill "Minimum Order Value" with a valid amount'),
        ('Input a Flat Minimum Order Value', 'Fill "Flat Minimum Order Value" with a valid amount'),
        ('Set the desired Service Fee value', 'Fill "Service Fee" with a valid value'),
        ('Set the desired Priority Fee', 'Fill "Priority Fee" with a valid value'),
        ('Set the desired Saver Fee', 'Fill "Saver Fee" with a valid value'),
        ('Set the desired Logistics Fee value', 'Fill "Logistics Fee" with a valid value'),
        ('Set fee in absolute value for payment method', 'Fill the payment method fee with a valid absolute amount for'),
    ]
    for prefix, replacement in simple_fields:
        if s.startswith(prefix):
            tail = s[len(prefix):].strip()
            s = replacement + ((' ' + tail) if tail else '')
    # Normalize common patterns.
    s=re.sub(r'Click Save (.+?) or Cancel.*', r'Save \1.', s, flags=re.I)
    s=re.sub(r'Click (.+?) or Cancel.*', r'Choose \1 for the save path.', s, flags=re.I)
    s=re.sub(r'\s+', ' ', s).strip()
    # Make directives sentence-like.
    if not s.endswith(('.', ':', '?')):
        s += '.'
    return s

def page_folder(page):
    if page in [6,7,8,9]: return 'external/access-request'
    if page in [12,13,14]: return 'logged/dps/access'
    if page in [21,22]: return 'logged/dps/comments'
    if page in [32,33]: return 'logged/dps/cofunding/hungerstation'
    if page in [40,88]: return 'logged/dps/components'
    if page in [43,44]: return 'logged/dps/components/delivery-fee'
    if page in [48,49,50,51,52,53]: return 'logged/dps/components/minimum-order-value'
    if page in [57,58,59]: return 'logged/dps/components/fleet-delay-fee'
    if page in [63]: return 'logged/dps/components/basket-value'
    if page in [66,67]: return 'logged/dps/components/service-fee'
    if page in [70]: return 'logged/dps/components/priority-fee'
    if page in [73]: return 'logged/dps/components/saver-fee'
    if page in [76]: return 'logged/dps/components/bad-weather-surcharge'
    if page in [79]: return 'logged/dps/components/long-distance-fee'
    if page in [82]: return 'logged/dps/components/payment-method-fee'
    if page in [85,86]: return 'logged/dps/components/logistics-fee'
    if page in [91,92,93,94,95,96,97,98]: return 'logged/dps/assignments/automatic-assignment'
    if page in [101,102,103,105,107,109,111,113,115,117,119]: return 'logged/dps/assignments/component-overrides'
    if page in [122,123,124,125,126,127,128,129,130]: return 'logged/dps/assignments/subscriptions'
    if page in [133,134,135,136,137,138,139,140,141,142]: return 'logged/dps/assignments/campaigns'
    if page in [152,153,154,155,156]: return 'logged/dps/assignments/experiments'
    if page in [159,160,161,162,163,164,165,166,167]: return 'logged/dps/assignments/experiments/standard'
    if page in [171,172,173,174,175,176,177,178,179,180,181]: return 'logged/dps/assignments/experiments/incentive'
    if page in [184,185,186,187,188,189,190,191,192,193,194]: return 'logged/dps/assignments/experiments/subscriber'
    if page in [197,198]: return 'logged/dps/assignments/experiments/switchback'
    if page in [201,202]: return 'logged/dps/assignments/experiments/multi-armed-bandit'
    if page in [206]: return 'logged/dps/assignments/experiments/partial'
    if page in [213,214]: return 'logged/dps/assignments/experiments/concurrent'
    if page in [219,220,221]: return 'logged/dps/validate/vendors'
    if page in [222,223,224]: return 'logged/dps/validate/validator'
    return 'logged/dps/misc'

def macro_slug(folder, title):
    parts=[p for p in folder.split('/') if p not in ['logged','dps','external']]
    core=slugify(title).replace('-', '.')
    return '.'.join(parts+[core]).replace('..','.')

def case_goal(title):
    t=title
    if t.startswith('DF:') or 'Fee' in t or 'MOV' in t or 'Surcharge' in t:
        return f'Configure {t}'
    if 'Create' in t:
        return t
    if 'Priority' in t:
        return f'Update {t.lower()}'
    if 'Validator' in t:
        return f'Use {t}'
    if 'Vendors' in t:
        return f'Inspect vendors with {t}'
    return f'Use {t}'

def default_assumptions(folder, title):
    assumptions=[]
    if folder.startswith('logged/dps'):
        assumptions.append('Assume a logged-in DPS user is using the staging environment unless this case explicitly says otherwise.')
        assumptions.append('Assume the intended country and Global Entity are selected before mutating DPS data.')
    if '/components' in folder:
        assumptions.append('Use a unique component name so the row can be found without colliding with existing data.')
    if '/assignments' in folder:
        assumptions.append('Use test vendors or safe staging vendors when a vendor filter is required.')
    if folder.startswith('external'):
        assumptions.append('Assume the actor is using the Service Desk access-request wizard, not the DPS Dashboard itself.')
    return assumptions

def maybe_assertions(steps, folder, title):
    joined=' '.join(steps).lower()
    assertions=[]
    if 'save' in joined or 'request access' in joined or 'upload csv' in joined:
        assertions.append('The success or saved confirmation should appear.')
    if '/components' in folder and ('save' in joined or 'component' in title.lower()):
        assertions.append('The relevant component table should contain the created or updated item.')
    if '/assignments' in folder and ('save' in joined or 'assignment' in title.lower() or 'campaign' in title.lower() or 'subscription' in title.lower() or 'experiment' in title.lower()):
        assertions.append('The relevant assignment list should contain the created or updated item.')
    if '/validate/vendors' in folder:
        assertions.append('The vendor results should show rows matching the selected filter.')
    if '/validate/validator' in folder:
        assertions.append('The validator output should show fee details and assignment references for the simulated order.')
    # Remove duplicates.
    seen=[]
    for a in assertions:
        if a not in seen: seen.append(a)
    return seen

# Additional vocabulary/context fragments derived from conceptual pages.
vocabulary_fragments = {
    'logged/dps/assignments/_vendor-filter-vocabulary.spec.md': '''# Vendor filter vocabulary

Source: DPS User Manual, slide 36.

All assignment cases may use vendor filters in human-language form.
The compiler should map these phrases to the DPS vendor group filter UI.

Allowed vendor-filter concepts from the manual:

- AB Test.
- Activation Date.
- Chain ID.
- Chain Name.
- Customer Types.
- Delivery Types.
- Key Account.
- Marketing Tag.
- Name.
- Tags.
- Vendor IDs.
- Vertical Type.
- Zone IDs.
- Zone Names.

Do not use Price Scheme IDs as a preferred filter concept because the manual marks it as deprecated.
''',
    'logged/dps/components/_component-taxonomy.spec.md': '''# Component taxonomy

Source: DPS User Manual, slide 39.

All component cases should use the DPS component names as user-visible domain language.

Base components:

- Delivery Fee.
- Minimum Order Value.

Add-on or partial components:

- Service Fee.
- Fleet Delay.
- Basket Value.
- Priority Fee.
- Saver Fee.
- Bad Weather Surcharge.
- Cash on Delivery / Payment Method Fee.
- Long Distance Fee.
- Logistics Fee.
'''
}

# Clean output.
if OUT.exists(): shutil.rmtree(OUT)
OUT.mkdir(parents=True)

# Create context fragments.
contexts = {
    'src/_context.spec.md': '''# Root context

All files in this generated corpus are seed authoring specs derived from the DPS User Manual.
They are intended for the human-friendly source layer of the Vite plugin, not as hand-maintained Gherkin.

Use visible UI language only.
Do not write raw CSS selectors, DOM class names, network requests, implementation-specific state names, or arbitrary waits.
Prefer concrete UI micro-stories: open a tab, fill a visible field, check a visible option, save, and assert visible feedback.

Generated baseline:

- Primary strategy: ui-test-pipeline-living-strategy-v0.9.
- DPS companion: dps-natural-language-scenario-samples-v0.6.
''',
    'src/logged/_context.spec.md': '''# Logged-in context

All cases under this folder start with a logged-in user unless a child fragment explicitly overrides it.
Use a write-capable DPS persona for cases that create, edit, save, upload, activate, or delete DPS data.
Use a read-capable DPS persona for validation-only and inspection-only cases.
''',
    'src/logged/dps/_context.spec.md': '''# DPS dashboard context

All cases under this folder run inside the DPS Dashboard.
Use staging by default.
Select the intended country and Global Entity before performing any configuration.
Do not run generated mutation cases against production unless a local spec explicitly overrides the environment and safety mode.
''',
    'src/external/_context.spec.md': '''# External workflow context

Cases under this folder describe prerequisite workflows outside the DPS Dashboard, such as access requests.
These are included because the manual describes them as user-facing steps, but they may require a different runner, fixture, or system boundary.
'''
}
for rel, text in contexts.items():
    path=OUT/rel
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(textwrap.dedent(text).strip()+"\n", encoding='utf-8')
for folder, text in section_context.items():
    path=OUT/'src'/folder/'_context.spec.md'
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(f"# Context for {folder}\n\n{text}\n\nA child case may explicitly override this context using phrases such as `For this case only`, `override`, or `instead of`.\n", encoding='utf-8')
for rel, text in vocabulary_fragments.items():
    path=OUT/'src'/rel
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(textwrap.dedent(text).strip()+"\n", encoding='utf-8')

# Generate case files.
doc=fitz.open(PDF)
manifest=[]
folder_counts=defaultdict(int)
for page in selected_pages:
    title=get_title(doc,page)
    folder=page_folder(page)
    steps_raw=extract_instructions(doc,page,title)
    # Limit excessively conceptual pages but keep source notes; for pages with few good steps, use title as goal.
    steps=[transform_step(s,title) for s in steps_raw]
    # Merge common split activation lines from slide extraction.
    merged=[]
    i=0
    while i < len(steps):
        cur=steps[i]
        nxt=steps[i+1] if i+1 < len(steps) else ''
        if cur.lower().startswith('when the configuration is ready') and nxt.lower().startswith('toggle activate'):
            label=nxt.replace('toggle ', '').replace(' ON.', '').replace(' ON', '').strip()
            merged.append(f'Turn "{label}" on when the configuration is ready.')
            i += 2
            continue
        merged.append(cur)
        i += 1
    steps=merged
    # remove duplicate adjacent/title noise
    clean=[]
    for s in steps:
        if s not in clean and not s.lower().startswith(title.lower()):
            clean.append(s)
    steps=clean
    # If too verbose, keep top relevant statements (but not too few)
    if len(steps)>18:
        steps=steps[:18]
    assumptions=default_assumptions(folder,title)
    assertions=maybe_assertions(steps,folder,title)
    macro=macro_slug(folder,title)
    filename=f"slide-{page:03d}-{slugify(title)}.case.md"
    outpath=OUT/'src'/folder/filename
    outpath.parent.mkdir(parents=True, exist_ok=True)
    source_intent=f"The manual slide describes how a user interacts with DPS UI for: {title}."
    lines=[]
    lines.append(f"# Slide {page:03d} - {title}")
    lines.append("")
    lines.append(f"Source: `DPS User Manual`, slide {page}.")
    lines.append("Generated status: seed spec, review before execution.")
    lines.append("Generated target: human-language source spec for the Vite plugin.")
    lines.append("")
    lines.append("## Source intent")
    lines.append("")
    lines.append(source_intent)
    lines.append("")
    lines.append("## Inherited and local context")
    lines.append("")
    for a in assumptions:
        lines.append(a)
    lines.append("")
    lines.append("## Case")
    lines.append("")
    lines.append(case_goal(title)+".")
    lines.append("")
    if steps:
        for s in steps:
            # Avoid repeating the same case title as a step.
            if slugify(s) == slugify(title):
                continue
            lines.append(s)
    else:
        lines.append(f"Open the DPS screen related to {title}.")
        lines.append("Complete the visible fields described by the manual slide.")
    if assertions:
        lines.append("")
        for a in assertions:
            lines.append(a)
    lines.append("")
    lines.append("## Compiler hints")
    lines.append("")
    lines.append(f"- Suggested macro: `{macro}`.")
    lines.append(f"- Source slide: `{page}`.")
    lines.append(f"- Source folder: `{folder}`.")
    lines.append("- Prefer role, label, and accessible-name based locators when compiling to Playwright.")
    lines.append("- Treat this file as source sugar; generated Gherkin and Cucumber glue are build artifacts.")
    lines.append("")
    lines.append("## Manual phrases retained for review")
    lines.append("")
    if steps_raw:
        for raw in steps_raw[:24]:
            lines.append(f"- {raw}")
    else:
        lines.append("- No structured manual phrases were extracted from this slide.")
    outpath.write_text("\n".join(lines).strip()+"\n", encoding='utf-8')
    manifest.append({
        'slide': page,
        'title': title,
        'sourcePath': str(outpath.relative_to(OUT)),
        'folder': folder,
        'suggestedMacro': macro,
        'stepCount': len(steps),
    })
    folder_counts[folder]+=1

# README and index.
selected_sorted=sorted(manifest, key=lambda x:x['slide'])
readme=f'''# DPS UI usage specs generated from the user manual

This package contains human-language seed specs generated from the uploaded `DPS User Manual` PDF.

The selection rule was: include slides that describe an operational UI workflow, UI action, data entry pattern, validation workflow, priority editing workflow, upload workflow, or output-inspection workflow. Title slides, conceptual-only slides, glossary slides, and pure support/reference slides were excluded.

Generated corpus summary:

- Selected source slides: {len(selected_sorted)}.
- Authoring format: `.case.md` files and `_context.spec.md` fragments.
- Intended compiler: the Vite plugin / build-time compiler described in the primary strategy document.
- Compatibility target: generated Gherkin/Cucumber/Playwright artifacts, not hand-maintained Gherkin.

## Important review note

These are seed specs. They intentionally preserve manual wording and convert it into concrete UI micro-stories where possible. Before running them, bind their phrases to the UI catalog, selector catalog, fixture catalog, macro catalog, and capability matrix.

## Structure

```text
src/
  _context.spec.md
  external/
    access-request/
  logged/
    _context.spec.md
    dps/
      _context.spec.md
      access/
      comments/
      cofunding/
      components/
      assignments/
      validate/
```

## Source philosophy

The files use human-language fragments and cases. They do not use YAML or TypeScript config as the author-facing inheritance model. Folder-level context comes from `_context.spec.md` fragments and is accumulated by the Vite plugin as it traverses nested folders.
'''
(OUT/'README.md').write_text(readme.strip()+"\n", encoding='utf-8')

index_lines=['# Generated spec index','',f'Total selected slides: {len(selected_sorted)}.','', '| Slide | Title | Path |', '|---:|---|---|']
for m in selected_sorted:
    index_lines.append(f"| {m['slide']} | {m['title'].replace('|','/')} | `{m['sourcePath']}` |")
(OUT/'INDEX.md').write_text('\n'.join(index_lines)+"\n", encoding='utf-8')

folder_lines=['# Folder summary','', '| Folder | Case files |', '|---|---:|']
for folder,count in sorted(folder_counts.items()):
    folder_lines.append(f"| `{folder}` | {count} |")
(OUT/'FOLDER_SUMMARY.md').write_text('\n'.join(folder_lines)+"\n", encoding='utf-8')

excluded_note='''# Exclusion notes

The generator did not create one spec per PDF page. It selected slides that describe how a user interacts with the app or adjacent workflow tooling.

Excluded categories include:

- cover, table of contents, and section divider slides;
- conceptual-only pricing, assignment, discount, and experiment explanations with no direct UI action;
- pure glossary and FAQ/support slides;
- external links with no described UI workflow;
- diagrams that explain pricing behavior but do not describe user actions.

Some included slides are intentionally marked as seed specs even when they are partly conceptual, because they contain a concrete user-facing validation, upload, priority editing, or configuration behavior that can become a UI test.
'''
(OUT/'EXCLUSION_NOTES.md').write_text(excluded_note.strip()+"\n", encoding='utf-8')

manifest_obj={
    'sourcePdf': 'DPS User Manual (1).pdf',
    'generatedAt': datetime.datetime.now(datetime.timezone.utc).isoformat(),
    'version': '0.1',
    'primaryStrategyBaseline': 'ui-test-pipeline-living-strategy-v0.9',
    'dpsScenarioBaseline': 'dps-natural-language-scenario-samples-v0.6',
    'selectedSlideCount': len(selected_sorted),
    'selectedSlides': selected_sorted,
    'folderCounts': dict(sorted(folder_counts.items())),
    'notes': 'Seed human-language specs. Review and bind to DSL catalog before execution.'
}
(OUT/'manifest.json').write_text(json.dumps(manifest_obj, indent=2), encoding='utf-8')

# Create zip
if ZIP.exists(): ZIP.unlink()
with zipfile.ZipFile(ZIP, 'w', zipfile.ZIP_DEFLATED) as z:
    for path in sorted(OUT.rglob('*')):
        if path.is_file():
            z.write(path, path.relative_to(OUT.parent))
print(ZIP)
print('files', sum(1 for p in OUT.rglob('*') if p.is_file()))
print('case files', len(list(OUT.rglob('*.case.md'))))
