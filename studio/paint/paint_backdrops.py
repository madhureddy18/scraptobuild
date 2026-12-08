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
  # Pushkar, Rajasthan: hot pale-turquoise sky over sand-gold dunes and the bare Aravalli hills (Brahma's lake)
  'pk_day': dict(palette='saffron', seed=52, sky=dict(stops=[(0.0, '#2a7fd0'), (0.35, '#5cb0e6'), (0.6, '#b6e2ee'), (0.74, '#f6e4c0')], sun_xy=(1200, 420), glow='#fff2d0', glow_r=0.3, glow_strength=0.45),
    clouds=[(900, 860, 700, 220, 21, dict(light=SUNNY)), (2500, 820, 900, 260, 23, dict(light=SUNNY)), (3500, 880, 500, 180, 25, dict(n=20, detail=24, light=SUNNY))],
    hills=[([(-80, 1040), (500, 960), (900, 1010), (1400, 930), (2000, 1020), (2600, 950), (3300, 1000), (3800, 940), (4180, 1030)], dict(blade=3, foot=120, haze=0.6, swell_scale=(260, 50), rim=0.6)),
           ([(-80, 1170), (900, 1130), (1800, 1185), (2700, 1135), (3600, 1180), (4180, 1150)], dict(blade=5, foot=200, haze=0.3, swell_scale=(500, 50))),
           ([(-80, 1330), (1100, 1295), (2200, 1340), (3300, 1300), (4180, 1330)], dict(blade=7, foot=260, haze=0.12, swell=0.3, swell_scale=(600, 70)))]),
  # Pushkar dusk: rose and violet sky, lamps time (the curse, the hill temple, the lake today)
  'pk_dusk': dict(palette='lilac', seed=57, sky=dict(stops=[(0.0, '#2a2a78'), (0.3, '#6a4fa8'), (0.5, '#d07ab0'), (0.64, '#ff9a7a'), (0.74, '#ffd0a0')], sun_xy=(2900, 990), glow='#ffb080', glow_r=0.3, glow_strength=0.6),
    clouds=[(800, 700, 900, 300, 31, dict(light=(0.75, 0.35, 0.5), warm='#ff9ab0', warm_k=0.6)), (2200, 640, 1100, 360, 33, dict(light=(0.75, 0.35, 0.5), warm='#ffb090', warm_k=0.6))],
    hills=[([(-80, 1030), (500, 950), (900, 1000), (1400, 920), (2000, 1010), (2600, 940), (3300, 995), (3800, 930), (4180, 1020)], dict(blade=3, foot=120, haze=0.55, swell_scale=(260, 50), rim=0.9)),
           ([(-80, 1170), (900, 1130), (1800, 1185), (2700, 1135), (3600, 1180), (4180, 1150)], dict(blade=5, foot=200, haze=0.3, swell_scale=(500, 50), rim=1.0)),
           ([(-80, 1330), (1100, 1295), (2200, 1340), (3300, 1300), (4180, 1330)], dict(blade=7, foot=260, haze=0.12, swell=0.3, swell_scale=(600, 70), rim=1.1))]),
  # Ashwatthama's night: green-black misty forest under a cold moon
  'as_night': dict(palette='ember', seed=61, sky=dict(stops=[(0.0, '#050c18'), (0.35, '#0c2230'), (0.6, '#1c4248'), (0.74, '#5a8a80')], sun_xy=(2700, 520), glow='#c8f0f0', glow_r=0.16, glow_strength=0.5),
    clouds=[(1000, 760, 900, 220, 41, dict(light=(0.4, 0.6, 0.6))), (3200, 700, 800, 200, 43, dict(light=(0.4, 0.6, 0.6)))],
    hills=[([(-80, 1060), (600, 1000), (1300, 1050), (2100, 990), (2900, 1045), (3600, 1000), (4180, 1050)], dict(blade=4, foot=120, haze=0.6, swell_scale=(300, 40), rim=0.3)),
           ([(-80, 1190), (800, 1150), (1700, 1200), (2500, 1160), (3400, 1200), (4180, 1170)], dict(blade=6, foot=200, haze=0.35, swell_scale=(400, 60))),
           ([(-80, 1330), (900, 1300), (2000, 1345), (3100, 1310), (4180, 1335)], dict(blade=9, foot=260, haze=0.15, swell=0.4, swell_scale=(520, 90)))],
    trees=(0, [200, 260, 330, 700, 760, 1200, 1270, 1700, 1760, 1830, 2300, 2360, 2800, 2870, 3300, 3360, 3430, 3900, 3960], 70, dict(haze=0.5))),
  # the dawn river bank where the astras clash
  'as_dawn': dict(palette='lilac', seed=66, sky=dict(stops=[(0.0, '#2a3a78'), (0.3, '#5a6ab0'), (0.52, '#c0a0c8'), (0.66, '#ffc0a0'), (0.74, '#ffe0c0')], sun_xy=(1500, 1000), glow='#ffd8b0', glow_r=0.25, glow_strength=0.5),
    clouds=[(700, 720, 900, 300, 51, dict(light=(0.75, 0.35, 0.5), warm='#ffc0a0', warm_k=0.5)), (2800, 660, 1100, 340, 53, dict(light=(0.75, 0.35, 0.5), warm='#ffb0a0', warm_k=0.5))],
    hills=[([(-80, 1080), (700, 1040), (1500, 1085), (2300, 1030), (3100, 1080), (4180, 1050)], dict(blade=4, foot=120, haze=0.6, swell_scale=(300, 40), rim=0.8)),
           ([(-80, 1200), (900, 1160), (1800, 1210), (2700, 1170), (3600, 1205), (4180, 1180)], dict(blade=6, foot=200, haze=0.35, swell_scale=(400, 60), rim=0.9))],
    trees=(1, [400, 460, 1600, 1660, 2900, 2960, 3700], 50, dict(haze=0.4))),
  # Gandhara: dusty-rose dawn over snow-dusted peaks (Gandhari's homeland)
  'gd_rose': dict(palette='lilac', seed=71, sky=dict(stops=[(0.0, '#4a4a98'), (0.3, '#8a7ac0'), (0.52, '#e0a8c0'), (0.66, '#ffc8b0'), (0.74, '#fff0e0')], sun_xy=(1300, 900), glow='#ffe0d0', glow_r=0.25, glow_strength=0.5),
    clouds=[(2400, 640, 1000, 300, 61, dict(light=(0.75, 0.35, 0.5), warm='#ffc8c0', warm_k=0.5))],
    hills=[([(-80, 1000), (300, 760), (650, 960), (1000, 700), (1450, 980), (1900, 640), (2350, 960), (2800, 720), (3250, 990), (3700, 690), (4180, 980)], dict(blade=3, foot=120, haze=0.55, swell_scale=(200, 60), rim=1.0)),
           ([(-80, 1150), (900, 1080), (1800, 1160), (2700, 1090), (3600, 1150), (4180, 1120)], dict(blade=6, foot=200, haze=0.3, swell_scale=(400, 60), rim=0.9)),
           ([(-80, 1320), (1100, 1290), (2200, 1335), (3300, 1295), (4180, 1325)], dict(blade=9, foot=260, haze=0.12, swell=0.4, swell_scale=(520, 90)))],
    trees=(1, [300, 360, 1300, 1360, 2400, 2460, 3400, 3460], 50, dict(haze=0.35))),
  # Mandara: bleached bone-white sky over scorched ochre ridges (Hiranyakashipu's tapas)
  'nr_ochre': dict(palette='saffron', seed=81, sky=dict(stops=[(0.0, '#c89a5a'), (0.35, '#e8c48a'), (0.6, '#f6e6c8'), (0.74, '#fff6e6')], sun_xy=(2000, 300), glow='#fffaf0', glow_r=0.35, glow_strength=0.8),
    hills=[([(-80, 1000), (500, 820), (900, 940), (1400, 700), (1900, 930), (2400, 760), (2900, 950), (3400, 800), (3900, 960), (4180, 900)], dict(blade=3, foot=120, haze=0.45, swell_scale=(200, 60), rim=0.4)),
           ([(-80, 1160), (900, 1100), (1800, 1170), (2700, 1110), (3600, 1160), (4180, 1130)], dict(blade=6, foot=200, haze=0.25, swell_scale=(400, 60))),
           ([(-80, 1320), (1100, 1290), (2200, 1335), (3300, 1295), (4180, 1325)], dict(blade=9, foot=260, haze=0.1, swell=0.4, swell_scale=(520, 90)))]),
  # Parashurama (6 Dec 2026): Narmada riverbank at a misty JADE dawn (Jamadagni's ashram, Mahishmati across the water)
  'pr_mist': dict(palette='meadow', seed=91, sky=dict(stops=[(0.0, '#3e6e78'), (0.3, '#6e9c9c'), (0.52, '#a8c8bc'), (0.66, '#dce8dc'), (0.74, '#f2f0e2')], sun_xy=(1500, 980), glow='#fff8e8', glow_r=0.3, glow_strength=0.45),
    clouds=[(900, 860, 1100, 220, 93, dict(light=(0.5, 0.7, 0.4))), (3000, 820, 1000, 240, 95, dict(light=(0.5, 0.7, 0.4)))],
    hills=[([(-80, 1040), (500, 980), (1100, 1030), (1700, 960), (2400, 1035), (3000, 975), (3600, 1030), (4180, 990)], dict(blade=4, foot=120, haze=0.75, swell_scale=(300, 40), rim=0.3)),
           ([(-80, 1180), (900, 1140), (1800, 1190), (2700, 1150), (3600, 1190), (4180, 1160)], dict(blade=6, foot=200, haze=0.5, swell_scale=(400, 60))),
           ([(-80, 1330), (900, 1300), (2000, 1345), (3100, 1310), (4180, 1335)], dict(blade=9, foot=260, haze=0.25, swell=0.4, swell_scale=(520, 90)))],
    trees=(1, [200, 260, 900, 960, 1020, 2200, 2260, 3300, 3360, 3420, 3900], 60, dict(haze=0.55))),
  # Parashurama: charcoal storm with a COPPER eclipse glow at the horizon (the twenty-one campaigns, the five lakes)
  'pr_storm': dict(palette='ember', seed=97, sky=dict(stops=[(0.0, '#0e0a10'), (0.3, '#2a1618'), (0.52, '#5a2a1e'), (0.66, '#b0582a'), (0.74, '#e89a58')], sun_xy=(2300, 1000), glow='#ffb070', glow_r=0.22, glow_strength=0.7),
    clouds=[(800, 700, 1200, 420, 101, dict(light=(0.3, 0.5, 0.4), warm='#c86a3a', warm_k=0.5)), (2600, 640, 1400, 460, 103, dict(light=(0.3, 0.5, 0.4), warm='#d87a40', warm_k=0.6)), (3700, 760, 800, 300, 105, dict(n=30, detail=40, light=(0.3, 0.5, 0.4), warm='#c86a3a', warm_k=0.5))],
    hills=[([(-80, 1070), (600, 1030), (1300, 1075), (2100, 1020), (2900, 1065), (3600, 1030), (4180, 1060)], dict(blade=4, foot=120, haze=0.55, swell_scale=(300, 40), rim=0.8)),
           ([(-80, 1200), (800, 1160), (1700, 1210), (2500, 1170), (3400, 1210), (4180, 1180)], dict(blade=6, foot=200, haze=0.3, swell_scale=(400, 60), rim=0.9))]),
  # Parashurama: pale SILVER-blue dawn after the storm (the ancestors, the lakes made holy, Kurukshetra ages later)
  'pr_silver': dict(palette='lilac', seed=107, sky=dict(stops=[(0.0, '#34507e'), (0.3, '#6a86b4'), (0.52, '#b4c6de'), (0.66, '#e6ecf2'), (0.74, '#fbf4e6')], sun_xy=(1900, 1010), glow='#fffaf0', glow_r=0.3, glow_strength=0.6),
    clouds=[(1000, 760, 1000, 260, 111, dict(light=(0.7, 0.4, 0.5), warm='#f4dccc', warm_k=0.35)), (3100, 700, 1100, 280, 113, dict(light=(0.7, 0.4, 0.5), warm='#f4dccc', warm_k=0.35))],
    hills=[([(-80, 1080), (700, 1045), (1500, 1085), (2300, 1035), (3100, 1080), (4180, 1050)], dict(blade=4, foot=120, haze=0.65, swell_scale=(300, 40), rim=0.6)),
           ([(-80, 1200), (900, 1165), (1800, 1210), (2700, 1170), (3600, 1205), (4180, 1180)], dict(blade=6, foot=200, haze=0.4, swell_scale=(400, 60), rim=0.7)),
           ([(-80, 1335), (1100, 1300), (2200, 1345), (3300, 1305), (4180, 1335)], dict(blade=9, foot=260, haze=0.15, swell=0.4, swell_scale=(520, 90)))]),
  # Brihannala: Indra's Amaravati at night — LAVENDER-PEARL moonlit cloud sea, rose-gold glow low on the horizon (Urvashi's night)
  'bh_amara': dict(palette='lilac', seed=121, sky=dict(stops=[(0.0, '#1a1642'), (0.3, '#3e3478'), (0.52, '#8a78c0'), (0.66, '#d8b8dc'), (0.74, '#f6dcd8')], sun_xy=(2900, 520), glow='#f4f0ff', glow_r=0.14, glow_strength=0.7),
    clouds=[(700, 900, 1300, 360, 123, dict(light=(0.6, 0.5, 0.7), warm='#f0c8d8', warm_k=0.4)), (2100, 960, 1500, 380, 125, dict(light=(0.6, 0.5, 0.7), warm='#e8c0e0', warm_k=0.4)),
            (3500, 920, 1200, 340, 127, dict(light=(0.6, 0.5, 0.7), warm='#f0c8d8', warm_k=0.4)), (1400, 1120, 1800, 300, 129, dict(n=34, detail=30, light=(0.6, 0.5, 0.7), warm='#f8d8e0', warm_k=0.5)),
            (3000, 1150, 1700, 300, 131, dict(n=34, detail=30, light=(0.6, 0.5, 0.7), warm='#f8d8e0', warm_k=0.5))],
    hills=[([(-80, 1240), (900, 1210), (1800, 1250), (2700, 1215), (3600, 1245), (4180, 1225)], dict(blade=6, foot=200, haze=0.55, swell_scale=(400, 60), rim=0.9))]),
  # Brihannala: the shami tree outside Virata's city — PEWTER overcast over dry KHAKI scrub, cattle dust on the horizon (the cattle raid)
  'bh_shami': dict(palette='ember', seed=137, sky=dict(stops=[(0.0, '#3a4450'), (0.3, '#66727e'), (0.52, '#9ea4a4'), (0.66, '#cfc6ac'), (0.74, '#e6d8b4')], sun_xy=(1300, 700), glow='#fff4dc', glow_r=0.2, glow_strength=0.35),
    clouds=[(800, 640, 1400, 420, 139, dict(light=(0.45, 0.5, 0.5), warm='#7e8790', warm_k=0.85)), (2500, 600, 1600, 460, 141, dict(light=(0.45, 0.5, 0.5), warm='#7e8790', warm_k=0.85)),
            (3700, 680, 1000, 360, 143, dict(light=(0.45, 0.5, 0.5), warm='#8a9096', warm_k=0.85))],
    hills=[([(-80, 1070), (600, 1035), (1300, 1075), (2100, 1025), (2900, 1065), (3600, 1035), (4180, 1060)], dict(blade=4, foot=120, haze=0.6, swell_scale=(300, 40), rim=0.3)),
           ([(-80, 1190), (800, 1155), (1700, 1200), (2500, 1160), (3400, 1200), (4180, 1175)], dict(blade=6, foot=200, haze=0.35, swell_scale=(400, 60))),
           ([(-80, 1330), (900, 1300), (2000, 1345), (3100, 1310), (4180, 1335)], dict(blade=9, foot=260, haze=0.15, swell=0.4, swell_scale=(520, 90)))],
    trees=(1, [250, 900, 1500, 1560, 2300, 3000, 3060, 3800], 40, dict(haze=0.45))),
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
