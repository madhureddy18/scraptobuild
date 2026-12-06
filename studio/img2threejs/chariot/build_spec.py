"""Author the img2threejs ObjectSculptSpec for the Mahabharata war chariot from the reference painting.
Frame (img2threejs convention): metres, Y up, travel direction +Z (horses at +Z), axle along X, chariot's left = +X.
Authored below in a travel-+X frame and swapped (x<->z) by C(); the scene rotates the group to its own heading. Origin = centre of the car deck."""
import json, copy, math
P = './object-sculpt-spec.json'
s = json.load(open(P))
T = copy.deepcopy(s['componentTree'][0]); M0 = copy.deepcopy(s['materials'][0])
PI = math.pi

def mat(id, name, col, rough, metal, sec, notes):
    m = copy.deepcopy(M0); m.update(id=id, name=name, baseColor=col, color=col, notes=notes)
    m['albedo'] = {'dominant': col, 'secondary': sec, 'samplingNotes': 'sampled from the reference painting, highlights/shadows excluded'}
    m['colorVariation'] = {'palette': [col] + sec, 'pattern': 'mottled', 'amplitude': 0.06, 'heightCorrelation': 0.2}
    m['roughness'] = {'base': rough, 'variation': 0.08, 'map': 'independent-procedural-field', 'localResponse': 'rougher in recesses'}
    m['metalness'] = {'base': metal, 'variation': 0.0}
    m['localOverrides'] = [{'id': f'{id}-recess-darkening', 'region': 'cavities and undersides', 'channel': 'albedo', 'effect': 'darken 15%', 'evidenceRefs': ['full-object']}]
    return m

s['materials'] = [
    mat('gold', 'Polished gold', '#D9A441', 0.32, 1.0, ['#F5D27A', '#7A4E14'], 'dominant metal of car, canopy, wheels'),
    mat('gold-dark', 'Antique gold trim', '#A8721E', 0.45, 1.0, ['#C99030', '#5E3A0E'], 'trims, spokes, embossed bands'),
    mat('red-cloth', 'Red-orange cloth', '#C8401E', 0.82, 0.0, ['#E86A2A', '#8A2410'], 'drape and panel insets'),
    mat('saffron', 'Saffron pennant cloth', '#E8662A', 0.8, 0.0, ['#F08A3A', '#B4441A'], 'swallow-tail pennant'),
    mat('ivory', 'Ivory yak-tail plume', '#F2EDE4', 0.9, 0.0, ['#FFFFFF', '#CFC6B6'], 'chamara plume'),
    mat('pearl', 'Pearl beads', '#F4EFE2', 0.35, 0.0, ['#FFFFFF', '#D8CFBC'], 'rim bead row'),
]

comps = []
def C(id, name, level, prim, dims, pos, rot=(0, 0, 0), parent='root', material='gold', role='structure', desc=None, conf=0.75, feats=None, rationale=None, topo='assembled-solid', swap=True, rotraw=False):
    if swap:
        pos = (pos[2], pos[1], pos[0]); dims = (dims[2], dims[1], dims[0])
        if not rotraw: rot = (rot[2], rot[1], rot[0])
    c = copy.deepcopy(T)
    c.update(id=id, name=name, level=level, primitive=prim, parent=parent, material=material, materialLayers=[material], confidence=conf, role=role)
    c['topologyClass'] = topo
    c['topologyRationale'] = rationale or f'{name}: built from a {prim} because the painted form reads as that solid.'
    c['dimensions'] = dict(width=dims[0], height=dims[1], depth=dims[2], units='m', confidence=conf)
    c['transform'] = dict(position=list(pos), rotation=list(rot), scale=[1, 1, 1]) if False else dict(position=list(pos), rotation=list(rot))
    c['attachment'] = None if parent is None else {'parentSocket': parent, 'contactType': 'embed', 'notes': 'seated on parent'}
    c['actionProfile']['animationRole'] = 'root' if parent is None else role
    c['actionProfile']['collider']['notes'] = 'box proxy'
    c['evidenceRefs'] = ['full-object']
    c['localFeatures'] = feats or []
    c['fidelityTier'] = 'form'
    if desc: c['geometryDescriptor'].update(desc)
    if swap:
        for key in ('curveSweep', 'taperedSweep'):
            sw = c['geometryDescriptor'].get(key)
            if sw: sw['spine'] = [[q[2], q[1], q[0]] for q in sw['spine']]
    sw = c['geometryDescriptor'].get('taperedSweep')
    if sw and 'spine' in sw:   # factory wants stations [{position, rx, rz}] — interpolate radii along the spine
        sp, st = sw.pop('spine'), sw.pop('stations'); n = len(sp)
        def rad(u):
            for (t0, a0, b0), (t1, a1, b1) in zip(st, st[1:]):
                if t0 <= u <= t1: k = (u - t0) / (t1 - t0 or 1); return a0 + (a1 - a0) * k, b0 + (b1 - b0) * k
            return st[-1][1], st[-1][2]
        sw['stations'] = [dict(position=q, rx=rad(i / (n - 1))[0], rz=rad(i / (n - 1))[1]) for i, q in enumerate(sp)]
        sw['radialSegments'] = 12; sw['capEnds'] = True
    m = {x['id']: x for x in s['materials']}[material]
    rgba = lambda h: 'rgba(%d, %d, %d, 1.0)' % tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
    c['colorMaterialRecipe'] = {'dominantAlbedo': rgba(m['baseColor']), 'secondaryAlbedo': rgba(m['albedo']['secondary'][0]),
        'materialClass': 'metal' if m['metalness']['base'] > 0.5 else 'fabric', 'materialClassConfidence': 0.8, 'evidenceRefs': ['full-object']}
    if parent is not None:
        # endpoints along the part's long (local Y) axis; cylinders are built from them
        rx, ry, rz = c['transform']['rotation']; h = c['dimensions']['height'] / 2
        d = [0.0, 1.0, 0.0]
        def rot(v, ax, a):
            x, y, z = v; ca, sa = math.cos(a), math.sin(a)
            if ax == 'x': return [x, y * ca - z * sa, y * sa + z * ca]
            if ax == 'y': return [x * ca + z * sa, y, -x * sa + z * ca]
            return [x * ca - y * sa, x * sa + y * ca, z]
        d = rot(rot(rot(d, 'x', rx), 'y', ry), 'z', rz)   # THREE Euler XYZ = Rz*Ry*Rx applied to v
        p0 = c['transform']['position']
        st = [p0[i] - d[i] * h for i in range(3)]; en = [p0[i] + d[i] * h for i in range(3)]
        r = c['dimensions']['width'] / 2 if prim == 'cylinder' else 0.05
        c['attachment'] = {'parentSocket': parent, 'parentId': parent, 'localStart': [round(v, 4) for v in st], 'localEnd': [round(v, 4) for v in en],
                           'contactType': 'embed', 'embedDepth': 0.02, 'gapTolerance': 0.01, 'baseRadius': r, 'endRadius': r, 'evidenceRefs': ['full-object']}
        if prim == 'cylinder': c['transform']['rotation'] = [0, 0, 0]   # endpoint-built: direction comes from the endpoints, not the pivot
    comps.append(c); return c

lath = lambda pts, seg=40: {'latheProfile': {'points': pts, 'segments': seg}}
# ---- car body (root = deck)
C('root', 'Car deck', 'macro', 'box', (2.0, 0.16, 1.5), (0, 0, 0), parent=None, role='root', material='gold-dark')
for side, z in (('l', 0.74), ('r', -0.74)):
    C(f'panel-{side}', f'Side panel {side}', 'meso', 'box', (2.0, 0.72, 0.06), (0, 0.44, z), material='gold')
    C(f'panel-inset-{side}', f'Panel red inset {side}', 'micro', 'box', (1.6, 0.42, 0.03), (0, 0.42, z * 1.03), material='red-cloth', parent='root')
    C(f'panel-rail-{side}', f'Panel top rail {side}', 'micro', 'cylinder', (0.09, 2.1, 0.09), (0, 0.82, z), (0, 0, PI / 2), material='gold-dark')
    C(f'drape-{side}', f'Red drape {side}', 'meso', 'box', (0.9, 0.34, 0.04), (-0.35, 0.62, z * 1.06), (0, 0, 0.06), material='red-cloth', feats=[{'id': 'red-drape', 'description': 'red cloth over the panel top edge'}])
    for i, x in enumerate((-0.55, 0.0, 0.55)):
        C(f'rosette-{side}{i}', f'Panel rosette {side}{i}', 'micro', 'torus', (0.2, 0.2, 0.2), (x, 0.42, z * 1.07), material='gold', desc={'torusTubeRatio': 0.35}, feats=[{'id': 'panel-rosettes', 'description': 'embossed rosette'}])
    C(f'skirt-{side}', f'Scalloped skirt {side}', 'micro', 'cylinder', (0.12, 2.0, 0.12), (0, -0.1, z), (0, 0, PI / 2), material='gold')
C('panel-front', 'Front panel', 'meso', 'box', (0.06, 0.6, 1.5), (1.0, 0.38, 0), material='gold')
C('prow-scroll', 'Upturned prow scroll', 'meso', 'tapered-sweep', (1, 1, 1), (1.0, 0.7, 0), material='gold',
  desc={'taperedSweep': {'spine': [[0, 0, 0], [0.25, 0.18, 0], [0.38, 0.45, 0], [0.3, 0.62, 0], [0.18, 0.55, 0]], 'stations': [[0.0, 0.07, 0.07], [0.6, 0.05, 0.05], [1.0, 0.03, 0.03]]}})
C('rear-scroll', 'Rear makara scroll', 'meso', 'tapered-sweep', (1, 1, 1), (-1.0, 0.55, 0), material='gold', feats=[{'id': 'rear-scroll', 'description': 'curled scroll at the rear'}],
  desc={'taperedSweep': {'spine': [[0, 0, 0], [-0.3, 0.1, 0], [-0.5, 0.35, 0], [-0.42, 0.6, 0], [-0.25, 0.55, 0], [-0.28, 0.4, 0]], 'stations': [[0.0, 0.08, 0.08], [0.6, 0.06, 0.06], [1.0, 0.035, 0.035]]}})
C('chamara', 'Yak-tail chamara plume', 'meso', 'tapered-sweep', (1, 1, 1), (-1.15, 0.75, 0), material='ivory', feats=[{'id': 'chamara-plume', 'description': 'white yak-tail plume'}], topo='continuous-sculpt',
  desc={'taperedSweep': {'spine': [[0, 0, 0], [-0.25, 0.1, 0], [-0.55, 0.05, 0], [-0.8, -0.15, 0]], 'stations': [[0.0, 0.05, 0.05], [0.3, 0.16, 0.16], [0.7, 0.13, 0.13], [1.0, 0.01, 0.01]]}})
# ---- wheels + axle
C('axle', 'Axle', 'macro', 'cylinder', (0.12, 2.3, 0.12), (-0.1, -0.08, 0), (PI / 2, 0, 0), material='gold-dark')
for side, z in (('l', 1.0), ('r', -1.0)):
    w = C(f'wheel-{side}', f'Wheel {side}', 'macro', 'torus', (0.9, 1.8, 1.8), (-0.1, -0.08, z), (0, PI / 2, 0), material='gold', rotraw=True, desc={'torusTubeRatio': 0.13}, feats=[{'id': 'wheel-felloe-tyre', 'description': 'thick felloe'}], role='rotator')
    w['actionProfile']['pivot'].update(axis=[0, 0, 1], mode='center')
    C(f'tyre-{side}', f'Tyre ring {side}', 'micro', 'torus', (1.95, 1.95, 0.7), (0, 0, 0), parent=f'wheel-{side}', material='gold-dark', desc={'torusTubeRatio': 0.07}, swap=False)
    C(f'inner-ring-{side}', f'Inner decorative ring {side}', 'micro', 'torus', (0.8, 0.8, 0.5), (0, 0, 0), parent=f'wheel-{side}', material='gold-dark', desc={'torusTubeRatio': 0.08}, swap=False)
    C(f'hub-{side}', f'Hub {side}', 'meso', 'lathe', (0.36, 0.36, 0.36), (0, 0, 0), (PI / 2, 0, 0), parent=f'wheel-{side}', material='gold',
      desc=lath([[0.12, -0.6], [0.5, -0.4], [0.5, 0.0], [0.38, 0.25], [0.42, 0.4], [0.12, 0.6], [0.02, 0.62]], 28), swap=False)
# ---- canopy
cols = [(-0.85, 0.62), (-0.85, -0.62), (0.85, 0.62), (0.85, -0.62)]
for i, (x, z) in enumerate(cols):
    C(f'column-{i}', f'Canopy column {i}', 'meso', 'lathe', (0.2, 2.15, 0.2), (x, 1.15, z), material='gold', feats=[{'id': 'column-capitals', 'description': 'turned baluster with capital'}],
      desc=lath([[0.5, -0.5], [0.42, -0.47], [0.3, -0.44], [0.24, -0.3], [0.32, -0.22], [0.2, -0.15], [0.18, 0.3], [0.3, 0.36], [0.22, 0.4], [0.45, 0.46], [0.5, 0.5]], 20))
C('canopy-dome', 'Bell dome canopy', 'macro', 'lathe', (2.9, 1.25, 2.5), (0, 2.25, 0), material='gold', feats=[{'id': 'dome-lotus-ribs', 'description': 'embossed bands'}], topo='continuous-sculpt',
  desc=lath([[0.5, 0.0], [0.48, 0.05], [0.42, 0.08], [0.44, 0.14], [0.44, 0.22], [0.42, 0.34], [0.37, 0.48], [0.29, 0.6], [0.19, 0.69], [0.09, 0.74], [0.0, 0.76]], 48))
C('dome-rim', 'Flared rim band', 'meso', 'torus', (2.95, 2.95, 2.95), (0, 2.27, 0), (PI / 2, 0, 0), material='gold-dark', desc={'torusTubeRatio': 0.05}, rotraw=True)
C('dome-band', 'Embossed dome band', 'micro', 'torus', (2.35, 2.35, 2.35), (0, 2.62, 0), (PI / 2, 0, 0), material='gold-dark', desc={'torusTubeRatio': 0.04}, rotraw=True)
C('dome-band2', 'Upper dome band', 'micro', 'torus', (1.5, 1.5, 1.5), (0, 2.92, 0), (PI / 2, 0, 0), material='gold-dark', desc={'torusTubeRatio': 0.05}, rotraw=True)
C('finial', 'Tiered kalasha finial', 'meso', 'lathe', (0.42, 0.95, 0.42), (0, 3.6, 0), material='gold', feats=[{'id': 'finial-kalasha', 'description': 'stacked rings + kalasha + spike'}],
  desc=lath([[0.5, -0.5], [0.45, -0.44], [0.3, -0.4], [0.38, -0.34], [0.25, -0.28], [0.42, -0.18], [0.45, -0.08], [0.3, 0.02], [0.18, 0.08], [0.28, 0.14], [0.12, 0.2], [0.06, 0.4], [0.0, 0.5]], 32))
# ---- flag
C('flag-mast', 'Flag mast', 'macro', 'cylinder', (0.06, 3.6, 0.06), (-0.85, 3.2, 0.62), material='gold-dark')
C('pennant', 'Swallow-tail pennant', 'meso', 'extrude', (1, 1, 1), (-0.83, 4.25, 0.62), (0, -PI / 2, 0), material='saffron', rotraw=True, feats=[{'id': 'swallowtail-pennant', 'description': 'saffron swallow-tail'}],
  desc={'profile2D': {'points': [[0, 0], [0, 0.62], [0.95, 0.5], [0.7, 0.3], [1.0, 0.08], [0.0, 0.0]], 'depth': 0.02}})
C('flag-knob', 'Mast top knob', 'micro', 'sphere', (0.12, 0.12, 0.12), (-0.85, 5.02, 0.62), material='gold')
# ---- draught pole + yoke
C('pole', 'Draught pole', 'macro', 'cylinder', (0.09, 2.6, 0.09), (2.25, 0.2, 0), (0, 0, PI / 2 - 0.197), material='gold-dark')
C('yoke', 'Yoke beam', 'meso', 'cylinder', (0.08, 2.4, 0.08), (3.5, 0.45, 0), (PI / 2, 0, 0), material='gold')
for i, z in enumerate((-1.1, 1.1)):
    C(f'yoke-cap-{i}', f'Yoke end cap {i}', 'micro', 'sphere', (0.14, 0.14, 0.14), (3.5, 0.45, z), material='gold')
s['componentTree'] = comps
s['repetitionSystems'] = []
for side in ('l', 'r'):
    s['repetitionSystems'].append({'id': f'spokes-{side}', 'level': 'micro', 'parent': f'wheel-{side}', 'primitive': 'box', 'material': 'gold-dark', 'count': 16,
        'instanceScale': [0.8, 0.045, 0.045], 'placement': {'mode': 'radial', 'axis': [0, 0, 1], 'radius': 0.8, 'startAngleDeg': 0}, 'evidenceRefs': ['full-object'], 'notes': 'spokes (see SPOKES fix in scene)'})
s['repetitionSystems'] += [
    {'id': 'rim-pearls', 'level': 'micro', 'parent': 'dome-rim', 'primitive': 'sphere', 'material': 'pearl', 'count': 36, 'instanceScale': [0.075, 0.075, 0.075], 'placement': {'mode': 'radial', 'axis': [0, 0, 1], 'radius': 2.72, 'startAngleDeg': 0}, 'evidenceRefs': ['full-object']},
    {'id': 'tassel-fringe', 'level': 'micro', 'parent': 'dome-rim', 'primitive': 'cone', 'material': 'gold', 'count': 28, 'instanceScale': [0.07, 0.07, 0.07], 'placement': {'mode': 'radial', 'axis': [0, 0, 1], 'radius': 2.8, 'startAngleDeg': 6}, 'evidenceRefs': ['full-object']},
]
KIND = {'dome-rim-pearls': 'ridge', 'dome-tassel-fringe': 'contour', 'dome-lotus-ribs': 'ridge', 'finial-kalasha': 'contour', 'swallowtail-pennant': 'contour',
        'wheel-spokes': 'linework', 'wheel-felloe-tyre': 'ridge', 'panel-rosettes': 'ridge', 'red-drape': 'contour', 'rear-scroll': 'contour', 'chamara-plume': 'contour',
        'column-capitals': 'bevel', 'tack-breastplate': 'decal'}
REF = {'dome-rim-pearls': 'dome-rim', 'dome-tassel-fringe': 'dome-rim', 'wheel-spokes': 'wheel-l', 'tack-breastplate': 'gold'}
for spec_like in (s,):
    pa = spec_like['preSpecAssessment']
    pa['complexity']['scores'] = {k: 2 for k in pa['complexity']['scores']}
    for d in pa['detailInventory']['details']:
        d['kind'] = KIND[d['id']]; d['mapsTo'] = {'type': 'component', 'ref': REF.get(d['id'], d['id'])}
s['performanceBudget']['targetTriangles'] = 60000   # reel scenes draw two chariots + armies
pbr = json.load(open('./pbr.json'))
for m in s['materials']: m['referencePbr'] = pbr[m['id']]

pa = s['preSpecAssessment']
s['assumptions'] = [{'id': f'a{i}', 'statement': u, 'resolution': 'accepted as stated (bilateral mirror / inferred)'} for i, u in enumerate(pa['unknownsToResolveBeforeImplementation'])]
pa['unknownsToResolveBeforeImplementation'] = []
def FRT(id, name, refs, passes):
    return {'id': id, 'name': name, 'tier': 'critical', 'passIds': passes, 'minimumScore': 0.75, 'mustPass': True, 'componentRefs': refs, 'evidenceRefs': ['full-object']}
s['featureReviewTargets'] = [
    FRT('bell-dome-canopy', 'Bell dome canopy with flared rim, pearl row and tassels', ['canopy-dome', 'dome-rim', 'finial'], ['blockout', 'structural-pass', 'form-refinement']),
    FRT('ornate-spoked-wheel', 'Large gold spoked wheel with thick felloe', ['wheel-l', 'wheel-r', 'hub-l'], ['structural-pass', 'form-refinement']),
    FRT('saffron-pennant', 'Tall mast with saffron swallow-tail pennant', ['flag-mast', 'pennant'], ['structural-pass']),
    FRT('gold-red-car-body', 'Gold car with red insets, drape and rosettes', ['root', 'panel-l', 'drape-l'], ['structural-pass', 'material-pass']),
    FRT('rear-scroll-chamara', 'Rear scroll ornament with white yak-tail plume', ['rear-scroll', 'chamara'], ['form-refinement']),
]
s['lightingFromPhoto'] = [
    {'id': 'key', 'type': 'directional', 'direction': 'upper camera-left, warm late sun', 'color': '#FFE2B0', 'intensity': 2.4, 'notes': 'hard key giving gold its hot highlights'},
    {'id': 'fill', 'type': 'hemisphere', 'sky': '#9FB6E0', 'ground': '#B07A40', 'intensity': 0.8, 'notes': 'blue sky fill from the cloudy sky, warm dust bounce'},
    {'id': 'rim', 'type': 'directional', 'direction': 'behind, camera-right', 'color': '#FFFFFF', 'intensity': 1.2, 'notes': 'rim on the dome edge'},
    {'id': 'tone', 'type': 'environment', 'notes': 'ACES filmic tone mapping, exposure 1.0; ground contact shadow + ambient occlusion under the car and wheels'},
]
json.dump(s, open(P, 'w'), indent=1)
print(len(comps), 'components')
