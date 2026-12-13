# Export a rigged, talking MakeHuman (MPFB, CC0) character as GLB for the three.js reels (29 Nov 2026).
# Real anatomy (MakeHuman base mesh), game_engine skeleton (53 bones), face shape keys (mouth open / smile / blink / brows / pursed lips),
# eyelashes + teeth + tongue kept in the body mesh so they follow the face shapes, separate skinned hair + dhoti, glossy eyes, brows,
# crown, necklaces and waist sash parented to bones.   python3 export_char.py <name> <out.glb>
import sys, os, math, importlib, bpy, bmesh, addon_utils
import numpy as np
from mathutils import Vector, Matrix
addon_utils.enable('bl_ext.user_default.mpfb', default_set=True)
SV = 'bl_ext.user_default.mpfb.services.'
HS = importlib.import_module(SV + 'humanservice').HumanService
TS = importlib.import_module(SV + 'targetservice').TargetService
TGT = os.path.join(bpy.utils.user_resource('EXTENSIONS'), 'user_default/mpfb/data/targets/')
NAME, OUT = sys.argv[1], sys.argv[2]

CHARS = {
  'karna':   dict(mac=dict(gender=1.0, age=0.5, muscle=0.75, weight=0.55, proportions=0.7, height=0.7), race=dict(asian=0.2, caucasian=0.45, african=0.35),
                  skin=(0.55, 0.3, 0.17), hair='long', dhoti=(0.95, 0.62, 0.1), dhoti2=(0.85, 0.35, 0.05), sash=(0.75, 0.06, 0.05), crown='kirita', stache=True),
  'arjuna':  dict(mac=dict(gender=1.0, age=0.45, muscle=0.7, weight=0.5, proportions=0.7, height=0.68), race=dict(asian=0.2, caucasian=0.5, african=0.3),
                  skin=(0.6, 0.36, 0.22), hair='long', dhoti=(0.93, 0.9, 0.82), dhoti2=(0.8, 0.65, 0.3), sash=(0.1, 0.25, 0.6), crown='kirita', stache=False),
  'krishna': dict(mac=dict(gender=1.0, age=0.42, muscle=0.55, weight=0.5, proportions=0.7, height=0.65), race=dict(asian=0.25, caucasian=0.45, african=0.3),
                  skin=(0.36, 0.5, 0.8), hair='long', dhoti=(0.98, 0.78, 0.08), dhoti2=(0.9, 0.5, 0.05), sash=(0.8, 0.15, 0.08), crown='kirita', stache=False, feather=True),
  'bhishma': dict(mac=dict(gender=1.0, age=0.9, muscle=0.55, weight=0.5, proportions=0.65, height=0.75), race=dict(asian=0.2, caucasian=0.5, african=0.3),
                  skin=(0.62, 0.4, 0.27), hair='white', dhoti=(0.97, 0.96, 0.93), dhoti2=(0.85, 0.8, 0.7), sash=(0.85, 0.7, 0.3), crown='kirita', stache=True, beard=True),
  'yudhishthira': dict(mac=dict(gender=1.0, age=0.55, muscle=0.55, weight=0.55, proportions=0.65, height=0.66), race=dict(asian=0.2, caucasian=0.45, african=0.35),
                  skin=(0.58, 0.36, 0.22), hair='long', dhoti=(0.95, 0.88, 0.72), dhoti2=(0.8, 0.6, 0.3), sash=(0.5, 0.08, 0.12), crown='kirita', stache=True),
  'shalya':  dict(mac=dict(gender=1.0, age=0.78, muscle=0.5, weight=0.6, proportions=0.6, height=0.6), race=dict(asian=0.2, caucasian=0.45, african=0.35),
                  skin=(0.5, 0.3, 0.18), hair='white', dhoti=(0.95, 0.93, 0.88), dhoti2=(0.8, 0.75, 0.6), sash=(0.55, 0.32, 0.12), crown='turban', stache=True, beard=True),
  'brahma':  dict(mac=dict(gender=1.0, age=0.85, muscle=0.5, weight=0.55, proportions=0.65, height=0.72), race=dict(asian=0.2, caucasian=0.5, african=0.3),
                  skin=(0.7, 0.46, 0.28), hair='white', dhoti=(0.85, 0.22, 0.1), dhoti2=(0.9, 0.6, 0.2), sash=(0.95, 0.75, 0.25), crown='kirita', stache=True, beard=True),
  'vishnu':  dict(mac=dict(gender=1.0, age=0.45, muscle=0.6, weight=0.5, proportions=0.7, height=0.72), race=dict(asian=0.25, caucasian=0.45, african=0.3),
                  skin=(0.3, 0.45, 0.78), hair='long', dhoti=(0.98, 0.8, 0.1), dhoti2=(0.9, 0.5, 0.05), sash=(0.85, 0.1, 0.1), crown='kirita', stache=False),
  'shiva':   dict(mac=dict(gender=1.0, age=0.45, muscle=0.75, weight=0.5, proportions=0.7, height=0.74), race=dict(asian=0.2, caucasian=0.45, african=0.35),
                  skin=(0.62, 0.68, 0.76), hair='long', dhoti=(0.72, 0.48, 0.22), dhoti2=(0.4, 0.25, 0.1), sash=(0.3, 0.3, 0.35), crown='none', stache=False),
  'savitri': dict(mac=dict(gender=0.0, age=0.42, muscle=0.45, weight=0.5, proportions=0.7, height=0.6), race=dict(asian=0.2, caucasian=0.5, african=0.3),
                  skin=(0.62, 0.4, 0.26), hair='long', dhoti=(0.72, 0.06, 0.14), dhoti2=(0.9, 0.6, 0.2), sash=(0.95, 0.7, 0.2), crown='kirita', stache=False, top=(0.72, 0.06, 0.14)),
  'gayatri': dict(mac=dict(gender=0.0, age=0.32, muscle=0.45, weight=0.45, proportions=0.75, height=0.58), race=dict(asian=0.2, caucasian=0.5, african=0.3),
                  skin=(0.66, 0.44, 0.3), hair='long', dhoti=(0.95, 0.72, 0.1), dhoti2=(0.1, 0.5, 0.3), sash=(0.1, 0.55, 0.35), crown='kirita', stache=False, top=(0.1, 0.5, 0.3)),
  'ashwatthama': dict(mac=dict(gender=1.0, age=0.5, muscle=0.75, weight=0.5, proportions=0.7, height=0.72), race=dict(asian=0.2, caucasian=0.45, african=0.35),
                  skin=(0.56, 0.34, 0.2), hair='long', dhoti=(0.25, 0.3, 0.32), dhoti2=(0.2, 0.2, 0.2), sash=(0.55, 0.1, 0.1), crown='kirita', stache=True, gem=True),
  'drona':   dict(mac=dict(gender=1.0, age=0.85, muscle=0.6, weight=0.5, proportions=0.65, height=0.7), race=dict(asian=0.2, caucasian=0.5, african=0.3),
                  skin=(0.6, 0.38, 0.24), hair='white', dhoti=(0.95, 0.6, 0.2), dhoti2=(0.8, 0.4, 0.1), sash=(0.9, 0.85, 0.75), crown='none', stache=True, beard=True),
  'vyasa':   dict(mac=dict(gender=1.0, age=0.95, muscle=0.4, weight=0.45, proportions=0.6, height=0.68), race=dict(asian=0.15, caucasian=0.35, african=0.5),
                  skin=(0.4, 0.26, 0.17), hair='white', dhoti=(0.85, 0.5, 0.2), dhoti2=(0.7, 0.35, 0.1), sash=(0.85, 0.5, 0.2), crown='none', stache=True, beard=True),
  'draupadi': dict(mac=dict(gender=0.0, age=0.45, muscle=0.45, weight=0.5, proportions=0.75, height=0.62), race=dict(asian=0.2, caucasian=0.4, african=0.4),
                  skin=(0.46, 0.3, 0.2), hair='long', dhoti=(0.35, 0.12, 0.5), dhoti2=(0.9, 0.6, 0.2), sash=(0.95, 0.7, 0.2), crown='kirita', stache=False, top=(0.35, 0.12, 0.5)),
  'uttara':  dict(mac=dict(gender=0.0, age=0.3, muscle=0.4, weight=0.5, proportions=0.75, height=0.58), race=dict(asian=0.2, caucasian=0.5, african=0.3),
                  skin=(0.66, 0.44, 0.3), hair='long', dhoti=(0.95, 0.6, 0.65), dhoti2=(0.9, 0.6, 0.2), sash=(0.95, 0.75, 0.3), crown='kirita', stache=False, top=(0.95, 0.6, 0.65)),
  'gandhari': dict(mac=dict(gender=0.0, age=0.4, muscle=0.45, weight=0.5, proportions=0.75, height=0.62), race=dict(asian=0.2, caucasian=0.55, african=0.25),
                  skin=(0.7, 0.48, 0.34), hair='long', dhoti=(0.55, 0.2, 0.42), dhoti2=(0.9, 0.6, 0.2), sash=(0.95, 0.72, 0.25), crown='kirita', stache=False, top=(0.55, 0.2, 0.42), blindfold=True),
  'dhritarashtra': dict(mac=dict(gender=1.0, age=0.62, muscle=0.6, weight=0.6, proportions=0.65, height=0.74), race=dict(asian=0.2, caucasian=0.5, african=0.3),
                  skin=(0.6, 0.4, 0.26), hair='long', dhoti=(0.85, 0.7, 0.3), dhoti2=(0.6, 0.4, 0.1), sash=(0.5, 0.1, 0.2), crown='kirita', stache=True, beard=True),
  'hiranyakashipu': dict(mac=dict(gender=1.0, age=0.55, muscle=0.95, weight=0.6, proportions=0.6, height=0.95), race=dict(asian=0.1, caucasian=0.3, african=0.6),
                  skin=(0.36, 0.22, 0.15), hair='long', dhoti=(0.55, 0.05, 0.08), dhoti2=(0.2, 0.05, 0.05), sash=(0.95, 0.7, 0.2), crown='kirita', stache=True, beard=False),
  'prahlada': dict(mac=dict(gender=1.0, age=0.16, muscle=0.5, weight=0.5, proportions=0.6, height=0.5), race=dict(asian=0.2, caucasian=0.45, african=0.35),
                  skin=(0.62, 0.42, 0.28), hair='long', dhoti=(0.98, 0.78, 0.15), dhoti2=(0.9, 0.5, 0.05), sash=(0.9, 0.3, 0.1), crown='none', stache=False),
  'kayadhu': dict(mac=dict(gender=0.0, age=0.4, muscle=0.45, weight=0.5, proportions=0.7, height=0.6), race=dict(asian=0.2, caucasian=0.45, african=0.35),
                  skin=(0.6, 0.4, 0.26), hair='long', dhoti=(0.1, 0.45, 0.35), dhoti2=(0.9, 0.6, 0.2), sash=(0.95, 0.7, 0.2), crown='kirita', stache=False, top=(0.1, 0.45, 0.35)),
  'narada':  dict(mac=dict(gender=1.0, age=0.6, muscle=0.45, weight=0.45, proportions=0.65, height=0.68), race=dict(asian=0.2, caucasian=0.5, african=0.3),
                  skin=(0.66, 0.46, 0.3), hair='white', dhoti=(0.98, 0.95, 0.9), dhoti2=(0.85, 0.8, 0.7), sash=(0.95, 0.65, 0.2), crown='none', stache=True, beard=True),
  'indra':   dict(mac=dict(gender=1.0, age=0.45, muscle=0.7, weight=0.5, proportions=0.7, height=0.75), race=dict(asian=0.2, caucasian=0.55, african=0.25),
                  skin=(0.72, 0.5, 0.34), hair='long', dhoti=(0.95, 0.92, 0.85), dhoti2=(0.9, 0.7, 0.2), sash=(0.2, 0.35, 0.85), crown='kirita', stache=True),
  'narasimha': dict(mac=dict(gender=1.0, age=0.5, muscle=1.0, weight=0.65, proportions=0.6, height=1.0), race=dict(asian=0.2, caucasian=0.5, african=0.3),
                  skin=(0.9, 0.62, 0.26), hair='long', dhoti=(0.98, 0.78, 0.12), dhoti2=(0.9, 0.5, 0.05), sash=(0.85, 0.1, 0.08), crown='none', stache=False),
  'shakuni': dict(mac=dict(gender=1.0, age=0.6, muscle=0.35, weight=0.35, proportions=0.6, height=0.66), race=dict(asian=0.2, caucasian=0.55, african=0.25),
                  skin=(0.68, 0.48, 0.32), hair='long', dhoti=(0.45, 0.08, 0.1), dhoti2=(0.2, 0.05, 0.05), sash=(0.3, 0.25, 0.1), crown='turban', stache=True),
  'duryodhana': dict(mac=dict(gender=1.0, age=0.45, muscle=0.85, weight=0.6, proportions=0.65, height=0.8), race=dict(asian=0.2, caucasian=0.45, african=0.35),
                  skin=(0.55, 0.34, 0.2), hair='long', dhoti=(0.9, 0.7, 0.15), dhoti2=(0.6, 0.1, 0.1), sash=(0.6, 0.08, 0.1), crown='kirita', stache=True),
  'subala':  dict(mac=dict(gender=1.0, age=0.85, muscle=0.35, weight=0.35, proportions=0.6, height=0.68), race=dict(asian=0.2, caucasian=0.55, african=0.25),
                  skin=(0.68, 0.48, 0.32), hair='white', dhoti=(0.6, 0.55, 0.48), dhoti2=(0.4, 0.35, 0.3), sash=(0.4, 0.3, 0.2), crown='none', stache=True, beard=True),
  'parashurama': dict(mac=dict(gender=1.0, age=0.5, muscle=0.85, weight=0.5, proportions=0.7, height=0.76), race=dict(asian=0.2, caucasian=0.4, african=0.4),
                  skin=(0.5, 0.3, 0.18), hair='long', dhoti=(0.86, 0.4, 0.08), dhoti2=(0.6, 0.25, 0.05), sash=(0.5, 0.33, 0.18), crown='none', stache=True, beard=True),
  'jamadagni': dict(mac=dict(gender=1.0, age=0.9, muscle=0.45, weight=0.45, proportions=0.62, height=0.7), race=dict(asian=0.2, caucasian=0.45, african=0.35),
                  skin=(0.6, 0.4, 0.26), hair='white', dhoti=(0.93, 0.88, 0.75), dhoti2=(0.8, 0.7, 0.5), sash=(0.85, 0.45, 0.15), crown='none', stache=True, beard=True),
  # Ramayana · Sundara Kanda (8 Dec 2026, "Lankaku nippu ichindi evaru?")
  'hanuman': dict(mac=dict(gender=1.0, age=0.4, muscle=1.0, weight=0.62, proportions=0.55, height=0.66), race=dict(asian=0.2, caucasian=0.5, african=0.3),
                  skin=(0.74, 0.44, 0.2), hair='none', dhoti=(0.9, 0.3, 0.06), dhoti2=(0.95, 0.65, 0.15), sash=(0.95, 0.72, 0.2), crown='kirita', stache=False,
                  targets=[('mouth/mouth-trans-forward', 1.0), ('mouth/mouth-scale-depth-incr', 1.0), ('chin/chin-prognathism-incr', 1.0), ('mouth/mouth-upperlip-height-incr', 0.9),
                           ('mouth/mouth-scale-horiz-incr', 0.5), ('nose/nose-scale-vert-decr', 0.7), ('nose/nose-scale-horiz-incr', 0.7), ('nose/nose-flaring-incr', 1.0),
                           ('nose/nose-point-width-incr', 0.8), ('nose/nose-trans-up', 0.4), ('nose/nose-scale-depth-decr', 0.5), ('eyebrows/eyebrows-trans-forward', 1.0),
                           ('forehead/forehead-trans-backward', 0.6), ('cheek/l-cheek-volume-incr', 0.7), ('cheek/r-cheek-volume-incr', 0.7),
                           ('ears/l-ear-shape-round', 1.0), ('ears/r-ear-shape-round', 1.0), ('ears/l-ear-scale-incr', 0.8), ('ears/r-ear-scale-incr', 0.8), ('ears/l-ear-wing-incr', 1.0), ('ears/r-ear-wing-incr', 1.0)]),
  'ravana':  dict(mac=dict(gender=1.0, age=0.5, muscle=0.9, weight=0.65, proportions=0.62, height=0.92), race=dict(asian=0.15, caucasian=0.4, african=0.45),
                  skin=(0.34, 0.21, 0.15), hair='long', dhoti=(0.3, 0.04, 0.12), dhoti2=(0.95, 0.7, 0.2), sash=(0.95, 0.7, 0.2), crown='kirita', stache=True),
  'sita':    dict(mac=dict(gender=0.0, age=0.36, muscle=0.4, weight=0.45, proportions=0.75, height=0.6), race=dict(asian=0.2, caucasian=0.5, african=0.3),
                  skin=(0.68, 0.46, 0.32), hair='long', dhoti=(0.93, 0.76, 0.28), dhoti2=(0.9, 0.55, 0.15), sash=(0.92, 0.72, 0.26), crown='none', stache=False, top=(0.93, 0.76, 0.28)),
  'vibhishana': dict(mac=dict(gender=1.0, age=0.58, muscle=0.6, weight=0.5, proportions=0.65, height=0.8), race=dict(asian=0.15, caucasian=0.45, african=0.4),
                  skin=(0.42, 0.28, 0.2), hair='long', dhoti=(0.93, 0.9, 0.82), dhoti2=(0.7, 0.75, 0.85), sash=(0.18, 0.3, 0.62), crown='kirita', stache=True),
  'akshakumara': dict(mac=dict(gender=1.0, age=0.22, muscle=0.7, weight=0.5, proportions=0.7, height=0.72), race=dict(asian=0.15, caucasian=0.45, african=0.4),
                  skin=(0.45, 0.29, 0.2), hair='long', dhoti=(0.72, 0.1, 0.1), dhoti2=(0.95, 0.7, 0.2), sash=(0.95, 0.7, 0.2), crown='kirita', stache=False),
  'indrajit': dict(mac=dict(gender=1.0, age=0.4, muscle=0.9, weight=0.55, proportions=0.68, height=0.86), race=dict(asian=0.15, caucasian=0.4, african=0.45),
                  skin=(0.33, 0.21, 0.15), hair='long', dhoti=(0.12, 0.1, 0.14), dhoti2=(0.6, 0.08, 0.1), sash=(0.65, 0.06, 0.1), crown='kirita', stache=True),
  'rakshasa': dict(mac=dict(gender=1.0, age=0.5, muscle=1.0, weight=0.75, proportions=0.55, height=0.9), race=dict(asian=0.1, caucasian=0.3, african=0.6),
                  skin=(0.27, 0.18, 0.14), hair='long', dhoti=(0.3, 0.14, 0.08), dhoti2=(0.2, 0.1, 0.06), sash=(0.5, 0.1, 0.06), crown='turban', stache=True),
  # Kurukshetra 18 Days series (8 Dec 2026)
  'bhima':   dict(mac=dict(gender=1.0, age=0.48, muscle=1.0, weight=0.85, proportions=0.55, height=0.9), race=dict(asian=0.15, caucasian=0.4, african=0.45),
                  skin=(0.5, 0.32, 0.2), hair='long', dhoti=(0.6, 0.12, 0.08), dhoti2=(0.95, 0.65, 0.15), sash=(0.95, 0.7, 0.2), crown='kirita', stache=True),
  'nakula':  dict(mac=dict(gender=1.0, age=0.36, muscle=0.65, weight=0.45, proportions=0.75, height=0.72), race=dict(asian=0.2, caucasian=0.55, african=0.25),
                  skin=(0.68, 0.46, 0.3), hair='long', dhoti=(0.2, 0.55, 0.45), dhoti2=(0.9, 0.7, 0.2), sash=(0.95, 0.75, 0.25), crown='kirita', stache=False),
  'sahadeva': dict(mac=dict(gender=1.0, age=0.34, muscle=0.6, weight=0.45, proportions=0.75, height=0.7), race=dict(asian=0.2, caucasian=0.55, african=0.25),
                  skin=(0.66, 0.44, 0.28), hair='long', dhoti=(0.55, 0.45, 0.85), dhoti2=(0.9, 0.7, 0.2), sash=(0.95, 0.75, 0.25), crown='kirita', stache=False),
  'kripa':   dict(mac=dict(gender=1.0, age=0.88, muscle=0.5, weight=0.45, proportions=0.62, height=0.7), race=dict(asian=0.2, caucasian=0.5, african=0.3),
                  skin=(0.6, 0.4, 0.26), hair='white', dhoti=(0.85, 0.7, 0.45), dhoti2=(0.6, 0.45, 0.25), sash=(0.7, 0.35, 0.15), crown='none', stache=True, beard=True),
  'yuyutsu': dict(mac=dict(gender=1.0, age=0.4, muscle=0.6, weight=0.5, proportions=0.68, height=0.78), race=dict(asian=0.2, caucasian=0.45, african=0.35),
                  skin=(0.56, 0.36, 0.22), hair='long', dhoti=(0.85, 0.82, 0.72), dhoti2=(0.55, 0.12, 0.12), sash=(0.55, 0.12, 0.12), crown='kirita', stache=True),
  'shikhandi': dict(mac=dict(gender=0.85, age=0.4, muscle=0.6, weight=0.45, proportions=0.75, height=0.72), race=dict(asian=0.2, caucasian=0.5, african=0.3),
                  skin=(0.62, 0.42, 0.28), hair='long', dhoti=(0.55, 0.15, 0.45), dhoti2=(0.9, 0.7, 0.2), sash=(0.95, 0.75, 0.3), crown='kirita', stache=False),
  'amba':    dict(mac=dict(gender=0.0, age=0.3, muscle=0.4, weight=0.45, proportions=0.75, height=0.6), race=dict(asian=0.2, caucasian=0.5, african=0.3),
                  skin=(0.64, 0.43, 0.29), hair='long', dhoti=(0.55, 0.15, 0.45), dhoti2=(0.9, 0.6, 0.2), sash=(0.95, 0.7, 0.2), crown='kirita', stache=False, top=(0.55, 0.15, 0.45)),
  'abhimanyu': dict(mac=dict(gender=1.0, age=0.2, muscle=0.6, weight=0.45, proportions=0.75, height=0.66), race=dict(asian=0.2, caucasian=0.5, african=0.3),
                  skin=(0.62, 0.4, 0.26), hair='long', dhoti=(0.98, 0.85, 0.3), dhoti2=(0.9, 0.6, 0.15), sash=(0.2, 0.45, 0.85), crown='kirita', stache=False),
  'jayadratha': dict(mac=dict(gender=1.0, age=0.45, muscle=0.7, weight=0.55, proportions=0.65, height=0.8), race=dict(asian=0.2, caucasian=0.5, african=0.3),
                  skin=(0.58, 0.38, 0.24), hair='long', dhoti=(0.25, 0.4, 0.2), dhoti2=(0.9, 0.7, 0.2), sash=(0.6, 0.5, 0.1), crown='kirita', stache=True, beard=True),
  'bhagadatta': dict(mac=dict(gender=1.0, age=0.95, muscle=0.6, weight=0.6, proportions=0.6, height=0.75), race=dict(asian=0.55, caucasian=0.25, african=0.2),
                  skin=(0.66, 0.48, 0.32), hair='white', dhoti=(0.75, 0.2, 0.15), dhoti2=(0.95, 0.7, 0.2), sash=(0.95, 0.75, 0.25), crown='turban', stache=True, beard=True),
  'dushasana': dict(mac=dict(gender=1.0, age=0.45, muscle=0.85, weight=0.6, proportions=0.6, height=0.82), race=dict(asian=0.2, caucasian=0.45, african=0.35),
                  skin=(0.52, 0.33, 0.2), hair='long', dhoti=(0.45, 0.08, 0.3), dhoti2=(0.95, 0.65, 0.15), sash=(0.45, 0.08, 0.3), crown='kirita', stache=True),
  'ghatotkacha': dict(mac=dict(gender=1.0, age=0.4, muscle=1.0, weight=0.9, proportions=0.5, height=1.0), race=dict(asian=0.1, caucasian=0.2, african=0.7),
                  skin=(0.26, 0.17, 0.13), hair='long', dhoti=(0.2, 0.2, 0.12), dhoti2=(0.6, 0.4, 0.1), sash=(0.8, 0.5, 0.1), crown='kirita', stache=True),
  'dhrishtadyumna': dict(mac=dict(gender=1.0, age=0.4, muscle=0.8, weight=0.5, proportions=0.7, height=0.8), race=dict(asian=0.2, caucasian=0.45, african=0.35),
                  skin=(0.55, 0.35, 0.22), hair='long', dhoti=(0.9, 0.4, 0.08), dhoti2=(0.95, 0.7, 0.2), sash=(0.9, 0.4, 0.08), crown='kirita', stache=True),
  'balarama': dict(mac=dict(gender=1.0, age=0.5, muscle=0.9, weight=0.6, proportions=0.65, height=0.85), race=dict(asian=0.2, caucasian=0.65, african=0.15),
                  skin=(0.86, 0.72, 0.6), hair='long', dhoti=(0.15, 0.22, 0.55), dhoti2=(0.95, 0.75, 0.2), sash=(0.15, 0.22, 0.55), crown='kirita', stache=False),
  'kprince': dict(mac=dict(gender=1.0, age=0.22, muscle=0.6, weight=0.5, proportions=0.72, height=0.72), race=dict(asian=0.2, caucasian=0.45, african=0.35),
                  skin=(0.56, 0.36, 0.22), hair='long', dhoti=(0.75, 0.55, 0.1), dhoti2=(0.6, 0.1, 0.1), sash=(0.6, 0.1, 0.1), crown='kirita', stache=False),
  'pprince': dict(mac=dict(gender=1.0, age=0.28, muscle=0.65, weight=0.5, proportions=0.72, height=0.74), race=dict(asian=0.2, caucasian=0.5, african=0.3),
                  skin=(0.62, 0.4, 0.26), hair='long', dhoti=(0.9, 0.88, 0.8), dhoti2=(0.3, 0.5, 0.3), sash=(0.25, 0.55, 0.3), crown='kirita', stache=False),
  'ksoldier': dict(mac=dict(gender=1.0, age=0.4, muscle=0.75, weight=0.55, proportions=0.6, height=0.78), race=dict(asian=0.2, caucasian=0.4, african=0.4),
                  skin=(0.5, 0.32, 0.2), hair='long', dhoti=(0.6, 0.1, 0.1), dhoti2=(0.3, 0.1, 0.05), sash=(0.85, 0.6, 0.15), crown='turban', stache=True),
  'psoldier': dict(mac=dict(gender=1.0, age=0.38, muscle=0.75, weight=0.5, proportions=0.62, height=0.76), race=dict(asian=0.2, caucasian=0.45, african=0.35),
                  skin=(0.56, 0.36, 0.22), hair='long', dhoti=(0.88, 0.85, 0.75), dhoti2=(0.2, 0.3, 0.6), sash=(0.2, 0.35, 0.7), crown='turban', stache=True),
  'rama':    dict(mac=dict(gender=1.0, age=0.4, muscle=0.62, weight=0.5, proportions=0.72, height=0.7), race=dict(asian=0.25, caucasian=0.45, african=0.3),
                  skin=(0.26, 0.38, 0.62), hair='long', dhoti=(0.72, 0.5, 0.26), dhoti2=(0.55, 0.36, 0.16), sash=(0.62, 0.42, 0.2), crown='none', stache=False),
  'lakshmana': dict(mac=dict(gender=1.0, age=0.36, muscle=0.66, weight=0.48, proportions=0.7, height=0.68), race=dict(asian=0.2, caucasian=0.5, african=0.3),
                  skin=(0.62, 0.4, 0.26), hair='long', dhoti=(0.72, 0.5, 0.26), dhoti2=(0.55, 0.36, 0.16), sash=(0.62, 0.42, 0.2), crown='none', stache=True),
  'hermit':  dict(mac=dict(gender=1.0, age=0.92, muscle=0.35, weight=0.4, proportions=0.6, height=0.68), race=dict(asian=0.2, caucasian=0.45, african=0.35),
                  skin=(0.55, 0.36, 0.24), hair='white', dhoti=(0.85, 0.5, 0.2), dhoti2=(0.7, 0.35, 0.1), sash=(0.85, 0.5, 0.2), crown='none', stache=True, beard=True),
  'hunter':  dict(mac=dict(gender=1.0, age=0.4, muscle=0.7, weight=0.45, proportions=0.6, height=0.7), race=dict(asian=0.15, caucasian=0.3, african=0.55),
                  skin=(0.38, 0.25, 0.17), hair='long', dhoti=(0.4, 0.3, 0.15), dhoti2=(0.3, 0.2, 0.1), sash=(0.3, 0.45, 0.2), crown='none', stache=True),
  'kardi': dict(mac=dict(gender=0.0, age=0.3, muscle=0.4, weight=0.45, proportions=0.75, height=0.6), race=dict(asian=0.2, caucasian=0.5, african=0.3),
                  skin=(0.62, 0.42, 0.28), hair='long', dhoti=(0.9, 0.6, 0.65), dhoti2=(0.9, 0.6, 0.2), sash=(0.95, 0.75, 0.3), crown='kirita', stache=False, top=(0.9, 0.6, 0.65)),
  'kartavirya': dict(mac=dict(gender=1.0, age=0.55, muscle=0.9, weight=0.6, proportions=0.65, height=0.86), race=dict(asian=0.2, caucasian=0.5, african=0.3),
                  skin=(0.62, 0.42, 0.28), hair='long', dhoti=(0.08, 0.42, 0.36), dhoti2=(0.9, 0.7, 0.2), sash=(0.95, 0.75, 0.25), crown='kirita', stache=True),
  'urvashi': dict(mac=dict(gender=0.0, age=0.35, muscle=0.45, weight=0.45, proportions=0.8, height=0.62), race=dict(asian=0.2, caucasian=0.5, african=0.3),
                  skin=(0.72, 0.5, 0.36), hair='long', dhoti=(0.74, 0.62, 0.92), dhoti2=(0.95, 0.75, 0.3), sash=(0.98, 0.78, 0.3), crown='kirita', stache=False, top=(0.95, 0.78, 0.35)),
  'brihannala': dict(mac=dict(gender=1.0, age=0.45, muscle=0.62, weight=0.5, proportions=0.7, height=0.68), race=dict(asian=0.2, caucasian=0.5, african=0.3),
                  skin=(0.6, 0.36, 0.22), hair='long', dhoti=(0.98, 0.7, 0.12), dhoti2=(0.85, 0.1, 0.42), sash=(0.85, 0.1, 0.42), crown='none', stache=False, top=(0.78, 0.08, 0.38)),
}
C = CHARS[NAME]
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
mac = TS.get_default_macro_info_dict(); mac.update(C['mac']); mac['race'] = C['race']
if C['mac']['gender'] < 0.5: mac.update(cupsize=0.15, firmness=0.85)   # women: a modest, smooth bust under the blouse
h = HS.create_human(macro_detail_dict=mac)
def tgt(name, w):
    p = TGT + name + '.target.gz'
    if not os.path.exists(p): print('missing target', name); return None
    k = TS.load_target(h, p, weight=min(w, 1)); k.slider_max = 3; k.value = w; return k
# gentle stylisation toward the reference: slightly larger eyes, defined jaw
for n, w in [('eyes/l-eye-scale-incr', 0.5), ('eyes/r-eye-scale-incr', 0.5), ('head/head-oval', 0.4), ('chin/chin-prominent-incr', 0.2)]: tgt(n, w)
for n, w in C.get('targets', []): tgt(n, w)   # per-character face shaping (e.g. Hanuman's muzzle)
# ---- every character gets their OWN face (before: one MakeHuman face for all, only hair/beard changed)
def both(n, w):   # symmetric l-/r- targets
    d, f = n.split('/'); tgt(d + '/l-' + f, w); tgt(d + '/r-' + f, w)
FACES = {   # hand-set faces for the main cast; (target, weight); 'B:' = both sides
  'sita':     [('head/head-oval', .6), ('nose/nose-scale-horiz-decr', .45), ('nose/nose-point-width-decr', .4), ('nose/nose-scale-vert-decr', .2), ('mouth/mouth-lowerlip-volume-incr', .5), ('mouth/mouth-upperlip-volume-incr', .35),
               ('mouth/mouth-cupidsbow-incr', .4), ('B:cheek/cheek-bones-incr', .3), ('chin/chin-width-decr', .4), ('chin/chin-height-decr', .2), ('B:eyes/eye-scale-incr', .35), ('B:eyes/eye-corner1-up', .3), ('eyebrows/eyebrows-angle-up', .25)],
  'rama':     [('head/head-rectangular', .45), ('nose/nose-greek-incr', .5), ('nose/nose-scale-vert-incr', .25), ('nose/nose-point-width-decr', .2), ('chin/chin-prominent-incr', .3), ('chin/chin-width-incr', .3),
               ('B:cheek/cheek-bones-incr', .25), ('mouth/mouth-scale-horiz-incr', .15), ('mouth/mouth-angles-up', .2), ('B:eyes/eye-corner2-down', .2), ('eyebrows/eyebrows-trans-down', .1)],
  'lakshmana':[('head/head-triangular', .45), ('nose/nose-hump-incr', .35), ('nose/nose-scale-horiz-decr', .25), ('nose/nose-point-down', .2), ('chin/chin-prognathism-incr', .35), ('B:cheek/cheek-volume-decr', .45),
               ('B:cheek/cheek-bones-incr', .35), ('eyebrows/eyebrows-angle-down', .45), ('mouth/mouth-scale-horiz-decr', .2), ('mouth/mouth-lowerlip-volume-decr', .2), ('B:eyes/eye-scale-decr', .2)],
  'hermit':   [('head/head-diamond', .5), ('nose/nose-hump-incr', .6), ('nose/nose-point-down', .45), ('nose/nose-scale-vert-incr', .35), ('B:cheek/cheek-volume-decr', .7), ('B:cheek/cheek-bones-incr', .55),
               ('forehead/forehead-temple-incr', .45), ('B:eyes/eye-trans-in', .3), ('B:eyes/eye-bag-incr', .5), ('mouth/mouth-angles-down', .3), ('mouth/mouth-upperlip-volume-decr', .4), ('chin/chin-height-incr', .3)],
  'rakshasa': [('head/head-square', .65), ('nose/nose-flaring-incr', .8), ('nose/nose-scale-horiz-incr', .6), ('nose/nose-point-up', .3), ('chin/chin-width-incr', .6), ('chin/chin-prognathism-incr', .5),
               ('mouth/mouth-scale-horiz-incr', .45), ('mouth/mouth-lowerlip-volume-incr', .5), ('eyebrows/eyebrows-trans-down', .5), ('forehead/forehead-nubian-incr', .5), ('B:eyes/eye-scale-decr', .45), ('B:cheek/cheek-volume-incr', .4)],
  'ravana':   [('head/head-square', .4), ('nose/nose-greek-incr', .3), ('nose/nose-hump-incr', .35), ('nose/nose-scale-horiz-incr', .2), ('chin/chin-prominent-incr', .5), ('chin/chin-width-incr', .4),
               ('B:cheek/cheek-bones-incr', .5), ('eyebrows/eyebrows-angle-up', .5), ('mouth/mouth-angles-down', .25), ('mouth/mouth-scale-horiz-incr', .2), ('B:eyes/eye-corner2-up', .35), ('forehead/forehead-temple-decr', .3)],
}
POOL = [('head/head-oval', 'head/head-round'), ('head/head-rectangular', 'head/head-triangular'), ('head/head-square', 'head/head-diamond'),
        ('nose/nose-scale-horiz-incr', 'nose/nose-scale-horiz-decr'), ('nose/nose-hump-incr', 'nose/nose-hump-decr'), ('nose/nose-point-up', 'nose/nose-point-down'), ('nose/nose-greek-incr', 'nose/nose-flaring-incr'), ('nose/nose-scale-vert-incr', 'nose/nose-scale-vert-decr'),
        ('chin/chin-width-incr', 'chin/chin-width-decr'), ('chin/chin-prominent-incr', 'chin/chin-height-incr'), ('chin/chin-prognathism-incr', 'chin/chin-prognathism-decr'),
        ('B:cheek/cheek-bones-incr', 'B:cheek/cheek-bones-decr'), ('B:cheek/cheek-volume-incr', 'B:cheek/cheek-volume-decr'),
        ('mouth/mouth-scale-horiz-incr', 'mouth/mouth-scale-horiz-decr'), ('mouth/mouth-lowerlip-volume-incr', 'mouth/mouth-lowerlip-volume-decr'), ('mouth/mouth-angles-up', 'mouth/mouth-angles-down'),
        ('B:eyes/eye-scale-incr', 'B:eyes/eye-scale-decr'), ('B:eyes/eye-corner1-up', 'B:eyes/eye-corner1-down'), ('B:eyes/eye-trans-in', 'B:eyes/eye-trans-out'),
        ('eyebrows/eyebrows-angle-up', 'eyebrows/eyebrows-angle-down'), ('forehead/forehead-temple-incr', 'forehead/forehead-temple-decr')]
def auto_face(name):   # a stable, unique face from the character's name
    import hashlib
    r = [b / 255 for b in hashlib.sha256(name.encode()).digest()]
    return [(pair[0] if r[i] < .5 else pair[1], .2 + r[i + 21] * .45) for i, pair in enumerate(POOL)]
for n, w in (FACES.get(NAME) or ([] if C.get('targets') else auto_face(NAME))):
    both(n[2:], w) if n.startswith('B:') else tgt(n, w)
if C['mac']['gender'] < 0.5: tgt('breast/breast-point-decr', 1.0)   # women: no nipple point under the blouse
TS.bake_targets(h)
rig = HS.add_builtin_rig(h, 'game_engine'); rig.name = NAME + '_rig'
FU = 'expression/units/caucasian/'
for n in ['mouth-open', 'mouth-corner-puller', 'mouth-pursing', 'mouth-compression', 'eye-left-closure', 'eye-right-closure', 'eyebrows-left-up', 'eyebrows-right-up', 'eyebrows-left-down', 'eyebrows-right-down', 'mouth-depression']:
    k = tgt(FU + n, 0.0)
    if k: k.name = n

_JC = {}
def joint(name):
    if name in _JC: return _JC[name]
    st = [(m, m.show_viewport) for m in h.modifiers]
    for m, _ in st: m.show_viewport = False
    dg = bpy.context.evaluated_depsgraph_get(); dg.update(); ev = h.evaluated_get(dg); me = ev.to_mesh(); gi = h.vertex_groups[name].index
    pts = [h.matrix_world @ me.vertices[v.index].co for v in h.data.vertices if any(g.group == gi and g.weight > 0.5 for g in v.groups)]
    ev.to_mesh_clear()
    for m, v in st: m.show_viewport = v
    c = sum(pts, Vector()) / len(pts); r = max((p - c).length for p in pts); _JC[name] = (c, r); return c, r
def _lips():
    gi = h.vertex_groups['lips'].index; pts = [h.matrix_world @ v.co for v in h.data.vertices if any(g.group == gi and g.weight > 0.5 for g in v.groups)]
    return dict(top=max(p.z for p in pts), w=max(abs(p.x) for p in pts), y=min(p.y for p in pts))
LIPS = _lips()
BEARD = None
# the nipple vertices sit outside MakeHuman's 'body' group: fold them in so every body-derived layer (skin, blouse, pallu) includes them
_bg = h.vertex_groups['body']; _nv = [v.index for v in h.data.vertices if any(h.vertex_groups[g.group].name in ('nipple', 'nippleTip') and g.weight > 0 for g in v.groups)]
if _nv: _bg.add(_nv, 1.0, 'REPLACE')
if _nv and C['mac']['gender'] < 0.5:              # women: smooth the nipple area flat (it otherwise shows through every cloth layer derived from the skin)
    _bm = bmesh.new(); _bm.from_mesh(h.data); _bm.verts.ensure_lookup_table(); _shp = list(_bm.verts.layers.shape.values())
    _cs = []
    for sgn in (1, -1):
        _p = [h.data.vertices[i].co for i in _nv if h.data.vertices[i].co.x * sgn > 0]
        if _p: _cs.append(sum(_p, Vector()) / len(_p))
    _area = [v for v in _bm.verts if any((v.co - c).length < 0.045 for c in _cs)]
    _bnd = set(v for v in _area if any((v.co - c).length > 0.035 for c in _cs if (v.co - c).length < 0.045))
    _in = [v for v in _area if v not in _bnd]
    for _ in range(80):
        _b = {v: v.co.copy() for v in _in}; bmesh.ops.smooth_vert(_bm, verts=_in, factor=1.0, use_axis_x=True, use_axis_y=True, use_axis_z=True)
        for v in _in:
            d = v.co - _b[v]
            for sk in _shp: v[sk] += d
    _bm.to_mesh(h.data); _bm.free(); h.data.update(); print('nipple area smoothed', len(_in))
for _n in ['helper-l-eye', 'helper-r-eye', 'joint-l-ankle', 'joint-spine-4', 'joint-mouth', 'joint-head', 'joint-jaw', 'joint-neck', 'joint-l-elbow', 'joint-r-elbow', 'joint-l-shoulder', 'joint-r-shoulder']: joint(_n)

def P(name, **k):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    if 'Base Color' in k and name != 'skin': c = k['Base Color']; k['Base Color'] = (c[0] ** 2.2, c[1] ** 2.2, c[2] ** 2.2, 1)   # sRGB picks -> linear
    for key, v in k.items():
        s = b.inputs.get(key)
        if s is not None: s.default_value = v
    return m, b
skin, _ = P('skin', **{'Base Color': (C['skin'][0] ** 2.2 * 1.3, C['skin'][1] ** 2.2 * 1.3, C['skin'][2] ** 2.2 * 1.3, 1), 'Roughness': 0.55})
hairM, _ = P('hair', **{'Base Color': (0.92, 0.9, 0.86, 1) if C['hair'] == 'white' else (0.015, 0.011, 0.009, 1), 'Roughness': 0.45})
lashM, _ = P('lash', **{'Base Color': (0.01, 0.008, 0.006, 1), 'Roughness': 0.7})
toothM, _ = P('teeth', **{'Base Color': (0.85, 0.82, 0.76, 1), 'Roughness': 0.3})
tongueM, _ = P('tongue', **{'Base Color': (0.5, 0.15, 0.15, 1), 'Roughness': 0.4})
gold, _ = P('gold', **{'Base Color': (1.0, 0.72, 0.22, 1), 'Metallic': 1.0, 'Roughness': 0.28})
ruby, _ = P('ruby', **{'Base Color': (0.7, 0.02, 0.04, 1), 'Roughness': 0.15})
dhotiM, _ = P('dhoti', **{'Base Color': (*C['dhoti'], 1), 'Roughness': 0.7})
sashM, _ = P('sash', **{'Base Color': (*C['sash'], 1), 'Roughness': 0.6})
turbM, _ = P('turban', **{'Base Color': (0.85, 0.6, 0.2, 1), 'Roughness': 0.7})

# helper pieces that must follow the face shapes stay inside the body mesh; everything else is deleted
def extract(group, name, mat):
    st = [(m, m.show_viewport) for m in h.modifiers]
    for m, _ in st: m.show_viewport = (m.type == 'ARMATURE') and False
    dg = bpy.context.evaluated_depsgraph_get(); dg.update(); me = bpy.data.meshes.new_from_object(h.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg)
    for m, v in st: m.show_viewport = v
    ob = bpy.data.objects.new(name, me); sc.collection.objects.link(ob); ob.matrix_world = h.matrix_world
    for vg in h.vertex_groups: ob.vertex_groups.new(name=vg.name)
    gi = h.vertex_groups[group].index; bm = bmesh.new(); bm.from_mesh(me); dl = bm.verts.layers.deform.verify()
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if v[dl].get(gi, 0) < 0.5], context='VERTS'); bm.to_mesh(me); bm.free()
    if me.shape_keys:
        for kb in list(ob.data.shape_keys.key_blocks)[::-1]: ob.shape_key_remove(kb)
    ob.data.materials.clear(); ob.data.materials.append(mat)
    for p in ob.data.polygons: p.material_index = 0; p.use_smooth = True
    ob.parent = rig; m = ob.modifiers.new('arm', 'ARMATURE'); m.object = rig; return ob

hair = None
# soft hair layers: a copy of the face/scalp skin (with the face shape keys, so it follows the mouth) pushed out by a smooth weight w(p);
# where w is small the layer sinks just under the skin, so the visible hairline is a smooth contour instead of jagged polygon edges
from mathutils import noise as _noise
def _ss(a, b, x):
    t = min(1.0, max(0.0, (x - a) / (b - a))); return t * t * (3 - 2 * t)
def soft_layer(name, wfun, lift, mat, droop=None, rough=0.004, smooth=0):
    me = h.data.copy(); ob = bpy.data.objects.new(name, me); sc.collection.objects.link(ob); ob.matrix_world = h.matrix_world
    for vg in h.vertex_groups: ob.vertex_groups.new(name=vg.name)
    bm = bmesh.new(); bm.from_mesh(me); dl = bm.verts.layers.deform.verify(); gi = h.vertex_groups['body'].index; shapes = list(bm.verts.layers.shape.values())
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if v[dl].get(gi, 0) < 0.5], context='VERTS'); bm.normal_update()
    W = {v: wfun(v.co) for v in bm.verts}; BASE = {v: (v.co.copy(), v.normal.copy()) for v in bm.verts}
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if max(W[v] for v in f.verts) < 0.06], context='FACES'); bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS')
    for v in bm.verts:
        w = W[v]; off = v.normal * (-0.006 + (lift + 0.006) * w + rough * w * _noise.noise(v.co * 90.0))
        if droop: off.z -= droop(v.co) * w
        v.co += off
        for sk in shapes: v[sk] += off
    if smooth:                                       # fabric: relax the surface so it drapes over the body instead of hugging every contour
        inner = [v for v in bm.verts if W[v] > 0.5 and not v.is_boundary]
        for _ in range(smooth):
            before = {v: v.co.copy() for v in inner}
            bmesh.ops.smooth_vert(bm, verts=inner, factor=0.6, use_axis_x=True, use_axis_y=True, use_axis_z=True)
            for v in inner:
                dd = (v.co - BASE[v][0]).dot(BASE[v][1])
                if dd < 0.002: v.co += BASE[v][1] * (0.002 - dd)    # stay just outside the skin
                d = v.co - before[v]
                for sk in shapes: v[sk] += d
    for f in bm.faces: f.material_index = 0; f.smooth = True
    bm.to_mesh(me); bm.free(); me.materials.clear(); me.materials.append(mat)
    ob.parent = rig; m = ob.modifiers.new('arm', 'ARMATURE'); m.object = rig; return ob
if C.get('beard'):
    nkz = joint('joint-neck')[0].z; hcy = joint('joint-head')[0].y; lw, lt = LIPS['w'], LIPS['top']
    def wbeard(p):
        ax = abs(p.x); ztop = lt + 0.004 + 0.04 * _ss(lw * 1.5, lw * 2.7, ax)
        w = _ss(ztop + 0.01, ztop - 0.03, p.z) * _ss(nkz - 0.04, nkz + 0.02, p.z) * _ss(hcy + 0.03, hcy - 0.03, p.y)
        lip = (1 - _ss(lw * 0.8, lw * 1.5, ax)) * _ss(lt - 0.05, lt - 0.025, p.z)
        return w * (1 - lip)
    BEARD = soft_layer('beard', wbeard, 0.012, hairM, droop=lambda p: 0.01 * _ss(lt - 0.03, lt - 0.08, p.z) * (1 - _ss(lw * 1.2, lw * 2.6, abs(p.x))))
if C['hair'] in ('long', 'white'):
    hair = extract('helper-hair', 'hair', hairM)
    hc0, _ = joint('joint-head'); ey, _ = joint('helper-l-eye')
    bm = bmesh.new(); bm.from_mesh(hair.data)        # keep the long hair behind the ears; the face side is cleared
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.y < hc0.y + 0.015 and v.co.z < ey.z + 0.05], context='VERTS'); bm.to_mesh(hair.data); bm.free()
    sol = hair.modifiers.new('sol', 'SOLIDIFY'); sol.thickness = 0.006; sol.offset = 1
    def wcap(p):                                     # scalp: a smooth hairline above the forehead, down to the nape at the back
        zf = ey.z + 0.05 - abs(p.x) * 0.25; zs = ey.z - 0.03 + max(0.0, p.y - hc0.y) * 0.3; tb = _ss(hc0.y - 0.05, hc0.y + 0.01, p.y)
        zl = zf * (1 - tb) + zs * tb
        return _ss(zl - 0.008, zl + 0.018, p.z)
    cap = soft_layer('haircap', wcap, 0.011, hairM, rough=0.003)
if C.get('top'):                                       # women: a fitted blouse (choli) over the chest, sleeveless, from under the bust to the collarbones
    topM, _ = P('dhoti_top', **{'Base Color': (*C['top'], 1), 'Roughness': 0.6})
    _nk = joint('joint-neck')[0]; _s4 = joint('joint-spine-4')[0]; _sh = joint('joint-l-shoulder')[0]
    def wtop(p):
        zlo = _s4.z + (_nk.z - _s4.z) * 0.42; zhi = _nk.z - 0.07
        return _ss(zlo - 0.01, zlo + 0.015, p.z) * _ss(zhi + 0.02, zhi - 0.01, p.z) * _ss(abs(_sh.x) * 1.02, abs(_sh.x) * 0.85, abs(p.x))
    # flatten the bust to a modest, smooth curve (soft clamp of how far the chest comes forward), in the body and its face-shape keys
    _bm = bmesh.new(); _bm.from_mesh(h.data); _shp = list(_bm.verts.layers.shape.values()); _dl = _bm.verts.layers.deform.verify(); _gi = h.vertex_groups['body'].index
    _st = [v.co.y for v in _bm.verts if v[_dl].get(_gi, 0) > 0.5 and abs(v.co.x) < 0.012 and abs(v.co.z - (_s4.z + (_nk.z - _s4.z) * 0.62)) < 0.02]
    _Y0 = min(_st) - 0.012
    for v in _bm.verts:
        if v[_dl].get(_gi, 0) < 0.5: continue
        w = wtop(v.co) * _ss(_nk.y + 0.02, _nk.y - 0.02, v.co.y)
        e = _Y0 - v.co.y
        if w <= 0 or e <= -0.02: continue
        ny = _Y0 - 0.003 * math.tanh(max(e, 0) / 0.003) if e > 0 else v.co.y
        d = Vector((0, (ny - v.co.y) * w, 0)); v.co += d
        for sk in _shp: v[sk] += d
    _vs = [v for v in _bm.verts if v[_dl].get(_gi, 0) > 0.5 and wtop(v.co) > 0.2 and v.co.y < _nk.y]
    for _ in range(25):
        _b = {v: v.co.copy() for v in _vs}; bmesh.ops.smooth_vert(_bm, verts=_vs, factor=0.6, use_axis_x=True, use_axis_y=True, use_axis_z=True)
        for v in _vs:
            d = v.co - _b[v]
            for sk in _shp: v[sk] += d
    _bm.to_mesh(h.data); _bm.free(); h.data.update()
    soft_layer('blouse', wtop, 0.008, topM, rough=0.0)
    _sx = abs(_sh.x)
    def wpallu(p):                                   # the saree's pallu: a wide band from the left shoulder across the chest to the right waist, over the blouse
        ax, az, bx, bz = _sx * 0.85, _nk.z - 0.01, -_sx * 0.75, _s4.z + 0.02
        dx, dz = bx - ax, bz - az; L2 = dx * dx + dz * dz; t = max(0.0, min(1.0, ((p.x - ax) * dx + (p.z - az) * dz) / L2))
        dist = math.hypot(p.x - (ax + t * dx), p.z - (az + t * dz))
        return _ss(0.15, 0.08, dist) * _ss(_s4.z - 0.04, _s4.z, p.z) * _ss(_nk.z + 0.04, _nk.z + 0.0, p.z)
    pM, _ = P('dhoti_pallu', **{'Base Color': (*C['dhoti'], 1), 'Roughness': 0.65})
    soft_layer('pallu', wpallu, 0.016, pM, rough=0.0)
dhoti = extract('helper-tights', 'dhoti', dhotiM)
ank = joint('joint-l-ankle')[0].z; wz = joint('joint-spine-4')[0].z + 0.02
bm = bmesh.new(); bm.from_mesh(dhoti.data); bm.normal_update()
bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < ank + 0.04 or v.co.z > wz], context='VERTS')
for v in bm.verts:                                         # baggy: puff outward, most at the thigh and above the ankle cuff
    zz = (v.co.z - ank) / (wz - ank); puff = 0.012 + 0.02 * math.sin(min(1, zz * 1.2) * math.pi) + 0.012 * math.exp(-((zz - 0.25) / 0.12) ** 2)
    v.co += v.normal * puff
bm.to_mesh(dhoti.data); bm.free()

# body: keep body + lashes + teeth + tongue (they carry the face shape keys); delete the rest of the helpers
keep = ['body', 'helper-l-eyelashes-1', 'helper-l-eyelashes-2', 'helper-r-eyelashes-1', 'helper-r-eyelashes-2', 'helper-upper-teeth', 'helper-lower-teeth', 'helper-tongue']
kidx = {h.vertex_groups[n].index: n for n in keep}
bm = bmesh.new(); bm.from_mesh(h.data); dl = bm.verts.layers.deform.verify()
def grp(v):
    for gi, n in kidx.items():
        if v[dl].get(gi, 0) > 0.5: return n
    return None
bmesh.ops.delete(bm, geom=[v for v in bm.verts if grp(v) is None or (v[dl].get(h.vertex_groups['genitals'].index, 0) > 0.5)], context='VERTS')
h.data.materials.clear()
for m in (skin, lashM, toothM, tongueM): h.data.materials.append(m)
for f in bm.faces:
    g = grp(f.verts[0]); f.material_index = 1 if g and 'lash' in g else 2 if g and 'teeth' in g else 3 if g == 'helper-tongue' else 0; f.smooth = True
bm.to_mesh(h.data); bm.free()
for m in list(h.modifiers):
    if m.type == 'MASK': h.modifiers.remove(m)
h.name = NAME + '_body'

def to_bone(ob, bone):
    mw = ob.matrix_world.copy(); ob.parent = rig; ob.parent_type = 'BONE'; ob.parent_bone = bone; bpy.context.view_layer.update(); ob.matrix_world = mw

# eyes: glossy spheres with painted irises, on the head bone
W, Hh = 256, 128; img = np.ones((Hh, W, 4), np.float32)
for y in range(Hh):
    r = 1 - y / (Hh - 1); img[y, :, :3] = (0.01, 0.008, 0.006) if r < 0.07 else (0.22, 0.11, 0.045) if r < 0.15 else (0.05, 0.03, 0.02) if r < 0.165 else (0.92, 0.89, 0.85)
IR = bpy.data.images.new('iris_' + NAME, W, Hh); IR.pixels = img.ravel(); IR.pack()
eyeM, eb = P('eye', **{'Roughness': 0.15}); tx = eyeM.node_tree.nodes.new('ShaderNodeTexImage'); tx.image = IR; eyeM.node_tree.links.new(tx.outputs['Color'], eb.inputs['Base Color'])
for s in ('l', 'r'):
    c, r = joint('helper-%s-eye' % s)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=24, radius=r * 1.0, location=c + Vector((0, r * 0.08, 0))); e = bpy.context.object; e.name = 'eye_' + s; e.rotation_euler.x = math.radians(90)
    e.data.materials.append(eyeM); bpy.ops.object.shade_smooth(); bpy.ops.object.transform_apply(rotation=True); to_bone(e, 'head')

# brows (thick tapered curves on the brow ridge) + moustache
bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get()
def curve_mesh(name, pts, depth, mat, bone, radii=None, closed=False):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; sp = cu.splines.new('NURBS'); sp.points.add(len(pts) - 1)
    for i, p in enumerate(pts): sp.points[i].co = (*p, 1); sp.points[i].radius = radii[i] if radii else 1
    sp.use_cyclic_u = closed; sp.use_endpoint_u = not closed; sp.order_u = 3; cu.bevel_depth = depth; cu.bevel_resolution = 3
    ob = bpy.data.objects.new(name, cu); sc.collection.objects.link(ob); ob.data.materials.append(mat)
    bpy.context.view_layer.objects.active = ob; ob.select_set(True); bpy.ops.object.convert(target='MESH'); ob.select_set(False); to_bone(ob, bone); return ob
def onface(x, z, y0, off=0.0015):
    hit, loc, nrm, *_ = sc.ray_cast(dg, Vector((x, y0 - 0.3, z)), Vector((0, 1, 0))); return (loc + nrm * off) if hit else Vector((x, y0, z))
for s in ('l', 'r'):
    c, r = joint('helper-%s-eye' % s); sg = 1 if c.x > 0 else -1
    pts = [onface(c.x + sg * (-r * 0.9 + k / 6 * r * 2.3), c.z + r * (1.45 + 0.3 * math.sin(k / 6 * math.pi) - 0.2 * k / 6), c.y) for k in range(7)]
    curve_mesh('brow_' + s, pts, r * 0.16, hairM, 'head', radii=[1.2 - 0.8 * k / 6 for k in range(7)])
if C.get('stache'):
    lz = LIPS['top']; lx = LIPS['w']
    for sg in (1, -1):
        pts = [onface(sg * (0.002 + k * lx * 0.32), lz + 0.007 - 0.0035 * max(0, k - 1.5), LIPS['y'], 0.0025) for k in range(5)]
        curve_mesh('stache_%d' % sg, pts, 0.0032, hairM, 'head', radii=[1.1, 1.3, 1.2, 0.9, 0.35])
if C.get('gem'):                                          # Ashwatthama's forehead gem: a glowing cyan jewel between the brows
    gemM, gb = P('gem', **{'Base Color': (0.5, 0.95, 1.0, 1), 'Roughness': 0.05, 'Emission Color': (0.4, 0.95, 1.0, 1), 'Emission Strength': 4.0})
    _ec = (joint('helper-l-eye')[0] + joint('helper-r-eye')[0]) / 2; _er = joint('helper-l-eye')[1]
    _gp = onface(0.0, _ec.z + _er * 2.4, _ec.y, 0.004)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=16, radius=_er * 0.55, location=_gp); gm = bpy.context.object; gm.scale = (1, 0.6, 1.25); gm.data.materials.append(gemM); bpy.ops.object.shade_smooth(); to_bone(gm, 'head')
# crown / turban on the head bone
hc, _ = joint('joint-head'); top = max(v.co.z for v in h.data.vertices); hr = (top - hc.z) * 0.62
if C['crown'] == 'kirita':
    top -= hr * 0.25; hr *= 0.85
    bpy.ops.mesh.primitive_cone_add(vertices=48, radius1=hr * 1.05, radius2=hr * 0.18, depth=hr * 1.6, location=(hc.x, hc.y + 0.005, top + hr * 0.6)); cr = bpy.context.object; cr.scale = (1, 1.08, 1); cr.data.materials.append(gold)
    bpy.ops.object.shade_smooth(); to_bone(cr, 'head')
    for zz, rr in [(top - hr * 0.12, hr * 1.0), (top + hr * 0.25, hr * 0.85), (top + hr * 0.7, hr * 0.6)]:
        bpy.ops.mesh.primitive_torus_add(major_radius=rr, minor_radius=hr * 0.06, location=(hc.x, hc.y + 0.005, zz)); t = bpy.context.object; t.scale = (1, 1.08, 1); t.data.materials.append(gold); bpy.ops.object.shade_smooth(); to_bone(t, 'head')
    bpy.ops.mesh.primitive_uv_sphere_add(radius=hr * 0.16, location=(hc.x, hc.y - hr * 1.05, top - hr * 0.05)); g = bpy.context.object; g.data.materials.append(ruby); bpy.ops.object.shade_smooth(); to_bone(g, 'head')
    if C.get('feather'):
        pf, _ = P('peacock', **{'Base Color': (0.05, 0.4, 0.35, 1), 'Roughness': 0.4})
        bpy.ops.mesh.primitive_uv_sphere_add(radius=hr * 0.4, location=(hc.x + hr * 0.3, hc.y + hr * 0.4, top + hr * 1.5)); f = bpy.context.object; f.scale = (0.45, 0.25, 1.4); f.data.materials.append(pf); bpy.ops.object.shade_smooth(); to_bone(f, 'head')
elif C['crown'] == 'turban':
    for i in range(4):
        bpy.ops.mesh.primitive_torus_add(major_radius=hr * (1.0 - i * 0.12), minor_radius=hr * 0.22, location=(hc.x, hc.y + 0.01, top - hr * 0.45 + i * hr * 0.28)); t = bpy.context.object; t.scale = (1, 1.12, 1); t.data.materials.append(turbM); bpy.ops.object.shade_smooth(); to_bone(t, 'head')
if C.get('beard'):                                     # a full beard: the chin/jaw skin lifted off the face, skinned like the body
    pass

if C.get('blindfold'):                                     # Gandhari's folded cloth band over the eyes (object 'blindfold', toggled in the scene)
    bfM, _ = P('sash_blindfold', **{'Base Color': (0.92, 0.88, 0.8, 1), 'Roughness': 0.7})
    _hc = joint('joint-head')[0]; _ez = joint('helper-l-eye')[0].z; _bands = []
    for dz in (-0.009, 0.0, 0.009):
        pts = []
        for i in range(40):
            a = i / 40 * 2 * math.pi; d = Vector((math.sin(a), -math.cos(a), 0)); o = Vector((_hc.x, _hc.y + 0.01, _ez + dz))
            hit, loc, nrm, *_ = sc.ray_cast(dg, o + d * 0.3, -d)
            if hit: pts.append(loc + d * 0.007)
        _bands.append(curve_mesh('blindfold_%d' % len(_bands), pts, 0.0065, bfM, 'head', closed=True))
    bpy.ops.object.select_all(action='DESELECT')
    for b in _bands: b.select_set(True)
    bpy.context.view_layer.objects.active = _bands[0]; bpy.ops.object.join(); _bands[0].name = 'blindfold'
# jewellery + waist sash via ray-cast wraps around the torso
nk, _ = joint('joint-neck'); s4, _ = joint('joint-spine-4')
def wrap(z, off, drop=0.0, n=32):
    out = []
    for i in range(n):
        a = i / n * 2 * math.pi; d = Vector((math.sin(a), -math.cos(a), 0)); zz = z - drop * max(0, math.cos(a)) ** 2
        hit, loc, nrm, *_ = sc.ray_cast(dg, Vector((0, nk.y + 0.01, zz)), d)
        if hit: out.append(loc + d * off)
    return out
curve_mesh('necklace', wrap(nk.z - 0.03, 0.004, 0.07), 0.0028, gold, 'spine_03', closed=True)
curve_mesh('necklace2', wrap(nk.z - 0.035, 0.005, 0.11), 0.0022, gold, 'spine_03', closed=True)
curve_mesh('sash', wrap(wz - 0.01, 0.02), 0.02, sashM, 'pelvis', closed=True)
for sg in (1, -1):
    for arm, bone in (('joint-%s-elbow', 'upperarm_%s'),):
        side = 'l' if sg > 0 else 'r'; ec, _ = joint(arm % side); sc_, _ = joint('joint-%s-shoulder' % side); p = sc_.lerp(ec, 0.35)
        bpy.ops.mesh.primitive_torus_add(major_radius=0.05, minor_radius=0.007, location=p); t = bpy.context.object; t.rotation_euler = (Vector((0, 0, 1)).rotation_difference(ec - sc_)).to_euler(); t.data.materials.append(gold); to_bone(t, bone % side)

# export: drop MakeHuman's stored custom normals (they still carry the original anatomy shading after we reshape the chest / derive cloth layers)
for o in bpy.data.objects:
    if o.type == 'MESH' and o.data.has_custom_normals:
        bpy.context.view_layer.objects.active = o; bpy.ops.mesh.customdata_custom_splitnormals_clear()
# export
for o in bpy.data.objects: o.select_set(o.type in ('MESH', 'ARMATURE'))
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', use_selection=True, export_skins=True, export_morph=True, export_morph_normal=False, export_apply=True, export_animations=False, export_yup=True)
print('EXPORTED', OUT, os.path.getsize(OUT))
