"""Rhubarb Lip Sync -> window.LIPS for a scene (7 Dec 2026).    python3 studio/voices/lips.py <scene>      (e.g. stb_parashurama_te)

Runs Rhubarb Lip Sync 1.14 (MIT, github.com/DanielSWolf/rhubarb-lip-sync) with the language-independent PHONETIC recognizer on every
line wav in studio/voices/out/<scene>/NN.wav and writes studio/voices/out/<scene>/lips.js:
    window.LIPS = {<line id>: [[t, 'A'..'H'|'X'], ...]}     (t = seconds from the line start)
setup.sh adds lips.js to the scene; cine_kit's life() then shapes every talking mouth (talk > 0) with these visemes, opened with the
voice loudness. Only character lines get lip shapes unless ALL=1 (narrator is off-screen).
The Linux build lives on branch `fetch-rhubarb` (160 MB, kept out of main); this script unpacks it to ~/.cache/rhubarb on first use.
"""
import sys, os, json, subprocess, glob
scene = sys.argv[1]; repo = os.getcwd()
R = os.environ.get('RHUBARB') or os.path.expanduser('~/.cache/rhubarb/Rhubarb-Lip-Sync-1.14.0-Linux/Rhubarb-Lip-Sync-1.14.0-Linux/rhubarb')
if not os.path.exists(R):
    d = os.path.expanduser('~/.cache/rhubarb'); os.makedirs(d, exist_ok=True)
    subprocess.run(['git', 'fetch', '--depth', '1', 'origin', 'fetch-rhubarb'], check=True)
    subprocess.run(f'git archive origin/fetch-rhubarb | tar -x -C {d}', shell=True, check=True); os.chmod(R, 0o755)
lines = json.loads(subprocess.run(['node', '-e', f"global.window={{}};require('{repo}/studio/scenes/{scene}_lines.js');console.log(JSON.stringify(window.STB_LINES.map(l=>[l.id,l.who||'narrator'])))"], capture_output=True, text=True, check=True).stdout)
out = {}
for i, (lid, who) in enumerate(lines):
    if who == 'narrator' and not os.environ.get('ALL'): continue
    w = f'{repo}/studio/voices/out/{scene}/{i + 1:02d}.wav'
    if not os.path.exists(w): print('missing', w); continue
    r = subprocess.run([R, '-r', 'phonetic', '-f', 'json', '-q', w], capture_output=True, text=True, check=True)
    out[lid] = [[round(c['start'], 3), c['value']] for c in json.loads(r.stdout)['mouthCues']]
    print(lid, who, len(out[lid]), 'cues')
open(f'{repo}/studio/voices/out/{scene}/lips.js', 'w').write('window.LIPS = ' + json.dumps(out, separators=(',', ':')) + ';\n')
