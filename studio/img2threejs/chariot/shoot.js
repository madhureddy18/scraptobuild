// Render the img2threejs factory in headless Chromium: reference view + 4 turntable views.
// usage: node shoot.js <factory.ts> <outdir>
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const [, , ts, out] = process.argv; fs.mkdirSync(out, { recursive: true });
const entry = path.join(__dirname, 'entry.ts');
fs.writeFileSync(entry, `import * as THREE from 'three';\nimport * as F from ${JSON.stringify(path.resolve(ts))};\n(window as any).THREE = THREE; (window as any).F = F;\n`);
execFileSync(path.join(__dirname, 'node_modules/.bin/esbuild'), [entry, '--bundle', '--format=iife', '--outfile=' + path.join(__dirname, 'bundle.js'), '--log-level=warning'], { stdio: 'inherit', cwd: __dirname });
const html = `<html><body style="margin:0;background:#9fb6e0"><canvas id=c width=900 height=1100></canvas><script>${fs.readFileSync(path.join(__dirname, 'bundle.js'), 'utf8')}</script></body></html>`;
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 900, height: 1100 } });
  p.on('console', m => { if (m.type() === 'error') console.log('PAGE', m.text().slice(0, 300)); });
  p.on('pageerror', e => console.log('PAGEERR', e.message.slice(0, 300)));
  // serve the page + the reference-derived PBR maps (factory loads them by relative url)
  const PBR = './pbr'; const maps = {}; for (const d of fs.readdirSync(PBR)) for (const f of fs.readdirSync(path.join(PBR, d))) maps[f] = path.join(PBR, d, f);
  await p.route('http://chariot.local/**', route => { const f = decodeURIComponent(new URL(route.request().url()).pathname.slice(1));
    if (!f) return route.fulfill({ contentType: 'text/html', body: html }); if (maps[f]) return route.fulfill({ path: maps[f] }); return route.fulfill({ status: 404, body: '' }); });
  await p.goto('http://chariot.local/');
  const views = { ref: [-35, 12], front: [0, 8], right: [90, 8], rear: [180, 8], left: [270, 8] };
  const res = await p.evaluate(async (views) => {
    const { THREE, F } = window; const make = Object.keys(F).find(k => /^create.*Model$/.test(k));
    const r = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: true, preserveDrawingBuffer: true });
    r.toneMapping = THREE.ACESFilmicToneMapping; r.outputColorSpace = THREE.SRGBColorSpace; r.shadowMap.enabled = true;
    const S = new THREE.Scene(); S.background = new THREE.Color(0x9fb6e0);
    const env = new THREE.PMREMGenerator(r); const sky = new THREE.Scene(); sky.background = new THREE.Color(0x8098c8);
    const hs = new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, vertexColors: true }));
    { const g = hs.geometry, c = []; for (let i = 0; i < g.attributes.position.count; i++) { const y = g.attributes.position.getY(i) / 50; const col = y > 0 ? new THREE.Color(0xdde6f5).lerp(new THREE.Color(0x6f8fcf), y) : new THREE.Color(0xb07a40); c.push(col.r, col.g, col.b); } g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); }
    sky.add(hs); S.environment = env.fromScene(sky, 0.02).texture;
    S.add(new THREE.HemisphereLight(0x9fb6e0, 0xb07a40, 0.8));
    const key = new THREE.DirectionalLight(0xffe2b0, 2.4); key.position.set(-6, 10, 6); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6 }); S.add(key);
    const rim = new THREE.DirectionalLight(0xffffff, 1.2); rim.position.set(6, 5, -8); S.add(rim);
    const M = F[make]({}); S.add(M);
    await new Promise(res => setTimeout(res, 2500));   // let the PBR maps load
    const box = new THREE.Box3().setFromObject(M); const ctr = box.getCenter(new THREE.Vector3()), sz = box.getSize(new THREE.Vector3());
    const ground = new THREE.Mesh(new THREE.CircleGeometry(30, 48), new THREE.MeshStandardMaterial({ color: 0xc8955a, roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.position.y = box.min.y; ground.receiveShadow = true; S.add(ground);
    M.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    const cam = new THREE.PerspectiveCamera(35, 900 / 1100, 0.1, 200); const R = Math.max(sz.x, sz.y, sz.z) * 1.75; const shots = {};
    for (const [k, [az, el]] of Object.entries(views)) { const a = az * Math.PI / 180, e = el * Math.PI / 180;
      cam.position.set(ctr.x + R * Math.sin(a) * Math.cos(e), ctr.y + R * Math.sin(e), ctr.z + R * Math.cos(a) * Math.cos(e)); cam.lookAt(ctr); r.render(S, cam); shots[k] = r.domElement.toDataURL('image/png'); }
    { const a = views.ref[0] * Math.PI / 180, e = views.ref[1] * Math.PI / 180;
      cam.position.set(ctr.x + R * Math.sin(a) * Math.cos(e), ctr.y + R * Math.sin(e), ctr.z + R * Math.cos(a) * Math.cos(e)); cam.lookAt(ctr);
      ground.visible = false; S.background = new THREE.Color(0xffffff); r.render(S, cam); shots.iso = r.domElement.toDataURL('image/png');
      const keep = new Map(); const flat = new THREE.MeshBasicMaterial({ color: 0x777777 }); M.traverse(o => { if (o.isMesh) { keep.set(o, o.material); o.material = flat; } });
      r.toneMapping = THREE.NoToneMapping; r.render(S, cam); shots.unlit = r.domElement.toDataURL('image/png');
      keep.forEach((m, o) => { o.material = m; }); r.toneMapping = THREE.ACESFilmicToneMapping; ground.visible = true; S.background = new THREE.Color(0x9fb6e0); }
    let meshes = 0, tris = 0; M.traverse(o => { if (o.isMesh) { meshes++; const g = o.geometry; tris += (g.index ? g.index.count : g.attributes.position.count) / 3 * (o.isInstancedMesh ? o.count : 1); } });
    const parts = []; let unnamed = 0; M.traverse(o => { const c = o.userData && o.userData.sculptComponent; if (o.isMesh && c && !o.name.endsWith('__pivot')) { const g = o.geometry; parts.push({ name: c.id, kind: 'part', module: c.id, triangles: Math.round((g.index ? g.index.count : g.attributes.position.count) / 3) }); } else if (o.isMesh && !o.isInstancedMesh && !c) unnamed++; });
    return { parts: { model: 'mahabharata-war-chariot', parts, unnamedMeshes: unnamed, integralMeshes: 0 }, shots, info: { make, meshes, tris: Math.round(tris), size: sz.toArray().map(v => +v.toFixed(2)) } };
  }, views);
  for (const [k, d] of Object.entries(res.shots)) fs.writeFileSync(path.join(out, k + '.png'), Buffer.from(d.split(',')[1], 'base64'));
  fs.writeFileSync(path.join(out, 'parts.json'), JSON.stringify(res.parts, null, 1)); console.log(JSON.stringify(res.info)); await b.close();
})();
