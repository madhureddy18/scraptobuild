"""Indic Parler-TTS (AI4Bharat) test: a described Telugu storyteller voice (named speaker Prakash)."""
import json, torch, soundfile as sf
from parler_tts import ParlerTTSForConditionalGeneration
from transformers import AutoTokenizer
L = json.load(open('studio/voices/test/lines.json'))
mid = "ai4bharat/indic-parler-tts"
model = ParlerTTSForConditionalGeneration.from_pretrained(mid)
tok = AutoTokenizer.from_pretrained(mid); dtok = AutoTokenizer.from_pretrained(model.config.text_encoder._name_or_path)
desc = ("Prakash tells a story in a deep, warm, highly expressive and dramatic voice, with a moderate pace and natural pauses. "
        "The recording is very clear and close-sounding, with no background noise.")
d = dtok(desc, return_tensors="pt")
for i, t in enumerate(L['new'], 1):
    torch.manual_seed(7); p = tok(t, return_tensors="pt")
    g = model.generate(input_ids=d.input_ids, attention_mask=d.attention_mask, prompt_input_ids=p.input_ids, prompt_attention_mask=p.attention_mask)
    sf.write(f'out/parler_new_{i:02d}.wav', g.cpu().numpy().squeeze(), model.config.sampling_rate); print('parler', i, flush=True)
