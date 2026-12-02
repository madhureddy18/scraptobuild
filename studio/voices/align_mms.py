"""Forced alignment of a one-take narration to its script with Meta's MMS aligner (torchaudio MMS_FA, CC-BY-NC weights;
used only to find timings, nothing of it is published). Finds where every word of the script is spoken, then puts the
line cuts in the middle of the gap between one line's last word and the next line's first word.

    python studio/voices/align_mms.py <config.json> <full audio> <out.json>
"""
import json, re, sys
import torch, torchaudio
from indic_transliteration import sanscript as S

cfg, audio, outp = sys.argv[1:4]
jobs = json.load(open(cfg))['jobs']

def roman(w):
    w = re.sub(r'<[^>]*>', '', w)
    if re.search('[ఀ-౿]', w): w = S.transliterate(w, S.TELUGU, S.ITRANS)
    return re.sub(r'[^a-z]', '', w.lower())

words, line_of = [], []
for k, j in enumerate(jobs):
    for w in re.sub(r'<[^>]*>', ' ', j['text']).split():
        r = roman(w)
        if r: words.append(r); line_of.append(k)

bundle = torchaudio.pipelines.MMS_FA
model = bundle.get_model(with_star=False); tok = bundle.get_tokenizer(); aligner = bundle.get_aligner()
wav, sr = torchaudio.load(audio); wav = wav.mean(0, keepdim=True)
wav = torchaudio.functional.resample(wav, sr, bundle.sample_rate)
with torch.inference_mode():
    emission, _ = model(wav)
spans = aligner(emission[0], tok(words))
sec = wav.size(1) / emission.size(1) / bundle.sample_rate
ws = [(s[0].start * sec, s[-1].end * sec) for s in spans]
cuts = []
for k in range(1, len(jobs)):
    last = max(i for i, l in enumerate(line_of) if l == k - 1); first = min(i for i, l in enumerate(line_of) if l == k)
    cuts.append({'line': k + 1, 'prev_end': round(ws[last][1], 3), 'next_start': round(ws[first][0], 3), 'cut': round((ws[last][1] + ws[first][0]) / 2, 3)})
json.dump({'audio_sec': wav.size(1) / bundle.sample_rate, 'cuts': cuts,
           'words': [{'w': w, 'line': l + 1, 's': round(a, 3), 'e': round(b, 3)} for w, l, (a, b) in zip(words, line_of, ws)]}, open(outp, 'w'), indent=1)
for c in cuts: print(c)

# optional: write the cut, trimmed per-line files (same names as the config's jobs) into argv[4]
if len(sys.argv) > 4:
    import subprocess, soundfile as sf, numpy as np
    od = sys.argv[4]; src = sys.argv[5] if len(sys.argv) > 5 else audio   # cut the full-quality file, not the 16 kHz copy
    a, fsr = sf.read(src, dtype='float32')
    if a.ndim > 1: a = a.mean(1)
    edges = [0] + [int(c['cut'] * fsr) for c in cuts] + [len(a)]
    for k, j in enumerate(jobs):
        tmp = f"{od}/_raw.wav"; sf.write(tmp, a[edges[k]:edges[k + 1]], fsr)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,apad=pad_dur=0.04',
                        '-ar', '24000', '-ac', '1', f"{od}/{j['file']}"], check=True)
    subprocess.run(['rm', '-f', f"{od}/_raw.wav"]); print('wrote', len(jobs), 'lines to', od)
