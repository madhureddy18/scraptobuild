#!/usr/bin/env python3
"""myth.scale reel cover (vedastovikings-style, our Telugu look): clean frame + dark top/bottom gradient,
gold Telugu hook at the top, small source line, series name + big PART N bottom-right, round badge.

python3 cover.py <clip.mp4|still.png> <t_seconds> <out.jpg> --hook "line1\\Nline2" [--kicker "..."]
       [--source "వాల్మీకి రామాయణం · అరణ్యకాండ"] [--series "రామాయణం"] [--part 2] [--badge badge.png]
Use a CLEAN source clip (no captions); the badge covers the Flow watermark at 893,1740."""
import argparse, os, subprocess, tempfile
import cv2, numpy as np

W, H = 1080, 1920
HERE = os.path.dirname(os.path.abspath(__file__))


def main():
    a = argparse.ArgumentParser()
    a.add_argument("src"); a.add_argument("t", type=float); a.add_argument("out")
    a.add_argument("--hook", required=True); a.add_argument("--kicker", default="")
    a.add_argument("--source", default=""); a.add_argument("--series", default="")
    a.add_argument("--part", default=""); a.add_argument("--badge", default=os.path.join(HERE, "badge.png"))
    a.add_argument("--badge-xy", default="1016,1856", help="badge centre; Veo text sits bottom-right")
    a.add_argument("--badge-d", type=int, default=116)
    o = a.parse_args()
    d = tempfile.mkdtemp()
    raw = f"{d}/f.png"
    if o.src.lower().endswith((".png", ".jpg", ".jpeg")):
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", o.src, raw], check=True)
    else:
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(o.t), "-i", o.src, "-frames:v", "1", raw], check=True)
    im = cv2.imread(raw)
    im = cv2.resize(im, (W, H), interpolation=cv2.INTER_LANCZOS4) if im.shape[:2] != (H, W) else im
    # dark gradients: top 45 %, bottom 28 %
    y = np.arange(H, dtype=np.float32)[:, None]
    top = np.clip(1 - y / (H * 0.45), 0, 1) ** 1.3 * 0.82
    bot = np.clip((y - H * 0.72) / (H * 0.28), 0, 1) ** 1.4 * 0.75
    k = 1 - np.maximum(top, bot)
    im = (im.astype(np.float32) * k[..., None]).astype(np.uint8)
    bg = f"{d}/bg.png"; cv2.imwrite(bg, im)

    GOLD, LGOLD, WHITE = "&H0037AFD4", "&H007AD2F5", "&H00F5F5F5"
    ev = []
    y0 = 150
    if o.kicker:
        ev.append(f"Dialogue: 0,0:00:00.00,0:00:01.00,K,,0,0,0,,{{\\pos(80,{y0})}}{o.kicker}"); y0 += 80
    ev.append(f"Dialogue: 0,0:00:00.00,0:00:01.00,Hook,,0,0,0,,{{\\pos(80,{y0})}}{o.hook}")
    nlines = o.hook.count("\\N") + 1
    if o.source:
        ev.append(f"Dialogue: 0,0:00:00.00,0:00:01.00,Src,,0,0,0,,{{\\pos(84,{y0 + nlines * 128 + 18})}}{o.source}")
    if o.series:
        ev.append(f"Dialogue: 0,0:00:00.00,0:00:01.00,Ser,,0,0,0,,{{\\an3\\pos(1000,1420)}}{o.series}")
    if o.part:
        ev.append(f"Dialogue: 0,0:00:00.00,0:00:01.00,Part,,0,0,0,,{{\\an3\\pos(1000,1580)}}PART {{\\fs150}}{o.part}")
    ass = "\n".join([
        "[Script Info]", "ScriptType: v4.00+", f"PlayResX: {W}", f"PlayResY: {H}", "", "[V4+ Styles]",
        "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
        f"Style: K,Noto Sans Telugu,52,{WHITE},{WHITE},&H00000000,&H80000000,-1,0,0,0,100,100,0,0,1,2,3,7,0,0,0,1",
        f"Style: Hook,Noto Sans Telugu,112,{GOLD},{GOLD},&H00101418,&H90000000,-1,0,0,0,100,100,0,0,1,3,6,7,0,0,0,1",
        f"Style: Src,Noto Sans Telugu,40,{LGOLD},{LGOLD},&H00000000,&H80000000,-1,0,0,0,100,100,0,0,1,1.5,3,7,0,0,0,1",
        f"Style: Ser,Noto Sans Telugu,64,{GOLD},{GOLD},&H00000000,&H80000000,-1,0,0,0,100,100,0,0,1,2,4,3,0,0,0,1",
        f"Style: Part,DejaVu Serif,84,{WHITE},{WHITE},&H00000000,&H80000000,-1,0,0,0,100,100,3,0,1,2,5,3,0,0,0,1",
        "", "[Events]", "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text", *ev, ""])
    af = f"{d}/c.ass"; open(af, "w").write(ass)
    bd = o.badge_d; bx, by = map(int, o.badge_xy.split(","))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", bg, "-i", o.badge, "-filter_complex",
                    f"[0:v]ass={af}[v];[1:v]scale={bd}:{bd}[b];[v][b]overlay={bx - bd // 2}:{by - bd // 2}",
                    "-frames:v", "1", "-q:v", "2", o.out], check=True)
    print("cover", o.out)


if __name__ == "__main__":
    main()
