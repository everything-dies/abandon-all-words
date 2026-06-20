import fitz
import os, re, json, csv, zipfile, shutil, textwrap
from pathlib import Path
from datetime import datetime, timezone

PDF = Path('/mnt/data/DPS User Manual (1).pdf')
OUT_ROOT = Path('/mnt/data/dps-ui-specs-from-user-manual-v0.1')
ZIP = Path('/mnt/data/dps-ui-specs-from-user-manual-v0.1.zip')

if OUT_ROOT.exists():
    shutil.rmtree(OUT_ROOT)
OUT_ROOT.mkdir(parents=True)

# --- PDF extraction helpers ---
DOC = fitz.open(str(PDF))

def clean_text(s: str) -> str:
    repl = {
        '\ufb01': 'fi', '\ufb02': 'fl',
        '“': '"', '”': '"', '‘': "'", '’': "'",
        '–': '-', '—': '-', '→': '->', '⚠': 'Warning:',
        '\u00a0': ' ',
    }
    for a,b in repl.items(): s = s.replace(a,b)
    s = re.sub(r'[ \t]+', ' ', s)
    return s.strip()

def page_lines(page_no: int):
    text = DOC[page_no-1].get_text('text')
    lines=[]
    for l in text.splitlines():
        l=clean_text(l)
        if not l: continue
        if l.startswith('Delivery Hero Proprietary') or l == str(page_no) or l == '2025':
            continue
        lines.append(l)
    return lines

def meaningful_title(page_no:int, fallback=None):
    lines=page_lines(page_no)
    # Prefer explicit known titles if in title_overrides
    if fallback:
        return fallback
    for l in lines:
        if re.fullmatch(r'\d{1,2}', l):
            continue
        # skip fragment-only titles for section labels if enough later? no
        return l
    return f'DPS slide {page_no}'

def extract_steps(page_no:int):
    lines=page_lines(page_no)
    steps=[]
    i=0; seen=set(); last=0
    while i < len(lines):
        l=lines[i]
        m=re.match(r'^(\d{1,2})(?:[\s\-–.)]+(.+))?$', l)
        if m:
            n=int(m.group(1)); rem=clean_text(m.group(2) or '')
            # step numbers are usually ascending. Allow a starting 1-6 because some slides begin mid-sequence.
            if 1 <= n <= 40 and n not in seen and (last == 0 or n == last + 1):
                seen.add(n); last=n
                parts=[]
                if rem: parts.append(rem)
                j=i+1
                while j < len(lines):
                    nl=lines[j]
                    mm=re.match(r'^(\d{1,2})(?:[\s\-–.)]+(.+))?$', nl)
                    if mm:
                        nn=int(mm.group(1))
                        if 1 <= nn <= 40 and nn not in seen and nn == last + 1:
                            break
                        # duplicate visual marker; stop collecting, but don't treat as new step
                        if nn in seen or nn <= last:
                            break
                    if re.fullmatch(r'\d{1,2}', nl):
                        break
                    parts.append(nl)
                    j+=1
                txt=clean_text(' '.join(parts))
                if re.search(r'[A-Za-z]', txt):
                    steps.append((n, txt))
                i=j
                continue
        i+=1
    return steps

def normalized_steps(page_no:int, manual_steps=None):
    if manual_steps:
        return [clean_text(s) for s in manual_steps]
    steps = [t for _,t in extract_steps(page_no)]
    out=[]
    for s in steps:
        s = clean_text(s)
        # remove common title fragments that extraction tacks onto final step
        s = re.sub(r'\s+(DF: Distance Based Delivery Fee|DF: Flat Delivery Fee|MOV: Drive Distance/Time MOV|Logistics Fee Overrides|Long Distance Fee|Experiment: Import Automatic Assignment for Price Elasticity test \(3/3\)|Price Scheme: Create a component)$', '', s)
        # turn save/cancel alternatives into deterministic save path
        s = re.sub(r'Click Save or Cancel to finalise and record or to drop the component configuration', 'Save the component configuration', s, flags=re.I)
        s = re.sub(r'Click Save (.+?) or Cancel to finalise and record or to drop the Override configuration', r'Save the \1', s, flags=re.I)
        s = re.sub(r'Click Save (.+?) or Cancel to finalise and record or to drop the Assignment configuration', r'Save the \1', s, flags=re.I)
        s = re.sub(r'Click Save (.+?) or Cancel to finalise or to drop the Experiment\.?', r'Save the \1', s, flags=re.I)
        s = re.sub(r'Save or Cancel changes', 'Save the changes', s, flags=re.I)
        s = re.sub(r'Click Save Campaign or Cancel to finalise and record or to drop the Assignment configuration', 'Save the campaign', s, flags=re.I)
        s = re.sub(r'Click Save Subscription Rule or Cancel to finalise and record or to drop the Assignment configuration', 'Save the subscription rule', s, flags=re.I)
        s = re.sub(r'Click Save Assignment or Cancel to finalise and record or to drop the Assignment configuration', 'Save the automatic assignment', s, flags=re.I)
        out.append(s)
    return out

def slugify(text):
    text = clean_text(text).lower()
    text = text.replace('&','and').replace('/','-')
    text = re.sub(r'[^a-z0-9]+','-',text).strip('-')
    return re.sub(r'-+','-',text)[:72] or 'spec'

# --- Selected usage-oriented slides ---
# kind: case | context
# external: non-DPS app, useful for access/support flows but probably not runtime candidate.
manual = {
    6: dict(path='src/external/access-request/production', title='Request DPS Dashboard production access - start request', kind='case', external=True,
            goal='Request production access for the DPS Dashboard through the access request wizard.',
            steps=['Open the Service Desk application access request form.', 'Continue from the welcome page.', 'Search for "Dynamic Pricing Service (logistics-dynamic-pricing)".', 'Continue to attributes.', 'Start the attributes step so namespaces can be selected.']),
    7: dict(path='src/external/access-request/production', title='Request DPS Dashboard production access - namespace and permissions', kind='case', external=True,
            goal='Complete the production access request with valid namespace and permission selections.',
            steps=['Request GLOBAL as the first namespace.', 'Add each entity namespace of interest with "+ Namespace".', 'Do not select ALL as a namespace.', 'Select either read or write permission.', 'Fill the reason field.', 'Continue to review.', 'Review the request.', 'Request access when the information is correct.']),
    8: dict(path='src/external/access-request/staging', title='Request DPS Dashboard staging access - start request', kind='case', external=True,
            goal='Request staging access for the DPS Dashboard through the access request wizard.',
            steps=['Open the Service Desk application access request form.', 'Continue from the welcome page.', 'Search for "Dynamic Pricing Service (logistics-dynamic-pricing)".', 'Continue to attributes.', 'Start the attributes step so namespaces can be selected.']),
    9: dict(path='src/external/access-request/staging', title='Request DPS Dashboard staging access - namespace and permissions', kind='case', external=True,
            goal='Complete the staging access request with the GLOBAL namespace and the required permission.',
            steps=['Add the namespace GLOBAL for staging access.', 'Do not use another namespace for staging access.', 'Select either read or write permission.', 'Fill the reason field.', 'Continue to review.', 'Review the request.', 'Request access when the information is correct.']),
    12: dict(path='src/logged/dps/access/production', title='Open DPS Dashboard from production Ops Portal', kind='case',
             goal='Open the DPS Dashboard from a selected production Ops Portal.',
             steps=['Open the Ops Portal for the brand of interest.', 'Find the Dynamic Pricing Service Dashboard app card.', 'Open the Dynamic Pricing Service Dashboard.', 'If access is blocked while connected to VPN, retry without VPN or capture the access-blocked state.']),
    13: dict(path='src/logged/dps/access/staging', title='Open DPS Dashboard from staging Ops Portal', kind='case',
             goal='Open the DPS Dashboard from staging and choose a Global Entity.',
             steps=['Open the DH Ops Portal.', 'Click "Dynamic Pricing Service Dashboard".', 'When DPS opens, select the Entity ID from the top-right dropdown.', 'For Woowa staging, open the Woowa staging entry.', 'Ignore country selection in staging and use the Global entity dropdown.']),
    14: dict(path='src/logged/dps/access/entity-selection', title='Select country and Global Entity', kind='case',
             goal='Select the country and Global Entity that will own subsequent DPS configurations.',
             steps=['Select the country of interest from the Country dropdown menu.', 'Select the Global Entity ID from the top-right dropdown menu.', 'Confirm that subsequent Price Scheme, Campaign, Automatic Assignment, Experiment, Subscription, and Optimization changes are associated with the selected Global Entity.']),
    21: dict(path='src/logged/dps/comments', title='View DPS comments on listing and configuration pages', kind='case',
             goal='Verify that comments added to components or assignments are visible in the listing tooltip and configuration page.',
             steps=['Open a component or assignment that already has a comment.', 'Hover or focus the comment indicator on the listing page.', 'Open the component or assignment configuration page.', 'Review the comment field on the configuration page.']),
    22: dict(path='src/logged/dps/comments', title='Add or update comment after saving configuration', kind='case',
             goal='Add a free-text comment from the save prompt after saving a component or assignment.',
             steps=['Save a component or assignment configuration.', 'Wait for the save comment prompt to appear.', 'Fill the comment field with a concise reason for the change.', 'Save the comment prompt.', 'Search for the comment text from DPS search.']),
    32: dict(path='src/logged/dps/validate/co-funding/hungerstation', title='Upload HungerStation basket-value co-funding CSV', kind='case',
             goal='Upload a basket-value co-funding CSV from the Validate tab.',
             steps=['Open the Validate tab.', 'Open the Co-Funding menu.', 'Download the template CSV.', 'Fill the CSV fields and save the file.', 'Choose the saved CSV file.', 'Upload the CSV file when the file is complete and loaded properly.']),
    33: dict(path='src/logged/dps/validate/co-funding/hungerstation', title='Basket-value co-funding CSV field rules', kind='context',
             goal='Define the CSV vocabulary and constraints used by basket-value co-funding upload specs.',
             steps=['CSV rows may identify vendors by vendor_id or chain_id.', 'Start date and end date use YYYY-MM-DD and are inclusive.', 'Basket value minimum and maximum thresholds are inclusive.', 'Funding amount values are numeric with two possible decimals.', 'Campaign, incentive experiment, and subscription IDs connect the row to the target assignment.', 'The same campaign or subscription must not overlap date ranges for the same vendor or chain.']),
    36: dict(path='src/logged/dps/assignments/vendor-filters', title='Vendor group filter vocabulary', kind='context',
             goal='Define the vendor filter names that can be used when creating assignments and experiments.',
             steps=['Available filters include AB Test, Activation Date, Chain ID, Chain name, Customer Types, Delivery Types, Key Account, Marketing Tag, Name, Tags, Vendor IDs, Vertical Type, Zone IDs, and Zone Names.', 'Do not use Price Scheme IDs because it is deprecated.']),
    40: dict(path='src/logged/dps/price-schemes/components', title='Open create component flow', kind='case', goal='Open the create-new-component form for a selected component type.',
             steps=['Open Price Schemes.', 'Open Components.', 'Choose the component type of interest.', 'Create a new component.']),
    43: dict(path='src/logged/dps/price-schemes/components/delivery-fee', title='Create distance-based Delivery Fee component', kind='case', goal='Create a distance-based Delivery Fee component.'),
    44: dict(path='src/logged/dps/price-schemes/components/delivery-fee', title='Create flat Delivery Fee component', kind='case', goal='Create a flat Delivery Fee component.'),
    48: dict(path='src/logged/dps/price-schemes/components/minimum-order-value', title='Select Minimum Order Value type', kind='case', goal='Choose the Minimum Order Value type before configuring the component.', steps=['Open the Minimum Order Value component create form.', 'Open the MOV Type selector.', 'Choose one MOV type: Drive Distance Dependent, Drive Time Dependent, Fleet Delay Dependent, or Flat MOV.', 'Confirm that the form displays the fields for the selected MOV type.']),
    49: dict(path='src/logged/dps/price-schemes/components/minimum-order-value', title='Create flat MOV component', kind='case', goal='Create a flat Minimum Order Value component.'),
    50: dict(path='src/logged/dps/price-schemes/components/minimum-order-value', title='Create drive distance or drive time MOV component', kind='case', goal='Create a distance- or time-dependent Minimum Order Value component.'),
    51: dict(path='src/logged/dps/price-schemes/components/minimum-order-value', title='Create fleet delay MOV component', kind='case', goal='Create a fleet-delay-dependent Minimum Order Value component.'),
    52: dict(path='src/logged/dps/price-schemes/components/minimum-order-value/small-basket-fee', title='Configure flat Small Basket Fee', kind='case', goal='Configure a flat Small Basket Fee on a Minimum Order Value component.'),
    53: dict(path='src/logged/dps/price-schemes/components/minimum-order-value/small-basket-fee', title='Configure distance-based Small Basket Fee', kind='case', goal='Configure a distance-based Small Basket Fee on a Minimum Order Value component.'),
    57: dict(path='src/logged/dps/price-schemes/components/fleet-delay-fee', title='Create percentage Fleet Delay Fee - basic fields', kind='case', goal='Start a percentage Fleet Delay Fee component.'),
    58: dict(path='src/logged/dps/price-schemes/components/fleet-delay-fee', title='Create percentage Fleet Delay Fee - thresholds', kind='case', goal='Configure distance/time and fleet-delay thresholds for a percentage Fleet Delay Fee.'),
    59: dict(path='src/logged/dps/price-schemes/components/fleet-delay-fee', title='Create absolute Fleet Delay Fee', kind='case', goal='Create an absolute Fleet Delay Fee component.'),
    63: dict(path='src/logged/dps/price-schemes/components/basket-value', title='Create Basket Value delivery deal component', kind='case', goal='Create a Basket Value based delivery deal component.'),
    66: dict(path='src/logged/dps/price-schemes/components/service-fee', title='Create absolute Service Fee component', kind='case', goal='Create an absolute Service Fee component.'),
    67: dict(path='src/logged/dps/price-schemes/components/service-fee', title='Create percentage Service Fee component', kind='case', goal='Create a percentage Service Fee component with optional min and max caps.'),
    70: dict(path='src/logged/dps/price-schemes/components/priority-fee', title='Create Priority Fee component', kind='case', goal='Create a Priority Fee component.'),
    73: dict(path='src/logged/dps/price-schemes/components/saver-fee', title='Create Saver Fee component', kind='case', goal='Create a Saver Fee component.'),
    76: dict(path='src/logged/dps/price-schemes/components/bad-weather-surcharge', title='Create Bad Weather Surcharge component', kind='case', goal='Create a Bad Weather Surcharge component.'),
    79: dict(path='src/logged/dps/price-schemes/components/long-distance-fee', title='Create Long Distance Fee component', kind='case', goal='Create a Long Distance Fee component.'),
    82: dict(path='src/logged/dps/price-schemes/components/payment-method-fee', title='Create Payment Method Fee component', kind='case', goal='Create a Payment Method Fee component for Cash on Delivery.'),
    85: dict(path='src/logged/dps/price-schemes/components/logistics-fee', title='Create absolute Logistics Fee component', kind='case', goal='Create an absolute Logistics Fee component.'),
    86: dict(path='src/logged/dps/price-schemes/components/logistics-fee', title='Create percentage Logistics Fee component', kind='case', goal='Create a percentage Logistics Fee component with optional min and max caps.'),
    88: dict(path='src/logged/dps/assignments/component-requirements', title='Open component requirements matrix for scheme assignments', kind='case', goal='Open the matrix that explains which components are required by each scheme assignment.'),
    91: dict(path='src/logged/dps/assignments/automatic-assignment', title='Open create Automatic Assignment flow', kind='case', goal='Open the create-new Automatic Assignment form.'),
    92: dict(path='src/logged/dps/assignments/automatic-assignment', title='Configure Automatic Assignment basics', kind='case', goal='Configure the basic fields, target metric, vendor filters, and components for an Automatic Assignment.'),
    93: dict(path='src/logged/dps/assignments/automatic-assignment', title='Add Automatic Assignment condition parameters', kind='case', goal='Add location and time-based condition parameters to an Automatic Assignment.'),
    94: dict(path='src/logged/dps/assignments/automatic-assignment', title='Configure Automatic Assignment HVA, location, and daily recurrence', kind='case', goal='Configure HVA, customer location, and daily time recurrence for an Automatic Assignment.', steps=['When conditions are active, select a High Value Action if required.', 'When customer location is active, select a location in the Customer Location tab.', 'When time recurrence is active, select Repeat Daily.', 'Set the daily Start Time and End Time.']),
    95: dict(path='src/logged/dps/assignments/automatic-assignment', title='Configure Automatic Assignment weekly recurrence', kind='case', goal='Configure weekly recurrence for an Automatic Assignment.', steps=['When time recurrence is active, select Repeat Weekly.', 'Toggle All Day on for full-day configuration, or off for time-of-day adjustments.', 'If All Day is off, set Start Time and End Time.', 'Select the days of the week in Repeat on.']),
    96: dict(path='src/logged/dps/assignments/automatic-assignment', title='Save Automatic Assignment and order priorities', kind='case', goal='Save an Automatic Assignment and adjust condition priority order.', steps=['If necessary, create another priority with Add Condition.', 'Drag priorities into the desired order.', 'Verify that priorities at the top take precedence.', 'Save the automatic assignment.']),
    97: dict(path='src/logged/dps/assignments/automatic-assignment/priority', title='Open ASA priority editor', kind='case', goal='Open the priority editor for Automatic Assignments.', steps=['Open Automatic Assignments.', 'Click Edit Priority.']),
    98: dict(path='src/logged/dps/assignments/automatic-assignment/priority', title='Reorder ASA priority', kind='case', goal='Reorder Automatic Assignment priority and save the changes.', steps=['Drag an Automatic Assignment to the desired priority rank.', 'Save the priority changes.']),
    101: dict(path='src/logged/dps/assignments/component-overrides', title='Open create Component Override flow', kind='case', goal='Open the create-new Component Override form.', steps=['Open Automatic Assignments.', 'Select the component type to override.', 'Create a new override.']),
    102: dict(path='src/logged/dps/assignments/component-overrides/priority', title='Open Component Override priority editor', kind='case', goal='Open the priority editor for component overrides.', steps=['Select a component override.', 'Click Edit Priority.']),
    103: dict(path='src/logged/dps/assignments/component-overrides/priority', title='Reorder Component Override priority', kind='case', goal='Reorder Component Override priority and save the changes.', steps=['Drag a component override to the desired priority rank.', 'Save the priority changes.']),
    122: dict(path='src/logged/dps/assignments/subscriptions', title='Open create Subscription Rule flow', kind='case', goal='Open the create-new Subscription Rule form.', steps=['Open Subscriptions.', 'Create a Subscription Rule.']),
    123: dict(path='src/logged/dps/assignments/subscriptions/priority', title='Open Subscription priority editor', kind='case', goal='Open the priority editor for subscription rules.', steps=['Open Subscriptions.', 'Click Edit Priority.']),
    124: dict(path='src/logged/dps/assignments/subscriptions/priority', title='Reorder Subscription priority', kind='case', goal='Reorder subscription rules and save the changes.', steps=['Drag a subscription rule to the desired priority rank.', 'Save the priority changes.']),
    133: dict(path='src/logged/dps/assignments/campaigns', title='Open create Campaign flow', kind='case', goal='Open the create-new Campaign form.', steps=['Open Campaigns.', 'Create a new campaign.']),
    134: dict(path='src/logged/dps/assignments/campaigns/priority', title='Open Campaign priority editor', kind='case', goal='Open the priority editor for campaigns.', steps=['Open Campaigns.', 'Click Edit Priority.']),
    135: dict(path='src/logged/dps/assignments/campaigns/priority', title='Reorder Campaign priority', kind='case', goal='Reorder campaigns and save the changes.', steps=['Drag a campaign to the desired priority rank.', 'Save the priority changes.']),
    145: dict(path='src/external/meal-for-one-requests', title='Request Meal For One setup', kind='context', external=True, goal='Document the non-dashboard request inputs needed for a Meal For One setup.', steps=['Meal For One cannot currently be configured from the DPS Dashboard.', 'Regional or local teams must reach out to DPS engineering for setup.', 'The request should include time period, vendor IDs or ASA ID, and pricing values for Delivery Fee, Service Fee, and Minimum Order Value.', 'To check M41 configuration, create a request and specify the configuration of interest.']),
    152: dict(path='src/logged/dps/assignments/experiments/import-asa', title='Import ASA as Experiment target groups', kind='case', goal='Import an Automatic Assignment as experiment target groups.', steps=['Choose an Automatic Assignment.', 'Click Import As.', 'Select Automatic Assignment Target Groups.']),
    153: dict(path='src/logged/dps/assignments/experiments/import-asa', title='Import ASA for Price Elasticity test', kind='case', goal='Import an Automatic Assignment to populate target groups and variant delivery-fee values for a price elasticity test.', steps=['Choose an Automatic Assignment.', 'Click Import As.', 'Select ASA for Price Elasticity Test.']),
    156: dict(path='src/logged/dps/assignments/experiments/traffic-split', title='Toggle unequal traffic split', kind='case', goal='Enable or disable unequal traffic split for an experiment.', steps=['Open the experiment configuration.', 'Toggle unequal traffic split on or off according to the experiment risk profile.', 'Confirm that participant share controls reflect the selected split mode.']),
    159: dict(path='src/logged/dps/assignments/experiments/standard', title='Open create Standard Experiment flow', kind='case', goal='Open the create-new Standard Experiment form.', steps=['Open Experiments.', 'Choose Standard Experiments.', 'Create a new experiment.']),
    171: dict(path='src/logged/dps/assignments/experiments/incentive', title='Open create Incentive Experiment flow', kind='case', goal='Open the create-new Incentive Experiment form.', steps=['Open Experiments.', 'Choose Incentive Experiments.', 'Create a new experiment.']),
    184: dict(path='src/logged/dps/assignments/experiments/subscriber', title='Open create Subscriber Experiment flow', kind='case', goal='Open the create-new Subscriber Experiment form.', steps=['Open Experiments.', 'Choose Subscriber Experiments.', 'Create a new experiment.']),
    197: dict(path='src/logged/dps/assignments/experiments/switchback', title='Open create Switchback test flow', kind='case', goal='Open the experiment form used to create a Switchback test.', steps=['Open Experiments.', 'Choose Standard Experiments or Incentive Experiments.', 'Create a new experiment.']),
    198: dict(path='src/logged/dps/assignments/experiments/switchback', title='Enable Switchback test', kind='case', goal='Enable Switchback Test in a Standard or Incentive Experiment.', steps=['Open a Standard or Incentive Experiment configuration.', 'Activate Switchback Test.', 'Confirm that Parent Vertical is not selectable for the Switchback test.', 'Confirm that the test requires 100% of the population for each variant.']),
    201: dict(path='src/logged/dps/assignments/experiments/multi-armed-bandit', title='Open create Multi-Armed Bandit test flow', kind='case', goal='Open the experiment form used to create a Multi-Armed Bandit test.', steps=['Open Experiments.', 'Choose Standard Experiments or Incentive Experiments.', 'Create a new experiment.']),
    202: dict(path='src/logged/dps/assignments/experiments/multi-armed-bandit', title='Enable Multi-Armed Bandit test', kind='case', goal='Enable Multi-Armed Bandit mode in a Standard or Incentive Experiment.', steps=['Open a Standard or Incentive Experiment configuration.', 'Select an Experiment Objective.', 'Enable Multi-Armed Bandit.', 'Confirm that variant share behavior is driven by the selected objective.']),
    206: dict(path='src/logged/dps/assignments/experiments/partial', title='Leave component fields empty for Partial Experiment', kind='case', goal='Configure a Partial Experiment by leaving selected component fields empty.', steps=['Open an experiment target group with component fields.', 'Leave the desired component fields empty.', 'Confirm that undefined components will be filled from a lower assignment layer.', 'Use a zero-value component if the intention is to explicitly exclude a component.']),
    219: dict(path='src/logged/dps/validate/vendors', title='Filter Vendors in Validate tab', kind='case', goal='Filter vendors and load their assignment, scheme, and component details.'),
    220: dict(path='src/logged/dps/validate/vendors', title='Edit Vendor filter and open details', kind='case', goal='Edit vendor filters and open details from the Vendors table.', steps=['Edit a filter if its values need to change.', 'Add another filter if needed.', 'Open a vendor details row.', 'Click the three-vertical-points menu to display assignment, scheme, and component details.']),
    221: dict(path='src/logged/dps/validate/vendors', title='Open vendor assignment, scheme, and component details', kind='case', goal='Open assignment, scheme, and component details from a vendor validation result.', steps=['Review Assignment Type ordered by priority hierarchy.', 'Click an Assignment Name to display the vendor assignment.', 'Review any displayed condition such as time condition, high value action, or customer location.', 'Click a Scheme or Component to display the vendor scheme or component.']),
    222: dict(path='src/logged/dps/validate/validator', title='Open DPS Validator', kind='case', goal='Open the DPS Validator and reach the input form.', steps=['Open the Validate tab.', 'Click Validator.', 'Add Customer, Subscription, and Order Details.']),
    223: dict(path='src/logged/dps/validate/validator', title='Fill DPS Validator inputs', kind='case', goal='Fill customer, subscription, and order details in DPS Validator.', steps=['Fill customer longitude and latitude.', 'Optionally fill timestamp.', 'Optionally fill User ID.', 'Optionally fill Customer ID.', 'Set whether the customer is a subscriber.', 'Enter or select a vendor.', 'Fill Basket Value.', 'Optionally select Delivery Type.', 'Optionally fill Schedule Delivery Time.', 'Optionally select Conditions.']),
    224: dict(path='src/logged/dps/validate/validator', title='Inspect DPS Validator output', kind='case', goal='Inspect fee details, assignment origins, IDs, and JSON after validator calculation.', steps=['Run the validator calculation.', 'Review Delivery Fee, Service Fee, and Minimum Order Value sections.', 'Review the assignments that contributed each fee.', 'Review any applied Payment Method Fee override.', 'Click each displayed ID to open its setup.', 'Open or download the attached JSON for detailed information.']),
}
# Add pages whose extracted steps are good and do not need manual metadata.
def add_default(p, path, title=None, goal=None, kind='case'):
    manual.setdefault(p, dict(path=path, title=title or None, kind=kind, goal=goal or None))

# Component override form pages
for p, component, fname in [
    (105,'Service Fee','service-fee'),(107,'Priority Fee','priority-fee'),(109,'Saver Fee','saver-fee'),(111,'Fleet Delay','fleet-delay'),
    (113,'Minimum Order Value','minimum-order-value'),(115,'Bad Weather Surcharge','bad-weather-surcharge'),(117,'Payment Method Fee','payment-method-fee'),(119,'Logistics Fee','logistics-fee')]:
    manual.setdefault(p, dict(path=f'src/logged/dps/assignments/component-overrides/{fname}', title=f'Create {component} Override rule', kind='case', goal=f'Create a {component} Override rule.'))

# Subscription/campaign/experiment pages with extracted steps
for p in range(125,131):
    manual.setdefault(p, dict(path='src/logged/dps/assignments/subscriptions/configuration', title=None, kind='case', goal='Configure and save a Subscription Rule.'))
for p in range(136,143):
    manual.setdefault(p, dict(path='src/logged/dps/assignments/campaigns/configuration', title=None, kind='case', goal='Configure and save a Campaign.'))
for p in [154,155]:
    manual.setdefault(p, dict(path='src/logged/dps/assignments/experiments/import-asa/price-elasticity', title=None, kind='case', goal='Complete ASA import settings for a price elasticity test.'))
for p in range(160,168):
    manual.setdefault(p, dict(path='src/logged/dps/assignments/experiments/standard/configuration', title=None, kind='case', goal='Configure and save a Standard Experiment.'))
for p in range(172,182):
    manual.setdefault(p, dict(path='src/logged/dps/assignments/experiments/incentive/configuration', title=None, kind='case', goal='Configure and save an Incentive Experiment.'))
for p in range(185,195):
    manual.setdefault(p, dict(path='src/logged/dps/assignments/experiments/subscriber/configuration', title=None, kind='case', goal='Configure and save a Subscriber Experiment.'))

# Manual fixes for extracted-missing pages in experiment/subscription/campaign sequences.
# Title fixes for continuation slides whose first extracted line is a numbered step.
manual[155].update(title='Configure Price Elasticity rounding logic')

manual[127].update(steps=['When customer location is active, select a location in the Customer Location tab.', 'When time recurrence is active, select Repeat Daily.', 'Set Start Time and End Time for the daily configuration.'])
manual[128].update(steps=['When time recurrence is active, select Repeat Weekly.', 'Toggle All Day on for a full-day configuration, or off for time-of-day adjustments.', 'If All Day is off, set Start Time and End Time.', 'Select the days of the week in Repeat on.'])
manual[129].update(steps=['When HVA condition is active, select the subject to which the HVA condition applies.', 'Set whether Number of Orders is less than should be checked.', 'Fill the Number of Orders threshold when checked.', 'Set whether Days since first order is less than should be checked.', 'Fill the Days since first order threshold when checked.'])
manual[130].update(steps=['Create another priority with Add Condition if needed.', 'Drag priorities into the desired order.', 'Confirm that higher priorities appear above lower priorities.', 'Save the subscription rule.'])
manual[138].update(steps=['When time recurrence is active, select Repeat Weekly.', 'Toggle All Day on for a full-day configuration, or off for time-of-day adjustments.', 'If All Day is off, set Start Time and End Time.', 'Select the days of the week in Repeat on.'])
manual[139].update(steps=['When HVA condition is active, select the subject to which the HVA condition applies.', 'Set whether Number of Orders is less than should be checked.', 'Fill the Number of Orders threshold when checked.', 'Set whether Days since first order is less than should be checked.', 'Fill the Days since first order threshold when checked.'])
manual[140].update(steps=['Add a filter to select vendors associated with the campaign.', 'Fill values according to the selected filter type.', 'Optionally adjust the co-funding cursor to define the benefit funding share.'])
manual[141].update(steps=['Select Delivery Fee, Minimum Order Value, or Basket Value Fee components to act as override components for the campaign duration.', 'Save the campaign.'])
manual[142].update(title='Configure Campaign customer attributes condition', steps=['Under Conditions, add the Customer Attributes parameter.', 'Select one or more attributes.', 'Select Range or Exact.', 'Fill From and To values, or fill the exact value.', 'Select values to target.', 'Check Include Null Values if users with no attribute value should be included.'])
manual[162].update(steps=['Set the Number of Variations for the experiment.', 'Set Total Participant Share.', 'Optionally select an ASA to import configuration from.', 'Click Import after selecting an ASA.'])
manual[163].update(steps=['Add a filter for vendors.', 'Fill values according to the selected filter type.', 'Optionally add a parameter for Customer Location or Time Recurrence.', 'If Customer Location is active, select customer locations.'])
manual[164].update(steps=['When time recurrence is active, select Repeat Daily.', 'Set Start Time and End Time for the daily configuration.'])
manual[165].update(steps=['When time recurrence is active, select Repeat Weekly.', 'Toggle All Day on for a full-day configuration, or off for time-of-day adjustments.', 'If All Day is off, set Start Time and End Time.', 'Select the days of the week in Repeat on.'])
manual[166].update(steps=['Add a Component Type for the experiment.', 'Select a component for Control.', 'Select components for each Variation for every added component type.'])
manual[167].update(steps=['Add another Target Group if needed.', 'Save the experiment.', 'To stop an experiment later, toggle Activate Experiment off and save the experiment.'])
manual[174].update(steps=['Set the Number of Variations for the experiment.', 'Set Total Participant Share.', 'Check Is Incentive for Control or Variant records that should return strikethrough incentive prices.', 'Ensure at least one variant is marked as incentive.', 'Optionally select an ASA to import configuration from.', 'Click Import after selecting an ASA.'])
manual[175].update(steps=['Add a filter for vendors.', 'Fill values according to the selected filter type.', 'Optionally add a parameter for HVA, Customer Location, or Time Recurrence.', 'If Customer Location is active, select customer locations.'])
manual[176].update(steps=['When time recurrence is active, select Repeat Daily.', 'Set Start Time and End Time for the daily configuration.'])
manual[177].update(steps=['When time recurrence is active, select Repeat Weekly.', 'Toggle All Day on for a full-day configuration, or off for time-of-day adjustments.', 'If All Day is off, set Start Time and End Time.', 'Select the days of the week in Repeat on.'])
manual[178].update(steps=['Add a Component Type for the experiment.', 'Select a component for Control.', 'Select components for each Variation for every added component type.'])
manual[179].update(steps=['When HVA condition is active, select the subject to which the HVA condition applies.', 'Set whether Number of Orders is less than should be checked.', 'Fill the Number of Orders threshold when checked.', 'Set whether Days since first order is less than should be checked.', 'Fill the Days since first order threshold when checked.'])
manual[180].update(steps=['Add another Target Group if needed.', 'Save the experiment.', 'To stop an experiment later, toggle Activate Experiment off and save the experiment.'])
manual[181].update(title='Configure Incentive Experiment customer attributes condition', steps=['Under Conditions, add the Customer Attributes parameter.', 'Select one or more attributes.', 'Select Range or Exact.', 'Fill From and To values, or fill the exact value.', 'Select values to target.', 'Check Include Null Values if users with no attribute value should be included.'])
manual[187].update(steps=['Set the Number of Variations for the experiment.', 'Set Total Participant Share.', 'Toggle Unequal Variant Split according to need.', 'Optionally select an ASA to import configuration from or an ASA for Price Elasticity test.'])
manual[188].update(steps=['Add a filter for vendors.', 'Fill values according to the selected filter type.', 'Optionally add a parameter for HVA, Customer Location, or Time Recurrence.', 'If Customer Location is active, select customer locations.', 'Select Co-Funding Mode: Uniform Across Variants or Inherit Vendor Level Co-Funding.'])
manual[189].update(steps=['When time recurrence is active, select Repeat Daily.', 'Set Start Time and End Time for the daily configuration.'])
manual[190].update(steps=['When time recurrence is active, select Repeat Weekly.', 'Toggle All Day on for a full-day configuration, or off for time-of-day adjustments.', 'If All Day is off, set Start Time and End Time.', 'Select the days of the week in Repeat on.'])
manual[191].update(steps=['Add a Component Type for the experiment.', 'Select a component for Control.', 'Select components for each Variation for every added component type.'])
manual[192].update(steps=['When HVA condition is active, select the subject to which the HVA condition applies.', 'Set whether Number of Orders is less than should be checked.', 'Fill the Number of Orders threshold when checked.', 'Set whether Days since first order is less than should be checked.', 'Fill the Days since first order threshold when checked.'])
manual[193].update(steps=['Add another Target Group if needed.', 'Save the experiment, save the experiment as draft, or cancel changes.', 'To stop an experiment later, toggle Activate Experiment off and save the experiment.'])
manual[194].update(title='Configure Subscriber Experiment customer attributes condition', steps=['Under Conditions, add the Customer Attributes parameter.', 'Select one or more attributes.', 'Select Range or Exact.', 'Fill From and To values, or fill the exact value.', 'Select values to target.', 'Check Include Null Values if users with no attribute value should be included.'])

# --- Text generation helpers ---
def goal_starts_open(meta):
    return str(meta.get('goal','')).strip().lower().startswith('open ')

def expected_behavior_for(meta, title):
    title_l = title.lower()
    path = meta['path']
    if meta.get('kind') == 'context':
        return ['The compiler can resolve this vocabulary or constraint when descendant case files reference it.']
    if title_l.startswith('open ') or goal_starts_open(meta):
        return ['The expected tab, page, drawer, dialog, form, or editor is visible.']
    if 'requirements matrix' in title_l:
        return ['The component requirements matrix is visible.']
    if 'validate/validator' in path:
        if 'output' in title_l:
            return ['Fee details, contributing assignments, IDs, and JSON are visible after calculation.']
        return ['The Validator form or result area is visible and accepts the requested inputs.']
    if 'validate/vendors' in path:
        return ['The Vendors table updates to show the requested vendor details, assignments, schemes, or components.']
    if 'priority' in path or 'priority' in title_l or 'reorder' in title_l:
        return ['The reordered priority list remains visible after saving.']
    if 'access' in path:
        return ['The DPS dashboard, selected portal page, or selected entity state is visible.']
    if 'external' in path:
        return ['The external request state is visible, or the required request information is ready to submit.']
    if any(x in path for x in ['components','component-overrides','subscriptions','campaigns','experiments','automatic-assignment']):
        return ['A save confirmation or comment prompt appears when the record is saved.', 'The created or updated record appears in the relevant DPS listing table.']
    return ['The visible UI state matches the described user action.']

def intent_for(page, meta, title):
    path = meta['path'].replace('src/logged/dps/','').replace('src/external/','external/')
    pieces = [x for x in path.split('/') if x and x not in ['configuration']]
    base = '.'.join(slugify(x).replace('-', '.') for x in pieces[:5])
    slug = slugify(title).replace('-', '.')
    if base:
        return base + '.' + slug.split('.')[0]
    return slug

def render_spec(page:int, meta:dict):
    title = meta.get('title') or meaningful_title(page)
    goal = meta.get('goal') or f'Exercise the UI workflow described on slide {page}: {title}.'
    steps = normalized_steps(page, meta.get('steps'))
    if not steps:
        # fallback to meaningful slide text as one spec paragraph
        lines = [l for l in page_lines(page) if l != title]
        steps = [clean_text(' '.join(lines[:6]))] if lines else [goal]
    rel_src = meta.get('path')
    kind = meta.get('kind','case')
    external = meta.get('external', False)
    generated = []
    generated.append(f'# {title}\n')
    generated.append(f'- Source manual: DPS User Manual')
    generated.append(f'- Source slide: {page}')
    generated.append(f'- Source type: {kind}')
    generated.append(f'- Runtime candidate: {"no - external or contextual" if external or kind == "context" else "yes"}')
    generated.append(f'- Baseline: primary strategy v0.9 + DPS samples v0.6')
    generated.append('')
    generated.append('## Intent')
    generated.append('')
    generated.append(goal)
    generated.append('')
    generated.append('## Source spec')
    generated.append('')
    if kind == 'context':
        generated.append('For this folder and its descendants, the compiler may use the following inherited vocabulary or constraints unless a child fragment explicitly overrides them.')
        generated.append('')
    else:
        generated.append('Perform this UI micro-story through visible DPS controls and labels.')
        generated.append('')
    for s in steps:
        generated.append(f'- {s}')
    generated.append('')
    generated.append('## Expected visible behavior')
    generated.append('')
    for s in expected_behavior_for(meta, title):
        generated.append(f'- {s}')
    generated.append('')
    generated.append('## Compiler hints')
    generated.append('')
    generated.append(f'- Intent candidate: `{intent_for(page, meta, title)}`')
    generated.append(f'- Source page metadata: `manual.dps.page.{page:03d}`')
    generated.append('- Prefer role, label, and text-based Playwright locators over raw CSS selectors.')
    generated.append('- If the visible text differs by environment, bind the phrase through the selector/catalog layer instead of changing this human spec.')
    generated.append('')
    return '\n'.join(generated)

# Write context fragments
context_fragments = {
    'src/_context.spec.md': '''# Root DPS manual extraction context\n\nAll descendant specs are human-language source inputs generated from the DPS User Manual.\n\nThe Vite plugin should treat these files as authoring sugar and generate canonical Gherkin, Cucumber support code, Playwright execution plans, and diagnostics.\n\nDo not use raw CSS selectors, implementation classes, network calls, or arbitrary waits in descendant specs.\n''',
    'src/logged/_context.spec.md': '''# Logged user context\n\nAll cases under this folder start from a logged-in user unless a child fragment explicitly says otherwise.\n\nThe compiler should inject the appropriate authenticated storage state, persona, or fixture setup before any UI action.\n''',
    'src/logged/dps/_context.spec.md': '''# DPS dashboard context\n\nAll cases under this folder use the Dynamic Pricing Service Dashboard.\n\nUse staging by default unless a descendant fragment explicitly says to use production.\nUse a DPS write persona by default for create, update, save, priority, and upload flows.\nSelect an active Global Entity before mutating Price Schemes, Assignments, Campaigns, Experiments, Subscriptions, Optimizations, or Validation inputs.\n''',
    'src/logged/dps/price-schemes/_context.spec.md': '''# Price Schemes context\n\nAll descendant cases interact with Price Schemes through visible navigation, tabs, component type labels, and form labels.\n\nUse unique component names for create flows so table assertions can reliably find the created row.\n''',
    'src/logged/dps/assignments/_context.spec.md': '''# Assignments context\n\nAll descendant cases interact with DPS assignment surfaces such as Automatic Assignments, Component Overrides, Subscriptions, Campaigns, and Experiments.\n\nUse explicit vendor filters and visible assignment names.\nWhen a case changes priority, save the priority order and assert that the visible order persists.\n''',
    'src/logged/dps/validate/_context.spec.md': '''# Validate context\n\nAll descendant cases use the Validate tab to inspect vendor configuration details or simulate pricing through the DPS Validator.\n\nUse fixture vendors and customer/order inputs that are safe for staging validation.\n''',
    'src/external/_context.spec.md': '''# External workflow context\n\nCases under this folder describe useful manual or external-system workflows referenced by the DPS User Manual.\n\nThey are not first-class DPS runtime candidates unless the automation scope is explicitly expanded to cover the external system.\n'''
}
for rel, content in context_fragments.items():
    p=OUT_ROOT/rel
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(content, encoding='utf-8')

# Write specs and manifest
manifest=[]
for page in sorted(manual):
    meta=manual[page]
    title = meta.get('title') or meaningful_title(page)
    suffix = 'context' if meta.get('kind') == 'context' else 'case'
    fname = f'p{page:03d}-{slugify(title)}.{suffix}.md'
    rel_dir=Path(meta['path'])
    out_path=OUT_ROOT/rel_dir/fname
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(render_spec(page, meta), encoding='utf-8')
    manifest.append({
        'page': page,
        'title': title,
        'kind': meta.get('kind','case'),
        'runtime_candidate': not meta.get('external', False) and meta.get('kind','case') != 'context',
        'path': str(out_path.relative_to(OUT_ROOT)),
        'goal': meta.get('goal') or f'Exercise UI workflow from slide {page}.',
        'step_count': len(normalized_steps(page, meta.get('steps'))),
    })

# README
count_cases=sum(1 for m in manifest if m['kind']=='case')
count_context=sum(1 for m in manifest if m['kind']=='context')
count_runtime=sum(1 for m in manifest if m['runtime_candidate'])
readme=f'''# DPS UI specs extracted from User Manual\n\nGenerated from `DPS User Manual (1).pdf`.\n\nThis package is a first-pass source-spec extraction for the Vite-plugin direction discussed in the primary strategy document. It treats human-language files as the authoring source, while Gherkin/Cucumber/Playwright artifacts remain generated compatibility targets.\n\n## Contents\n\n- `{count_cases}` case files (`*.case.md`)\n- `{count_context}` context/vocabulary files (`*.context.md`)\n- `{count_runtime}` case files marked as DPS runtime candidates\n- `src/**/_context.spec.md` inherited human-language context fragments\n- `SPEC_INDEX.md`, `SPEC_INDEX.csv`, and `manifest.json`\n\n## Inclusion rule\n\nA slide was included when it described visible interaction with DPS or closely related setup needed to use DPS. Concept-only, glossary, support, and pure explanatory slides were excluded unless they provided useful vocabulary for descendant specs.\n\nExternal access-request and Meal For One request flows are included under `src/external`, but they are marked as non-runtime candidates because they are not ordinary DPS Dashboard UI tests.\n\n## Authoring model\n\nEach source file is intentionally human friendly. Example: a case says `Fill "Base Component Name" with a unique value` rather than exposing selectors. The compiler should resolve that sentence through the taxonomy, macro catalog, selector catalog, and fixture catalog.\n\n## Naming note\n\nThe current filenames are stable extraction names based on manual page number and slide title. They can later be renamed to the final DSL extension once the Vite plugin format is settled.\n'''
(OUT_ROOT/'README.md').write_text(readme, encoding='utf-8')

# Index markdown and CSV/JSON
idx=['# Spec index', '', f'Total included slides/files: {len(manifest)}', '', '| Page | Kind | Runtime? | Title | Path |', '| ---: | --- | --- | --- | --- |']
for m in manifest:
    idx.append(f"| {m['page']} | {m['kind']} | {'yes' if m['runtime_candidate'] else 'no'} | {m['title'].replace('|','\\|')} | `{m['path']}` |")
(OUT_ROOT/'SPEC_INDEX.md').write_text('\n'.join(idx)+'\n', encoding='utf-8')
with open(OUT_ROOT/'SPEC_INDEX.csv','w',encoding='utf-8',newline='') as f:
    w=csv.DictWriter(f, fieldnames=['page','kind','runtime_candidate','title','path','goal','step_count'])
    w.writeheader(); w.writerows(manifest)
(OUT_ROOT/'manifest.json').write_text(json.dumps({
    'generated_at': datetime.now(timezone.utc).isoformat(),
    'source_pdf': 'DPS User Manual (1).pdf',
    'baseline_documents': ['ui-test-pipeline-living-strategy-v0.9', 'dps-natural-language-scenario-samples-v0.6'],
    'included_count': len(manifest),
    'runtime_candidate_count': count_runtime,
    'entries': manifest,
}, indent=2), encoding='utf-8')

# Excluded pages summary: a compact table of pages not selected
selected=set(manual)
excluded=[]
for p in range(1, DOC.page_count+1):
    if p not in selected:
        title=meaningful_title(p)
        reason='section/header, concept-only, glossary/support, or not directly an app UI workflow'
        excluded.append((p,title,reason))
lines=['# Excluded slide notes', '', 'This file records pages not converted into case/context files during this first pass.', '', '| Page | Title | Reason |', '| ---: | --- | --- |']
for p,title,reason in excluded:
    lines.append(f'| {p} | {title.replace("|","/")} | {reason} |')
(OUT_ROOT/'EXCLUDED_PAGES.md').write_text('\n'.join(lines)+'\n', encoding='utf-8')

# Zip
if ZIP.exists(): ZIP.unlink()
with zipfile.ZipFile(ZIP, 'w', compression=zipfile.ZIP_DEFLATED) as z:
    for path in OUT_ROOT.rglob('*'):
        if path.is_file():
            z.write(path, path.relative_to(OUT_ROOT.parent))
print(ZIP)
print('files', sum(1 for p in OUT_ROOT.rglob('*') if p.is_file()), 'manifest entries', len(manifest), 'runtime', count_runtime)
