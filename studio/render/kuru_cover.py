"""Kurukshetra 18 Days cover (9 Dec 2026).   python3 studio/render/kuru_cover.py <still.jpg> <part> "<English title>" "<Telugu title>" "<day label>" <out.jpg>
1080x1920 reel cover; all type sits inside the centre 1080x1440 band so the Instagram profile grid (3:4 crop) shows it.
Top: series line + big PART NN in gold Cinzel; bottom: Telugu hook (Noto Sans Telugu Bold) + English title (EB Garamond italic) + day label.
"""
import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance
src, part, en, te, day, out = sys.argv[1:7]
SERIES = sys.argv[7] if len(sys.argv) > 7 else 'KURUKSHETRA · 18 DAYS'; BIG = sys.argv[8] if len(sys.argv) > 8 else 'PART ' + part
F = '/root/.fonts/'
W, H = 1080, 1920; TOP, BOT = 240, 1680          # the 3:4 grid band
im = Image.open(src).convert('RGB').resize((W, H))
im = ImageEnhance.Contrast(ImageEnhance.Color(im).enhance(1.12)).enhance(1.06)
# hide the small in-film HUD at the very top (blurred band) and add cinematic gradients
top = im.crop((0, 0, W, 200)).filter(ImageFilter.GaussianBlur(18)); im.paste(top, (0, 0))
g = Image.new('L', (1, H))
for y in range(H):
    a = 0
    if y < TOP + 420: a = max(a, int(215 * (1 - y / (TOP + 420)) ** 1.25))
    if y > BOT - 560: a = max(a, int(235 * ((y - (BOT - 560)) / (H - (BOT - 560))) ** 1.1))
    g.putpixel((0, y), min(255, a))
dark = Image.new('RGB', (W, H), (12, 6, 2)); im = Image.composite(dark, im, g.resize((W, H)))
d = ImageDraw.Draw(im)
def ctext(y, s, font, fill, spacing=0, shadow=True):
    if spacing: s = (' ' * spacing).join(s)
    w = d.textlength(s, font=font)
    if shadow:
        sh = Image.new('RGBA', (W, H), (0, 0, 0, 0)); sd = ImageDraw.Draw(sh); sd.text(((W - w) / 2, y + 3), s, font=font, fill=(0, 0, 0, 200))
        im.paste(sh.filter(ImageFilter.GaussianBlur(6)), (0, 0), sh.filter(ImageFilter.GaussianBlur(6)))
    d.text(((W - w) / 2, y), s, font=font, fill=fill)
GOLD = (242, 200, 90); IVORY = (248, 236, 216)
cin = lambda s: ImageFont.truetype(F + 'Cinzel.ttf', s)
ctext(TOP + 40, SERIES, cin(38), IVORY, spacing=0)
ctext(TOP + 92, BIG, cin(132 if len(BIG) <= 8 else 104), GOLD)
d.line([(W / 2 - 120, TOP + 260), (W / 2 + 120, TOP + 260)], fill=GOLD, width=3)
tel = ImageFont.truetype(F + 'NotoSansTelugu.ttf', 74); tel.set_variation_by_name('Bold')
lines = te.split('|'); y = BOT - 330 - 95 * (len(lines) - 1)
for ln in lines: ctext(y, ln, tel, IVORY); y += 95
ital = ImageFont.truetype(F + 'EBGaramond-Italic.ttf', 64)
try: ital.set_variation_by_name('Medium Italic')
except Exception: pass
ctext(BOT - 205, en, ital, GOLD)
ctext(BOT - 115, day.upper(), cin(32), IVORY)
ctext(H - 120, '@myth.scale', ImageFont.truetype(F + 'EBGaramond.ttf', 34), (230, 215, 190))
im.save(out, quality=92)
