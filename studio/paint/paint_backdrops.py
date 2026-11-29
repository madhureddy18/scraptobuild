# Hand-painted panoramic backdrops for @myth.scale reels, painted in code with claude-drawing-skill (DreamHills style, numpy+Pillow).
# python3 paint_backdrops.py <claude-drawing-skill dir> <out dir> [names...]
import os, sys, time
sys.path.insert(0, os.path.join(sys.argv[1], 'lib'))
from dreamhills import DreamHills
OUT = sys.argv[2]; W, H = 4096, 1536
SUNNY = (0.45, 0.75, 0.45)
SCENES = {
  # Kurukshetra, afternoon: deep blue sky, big sunlit cumulus, dusty ochre-lilac hills fading into haze
  'kv_day': dict(palette='saffron', seed=31, sky=dict(stops=[(0.0, '#2f6fd0'), (0.35, '#5f9ae6'), (0.62, '#a9c8f2'), (0.74, '#f1dcc4')], sun_xy=(3000, 380), glow='#fff4dc', glow_r=0.28, glow_strength=0.35),
    clouds=[(700, 820, 900, 380, 3, dict(light=SUNNY)), (1900, 760, 700, 300, 5, dict(light=SUNNY)), (2900, 860, 1100, 420, 7, dict(light=SUNNY)), (3700, 800, 600, 260, 9, dict(n=30, detail=40, light=SUNNY)), (1300, 980, 420, 140, 11, dict(n=22, detail=16, towers=1, light=SUNNY))],
    hills=[([(-80, 1080), (600, 1050), (1300, 1085), (2100, 1040), (2900, 1075), (3600, 1045), (4180, 1070)], dict(blade=4, foot=120, haze=0.55, swell_scale=(300, 40), rim=0.5)),
           ([(-80, 1180), (800, 1140), (1700, 1190), (2500, 1150), (3400, 1195), (4180, 1160)], dict(blade=6, foot=200, haze=0.35, swell_scale=(400, 60))),
           ([(-80, 1330), (900, 1300), (2000, 1345), (3100, 1310), (4180, 1335)], dict(blade=9, foot=260, haze=0.15, swell=0.4, swell_scale=(520, 90)))],
    trees=(1, [300, 340, 1500, 1540, 1580, 2700, 2740, 3900], 46, dict(haze=0.35))),
  # late afternoon turning gold: low sun, apricot and rose clouds, lilac hills (the fall and the light into the sun)
  'kv_gold': dict(palette='lilac', seed=44, sky=dict(stops=[(0.0, '#3a4fa8'), (0.3, '#7b86d0'), (0.52, '#d9a8c8'), (0.66, '#ffc89a'), (0.74, '#ffe3b4')], sun_xy=(2048, 960), glow='#ffd9a0', glow_r=0.3, glow_strength=0.6),
    clouds=[(900, 700, 1000, 360, 13, dict(light=(0.75, 0.35, 0.5), warm='#ffc6a0', warm_k=0.6)), (2600, 620, 1200, 420, 15, dict(light=(0.75, 0.35, 0.5), warm='#ffc6a0', warm_k=0.6)),
            (3600, 760, 700, 260, 17, dict(n=26, detail=24, light=(0.75, 0.35, 0.5), warm='#ffb890', warm_k=0.6))],
    hills=[([(-80, 1090), (700, 1060), (1500, 1095), (2300, 1050), (3100, 1085), (4180, 1060)], dict(blade=4, foot=120, haze=0.55, swell_scale=(300, 40), rim=0.7)),
           ([(-80, 1190), (900, 1150), (1800, 1200), (2700, 1160), (3600, 1200), (4180, 1170)], dict(blade=6, foot=200, haze=0.32, swell_scale=(400, 60), rim=0.9)),
           ([(-80, 1340), (1000, 1305), (2100, 1350), (3200, 1315), (4180, 1340)], dict(blade=9, foot=260, haze=0.12, swell=0.4, swell_scale=(520, 90), rim=1.1))],
    trees=(1, [600, 640, 1800, 1840, 3000, 3040, 3080], 46, dict(haze=0.4))),
}
names = sys.argv[3:] or list(SCENES)
for n in names:
    t0 = time.time(); c = SCENES[n]; d = DreamHills(W, H, seed=c['seed'], palette=c['palette'], keep_stages=False)
    d.sky(**c['sky'])
    for cx, base, w, h, sd, kw in c.get('clouds', []): d.cloud(cx, base, w, h, seed=sd, **kw)
    rid = []
    for pts, kw in c['hills']: r = d.ridge(pts); d.hill(r, **kw); rid.append(r)
    if c.get('trees'): i, xs, th, kw = c['trees']; d.trees(rid[i], xs, th, **kw)
    d.finish(grain=0.6, bloom=0.25); d.save(os.path.join(OUT, n + '.jpg'), quality=90)
    print(n, 'painted in %.0fs' % (time.time() - t0))
