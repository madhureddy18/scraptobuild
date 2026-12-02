"""Cut a one-take Gemini narration (full.wav) into per-line files using Whisper word timestamps aligned to the script.

    python studio/voices/align_split.py <config.json> <full.wav> <whisper_line.txt> <out_dir>
whisper_line.txt = the transcribe.yml log line "<file> word@start word@start ..." (Whisper may print Telugu in
Devanagari/Kannada letters; both sides are transliterated to a reduced Latin alphabet before aligning).
Cuts at the middle of the silence just before each line's first word, then trims each line (silenceremove) like the pipeline.
"""
import json, re, sys, wave, subprocess, difflib
import numpy as np
from indic_transliteration import sanscript as S

cfg, full, wl, out = sys.argv[1:5]
jobs = json.load(open(cfg))['jobs']; SR = 24000

def red(s):
    s = s.lower(); s = re.sub(r'[^a-z]', '', s)
    for a, b in [('aa', 'a'), ('ii', 'i'), ('uu', 'u'), ('ee', 'e'), ('oo', 'o'), ('h', ''), ('w', 'v'), ('z', 'j'), ('q', 'k'), ('y', 'i')]:
        s = s.replace(a, b)
    return re.sub(r'(.)\1+', r'\1', s)

def translit(w):
    if re.search('[ఀ-౿]', w): return S.transliterate(w, S.TELUGU, S.ITRANS)
    if re.search('[ಀ-೿]', w): return S.transliterate(w, S.KANNADA, S.ITRANS)
    if re.search('[ऀ-ॿ]', w): return S.transliterate(w, S.DEVANAGARI, S.ITRANS)
    if re.search('[஀-௿]', w): return S.transliterate(w, S.TAMIL, S.ITRANS)
    return w

# script string with line start offsets
starts, sc = [], ''
for j in jobs:
    starts.append(len(sc)); sc += red(translit(re.sub(r'<[^>]*>', '', j['text'])))
# transcript words
toks = open(wl).read().split()[1:]
words = []
for t in toks:
    if '@' not in t: continue
    w, ts = t.rsplit('@', 1)
    try: words.append((red(translit(w)), float(ts)))
    except ValueError: pass
tr, wstart = '', []
for w, ts in words: wstart.append((len(tr), ts)); tr += w
sm = difflib.SequenceMatcher(None, sc, tr, autojunk=False)
blocks = [b for b in sm.get_matching_blocks() if b.size]
print(f'match ratio {sm.ratio():.2f}  script {len(sc)} chars, transcript {len(tr)} chars, {len(words)} words')
w = wave.open(full); a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768; tot = len(a) / SR

def gaps(a, hop=0.01, min_len=0.08, db=-38):
    n = int(SR * hop); fr = a[: len(a) // n * n].reshape(-1, n)
    rms = 20 * np.log10(np.sqrt((fr ** 2).mean(1)) + 1e-9); thr = rms.max() + db; sil = rms < thr; res = []; i = 0
    while i < len(sil):
        if sil[i]:
            j = i
            while j < len(sil) and sil[j]: j += 1
            if i > 0 and j < len(sil) and (j - i) * hop >= min_len: res.append((i * hop, j * hop))
            i = j
        else: i += 1
    return res
G = gaps(a)

# anchors: script char index -> time, from matching blocks (>= 4 chars) mapped onto the transcript word timings
wpos = [p for p, _ in wstart]; wts = [t for _, t in wstart] + [None]
def t_at(bi):
    k = max(0, np.searchsorted(wpos, bi, side='right') - 1); t0 = wts[k]
    nxt = wts[k + 1] if k + 1 < len(wstart) else t0 + 0.6; wl_ = (wpos[k + 1] if k + 1 < len(wpos) else len(tr)) - wpos[k]
    return t0 + (nxt - t0) * (bi - wpos[k]) / max(wl_, 1)
# speech end = end of the last loud frame
n_ = int(SR * 0.01); fr = a[: len(a) // n_ * n_].reshape(-1, n_); rms = 20 * np.log10(np.sqrt((fr ** 2).mean(1)) + 1e-9)
loud = np.where(rms > rms.max() - 38)[0]; s_end = (loud[-1] + 1) * 0.01 if len(loud) else tot; s_beg = loud[0] * 0.01 if len(loud) else 0
anc = [(0, s_beg)]
for bl in blocks:
    if bl.size < 4: continue
    for off in (0, bl.size - 1):
        ai, ti = bl.a + off, t_at(bl.b + off)
        if ai > anc[-1][0] and ti > anc[-1][1] + 0.02: anc.append((ai, ti))
anc.append((len(sc), s_end))
AX = [x for x, _ in anc]; AT = [t for _, t in anc]
cuts = []
for k in range(1, len(jobs)):
    t0 = float(np.interp(starts[k], AX, AT))
    lo = (cuts[-1] + 0.6) if cuts else 0.6
    cand = [(g0, g1) for g0, g1 in G if abs((g0 + g1) / 2 - t0) < 1.6 and (g0 + g1) / 2 > lo]
    c = max(cand, key=lambda g: (g[1] - g[0]) - 0.35 * abs((g[0] + g[1]) / 2 - t0)) if cand else None
    cuts.append((c[0] + c[1]) / 2 if c else max(t0, lo))
edges = [0] + [int(c * SR) for c in cuts] + [len(a)]
for k, j in enumerate(jobs):
    seg = a[edges[k]:edges[k + 1]]; tmp = f'{out}/_raw.wav'
    ww = wave.open(tmp, 'wb'); ww.setnchannels(1); ww.setsampwidth(2); ww.setframerate(SR); ww.writeframes((np.clip(seg, -1, 1) * 32767).astype(np.int16).tobytes()); ww.close()
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,apad=pad_dur=0.04',
                    '-ar', str(SR), '-ac', '1', f"{out}/{j['file']}"], check=True)
    d = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f"{out}/{j['file']}"], capture_output=True, text=True).stdout)
    n = len(re.sub(r'<[^>]*>', '', j['text']))
    print(f"{j['file']} {edges[k]/SR:6.2f}-{edges[k+1]/SR:6.2f}  {d:4.1f}s  {n/d:4.1f} c/s  {'  <-- check' if not 9 <= n/d <= 22 else ''}")
import os; os.remove(f'{out}/_raw.wav')
