"""Apply Maddy's Reel Review edits (the review page's db) to the queue.

    python3 studio/review/apply_overrides.py overrides.json [--cine /path/to/cine-demo checkout]

overrides.json = a list of review docs, one per reel: {"slug": "gita635", "status": "approve|hold|", "at": "2026-12-10T19:30:00+05:30",
  "caption": "...", "hashtags": ["a", "b"], "first_comment": "...", "cover_t": 2.5, "music_gain": 0.8,
  "subs": {"<line id>": "new Tinglish subtitle"}, "note": "...", "applied": "<rev already applied>", "rev": "<page edit counter>"}
What it does, per reel (only fields that are present and changed):
  - caption / hashtags / first_comment / at  -> queue/<slug>_te.json
  - status "hold"   -> moves queue/<slug>_te.{json,mp4,jpg} into queue/held/ (the poster only reads queue/*.json); "approve" moves it back
  - cover_t         -> re-cuts queue/<slug>_te.jpg from the MP4 at that second
  - subs            -> patches the subtitle text of those lines in the scene's _lines.js on cine-demo (needs --cine)
  - subs or music_gain -> printed as REMUX <scene> <music_gain>: dispatch remux.yml for it (picture is kept, ~3 min)
  - note            -> printed as NOTE for Claude to act on
Prints a short report; the caller commits + pushes.
"""
import json, os, re, shutil, subprocess, sys

ov = json.load(open(sys.argv[1]))
cine = sys.argv[sys.argv.index('--cine') + 1] if '--cine' in sys.argv else None
Q = 'queue'; os.makedirs(f'{Q}/held', exist_ok=True)
LNRE = re.compile(r'''^(\s*LN\()(['"])(\w+)\2,\s*(['"])(.*?)\4,\s*(['"])(.*?)\6(.*)$''')

def where(slug):
    for d in (Q, f'{Q}/held'):
        if os.path.exists(f'{d}/{slug}_te.json'): return d
    return None

for o in ov:
    slug = o.get('slug'); d = where(slug)
    if not slug or not d: print('SKIP', slug, '(not in queue)'); continue
    if o.get('applied') and o.get('applied') == o.get('rev'): continue
    jp = f'{d}/{slug}_te.json'; m = json.load(open(jp)); changed = []
    for k in ('caption', 'first_comment', 'at'):
        if o.get(k) and o[k] != m.get(k): m[k] = o[k]; changed.append(k)
    if o.get('hashtags') and o['hashtags'] != m.get('hashtags'): m['hashtags'] = [h.strip().lstrip('#') for h in o['hashtags'] if h.strip()]; changed.append('hashtags')
    json.dump(m, open(jp, 'w'), ensure_ascii=False, indent=1)
    if o.get('cover_t') is not None and float(o['cover_t']) != float(m.get('cover_t', -1)):
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(float(o['cover_t'])), '-i', f'{d}/{slug}_te.mp4', '-frames:v', '1', '-q:v', '3', f'{d}/{slug}_te.jpg'], check=True)
        m['cover_t'] = float(o['cover_t']); json.dump(m, open(jp, 'w'), ensure_ascii=False, indent=1); changed.append('cover')
    st = o.get('status')
    if st == 'hold' and d == Q:
        for ext in ('json', 'mp4', 'jpg'):
            if os.path.exists(f'{Q}/{slug}_te.{ext}'): shutil.move(f'{Q}/{slug}_te.{ext}', f'{Q}/held/{slug}_te.{ext}')
        changed.append('HELD')
    if st == 'approve' and d == f'{Q}/held':
        for ext in ('json', 'mp4', 'jpg'):
            if os.path.exists(f'{Q}/held/{slug}_te.{ext}'): shutil.move(f'{Q}/held/{slug}_te.{ext}', f'{Q}/{slug}_te.{ext}')
        changed.append('back in queue')
    remux = False
    subs = o.get('subs') or {}
    if subs:
        scene = m.get('scene') or f'stb_{slug}_te'
        if not cine: print('NEED --cine for subtitle edits of', slug)
        else:
            cands = [f'{cine}/studio/scenes/{scene}_lines.js', f'{cine}/studio/scenes/stb_{slug}rh_te_lines.js', f'{cine}/studio/scenes/stb_{slug}_te_lines.js']
            lp = next((c for c in cands if os.path.exists(c)), None)
            if not lp: print('NO LINES FILE for', slug)
            else:
                src = open(lp).read().split('\n'); n = 0
                for i, line in enumerate(src):
                    mm = LNRE.match(line)
                    if mm and mm.group(3) in subs and subs[mm.group(3)].strip() and subs[mm.group(3)] != mm.group(7):
                        src[i] = f'{mm.group(1)}{json.dumps(mm.group(3))}, {json.dumps(mm.group(5), ensure_ascii=False)}, {json.dumps(subs[mm.group(3)], ensure_ascii=False)}{mm.group(8)}'; n += 1
                if n: open(lp, 'w').write('\n'.join(src)); changed.append(f'{n} subtitles'); remux = True
                scene = os.path.basename(lp)[:-len('_lines.js')]
    if o.get('music_gain') is not None and float(o['music_gain']) != float(m.get('music_gain', 1.0)):
        m['music_gain'] = float(o['music_gain']); json.dump(m, open(where(slug) + f'/{slug}_te.json', 'w'), ensure_ascii=False, indent=1); changed.append('music'); remux = True
    if remux: print('REMUX', m.get('scene') or f'stb_{slug}_te', m.get('music_gain', 1.0), slug)
    if o.get('note'): print('NOTE', slug, ':', o['note'])
    print('APPLIED', slug, ', '.join(changed) or 'nothing new', 'rev', o.get('rev'))
