"""Gemini TTS test (gemini-3.8-flash-tts): whole modern Ashwatthama scene in ONE take per voice, with a style direction + inline tags.
Writes out/gemini_<voice>.wav and out/log.txt. Needs env GEMINI_API_KEY."""
import base64, io, json, os, sys, time, wave, requests
K = os.environ.get('GEMINI_API_KEY', '').strip()
os.makedirs('out', exist_ok=True); log = open('out/log.txt', 'w')
def P(*a):
    s = ' '.join(str(x) for x in a); print(s, flush=True); log.write(s + '\n'); log.flush()
if not K: P('ERROR: GEMINI_API_KEY secret is empty'); sys.exit(0)
M = os.environ.get('GEMINI_TTS_MODEL', 'gemini-3.8-flash-tts')
URL = f'https://generativelanguage.googleapis.com/v1beta/models/{M}:generateContent'
L = json.load(open('studio/voices/test/lines.json'))['modern']
L[0] = L[0].replace('నమ్ముతారు. ', 'నమ్ముతారు. <short pause> ')
L[2] = L[2].replace('అది చూసిన', '<short pause> అది చూసిన')
L[4] = L[4].replace('ఇక్కడే', '<short pause> ఇక్కడే')
TEXT = ' '.join(L)
STYLE = ("A gripping Telugu storyteller on Instagram, talking to a close friend as if revealing a fascinating secret. "
         "Natural, conversational spoken Telugu, warm and confident, quick lively pace, big rises and falls in the voice, "
         "real curiosity on the questions, building suspense, dropping almost to a whisper on the dark night parts, "
         "and a knowing, slightly amazed tone on the reveal at the end.")
def wavbytes(b, mime):
    if b[:4] == b'RIFF': return b
    o = io.BytesIO(); w = wave.open(o, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes(b); w.close(); return o.getvalue()
VOICES = os.environ.get('GEMINI_VOICES', 'Charon,Fenrir,Orus,Algenib,Sadaltager').split(',')
for v in VOICES:
    body = {'contents': [{'role': 'user', 'parts': [{'text': TEXT, 'speech_metadata': {'style': STYLE}}]}],
            'generationConfig': {'responseModalities': ['AUDIO'], 'speechConfig': {'voiceConfig': {'voice': v}}}}
    for attempt in range(4):
        r = requests.post(URL, headers={'x-goog-api-key': K, 'Content-Type': 'application/json'}, json=body, timeout=300)
        if r.status_code == 400 and attempt == 0 and 'voice' in r.text.lower():   # older field shape
            body['generationConfig']['speechConfig'] = {'voiceConfig': {'prebuiltVoiceConfig': {'voiceName': v}}}; continue
        if r.status_code in (429, 500, 503): P('retry', v, r.status_code, r.text[:200]); time.sleep(30); continue
        break
    if r.status_code != 200: P('FAIL', v, r.status_code, r.text[:800]); continue
    try:
        part = r.json()['candidates'][0]['content']['parts'][0]['inlineData']
        open(f'out/gemini_{v}.wav', 'wb').write(wavbytes(base64.b64decode(part['data']), part.get('mimeType', ''))); P('ok', v, part.get('mimeType'))
    except Exception as e: P('parse FAIL', v, e, r.text[:500])
    time.sleep(8)
P('done')
