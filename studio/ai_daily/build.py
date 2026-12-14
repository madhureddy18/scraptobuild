#!/usr/bin/env python3
"""Assemble a myth.scale AI-daily reel: Flow clips + Gemini voice lines + Telugu captions
+ round profile badge over the Flow/Gemini watermark. Usage: python3 build.py plan.json"""
import json, subprocess, sys, os

P = json.load(open(sys.argv[1]))
W, H, FPS = 1080, 1920, 30
GAP = P.get("gap", 0.15)
os.makedirs("seg", exist_ok=True)

def dur(f):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                                          "-of", "csv=p=0", f]).decode())

# 1) voice timeline
t = P.get("lead", 0.0); lines = []
for i, L in enumerate(P["lines"]):
    d = dur(L["wav"]); t += L.get("pre", 0.0)
    lines.append(dict(L, start=t, end=t + d)); t += d + GAP
end_voice = lines[-1]["end"]
total = end_voice + P.get("tail", 1.8)

# 2) video segments: each {clip, ss, src_len, len, grey}
segs = P["shots"]
seg_files = []
for k, s in enumerate(segs):
    out = f"seg/s{k:02d}.mp4"
    speed = s.get("src_len", s["len"]) / s["len"]          # <1 means slow motion
    vf = [f"trim=start={s.get('ss', 0)}:duration={s.get('src_len', s['len'])}", "setpts=PTS-STARTPTS",
          f"setpts=PTS/{speed:.5f}",
          f"scale={W}:{H}:force_original_aspect_ratio=increase:flags=lanczos", f"crop={W}:{H}",
          f"fps={FPS}"]
    if s.get("grey"):
        vf += ["hue=s=0", "eq=contrast=1.12:brightness=-0.03", "vignette=PI/4.5"]
    if s.get("dim"):
        vf += [f"eq=brightness=-{s['dim']}"]
    vf += [f"trim=duration={s['len']}", "setpts=PTS-STARTPTS"]
    if s["clip"].lower().endswith((".png", ".jpg", ".jpeg", ".webp")):
        # still image -> slow ken-burns zoom (in, or out with "zoom": "out"), optional pan "pan": "left"/"right"
        n = int(round(s["len"] * FPS)); z0, z1 = (1.0, 1.14) if s.get("zoom", "in") == "in" else (1.14, 1.0)
        px = {"left": "(iw-iw/zoom)*(1-on/%d)" % n, "right": "(iw-iw/zoom)*on/%d" % n}.get(s.get("pan"), "(iw-iw/zoom)/2")
        # erase the Flow watermark sparkle from the still first (it would drift out from under the badge while zooming)
        import cv2, numpy as np
        im = cv2.imread(s["clip"]); ih, iw = im.shape[:2]
        mask = np.zeros((ih, iw), np.uint8)
        cv2.circle(mask, (int(0.827 * iw), int(0.906 * ih)), int(0.05 * iw), 255, -1)
        clean = f"seg/still{k:02d}.png"; cv2.imwrite(clean, cv2.inpaint(im, mask, 9, cv2.INPAINT_TELEA))
        s = dict(s, clip=clean)
        vf = [f"scale={W*2}:{H*2}:force_original_aspect_ratio=increase:flags=lanczos", f"crop={W*2}:{H*2}",
              f"zoompan=z='{z0}+({z1}-{z0})*on/{n}':x='{px}':y='(ih-ih/zoom)/2':d={n}:s={W}x{H}:fps={FPS}"]
        if s.get("grey"): vf += ["hue=s=0", "eq=contrast=1.12:brightness=-0.03", "vignette=PI/4.5"]
        if s.get("dim"): vf += [f"eq=brightness=-{s['dim']}"]
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", s["clip"], "-vf", ",".join(vf), "-frames:v", str(n), "-an",
                        "-c:v", "libx264", "-preset", "veryfast", "-crf", "16", "-pix_fmt", "yuv420p", out], check=True)
        seg_files.append(out); continue
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", s["clip"], "-vf", ",".join(vf), "-an",
                    "-c:v", "libx264", "-preset", "veryfast", "-crf", "16", "-pix_fmt", "yuv420p", out], check=True)
    seg_files.append(out)
open("seg/list.txt", "w").write("".join(f"file '{os.path.basename(f)}'\n" for f in seg_files))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", "seg/list.txt",
                "-c", "copy", "seg/picture.mp4"], check=True)

# 3) captions (ASS)
def ts(x):
    h = int(x // 3600); m = int(x % 3600 // 60); s = x % 60
    return f"{h}:{m:02d}:{s:05.2f}"
ass = ["[Script Info]", "ScriptType: v4.00+", f"PlayResX: {W}", f"PlayResY: {H}", "WrapStyle: 0", "",
       "[V4+ Styles]",
       "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
       "Style: Cap,Noto Sans Telugu,66,&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,-1,0,0,0,100,100,0,0,1,5,2,2,90,90,560,1",
       "Style: Hook,Noto Sans Telugu,84,&H0000D7FF,&H00FFFFFF,&H00000000,&H64000000,-1,0,0,0,100,100,0,0,1,6,3,8,70,70,260,1",
       "Style: End,Noto Sans Telugu,64,&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,-1,0,0,0,100,100,0,0,1,5,2,5,80,80,0,1",
       "", "[Events]", "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text"]
for L in lines:
    txt = L.get("cap", L["text"])
    ass.append(f"Dialogue: 0,{ts(L['start'])},{ts(L['end']+0.12)},Cap,,0,0,0,,{{\\fad(80,60)}}{txt}")
if P.get("hook"):
    ass.append(f"Dialogue: 1,{ts(0)},{ts(P.get('hook_len', 2.8))},Hook,,0,0,0,,{{\\fad(0,150)}}{P['hook']}")
if P.get("endcard"):
    ass.append(f"Dialogue: 2,{ts(end_voice+0.1)},{ts(total)},End,,0,0,0,,{{\\fad(200,0)}}{P['endcard']}")
open("seg/caps.ass", "w").write("\n".join(ass) + "\n")

# 4) voice mix
ins, flt = [], []
for i, L in enumerate(lines):
    ins += ["-i", L["wav"]]; ms = int(L["start"] * 1000)
    flt.append(f"[{i}:a]aresample=48000,adelay={ms}|{ms}[a{i}]")
flt.append("".join(f"[a{i}]" for i in range(len(lines))) + f"amix=inputs={len(lines)}:normalize=0,apad,atrim=0:{total:.3f}[mix]")
subprocess.run(["ffmpeg", "-v", "error", "-y", *ins, "-filter_complex", ";".join(flt), "-map", "[mix]",
                "-ac", "2", "seg/mix.wav"], check=True)
# two-pass loudnorm to -14 LUFS
st = subprocess.run(["ffmpeg", "-hide_banner", "-i", "seg/mix.wav", "-af",
                     "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"],
                    capture_output=True, text=True).stderr
j = json.loads(st[st.rindex("{"):st.rindex("}") + 1])
ln = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:"
      f"measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "seg/mix.wav", "-af", ln + ",alimiter=limit=0.84:level=false",
                "-ar", "48000", "seg/mix_n.wav"], check=True)

# 5) final: captions + badge over watermark
bx, by, bd = P["badge_xy"][0], P["badge_xy"][1], P.get("badge_d", 128)
fc = (f"[0:v]ass=seg/caps.ass[v1];[2:v]scale={bd}:{bd}[b];"
      f"[v1][b]overlay={bx - bd//2}:{by - bd//2}:format=auto,trim=duration={total:.3f}[v]")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "seg/picture.mp4", "-i", "seg/mix_n.wav", "-loop", "1", "-i", P["badge"],
                "-filter_complex", fc, "-map", "[v]", "-map", "1:a", "-c:v", "libx264", "-preset", "veryfast",
                "-crf", "18", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-t", f"{total:.3f}",
                "-movflags", "+faststart", P["out"]], check=True)
json.dump({"lines": [{k: L[k] for k in ("file", "start", "end")} for L in lines], "total": total},
          open("seg/timeline.json", "w"), indent=1)
print("total", round(total, 2), "voice end", round(end_voice, 2))
for L in lines: print(L["file"], round(L["start"], 2), round(L["end"], 2))
