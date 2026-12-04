"""Motion capture -> joint positions for the three.js reels (4 Dec 2026).

    python3 bvh_to_json.py <in.bvh> <out.js> <clip name> [start_s] [end_s]

Reads a BVH (CMU Graphics Lab Motion Capture Database, cgspeed BVH conversion — free to use in commercial work, the raw data may not be
resold), runs forward kinematics, resamples to 30 fps, scales so the leg (hip->knee->ankle) is 1.0, turns the performer to face +Z with
the start position at the origin, and writes `window.MOCAP = window.MOCAP || {}; window.MOCAP[name] = {fps, n, joints, data}` where
data is a flat array frames x joints x 3. The scenes then match our MakeHuman bones to these joint directions every frame (mocap_kit).
"""
import sys, math, json
import numpy as np

src, out, name = sys.argv[1], sys.argv[2], sys.argv[3]
t0 = float(sys.argv[4]) if len(sys.argv) > 4 else 0.0
t1 = float(sys.argv[5]) if len(sys.argv) > 5 else 1e9
tok = open(src).read().split()
def rot(axis, deg):
    a = math.radians(deg); c, s = math.cos(a), math.sin(a)
    if axis == 'X': return np.array([[1, 0, 0], [0, c, -s], [0, s, c]])
    if axis == 'Y': return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])
    return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])
joints = []
def parse(i, parent):
    # tok[i] is ROOT/JOINT, tok[i+1] name, tok[i+2] '{'
    j = {'name': tok[i + 1], 'parent': parent, 'chan': [], 'end': None, 'off': [0, 0, 0]}; k = len(joints); joints.append(j); i += 3
    while tok[i] != '}':
        if tok[i] == 'OFFSET': j['off'] = [float(x) for x in tok[i + 1:i + 4]]; i += 4
        elif tok[i] == 'CHANNELS': n = int(tok[i + 1]); j['chan'] = tok[i + 2:i + 2 + n]; i += 2 + n
        elif tok[i] == 'JOINT': i = parse(i, k)
        elif tok[i] == 'End':   # End Site { OFFSET x y z }
            j['end'] = [float(x) for x in tok[i + 4:i + 7]]; i += 8
        else: i += 1
    return i + 1
i = parse(tok.index('ROOT'), -1)
while tok[i] != 'MOTION': i += 1
i += 1; nf = int(tok[i + 1]); ft = float(tok[i + 4]); i += 5
nch = sum(len(j['chan']) for j in joints)
M = np.array(tok[i:i + nf * nch], dtype=float).reshape(nf, nch)
step = max(1, round((1 / 30) / ft)); f0 = int(t0 / ft); f1 = min(nf, int(t1 / ft))
frames = list(range(f0, f1, step))
names = [j['name'] for j in joints]
def fk(row):
    W, P = [None] * len(joints), [None] * len(joints); c = 0; ends = {}
    for k, j in enumerate(joints):
        R = np.eye(3); pos = np.array(j['off'])
        for ch in j['chan']:
            v = row[c]; c += 1
            if not ch.endswith('position'): R = R @ rot(ch[0], v)
        if 'Xposition' in j['chan']:
            ci = sum(len(jj['chan']) for jj in joints[:k]); pos = np.array([row[ci + j['chan'].index('Xposition')], row[ci + j['chan'].index('Yposition')], row[ci + j['chan'].index('Zposition')]])
        if j['parent'] < 0: W[k], P[k] = R, pos
        else: W[k] = W[j['parent']] @ R; P[k] = P[j['parent']] + W[j['parent']] @ pos
        if j['end']: ends[j['name'] + 'End'] = P[k] + W[k] @ np.array(j['end'])
    d = {names[k]: P[k] for k in range(len(joints))}; d.update(ends); return d
KEEP = ['Hips', 'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'LeftToeBase', 'RightUpLeg', 'RightLeg', 'RightFoot', 'RightToeBase', 'LowerBack', 'Spine', 'Spine1', 'Neck', 'Neck1', 'Head', 'HeadEnd',
        'LeftShoulder', 'LeftArm', 'LeftForeArm', 'LeftHand', 'LeftHandIndex1', 'RightShoulder', 'RightArm', 'RightForeArm', 'RightHand', 'RightHandIndex1']
seq = [fk(M[f]) for f in frames]
f0d = seq[0]
leg = np.linalg.norm(f0d['LeftUpLeg'] - f0d['LeftLeg']) + np.linalg.norm(f0d['LeftLeg'] - f0d['LeftFoot'])
right = f0d['RightUpLeg'] - f0d['LeftUpLeg']; right[1] = 0; right /= np.linalg.norm(right)
fwd = np.cross([0, 1, 0], right)   # performer's forward = up x right (Y-up, right-handed; a person facing +Z has their right at -X)
yaw = math.atan2(fwd[0], fwd[2]); c, s = math.cos(-yaw), math.sin(-yaw); Ry = np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])
origin = np.array([f0d['Hips'][0], 0, f0d['Hips'][2]])
floor = min(min(fr['LeftToeBase'][1], fr['RightToeBase'][1], fr['LeftFoot'][1], fr['RightFoot'][1]) for fr in seq)
data = []
for fr in seq:
    for k in KEEP:
        p = Ry @ (fr[k] - origin); p[1] = fr[k][1] - floor; p = p / leg
        data += [round(float(p[0]), 4), round(float(p[1]), 4), round(float(p[2]), 4)]
o = {'fps': 30, 'n': len(seq), 'joints': KEEP, 'data': data, 'src': src.split('/')[-1], 'range': [t0, min(t1, nf * ft)]}
open(out, 'w').write('window.MOCAP = window.MOCAP || {}; window.MOCAP[' + json.dumps(name) + '] = ' + json.dumps(o, separators=(',', ':')) + ';\n')
hy = [data[k * len(KEEP) * 3 + 1] for k in range(len(seq))]
lh = [data[k * len(KEEP) * 3 + KEEP.index('LeftHand') * 3 + 1] for k in range(len(seq))]; rh = [data[k * len(KEEP) * 3 + KEEP.index('RightHand') * 3 + 1] for k in range(len(seq))]
print(name, len(seq), 'frames', f'{len(seq)/30:.1f}s', 'hips y min/max %.2f/%.2f' % (min(hy), max(hy)), 'hands y range L %.2f-%.2f R %.2f-%.2f' % (min(lh), max(lh), min(rh), max(rh)))
