"""HY-Motion 1.0 (Tencent, text -> 3D human motion) -> window.MOCAP clips for our reels (7 Dec 2026).

Runs inside a checkout of github.com/Tencent-Hunyuan/HY-Motion-1.0 (see .github/workflows/hymotion.yml):

    HY_MOTION_DEVICE=cpu python3 hy_gen.py <model dir> <prompts.txt> <out dir> [steps]

prompts.txt: one clip per line   name | English prompt | seconds
For each clip it writes <out>/<name>.js  (window.MOCAP[name] = {fps, n, joints, data}, same format as bvh_to_json.py: CMU joint
names, performer facing +Z, start at the origin, leg length 1) and <out>/<name>.npz (raw keypoints). C.mocap() in cine_kit.js then
turns our MakeHuman bones to follow these joint directions.

Licence: Tencent HY-Motion 1.0 Community License (territory excludes EU/UK/South Korea; India is inside). Its Acceptable Use Policy
asks that machine-generated content posted publicly is identified as machine generated.
"""
import os, sys, json, time
import numpy as np

model_dir, prompts, out = sys.argv[1], sys.argv[2], sys.argv[3]
steps = int(sys.argv[4]) if len(sys.argv) > 4 else None
os.makedirs(out, exist_ok=True)
sys.path.insert(0, os.getcwd())
from hymotion.utils.t2m_runtime import T2MRuntime
from hymotion.pipeline.body_model import load_model_data

names = load_model_data('scripts/gradio/static/assets/dump_wooden')['joint_names']
print('joints:', len(names), names[:30], flush=True)
def find(*cands, fallback=None):
    low = [n.lower().replace('_', '').replace('.', '') for n in names]
    for c in cands:
        c = c.lower().replace('_', '')
        for i, n in enumerate(low):
            if n == c or n.endswith(c): return i
    return fallback
# SMPL-H body order (first 22) with name lookup when the template names them
J = dict(Hips=find('pelvis', 'hips', fallback=0), LowerBack=find('spine1', fallback=3), Spine1=find('spine3', fallback=9),
         Neck=find('neck', fallback=12), Head=find('head', fallback=15))
for S, s, base in (('Left', 'l', 0), ('Right', 'r', 1)):
    J[S + 'UpLeg'] = find(f'{s}hip', f'{S}hip', f'{S}upleg', fallback=1 + base)
    J[S + 'Leg'] = find(f'{s}knee', f'{S}knee', f'{S}leg', fallback=4 + base)
    J[S + 'Foot'] = find(f'{s}ankle', f'{S}ankle', f'{S}foot', fallback=7 + base)
    J[S + 'ToeBase'] = find(f'{s}foot', f'{S}foot', f'{S}toebase', fallback=10 + base)
    J[S + 'Shoulder'] = find(f'{s}collar', f'{S}collar', f'{S}shoulder', fallback=13 + base)
    J[S + 'Arm'] = find(f'{s}shoulder', f'{S}shoulder', f'{S}arm', fallback=16 + base)
    J[S + 'ForeArm'] = find(f'{s}elbow', f'{S}elbow', f'{S}forearm', fallback=18 + base)
    J[S + 'Hand'] = find(f'{s}wrist', f'{S}wrist', f'{S}hand', fallback=20 + base)
    J[S + 'HandIndex1'] = find(f'{s}index1', f'{S}index1', f'{S}handindex1', fallback=(22 if base == 0 else 37) if len(names) >= 52 else None)
print('mapping:', J, flush=True)

def to_mocap(k3d, fps=30):
    """k3d (L, J, 3), Y up -> CMU-named joints, facing +Z, origin start, leg length 1."""
    k = np.asarray(k3d, dtype=np.float64)
    P = {}
    for n, i in J.items():
        if i is None:   # no finger joint: extend the forearm a little past the wrist
            S = 'Left' if n.startswith('Left') else 'Right'; w, e = k[:, J[S + 'Hand']], k[:, J[S + 'ForeArm']]
            P[n] = w + (w - e) * 0.35
        else: P[n] = k[:, i]
    r = P['RightUpLeg'][0] - P['LeftUpLeg'][0]                     # performer's right
    yaw = np.arctan2(r[2], r[0]) - np.arctan2(0, -1)               # rotate so right -> -X (facing +Z)
    c, s = np.cos(yaw), np.sin(yaw); R = np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])
    o = P['Hips'][0].copy(); o[1] = 0
    leg = (np.linalg.norm(P['LeftUpLeg'][0] - P['LeftLeg'][0]) + np.linalg.norm(P['LeftLeg'][0] - P['LeftFoot'][0]))
    joints = list(J.keys()); L = k.shape[0]
    data = np.zeros((L, len(joints), 3))
    for ji, n in enumerate(joints): data[:, ji] = ((P[n] - o) @ R.T) / leg
    return {'fps': fps, 'n': L, 'joints': joints, 'data': [round(float(v), 4) for v in data.reshape(-1)]}

rt = T2MRuntime(config_path=os.path.join(model_dir, 'config.yml'), ckpt_name=os.path.join(model_dir, 'latest.ckpt'),
                device_ids=None, disable_prompt_engineering=True, force_cpu=True)
rt.load()
if steps:
    for p in rt.pipelines: p.validation_steps = steps
for line in open(prompts):
    if not line.strip() or line.startswith('#'): continue
    name, text, sec = [x.strip() for x in line.split('|')]
    t0 = time.time()
    _, _, mo = rt.generate_motion(text=text, seeds_csv='42', duration=float(sec), cfg_scale=5.0, output_format='dict', output_dir=os.path.join(out, 'raw'), output_filename=name)
    k3d = mo['keypoints3d'][0].numpy()
    np.savez_compressed(os.path.join(out, name + '.npz'), keypoints3d=k3d, text=text)
    clip = to_mocap(k3d)
    with open(os.path.join(out, name + '.js'), 'w') as f:
        f.write(f'// HY-Motion 1.0 (Tencent HY Community License): "{text}" ({sec}s)\nwindow.MOCAP = window.MOCAP || {{}}; window.MOCAP[{json.dumps(name)}] = {json.dumps(clip, separators=(",", ":"))};\n')
    print(f'>>> {name}: {k3d.shape} in {time.time() - t0:.0f}s', flush=True)
