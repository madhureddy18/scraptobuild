"""Final sound for Narasimha 3 'The Pillar' (stb_narasimha3p_te).  python3 studio/render/mix_n3p.py <timing.json> <out.wav>
Voices on their exact line times, earshot SFX (studio/sfx), the epic bed kept low and SILENT around the second knock, quiet room tone to the end.
Timing anchors mirror stb_narasimha3p_te_body.js."""
import sys, json, subprocess, numpy as np, soundfile as sf
from scipy import signal
SR = 48000
T = json.load(open(sys.argv[1])); L = T['lines']; D = T['D']; N = int(D * SR)
Bt = lambda i: L[i]['t']; Et = lambda i: L[i]['end']
q, a, s, r, e = range(5)
TK = Bt(q) + 3.25; K0 = Et(a) + 1.0; WALK = 0.9; HIT = K0 + WALK + 0.72; KNOCK2 = HIT + 0.85
CRACK = Bt(s) - 0.25; FRAG = Bt(s) + 1.0; EYE = Bt(s) + 1.7; GROWL = Bt(s) + 2.35; SPLIT = Bt(r) + 0.5; STEP = SPLIT + 0.75; SIL1 = Bt(e) + 1.75

def load(path, mono=False):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).reshape(-1, 2).copy()
    return x.mean(1, keepdims=True).repeat(2, 1) if mono else x
def lp(x, f): b, a_ = signal.butter(2, f / (SR / 2)); return signal.lfilter(b, a_, x, axis=0)
def hp(x, f): b, a_ = signal.butter(2, f / (SR / 2), 'high'); return signal.lfilter(b, a_, x, axis=0)
def env(keys): k = np.array(keys, float); return np.interp(np.arange(N) / SR, k[:, 0], k[:, 1])[:, None]
out = np.zeros((N, 2))
def put(x, at, g=1.0, pan=0.0):
    i = int(at * SR); j = min(N, i + len(x));
    if j <= i: return
    y = x[:j - i] * g; y = y * np.array([1 - max(0, pan), 1 + min(0, pan)]); out[i:j] += y
SFX = lambda n: load(f'studio/sfx/{n}.wav')

# room tone (air + a far wind), quieter at the end
wind = load('studio/sfx/wind.wav', True); room = np.tile(wind, (int(np.ceil(N / len(wind))) + 1, 1))[:N]
room = lp(room, 700) * env([(0, 0.10), (8.4, 0.10), (9, 0.06), (13, 0.06), (22.6, 0.12), (24.4, 0.07), (D, 0.05)])
out += room
# music bed: low and tense, gone for the knock, back softly, out before the last hold
bed = load('studio/music/epic_bed.mp3')[:N]; bed = np.pad(bed, ((0, max(0, N - len(bed))), (0, 0)))
bed *= env([(0, 0.0), (0.4, 0.16), (TK, 0.16), (Et(a), 0.12), (K0 - 0.3, 0.05), (K0, 0.0), (Bt(s) + 0.3, 0.0), (Bt(s) + 1.5, 0.07), (SPLIT - 0.2, 0.12), (SPLIT + 0.4, 0.22), (Bt(e), 0.12), (Bt(e) + 3.2, 0.06), (Et(e), 0.0), (D, 0.0)])
out += bed
# footsteps to the pillar, the strike, the answer from inside, grit
th = SFX('thud'); put(lp(th, 900), K0 + 0.3, 0.25, 0.1); put(lp(th, 900), K0 + 0.75, 0.3, 0.1)
put(th, HIT, 1.0); put(hp(SFX('drop'), 1500), HIT + 0.005, 0.45); put(lp(SFX('rumble'), 400), HIT, 0.25)
boom = SFX('boom'); put(lp(boom, 220) * np.linspace(1, 0.25, len(boom))[:, None], KNOCK2, 0.95); put(lp(th, 300), KNOCK2, 0.8)
put(SFX('rustle'), KNOCK2 + 0.4, 0.12); put(SFX('rustle'), KNOCK2 + 0.9, 0.08)
# the crack, the fragment, the eye, the first growl
put(lp(SFX('rumble'), 900), CRACK, 0.45); put(SFX('creak'), CRACK + 0.3, 0.35); put(SFX('creak'), CRACK + 0.9, 0.25)
put(SFX('drop'), FRAG + 0.75, 0.7)
put(lp(SFX('heartbeat'), 300), EYE - 0.2, 0.25)
put(lp(SFX('lionroar'), 650), GROWL, 0.42)
# the split, Narasimha's step, a low growl
put(boom, SPLIT, 1.0); put(SFX('rumble'), SPLIT + 0.05, 0.75); put(SFX('rumble'), SPLIT + 1.2, 0.35)
for k, dt in enumerate([0.35, 0.6, 0.8, 1.05, 1.3]): put(SFX('drop'), SPLIT + dt, 0.35 - k * 0.04, (k % 2 - 0.5) * 0.4)
put(lp(th, 500), STEP + 0.3, 0.9); put(lp(SFX('lionroar'), 500), STEP + 1.0, 0.35)
# narration + character voices (Gemini), with the bed and room ducked underneath
VDIR = sys.argv[3] if len(sys.argv) > 3 else 'studio/voices/out/stb_narasimha3p_te'
duck = np.ones((N, 1)); voices = []
for i, l in enumerate(L):
    v = load(f'{VDIR}/{i + 1:02d}.wav', True); rms = np.sqrt(np.mean(v[np.abs(v[:, 0]) > 0.01] ** 2) + 1e-12); v = v * (0.11 / rms); i0 = int(l['t'] * SR); i1 = min(N, i0 + len(v)); voices.append((v, l['t']))
    duck[max(0, i0 - 2400):min(N, i1 + 4800)] = 0.7
duck = signal.filtfilt(*signal.butter(1, 6 / (SR / 2)), duck, axis=0)
out *= duck
for v, t0 in voices: put(np.tanh(v * 1.6) / 1.6, t0, 1.0)
# master
out = np.tanh(out * 1.05) / np.tanh(1.05)
fade = np.ones((N, 1)); fade[-int(0.6 * SR):] = np.linspace(1, 0, int(0.6 * SR))[:, None]; out *= fade
out *= 0.9 / (np.abs(out).max() + 1e-9)
sf.write(sys.argv[2], out.astype(np.float32), SR); print('wrote', sys.argv[2], round(D, 2), 's')
