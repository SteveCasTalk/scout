"""Probe Jev Box + Noul on one Scout screenshot (vision-grounding experiment, not Scout coverage).

Usage: python probe.py <screenshot.jpg> <original_width> <original_height> <out.json>
Reads TYPESAFE_API_KEY from the Scout .env without printing it.
"""
import base64, json, re, sys, time, urllib.request, uuid
from pathlib import Path

ENV = Path('/Users/phucnguyen/Documents/scout/.env')
img_path, ow, oh, out_path = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]

key = next((m.group(1).strip().strip('"') for line in ENV.read_text().splitlines()
            if (m := re.match(r'^TYPESAFE_API_KEY=(.*)$', line.strip()))), '')
if not key:
    sys.exit('TYPESAFE_API_KEY missing from .env')

ref = str(uuid.uuid4())
QUESTIONS = {
    # Presence checks (Box always returns a box, so each Box gets a Noul).
    'email_field_present': {'type': 'noul',
        'instructions': 'Is there a text input field for typing an email address on `screen`?',
        'criteria': {'true': 'An empty or filled text box where the user types their email address is visible.',
                     'false': 'The screen has no text box for entering an email address.'}},
    'password_field_present': {'type': 'noul',
        'instructions': 'Is there a text input field for typing a password on `screen`?',
        'criteria': {'true': 'A text box for entering a password is visible.',
                     'false': 'The only text box on the screen is for an email address, or there is none.'}},
    'agree_button_enabled': {'type': 'noul',
        'instructions': 'Does the "Agree and Continue" button on `screen` look enabled?',
        'criteria': {'true': 'The button is drawn in a solid, high-contrast color that invites a tap.',
                     'false': 'The button is drawn faded or greyed out, as when a form is not complete yet.'}},
    # Locations.
    'email_field_box': {'type': 'box', 'instructions': 'Where is the text input field for typing an email address on `screen`?'},
    'agree_button_box': {'type': 'box', 'instructions': 'Where is the "Agree and Continue" button on `screen`?'},
    'back_button_box': {'type': 'box', 'instructions': 'Where is the round back-arrow button on `screen`?'},
    # Negative control: no password field exists, but Box must still answer.
    'password_field_box': {'type': 'box', 'instructions': 'Where is the text input field for typing a password on `screen`?'},
}
body = {
    'model': 'jev-latest',
    'state': {'screen': ref, 'app': 'Twomi (iOS) sign-in flow, phone screenshot'},
    'assets': {ref: {'type': 'image', 'format': 'jpg',
                     'data_base64': base64.b64encode(Path(img_path).read_bytes()).decode()}},
    'questions': QUESTIONS,
}
req = urllib.request.Request('https://api.typesafe.ai/v1/systemone', json.dumps(body).encode(),
    {'Authorization': f'Bearer {key}', 'Content-Type': 'application/json',
     'TypeSafe-Danger-Zone-Images': 'true'}, method='POST')
started = time.perf_counter()
try:
    result = json.load(urllib.request.urlopen(req, timeout=120))
except urllib.error.HTTPError as e:
    sys.exit(f'HTTP {e.code}: {e.read().decode()[:800]}')
latency = round((time.perf_counter() - started) * 1000)

answers = result.get('answers', {})
report = {'model': result.get('model'), 'latency_ms': latency, 'usage': result.get('usage'),
          'image': {'sent': img_path, 'original_px': [ow, oh]}, 'answers': {}}
for name, a in answers.items():
    row = {k: a.get(k) for k in ('noul', 'confidence', 'box') if k in a}
    if 'box' in a:
        b = a['box']
        cx, cy = (b['left'] + b['right']) / 2, (b['top'] + b['bottom']) / 2
        row['tap_px'] = [round(cx * ow), round(cy * oh)]          # screenshot pixels
        row['tap_pt_3x'] = [round(cx * ow / 3), round(cy * oh / 3)]  # iOS points at 3x scale
        row['box_px'] = [round(b['left'] * ow), round(b['top'] * oh), round(b['right'] * ow), round(b['bottom'] * oh)]
    report['answers'][name] = row
# Keep the request without the image bytes so the run can be repeated.
body['assets'][ref]['data_base64'] = f'<{Path(img_path).name}>'
report['request'] = body
Path(out_path).write_text(json.dumps(report, indent=2))
print(json.dumps({k: v for k, v in report.items() if k != 'request'}, indent=2))
