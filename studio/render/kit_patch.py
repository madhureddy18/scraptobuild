"""Patch the read-only codevid kit's render.js for scraptobuild renders (run after keywords.patch).
- MUSIC_FILE=<audio>: use this music bed instead of the synth loop (keeps muteFrom/muteTo dips)
- lines that all have recordings in voice/<scene>/ skip TTS entirely
- NSH=<n> SH=<i>: render only this shard's frame range and encode it to out/seg_<i>.mp4
- VIDEO_IN=<mp4>: skip frame rendering and use this (concatenated) picture for the final mux
"""
import sys
p = sys.argv[1]; s = open(p).read()
def rep(a, b):
    global s
    assert a in s, 'patch anchor missing: ' + a[:70]
    s = s.replace(a, b, 1)
rep("function music(D, m) {",
    "function music(D, m) {\n  if (process.env.MUSIC_FILE) { const f = path.join(WORK, 'music.wav'); const mute = m && m.muteFrom != null ? `,volume='if(between(t,${m.muteFrom},${m.muteTo}),0.12,1)':eval=frame` : ''; ff(['-i', process.env.MUSIC_FILE, '-af', `apad,atrim=0:${D},afade=t=out:st=${Math.max(0, D - 1.8)}:d=1.8${mute}`, '-ac', '2', '-ar', '44100', f]); return f; }")
rep("  } else if (fs.existsSync(cache)",
    "  } else if (lines.every((_, i) => mine(i))) {\n    durs = lines.map(() => 1);\n  } else if (fs.existsSync(cache)")
rep("    for (let i = 0; i < N; i++) { if (reuse",
    "    const SHn = process.env.NSH ? +process.env.NSH : 0, SHi = +(process.env.SH || 0), FA = SHn ? Math.floor(N * SHi / SHn) : 0, FB = SHn ? Math.floor(N * (SHi + 1) / SHn) : (process.env.VIDEO_IN ? 0 : N);\n    for (let i = FA; i < FB; i++) { if (reuse")
rep("    const a = mix(info, T, D);",
    "    if (SHn) { const seg = path.join(OUT, `seg_${String(SHi).padStart(2, '0')}.mp4`); ff(['-framerate', String(FPS), '-start_number', String(FA), '-i', path.join(fdir, 'f_%05d.jpg'), '-frames:v', String(FB - FA), '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '15', '-pix_fmt', 'yuv420p', '-r', String(FPS), seg]); console.log('segment:', seg, FA, FB); await browser.close(); srv.close(); return; }\n    const a = mix(info, T, D);")
rep("    ff(['-framerate', String(FPS), '-i', path.join(fdir, 'f_%05d.jpg'), '-i', a,",
    "    ff([...(process.env.VIDEO_IN ? ['-i', process.env.VIDEO_IN] : ['-framerate', String(FPS), '-i', path.join(fdir, 'f_%05d.jpg')]), '-i', a,")
rep("  const sfxFile = n => { const f = path.join(lib, n + '.wav');",
    "  const sfxFile = n => { const real = path.join(__dirname, 'assets', 'sfx', n + '.wav'); if (fs.existsSync(real)) return real; const f = path.join(lib, n + '.wav');")   # real recorded-style sounds made with earshot (studio/sfx) win over the synth recipes
rep("[style('Raju', capS, '&H00FFFFFF', '&H00101010', '&H96000000', 1, Math.round(capS / 10), 2, 2, capV),",
    "[style('Raju', capS, info.capPrim || '&H00FFFFFF', info.capOut || '&H00101010', info.capBack || '&H96000000', info.capBorder || 1, info.capOutline ?? Math.round(capS / 10), info.capShadow ?? 2, 2, capV),")   # caption colours/box per scene (8 Dec 2026)
rep("replace(/\\u0001/g, '{\\\\c&H0036C8FF&}').replace(/\\u0002/g, '{\\\\c&H00FFFFFF&}')",
    "replace(/\\u0001/g, `{\\\\c${info.capHi || '&H0036C8FF'}&}`).replace(/\\u0002/g, `{\\\\c${info.capPrim || '&H00FFFFFF'}&}`)")
# capPhrase: one phrase at a time, split at the script's own punctuation, timed by length (8 Dec 2026)
rep("    const span = (l.end - l.t) / chunks.length;",
    "    if (info.capPhrase) { chunks.length = 0; let cur = []; for (const w of words) { cur.push(w); if (/[,.!?]$/.test(w.replace(/[\\u0001\\u0002]/g, '')) && cur.length >= 2) { chunks.push(cur.join(' ')); cur = []; } } if (cur.length) { if (cur.length < 2 && chunks.length) chunks[chunks.length - 1] += ' ' + cur.join(' '); else chunks.push(cur.join(' ')); }\n      for (let i = 0; i < chunks.length; i++) { const ws = chunks[i].split(' '); if (ws.length > 6) { const h = Math.ceil(ws.length / 2); chunks.splice(i, 1, ws.slice(0, h).join(' '), ws.slice(h).join(' ')); } } }\n    const lens = chunks.map(c => c.replace(/[\\u0001\\u0002]/g, '').length + 4), tot = lens.reduce((a, b) => a + b, 0); const starts = []; { let acc = 0; for (const n of lens) { starts.push(acc / tot); acc += n; } }\n    const span = (l.end - l.t) / chunks.length;")
rep("chunks.forEach((c, k) => ev.push(`Dialogue: 1,${ts(l.t + k * span)},${ts(l.t + (k + 1) * span + (k === chunks.length - 1 ? 0.15 : 0))}",
    "chunks.forEach((c, k) => ev.push(`Dialogue: 1,${ts(info.capPhrase ? l.t + starts[k] * (l.end - l.t) : l.t + k * span)},${ts(info.capPhrase ? (k + 1 < chunks.length ? l.t + starts[k + 1] * (l.end - l.t) : l.end + 0.15) : l.t + (k + 1) * span + (k === chunks.length - 1 ? 0.15 : 0))}")
open(p, 'w').write(s)
print('kit patched')
