"""Narration with Google Gemini TTS (gemini-3.8-flash-tts) — the @myth.scale voice since 2 Dec 2026 (Maddy picked voice Algenib).

The WHOLE script is read in ONE take (so it flows like a real storyteller), with a style direction, then cut back into
one file per line (01.wav, 02.wav, ...) at the pauses nearest the expected line boundaries, so the rest of the
pipeline (scene timing, subtitles) works exactly as before.

    python studio/voices/gemini_gen.py studio/voices/stb_<slug>_te.json out/
Config: {"engine": "gemini", "voice": "Algenib", "style": "...", "jobs": [{"text": "...", "file": "01.wav"}, ...]}
Needs env GEMINI_API_KEY. Writes out/NN.wav, out/full.wav, out/log.txt.
"""
import base64, io, json, os, re, sys, time, wave
import numpy as np, requests

STYLE = ("A gripping Telugu storyteller on Instagram, talking to a close friend as if revealing a fascinating secret. "
         "Natural, conversational spoken Telugu, warm and confident, quick lively pace, big rises and falls in the voice, "
         "real curiosity on the questions, building suspense, dropping almost to a whisper on the dark parts, "
         "excited on the big moments, and a knowing, slightly amazed tone on the reveal.")
SR = 24000

cfg = json.load(open(sys.argv[1])); out = sys.argv[2]; os.makedirs(out, exist_ok=True)
log = open(f'{out}/log.txt', 'a')
def P(*a):
    s = ' '.join(str(x) for x in a); print(s, flush=True); log.write(s + '\n'); log.flush()
K = os.environ.get('GEMINI_API_KEY', '').strip()
if not K: P('ERROR: GEMINI_API_KEY secret is empty'); sys.exit(1)
MODEL = cfg.get('model', 'gemini-3.8-flash-tts')
URL = f'https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent'
VOICE = cfg.get('voice', 'Algenib'); STY = cfg.get('style', STYLE)
jobs = cfg['jobs']

def tts(text, voice=None, style=None, parts=None, speakers=None):
    """text = one-voice take; or parts=[(speaker, text, style)] + speakers={speaker: voiceName} for a 2-voice take."""
    if parts:
        body = {'contents': [{'role': 'user', 'parts': [{'text': t, 'speech_metadata': {'speaker': sp, 'style': st}} for sp, t, st in parts]}],
                'generationConfig': {'responseModalities': ['AUDIO'], 'speechConfig': {'multiSpeakerVoiceConfig': {'speakerVoiceConfigs': [
                    {'speaker': sp, 'voiceConfig': {'prebuiltVoiceConfig': {'voiceName': vn}}} for sp, vn in speakers.items()]}}}}
    else:
        body = {'contents': [{'role': 'user', 'parts': [{'text': text, 'speech_metadata': {'style': style or STY}}]}],
                'generationConfig': {'responseModalities': ['AUDIO'], 'speechConfig': {'voiceConfig': {'voice': voice or VOICE}}}}
    for attempt in range(6):
        r = requests.post(URL, headers={'x-goog-api-key': K, 'Content-Type': 'application/json'}, json=body, timeout=600)
        if r.status_code == 200: break
        P('retry', attempt, r.status_code, r.text[:1500])
        if r.status_code == 429 and 'quota' in r.text.lower() and attempt >= 1: break   # daily quota: don't burn time
        time.sleep(45 * (attempt + 1))
    r.raise_for_status()
    b = base64.b64decode(r.json()['candidates'][0]['content']['parts'][0]['inlineData']['data'])
    if b[:4] == b'RIFF':
        w = wave.open(io.BytesIO(b)); assert w.getframerate() == SR, w.getframerate(); b = w.readframes(w.getnframes())
    return np.frombuffer(b, dtype=np.int16).astype(np.float32) / 32768

def save(path, a):
    w = wave.open(path, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(a, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()

def plain(t): return re.sub(r'<[^>]*>', '', t)

def gaps(a, hop=0.01, min_len=0.12, db=-38):
    n = int(SR * hop); fr = a[: len(a) // n * n].reshape(-1, n)
    rms = 20 * np.log10(np.sqrt((fr ** 2).mean(1)) + 1e-9); thr = rms.max() + db
    sil = rms < thr; res = []; i = 0
    while i < len(sil):
        if sil[i]:
            j = i
            while j < len(sil) and sil[j]: j += 1
            if (j - i) * hop >= min_len and i > 0 and j < len(sil): res.append(((i + j) / 2 * hop, (j - i) * hop))
            i = j
        else: i += 1
    return res

def split(a, texts):
    tot = len(a) / SR; lens = np.array([len(plain(t)) for t in texts], float)
    exp = np.cumsum(lens)[:-1] / lens.sum() * tot; G = gaps(a); cuts = []; last = 0
    for e in exp:
        cand = [(abs(m - e) - 2.0 * l, m) for m, l in G if m > last + 0.4 and abs(m - e) < 3.0]
        if not cand: return None
        _, m = min(cand); cuts.append(m); last = m
    return cuts

texts = [j['text'] for j in jobs]
# ---- CHARACTER VOICES (Maddy, 3 Dec 2026): a job may carry "who" (arjuna, krishna…); cfg["cast"] maps who -> Gemini voice.
# Take 1 = narrator + the most-speaking character in ONE 2-speaker request; every other character = its own one-voice take.
# Each take is written as out/takes/take_N.wav + take_N.json (that take's jobs) so the workflow can cut each take by alignment.
whos = [j.get('who', 'narrator') for j in jobs]
chars = sorted({w for w in whos if w != 'narrator'}, key=lambda w: -whos.count(w))
if chars:
    cast = cfg.get('cast', {}); styles = cfg.get('styles', {}); os.makedirs(f'{out}/takes', exist_ok=True)
    def cstyle(w): return styles.get(w) or f"Speaking as {w.capitalize()} in the story, fully in character, natural emotional spoken Telugu, as an actor would say this line."
    main = chars[0]; groups = [['narrator', main]] + [[c] for c in chars[1:]]
    for n, g in enumerate(groups, 1):
        idx = [i for i, w in enumerate(whos) if w in g]
        if not idx: continue
        if len(g) == 2 and any(whos[i] == 'narrator' for i in idx):
            spk = {'Narrator': cast.get('narrator', VOICE), main.capitalize(): cast.get(main, 'Orus')}
            a = tts(None, parts=[('Narrator' if whos[i] == 'narrator' else main.capitalize(), jobs[i]['text'], STY if whos[i] == 'narrator' else cstyle(main)) for i in idx], speakers=spk)
        else:
            w = whos[idx[0]]; a = tts(' <long pause> '.join(jobs[i]['text'] for i in idx), voice=cast.get(w, VOICE if w == 'narrator' else 'Orus'), style=STY if w == 'narrator' else cstyle(w))
        save(f'{out}/takes/take_{n}.wav', a); json.dump({'jobs': [jobs[i] for i in idx]}, open(f'{out}/takes/take_{n}.json', 'w'), ensure_ascii=False)
        P('take', n, '+'.join(g), f'{len(a)/SR:.1f}s for {len(idx)} lines'); time.sleep(8)
    P('done (multi-voice; cut each take by alignment)'); sys.exit(0)
if cfg.get('mode') == 'lines':   # one take per line: exact line ends (use when the one-take cut can't be verified)
    for j in jobs:
        a = tts(j['text']); save(f'{out}/{j["file"]}', a); P('line', j['file'], f'{len(a)/SR:.2f}s (own take)'); time.sleep(int(cfg.get('pause', 25)))
    P('done'); sys.exit(0)
full = tts(' <long pause> '.join(texts))   # long pause = clear line boundary (trimmed later)
save(f'{out}/full.wav', full)
P('take', VOICE, f'{len(full)/SR:.1f}s for {len(texts)} lines')
cuts = split(full, texts)
if cuts:
    edges = [0] + [int(c * SR) for c in cuts] + [len(full)]
    for k, j in enumerate(jobs):
        seg = full[edges[k]:edges[k + 1]]; save(f'{out}/{j["file"]}', seg)
        P('line', j['file'], f'{len(seg)/SR:.2f}s', plain(j['text'])[:60])
else:
    P('WARNING: could not find the line pauses; generating line by line instead')
    for j in jobs:
        a = tts(j['text']); save(f'{out}/{j["file"]}', a); P('line', j['file'], f'{len(a)/SR:.2f}s (separate take)'); time.sleep(6)
P('done')
