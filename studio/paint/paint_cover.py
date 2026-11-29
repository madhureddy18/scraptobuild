# Painted cover background (1080x1920) for the Karna Vadha reel — claude-drawing-skill DreamHills, numpy+Pillow.
import os, sys
sys.path.insert(0, os.path.join(sys.argv[1], 'lib'))
from dreamhills import DreamHills
d = DreamHills(1080, 1920, seed=61, palette='lilac', keep_stages=False)
d.sky(stops=[(0.0, '#1f2a6e'), (0.28, '#4a4fa0'), (0.48, '#c98ab8'), (0.6, '#ffb98a'), (0.68, '#ffe2b0')], sun_xy=(540, 1240), glow='#ffd9a0', glow_r=0.35, glow_strength=0.75)
L = (0.75, 0.35, 0.5)
for cx, base, w, h, sd, kw in [(250, 900, 520, 230, 3, dict(light=L, warm='#ffc6a0', warm_k=0.6)), (860, 820, 480, 200, 5, dict(light=L, warm='#ffc6a0', warm_k=0.6)), (560, 1080, 300, 110, 7, dict(n=22, detail=16, towers=1, light=L, warm='#ffb890', warm_k=0.6))]:
    d.cloud(cx, base, w, h, seed=sd, **kw)
for pts, kw in [([(-60, 1330), (300, 1300), (700, 1335), (1140, 1305)], dict(blade=4, foot=120, haze=0.5, swell_scale=(240, 40), rim=0.7)),
                ([(-60, 1450), (400, 1410), (800, 1460), (1140, 1420)], dict(blade=7, foot=220, haze=0.25, swell_scale=(320, 60), rim=1.0)),
                ([(-60, 1640), (450, 1600), (1140, 1650)], dict(blade=11, foot=320, swell=0.45, swell_scale=(420, 90), rim=1.2))]:
    d.hill(d.ridge(pts), **kw)
d.finish(grain=0.6, bloom=0.3); d.save(sys.argv[2], quality=92); print('cover bg ok')
