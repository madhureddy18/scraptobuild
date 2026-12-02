"""Sarvam AI test: Maddy's cloned voice (Instant Voice Cloning, voice_id) + Sarvam's best Telugu-capable narrators on the same modern Ashwatthama lines.
Writes out/<voice>_NN.wav and out/log.txt. Needs env SARVAM_API_KEY."""
import base64, json, os, sys, requests
K = os.environ.get('SARVAM_API_KEY', '').strip()
H = {'api-subscription-key': K, 'Content-Type': 'application/json'}
B = 'https://api.sarvam.ai'
os.makedirs('out', exist_ok=True); log = open('out/log.txt', 'w')
def P(*a):
    s = ' '.join(str(x) for x in a); print(s, flush=True); log.write(s + '\n'); log.flush()
if not K: P('ERROR: SARVAM_API_KEY secret is empty'); sys.exit(0)
L = json.load(open('studio/voices/test/lines.json'))['modern']
r = requests.get(f'{B}/voices', headers=H, timeout=60); P('GET /voices', r.status_code, r.text[:3000])
clones = []
try:
    j = r.json(); d0 = j.get('data', j) if isinstance(j, dict) else j
    items = d0 if isinstance(d0, list) else (d0.get('voices') or d0.get('items') or [])
    clones = [v for v in items if str(v.get('id', '')).startswith('svc-')]
except Exception as e: P('voices parse error', e)
def save(name, i, b64):
    open(f'out/{name}_{i:02d}.wav', 'wb').write(base64.b64decode(b64)); P('ok', name, i)
for c in clones:
    nm = 'clone_' + ''.join(ch for ch in str(c.get('name') or c['id'][-6:]) if ch.isalnum())[:20]
    for i, t in enumerate(L, 1):
        hf = {'api-subscription-key': K}
        q = requests.post(f'{B}/voices/clone', headers=hf, files={'voice_id': (None, c['id']), 'text': (None, t), 'language_code': (None, 'te-IN')}, timeout=120)
        if q.status_code != 200:
            P('multipart failed', q.status_code, q.text[:300]); q = requests.post(f'{B}/voices/clone', headers=hf, data={'voice_id': c['id'], 'text': t, 'language_code': 'te-IN'}, timeout=120)
        if q.status_code != 200: P('clone FAIL', nm, i, q.status_code, q.text[:500]); continue
        ct = q.headers.get('content-type', '')
        if 'json' in ct:
            d = q.json(); save(nm, i, d.get('audio_b64') or d.get('audio') or (d.get('audios') or [None])[0])
        else:
            open(f'out/{nm}_{i:02d}.wav', 'wb').write(q.content); P('ok raw', nm, i, ct)
VOICES = [] if os.environ.get('ONLY_CLONE') else [('tarun_te_narration', 'bulbul:v4-flash'), ('advait', 'bulbul:v3'), ('kabir', 'bulbul:v3'), ('rahul', 'bulbul:v3')]
for spk, model in VOICES:
    for i, t in enumerate(L, 1):
        body = {'text': t, 'language_code': 'te-IN', 'target_language_code': 'te-IN', 'model': model, 'speaker': spk,
                'pace': 1.05, 'temperature': 0.8, 'output_audio_codec': 'wav', 'speech_sample_rate': 44100}
        q = requests.post(f'{B}/text-to-speech', headers=H, json=body, timeout=120)
        if q.status_code != 200: P('tts FAIL', spk, i, q.status_code, q.text[:500]); continue
        save(spk, i, q.json()['audios'][0])
P('done')
