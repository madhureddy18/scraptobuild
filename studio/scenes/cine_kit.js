// CINEMA KIT for @myth.scale — Pixar-style cinematic 3D (demo 28 Nov 2026, Maddy: "faces not looking like proper humans ...
// make it like a movie, zoom ins and zoom outs and best vfx"). setup.sh prepends this file when a body contains "CINEMA_KIT".
// What's in here:
//  * sculpted characters: ONE smooth head mesh per character (cheeks, nose, brow, chin sculpted as a field, no glued-on balls),
//    a real mouth opening (jaw morph + mouth cavity, teeth, tongue), big glossy eyes with painted irises, catch-lights, eyelids
//    that blink, tapered brows, morph smile; sculpted hair / beard grown from the same head field; smooth limbs with a joint rig.
//  * lion-headed Narasimha variant (muzzle, nose pad, fangs, glowing eyes, 400-lock mane).
//  * film pipeline: HDR render target (MSAA) -> bloom -> depth-of-field + colour grade + vignette + grain + chromatic aberration
//    + flash -> cross-fades between shots; HUD canvas for titles.
//  * VFX: shader flames, embers / motes / sparks (points), smoke puffs, light shafts, shockwave rings, debris chunks.
// Use:  const C = window.CINEMA(K, T); ... return C.finish({ SH, SRC, SFX });   SH[id] = (t, u) => { ... C.cam(...) }
window.CINEMA = (K, T) => {
  const THREE = window.THREE, S = K.scene, R = K.renderer, PI = Math.PI, TAU = PI * 2;
  const clamp = K.clamp, lerp = K.lerp, ease = K.ease, eo = K.easeOut, ei = K.easeIn, prog = K.prog;
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const sst = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const gs = (dx, dy, sx, sy) => Math.exp(-(dx * dx / (sx * sx) + dy * dy / (sy * sy)));
  const rng = s => { s = Math.floor(s) % 2147483647 || 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
  const W = 1080, H = 1920;
  const L = T.lines, LINES = window.STB_LINES, N = LINES.length, IDX = {}; LINES.forEach((l, i) => { IDX[l.id] = i; });
  const Bt = n => L[IDX[n]].t, Et = n => L[IDX[n]].end, F = (n, f) => Bt(n) + (Et(n) - Bt(n)) * f;
  const D = L[N - 1].end + 1.8, XF = 0.3;
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.toneMapping = THREE.NoToneMapping;
  S.background = null; S.fog = null;
  const C = { HUD: null };

  // ================================================================ environment (HDR, for gold + glossy eyes)
  const envTex = (fn, w = 256, h = 128) => { const d = new Float32Array(w * h * 4);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const th = (j + 0.5) / h * PI, ph = (i + 0.5) / w * TAU; const dir = V3(-Math.cos(ph) * Math.sin(th), Math.cos(th), Math.sin(ph) * Math.sin(th)); const c = fn(dir); const k = ((h - 1 - j) * w + i) * 4; d[k] = c[0]; d[k + 1] = c[1]; d[k + 2] = c[2]; d[k + 3] = 1; }
    const t = new THREE.DataTexture(d, w, h, THREE.RGBAFormat, THREE.FloatType); t.mapping = THREE.EquirectangularReflectionMapping; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t; };
  const pmrem = new THREE.PMREMGenerator(R);
  const setEnv = fn => { S.environment = pmrem.fromEquirectangular(envTex(fn)).texture; };
  setEnv(d => { const up = Math.max(0, d.y); const sun = Math.pow(Math.max(0, d.dot(V3(0, 0.15, -1).normalize())), 40) * 5;
    return [0.12 + up * 0.18 + sun, 0.09 + up * 0.15 + sun * 0.6, 0.08 + up * 0.2 + sun * 0.4]; });

  // ================================================================ materials
  const mat = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.6, metalness: 0 }, o));
  const GOLD = new THREE.MeshStandardMaterial({ color: 0xf0b445, metalness: 1, roughness: 0.22 }), GOLD2 = new THREE.MeshStandardMaterial({ color: 0xc8862a, metalness: 1, roughness: 0.35 });
  const RUBY = new THREE.MeshPhysicalMaterial({ color: 0xc0101e, roughness: 0.05, clearcoat: 1, emissive: 0x300004 }), EMER = new THREE.MeshPhysicalMaterial({ color: 0x0a8a4a, roughness: 0.05, clearcoat: 1, emissive: 0x002a10 });
  const PEARL = new THREE.MeshPhysicalMaterial({ color: 0xf6efe2, roughness: 0.2, clearcoat: 1, sheen: 1, sheenColor: new THREE.Color(0xffe6f0) });
  const skinMat = (c, o = {}) => new THREE.MeshPhysicalMaterial(Object.assign({ color: c, roughness: 0.5, sheen: 0.3, sheenRoughness: 0.6, sheenColor: new THREE.Color(0xff8060), clearcoat: 0.12, clearcoatRoughness: 0.45,
    emissive: new THREE.Color(c).multiplyScalar(0.05) }, o));
  const canvasTex = (w, h, draw, srgb = true) => { const t = K.canvasTex(w, h, draw); if (!srgb) t.colorSpace = THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
  const clothTex = (base, accent, border, seed = 1, rep = [2, 2]) => { const t = canvasTex(512, 512, (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); const r = rng(seed * 977);
      for (let i = 0; i < 3000; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},${r() * 0.04})`; x.fillRect(r() * w, r() * h, 1, 6 + r() * 26); }
      if (accent) { x.fillStyle = accent; for (let yy = 32; yy < h; yy += 64) for (let xx = (yy / 64 % 2) * 32 + 16; xx < w; xx += 64) { x.beginPath(); for (let k = 0; k < 4; k++) { const a = k / 4 * TAU; x.ellipse(xx + Math.cos(a) * 6, yy + Math.sin(a) * 6, 5, 2.5, a, 0, TAU); } x.fill(); x.beginPath(); x.arc(xx, yy, 2.5, 0, TAU); x.fill(); } }
      if (border) { x.fillStyle = border; x.fillRect(0, h - 70, w, 46); x.fillStyle = '#f2c24a'; x.fillRect(0, h - 78, w, 6); x.fillRect(0, h - 22, w, 5); for (let xx = 8; xx < w; xx += 24) { x.beginPath(); x.moveTo(xx, h - 66); x.lineTo(xx + 12, h - 46); x.lineTo(xx, h - 28); x.lineTo(xx - 12, h - 46); x.fill(); } } });
    t.repeat.set(...rep); return t; };
  const silk = (c, o = {}) => { const hx = '#' + new THREE.Color(c).getHexString(); return new THREE.MeshPhysicalMaterial(Object.assign({ color: 0xffffff, map: clothTex(hx, o.accent || null, o.border || null, o.seed || 1, o.rep || [2, 2]), roughness: 0.6, sheenRoughness: 0.4,
    sheen: 0.6, sheenColor: new THREE.Color(c).lerp(new THREE.Color(0xffffff), 0.15), side: THREE.DoubleSide }, o.m || {})); };
  const strandBump = canvasTex(256, 512, (x, w, h) => { x.fillStyle = '#808080'; x.fillRect(0, 0, w, h); const r = rng(5); for (let i = 0; i < 900; i++) { const lx = r() * w; x.strokeStyle = `rgba(${r() < 0.5 ? 0 : 255},${r() < 0.5 ? 0 : 255},${r() < 0.5 ? 0 : 255},0.25)`; x.lineWidth = 1 + r() * 3; x.beginPath(); x.moveTo(lx, 0); x.bezierCurveTo(lx + (r() - 0.5) * 20, h * 0.3, lx + (r() - 0.5) * 20, h * 0.7, lx + (r() - 0.5) * 10, h); x.stroke(); } }, false);
  const hairMat = (c, o = {}) => new THREE.MeshPhysicalMaterial(Object.assign({ color: c, roughness: 0.42, bumpMap: strandBump, bumpScale: 2.2, sheen: 0.5, sheenRoughness: 0.35, sheenColor: new THREE.Color(c === 0xffffff ? 0x806050 : c).lerp(new THREE.Color(0xffd0a0), 0.12), clearcoat: 0.25, clearcoatRoughness: 0.3, vertexColors: !!o.vc }, o.m || {}));

  // ================================================================ geometry helpers
  const shadowAll = (g, cast = true, recv = true) => { g.traverse(q => { if (q.isMesh) { q.castShadow = cast; q.receiveShadow = recv; } }); return g; };
  // tapered tube through points; rad(t) gives radius along the path (0..1)
  const tube = (pts, rad, radial = 10, seg = 32, closed = false) => { const cv = new THREE.CatmullRomCurve3(pts.map(p => Array.isArray(p) ? V3(...p) : p), closed, 'catmullrom', 0.5);
    const g = new THREE.TubeGeometry(cv, seg, 1, radial, closed), P = g.attributes.position, v = V3(0, 0, 0);
    for (let i = 0; i <= seg; i++) { const c = cv.getPointAt(i / seg), r = typeof rad === 'number' ? rad : rad(i / seg); for (let j = 0; j <= radial; j++) { const k = i * (radial + 1) + j; v.fromBufferAttribute(P, k).sub(c).multiplyScalar(r).add(c); P.setXYZ(k, v.x, v.y, v.z); } }
    g.computeVertexNormals(); return g; };
  const merge = geos => { let nv = 0, ni = 0; geos.forEach(g => { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; });
    const P = new Float32Array(nv * 3), Nn = new Float32Array(nv * 3), Cc = new Float32Array(nv * 3), I = new Uint32Array(ni); let o = 0, oi = 0;
    geos.forEach(g => { const p = g.attributes.position, n = g.attributes.normal, c = g.attributes.color; P.set(p.array, o * 3); Nn.set(n.array, o * 3); if (c) Cc.set(c.array, o * 3); else Cc.fill(1, o * 3, (o + p.count) * 3);
      if (g.index) { for (let k = 0; k < g.index.count; k++) I[oi + k] = g.index.array[k] + o; oi += g.index.count; } else { for (let k = 0; k < p.count; k++) I[oi + k] = k + o; oi += p.count; } o += p.count; });
    const m = new THREE.BufferGeometry(); m.setAttribute('position', new THREE.BufferAttribute(P, 3)); m.setAttribute('normal', new THREE.BufferAttribute(Nn, 3)); m.setAttribute('color', new THREE.BufferAttribute(Cc, 3)); m.setIndex(new THREE.BufferAttribute(I, 1)); return m; };
  const paint = (g, fn) => { const P = g.attributes.position, c = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) { const col = fn(P.getX(i), P.getY(i), P.getZ(i), i); c[i * 3] = col.r; c[i * 3 + 1] = col.g; c[i * 3 + 2] = col.b; } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; };
  // smooth limb along -y from 0 to -len: profile r(t) t=0 top .. 1 bottom, rounded ends
  const limb = (len, rad, seg = 28, radial = 24) => { const pts = []; const r0 = rad(0), r1 = rad(1);
    for (let i = 0; i <= 6; i++) { const a = PI / 2 * (1 - i / 6); pts.push(new THREE.Vector2(Math.cos(a) * r0 + 0.0001, r0 * Math.sin(a) * 0.8)); }
    for (let i = 1; i < seg; i++) { const t = i / seg; pts.push(new THREE.Vector2(rad(t), -t * len)); }
    for (let i = 0; i <= 6; i++) { const a = PI / 2 * i / 6; pts.push(new THREE.Vector2(Math.cos(a) * r1 + 0.0001, -len - r1 * Math.sin(a) * 0.8)); }
    return new THREE.LatheGeometry(pts, radial); };
  const lathe = (prof, radial = 48) => new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), radial);

  // ================================================================ sculpted head
  // Head field in unit space: ~2 tall, face toward +z. P = shape params. Returns { geo(inflate,keep), mouthY, surf(x,y) }.
  const SHAPES = {
    hero: { sx: 0.82, sy: 1, sz: 0.9, jaw: 0.14, crown: 0.0, cheek: 0.05, socket: 0.08, brow: 0.08, chin: 0.13, muzzle: 0.03, bridge: 0.17, tip: 0.13, wing: 0.05, mouthY: -0.5, mouthW: 0.18, eyeX: 0.3, eyeY: 0.04, eyeR: 0.13 },
    adult: { sx: 0.76, sy: 1, sz: 0.9, jaw: 0.2, crown: 0.0, cheek: 0.035, socket: 0.07, brow: 0.07, chin: 0.11, muzzle: 0.03, bridge: 0.2, tip: 0.13, wing: 0.05, mouthY: -0.5, mouthW: 0.15, eyeX: 0.28, eyeY: 0.05, eyeR: 0.1 },
    child: { sx: 0.86, sy: 1, sz: 0.92, jaw: 0.44, crown: 0.1, cheek: 0.13, socket: 0.07, brow: 0.025, chin: 0.05, muzzle: 0.03, bridge: 0.07, tip: 0.13, wing: 0.05, mouthY: -0.55, mouthW: 0.12, eyeX: 0.31, eyeY: -0.06, eyeR: 0.19 },
    lion: { sx: 0.98, sy: 0.92, sz: 0.85, jaw: 0.1, crown: 0.0, cheek: 0.12, socket: 0.07, brow: 0.14, chin: 0.03, muzzle: 0.0, bridge: 0.0, tip: 0.0, wing: 0.0, mouthY: -0.66, mouthW: 0.3, eyeX: 0.31, eyeY: 0.16, eyeR: 0.11, lion: 1 },
  };
  function headField(P) {
    const f = (dx, dy, dz) => { // unit direction -> position
      let x = dx * P.sx, y = dy * P.sy, z = dz * P.sz;
      if (y < 0) { const k = sst(0, -1, y); x *= 1 - P.jaw * k * k; if (z < 0) z *= 1 - 0.2 * k; else z *= 1 - 0.06 * k; }
      if (y > 0.1) { const k = sst(0.1, 1, y); x *= 1 + P.crown * Math.sin(k * PI); z *= 1 + P.crown * 0.8 * Math.sin(k * PI); }
      const ax = Math.abs(x), front = sst(0.15, 0.7, dz), nf = sst(0.55, 0.92, dz);
      let d = 0, ez = 0;
      d += P.cheek * gs(ax - 0.4, y + 0.2, 0.2, 0.2) * sst(0.0, 0.6, dz);
      d -= P.socket * gs(ax - P.eyeX, y - P.eyeY, 0.15, 0.12) * front;
      d += P.brow * gs(ax - 0.28, y - P.eyeY - 0.2, 0.2, 0.06) * front;
      d += P.chin * gs(x, y + 0.85, 0.17, 0.1) * front;
      d += P.muzzle * gs(x, y - P.mouthY, 0.26, 0.17) * front;
      if (P.lion) { // big muzzle + broad nose bridge + cheek fur pads
        ez += 0.42 * gs(x, y + 0.4, 0.4, 0.34) * front; ez += 0.12 * gs(ax - 0.17, y + 0.5, 0.15, 0.12) * front;
        ez += 0.16 * gs(x, y + 0.0, 0.17, 0.3) * front; ez += 0.12 * gs(x, y + 0.2, 0.19, 0.09) * nf;
        d += 0.05 * gs(x, y + 0.78, 0.2, 0.12) * front; }
      ez += P.bridge * gs(x, y + 0.02, 0.065, 0.2) * nf; ez += P.tip * gs(x, y + 0.2, 0.085, 0.075) * nf; ez += P.wing * gs(ax - 0.08, y + 0.23, 0.055, 0.05) * nf;
      const l = Math.hypot(x, y, z) || 1; return [x + x / l * d, y + y / l * d, z + z / l * d + ez];
    };
    return f;
  }
  function sculptHead(P, o = {}) {
    const seg = o.seg || 150, g0 = new THREE.SphereGeometry(1, seg, Math.round(seg * 0.75)); g0.rotateY(-PI / 2);
    const fld = headField(P), pos = g0.attributes.position, n = pos.count, dirs = [];
    for (let i = 0; i < n; i++) dirs.push([pos.getX(i), pos.getY(i), pos.getZ(i)]);
    const build = (inflate = null, keep = null, colFn = null, withMouth = true) => {
      const g = g0.clone(), p = g.attributes.position, open = new Float32Array(n * 3), smile = new Float32Array(n * 3), snarl = new Float32Array(n * 3), base = [];
      for (let i = 0; i < n; i++) { const [dx, dy, dz] = dirs[i]; let [x, y, z] = fld(dx, dy, dz); let inf = 0;
        if (inflate) { inf = inflate(x, y, z, dx, dy, dz); const l = Math.hypot(x, y, z); x += x / l * inf; y += y / l * inf; z += z / l * inf; }
        p.setXYZ(i, x, y, z); base.push(inf);
        const ax = Math.abs(x), my = P.mouthY, mw = P.mouthW;
        // jaw: everything below the lip seam drops; fades out at the sides and toward the neck
        const below = y < my - 0.004 ? 1 : 0, side = 1 - sst(mw * 0.45, mw * 1.7, ax), dn = 1 - sst(-0.95, -1.2, y), fr = sst(-0.3, 0.35, dz);
        const w = below * side * dn * fr; const jw = w * (1 - 0.35 * sst(my - 0.05, my - 0.5, y));
        open[i * 3 + 1] = -0.2 * w; open[i * 3 + 2] = -0.05 * jw;
        const cw = gs(ax - mw * 0.95, y - my, 0.1, 0.1) * fr, chk = gs(ax - 0.36, y + 0.22, 0.18, 0.15) * fr;
        smile[i * 3] = Math.sign(x) * 0.02 * cw; smile[i * 3 + 1] = 0.045 * cw + 0.03 * chk; smile[i * 3 + 2] = 0.015 * chk;
        const sn = gs(ax - 0.12, y - my - 0.08, 0.14, 0.08) * fr * (y > my ? 1 : 0); snarl[i * 3 + 1] = 0.06 * sn; snarl[i * 3 + 2] = -0.01 * sn;
      }
      if (withMouth || keep) { const idx = g.index.array, out = [], v = [V3(0, 0, 0), V3(0, 0, 0), V3(0, 0, 0)];
        for (let k = 0; k < idx.length; k += 3) { for (let q = 0; q < 3; q++) v[q].fromBufferAttribute(p, idx[k + q]);
          const cx = (v[0].x + v[1].x + v[2].x) / 3, cy = (v[0].y + v[1].y + v[2].y) / 3, cz = (v[0].z + v[1].z + v[2].z) / 3;
          if (withMouth && cz > 0.3 && Math.abs(cx) < P.mouthW * (1 - Math.pow(Math.abs(cx) / P.mouthW, 4) * 0.2) && cy < P.mouthY + 0.006 && cy > P.mouthY - 0.014) {
            const ys = [v[0].y, v[1].y, v[2].y]; if (Math.max(...ys) > P.mouthY - 0.004 && Math.min(...ys) < P.mouthY - 0.004) continue; }
          if (keep && !keep(cx, cy, cz, base[idx[k]], base[idx[k + 1]], base[idx[k + 2]])) continue; out.push(idx[k], idx[k + 1], idx[k + 2]); }
        g.setIndex(out); }
      g.morphAttributes.position = [new THREE.Float32BufferAttribute(open, 3), new THREE.Float32BufferAttribute(smile, 3), new THREE.Float32BufferAttribute(snarl, 3)]; g.morphTargetsRelative = true;
      g.computeVertexNormals(); K.smoothNormals(g);
      if (colFn) paint(g, colFn);
      return g; };
    // surface probe: front z at (x,y) — sample the field on a grid
    const surf = (x, y) => { let best = -9; for (let a = 0; a < 2; a++) { /* coarse search over directions */ }
      let bz = -9, bd = 1e9; for (let i = 0; i < n; i += 1) { const d = dirs[i]; if (d[2] < 0.2) continue; const q = fld(d[0], d[1], d[2]); const e = (q[0] - x) ** 2 + (q[1] - y) ** 2; if (e < bd) { bd = e; bz = q[2]; } } return bz; };
    return { build, surf, fld };
  }

  // eyes: glossy white, painted iris cap (polar canvas: top row = pupil centre), cornea catch-lights, lids that blink
  const irisTex = (col, seed = 1, glow = false) => canvasTex(512, 256, (x, w, h) => { const c = new THREE.Color(col), r = rng(seed * 31);
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#050302'); g.addColorStop(0.34, '#050302'); g.addColorStop(0.36, '#' + c.clone().multiplyScalar(0.55).getHexString()); g.addColorStop(0.6, '#' + c.getHexString());
    g.addColorStop(0.85, '#' + c.clone().lerp(new THREE.Color(glow ? 0xfff0a0 : 0x000000), glow ? 0.5 : 0.35).getHexString()); g.addColorStop(0.92, '#140a04'); g.addColorStop(1, '#2a1a10'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { const lx = r() * w; x.strokeStyle = r() < 0.5 ? `rgba(255,${glow ? 230 : 210},150,${0.1 + r() * 0.2})` : `rgba(0,0,0,${0.12 + r() * 0.2})`; x.lineWidth = 1 + r() * 2.5; x.beginPath(); x.moveTo(lx, h * 0.36); x.lineTo(lx + (r() - 0.5) * 8, h * (0.6 + r() * 0.28)); x.stroke(); }
    x.fillStyle = `rgba(0,0,0,0.25)`; x.fillRect(0, h * 0.36, w, h * 0.04); });
  function makeEye(r, o) {
    const sock = new THREE.Group(), ball = new THREE.Group(); sock.add(ball);
    const white = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), new THREE.MeshPhysicalMaterial({ color: o.white || 0xf2ece4, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.04, sheen: 0.4, sheenColor: new THREE.Color(0xffc8c0) })); ball.add(white);
    const it = irisTex(o.iris || 0x6a3a1a, o.seed || 1, !!o.glow);
    const irisM = new THREE.MeshPhysicalMaterial({ map: it, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.02, emissive: 0xffffff, emissiveMap: it, emissiveIntensity: o.glow ? 0.6 : 0.03 });
    const cap = new THREE.Mesh(new THREE.SphereGeometry(r * 1.004, 64, 20, 0, TAU, 0, o.irisA || 0.66), irisM); cap.rotation.x = PI / 2; ball.add(cap);
    const cor = new THREE.Mesh(new THREE.SphereGeometry(r * 0.75, 32, 16, 0, TAU, 0, 0.9), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.08, roughness: 0, clearcoat: 1, depthWrite: false })); cor.rotation.x = PI / 2; cor.position.z = r * 0.32; ball.add(cor);
    const hlM = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 2.5, 2.3), transparent: true, depthWrite: false });
    const hl = new THREE.Mesh(new THREE.CircleGeometry(r * 0.13, 20), hlM); hl.position.set(r * 0.3, r * 0.32, r * 0.93); hl.lookAt(hl.position.clone().multiplyScalar(2)); sock.add(hl);
    const hl2 = new THREE.Mesh(new THREE.CircleGeometry(r * 0.06, 16), hlM); hl2.position.set(-r * 0.22, -r * 0.25, r * 0.97); hl2.lookAt(hl2.position.clone().multiplyScalar(2)); sock.add(hl2);
    const lidM = o.lidMat; const up = new THREE.Group(), lo = new THREE.Group(); sock.add(up); sock.add(lo);
    const ul = new THREE.Mesh(new THREE.SphereGeometry(r * 1.07, 48, 20, 0, TAU, 0, PI / 2), lidM); up.add(ul);
    const lash = new THREE.Mesh(tube(Array.from({ length: 13 }, (_, k) => { const a = k / 12 * PI; return V3(Math.cos(a) * r * 1.08, 0, Math.sin(a) * r * 1.08); }), t => r * (o.lash || 0.07) * (0.35 + Math.sin(t * PI) * 0.9), 6, 30), new THREE.MeshStandardMaterial({ color: 0x120a06, roughness: 0.6 })); up.add(lash);
    if (o.lashFlick) { for (const s of [-1]) { const fl = new THREE.Mesh(tube([[s * r * 1.05, 0, r * 0.3], [s * r * 1.25, r * 0.12, r * 0.25], [s * r * 1.34, r * 0.28, r * 0.12]], t => r * 0.05 * (1 - t), 6, 12), lash.material); up.add(fl); } }
    const ll = new THREE.Mesh(new THREE.SphereGeometry(r * 1.05, 48, 16, 0, TAU, PI / 2, PI / 2), lidM); lo.add(ll);
    const llr = new THREE.Mesh(tube(Array.from({ length: 13 }, (_, k) => { const a = k / 12 * PI; return V3(Math.cos(a) * r * 1.05, 0, Math.sin(a) * r * 1.05); }), t => r * 0.04 * Math.sin(t * PI), 6, 24), lidM); lo.add(llr);
    sock.userData = { ball, up, lo, irisM, hl, hl2 };
    sock.set = (look, lidUp, lidLo) => { ball.rotation.set(-look[1] * 0.35, look[0] * 0.45, 0); up.rotation.x = lidUp; lo.rotation.x = lidLo; hl.visible = hl2.visible = lidUp < 1.0; };
    return sock;
  }

  // ================================================================ characters
  const heroes = [];
  function makeHead(o) {
    const P = Object.assign({}, SHAPES[o.shape || 'hero'], o.P || {});
    const sh = sculptHead(P, o), head = new THREE.Group();
    const skinC = new THREE.Color(o.skin), lipC = new THREE.Color(o.lip || new THREE.Color(o.skin).lerp(new THREE.Color(0x8a2a2a), 0.4)), blush = new THREE.Color(o.skin).lerp(new THREE.Color(0xe0504a), 0.35), dark = new THREE.Color(o.skin).multiplyScalar(0.62);
    const muz = new THREE.Color(o.muzzle || 0xf2dcb0), noseC = new THREE.Color(o.noseCol || 0x3a2420);
    const col = (x, y, z) => { const c = skinC.clone(), ax = Math.abs(x), my = P.mouthY, mw = P.mouthW;
      if (P.lion) { const m = gs(x, y + 0.42, 0.36, 0.3) * sst(0.4, 0.9, z / 1.2); c.lerp(muz, clamp(m * 1.4)); c.lerp(muz, gs(ax - 0.3, y - P.eyeY + 0.09, 0.16, 0.05) * 0.7);
        const nose = gs(x, y + 0.2, 0.1 + Math.max(0, y + 0.2) * 0.5, 0.07) * sst(0.8, 1.05, z); c.lerp(noseC, clamp(nose * 2.2)); c.lerp(noseC, gs(x, y + 0.36, 0.012, 0.1) * 0.8 * sst(0.8, 1, z));
        c.lerp(dark, gs(ax - P.eyeX, y - P.eyeY, 0.16, 0.12) * 0.5); c.lerp(new THREE.Color(0x2a1408), gs(ax - mw * 0.6, y - my, mw * 0.7, 0.025) * 0.9 * sst(0.4, 0.9, z));
        for (const [wx, wy] of [[0.1, -0.42], [0.17, -0.4], [0.13, -0.47], [0.2, -0.46]]) c.lerp(new THREE.Color(0x3a2418), gs(ax - wx, y - wy, 0.012, 0.012) * 0.8 * sst(0.5, 1, z));
        return c; }
      c.lerp(blush, gs(ax - 0.42, y + 0.22, 0.17, 0.12) * (o.blush || 0.5) * sst(0.2, 0.7, z));
      c.lerp(dark, gs(ax - P.eyeX, y - P.eyeY, 0.17, 0.13) * 0.35 * sst(0.3, 0.8, z));
      const bow = 0.012 * Math.cos(Math.min(1, ax / 0.04) * PI) ; const lipU = (y > my && y < my + 0.05 + bow - ax * 0.1) && ax < mw * 1.02, lipL = (y < my && y > my - 0.06 + ax * 0.15) && ax < mw;
      if (lipU || lipL) c.lerp(lipC, 0.75 * (1 - sst(mw * 0.75, mw * 1.05, ax)));
      c.lerp(dark, gs(ax - 0.055, y + 0.265, 0.03, 0.015) * 0.7 * sst(0.6, 0.9, z));  // nostrils
      if (o.stubble) c.lerp(new THREE.Color(o.hair), clamp(sst(my + 0.03, my - 0.1, y) * 0.35 + gs(x, y - my - 0.06, 0.2, 0.03) * 0.3) * sst(-0.1, 0.4, z));
      return c; };
    const skinM = skinMat(0xffffff, { vertexColors: true, emissive: new THREE.Color(o.skin).multiplyScalar(0.04) });
    const face = new THREE.Mesh(sh.build(null, null, col, true), skinM); face.castShadow = true; face.receiveShadow = true; head.add(face);
    const morphs = [face];
    // mouth cavity, teeth, tongue (inside the head, seen through the lip seam)
    const my = P.mouthY, mz = sh.surf(0, my);
    const cav = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.MeshStandardMaterial({ color: 0x2a0606, roughness: 0.8 })); cav.scale.set(P.mouthW * 1.1, 0.16, 0.18); cav.position.set(0, my - 0.08, mz - 0.22); head.add(cav);
    const tongue = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), skinMat(0xb04a4a, { sheen: 0, clearcoat: 0.6 })); tongue.scale.set(P.mouthW * 0.7, 0.04, 0.12); tongue.position.set(0, my - 0.13, mz - 0.16); head.add(tongue);
    const toothM = new THREE.MeshPhysicalMaterial({ color: 0xd8ccbc, roughness: 0.35, clearcoat: 0.5 });
    const teethU = new THREE.Mesh(new THREE.TorusGeometry(P.mouthW * 0.78, o.shape === 'child' ? 0.013 : 0.02, 8, 32, PI * 0.8), toothM); teethU.rotation.set(PI / 2, 0, PI * 0.1); teethU.scale.set(1, 0.55, 1.4); teethU.position.set(0, my - 0.012, mz - P.mouthW * 0.78 * 0.55 - 0.035); head.add(teethU); const tz = teethU.position.z;
    const teethL = teethU.clone(); teethL.position.y = my - 0.06; teethL.scale.set(0.9, 0.5, 1.2); head.add(teethL);
    let fangs = null; if (P.lion) { fangs = new THREE.Group(); head.add(fangs); for (const sx of [-1, 1]) for (const up of [1, -1]) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.14, 10), toothM); f.rotation.x = up > 0 ? PI : 0; f.position.set(sx * P.mouthW * 0.55, my + (up > 0 ? -0.06 : -0.14), mz - 0.03); f.userData.up = up; fangs.add(f); } }
    // eyes
    const lidM = skinMat(new THREE.Color(o.skin).lerp(new THREE.Color(0x000000), P.lion ? 0.15 : 0.04).getHex(), { emissive: new THREE.Color(o.skin).multiplyScalar(0.04) });
    const eyes = [-1, 1].map(sx => { const ex = sx * P.eyeX, ey = P.eyeY, er = P.eyeR * (o.eyeScale || 1); const e = makeEye(er, { iris: o.iris, seed: (o.seed || 1) + sx, glow: o.glowEyes, lidMat: lidM, lash: o.lash, lashFlick: o.lashFlick, irisA: o.irisA });
      e.position.set(ex, ey, sh.surf(ex, ey) - er * (P.lion ? 0.75 : 0.58)); e.rotation.y = sx * 0.1; head.add(e); return e; });
    // brows: thick tapered tubes hugging the brow
    const browM = hairMat(o.browCol || o.hair);
    const brows = [-1, 1].map(sx => { const g = new THREE.Group(); const pts = [0, 0.25, 0.5, 0.75, 1].map(k => { const bx = sx * (P.eyeX - 0.15 + k * 0.3), by = P.eyeY + P.eyeR * 1.35 + (P.lion ? 0.06 : 0) + Math.sin(k * PI) * 0.03 - k * 0.01; return V3(bx, by, sh.surf(bx, by) + 0.012); });
      const c = pts[2].clone(); pts.forEach(p => p.sub(c)); g.userData.y0 = c.y; const b = new THREE.Mesh(tube(pts, t => (o.browW || 0.03) * (sx > 0 ? (1.1 - t * 0.6) : (0.5 + t * 0.6)), 8, 20), browM); g.add(b); g.position.copy(c); head.add(g); return g; });
    // ears
    if (!P.lion) for (const sx of [-1, 1]) { const ear = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 18), skinMat(o.skin)); ear.scale.set(0.1, 0.19, 0.07); ear.position.set(sx * P.sx * 0.97 * (1 - P.jaw * 0.05), -0.02, -0.05); ear.rotation.y = sx * 0.5; head.add(ear);
      const inn = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), skinMat(new THREE.Color(o.skin).multiplyScalar(0.7).getHex())); inn.scale.set(0.05, 0.12, 0.03); inn.position.set(sx * (P.sx * 0.97 + 0.04), -0.02, -0.02); inn.rotation.y = sx * 0.5; head.add(inn);
      if (o.earrings) { const er = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.016, 10, 24), GOLD); er.position.set(sx * P.sx * 1.0, -0.22, -0.02); er.rotation.y = PI / 2; head.add(er); const dr = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 10), RUBY); dr.position.set(sx * P.sx * 1.0, -0.3, -0.02); head.add(dr); } }
    // hair grown from the same field
    const hcol = new THREE.Color(o.hair);
    if (o.hairCap) { const hl = o.hairCap; const inf = (x, y, z, dx, dy, dz) => { const h = lerp(hl.back, hl.front, sst(-0.3, 0.75, dz)) - (dz > 0.5 ? Math.abs(x) * hl.frontCurve : 0); const f = sst(h - 0.06, h + 0.03, y);
        const cl = 0.5 + 0.5 * Math.sin(Math.atan2(dx, -dz) * hl.clumps) * Math.cos(dy * 9); return (hl.thick * (0.8 + 0.4 * cl) + 0.01) * f - 0.04 * (1 - f); };
      const hg = sh.build(inf, (cx, cy, cz, a, b, c) => Math.max(a, b, c) > 0.004, (x, y, z) => hcol.clone().multiplyScalar(0.8 + 0.25 * sst(0.0, 1, y)), false);
      const hm = new THREE.Mesh(hg, hairMat(0xffffff, { vc: true })); hm.castShadow = true; head.add(hm); morphs.push(hm); }
    if (o.beard) { const inf = (x, y, z, dx, dy, dz) => { const my2 = P.mouthY; const reg = sst(my2 + 0.04, my2 - 0.08, y) * sst(-0.25, 0.2, dz) + gs(Math.abs(x) - 0.5, y + 0.4, 0.2, 0.4) * sst(-0.2, 0.3, dz) * sst(0.05, -0.3, y);
        const lipGap = gs(x, y - my2, P.mouthW * 1.15, 0.05) * sst(0.5, 0.8, dz); const r2 = clamp(reg - lipGap * 1.2); return o.beard * r2 * (0.95 + 0.05 * Math.sin(dx * 25)) + (y < my2 - 0.25 ? o.beard * 0.6 * sst(my2 - 0.25, -1.05, y) * sst(0, 0.5, dz) : 0) - 0.03 * (1 - clamp(r2 * 4)); };
      const bg = sh.build(inf, (cx, cy, cz, a, b, c) => Math.max(a, b, c) > 0.006, (x, y, z) => hcol.clone().multiplyScalar(0.9 + 0.1 * Math.sin(x * 30)), false);
      const bm = new THREE.Mesh(bg, hairMat(0xffffff, { vc: true })); bm.castShadow = true; head.add(bm); morphs.push(bm); }
    if (o.stache) { for (const sx of [-1, 1]) { const y0 = P.mouthY + 0.07; const pts = [[0.01, y0, 0], [0.12, y0 - 0.005, 0], [0.24, y0 - 0.04, 0], [0.31, y0 + 0.02, 0], [0.29, y0 + 0.1, 0]].map(([x, y]) => V3(sx * x, y, sh.surf(sx * Math.min(x, 0.24), y) + 0.03 - Math.max(0, x - 0.22) * 0.5));
        const m = new THREE.Mesh(tube(pts, t => o.stache * (0.55 + Math.sin(Math.min(1, t * 1.3) * PI) * 0.7) * (1 - t * 0.6), 10, 30), hairMat(o.hair)); m.castShadow = true; head.add(m); } }
    head.userData = { P, sh, face, eyes, brows, morphs, cav, tongue, teethU, teethL, fangs, mz, my };
    // face controls
    head.setFace = (t, f = {}) => { const open = clamp(f.open || 0) * (C.softMouth ? 0.4 : 1), sm = f.smile || 0, sn = f.snarl || 0;
      morphs.forEach(m => { m.morphTargetInfluences[0] = open; m.morphTargetInfluences[1] = sm; m.morphTargetInfluences[2] = sn; });
      teethL.position.y = my - 0.06 - open * 0.17; teethU.position.z = tz - 0.05 * (1 - clamp(open * 3)); teethU.visible = teethL.visible = tongue.visible = open > 0.06 && !C.softMouth; teethL.position.z = tz - 0.05 * (1 - clamp(open * 3)); tongue.position.y = my - 0.13 - open * 0.12; cav.scale.y = 0.12 + open * 0.2;
      if (fangs) fangs.children.forEach(fg => { fg.position.y = my + (fg.userData.up > 0 ? -0.05 + sn * 0.03 : -0.12 - open * 0.2); });
      const blink = (((t + (o.seed || 0) * 1.7) % (o.blinkEvery || 3.6)) < 0.13) ? 1 : 0, cl = clamp(Math.max(f.close || 0, blink));
      const lu = lerp(-0.72 + (f.wide || 0) * -0.2 + (f.angry || 0) * 0.35 + (f.sad || 0) * 0.15, 1.5, cl), ll = lerp(0.72 - (f.squint || 0) * 0.4, 0.05, cl);
      eyes.forEach(e => e.set(f.look || [0, 0], lu, ll));
      brows.forEach((b, i) => { const s = i ? 1 : -1; b.position.y = b.userData.y0 + 0.035 * (f.brow || 0) - 0.03 * (f.angry || 0) + 0.02 * (f.sad || 0) + 0.02 * (f.wide || 0); b.rotation.z = s * (0.3 * (f.angry || 0) - 0.3 * (f.sad || 0)); });
      if (o.glowEyes) eyes.forEach(e => { e.userData.irisM.emissiveIntensity = 0.4 + (f.glow || 0) * 3; }); };
    head.setFace(0);
    return head;
  }

  // lion mane: hundreds of tapered locks bursting out around the face
  function makeMane(P, o) { const r = rng(o.seed || 9), geos = [], c1 = new THREE.Color(o.mane || 0xc8742a), c2 = new THREE.Color(o.maneTip || 0x6a2a10), c0 = new THREE.Color(o.maneRoot || 0xe8b060);
    for (let i = 0; i < (o.locks || 760); i++) { const th = r() * TAU, ph = Math.acos(1 - 2 * r()); const d = V3(Math.sin(ph) * Math.cos(th), Math.cos(ph), Math.sin(ph) * Math.sin(th));
      if (d.z > 0.62 && d.y > -0.8) continue;                        // keep the face clear
      const ruff = d.z > 0.2 ? 1 : 0, st = V3(d.x * P.sx * 0.92, d.y * P.sy * 0.95, d.z * P.sz * 0.8 - (ruff ? 0.1 : 0)), len = (ruff ? 0.35 + r() * 0.35 : 0.6 + r() * 0.75) + (d.y < -0.3 ? 0.35 : 0);
      const out = V3(d.x, d.y * 0.7 - 0.35, Math.min(d.z, 0.2) - 0.25).normalize(); const cu = (r() - 0.5) * 0.6, curl = V3(-d.y, d.x, 0).multiplyScalar((r() - 0.5) * 0.35);
      const pts = [st, st.clone().addScaledVector(d, len * 0.35), st.clone().addScaledVector(d, len * 0.5).addScaledVector(out, len * 0.3).add(curl), st.clone().addScaledVector(d, len * 0.5).addScaledVector(out, len * 0.65).addScaledVector(curl, 2).add(V3(cu * 0.2, -0.08, 0)),
        st.clone().addScaledVector(d, len * 0.45).addScaledVector(out, len * 0.85).addScaledVector(curl, 1.2).add(V3(cu * 0.3, -0.05 - r() * 0.15, 0))];
      const w = (ruff ? 0.08 : 0.1) + r() * 0.05;
      const g = tube(pts, t => w * Math.pow(1 - t, 0.9) * (0.55 + 0.45 * Math.sin(Math.min(1, t * 2.5 + 0.2) * PI / 2)) + 0.004, 7, 14);
      const shade = 0.8 + r() * 0.35; paint(g, (x, y, z) => { const dd = Math.hypot(x - st.x, y - st.y, z - st.z) / len; return c0.clone().lerp(c1, sst(0, 0.45, dd)).lerp(c2, sst(0.55, 1.05, dd)).multiplyScalar(shade); }); geos.push(g); }
    const m = new THREE.Mesh(merge(geos), hairMat(0xffffff, { vc: true, m: { bumpScale: 1.4, roughness: 0.55 } })); m.castShadow = true; return m; }

  // body + joint rig. o: dims + colours. Joints: hips > spine > chest > neck > head ; chest > shL/shR > elL/elR > wrL/wrR ; hips > hipL/hipR > knL/knR > anL/anR
  function hero(o) {
    o = Object.assign({ skin: 0xc08860, hair: 0x120c08, h: 2.6 }, o);
    const d = Object.assign({ thigh: 0.6, shin: 0.55, ankle: 0.09, torso: 0.86, neck: 0.1, headR: 0.24, shW: 0.46, hipW: 0.15, ua: 0.44, fa: 0.4, hand: 0.19, armR: 0.085, legR: 0.12, chestW: 0.42, chestD: 0.28, waist: 0.68, belly: 0 }, o.dims || {});
    const root = new THREE.Group(); S.add(root); const J = {};
    const skin = skinMat(o.skin), cl = o.dhotiMat || silk(o.dhoti || 0xe8b030, { accent: o.dhotiAccent, border: o.dhotiBorder, seed: (o.seed || 1) + 3, rep: [2, 1] });
    const G = (name, parent, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); J[name] = g; return g; };
    const hipsY = d.thigh + d.shin + d.ankle;
    const hips = G('hips', root, 0, hipsY, 0), spine = G('spine', hips, 0, 0.02, 0), chest = G('chest', spine, 0, d.torso * 0.42, 0);
    const neck = G('neck', chest, 0, d.torso * 0.58, -0.01), headJ = G('head', neck, 0, d.neck, 0.0);
    // torso: sculpted (V taper, pecs, belly); from pelvis (chest-local y=-0.42 torso) to shoulders
    { const g = new THREE.SphereGeometry(1, 64, 48), p = g.attributes.position, v = V3(0, 0, 0);
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); let { x, y, z } = v; const t = (y + 1) / 2; // 0 pelvis .. 1 shoulders
        const wprof = lerp(d.waist, 1, sst(0.2, 0.85, t)) * (1 - 0.25 * sst(0.9, 1, t)); x *= d.chestW * wprof; z *= d.chestD * lerp(0.85, 1, sst(0.3, 0.8, t)) * (1 - 0.3 * sst(0.92, 1, t));
        if (v.z > 0) { z += d.chestD * 0.18 * gs(Math.abs(v.x) - 0.45, t - 0.7, 0.35, 0.14) * (o.pecs ?? 1); z += d.chestD * d.belly * gs(v.x, t - 0.3, 0.6, 0.25); }
        y = (y * 0.5 + 0.5) * d.torso * 1.05 - d.torso * 0.46; p.setXYZ(i, x, y, z); }
      g.computeVertexNormals(); const tm = new THREE.Mesh(g, o.torsoMat || skin); chest.add(tm); tm.position.y = -d.torso * 0.02; J.torsoMesh = tm; }
    const nm = new THREE.Mesh(limb(d.neck + 0.08, t => d.headR * 0.42 * (1 + 0.15 * t), 10, 24), skin); nm.position.y = d.neck + 0.04; neck.add(nm);
    const head = makeHead(o); head.scale.setScalar(d.headR); head.position.y = d.headR * 0.9; headJ.add(head);
    if (o.lion) { const mane = makeMane(head.userData.P, o); head.add(mane); head.userData.mane = mane; }
    // arms
    const hands = {};
    for (const [s, sx] of [['L', 1], ['R', -1]]) {
      const sh = G('sh' + s, chest, sx * d.shW, d.torso * 0.5, -0.02);
      const ball = new THREE.Mesh(new THREE.SphereGeometry(d.armR * 1.22, 28, 20), o.torsoMat || skin); ball.scale.set(1.0, 1.3, 1.0); ball.position.set(sx * d.armR * 0.1, -d.armR * 0.55, 0); sh.add(ball);
      sh.add(new THREE.Mesh(limb(d.ua, t => d.armR * (1.25 - 0.25 * t + 0.25 * gs(t - 0.4, 0, 0.25, 1) * (o.muscle ?? 1)), 20, 24), skin));
      const el = G('el' + s, sh, 0, -d.ua, 0); el.add(new THREE.Mesh(new THREE.SphereGeometry(d.armR * 0.95, 20, 14), skin));
      el.add(new THREE.Mesh(limb(d.fa, t => d.armR * (1.0 + 0.15 * gs(t - 0.25, 0, 0.25, 1) - 0.3 * t), 20, 24), skin));
      const wr = G('wr' + s, el, 0, -d.fa, 0);
      // hand: palm + 4 two-joint fingers + thumb; palm faces the body (x)
      const hs = d.hand, palm = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 18), skin); palm.scale.set(hs * 0.2, hs * 0.48, hs * 0.42); palm.position.y = -hs * 0.38; wr.add(palm);
      const fingers = [];
      for (let k = 0; k < 4; k++) { const fz = (1.5 - k) * hs * 0.21, fl = hs * (k === 1 || k === 2 ? 0.5 : 0.42) * (k === 3 ? 0.85 : 1); const f1 = new THREE.Group(); f1.position.set(0, -hs * 0.78, fz); wr.add(f1);
        f1.add(new THREE.Mesh(limb(fl * 0.55, t => hs * 0.085 * (1 - t * 0.15), 8, 12), skin)); const f2 = new THREE.Group(); f2.position.y = -fl * 0.55; f1.add(f2); f2.add(new THREE.Mesh(limb(fl * 0.45, t => hs * 0.075 * (1 - t * 0.2), 8, 12), skin));
        if (o.claws) { const cw = new THREE.Mesh(new THREE.ConeGeometry(hs * 0.06, hs * 0.3, 10), new THREE.MeshPhysicalMaterial({ color: 0xfaf2dc, roughness: 0.15, clearcoat: 1 })); cw.position.y = -fl * 0.45 - hs * 0.12; cw.rotation.x = PI; cw.rotation.z = sx * 0.3; f2.add(cw); fingers.claws = (fingers.claws || []).concat(cw); }
        fingers.push([f1, f2]); }
      const th = new THREE.Group(); th.position.set(-sx * hs * 0.05, -hs * 0.3, hs * 0.36); th.rotation.set(-0.5, 0, sx * 0.5); wr.add(th); th.add(new THREE.Mesh(limb(hs * 0.42, t => hs * 0.09 * (1 - t * 0.2), 8, 12), skin));
      hands[s] = { wr, fingers, th, sx };
      if (o.armlets) { const ar = new THREE.Mesh(new THREE.TorusGeometry(d.armR * 1.15, d.armR * 0.18, 10, 32), GOLD); ar.rotation.x = PI / 2; ar.position.y = -d.ua * 0.28; sh.add(ar); const gm = new THREE.Mesh(new THREE.SphereGeometry(d.armR * 0.25, 12, 10), RUBY); gm.position.set(sx * d.armR * 1.2, -d.ua * 0.28, 0); sh.add(gm);
        for (const yy of [0.82, 0.9]) { const b = new THREE.Mesh(new THREE.TorusGeometry(d.armR * 0.82, d.armR * 0.12, 8, 28), GOLD); b.rotation.x = PI / 2; b.position.y = -d.fa * yy; el.add(b); } }
    }
    // legs (dhoti cloth over thighs + shins, skin feet)
    for (const [s, sx] of [['L', 1], ['R', -1]]) {
      const hp = G('hip' + s, hips, sx * d.hipW, 0, 0); hp.add(new THREE.Mesh(limb(d.thigh, t => d.legR * (1.45 - 0.25 * t), 16, 28), cl));
      const kn = G('kn' + s, hp, 0, -d.thigh, 0); kn.add(new THREE.Mesh(new THREE.SphereGeometry(d.legR * 1.12, 20, 14), cl));
      kn.add(new THREE.Mesh(limb(d.shin * 0.82, t => d.legR * (1.15 + 0.15 * t), 16, 28), cl));
      const sk = new THREE.Mesh(limb(d.shin * 0.3, t => d.legR * (0.62 - 0.1 * t), 8, 18), skin); sk.position.y = -d.shin * 0.72; kn.add(sk);
      const an = G('an' + s, kn, 0, -d.shin, 0); const ft = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), skin); ft.scale.set(d.legR * 0.62, d.ankle * 0.6, d.legR * 1.5); ft.position.set(0, -d.ankle * 0.45, d.legR * 0.7); an.add(ft);
      if (o.anklets) { const a = new THREE.Mesh(new THREE.TorusGeometry(d.legR * 0.6, d.legR * 0.1, 8, 24), GOLD); a.rotation.x = PI / 2; a.position.y = -d.shin * 0.86; kn.add(a); } }
    // waist wrap with folds + front pleat
    { const g = new THREE.CylinderGeometry(1, 1, 1, 48, 8, true), p = g.attributes.position, v = V3(0, 0, 0); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const a = Math.atan2(v.z, v.x), fold = 1 + 0.04 * Math.sin(a * 11) * (0.5 - v.y);
        const rr = lerp(1.15, 1.0, v.y + 0.5) * fold; p.setXYZ(i, v.x * d.chestW * d.waist * rr * 1.05, v.y * 0.42, v.z * d.chestD * 0.95 * rr); } g.computeVertexNormals();
      const wm = new THREE.Mesh(g, cl); wm.position.y = -0.08; hips.add(wm);
      const belt = new THREE.Mesh(new THREE.TorusGeometry(1, 0.05, 10, 48), o.beltMat || GOLD); belt.rotation.x = PI / 2; belt.scale.set(d.chestW * d.waist * 1.04, d.chestD * 0.98, 1); belt.position.y = 0.13; hips.add(belt);
      const pl = new THREE.PlaneGeometry(0.22, 0.8, 8, 16), pp = pl.attributes.position; for (let i = 0; i < pp.count; i++) pp.setZ(i, Math.sin(pp.getX(i) * 60) * 0.015); pl.computeVertexNormals();
      const pm = new THREE.Mesh(pl, cl); pm.position.set(0, -0.35, d.chestD * 1.02); pm.scale.setScalar(d.chestW / 0.42); hips.add(pm); J.pleat = pm; }
    // jewellery
    if (o.necklace) { for (const [k, rr] of [[0, 1.0], [1, 1.18]]) { const pts = Array.from({ length: 25 }, (_, i) => { const a = -PI * 0.92 + i / 24 * PI * 0.84 + PI * 0.04; return V3(Math.cos(a) * d.chestW * 0.62 * rr, d.torso * 0.5 - 0.04 - Math.sin(-a) * 0.0 - (1 - Math.abs(Math.cos(a))) * 0.16 * rr, -Math.sin(a) * d.chestD * 1.05 + 0.02); });
        const js = d.chestW / 0.48; const nk = new THREE.Mesh(tube(pts, 0.018 * (k ? 1.2 : 1) * js, 8, 48), GOLD); chest.add(nk); const pd = new THREE.Mesh(new THREE.SphereGeometry(0.035 * (k + 1) * js, 14, 10), k ? EMER : RUBY); pd.position.copy(pts[12]).add(V3(0, -0.03, 0.02)); chest.add(pd); } }
    if (o.thread) { const pts = [V3(d.chestW * 0.55, d.torso * 0.5, 0), V3(0.05, d.torso * 0.12, d.chestD * 1.02), V3(-d.chestW * 0.72, -d.torso * 0.3, d.chestD * 0.4), V3(-d.chestW * 0.6, -d.torso * 0.25, -d.chestD * 0.8), V3(0, d.torso * 0.2, -d.chestD * 1.02), V3(d.chestW * 0.55, d.torso * 0.5, 0)];
      chest.add(new THREE.Mesh(tube(pts, 0.008, 6, 80, true), mat(0xf6f0e0))); }
    if (o.shawl) { const sm = silk(o.shawl, { seed: (o.seed || 1) + 9, border: o.shawlBorder || '#7a1020', rep: [1, 2] });
      const pts = [V3(-d.chestW * 0.75, -d.torso * 0.5, d.chestD * 0.55), V3(-d.chestW * 0.7, d.torso * 0.15, d.chestD * 0.75), V3(-d.chestW * 0.62, d.torso * 0.52, d.chestD * 0.25), V3(0, d.torso * 0.58, -d.chestD * 0.95), V3(d.chestW * 0.7, d.torso * 0.5, -0.0), V3(d.chestW * 0.9, d.torso * 0.1, d.chestD * 0.6), V3(d.chestW * 0.85, -d.torso * 0.6, d.chestD * 0.6)];
      const g = tube(pts, t => 0.03 + 0.02 * Math.sin(t * PI), 12, 70); const sp = g.attributes.position; for (let i = 0; i < sp.count; i++) sp.setY(i, sp.getY(i)); const shm = new THREE.Mesh(g, sm); shm.scale.set(1, 1, 1); chest.add(shm);
      const band = new THREE.Mesh(tube(pts, t => 0.08 * (0.8 + 0.2 * Math.sin(t * 9)), 4, 70), sm); band.scale.set(1.0, 1, 1); chest.add(band); }
    if (o.crown) head.add(makeCrown(o, head.userData.P));
    if (o.mace) { const m = makeMace(o.maceCol); m.position.set(0, -d.hand * 0.55, 0); hands.R.wr.add(m); J.mace = m; m.visible = false; }
    shadowAll(root);
    const M = { root, J, head, hands, d, o, hipsY, pose: {} };
    M.apply = (p, t = 0) => { // p: joint -> [x,y,z]; plus face, fingers
      for (const k in J) if (J[k].isGroup && k !== 'hips') J[k].rotation.set(0, 0, 0);
      J.hips.rotation.set(0, 0, 0); J.hips.position.y = hipsY + (p.drop || 0);
      for (const k in p) { const j = J[k]; if (j && Array.isArray(p[k])) j.rotation.set(p[k][0], p[k][1], p[k][2]); }
      const br = Math.sin(t * 1.6 + (o.seed || 0)) * 0.012 * (p.breathe ?? 1); J.chest.scale.set(1 + br * 0.5, 1 + br, 1 + br); J.chest.rotation.x += br * 0.5;
      for (const s of ['L', 'R']) { const h = hands[s], c = p['curl' + s] ?? 0.25; h.fingers.forEach(([a, b], k) => { a.rotation.set(0, 0, -h.sx * c * (1 + k * 0.08)); b.rotation.set(0, 0, -h.sx * c * 1.2); }); h.th.rotation.z = h.sx * (0.5 + c * 0.4); }
      head.setFace(t, p.face || {});
    };
    heroes.push(M); return M;
  }
  function makeCrown(o, P) { const g = new THREE.Group(), s = o.crownScale || 1;
    const prof = o.crown === 'tall' ? [[0.86, 0], [0.88, 0.1], [0.84, 0.25], [0.8, 0.3], [0.74, 0.55], [0.6, 0.85], [0.42, 1.15], [0.25, 1.4], [0.12, 1.6], [0.05, 1.75], [0, 1.8]] : [[0.86, 0], [0.88, 0.1], [0.84, 0.25], [0.6, 0.45], [0.3, 0.6], [0, 0.65]];
    const c = new THREE.Mesh(lathe(prof, 64), GOLD); c.scale.set(P.sx, 1, P.sz); g.add(c);
    for (const [y, r] of [[0.05, 0.9], [0.25, 0.86], ...(o.crown === 'tall' ? [[0.7, 0.67], [1.05, 0.48], [1.38, 0.27]] : [])]) { const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.03, 10, 64), GOLD2); ring.rotation.x = PI / 2; ring.scale.set(P.sx, P.sz, 1); ring.position.y = y; g.add(ring);
      for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; const b = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), i % 3 ? PEARL : RUBY); b.position.set(Math.sin(a) * r * P.sx * 1.03, y, Math.cos(a) * r * P.sz * 1.03); g.add(b); } }
    const crest = new THREE.Shape(); crest.moveTo(-0.35, 0); crest.bezierCurveTo(-0.35, 0.3, -0.1, 0.45, 0, 0.7); crest.bezierCurveTo(0.1, 0.45, 0.35, 0.3, 0.35, 0); crest.lineTo(-0.35, 0);
    const cr = new THREE.Mesh(new THREE.ExtrudeGeometry(crest, { depth: 0.04, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 3 }), GOLD); cr.position.set(0, 0.15, P.sz * 0.86); cr.rotation.x = -0.2; g.add(cr);
    const gm = new THREE.Mesh(new THREE.SphereGeometry(0.1, 20, 14), o.gemMat || EMER); gm.scale.z = 0.6; gm.position.set(0, 0.38, P.sz * 0.86 + 0.02); g.add(gm);
    const fin = new THREE.Mesh(new THREE.SphereGeometry(0.08, 16, 12), GOLD); fin.position.y = o.crown === 'tall' ? 1.85 : 0.68; g.add(fin);
    g.position.y = P.eyeY + P.eyeR + 0.28; g.scale.setScalar(1.06 * s); shadowAll(g); return g; }
  function makeMace(col = 0xf0b445) { const g = new THREE.Group(); const m = col === 0xf0b445 ? GOLD : mat(col, { metalness: 1, roughness: 0.3 });
    const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 1.5, 16), m); sh.position.y = -0.55; g.add(sh);
    const hd = new THREE.Mesh(new THREE.SphereGeometry(0.24, 32, 24), m); hd.position.y = -1.35; g.add(hd);
    for (let i = 0; i < 8; i++) { const rib = new THREE.Mesh(new THREE.SphereGeometry(0.26, 20, 14, 0, 0.3), GOLD2); rib.rotation.y = i / 8 * TAU; rib.position.y = -1.35; g.add(rib); }
    const sp = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.22, 12), m); sp.position.y = -1.65; sp.rotation.x = PI; g.add(sp);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.02, 8, 20), GOLD2); ring.rotation.x = PI / 2; ring.position.y = -1.08; g.add(ring); shadowAll(g); return g; }

  // ================================================================ HUMAN v2: one smooth skinned body (SDF -> surface nets -> bone weights)
  // Maddy 29 Nov 2026 reference ("The Brother Who Never Knew"): adult proportions, continuous anatomy, natural faces, baggy dhoti pants.
  const sdRC = (px, py, pz, a, b, r1, r2) => { // round cone a->b (iq)
    const bax = b[0] - a[0], bay = b[1] - a[1], baz = b[2] - a[2], l2 = bax * bax + bay * bay + baz * baz, rr = r1 - r2, a2 = l2 - rr * rr, il2 = 1 / l2;
    const pax = px - a[0], pay = py - a[1], paz = pz - a[2], y = pax * bax + pay * bay + paz * baz, z = y - l2;
    const qx = pax * l2 - bax * y, qy = pay * l2 - bay * y, qz = paz * l2 - baz * y, x2 = qx * qx + qy * qy + qz * qz, y2 = y * y * l2, z2 = z * z * l2, k = Math.sign(rr) * rr * rr * x2;
    if (Math.sign(z) * a2 * z2 > k) return Math.sqrt(x2 + z2) * il2 - r2;
    if (Math.sign(y) * a2 * y2 < k) return Math.sqrt(x2 + y2) * il2 - r1;
    return (Math.sqrt(x2 * a2 * il2) + y * rr) * il2 - r1; };
  const sdEl = (px, py, pz, c, r) => { const x = (px - c[0]) / r[0], y = (py - c[1]) / r[1], z = (pz - c[2]) / r[2]; const k0 = Math.sqrt(x * x + y * y + z * z); const k1 = Math.sqrt(x * x / (r[0] * r[0]) + y * y / (r[1] * r[1]) + z * z / (r[2] * r[2])); return k0 * (k0 - 1) / Math.max(k1, 1e-6); };
  const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
  // prims: [{f:(x,y,z)=>d, bone, k}]
  const field = prims => (x, y, z) => { let d = 1e9; for (const p of prims) { const v = p.f(x, y, z); d = d > 1e8 ? v : smin(d, v, p.k ?? 0.03); } return d; };
  function surfaceNets(sdf, lo, hi, h) {
    const nx = Math.ceil((hi[0] - lo[0]) / h) + 1, ny = Math.ceil((hi[1] - lo[1]) / h) + 1, nz = Math.ceil((hi[2] - lo[2]) / h) + 1;
    const V = new Float32Array(nx * ny * nz), id = (i, j, k) => i + nx * (j + ny * k);
    for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) V[id(i, j, k)] = sdf(lo[0] + i * h, lo[1] + j * h, lo[2] + k * h);
    const cv = new Int32Array((nx - 1) * (ny - 1) * (nz - 1)).fill(-1), cid = (i, j, k) => i + (nx - 1) * (j + (ny - 1) * k), pos = [], idx = [];
    const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], co = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]];
    const c8 = new Float32Array(8);
    for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { let m = 0; for (let q = 0; q < 8; q++) { c8[q] = V[id(i + co[q][0], j + co[q][1], k + co[q][2])]; if (c8[q] < 0) m |= 1 << q; } if (m === 0 || m === 255) continue;
      let sx = 0, sy = 0, sz = 0, n = 0; for (const [a, b] of E) { if ((c8[a] < 0) === (c8[b] < 0)) continue; const t = c8[a] / (c8[a] - c8[b]); sx += co[a][0] + (co[b][0] - co[a][0]) * t; sy += co[a][1] + (co[b][1] - co[a][1]) * t; sz += co[a][2] + (co[b][2] - co[a][2]) * t; n++; }
      cv[cid(i, j, k)] = pos.length / 3; pos.push(lo[0] + (i + sx / n) * h, lo[1] + (j + sy / n) * h, lo[2] + (k + sz / n) * h); }
    const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (flip) idx.push(a, b, c, a, c, d); else idx.push(a, c, b, a, d, c); };
    for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = V[id(i, j, k)] < 0, b = V[id(i + 1, j, k)] < 0; if (a === b) continue; quad(cv[cid(i, j - 1, k - 1)], cv[cid(i, j, k - 1)], cv[cid(i, j, k)], cv[cid(i, j - 1, k)], a); }
    for (let k = 1; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const a = V[id(i, j, k)] < 0, b = V[id(i, j + 1, k)] < 0; if (a === b) continue; quad(cv[cid(i - 1, j, k - 1)], cv[cid(i - 1, j, k)], cv[cid(i, j, k)], cv[cid(i, j, k - 1)], a); }
    for (let k = 0; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const a = V[id(i, j, k)] < 0, b = V[id(i, j, k + 1)] < 0; if (a === b) continue; quad(cv[cid(i - 1, j - 1, k)], cv[cid(i, j - 1, k)], cv[cid(i, j, k)], cv[cid(i - 1, j, k)], a); }
    return { pos, idx }; }
  // build a skinned mesh from primitives (each tagged with a bone index)
  function skinnedFromPrims(prims, bones, mat, h = 0.0095, uvMode = null) {
    const sdf = field(prims); let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    prims.forEach(p => { for (let a = 0; a < 3; a++) { lo[a] = Math.min(lo[a], p.bb[0][a] - 0.04); hi[a] = Math.max(hi[a], p.bb[1][a] + 0.04); } });
    const { pos, idx } = surfaceNets(sdf, lo, hi, h); const n = pos.length / 3;
    // relax (one Laplacian pass, projected back toward the surface) for smoother skin
    const nrm = new Float32Array(n * 3), e = h * 0.5;
    for (let i = 0; i < n; i++) { const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2]; let gx = sdf(x + e, y, z) - sdf(x - e, y, z), gy = sdf(x, y + e, z) - sdf(x, y - e, z), gz = sdf(x, y, z + e) - sdf(x, y, z - e); const l = Math.hypot(gx, gy, gz) || 1; gx /= l; gy /= l; gz /= l;
      const d = sdf(x, y, z); pos[i * 3] = x - gx * d; pos[i * 3 + 1] = y - gy * d; pos[i * 3 + 2] = z - gz * d; nrm[i * 3] = gx; nrm[i * 3 + 1] = gy; nrm[i * 3 + 2] = gz; }
    const si = new Uint16Array(n * 4), sw = new Float32Array(n * 4), acc = new Float32Array(bones.length);
    for (let i = 0; i < n; i++) { acc.fill(0); const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2];
      for (const p of prims) { const d = p.f(x, y, z); acc[p.bone] += Math.exp(-Math.max(0, d) / (p.soft || 0.018)); }
      const ord = [...acc.keys()].sort((a, b) => acc[b] - acc[a]).slice(0, 4); let s = 0; ord.forEach(b => { s += acc[b]; });
      ord.forEach((b, q) => { si[i * 4 + q] = b; sw[i * 4 + q] = s > 0 ? acc[b] / s : (q ? 0 : 1); }); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3)); g.setIndex(idx);
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
    if (uvMode) { const uv = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2], ax = Math.abs(nrm[i * 3]), az = Math.abs(nrm[i * 3 + 2]); uv[i * 2] = (ax > az ? z : x) * uvMode; uv[i * 2 + 1] = y * uvMode; } g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); }
    const m = new THREE.SkinnedMesh(g, mat); m.frustumCulled = false; m.castShadow = true; m.receiveShadow = true; return m; }
  const ADULT = { hipY: 0.98, thigh: 0.45, shin: 0.43, torso: 0.5, neck: 0.1, headR: 0.118, shW: 0.205, hipW: 0.095, ua: 0.3, fa: 0.265, hand: 0.19, chestW: 0.175, chestD: 0.115, waistW: 0.14, armR: 0.046, legR: 0.075, muscle: 1, belly: 0, neckR: 0.056 };
  const CHILD = { hipY: 0.53, thigh: 0.24, shin: 0.23, torso: 0.3, neck: 0.05, headR: 0.112, shW: 0.115, hipW: 0.062, ua: 0.165, fa: 0.145, hand: 0.11, chestW: 0.11, chestD: 0.08, waistW: 0.1, armR: 0.03, legR: 0.045, muscle: 0.3, belly: 0.012, neckR: 0.034 };
  function human(o) {
    o = Object.assign({ skin: 0xc08860, hair: 0x120c08, height: 1.8, shape: 'adult' }, o);
    const d = Object.assign({}, o.child ? CHILD : ADULT, o.dims || {});
    const root = new THREE.Group(); S.add(root); const J = {}, bones = [], bi = {};
    const B = (name, parent, x, y, z, rz = 0) => { const b = new THREE.Bone(); b.name = name; b.position.set(x, y, z); b.rotation.z = rz; (parent || root).add(b); J[name] = b; bi[name] = bones.length; bones.push(b); return b; };
    const hips = B('hips', null, 0, d.hipY, 0), spine = B('spine', hips, 0, 0.02, 0), chest = B('chest', spine, 0, d.torso * 0.42, 0), neck = B('neck', chest, 0, d.torso * 0.56, -0.01), head = B('head', neck, 0, d.neck, 0.01);
    const ABD = 0.5;
    for (const [s, sx] of [['L', 1], ['R', -1]]) { const sh = B('sh' + s, chest, sx * d.shW, d.torso * 0.47, -0.012, sx * ABD); const el = B('el' + s, sh, 0, -d.ua, 0); B('wr' + s, el, 0, -d.fa, 0);
      const hp = B('hip' + s, hips, sx * d.hipW, -0.02, 0, sx * 0.05); const kn = B('kn' + s, hp, 0, -d.thigh, 0); B('an' + s, kn, 0, -d.shin, 0); }
    root.updateMatrixWorld(true); const W = n => J[n].getWorldPosition(V3(0, 0, 0)).toArray(), along = (a, b, t) => { const A = W(a), Bv = W(b); return A.map((v, i) => v + (Bv[i] - v) * t); };
    const P = [], mu = d.muscle;
    const bbS = (c, r) => [[c[0] - r, c[1] - r, c[2] - r], [c[0] + r, c[1] + r, c[2] + r]];
    const el = (bone, c, r, k = 0.03, soft) => P.push({ f: (x, y, z) => sdEl(x, y, z, c, r), bone: bi[bone], k, soft, bb: bbS(c, Math.max(...r)) });
    const rc = (bone, a, b, r1, r2, k = 0.03, soft) => P.push({ f: (x, y, z) => sdRC(x, y, z, a, b, r1, r2), bone: bi[bone], k, soft, bb: [[Math.min(a[0], b[0]) - r1, Math.min(a[1], b[1]) - r1, Math.min(a[2], b[2]) - r1], [Math.max(a[0], b[0]) + r1, Math.max(a[1], b[1]) + r1, Math.max(a[2], b[2]) + r1]] });
    const hy = d.hipY, cw = d.chestW, cd = d.chestD, T = d.torso;
    // torso
    el('hips', [0, hy + 0.03, -0.005], [d.waistW * 1.12, 0.1, cd * 0.92], 0.05); for (const sx of [-1, 1]) el('hips', [sx * d.hipW * 0.75, hy - 0.02, -cd * 0.45], [d.hipW * 0.95, d.legR * 1.15, d.legR * 1.05], 0.05);
    el('spine', [0, hy + T * 0.32, 0.008 + d.belly], [d.waistW * 1.02, T * 0.22, cd * 0.86 + d.belly], 0.06);
    el('chest', [0, hy + T * 0.68, 0], [cw, T * 0.3, cd], 0.06);
    for (const sx of [-1, 1]) { el('chest', [sx * cw * 0.45, hy + T * 0.76, cd * 0.55], [cw * 0.52, T * 0.12 * (0.7 + 0.3 * mu), cd * 0.42 * (0.6 + 0.4 * mu)], 0.04);   // pecs
      el('chest', [sx * cw * 0.7, hy + T * 0.6, -cd * 0.2], [cw * 0.42, T * 0.24, cd * 0.55], 0.05);                                                          // lats
      el('chest', [sx * d.shW * 0.5, hy + T * 0.95, -cd * 0.25], [d.shW * 0.55, T * 0.07, cd * 0.45], 0.04);                                                 // trapezius
      if (mu > 0.6) el('spine', [sx * d.waistW * 0.35, hy + T * 0.35, cd * 0.78], [d.waistW * 0.3, T * 0.18, cd * 0.12], 0.03); }                            // abs
    rc('neck', [0, hy + T * 0.9, -0.01], [0, hy + T + d.neck + 0.06, 0.0], d.neckR * 1.1, d.neckR, 0.04);
    // arms
    for (const s of ['L', 'R']) { const sh = W('sh' + s), elb = W('el' + s), wr = W('wr' + s);
      el('sh' + s, along('sh' + s, 'el' + s, 0.1), [d.armR * 1.55, d.armR * 1.7, d.armR * 1.45], 0.045);                 // deltoid
      rc('sh' + s, along('sh' + s, 'el' + s, 0.08), elb, d.armR * 1.12, d.armR * 0.82, 0.03);
      el('sh' + s, along('sh' + s, 'el' + s, 0.48).map((v, i) => v + [0, 0, d.armR * 0.35][i]), [d.armR * 0.75, d.ua * 0.24, d.armR * 0.75 * (0.7 + 0.3 * mu)], 0.03); // biceps
      rc('el' + s, elb, wr, d.armR * 0.9, d.armR * 0.6, 0.025);
      el('el' + s, along('el' + s, 'wr' + s, 0.22), [d.armR * 0.95, d.fa * 0.25, d.armR * 0.85], 0.03);                // forearm bulge
    }
    // legs + feet
    for (const s of ['L', 'R']) { const kn = W('kn' + s), an = W('an' + s), hp = W('hip' + s);
      rc('hip' + s, hp, kn, d.legR * 1.2, d.legR * 0.72, 0.05); rc('kn' + s, kn, an, d.legR * 0.7, d.legR * 0.42, 0.03);
      el('kn' + s, along('kn' + s, 'an' + s, 0.3).map((v, i) => v + [0, 0, -d.legR * 0.25][i]), [d.legR * 0.62, d.shin * 0.22, d.legR * 0.6], 0.03);        // calf
      const ft = [an[0], an[1] - d.legR * 0.55, an[2] + d.legR * 1.6]; rc('an' + s, [an[0], an[1] - d.legR * 0.35, an[2] - d.legR * 0.25], ft, d.legR * 0.42, d.legR * 0.36, 0.035);
      el('an' + s, [ft[0], ft[1] - d.legR * 0.08, ft[2] + d.legR * 0.2], [d.legR * 0.48, d.legR * 0.26, d.legR * 0.42], 0.02); }
    const skin = skinMat(o.skin, { roughness: 0.55, sheen: 0.25, clearcoat: 0.05 });
    const body = skinnedFromPrims(P, bones, o.torsoMat || skin, o.child ? 0.0065 : 0.0095); root.add(body);
    // dhoti pants: baggy, gathered at the ankle
    const Q = []; const pel = (bone, c, r, k = 0.05) => Q.push({ f: (x, y, z) => sdEl(x, y, z, c, r), bone: bi[bone], k, bb: bbS(c, Math.max(...r)) });
    const prc = (bone, a, b, r1, r2, k = 0.05) => Q.push({ f: (x, y, z) => sdRC(x, y, z, a, b, r1, r2), bone: bi[bone], k, bb: [[Math.min(a[0], b[0]) - r1, Math.min(a[1], b[1]) - r1, Math.min(a[2], b[2]) - r1], [Math.max(a[0], b[0]) + r1, Math.max(a[1], b[1]) + r1, Math.max(a[2], b[2]) + r1]] });
    const bag = o.baggy ?? 1.0;
    pel('hips', [0, hy + 0.02, 0], [d.waistW * 1.25, 0.12, cd * 1.08], 0.06); for (const sx of [-1, 1]) pel('hips', [sx * d.hipW * 0.75, hy - 0.02, -cd * 0.5], [d.hipW * 1.1, d.legR * 1.35, d.legR * 1.25], 0.06);
    for (const s of ['L', 'R']) { const kn = W('kn' + s), an = W('an' + s), hp = W('hip' + s); prc('hip' + s, hp, kn, d.legR * 1.55 * bag, d.legR * 1.25 * bag, 0.07);
      pel('kn' + s, along('kn' + s, 'an' + s, 0.45), [d.legR * 1.3 * bag, d.shin * 0.38, d.legR * 1.3 * bag], 0.07);
      prc('kn' + s, kn, along('kn' + s, 'an' + s, 0.9), d.legR * 1.2 * bag, d.legR * 0.66, 0.06); }
    const pantsM = o.dhotiMat || silk(o.dhoti || 0xe8b030, { accent: o.dhotiAccent || '#c8781a', border: null, seed: (o.seed || 1) + 3, rep: [1, 1], m: { side: THREE.FrontSide } });
    const pants = skinnedFromPrims(Q, bones, pantsM, o.child ? 0.007 : 0.011, 3.0); root.add(pants);
    const skel = new THREE.Skeleton(bones); root.updateMatrixWorld(true); body.bind(skel); pants.bind(skel);
    // head
    const hd = makeHead(Object.assign({ blush: o.child ? 0.45 : 0.12 }, o, { shape: o.child ? 'child' : (o.lion ? 'lion' : 'adult') })); hd.scale.setScalar(d.headR); hd.position.set(0, d.headR * 0.92, 0.01); head.add(hd);
    if (o.lion) { const mane = makeMane(hd.userData.P, o); hd.add(mane); hd.userData.mane = mane; }
    if (o.crown) hd.add(makeCrown(o, hd.userData.P));
    if (o.longHair) { const r = rng((o.seed || 1) * 77), hm = hairMat(o.hair), geos = []; for (let i = 0; i < 26; i++) { const a = PI * (0.03 + 0.94 * i / 25); const x0 = Math.cos(a) * 0.74, z0 = -Math.sin(a) * 0.7 - 0.05; const len = o.longHair * (0.8 + r() * 0.4);
        geos.push(tube([[x0, 0.25, z0], [x0 * 1.12, -0.3, z0 * 1.15 - 0.05], [x0 * 1.05, -0.9, z0 * 1.1 - 0.1], [x0 * 0.95, -0.9 - len, z0 * 1.05 - 0.2]], t => 0.13 * (1 - t * 0.7), 8, 16)); }
      const lh = new THREE.Mesh(merge(geos), hairMat(0xffffff, { vc: false, m: { color: o.hair } })); lh.castShadow = true; hd.add(lh); }
    // hands (smooth palms + jointed fingers) on the wrist bones
    const hands = {};
    for (const [s, sx] of [['L', 1], ['R', -1]]) { const wr = J['wr' + s], hs = d.hand, hand = new THREE.Group(); wr.add(hand);
      const palm = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 18), skin); palm.scale.set(hs * 0.16, hs * 0.3, hs * 0.26); palm.position.y = -hs * 0.3; hand.add(palm);
      const wristM = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), skin); wristM.scale.set(d.armR * 0.55, d.armR * 0.9, d.armR * 0.7); hand.add(wristM);
      const fingers = []; for (let k = 0; k < 4; k++) { const fz = (1.5 - k) * hs * 0.13, fl = hs * (k === 1 ? 0.5 : k === 3 ? 0.38 : 0.46); const f1 = new THREE.Group(); f1.position.set(0, -hs * 0.55, fz); hand.add(f1);
        f1.add(new THREE.Mesh(limb(fl * 0.55, t => hs * 0.055 * (1 - t * 0.12), 8, 12), skin)); const f2 = new THREE.Group(); f2.position.y = -fl * 0.55; f1.add(f2); f2.add(new THREE.Mesh(limb(fl * 0.45, t => hs * 0.048 * (1 - t * 0.25), 8, 12), skin));
        if (o.claws) { const cw = new THREE.Mesh(new THREE.ConeGeometry(hs * 0.045, hs * 0.26, 10), new THREE.MeshPhysicalMaterial({ color: 0xfaf2dc, roughness: 0.15, clearcoat: 1 })); cw.position.y = -fl * 0.45 - hs * 0.1; cw.rotation.x = PI; f2.add(cw); fingers.claws = (fingers.claws || []).concat(cw); }
        fingers.push([f1, f2]); }
      const th = new THREE.Group(); th.position.set(-sx * hs * 0.04, -hs * 0.18, hs * 0.22); th.rotation.set(-0.5, 0, sx * 0.5); hand.add(th); th.add(new THREE.Mesh(limb(hs * 0.36, t => hs * 0.06 * (1 - t * 0.2), 8, 12), skin));
      hands[s] = { wr, fingers, th, sx };
      if (o.armlets) { const ar = new THREE.Mesh(new THREE.TorusGeometry(d.armR * 1.12, d.armR * 0.13, 10, 32), GOLD); ar.rotation.x = PI / 2; ar.position.y = -d.ua * 0.3; J['sh' + s].add(ar);
        const b = new THREE.Mesh(new THREE.TorusGeometry(d.armR * 0.7, d.armR * 0.1, 8, 28), GOLD); b.rotation.x = PI / 2; b.position.y = -d.fa * 0.9; J['el' + s].add(b); } }
    // waist sash (red) + hanging knot tails, upper cloth over the left shoulder, necklaces, sacred thread
    { const sashM = silk(o.sash || 0xb01818, { seed: 5, rep: [2, 1] }); const g = new THREE.TorusGeometry(1, 0.22, 16, 48); const sh = new THREE.Mesh(g, sashM); sh.rotation.x = PI / 2; sh.scale.set(d.waistW * 1.22, cd * 1.1, d.waistW * 0.55); sh.position.y = 0.075; hips.add(sh);
      for (const [dx, len] of [[-0.03, 0.26], [0.03, 0.2]]) { const tl = new THREE.Mesh(tube([[dx, 0.06, cd * 1.08], [dx * 1.4, -0.05, cd * 1.18], [dx * 1.6, -len * 0.6, cd * 1.15], [dx * 1.2, -len, cd * 1.1]], t => 0.022 * (1 - t * 0.3) * (d.waistW / 0.14), 8, 16), sashM); tl.scale.x = 1.5; hips.add(tl); } }
    const acc = new THREE.Group(); acc.position.y = -(0.02 + T * 0.42); chest.add(acc);
    if (o.shawl) { const sm = silk(o.shawl, { seed: (o.seed || 1) + 9, border: o.shawlBorder || null, rep: [1, 3] }); const z = cd * 1.0;
      const pts = [[-cw * 0.3, T * 0.97, -cd * 0.95], [-cw * 0.72, T * 0.99, -cd * 0.3], [-cw * 0.8, T * 0.93, cd * 0.35], [-cw * 0.55, T * 0.78, z * 1.0], [-cw * 0.05, T * 0.5, z * 1.08], [cw * 0.5, T * 0.22, z * 1.0], [cw * 0.8, T * 0.04, z * 0.55]].map(p => V3(...p));
      const g = tube(pts, t => 0.016 + 0.01 * Math.sin(t * PI), 10, 60); const m = new THREE.Mesh(g, sm); m.scale.set(1, 1, 1); acc.add(m);
      const band = new THREE.Mesh(tube(pts, t => 0.045 * (d.chestW / 0.175), 4, 60), sm); band.scale.z = 1; acc.add(band);
      const hang = new THREE.Mesh(tube([[-cw * 0.6, T * 0.97, -cd * 0.7], [-cw * 0.7, T * 0.55, -cd * 1.05], [-cw * 0.72, T * 0.1, -cd * 1.0]].map(p => V3(...p)), t => 0.04 * (d.chestW / 0.175), 4, 30), sm); acc.add(hang); }
    if (o.necklace) { for (const [k, rr, drop] of [[0, 0.9, 0.09], [1, 1.12, 0.17]]) { const pts = Array.from({ length: 25 }, (_, i) => { const a = PI * (0.08 + 0.84 * i / 24); return V3(-Math.cos(a) * cw * 0.72 * rr, T * 0.97 - Math.sin(a) * drop * (d.torso / 0.5), Math.sin(a) * cd * 1.12 * (0.75 + 0.25 * Math.sin(a)) + 0.004); });
        acc.add(new THREE.Mesh(tube(pts, 0.0075 * (k ? 1.3 : 1) * (d.chestW / 0.175), 6, 48), GOLD)); if (k) { const sun = new THREE.Group(); sun.position.copy(pts[12]).add(V3(0, -0.012, 0.012)); acc.add(sun); const c = new THREE.Mesh(new THREE.SphereGeometry(0.016, 16, 12), RUBY); c.scale.z = 0.5; sun.add(c);
          for (let i = 0; i < 12; i++) { const ray = new THREE.Mesh(new THREE.ConeGeometry(0.006, 0.022, 6), GOLD); const a = i / 12 * TAU; ray.position.set(Math.cos(a) * 0.026, Math.sin(a) * 0.026, 0); ray.rotation.z = a - PI / 2; sun.add(ray); } sun.scale.setScalar(d.chestW / 0.175); } } }
    if (o.thread) { const pts = [V3(cw * 0.55, T * 0.95, -0.01), V3(0.0, T * 0.55, cd * 1.04), V3(-cw * 0.78, T * 0.1, cd * 0.45), V3(-cw * 0.7, T * 0.12, -cd * 0.8), V3(0, T * 0.55, -cd * 1.04), V3(cw * 0.55, T * 0.95, -0.01)]; acc.add(new THREE.Mesh(tube(pts, 0.0025, 6, 80, true), mat(0xf6f0e0))); }
    if (o.mace) { const m = makeMace(o.maceCol); m.scale.setScalar(0.6); m.position.set(0, -d.hand * 0.4, 0); hands.R.wr.add(m); J.mace = m; m.visible = false; }
    shadowAll(root); body.frustumCulled = pants.frustumCulled = false;
    const sc = o.height / (d.hipY + T + d.neck + d.headR * 2.0); root.scale.setScalar(sc);
    const M = { root, J, head: hd, hands, d, o, hipsY: d.hipY * sc, sc, body, pants };
    const rest = {}; for (const k in J) if (J[k].isBone) rest[k] = J[k].rotation.clone();
    M.apply = (p, t = 0) => { for (const k in J) if (J[k].isBone) J[k].rotation.set(0, 0, 0);
      J.hips.position.y = d.hipY + (p.drop || 0) / sc;
      for (const k in p) { const j = J[k]; if (j && j.isBone && Array.isArray(p[k])) j.rotation.set(p[k][0], p[k][1], p[k][2]); }
      const br = Math.sin(t * 1.6 + (o.seed || 0)) * 0.01 * (p.breathe ?? 1); J.chest.rotation.x += br * 0.5;
      for (const s of ['L', 'R']) { const h = hands[s], c = p['curl' + s] ?? 0.3; h.fingers.forEach(([a, b], k) => { a.rotation.set(0, 0, -h.sx * c * (1 + k * 0.08)); b.rotation.set(0, 0, -h.sx * c * 1.2); }); h.th.rotation.z = h.sx * (0.5 + c * 0.4); }
      hd.setFace(t, p.face || {}); };
    heroes.push(M); return M; }

  // ================================================================ GLTF HUMANS (MakeHuman/MPFB exported from Blender: studio/blender/export_char.py)
  // Real anatomy + game_engine skeleton + face shape keys. Poses use the same convention as the code characters: rotations in character
  // space (x = its left, y = up, z = forward), arms hang straight at 0 (the A-pose of the export is corrected), x<0 swings a limb forward.
  function gltfChar(url, o = {}) {
    const src = window.ASSETS[url]; const root = new THREE.Group(); S.add(root);
    const g = window.GLTF.SkeletonUtils.clone(src.scene); root.add(g); g.scale.setScalar(o.scale || 1);
    const B = {}, morphs = []; g.traverse(q => { if (q.isBone) B[q.name] = q; if (q.isMesh) { q.castShadow = true; q.receiveShadow = true; q.frustumCulled = false; if (q.morphTargetDictionary) morphs.push(q);
        const m = q.material; if (m && m.name) { if (/skin/.test(m.name)) q.material = new THREE.MeshPhysicalMaterial({ color: m.color, roughness: 0.72, specularIntensity: 0.35, sheen: 0.25, sheenRoughness: 0.6, sheenColor: new THREE.Color(0xff8a6a) });
          else if (/eye/.test(m.name)) q.material = new THREE.MeshPhysicalMaterial({ map: m.map, roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.03 });
          else if (/hair|lash/.test(m.name)) q.material = new THREE.MeshPhysicalMaterial({ color: m.color, roughness: 0.42, sheen: 0.6, sheenColor: new THREE.Color(m.color).lerp(new THREE.Color(0xffffff), 0.25), sheenRoughness: 0.35 });
          else if (/dhoti|sash|turban|peacock/.test(m.name)) { const c = new THREE.Color(m.color); q.material = o.cloth && o.cloth[m.name] ? o.cloth[m.name] : new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.65, sheen: 0.8, sheenColor: c.clone().lerp(new THREE.Color(0xffffff), 0.3), sheenRoughness: 0.4, side: THREE.DoubleSide }); } if (q.material !== m && !q.material.name) q.material.name = m.name; } } });
    g.updateMatrixWorld(true); root.updateMatrixWorld(true);
    const rootInv = new THREE.Quaternion(), tq = new THREE.Quaternion(); g.getWorldQuaternion(rootInv); rootInv.invert();
    const rest = {}; for (const n in B) { const b = B[n]; const pw = new THREE.Quaternion(); if (b.parent) b.parent.getWorldQuaternion(pw); pw.premultiply(rootInv); rest[n] = { q: b.quaternion.clone(), p: b.position.clone(), pw, pwi: pw.clone().invert() }; }
    const wpos = n => B[n].getWorldPosition(V3(0, 0, 0));
    // arm correction: rotate the A-pose upper arms so they hang straight down at pose 0
    const down = {}; for (const s of ['l', 'r']) { const a = wpos('upperarm_' + s), b2 = wpos('lowerarm_' + s); const d = b2.sub(a).applyQuaternion(rootInv).normalize(); down[s] = new THREE.Quaternion().setFromUnitVectors(d, V3(0, -1, 0)); }
    const eul = new THREE.Euler(), qR = new THREE.Quaternion();
    const setRot = (n, r, pre) => { const b = B[n], R = rest[n]; if (!b) return; qR.setFromEuler(eul.set(r[0], r[1], r[2], 'XYZ')); if (pre) qR.multiply(pre);
      tq.copy(R.pwi).multiply(qR).multiply(R.pw); b.quaternion.copy(tq).multiply(R.q); };
    const MAP = { spine: 'spine_01', chest: 'spine_03', neck: 'neck_01', head: 'head', shL: 'upperarm_l', shR: 'upperarm_r', elL: 'lowerarm_l', elR: 'lowerarm_r', wrL: 'hand_l', wrR: 'hand_r',
      hipL: 'thigh_l', hipR: 'thigh_r', knL: 'calf_l', knR: 'calf_r', anL: 'foot_l', anR: 'foot_r', clL: 'clavicle_l', clR: 'clavicle_r', spine2: 'spine_02' };
    const fingers = { l: ['index', 'middle', 'ring', 'pinky'], r: ['index', 'middle', 'ring', 'pinky'] };
    const hipsY0 = B.pelvis.position.y;
    const M = { root, g, B, morphs, o, d: { legR: 0.07, headR: 0.12 }, sc: 1, hipsY: wpos('pelvis').y };
    M.hands = { L: { wr: B.hand_l }, R: { wr: B.hand_r } };
    M.head = B.head;
    // eyes (8 Dec 2026): re-pivot the eyeball meshes on their own centres so f.look = [x, y] (-1..1) turns the gaze
    const EYES = []; for (const nm of ['eye_l', 'eye_r']) { const e = g.getObjectByName(nm); if (!e || !e.geometry) continue; e.geometry.computeBoundingBox(); const c = e.geometry.boundingBox.getCenter(V3(0, 0, 0));
      e.geometry = e.geometry.clone(); e.geometry.translate(-c.x, -c.y, -c.z); e.position.add(c.clone().multiply(e.scale).applyQuaternion(e.quaternion)); EYES.push({ e, q0: e.quaternion.clone() }); }
    const _eq = new THREE.Quaternion(), _ee = new THREE.Euler();
    M.face = (t, f = {}) => { const lk = f.look || [0, 0]; EYES.forEach(({ e, q0 }) => { e.quaternion.copy(q0).multiply(_eq.setFromEuler(_ee.set(lk[1] * 0.3, lk[0] * 0.42, 0, 'YXZ'))); }); if (M.onFace) M.onFace(t, f); M._face(t, f); };
    // per-finger curl after apply (fn: index|middle|ring|pinky|thumb, s: 'l'|'r', c: radians-ish like curlL/R)
    M.finger = (fn, s, c) => { if (fn === 'thumb') { if (B['thumb_01_' + s]) setRot('thumb_01_' + s, [0, 0, (s === 'l' ? -1 : 1) * c * 0.3]); return; } for (let j = 1; j <= 3; j++) { const n = fn + '_0' + j + '_' + s; if (B[n]) setRot(n, [c * (j === 1 ? 0.9 : 1.1) * 1.2, 0, 0]); } };
    M._face = (t, f = {}) => { const blink = ((t + (o.seed || 0) * 1.7) % (o.blinkEvery || 3.4)) < 0.12 ? 1 : 0, cl = clamp(Math.max(f.close || 0, blink));
      const set = (k, v) => morphs.forEach(m => { const i = m.morphTargetDictionary[k]; if (i !== undefined) m.morphTargetInfluences[i] = v; });
      const op = clamp(f.open || 0); set('mouth-open', op * 0.85); set('mouth-pursing', clamp(f.oo || 0) * 0.7); set('mouth-compression', clamp(f.mm || 0) * 0.6);
      set('mouth-corner-puller', clamp(f.smile || 0)); set('mouth-depression', clamp(f.sad || 0) * 0.7 + clamp(f.angry || 0) * 0.3);
      set('eye-left-closure', cl); set('eye-right-closure', cl); set('eyebrows-left-up', clamp(f.brow || 0) + clamp(f.sad || 0) * 0.4); set('eyebrows-right-up', clamp(f.brow || 0) + clamp(f.sad || 0) * 0.4);
      set('eyebrows-left-down', clamp(f.angry || 0)); set('eyebrows-right-down', clamp(f.angry || 0)); };
    M.apply = (p, t = 0) => { for (const n in B) { B[n].quaternion.copy(rest[n].q); B[n].position.copy(rest[n].p); }
      for (const k in MAP) { const v = p[k]; if (k === 'shL' || k === 'shR') { setRot(MAP[k], v || [0, 0, 0], down[k === 'shL' ? 'l' : 'r']); continue; } if (v) setRot(MAP[k], v); }
      if (p.drop) B.pelvis.position.y = hipsY0 + p.drop;
      for (const s of ['l', 'r']) { const c = p['curl' + s.toUpperCase()] ?? 0.35; fingers[s].forEach((fn, k) => { for (let j = 1; j <= 3; j++) { const n = fn + '_0' + j + '_' + s; if (B[n]) setRot(n, [c * (j === 1 ? 0.9 : 1.1) * 1.2, 0, 0]); } });
        const th = B['thumb_01_' + s]; if (th) setRot('thumb_01_' + s, [0, 0, (s === 'l' ? -1 : 1) * c * 0.3]); }
      M.face(t, p.face || {}); };
    heroes.push(M); return M;
  }
  // ================================================================ ORNAMENTS (7 Dec 2026, Maddy: "ornaments to people if they are like that in mythology")
  // C.adorn(M, o): jewellery FITTED to this character's own mesh (ring contours measured from the skin/cloth vertices, chains draped on the
  // chest surface) and parented to the bones, so it moves with every pose and mocap clip. Call once right after gltfChar().
  // o: { haar: 0..3 gold necklace strands, pearls: true (one pearl strand), pendant: 'ruby'|'emerald'|'kaustubha'|null, keyura: armlets,
  //      kankana: bracelets, anklet, belt: gold waist chain (over the dhoti), kundala: 'gold'|'sun' (Karna's) earrings,
  //      mala: 'vaijayanti' (flower garland to the knees, Krishna/Vishnu) | 'rudraksha' (sages, Shiva) | 'marigold', gold: material }
  // presets: C.ADORN.king, .warrior, .krishna, .sage, .queen, .shiva
  C.ADORN = { warrior: { haar: 2, pendant: 'ruby', keyura: true, kankana: true, belt: true }, king: { haar: 3, pearls: true, pendant: 'emerald', keyura: true, kankana: true, belt: true, kundala: 'gold', anklet: true },
    krishna: { haar: 2, pearls: true, pendant: 'kaustubha', keyura: true, kankana: true, belt: true, kundala: 'gold', anklet: true, mala: 'vaijayanti' }, sage: { mala: 'rudraksha' },
    queen: { haar: 3, pearls: true, pendant: 'ruby', keyura: true, kankana: true, belt: true, kundala: 'gold', anklet: true }, shiva: { mala: 'rudraksha', keyura: 'rudraksha', kankana: 'rudraksha' } };
  C.adorn = (M, o = {}) => { if (typeof o === 'string') o = C.ADORN[o]; if (!M.B) return M; const B = M.B, root = M.root; root.updateMatrixWorld(true);
    const inv = root.matrixWorld.clone().invert(), tmp = V3(0, 0, 0);
    // body samples in root space: skin + cloth (no hair/eyes)
    const pts = { skin: [], all: [] }; M.g.traverse(q => { if (!q.isMesh || !q.geometry.attributes.position) return; const nm = (q.material && q.material.name) || ''; if (/hair|lash|eye|brow|teeth|tongue/i.test(nm)) return;
      const isSkin = /skin/i.test(nm) || q.material.isMeshPhysicalMaterial && !/dhoti|sash|turban|peacock|crown/i.test(nm); const n = q.geometry.attributes.position.count, st = Math.max(1, Math.floor(n / 9000));
      for (let i = 0; i < n; i += st) { if (q.isSkinnedMesh) q.getVertexPosition(i, tmp); else tmp.fromBufferAttribute(q.geometry.attributes.position, i); const w = q.localToWorld(tmp.clone()).applyMatrix4(inv); pts.all.push(w); if (isSkin) pts.skin.push(w); } });
    const bp = n => B[n] ? B[n].getWorldPosition(V3(0, 0, 0)).applyMatrix4(inv) : null;
    const G = o.gold || GOLD, mk = [];
    const attach = (mesh, bone) => { const b = B[bone]; b.updateMatrixWorld(true); mesh.applyMatrix4(b.matrixWorld.clone().invert().multiply(root.matrixWorld)); b.add(mesh); mesh.castShadow = true; mk.push(mesh); return mesh; };
    // ring fitted around a limb: contour radius per angle, measured from the vertices in a thin slab across the bone
    const ring = (a, b, f, { bone = a, src = 'skin', pad = 0.006, th = 0.009, slab = 0.012, beads = 0, mat = G, gem = null } = {}) => { const pa = bp(a), pb = bp(b); if (!pa || !pb) return;
      const ax = pb.clone().sub(pa).normalize(), c = pa.clone().lerp(pb, f); const u = Math.abs(ax.y) < 0.9 ? V3(0, 1, 0).cross(ax).normalize() : V3(1, 0, 0).cross(ax).normalize(), v = ax.clone().cross(u);
      const NB = 24, rad = new Array(NB).fill(0); for (const p of pts[src]) { const d = p.clone().sub(c); const along = d.dot(ax); if (Math.abs(along) > slab) continue; const x = d.dot(u), y = d.dot(v), r = Math.hypot(x, y); if (r > 0.16) continue;
        const k = Math.floor(((Math.atan2(y, x) + PI) / TAU) * NB) % NB; rad[k] = Math.max(rad[k], r); }
      const mean = rad.filter(r => r > 0).reduce((s, r) => s + r, 0) / Math.max(1, rad.filter(r => r > 0).length) || 0.04; for (let k = 0; k < NB; k++) { if (!rad[k]) rad[k] = mean; }
      const sm = rad.map((r, k) => (rad[(k + NB - 1) % NB] + 2 * r + rad[(k + 1) % NB]) / 4);
      const P = sm.map((r, k) => { const t = (k + 0.5) / NB * TAU - PI; return c.clone().addScaledVector(u, Math.cos(t) * (r + pad)).addScaledVector(v, Math.sin(t) * (r + pad)); });
      if (beads) { const g = new THREE.SphereGeometry(th * 1.1, 8, 6); const curve = new THREE.CatmullRomCurve3(P, true); const n = beads; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(g, mat); m.position.copy(curve.getPointAt(i / n)); attach(m, bone); } }
      else attach(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P, true), 64, th, 8, true), mat), bone);
      if (gem) { const front = P.reduce((m, p) => p.z > m.z ? p : m, P[0]); const g2 = new THREE.Mesh(new THREE.SphereGeometry(th * 1.6, 12, 8), gem); g2.position.copy(front).add(V3(0, 0, th)); attach(g2, bone); } return P; };
    // front body surface at (x, y) in root space (max z of nearby vertices) for draping chains
    const surf = (x, y, r = 0.03) => { let z = -1; for (const p of pts.all) if (Math.abs(p.x - x) < r && Math.abs(p.y - y) < r && p.z > z) z = p.z; return z; };
    const nk = bp('neck_01'), ch = bp('spine_03'), pel = bp('pelvis'); const collar = ch.clone().lerp(nk, 0.85);
    // neck contour (back half of every chain)
    const neckP = ring('spine_03', 'neck_01', 0.85, { bone: 'spine_03', src: 'all', pad: 0.008, th: 0.0001 }); if (neckP) { const m = mk.pop(); m.parent.remove(m); }
    const chain = (drop, { th = 0.006, mat = G, beads = 0, bead = 0.009, pend = null, width = 1, bone = 'spine_03', flowers = false } = {}) => {
      if (!neckP) return; const sideL = neckP.reduce((m, p) => p.x > m.x ? p : m, neckP[0]), sideR = neckP.reduce((m, p) => p.x < m.x ? p : m, neckP[0]);
      const back = neckP.filter(p => p.z < collar.z).sort((a, b) => Math.atan2(a.x, -(a.z - collar.z)) - Math.atan2(b.x, -(b.z - collar.z)));
      const front = []; const n = 28; for (let i = 0; i <= n; i++) { const s2 = i / n, x = lerp(sideL.x, sideR.x, s2) * width, y = collar.y - drop * Math.pow(Math.sin(PI * s2), 0.85) - 0.004;
        const z = Math.max(surf(x, y, drop > 0.3 ? 0.045 : 0.03) + (flowers ? bead : th) + 0.004, lerp(sideL.z, sideR.z, s2)); front.push(V3(x, y, z)); }
      const P = [...front, ...back.reverse()]; const curve = new THREE.CatmullRomCurve3(P, true);
      if (beads) { const L = curve.getLength(), k = Math.floor(L / (bead * 2.1)); const g = flowers ? new THREE.IcosahedronGeometry(bead, 1) : new THREE.SphereGeometry(bead, 10, 8);
        for (let i = 0; i < k; i++) { const pm = Array.isArray(mat) ? mat[i % mat.length] : mat; const m = new THREE.Mesh(g, pm); m.position.copy(curve.getPointAt(i / k)); if (flowers) m.scale.set(1, 0.7, 1); attach(m, bone); } }
      else attach(new THREE.Mesh(new THREE.TubeGeometry(curve, 160, th, 6, true), mat), bone);
      if (pend) { const low = front[n >> 1]; const pg = new THREE.Group(); const setting = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.004, 8, 20), G); pg.add(setting);
        const gm = new THREE.Mesh(new THREE.SphereGeometry(0.014, 14, 10), pend); gm.scale.z = 0.6; pg.add(gm); const drop2 = new THREE.Mesh(new THREE.SphereGeometry(0.007, 8, 6), PEARL); drop2.position.y = -0.026; pg.add(drop2);
        pg.position.copy(low).add(V3(0, -0.016, 0.006)); attach(pg, bone); } };
    const GEM = { ruby: RUBY, emerald: EMER, kaustubha: new THREE.MeshPhysicalMaterial({ color: 0x3a7cff, roughness: 0.02, clearcoat: 1, emissive: 0x0a2a8a, emissiveIntensity: 0.6 }) };
    for (let i = 0; i < (o.haar || 0); i++) chain(0.05 + i * 0.045, { th: 0.0055 - i * 0.0006, pend: i === (o.haar - 1) && o.pendant ? GEM[o.pendant] : null });
    if (o.pearls) chain(0.075 + (o.haar || 0) * 0.03, { beads: 1, bead: 0.0065, mat: PEARL });
    if (o.mala === 'vaijayanti') { const fl = [0xf6f0e6, 0xff7a1a, 0xc8102e, 0xffd23a, 0x2e8b57].map(c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7 })); chain(Math.max(0.5, collar.y - pel.y + 0.35), { beads: 1, bead: 0.016, mat: fl, flowers: true, width: 1.25 }); }
    if (o.mala === 'marigold') { const fl = [0xff8a00, 0xffb300].map(c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8 })); chain(0.22, { beads: 1, bead: 0.017, mat: fl, flowers: true, width: 1.15 }); }
    const RUD = new THREE.MeshStandardMaterial({ color: 0x5a2a14, roughness: 0.85 });
    if (o.mala === 'rudraksha') { chain(0.16, { beads: 1, bead: 0.008, mat: RUD }); chain(0.26, { beads: 1, bead: 0.009, mat: RUD, width: 1.1 }); }
    for (const sd of ['l', 'r']) {
      if (o.keyura) o.keyura === 'rudraksha' ? ring('upperarm_' + sd, 'lowerarm_' + sd, 0.3, { beads: 16, th: 0.007, mat: RUD }) : ring('upperarm_' + sd, 'lowerarm_' + sd, 0.45, { th: 0.01, gem: RUBY });
      if (o.kankana) o.kankana === 'rudraksha' ? ring('lowerarm_' + sd, 'hand_' + sd, 0.86, { beads: 14, th: 0.006, mat: RUD }) : (ring('lowerarm_' + sd, 'hand_' + sd, 0.84, { th: 0.008 }), ring('lowerarm_' + sd, 'hand_' + sd, 0.9, { th: 0.006 }));
      if (o.anklet) ring('calf_' + sd, 'foot_' + sd, 0.9, { src: 'all', th: 0.006, beads: 22 });
      if (o.kundala) { const h = bp('head'); let best = null; for (const p of pts.skin) { if (Math.abs(p.z - h.z) > 0.035 || p.y < h.y - 0.01 || p.y > h.y + 0.06) continue; const sx = sd === 'l' ? p.x : -p.x; if (sx > 0 && (!best || sx > (sd === 'l' ? best.x : -best.x))) best = p; }
        if (best) { const g = new THREE.Group(); if (o.kundala === 'sun') { const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.005, 24), G); disc.rotation.z = PI / 2; g.add(disc);
              for (let k = 0; k < 12; k++) { const r = new THREE.Mesh(new THREE.ConeGeometry(0.005, 0.014, 4), G); const a = k / 12 * TAU; r.position.set(0, Math.cos(a) * 0.03, Math.sin(a) * 0.03); r.rotation.x = a; g.add(r); }
              const gm = new THREE.Mesh(new THREE.SphereGeometry(0.009, 12, 8), RUBY); gm.position.x = (sd === 'l' ? 1 : -1) * 0.004; g.add(gm); g.position.copy(best).add(V3((sd === 'l' ? 1 : -1) * 0.012, -0.045, 0)); }
            else { const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.016, 0.0035, 8, 24), G); hoop.rotation.y = PI / 2; g.add(hoop); const gm = new THREE.Mesh(new THREE.SphereGeometry(0.006, 10, 8), RUBY); gm.position.y = -0.016; g.add(gm);
              g.position.copy(best).add(V3((sd === 'l' ? 1 : -1) * 0.008, -0.03, 0)); }
          attach(g, 'head'); } } }
    if (o.belt) { ring('pelvis', 'spine_01', 0.55, { src: 'all', th: 0.009, pad: 0.004, gem: RUBY }); ring('pelvis', 'spine_01', 0.45, { src: 'all', th: 0.005, pad: 0.004, beads: 40 }); }
    M.ornaments = mk; return M; };
  // ================================================================ MOTION CAPTURE (4 Dec 2026): real recorded human movement on our MakeHuman rigs.
  // window.MOCAP[name] = {fps, n, joints, data} from studio/mocap/bvh_to_json.py (CMU mocap, performer facing +Z, leg length 1).
  // C.mocap(M, name, t, o): call AFTER M.apply(life(...)) (which still drives face, fingers and breathing). Every body bone is turned so it
  // points where the performer's matching limb points (direction matching), pelvis turned with the hips, pelvis height follows the hips.
  // o: { at: seconds into the clip at t, speed: 1, w: 0..1 blend, upper: true = arms/spine/neck only (legs keep the pose, e.g. seated),
  //      loop: 'pingpong' | 'wrap' | 'clamp', mirror: false, armsDown: 0..1 pulls hands toward the sides (calmer) }
  const _mv = (a, b) => b.clone().sub(a);
  const _fr = (clip, f, j) => { const k = (f * clip.nj + clip.ix[j]) * 3, d = clip.data; return V3(d[k], d[k + 1], d[k + 2]); };
  const _clip = name => { const c = window.MOCAP && window.MOCAP[name]; if (!c) return null; if (!c.ix) { c.ix = {}; c.joints.forEach((j, i) => c.ix[j] = i); c.nj = c.joints.length; } return c; };
  const _pos = (clip, ft, j, mirror) => { const f0 = Math.floor(ft), f1 = Math.min(clip.n - 1, f0 + 1), a = ft - f0; let jj = j; if (mirror) jj = j.startsWith('Left') ? 'Right' + j.slice(4) : j.startsWith('Right') ? 'Left' + j.slice(5) : j;
    const p = _fr(clip, f0, jj).lerp(_fr(clip, f1, jj), a); if (mirror) p.x = -p.x; return p; };
  const _qA = new THREE.Quaternion(), _qB = new THREE.Quaternion(), _qC = new THREE.Quaternion();
  const _aim = (b, c, dW, w) => { if (!b || !c) return; b.updateWorldMatrix(true, false); c.updateWorldMatrix(false, false); const pb = b.getWorldPosition(V3(0, 0, 0)), pc = c.getWorldPosition(V3(0, 0, 0));
    const cur = pc.sub(pb).normalize(); if (cur.lengthSq() < 1e-8) return; _qA.setFromUnitVectors(cur, dW.clone().normalize()); if (w < 1) _qA.slerp(_qB.identity(), 1 - w);
    b.getWorldQuaternion(_qB); _qB.premultiply(_qA); b.parent.getWorldQuaternion(_qC); b.quaternion.copy(_qC.invert().multiply(_qB)); b.updateMatrixWorld(true); };
  C.mocap = (M, name, t, o = {}) => { const clip = _clip(name); if (!clip) return; const B = M.B, w = o.w ?? 1;
    let ft = ((o.at || 0) + t * (o.speed || 1)) * clip.fps; const L = clip.n - 1;
    if ((o.loop || 'pingpong') === 'pingpong') { const m = ft % (2 * L); ft = m < L ? m : 2 * L - m; } else if (o.loop === 'wrap') ft = ft % L; else ft = Math.min(L, Math.max(0, ft));
    const P = j => _pos(clip, ft, j, o.mirror);
    M.root.updateMatrixWorld(true); const rq = M.root.getWorldQuaternion(new THREE.Quaternion());
    // lockYaw (default on): remove the performer's turning so the character keeps the facing the shot gave it (gestures stay)
    let yq = null; if (o.lockYaw !== false) { const r0 = _mv(_pos(clip, 0, 'LeftUpLeg', o.mirror), _pos(clip, 0, 'RightUpLeg', o.mirror)), r1 = _mv(P('LeftUpLeg'), P('RightUpLeg'));
      const dy = Math.atan2(r1.x, r1.z) - Math.atan2(r0.x, r0.z); yq = new THREE.Quaternion().setFromAxisAngle(V3(0, 1, 0), -dy); }
    const W = v => { if (yq) v.applyQuaternion(yq); return v.applyQuaternion(rq); };   // performer space -> world (scale-free directions)
    // pelvis: height + orientation (hip line + spine up)
    if (!o.upper) { if (M._mocapLeg == null) { const a = B.thigh_l.getWorldPosition(V3(0, 0, 0)), k = B.calf_l.getWorldPosition(V3(0, 0, 0)), f = B.foot_l.getWorldPosition(V3(0, 0, 0)); M._mocapLeg = (a.distanceTo(k) + k.distanceTo(f)) / (M.root.getWorldScale(V3(0, 0, 0)).y || 1); M._mocapHipsY = B.pelvis.position.y; M._mocapSrcHips = null; }
      const hy = P('Hips').y; if (M._mocapSrcHips == null) M._mocapSrcHips = _pos(clip, 0, 'Hips').y;
      B.pelvis.position.y = M._mocapHipsY + (hy - M._mocapSrcHips) * M._mocapLeg * w * (B.pelvis.parent ? 1 / (B.pelvis.parent.getWorldScale(V3(0, 0, 0)).y / (M.root.getWorldScale(V3(0, 0, 0)).y || 1) || 1) : 1); }
    { const right = W(_mv(P('LeftUpLeg'), P('RightUpLeg'))), up = W(_mv(P('Hips'), P('Spine1')));
      B.pelvis.updateWorldMatrix(true, false); const cr = _mv(B.thigh_l.getWorldPosition(V3(0, 0, 0)), B.thigh_r.getWorldPosition(V3(0, 0, 0))).normalize();
      _qA.setFromUnitVectors(cr, right.clone().normalize()); const cu = _mv(B.pelvis.getWorldPosition(V3(0, 0, 0)), B.spine_03.getWorldPosition(V3(0, 0, 0))).applyQuaternion(_qA);
      const rn = right.clone().normalize(), pu = cu.sub(rn.clone().multiplyScalar(cu.dot(rn))).normalize(), du = up.clone().sub(rn.clone().multiplyScalar(up.dot(rn))).normalize();
      const ang = Math.atan2(pu.clone().cross(du).dot(rn), pu.dot(du)); _qA.premultiply(_qC.setFromAxisAngle(rn, ang)); if (w < 1) _qA.slerp(_qB.identity(), 1 - w);
      B.pelvis.getWorldQuaternion(_qB); _qB.premultiply(_qA); B.pelvis.parent.getWorldQuaternion(_qC); B.pelvis.quaternion.copy(_qC.invert().multiply(_qB)); B.pelvis.updateMatrixWorld(true); }
    const D = (a, b) => W(_mv(P(a), P(b)));
    _aim(B.spine_01, B.spine_03, D('LowerBack', 'Spine1'), w); _aim(B.spine_03, B.neck_01, D('Spine1', 'Neck'), w); _aim(B.neck_01, B.head, D('Neck', 'Head'), w * 0.8);
    const ad = o.armsDown || 0;
    for (const [s, S] of [['l', 'Left'], ['r', 'Right']]) {
      _aim(B['clavicle_' + s], B['upperarm_' + s], D(S + 'Shoulder', S + 'Arm'), w * 0.7);
      let ua = D(S + 'Arm', S + 'ForeArm'); if (ad) ua.lerp(V3(0, -1, 0).applyQuaternion(_qC.identity()), ad).normalize();
      _aim(B['upperarm_' + s], B['lowerarm_' + s], ua, w); _aim(B['lowerarm_' + s], B['hand_' + s], D(S + 'ForeArm', S + 'Hand'), w);
      _aim(B['hand_' + s], B['middle_01_' + s] || B['index_01_' + s], D(S + 'Hand', S + 'HandIndex1'), w * 0.6);
      if (!o.upper) { _aim(B['thigh_' + s], B['calf_' + s], D(S + 'UpLeg', S + 'Leg'), w); _aim(B['calf_' + s], B['foot_' + s], D(S + 'Leg', S + 'Foot'), w); _aim(B['foot_' + s], B['ball_' + s], D(S + 'Foot', S + 'ToeBase'), w * 0.8); } }
    // o.travel (7 Dec 2026): move the whole character by the performer's hip travel (lunges, steps, knock-backs) so feet don't slide.
    // Use loop 'clamp' with it. o.travel = scale (1 = true distance).
    if (o.travel && !o.upper && M._mocapLeg) { const h = P('Hips'), h0 = _pos(clip, 0, 'Hips', o.mirror); const d = W(V3(h.x - h0.x, 0, h.z - h0.z)).multiplyScalar(M._mocapLeg * M.root.getWorldScale(V3(0, 0, 0)).y * o.travel);
      M.root.position.x += d.x; M.root.position.z += d.z; M.root.updateMatrixWorld(true); }
  };
  // C.mocapLen(name): clip length in seconds
  C.mocapLen = name => { const c = _clip(name); return c ? (c.n - 1) / c.fps : 0; };
  // ================================================================ LIP SYNC (7 Dec 2026): Rhubarb Lip Sync mouth shapes (MIT, phonetic recognizer = any language)
  // window.LIPS[lineId] = [[t, shape], ...]  shapes A=closed (m/b/p) B=teeth (most consonants) C=open (e) D=wide open (aa) E=round (o) F=pucker (oo/w) G=f/v H=l X=rest
  const VIS = { A: [0, 0, 1, 0], B: [0.22, 0, 0.1, 0.3], C: [0.55, 0, 0, 0.35], D: [0.95, 0, 0, 0.1], E: [0.5, 0.45, 0, 0], F: [0.2, 0.95, 0, 0], G: [0.12, 0, 0.45, 0.2], H: [0.5, 0, 0, 0.15], X: [0.03, 0, 0.2, 0] };
  C.lips = t => { const LP = window.LIPS; if (!LP) return null; for (const l of LINES) { const cues = LP[l.id]; if (!cues || t < Bt(l.id) || t >= Et(l.id)) continue;
      const lt = t - Bt(l.id); let i = 0; while (i + 1 < cues.length && cues[i + 1][0] <= lt) i++; const cur = VIS[cues[i][1]] || VIS.X, prev = i > 0 ? (VIS[cues[i - 1][1]] || VIS.X) : VIS.X;
      const k = clamp((lt - cues[i][0]) / 0.06), m = (a, b) => a + (b - a) * k;
      return { open: m(prev[0], cur[0]), oo: m(prev[1], cur[1]), mm: m(prev[2], cur[2]), wide: m(prev[3], cur[3]) }; } return null; };
  // procedural life: breathing, weight shift, gaze drift, talking head motion, hand gestures while speaking
  const life = (M, t, base, o = {}) => { const s = (M.o.seed || 1), v = o.talk || 0, a = o.energy ?? 1;
    const n1 = Math.sin(t * 0.7 + s) * 0.6 + Math.sin(t * 1.31 + s * 2) * 0.4, n2 = Math.sin(t * 0.53 + s * 3) * 0.6 + Math.sin(t * 1.07 + s) * 0.4, br = Math.sin(t * 1.7 + s);
    const p = Object.assign({}, base, { face: Object.assign({}, base.face || {}) });
    const addR = (k, x, y, z) => { const v0 = p[k] || [0, 0, 0]; p[k] = [v0[0] + x, v0[1] + y, v0[2] + z]; };
    addR('spine', 0.012 * br, 0.03 * n1 * a, 0.02 * n2 * a); addR('chest', -0.018 * br, 0.03 * n2 * a, 0);
    addR('neck', 0.03 * n2 * a + v * 0.05 * Math.sin(t * 7.3), 0.08 * n1 * a, 0.02 * n2);
    addR('head', 0.04 * Math.sin(t * 0.9 + s) * a + v * 0.06 * Math.sin(t * 5.1 + 1), 0.06 * n2 * a + v * 0.04 * Math.sin(t * 3.3), 0.03 * n1 * a);
    if (o.gesture) { const g = o.gesture * (0.5 + 0.5 * Math.sin(t * 2.2 + s)); addR('shR', -0.25 * g, 0.1 * g, -0.1 * g); addR('elR', -0.6 * g, 0, 0); addR('shL', -0.12 * g * v, 0, 0.05 * g); }
    addR('shL', 0.02 * n1 * a, 0, 0.02 * br); addR('shR', 0.02 * n2 * a, 0, -0.02 * br);
    const vis = v > 0 ? C.lips(t) : null;
    if (vis) { const shut = vis.mm > 0.5; p.face.open = Math.max(p.face.open || 0, shut ? 0.04 : vis.open * 0.55 + v * 0.55); p.face.oo = vis.oo; p.face.mm = vis.mm; p.face.smile = Math.max(p.face.smile || 0, vis.wide * 0.5); p.face.brow = (p.face.brow || 0) + v * 0.35; }
    else if (v > 0) { const env = v; p.face.open = Math.max(p.face.open || 0, env); p.face.oo = Math.max(0, Math.sin(t * 9.1 + s)) * env * 0.6; p.face.mm = env < 0.12 ? 0.5 : 0; p.face.brow = (p.face.brow || 0) + env * 0.35; }
    return p; };

  // pose library (radians). Arms hang along -y; shoulder z>0 lifts the L arm sideways (mirror for R), x<0 swings forward.
  const POSE = {
    stand: { shL: [0.05, 0, 0.12], shR: [0.05, 0, -0.12], elL: [-0.2, 0, 0], elR: [-0.2, 0, 0], curlL: 0.3, curlR: 0.3 },
    proud: { chest: [-0.06, 0, 0], neck: [-0.05, 0, 0], shL: [0.1, 0, 0.22], shR: [0.1, 0, -0.22], elL: [-0.9, 0, 0], elR: [-0.9, 0, 0], wrL: [0, 0, 0.4], wrR: [0, 0, -0.4], curlL: 1.3, curlR: 1.3 },
    namaste: { shL: [-0.35, 0, 0.35], shR: [-0.35, 0, -0.35], elL: [-1.7, -0.5, 0], elR: [-1.7, 0.5, 0], wrL: [0.2, 0, -0.2], wrR: [0.2, 0, 0.2], curlL: 0.05, curlR: 0.05 },
    point: { shR: [-1.45, 0.15, -0.1], elR: [-0.05, 0, 0], curlR: 1.3, shL: [0.05, 0, 0.15], elL: [-0.3, 0, 0], chest: [0, -0.15, 0] },
    raise: { shR: [-2.8, 0, -0.25], elR: [-0.35, 0, 0], curlR: 1.4, shL: [-0.2, 0, 0.35], elL: [-0.6, 0, 0], chest: [-0.12, 0.15, 0] },
    strike: { shR: [-1.1, 0.5, -0.4], elR: [-0.1, 0, 0], curlR: 1.4, shL: [0.2, 0, 0.4], elL: [-0.4, 0, 0], chest: [0.2, 0.45, 0], spine: [0.1, 0.2, 0] },
    roar: { chest: [-0.15, 0, 0], neck: [-0.2, 0, 0], shL: [-0.4, 0, 0.9], shR: [-0.4, 0, -0.9], elL: [-1.2, 0, 0], elR: [-1.2, 0, 0], curlL: 1.5, curlR: 1.5 },
    claws: { chest: [-0.05, 0, 0], shL: [-1.6, 0, 0.5], shR: [-1.6, 0, -0.5], elL: [-0.9, 0, 0], elR: [-0.9, 0, 0], wrL: [0.6, 0, 0], wrR: [0.6, 0, 0], curlL: 0.6, curlR: 0.6 },
    sit: { drop: 0, hipL: [-1.45, 0, 0.12], hipR: [-1.45, 0, -0.12], knL: [1.45, 0, 0], knR: [1.45, 0, 0], shL: [-0.3, 0, 0.15], shR: [-0.3, 0, -0.15], elL: [-1.0, 0, 0], elR: [-1.0, 0, 0] },
    crossleg: { hipL: [-1.35, 0.9, 0.6], hipR: [-1.35, -0.9, -0.6], knL: [2.3, 0, 0], knR: [2.3, 0, 0], anL: [0, 0, 0], shL: [0.15, 0, 0.18], shR: [0.15, 0, -0.18], elL: [-1.3, 0.3, 0], elR: [-1.3, -0.3, 0], curlL: 0.4, curlR: 0.4 },
    bless: { shR: [-1.0, 0.2, -0.5], elR: [-1.0, 0, 0], wrR: [-0.3, 0, 0], curlR: 0.05, shL: [0.1, 0, 0.2], elL: [-0.4, 0, 0] },
    walk: k => ({ hipL: [-0.4 * Math.sin(k), 0, 0.03], hipR: [0.4 * Math.sin(k), 0, -0.03], knL: [0.5 * Math.max(0, Math.sin(k + 1.6)) + 0.05, 0, 0], knR: [0.5 * Math.max(0, Math.sin(k + 1.6 + PI)) + 0.05, 0, 0], shL: [0.3 * Math.sin(k), 0, 0.12], shR: [-0.3 * Math.sin(k), 0, -0.12], elL: [-0.35, 0, 0], elR: [-0.35, 0, 0], drop: -0.02 * Math.abs(Math.cos(k)) }),
  };
  const mixP = (a, b, k) => { const o = {}; const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
    for (const n of keys) { if (n === 'face') { const fa = a.face || {}, fb = b.face || {}, f = {}; for (const q of new Set([...Object.keys(fa), ...Object.keys(fb)])) { const va = fa[q] ?? (q === 'look' ? [0, 0] : 0), vb = fb[q] ?? (q === 'look' ? [0, 0] : 0); f[q] = Array.isArray(va) ? va.map((v, i) => lerp(v, vb[i], k)) : lerp(va, vb, k); } o.face = f; continue; }
      const va = a[n] ?? (n.startsWith('curl') ? 0.3 : n === 'drop' || n === 'breathe' ? (n === 'breathe' ? 1 : 0) : [0, 0, 0]), vb = b[n] ?? (n.startsWith('curl') ? 0.3 : n === 'drop' || n === 'breathe' ? (n === 'breathe' ? 1 : 0) : [0, 0, 0]);
      o[n] = Array.isArray(va) ? va.map((v, i) => lerp(v, vb[i], k)) : lerp(va, vb, k); }
    return o; };
  const add = (...ps) => { const o = {}; ps.forEach(p => { for (const k in p) { if (k === 'face') o.face = Object.assign({}, o.face || {}, p.face); else if (Array.isArray(p[k])) o[k] = p[k].slice(); else o[k] = p[k]; } }); return o; };
  // keyframed pose track: [[t, pose], ...] eased
  const track = (t, keys) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 0; i < keys.length - 1; i++) { const [ta, pa] = keys[i], [tb, pb] = keys[i + 1]; if (t < tb) return mixP(pa, pb, ease((t - ta) / (tb - ta))); } return keys[keys.length - 1][1]; };
  // reach: coordinate-descent IK so a hand (palm centre) lands on a world target. Returns {sh, el, wr} for that side.
  const reach = (M, side, target, init = {}) => { const sh = M.J['sh' + side], el = M.J['el' + side], palm = M.hands[side].wr.children[0]; const q = [...(init.sh || [-1, 0, 0]), (init.el || [-0.5, 0, 0])[0]];
    const setq = () => { sh.rotation.set(q[0], q[1], q[2]); el.rotation.set(q[3], 0, 0); sh.updateMatrixWorld(true); };
    const err = () => { setq(); return palm.getWorldPosition(V3(0, 0, 0)).distanceTo(target); };
    M.root.updateMatrixWorld(true); let e = err(), step = 0.25;
    for (let it = 0; it < 90 && e > 0.005; it++) { let improved = false; for (let k = 0; k < 4; k++) for (const sg of [1, -1]) { const old = q[k]; q[k] += sg * step; if (k === 3) q[3] = Math.min(0, Math.max(-2.4, q[3])); const e2 = err(); if (e2 < e) { e = e2; improved = true; break; } q[k] = old; } if (!improved) step *= 0.6; }
    setq(); return { ['sh' + side]: [q[0], q[1], q[2]], ['el' + side]: [q[3], 0, 0], err: e }; };
  const place = (M, x, z, ry = 0, y = 0) => { M.root.position.set(x, y, z); M.root.rotation.set(0, ry, 0); M.root.visible = true; };
  const headPos = M => { M.root.updateMatrixWorld(true); return M.head.getWorldPosition(V3(0, 0, 0)); };

  // ================================================================ VFX
  const softTex = canvasTex(128, 128, (x, w, h) => { const g = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,0.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
  const smokeTex = canvasTex(256, 256, (x, w, h) => { const r = rng(77); x.clearRect(0, 0, w, h); for (let i = 0; i < 90; i++) { const cx = w / 2 + (r() - 0.5) * w * 0.5, cy = h / 2 + (r() - 0.5) * h * 0.5, rr = 20 + r() * 50; const g = x.createRadialGradient(cx, cy, 0, cx, cy, rr); g.addColorStop(0, `rgba(255,255,255,${0.08 + r() * 0.08})`); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); } });
  // points: positions are computed per frame by fn(i, t) -> [x,y,z,size,alpha]
  const pointsMat = (col, add = true) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending,
    uniforms: { map: { value: softTex }, col: { value: new THREE.Color(col) }, scale: { value: H * 0.5 } },
    vertexShader: `uniform float scale; attribute float sz; attribute float al; varying float vA; void main(){ vA=al; vec4 mv=modelViewMatrix*vec4(position,1.); gl_PointSize=min(sz*scale/max(0.1,-mv.z), 36.); gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `uniform sampler2D map; uniform vec3 col; varying float vA; void main(){ vec4 t=texture2D(map,gl_PointCoord); gl_FragColor=vec4(col*t.rgb, t.a*vA); }` });
  const pts = (n, col, fn, add = true) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('sz', new THREE.BufferAttribute(new Float32Array(n), 1)); g.setAttribute('al', new THREE.BufferAttribute(new Float32Array(n), 1));
    const p = new THREE.Points(g, pointsMat(col, add)); p.frustumCulled = false; S.add(p); p.upd = t => { const P = g.attributes.position, Z = g.attributes.sz, A = g.attributes.al; for (let i = 0; i < n; i++) { const r = fn(i, t); P.setXYZ(i, r[0], r[1], r[2]); Z.setX(i, r[3]); A.setX(i, r[4]); } P.needsUpdate = Z.needsUpdate = A.needsUpdate = true; }; return p; };
  const hash = i => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  // shader flame billboard
  const flameMat = (c1 = 0xffd070, c2 = 0xff4a10) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { t: { value: 0 }, c1: { value: new THREE.Color(c1) }, c2: { value: new THREE.Color(c2) }, seed: { value: 0 }, power: { value: 1 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform float t,seed,power; uniform vec3 c1,c2; varying vec2 vUv;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p*=2.03;a*=.5;}return v;}
      void main(){ vec2 uv=vUv; float y=uv.y; vec2 q=vec2(uv.x*3.,y*2.-t*2.2+seed); float d=fbm(q)*0.55+fbm(q*2.3+3.)*0.3;
        float w=0.36*(1.-y)*(1.-y)+0.05; float x=abs(uv.x-0.5+ (d-0.45)*0.35*y); float m=smoothstep(w,w*0.35,x)*smoothstep(1.0,0.35,y+d*0.35)*smoothstep(0.0,0.08,y);
        vec3 col=mix(c2,c1,smoothstep(0.2,0.9,m))*(1.5+2.0*m)*power; gl_FragColor=vec4(col*m, m); }` });
  const flames = [];
  const flame = (parent, x, y, z, w = 0.6, h = 1.2, c1, c2) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), flameMat(c1, c2)); m.position.set(x, y + h / 2, z); m.material.uniforms.seed.value = x * 3.1 + z * 1.7; parent.add(m); flames.push(m); return m; };
  // light shaft: open cone, additive, fades along length and at grazing angles
  const shaftMat = (col, a = 0.25) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { col: { value: new THREE.Color(col) }, a: { value: a }, t: { value: 0 } },
    vertexShader: `varying vec2 vUv; varying vec3 vN, vV; void main(){ vUv=uv; vec4 mv=modelViewMatrix*vec4(position,1.); vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `uniform vec3 col; uniform float a,t; varying vec2 vUv; varying vec3 vN,vV; void main(){ float f=pow(abs(dot(vN,vV)),2.0); float along=smoothstep(0.,0.15,vUv.y)*smoothstep(1.,0.5,vUv.y); float st=0.75+0.25*sin(vUv.x*60.+t*0.7)*sin(vUv.x*23.-t*0.4);
      gl_FragColor=vec4(col*a*f*along*st,1.); }` });
  const shaft = (r0, r1, len, col, a) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, len, 32, 1, true), shaftMat(col, a)); m.geometry.translate(0, -len / 2, 0); S.add(m); return m; };
  const smokeM = (col, op) => new THREE.SpriteMaterial({ map: smokeTex, color: col, transparent: true, depthWrite: false, opacity: op });
  const ring = (col) => { const m = new THREE.Mesh(new THREE.RingGeometry(0.85, 1, 96), new THREE.MeshBasicMaterial({ color: new THREE.Color(col), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); S.add(m); return m; };

  // ================================================================ post pipeline
  const mkRT = (ms = 4) => { const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: ms }); rt.depthTexture = new THREE.DepthTexture(W, H); rt.depthTexture.type = THREE.UnsignedIntType; return rt; };
  const rtScene = mkRT(4), rtA = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType }), rtB = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
  const bloom = new window.POST.UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.4, 0.5, 1.6);
  const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quadScene = new THREE.Scene(), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false; quadScene.add(quad);
  const postMat = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false,
    uniforms: { tCol: { value: null }, tDep: { value: null }, near: { value: 0.05 }, far: { value: 400 }, focus: { value: 5 }, aper: { value: 0.0 }, maxB: { value: 14 }, exposure: { value: 1 }, flash: { value: 0 }, flashCol: { value: new THREE.Color(1, 0.95, 0.85) },
      lift: { value: new THREE.Vector3(0.0, 0.01, 0.02) }, gain: { value: new THREE.Vector3(1.05, 1.0, 0.94) }, sat: { value: 1.08 }, vig: { value: 0.35 }, ca: { value: 0.0015 }, grain: { value: 0.035 }, time: { value: 0 }, res: { value: new THREE.Vector2(W, H) } },
    vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
    fragmentShader: `uniform sampler2D tCol, tDep; uniform float near, far, focus, aper, maxB, exposure, flash, sat, vig, ca, grain, time; uniform vec3 flashCol, lift, gain; uniform vec2 res; varying vec2 vUv;
      float lin(float d){ float z=d*2.-1.; return 2.*near*far/(far+near-z*(far-near)); }
      float coc(vec2 uv){ float z=lin(texture2D(tDep,uv).x); return clamp(aper*abs(z-focus)/max(z,0.01)*res.y, 0., maxB); }
      vec3 aces(vec3 x){ return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14),0.,1.); }
      void main(){ vec2 uv=vUv; vec2 px=1./res; float c0=coc(uv); vec3 acc=vec3(0.); float wsum=0.;
        if (aper>0.0) { float zc=lin(texture2D(tDep,uv).x); for(int i=0;i<32;i++){ float fi=float(i); float r=sqrt((fi+0.5)/32.)*maxB; float a=fi*2.39996; vec2 su=uv+vec2(cos(a),sin(a))*r*px;
            float zs=lin(texture2D(tDep,su).x); float cs=clamp(aper*abs(zs-focus)/max(zs,0.01)*res.y,0.,maxB); if(zs>zc+0.05) cs=min(cs,c0); float w=smoothstep(r-1.5,r+0.5,cs)+(i==0?1.:0.);
            vec3 s; s.r=texture2D(tCol,su+vec2(ca*(su.x-.5),0.)).r; s.g=texture2D(tCol,su).g; s.b=texture2D(tCol,su-vec2(ca*(su.x-.5),0.)).b; acc+=s*w; wsum+=w; } acc/=max(wsum,0.001); }
        else { acc.r=texture2D(tCol,uv+vec2(ca*(uv.x-.5),0.)).r; acc.g=texture2D(tCol,uv).g; acc.b=texture2D(tCol,uv-vec2(ca*(uv.x-.5),0.)).b; }
        vec3 c=acc*exposure; c=aces(c); c=pow(c,vec3(1./2.2));
        c=c*gain+lift*(1.-c); float l=dot(c,vec3(.299,.587,.114)); c=mix(vec3(l),c,sat);
        vec2 d=uv-.5; d.x*=res.x/res.y; c*=1.-vig*smoothstep(0.25,0.95,length(d)*1.25);
        float g=fract(sin(dot(uv*res+time*61.,vec2(12.9898,78.233)))*43758.5453); c+=(g-.5)*grain;
        c=mix(c,flashCol,clamp(flash,0.,1.)); gl_FragColor=vec4(c,1.); }` });
  const mixMat = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, transparent: false, uniforms: { a: { value: null }, b: { value: null }, k: { value: 0 }, hud: { value: null }, fade: { value: 0 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
    fragmentShader: `uniform sampler2D a,b,hud; uniform float k,fade; varying vec2 vUv; void main(){ vec3 c=mix(texture2D(a,vUv).rgb,texture2D(b,vUv).rgb,k); vec4 h=texture2D(hud,vUv); c=mix(c,h.rgb,h.a); c*=1.-fade; gl_FragColor=vec4(c,1.); }` });
  const hudTex = K.canvasTex(W, H, () => {}); hudTex.colorSpace = THREE.NoColorSpace; mixMat.uniforms.hud.value = hudTex;
  const CAM = new THREE.PerspectiveCamera(35, W / H, 0.05, 500);
  // camera state set by shots: C.cam(pos, look, {fov, focus, aper, roll, shake})
  let camS = null;
  C.cam = (pos, look, o = {}) => { camS = Object.assign({ pos: pos.slice ? V3(...pos) : pos, look: look.slice ? V3(...look) : look, fov: 35, focus: null, aper: 0.0, roll: 0, shake: 0 }, o); };
  // per-shot grade/fx state
  let fx = null; const FX0 = () => ({ exposure: 1.02, flash: 0, lift: [0, 0, 0.02], gain: [1.02, 1, 0.98], sat: 1.05, vig: 0.25, ca: 0.0008, bloom: 0.18, bloomR: 0.4, bloomT: 2.2, grain: 0.02 });
  C.grade = o => Object.assign(fx, o);
  function renderShot(i, t, target) {
    camS = null; fx = FX0(); C.HUD = null;
    for (const f of hideables) f.visible = false; heroes.forEach(M => { M.root.visible = false; });
    const s = shotSpan(i); SH[LINES[i].id](t, prog(t, s.a, s.b), s);
    for (const f of flames) { f.material.uniforms.t.value = t; f.quaternion.copy(CAM.quaternion); }
    if (onFrame) onFrame(t);
    const c = camS || { pos: V3(0, 2, 8), look: V3(0, 1, 0), fov: 35, aper: 0, roll: 0, shake: 0 };
    const sh = c.shake || 0, sx = (Math.sin(t * 37.1) + Math.sin(t * 23.7) * 0.6) * sh, sy = (Math.cos(t * 31.3) + Math.sin(t * 19.1) * 0.6) * sh;
    CAM.position.copy(c.pos); CAM.fov = c.fov; CAM.updateProjectionMatrix(); CAM.up.set(Math.sin(c.roll), Math.cos(c.roll), 0); CAM.lookAt(c.look);
    CAM.translateX(sx * 0.6); CAM.translateY(sy * 0.6);
    for (const f of flames) f.quaternion.copy(CAM.quaternion);
    if (C.onCam) C.onCam(CAM, t);
    R.setRenderTarget(rtScene); R.clear(); R.render(S, CAM);
    bloom.strength = fx.bloom; bloom.radius = fx.bloomR; bloom.threshold = fx.bloomT; bloom.render(R, null, rtScene, 0, false);
    const U = postMat.uniforms; U.tCol.value = rtScene.texture; U.tDep.value = rtScene.depthTexture; U.near.value = CAM.near; U.far.value = CAM.far;
    U.focus.value = c.focus || c.pos.distanceTo(c.look); U.aper.value = c.aper || 0; U.exposure.value = fx.exposure; U.flash.value = fx.flash; U.lift.value.set(...fx.lift); U.gain.value.set(...fx.gain); U.sat.value = fx.sat; U.vig.value = fx.vig; U.ca.value = fx.ca; U.grain.value = fx.grain; U.time.value = t;
    quad.material = postMat; R.setRenderTarget(target); R.render(quadScene, quadCam); R.setRenderTarget(null);
    return C.HUD;
  }
  // ================================================================ TOON + INK OUTLINES (Maddy's reference, 29 Nov 2026: flat cel shading, dark ink lines, painted look)
  const toonGrad = (() => { const g = new THREE.DataTexture(new Uint8Array([120, 120, 120, 255, 200, 200, 200, 255, 255, 255, 255, 255]), 3, 1, THREE.RGBAFormat); g.magFilter = g.minFilter = THREE.NearestFilter; g.needsUpdate = true; return g; })();
  const toonCache = new Map();
  const toToon = m => { if (!m || m.isShaderMaterial || m.isMeshBasicMaterial || m.isSpriteMaterial || m.isPointsMaterial || m.isMeshToonMaterial) return m; if (toonCache.has(m)) return toonCache.get(m);
    const metal = (m.metalness || 0) > 0.5; const col = new THREE.Color(m.color || 0xffffff); if (metal) col.lerp(new THREE.Color(0xffd36a), 0.3);
    const t = new THREE.MeshToonMaterial({ color: col, map: m.map || null, vertexColors: !!m.vertexColors, side: m.side, transparent: m.transparent, opacity: m.opacity, alphaTest: m.alphaTest, gradientMap: toonGrad, depthWrite: m.depthWrite,
      emissive: metal ? new THREE.Color(0x4a3000) : (m.emissive || new THREE.Color(0)), emissiveIntensity: metal ? 1 : (m.emissiveIntensity ?? 1), emissiveMap: m.emissiveMap || null });
    if (m.onBeforeCompile && m.onBeforeCompile.toString().indexOf('cMap') >= 0) t.onBeforeCompile = m.onBeforeCompile;
    toonCache.set(m, t); return t; };
  const outlineMat = (col = 0x2a1a10) => { const m = new THREE.MeshBasicMaterial({ color: col, side: THREE.BackSide }); m.userData.uW = { value: 0.004 };
    m.onBeforeCompile = sh => { sh.uniforms.uW = m.userData.uW; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uW;').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += normalize(normal) * uW;'); };
    return m; };
  C.toonify = (o = {}) => { const skip = new Set(o.skip || []), outl = [], isSkip = q => { let p = q; while (p) { if (skip.has(p)) return true; p = p.parent; } return false; };
    S.traverse(q => { if (!(q.isMesh) || q.isSprite || q.isInstancedMesh || isSkip(q)) return; q.material = Array.isArray(q.material) ? q.material.map(toToon) : toToon(q.material);
      const mt = Array.isArray(q.material) ? q.material[0] : q.material; if (!mt || mt.transparent || mt.isShaderMaterial || mt.isMeshBasicMaterial || !q.geometry.attributes.normal) return; outl.push(q); });
    for (const q of outl) { q.updateMatrixWorld(true); const ws = q.getWorldScale(V3(0, 0, 0)).x || 1, sz = (q.geometry.boundingSphere || (q.geometry.computeBoundingSphere(), q.geometry.boundingSphere)).radius * ws;
      if (sz < (o.minSize || 0.06)) continue;
      const om = outlineMat(o.color || 0x241408); const base = (o.width || 0.0035) * Math.min(1.6, Math.max(0.12, sz < 0.15 ? sz / 0.3 : Math.sqrt(sz / 0.3)));
      let ol; if (q.isSkinnedMesh) { ol = new THREE.SkinnedMesh(q.geometry, om); ol.bind(q.skeleton, q.bindMatrix); ol.bindMode = q.bindMode; } else ol = new THREE.Mesh(q.geometry, om);
      if (q.morphTargetInfluences) ol.morphTargetInfluences = q.morphTargetInfluences; ol.frustumCulled = false; ol.castShadow = false; ol.receiveShadow = false; ol.userData.isOutline = true;
      ol.onBeforeRender = (r, s2, cam) => { const wp = q.getWorldPosition(V3(0, 0, 0)); const d = cam.position.distanceTo(wp); om.userData.uW.value = base * Math.min(2.5, Math.max(0.5, d / 3.5)) / (q.getWorldScale(V3(0, 0, 0)).x || 1); };
      q.add(ol); } };

  // ================================================================ timeline
  let SH = null, SRC = null, onFrame = null; const hideables = [];
  C.hideable = (...o) => { hideables.push(...o); return o[0]; };
  const shotSpan = i => ({ a: L[i].t - XF, b: i + 1 < N ? L[i + 1].t + XF * 0.5 : D, t0: L[i].t, t1: L[i].end });
  const label = (x, s, X, Y, size, color, a = 1, font = 'EB Garamond', weight = '600', spacing = 0, italic = false) => { if (a <= 0.001) return; x.save(); x.globalAlpha = a; x.font = `${italic ? 'italic ' : ''}${weight} ${size}px "${font}"`; x.textAlign = 'center'; x.textBaseline = 'middle';
    if (spacing) { try { x.letterSpacing = spacing + 'px'; } catch (e) {} } x.shadowColor = 'rgba(0,0,0,0.65)'; x.shadowBlur = 18; x.fillStyle = color; x.fillText(s, X, Y); x.restore(); };
  const pill = (x, s, a) => { if (a <= 0) return; x.save(); x.globalAlpha = a; x.font = '600 26px "EB Garamond"'; try { x.letterSpacing = '4px'; } catch (e) {} const w = x.measureText(s).width + 44; x.fillStyle = 'rgba(14,10,6,0.62)'; K.rrect(x, 540 - w / 2, 1478, w, 44, 22); x.fill();
    x.fillStyle = '#f2d79a'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, 540, 1501); x.restore(); };
  let hudDirty = true;
  const update = t => {
    let i = 0; for (let k = 0; k < N; k++) if (t >= L[k].t - XF) i = k;
    const st = L[i].t - XF; let hA, hB = null, m = 0;
    if (i > 0 && t < st + XF * 2) { hA = renderShot(i - 1, t, rtA); hB = renderShot(i, t, rtB); m = ease(prog(t, st, st + XF * 2)); } else hA = renderShot(i, t, rtA);
    const cut = LINES[i].cut; if (cut && i > 0 && t < st + XF * 2) m = t < L[i].t - 0.02 ? 0 : 1;      // hard cut lines
    mixMat.uniforms.a.value = rtA.texture; mixMat.uniforms.b.value = hB ? rtB.texture : rtA.texture; mixMat.uniforms.k.value = m;
    const sid = LINES[i].id, hasHud = hA || hB || (SRC && SRC[sid]);
    if (hasHud || hudDirty) { hudTex.redraw(x => { x.clearRect(0, 0, W, H); if (hA) { x.save(); x.globalAlpha = 1 - m; hA(x); x.restore(); } if (hB) { x.save(); x.globalAlpha = m; hB(x); x.restore(); }
        if (SRC && SRC[sid]) pill(x, SRC[sid], i > 0 && t < st + XF * 2 && SRC[LINES[i - 1].id] !== SRC[sid] ? m : 1);
        const bar = x.createLinearGradient(0, 1150, 0, 1920); bar.addColorStop(0, 'rgba(8,6,4,0)'); bar.addColorStop(0.3, 'rgba(8,6,4,0.35)'); bar.addColorStop(0.6, 'rgba(8,6,4,0.35)'); bar.addColorStop(1, 'rgba(8,6,4,0)'); x.fillStyle = bar; x.fillRect(0, 1150, W, 770); });
      hudDirty = !!hasHud || true; }
    mixMat.uniforms.fade.value = Math.max(t < 0.12 ? 1 - t / 0.12 : 0, t > D - 0.6 ? (t - (D - 0.6)) / 0.6 : 0);
    quad.material = mixMat; R.setRenderTarget(null); R.render(quadScene, quadCam);
  };
  K.draw = () => {};
  C.finish = ({ SH: sh, SRC: src = null, SFX = [], onFrame: of = null }) => { SH = sh; SRC = src; onFrame = of;
    return { duration: D, update, shots: [{ t: [0, 1], from: { pos: [0, 2, 8], look: [0, 1, 0] } }], sfx: SFX.filter(s => isFinite(s[1])), watermark: false, endCard: false, music: {}, capFont: 'Fredoka Light', capMarginV: 520, capSize: 64 }; };
  Object.assign(C, { THREE, S, R, PI, TAU, clamp, lerp, ease, eo, ei, prog, sst, gs, rng, hash, V3, L, LINES, N, IDX, Bt, Et, F, D, XF, W, H, mat, GOLD, GOLD2, RUBY, EMER, PEARL, skinMat, silk, clothTex, hairMat, canvasTex, softTex, smokeTex,
    shadowAll, tube, merge, paint, limb, lathe, makeHead, hero, human, gltfChar, life, reach, heroes, makeCrown, makeMace, POSE, mixP, add, track, place, headPos, pts, flame, flames, flameMat, shaft, smokeM, ring, label, pill, setEnv, CAM, postMat });
  return C;
};
