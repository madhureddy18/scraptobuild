"""IndicF5 (AI4Bharat) voice-clone test: clones Maddy's ref and reads the new lines."""
import json, sys, numpy as np, soundfile as sf
from transformers import AutoModel
L = json.load(open('studio/voices/test/lines.json')); cast = json.load(open('studio/voices/cast.json'))
ref = 'studio/voices/refs/maddy2_te2.wav'; ref_text = cast['ref_text']['maddy2']
model = AutoModel.from_pretrained("ai4bharat/IndicF5", trust_remote_code=True)
for i, t in enumerate(L['new'], 1):
    a = np.array(model(t, ref_audio_path=ref, ref_text=ref_text))
    if a.dtype == np.int16: a = a.astype(np.float32) / 32768.0
    sf.write(f'out/indicf5_new_{i:02d}.wav', a.astype(np.float32), 24000); print('indicf5', i, len(a) / 24000, flush=True)
