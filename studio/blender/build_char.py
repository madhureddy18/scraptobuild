# Build a Pixar-style mythology character in Blender from the free CC0 MakeHuman base (MPFB), then render a test still.
# usage: python3 build_char.py <out.png> [w h samples]
import sys, os, math, importlib, bpy, bmesh, addon_utils
from mathutils import Vector, Matrix
addon_utils.enable('bl_ext.user_default.mpfb', default_set=True)
SV = 'bl_ext.user_default.mpfb.services.'
HS = importlib.import_module(SV + 'humanservice').HumanService
TS = importlib.import_module(SV + 'targetservice').TargetService
TGT = os.path.join(bpy.utils.user_resource('EXTENSIONS'), 'user_default/mpfb/data/targets/')
OUT = sys.argv[1] if len(sys.argv) > 1 else '/tmp/out.png'
RW, RH, SPP = (int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4])) if len(sys.argv) > 4 else (540, 960, 48)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

# ---------------------------------------------------------------- the human (Prahlada: ~8-year-old boy, Pixar proportions)
mac = TS.get_default_macro_info_dict()
mac.update(gender=1.0, age=0.13, muscle=0.5, weight=0.6, proportions=0.55, height=0.55)
mac['race'] = {'asian': 0.25, 'caucasian': 0.4, 'african': 0.35}
h = HS.create_human(macro_detail_dict=mac)
def tgt(name, w):
    p = TGT + name + '.target.gz'
    if os.path.exists(p):
        k = TS.load_target(h, p, weight=min(w, 1)); k.slider_max = 3; k.value = w; return k
    else: print('missing target', name)
for name, w in [('head/head-round', 0.7), ('head/head-scale-horiz-incr', 0.25), ('head/head-scale-vert-incr', 0.15), ('head/head-fat-incr', 0.3),
                ('eyes/l-eye-scale-incr', 2.2), ('eyes/r-eye-scale-incr', 2.2), ('eyes/l-eye-height2-incr', 0.4), ('eyes/r-eye-height2-incr', 0.4),
                ('nose/nose-scale-horiz-decr', 0.35), ('nose/nose-scale-vert-decr', 0.5), ('nose/nose-point-width-incr', 0.4), ('cheek/l-cheek-bones-decr', 0.0), ('chin/chin-prominent-decr', 0.3)]:
    tgt(name, w)
FU = 'expression/units/caucasian/'
SK = {n: tgt(FU + n, w) for n, w in [('mouth-corner-puller', 0.5), ('eyebrows-left-inner-up', 0.2), ('eyebrows-right-inner-up', 0.2), ('eye-left-closure', 0), ('eye-right-closure', 0), ('eye-left-opened-up', 2.2), ('eye-right-opened-up', 2.2), ('mouth-open', 0), ('eyebrows-left-up', 0), ('eyebrows-right-up', 0)]}

_JC = {}
def joint(name):  # centre of a joint helper group (base mesh + shape keys, no modifiers)
    if name in _JC: return _JC[name]
    st = [(m, m.show_viewport) for m in h.modifiers]
    for m, _ in st: m.show_viewport = False
    dg = bpy.context.evaluated_depsgraph_get(); dg.update(); ev = h.evaluated_get(dg); me = ev.to_mesh(); gi = h.vertex_groups[name].index
    pts = [h.matrix_world @ me.vertices[v.index].co for v in h.data.vertices if any(g.group == gi and g.weight > 0.5 for g in v.groups)]
    ev.to_mesh_clear()
    for m, v in st: m.show_viewport = v
    c = sum(pts, Vector()) / len(pts); r = max((p - c).length for p in pts); _JC[name] = (c, r); return c, r

# ---------------------------------------------------------------- CARTOON sculpt: big eyes, button nose, chubby cheeks, soft small chin (one extra shape key)
import numpy as np
def cartoon_key(eye=0.7, nose=0.45, cheek=0.009, chin=0.25):
    st = [(m, m.show_viewport) for m in h.modifiers]
    for m, _ in st: m.show_viewport = False
    dg = bpy.context.evaluated_depsgraph_get(); dg.update(); ev = h.evaluated_get(dg); me = ev.to_mesh()
    n = len(me.vertices); P = np.zeros(n * 3, np.float32); me.vertices.foreach_get('co', P); ev.to_mesh_clear(); P = P.reshape(-1, 3)
    for m, v in st: m.show_viewport = v
    eL, er = joint('helper-l-eye'); eR, _ = joint('helper-r-eye'); eL, eR = np.array(eL), np.array(eR); mid = (eL + eR) / 2
    face = (np.abs(P[:, 0] - mid[0]) < er * 2.2) & (P[:, 2] < mid[2] - er * 0.8) & (P[:, 2] > mid[2] - er * 3.6) & (P[:, 1] < mid[1])
    nt = P[np.where(face)[0][np.argmin(P[face, 1])]]                       # nose tip = most forward point under the eyes
    Q = P.copy()
    for c in (eL, eR):                                                       # enlarge the eye region radially
        d = P - c; r = np.linalg.norm(d, axis=1); R = er * 2.7; f = np.clip(1 - r / R, 0, 1) ** 2; Q += d * (eye * f)[:, None]
    d = P - nt; r = np.linalg.norm(d, axis=1); R = er * 2.3; f = np.clip(1 - r / R, 0, 1) ** 1.5
    back = nt + np.array([0, er * 1.8, er * 0.3]); Q += (back - P) * (nose * f)[:, None]            # button nose
    for sx in (1, -1):                                                       # chubby cheeks
        cc = np.array([mid[0] + sx * er * 2.0, mid[1] + er * 0.6, mid[2] - er * 2.4]); d = P - cc; r = np.linalg.norm(d, axis=1); f = np.clip(1 - r / (er * 2.6), 0, 1) ** 2
        out = P - np.array([mid[0], mid[1] + er * 4, P[:, 2].mean()]) ; out[:, 2] = 0; out /= np.maximum(np.linalg.norm(out, axis=1), 1e-6)[:, None]; Q += out * (cheek * f)[:, None]
    ch = np.array([mid[0], mid[1], mid[2] - er * 5.0]); d = P - ch; r = np.linalg.norm(d, axis=1); f = np.clip(1 - r / (er * 2.6), 0, 1) ** 2
    Q += (np.array([mid[0], mid[1] + er * 1.0, mid[2] - er * 4.2]) - P) * (chin * f)[:, None]        # small soft chin
    D = Q - P; kb = h.data.shape_keys.key_blocks['Basis'] if h.data.shape_keys else None
    sk = h.shape_key_add(name='cartoon', from_mix=False); B = np.zeros(n * 3, np.float32); kb.data.foreach_get('co', B); sk.data.foreach_set('co', (B.reshape(-1, 3) + D).ravel()); sk.value = 1.0
    _JC.clear(); print('CARTOON nose tip', nt, 'eye r', er)
cartoon_key()
rig = HS.add_builtin_rig(h, 'default')
_JC.clear()
def extract(group, name, mat, shrink=None):
    st = [(m, m.show_viewport) for m in h.modifiers]
    for m, _ in st: m.show_viewport = False
    dg = bpy.context.evaluated_depsgraph_get(); dg.update(); me = bpy.data.meshes.new_from_object(h.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg)
    for m, v in st: m.show_viewport = v
    ob = bpy.data.objects.new(name, me); sc.collection.objects.link(ob); ob.matrix_world = h.matrix_world
    for vg in h.vertex_groups: ob.vertex_groups.new(name=vg.name)
    gi = h.vertex_groups[group].index
    bm = bmesh.new(); bm.from_mesh(me); dl = bm.verts.layers.deform.verify()
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if v[dl].get(gi, 0) < 0.5], context='VERTS'); bm.to_mesh(me); bm.free()
    ob.data.materials.clear(); ob.data.materials.append(mat)
    for p in ob.data.polygons: p.material_index = 0
    ob.parent = rig; m = ob.modifiers.new('arm', 'ARMATURE'); m.object = rig
    return ob

# ---------------------------------------------------------------- materials
def P(name, **k):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    for key, v in k.items():
        sock = b.inputs.get(key)
        if sock is not None: sock.default_value = v
    return m, b
skin, sb = P('skin', **{'Base Color': (0.4, 0.19, 0.1, 1), 'Roughness': 0.55, 'Subsurface Weight': 0.3, 'Subsurface Radius': (1.0, 0.35, 0.2), 'Subsurface Scale': 0.006, 'Specular IOR Level': 0.3, 'Sheen Weight': 0.2})
hairM, _ = P('hair', **{'Base Color': (0.012, 0.008, 0.006, 1), 'Roughness': 0.32, 'Coat Weight': 0.35, 'Coat Roughness': 0.25, 'Sheen Weight': 0.3, 'Sheen Tint': (0.5, 0.35, 0.3, 1)})
lashM, _ = P('lash', **{'Base Color': (0.01, 0.008, 0.006, 1), 'Roughness': 0.6})
toothM, _ = P('teeth', **{'Base Color': (0.86, 0.83, 0.78, 1), 'Roughness': 0.25})
tongueM, _ = P('tongue', **{'Base Color': (0.55, 0.18, 0.18, 1), 'Roughness': 0.35, 'Subsurface Weight': 0.3})
gold, _ = P('gold', **{'Base Color': (1.0, 0.72, 0.25, 1), 'Metallic': 1.0, 'Roughness': 0.22})
def silk(name, col, accent):
    m, b = P(name, **{'Roughness': 0.5, 'Sheen Weight': 0.6, 'Sheen Tint': (1, 1, 1, 1)}); nt = m.node_tree
    tc = nt.nodes.new('ShaderNodeTexCoord'); vor = nt.nodes.new('ShaderNodeTexVoronoi'); vor.inputs['Scale'].default_value = 45; nt.links.new(tc.outputs['Object'], vor.inputs['Vector'])
    ramp = nt.nodes.new('ShaderNodeValToRGB'); ramp.color_ramp.elements[0].position = 0.12; ramp.color_ramp.elements[0].color = (*accent, 1); ramp.color_ramp.elements[1].position = 0.14; ramp.color_ramp.elements[1].color = (*col, 1)
    nt.links.new(vor.outputs['Distance'], ramp.inputs['Fac']); nt.links.new(ramp.outputs['Color'], b.inputs['Base Color']); return m
dhotiM = silk('dhoti', (0.92, 0.62, 0.08), (0.75, 0.12, 0.05)); shawlM, _ = P('shawl', **{'Base Color': (0.02, 0.1, 0.45, 1), 'Roughness': 0.5, 'Sheen Weight': 0.7})
sashM, _ = P('sash', **{'Base Color': (0.7, 0.05, 0.04, 1), 'Roughness': 0.5, 'Sheen Weight': 0.6})

# body: skin + smooth subdivision
h.data.materials.clear(); h.data.materials.append(skin)
for p in h.data.polygons: p.material_index = 0
sub = h.modifiers.new('sub', 'SUBSURF'); sub.levels = 1; sub.render_levels = 2
for p in h.data.polygons: p.use_smooth = True

# helpers -> real parts
lash = [extract(g, g, lashM) for g in ('helper-l-eyelashes-1', 'helper-l-eyelashes-2', 'helper-r-eyelashes-1', 'helper-r-eyelashes-2')]
extract('helper-upper-teeth', 'teethU', toothM); extract('helper-lower-teeth', 'teethL', toothM); extract('helper-tongue', 'tongue', tongueM)
hair = extract('body', 'hair', hairM)
_ec, _er = joint('helper-l-eye'); _hc, _ = joint('joint-head'); _nk, _ = joint('joint-neck')
bm = bmesh.new(); bm.from_mesh(hair.data); bm.faces.ensure_lookup_table()
def _keep(p):
    if p.z < _nk.z + 0.02: return False
    front = p.y < _hc.y - 0.02            # face side (-Y)
    if front: return p.z > _ec.z + _er * 2.75 - abs(p.x - _hc.x) * 0.2 + 0.25 * (p.x - _hc.x)
    return p.z > _ec.z - _er * 1.2 - (p.y - _hc.y) * 0.4
bmesh.ops.delete(bm, geom=[f for f in bm.faces if not _keep(hair.matrix_world @ f.calc_center_median())], context='FACES'); bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS')
bm.to_mesh(hair.data); bm.free()
bm = bmesh.new(); bm.from_mesh(hair.data); bm.normal_update()
for v in bm.verts: v.co += v.normal * 0.008
bm.to_mesh(hair.data); bm.free()
sol = hair.modifiers.new('sol', 'SOLIDIFY'); sol.thickness = 0.03; sol.offset = 1
dsp_tex = bpy.data.textures.new('clump', 'CLOUDS'); dsp_tex.noise_scale = 0.06
dsp = hair.modifiers.new('clump', 'DISPLACE'); dsp.texture = dsp_tex; dsp.strength = 0.014
hs = hair.modifiers.new('sub', 'SUBSURF'); hs.levels = 2; hs.render_levels = 2
for p in hair.data.polygons: p.use_smooth = True
dhoti = extract('helper-tights', 'dhoti', dhotiM)
ds = dhoti.modifiers.new('puff', 'DISPLACE'); ds.strength = 0.018; ds.mid_level = 0
dhs = dhoti.modifiers.new('sub', 'SUBSURF'); dhs.levels = 2; dhs.render_levels = 2
for p in dhoti.data.polygons: p.use_smooth = True
# trim the tights to a dhoti: cut above the ankle
bm = bmesh.new(); bm.from_mesh(dhoti.data); ank = joint('joint-l-ankle')[0].z
wz = joint('joint-spine-4')[0].z + 0.01
bmesh.ops.delete(bm, geom=[v for v in bm.verts if (dhoti.matrix_world @ v.co).z < ank + 0.05 or (dhoti.matrix_world @ v.co).z > wz], context='VERTS'); bm.to_mesh(dhoti.data); bm.free()

# eyes: glossy eyeballs with painted irises + clear corneas, parented to the eye bones
import numpy as np
def iris_img():
    W, Hh = 512, 256; img = np.zeros((Hh, W, 4), np.float32); img[..., 3] = 1
    for y in range(Hh):
        v = y / (Hh - 1)                               # 0 bottom .. 1 top (= front pole)
        r = (1 - v)                                    # radius from the front pole
        if r < 0.055: c = (0.01, 0.008, 0.006)
        elif r < 0.145: c = (0.36, 0.18, 0.07) if r > 0.1 else (0.22, 0.11, 0.045)
        elif r < 0.16: c = (0.05, 0.03, 0.02)
        else: c = (0.93, 0.9, 0.86)
        img[y, :, :3] = c
    rng = np.random.default_rng(3)
    for x in rng.integers(0, W, 400):
        ys = slice(int(Hh * (1 - 0.145)), int(Hh * (1 - 0.055))); img[ys, x, :3] *= rng.uniform(0.6, 1.5)
    im = bpy.data.images.new('iris', W, Hh, float_buffer=False); im.pixels = img.ravel(); im.pack(); return im
IR = iris_img()
eyeM, eb = P('eye', **{'Roughness': 0.3})
tx = eyeM.node_tree.nodes.new('ShaderNodeTexImage'); tx.image = IR; eyeM.node_tree.links.new(tx.outputs['Color'], eb.inputs['Base Color'])
corM, cb = P('cornea', **{'Base Color': (1, 1, 1, 1), 'Roughness': 0.0, 'Transmission Weight': 1.0, 'IOR': 1.376})
for s in ('l', 'r'):
    c, r = joint('helper-%s-eye' % s)
    print('EYE', s, c, r)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=32, radius=r * 1.42, location=c + Vector((0, r * 0.45, r * 0.08))); e = bpy.context.object; e.name = 'eye_' + s; e.rotation_euler.x = math.radians(90)
    e.data.materials.append(eyeM); bpy.ops.object.shade_smooth()
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=32, radius=r * 1.46, location=c + Vector((0, r * 0.45, r * 0.08))); co = bpy.context.object; co.data.materials.append(corM); bpy.ops.object.shade_smooth()
    for ob in (e, co): ob.parent = rig; ob.parent_type = 'BONE'; ob.parent_bone = 'eye.' + s.upper(); ob.matrix_parent_inverse = (rig.matrix_world @ Matrix.Translation(rig.pose.bones['eye.' + s.upper()].tail)).inverted() if False else ob.matrix_parent_inverse
    for ob in (e, co):
        mw = ob.matrix_world.copy(); ob.parent = rig; ob.parent_type = 'BONE'; ob.parent_bone = 'eye.' + s.upper(); bpy.context.view_layer.update(); ob.matrix_world = mw

# eyebrows: a strip of brow skin lifted off the face, dark
def brows():
    st = [(m, m.show_viewport) for m in h.modifiers]
    for m, _ in st: m.show_viewport = (m.type == 'MASK')
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get()
    for s_ in ('l', 'r'):
        c, r = joint('helper-%s-eye' % s_); sgn = 1 if c.x > 0 else -1; pts = []
        for k in range(7):
            t = k / 6; x = c.x + sgn * (-r * 0.9 + t * r * 2.4); z = c.z + r * (1.55 + 0.35 * math.sin(t * math.pi) - 0.25 * t)
            hit, loc, nrm, idx, ob_, mx = sc.ray_cast(dg, Vector((x, c.y - 0.3, z)), Vector((0, 1, 0)))
            pts.append((loc + nrm * 0.0015) if hit else Vector((x, c.y - r, z)))
        cu = bpy.data.curves.new('brow' + s_, 'CURVE'); cu.dimensions = '3D'; sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1)
        for i, p in enumerate(pts): sp.points[i].co = (*p, 1); sp.points[i].radius = 1.3 - 0.9 * (i / 6) if sgn > 0 else 1.3 - 0.9 * (i / 6)
        cu.bevel_depth = r * 0.16; cu.bevel_resolution = 3; ob = bpy.data.objects.new('brow' + s_, cu); sc.collection.objects.link(ob); ob.data.materials.append(hairM); ob.scale = (1, 1, 1)
        mw = ob.matrix_world.copy(); ob.parent = rig; ob.parent_type = 'BONE'; ob.parent_bone = 'head'; bpy.context.view_layer.update(); ob.matrix_world = mw
    for m, v in st: m.show_viewport = v
brows()
# chunky cartoon fringe: tapered locks falling over the forehead and around the ears
def fringe():
    st = [(m, m.show_viewport) for m in h.modifiers]
    for m, _ in st: m.show_viewport = (m.type == 'MASK')
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); c, er = joint('helper-l-eye'); c2, _ = joint('helper-r-eye'); mid = (c + c2) / 2
    cu = bpy.data.curves.new('fringe', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = er * 0.75; cu.bevel_resolution = 6
    import random; rnd = random.Random(7)
    for k in range(-4, 5):
        a = k / 4 * 1.2; o = Vector((mid.x + math.sin(a) * 0.3, mid.y - math.cos(a) * 0.3, mid.z + er * 3.3)); d = (Vector((mid.x, mid.y + er * 4, o.z)) - o).normalized()
        hit, loc, nrm, *_ = sc.ray_cast(dg, o, d)
        if not hit: continue
        down = er * (1.1 + 0.4 * rnd.random()) * (1.0 - 0.3 * abs(k) / 4); side = Vector((math.cos(a), math.sin(a), 0)) * er * 0.25 * (1 if k >= 0 else -1)
        p0 = loc - nrm * 0.004 + Vector((0, 0, er * 1.1)); p1 = loc + nrm * er * 0.15 + Vector((0, 0, er * 0.4)); p2 = loc + nrm * er * 0.2 - Vector((0, 0, down * 0.6)) + side; p3 = loc + nrm * er * 0.2 - Vector((0, 0, down)) + side * 1.6
        sp = cu.splines.new('NURBS'); sp.points.add(3)
        for i, (p, rr) in enumerate([(p0, 1.2), (p1, 1.1), (p2, 0.7), (p3, 0.05)]): sp.points[i].co = (*p, 1); sp.points[i].radius = rr
        sp.use_endpoint_u = True; sp.order_u = 3
    ob = bpy.data.objects.new('fringe', cu); sc.collection.objects.link(ob); ob.data.materials.append(hairM)
    mw = ob.matrix_world.copy(); ob.parent = rig; ob.parent_type = 'BONE'; ob.parent_bone = 'head'; bpy.context.view_layer.update(); ob.matrix_world = mw
    for m, v in st: m.show_viewport = v

# shikha (top knot) with jasmine ring
topz = max((h.matrix_world @ v.co).z for v in h.data.vertices if any(g.group == h.vertex_groups['body'].index for g in v.groups)); hc, hr = joint('joint-head'); top = Vector((hc.x, hc.y + 0.035, topz - 0.004))
bpy.ops.mesh.primitive_uv_sphere_add(radius=0.045, location=top + Vector((0, 0.01, 0.01))); kn = bpy.context.object; kn.scale = (1, 1, 0.8); kn.data.materials.append(hairM); bpy.ops.object.shade_smooth()
mw = kn.matrix_world.copy(); kn.parent = rig; kn.parent_type = 'BONE'; kn.parent_bone = 'head'; bpy.context.view_layer.update(); kn.matrix_world = mw

def curve_obj(name, pts, depth, mat, bone, closed=False, flat=None):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; sp = cu.splines.new('NURBS'); sp.points.add(len(pts) - 1)
    for i, p in enumerate(pts): sp.points[i].co = (*p, 1)
    sp.use_cyclic_u = closed; sp.use_endpoint_u = not closed; sp.order_u = 3; cu.bevel_depth = depth; cu.bevel_resolution = 4
    ob = bpy.data.objects.new(name, cu); sc.collection.objects.link(ob); ob.data.materials.append(mat)
    if flat: ob.data.extrude = 0; cu.bevel_mode = 'ROUND'
    mw = ob.matrix_world.copy(); ob.parent = rig; ob.parent_type = 'BONE'; ob.parent_bone = bone; bpy.context.view_layer.update(); ob.matrix_world = mw; return ob
nk, _ = joint('joint-neck'); s3, _ = joint('joint-spine-3'); s4, _ = joint('joint-spine-4'); lsh, _ = joint('joint-l-shoulder'); rsh, _ = joint('joint-r-shoulder')
st_ = [(m, m.show_viewport) for m in h.modifiers]
for m, _ in st_: m.show_viewport = (m.type == 'MASK')
bpy.context.view_layer.update(); DG = bpy.context.evaluated_depsgraph_get()
def onbody(x, z, off, front=True, cy=None):
    cy = nk.y if cy is None else cy; o = Vector((x, cy + (-0.6 if front else 0.6), z)); d = Vector((0, 1 if front else -1, 0))
    hit, loc, nrm, *_ = sc.ray_cast(DG, o, d); return (loc + nrm * off) if hit else None
def wrap(z, off, drop=0.0, n=28):
    out = []
    for i in range(n):
        a = i / n * 2 * math.pi; dirv = Vector((math.sin(a), -math.cos(a), 0)); zz = z - drop * max(0, math.cos(a)) ** 2
        c = Vector((0, nk.y + 0.01, zz)); hit, loc, nrm, *_ = sc.ray_cast(DG, c, dirv)
        if hit: out.append(loc + dirv * off)
    return out
curve_obj('necklace', wrap(nk.z - 0.03, 0.004, 0.05), 0.0026, gold, 'spine01', closed=True)
curve_obj('necklace2', wrap(nk.z - 0.035, 0.005, 0.08), 0.002, gold, 'spine01', closed=True)
wz2 = joint('joint-spine-4')[0].z
curve_obj('sash', wrap(wz2 + 0.005, 0.006), 0.012, sashM, 'spine05', closed=True)
sh = []
for k in range(9):
    t = k / 8; x = lsh.x * 0.75 + (rsh.x * 0.95 - lsh.x * 0.75) * t; z = (lsh.z + 0.0) + (wz2 + 0.03 - lsh.z) * t
    p = onbody(x, z, 0.008)
    if p: sh.append(p)
back = [onbody(lsh.x * 0.6, lsh.z - 0.02, 0.008, front=False), onbody(lsh.x * 0.2, lsh.z - 0.06, 0.008, front=False)]
pts = [p for p in back[::-1] if p] + [Vector((lsh.x * 0.95, nk.y, lsh.z + 0.025))] + sh
threadM, _ = P('thread', **{'Base Color': (0.9, 0.86, 0.75, 1), 'Roughness': 0.6})
shawl = curve_obj('thread', pts, 0.0022, threadM, 'spine02'); shawl.data.bevel_resolution = 3
for m, v in st_: m.show_viewport = v
# ---------------------------------------------------------------- scene: warm sunset, soft purple sky (like Maddy's reference)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; nt = w.node_tree; bg = nt.nodes['Background']
tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ'); ramp = nt.nodes.new('ShaderNodeValToRGB')
nt.links.new(tc.outputs['Generated'], sep.inputs[0]); nt.links.new(sep.outputs['Z'], ramp.inputs['Fac'])
el = ramp.color_ramp.elements; el[0].position = 0.5; el[0].color = (1.0, 0.55, 0.38, 1); el[1].position = 0.75; el[1].color = (0.22, 0.24, 0.6, 1); e2 = el.new(0.58); e2.color = (0.62, 0.42, 0.68, 1)
nt.links.new(ramp.outputs['Color'], bg.inputs['Color']); bg.inputs['Strength'].default_value = 0.45
bpy.ops.object.light_add(type='SUN', rotation=(math.radians(72), 0, math.radians(-55))); sun = bpy.context.object; sun.data.energy = 4.0; sun.data.color = (1.0, 0.72, 0.48); sun.data.angle = math.radians(4)
bpy.ops.object.light_add(type='AREA', location=(1.6, -2.2, 1.6)); fill = bpy.context.object; fill.data.energy = 120; fill.data.size = 2.5; fill.data.color = (0.7, 0.72, 1.0)
fill.rotation_euler = (Vector((0, 0, 0.9)) - fill.location).to_track_quat('-Z', 'Y').to_euler()
bpy.ops.object.light_add(type='AREA', location=(-1.2, 1.6, 1.8)); rim = bpy.context.object; rim.data.energy = 220; rim.data.size = 1.0; rim.data.color = (1.0, 0.6, 0.4)
rim.rotation_euler = (Vector((0, 0, 1.0)) - rim.location).to_track_quat('-Z', 'Y').to_euler()
bpy.ops.mesh.primitive_plane_add(size=60); gnd = bpy.context.object; gm, gb = P('ground', **{'Base Color': (0.42, 0.28, 0.16, 1), 'Roughness': 0.95}); gnd.data.materials.append(gm)
# grass field
ps = gnd.modifiers.new('grass', 'PARTICLE_SYSTEM').particle_system; st = ps.settings; st.type = 'HAIR'; st.count = 60000; st.hair_length = 0.32; st.use_advanced_hair = True
st.root_radius = 0.6; st.tip_radius = 0.0; st.radius_scale = 0.006; st.length_random = 0.6; st.brownian_factor = 0.03; st.rotation_mode = 'NOR'
grassM, grb = P('grass', **{'Base Color': (0.55, 0.42, 0.2, 1), 'Roughness': 0.7}); gnd.data.materials.append(grassM); st.material = 2
gnd.scale = (1, 1, 1)
# distant hills
for i, (d, hgt, col) in enumerate([(18, 1.6, (0.38, 0.36, 0.55)), (30, 3.0, (0.5, 0.46, 0.66))]):
    for k in range(-3, 4):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=1, location=(k * d * 0.45, d, -0.2)); hl = bpy.context.object; hl.scale = (d * 0.3, 2, hgt * (0.7 + 0.3 * math.sin(k * 1.7 + i)))
        hm, _ = P('hill%d%d' % (i, k), **{'Base Color': (*col, 1), 'Roughness': 1.0, 'Emission Color': (*col, 1), 'Emission Strength': 0.35}); hl.data.materials.append(hm)

# ---------------------------------------------------------------- pose: relaxed arms, slight head tilt
bpy.context.view_layer.objects.active = rig; bpy.ops.object.mode_set(mode='POSE')
pb = rig.pose.bones
def rot(b, x=0, y=0, z=0): p = pb[b]; p.rotation_mode = 'XYZ'; p.rotation_euler = (math.radians(x), math.radians(y), math.radians(z))
for s, sg in (('L', 1), ('R', -1)):
    rot('upperarm01.' + s, 0, 0, -sg * 38); rot('lowerarm01.' + s, 0, 0, -sg * 10)
rot('head', -6, 0, 6); rot('neck01', 0, 0, 3); pb['head'].scale = (1.22, 1.22, 1.22)
bpy.ops.object.mode_set(mode='OBJECT')

# ---------------------------------------------------------------- camera + render
hc, hr = joint('joint-head'); bpy.context.view_layer.update()
headw = (rig.matrix_world @ pb['head'].matrix).translation + Vector((0, 0, 0.06))
bpy.ops.object.camera_add(location=headw + Vector((0.3, -1.35, -0.05))); cam = bpy.context.object; sc.camera = cam
cam.rotation_euler = (headw + Vector((0, 0, -0.08)) - cam.location).to_track_quat('-Z', 'Y').to_euler(); cam.data.lens = 50
cam.data.dof.use_dof = True; cam.data.dof.focus_distance = (headw - cam.location).length; cam.data.dof.aperture_fstop = 2.2
# ---------------------------------------------------------------- animation: "Unnaadu naannaa!" (voice line 05 of Narasimha 3/3)
ANIM = os.environ.get('ANIM') == '1'
if ANIM:
    import wave
    FPS = 24; sc.render.fps = FPS; T0 = 1.0; WAV = os.environ.get('WAV', 'studio/voices/out/stb_narasimha3_te/05.wav')
    wf = wave.open(WAV); sr = wf.getframerate(); raw = np.frombuffer(wf.readframes(wf.getnframes()), dtype=np.int16).astype(np.float32); wf.close()
    vdur = len(raw) / sr; NF = int((T0 + vdur + 1.6) * FPS); sc.frame_start = 1; sc.frame_end = NF
    env = []
    for f in range(NF):
        t = f / FPS - T0; i0, i1 = int(t * sr), int((t + 1 / FPS) * sr)
        env.append(float(np.sqrt(np.mean(raw[max(0, i0):max(0, i1)] ** 2))) if 0 <= t < vdur else 0.0)
    mx = max(env) or 1; env = [min(1, e / (mx * 0.7)) for e in env]
    def key(sk, f, v): sk.value = v; sk.keyframe_insert('value', frame=f)
    for f in range(1, NF + 1):
        t = (f - 1) / FPS; e = env[f - 1]; e2 = (env[f - 2] if f > 1 else 0) * 0.4 + e * 0.6
        key(SK['mouth-open'], f, e2 * 0.75)
        sp = 1 if T0 <= t < T0 + vdur else 0; after = min(1, max(0, (t - T0 - vdur) / 0.5))
        key(SK['mouth-corner-puller'], f, 0.45 + 0.1 * sp + 0.35 * after)
        b = 1.0 if (abs(t - 0.55) < 0.06 or abs(t - (T0 + vdur + 0.5)) < 0.06) else 0.0
        key(SK['eye-left-closure'], f, b); key(SK['eye-right-closure'], f, b)
        key(SK['eyebrows-left-up'], f, 0.5 * sp); key(SK['eyebrows-right-up'], f, 0.5 * sp)
    bpy.context.view_layer.objects.active = rig; bpy.ops.object.mode_set(mode='POSE')
    for f in range(1, NF + 1, 2):
        t = (f - 1) / FPS; sp = 1 if T0 <= t < T0 + 1.6 else 0
        nod = math.sin(min(1, max(0, (t - T0) / 0.5)) * math.pi) * 8
        rot('head', -6 + nod, 0, 6 - 4 * min(1, t / 3)); pb['head'].keyframe_insert('rotation_euler', frame=f)
        rot('spine03', 1.2 * math.sin(t * 2.2), 0, 0); pb['spine03'].keyframe_insert('rotation_euler', frame=f)
    bpy.ops.object.mode_set(mode='OBJECT')
    # camera: slow push-in from mid shot to a close-up
    c0 = cam.location.copy(); tgt0 = headw + Vector((0, 0, -0.08))
    for f in (1, NF):
        k = (f - 1) / max(1, NF - 1); cam.location = c0.lerp(headw + Vector((0.18, -0.62, -0.02)), k * 0.85)
        cam.rotation_euler = (tgt0.lerp(headw + Vector((0, 0, -0.02)), k) - cam.location).to_track_quat('-Z', 'Y').to_euler(); cam.data.dof.focus_distance = (headw - cam.location).length
        cam.keyframe_insert('location', frame=f); cam.keyframe_insert('rotation_euler', frame=f); cam.data.dof.keyframe_insert('focus_distance', frame=f)
    print('FRAMES', NF)
r = sc.render; r.engine = 'CYCLES'; sc.cycles.samples = SPP; sc.cycles.use_denoising = True; sc.cycles.device = 'CPU'
r.resolution_x, r.resolution_y = RW, RH; r.filepath = OUT; sc.view_settings.view_transform = 'Khronos PBR Neutral'
sc.cycles.max_bounces = 6; sc.cycles.transparent_max_bounces = 8
bpy.ops.wm.save_as_mainfile(filepath=OUT.replace('.png', '.blend'))
if ANIM:
    sc.frame_start = int(os.environ.get('FSTART', sc.frame_start)); sc.frame_end = min(sc.frame_end, int(os.environ.get('FEND', sc.frame_end)))
    r.filepath = os.environ.get('FRAMES_DIR', '/tmp/frames') + '/f_'; r.image_settings.file_format = 'PNG'
    bpy.ops.render.render(animation=True); print('ANIM DONE', sc.frame_start, sc.frame_end)
else:
    bpy.ops.render.render(write_still=True)
    print('RENDERED', OUT)
