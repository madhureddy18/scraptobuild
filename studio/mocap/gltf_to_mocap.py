"""glTF/GLB animation library -> window.MOCAP clips for the reels (7 Dec 2026).

    python3 gltf_to_mocap.py <lib.glb> <out dir> [anim name ...]     (no names = list the animations)

Made for Quaternius Universal Animation Library 1 + 2 (CC0, quaternius.com / opengameart.org): real hand-keyed game animations
(sword combos, punches, blocks, hits, deaths, walks, talking idles) on a humanoid rig. Runs forward kinematics on the GLB's own
node tree, samples at 30 fps and writes the same format as bvh_to_json.py (CMU joint names, performer facing +Z, start at the
origin, leg length 1), so C.mocap(M, name, t, o) in cine_kit.js plays it on our MakeHuman characters unchanged.
Clip name = 'q_' + lower-case animation name (e.g. q_sword_regular_combo).
"""
import sys, os, json, struct, math
import numpy as np

lib, out = sys.argv[1], (sys.argv[2] if len(sys.argv) > 2 else None)
want = sys.argv[3:]
b = open(lib, 'rb').read()
jl = struct.unpack('<I', b[12:16])[0]; G = json.loads(b[20:20 + jl]); off = 20 + jl
bin_ = b[off + 8: off + 8 + struct.unpack('<I', b[off:off + 4])[0]]
CT = {5126: ('f', 4), 5123: ('H', 2), 5125: ('I', 4), 5121: ('B', 1)}
NC = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4}
def acc(i):
    a = G['accessors'][i]; v = G['bufferViews'][a['bufferView']]; t, sz = CT[a['componentType']]; n = NC[a['type']]
    o = v.get('byteOffset', 0) + a.get('byteOffset', 0); stride = v.get('byteStride', sz * n)
    if stride == sz * n: return np.frombuffer(bin_[o:o + a['count'] * sz * n], dtype='<' + t).reshape(a['count'], n).astype(float)
    return np.array([np.frombuffer(bin_[o + k * stride:o + k * stride + sz * n], dtype='<' + t) for k in range(a['count'])], dtype=float)

nodes = G['nodes']; names = [n.get('name', str(i)) for i, n in enumerate(nodes)]
parent = [-1] * len(nodes)
for i, n in enumerate(nodes):
    for c in n.get('children', []): parent[c] = i
anims = G.get('animations', [])
if not want:
    print('\n'.join(a['name'] for a in anims)); sys.exit()

def qmat(q):
    x, y, z, w = q; return np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
                                     [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
                                     [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])
def slerp(a, b, u):
    d = float(np.dot(a, b))
    if d < 0: b, d = -b, -d
    if d > 0.9995: r = a + (b - a) * u; return r / np.linalg.norm(r)
    th = math.acos(d); return (math.sin((1 - u) * th) * a + math.sin(u * th) * b) / math.sin(th)
def sample(times, vals, t, path):
    if t <= times[0]: return vals[0]
    if t >= times[-1]: return vals[-1]
    k = int(np.searchsorted(times, t)) - 1; u = (t - times[k]) / max(1e-9, times[k + 1] - times[k])
    return slerp(vals[k], vals[k + 1], u) if path == 'rotation' else vals[k] + (vals[k + 1] - vals[k]) * u

# joint map: CMU name -> candidates (UE-style names in UAL2, Rigify DEF- names in UAL1)
JM = {'Hips': ['pelvis', 'DEF-hips'], 'LowerBack': ['spine_01', 'DEF-spine.001'], 'Spine': ['spine_02', 'DEF-spine.002'], 'Spine1': ['spine_03', 'DEF-spine.003'],
      'Neck': ['neck_01', 'DEF-neck'], 'Neck1': ['neck_01', 'DEF-neck'], 'Head': ['Head', 'head', 'DEF-head']}
for S, s, R in (('Left', 'l', 'L'), ('Right', 'r', 'R')):
    JM.update({S + 'UpLeg': ['thigh_' + s, 'DEF-thigh.' + R], S + 'Leg': ['calf_' + s, 'DEF-shin.' + R], S + 'Foot': ['foot_' + s, 'DEF-foot.' + R],
               S + 'ToeBase': ['ball_' + s, 'DEF-toe.' + R], S + 'Shoulder': ['clavicle_' + s, 'DEF-shoulder.' + R], S + 'Arm': ['upperarm_' + s, 'DEF-upper_arm.' + R],
               S + 'ForeArm': ['lowerarm_' + s, 'DEF-forearm.' + R], S + 'Hand': ['hand_' + s, 'DEF-hand.' + R], S + 'HandIndex1': ['middle_01_' + s, 'DEF-f_middle.01.' + R]})
# Mixamo / CMU-style names (mixamorig:Hips ...): the CMU name itself, with or without the mixamorig prefix
MX = {'Hips': 'Hips', 'LowerBack': 'Spine', 'Spine': 'Spine1', 'Spine1': 'Spine2', 'Neck': 'Neck', 'Neck1': 'Neck', 'Head': 'Head'}
for S in ('Left', 'Right'): MX.update({S + k: S + v for k, v in (('UpLeg', 'UpLeg'), ('Leg', 'Leg'), ('Foot', 'Foot'), ('ToeBase', 'ToeBase'), ('Shoulder', 'Shoulder'), ('Arm', 'Arm'), ('ForeArm', 'ForeArm'), ('Hand', 'Hand'), ('HandIndex1', 'HandMiddle1'))})
for k, v in MX.items(): JM[k] = JM[k] + ['mixamorig:' + v, 'mixamorig_' + v, 'mixamorig' + v, v]
idx = {}
for k, c in JM.items():
    for nm in c:
        if nm in names: idx[k] = names.index(nm); break
    else: sys.exit('joint not found: ' + k)
KEEP = ['Hips', 'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'LeftToeBase', 'RightUpLeg', 'RightLeg', 'RightFoot', 'RightToeBase', 'LowerBack', 'Spine', 'Spine1', 'Neck', 'Neck1', 'Head', 'HeadEnd',
        'LeftShoulder', 'LeftArm', 'LeftForeArm', 'LeftHand', 'LeftHandIndex1', 'RightShoulder', 'RightArm', 'RightForeArm', 'RightHand', 'RightHandIndex1']
rest = [(np.array(n.get('translation', [0, 0, 0]), float), np.array(n.get('rotation', [0, 0, 0, 1]), float), np.array(n.get('scale', [1, 1, 1]), float)) for n in nodes]
order = []
def visit(i):
    order.append(i)
    for c in nodes[i].get('children', []): visit(c)
for i in range(len(nodes)):
    if parent[i] < 0: visit(i)

os.makedirs(out, exist_ok=True)
for a in anims:
    short = a['name'].split('|')[-1]   # FBX imports name actions 'Armature|Armature|Walk'
    if short.lower() not in [w.lower() for w in want] and a['name'].lower() not in [w.lower() for w in want]: continue
    ch = {}
    T1 = 0
    for c in a['channels']:
        s = a['samplers'][c['sampler']]; tt = acc(s['input'])[:, 0]; vv = acc(s['output']); T1 = max(T1, tt[-1])
        ch[(c['target']['node'], c['target']['path'])] = (tt, vv)
    nf = max(2, int(round(T1 * 30)) + 1); seq = []
    for f in range(nf):
        t = f / 30; Wm = [None] * len(nodes); Wp = [None] * len(nodes)
        for i in order:
            tr, rq, sc = rest[i]
            if (i, 'translation') in ch: tr = sample(*ch[(i, 'translation')], t, 'translation')
            if (i, 'rotation') in ch: rq = sample(*ch[(i, 'rotation')], t, 'rotation')
            if (i, 'scale') in ch: sc = sample(*ch[(i, 'scale')], t, 'scale')
            L = qmat(rq / np.linalg.norm(rq)) * sc
            if parent[i] < 0: Wm[i], Wp[i] = L, tr.copy()
            else: Wp[i] = Wp[parent[i]] + Wm[parent[i]] @ tr; Wm[i] = Wm[parent[i]] @ L
        d = {k: Wp[i] for k, i in idx.items()}
        hv = d['Head'] - d['Neck']; d['HeadEnd'] = d['Head'] + hv / (np.linalg.norm(hv) + 1e-9) * np.linalg.norm(hv) * 1.2
        seq.append(d)
    f0 = seq[0]
    leg = np.linalg.norm(f0['LeftUpLeg'] - f0['LeftLeg']) + np.linalg.norm(f0['LeftLeg'] - f0['LeftFoot'])
    right = f0['RightUpLeg'] - f0['LeftUpLeg']; right[1] = 0; right /= np.linalg.norm(right)
    fwd = np.cross([0, 1, 0], right)
    yaw = math.atan2(fwd[0], fwd[2]); c, s = math.cos(-yaw), math.sin(-yaw); Ry = np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])
    origin = np.array([f0['Hips'][0], 0, f0['Hips'][2]])
    floor = min(min(fr['LeftToeBase'][1], fr['RightToeBase'][1], fr['LeftFoot'][1], fr['RightFoot'][1]) for fr in seq)
    data = []
    for fr in seq:
        for k in KEEP:
            p = Ry @ (fr[k] - origin); p[1] = fr[k][1] - floor; p = p / leg
            data += [round(float(p[0]), 4), round(float(p[1]), 4), round(float(p[2]), 4)]
    name = 'q_' + short.lower()
    o = {'fps': 30, 'n': nf, 'joints': KEEP, 'data': data, 'src': os.path.basename(lib) + ':' + a['name'] + ' (Quaternius UAL, CC0)'}
    open(os.path.join(out, name + '.js'), 'w').write('window.MOCAP = window.MOCAP || {}; window.MOCAP[' + json.dumps(name) + '] = ' + json.dumps(o, separators=(',', ':')) + ';\n')
    hy = [data[k * len(KEEP) * 3 + 1] for k in range(nf)]; hz = [data[k * len(KEEP) * 3 + 2] for k in range(nf)]
    print(f'{name}: {nf} frames {nf / 30:.2f}s  hips y {min(hy):.2f}-{max(hy):.2f}  hips z {min(hz):.2f}-{max(hz):.2f}  fwd {fwd.round(2)}')
