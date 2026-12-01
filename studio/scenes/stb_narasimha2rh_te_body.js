// Narasimha Part 2/3 — Prahlada. REAL-HUMAN 3D look (CINEMA_KIT + MakeHuman GLB characters with life motion + lip-sync), 30 Nov 2026.
// Painted skies: kv_day.jpg (Narada's lime-green ashram + the turquoise gurukul) and as_night.jpg (the night cliff), DreamHills. The obsidian-emerald asura court
// from part 1. Every attempt on the boy fails without harm being shown: spears shatter in a golden light, elephants kneel, snakes turn into flower garlands,
// a glow carries him down from the cliff, the poison cup turns to light, the fire ring does not touch him. Cast: Hiranyakashipu, Prahlada, Kayadhu, Narada, Indra, a guru.
window.SCENE = {
  assets: ['assets/myth/hiranyakashipu.glb', 'assets/myth/prahlada.glb', 'assets/myth/kayadhu.glb', 'assets/myth/narada.glb', 'assets/myth/indra.glb', 'assets/myth/vyasa.glb'],
  images: ['assets/paint/kv_day.jpg', 'assets/paint/as_night.jpg'], setup: { bg: 0x000000, fog: null, fov: 35, bloom: null }, lines: window.STB_LINES,
  build(K, T) {
    const C = window.CINEMA(K, T);
    const { THREE, S, PI, TAU, clamp, lerp, ease, eo, ei, prog, rng, hash, V3, Bt, Et, F, D, mat, GOLD, GOLD2, RUBY, EMER, canvasTex, softTex, shadowAll, tube, lathe, gltfChar, life, POSE, mixP, place, headPos, pts, label, flame } = C;
    const VO = t => K.voice('narrator', t);
    const ov = (a, b) => Object.assign({}, a, b, { face: Object.assign({}, a.face || {}, b.face || {}) });
    const imgTex = url => { const t = new THREE.Texture(window.IMAGES[url]); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.MirroredRepeatWrapping; t.repeat.set(2, 1); t.needsUpdate = true; t.anisotropy = 4; return t; };
    const PAINT = { day: imgTex('assets/paint/kv_day.jpg'), night: imgTex('assets/paint/as_night.jpg') };
    const RB = 170, HB = RB * PI * 1536 / 4096, HOR = 0.69;
    const backM = new THREE.MeshBasicMaterial({ map: PAINT.day, side: THREE.BackSide, fog: false, depthWrite: false });
    const back = new THREE.Mesh(new THREE.CylinderGeometry(RB, RB, HB, 128, 1, true), backM); back.position.y = 1.2 + (HOR - 0.5) * HB; back.renderOrder = -2; S.add(back);
    const domeM = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { top: { value: new THREE.Color(0x2f6fd0) }, hor: { value: new THREE.Color(0xf1dcc4) } },
      vertexShader: `varying vec3 vD; void main(){ vD=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `uniform vec3 top, hor; varying vec3 vD; void main(){ float h=clamp(vD.y,0.,1.); gl_FragColor=vec4(mix(hor,top,pow(h,0.45)),1.); }` });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(RB + 20, 48, 24), domeM); dome.renderOrder = -3; S.add(dome);
    S.fog = new THREE.Fog(0xe8f0d0, 40, 150);
    // outdoor ground: lime-green grass
    const outdoor = new THREE.Group(); S.add(outdoor);
    const grassTex = canvasTex(1024, 1024, (x, w, h) => { x.fillStyle = '#8cc24a'; x.fillRect(0, 0, w, h); const r = rng(5);
      for (let i = 0; i < 160; i++) { const cx = r() * w, cy = r() * h, rr = 40 + r() * 140; const g = x.createRadialGradient(cx, cy, 0, cx, cy, rr); const c = r() < 0.5 ? '110,170,50' : '180,210,100'; g.addColorStop(0, `rgba(${c},0.45)`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.fillRect(0, 0, w, h); }
      for (let i = 0; i < 8000; i++) { const px = r() * w, py = r() * h; x.strokeStyle = `rgba(${90 + r() * 60},${150 + r() * 60},${40 + r() * 30},${0.3 + r() * 0.3})`; x.lineWidth = 1 + r() * 1.5; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (r() - 0.5) * 6, py - 6 - r() * 10); x.stroke(); } });
    grassTex.repeat.set(26, 26); const groundM = new THREE.MeshStandardMaterial({ map: grassTex, roughness: 1 });
    { const g = new THREE.Mesh(new THREE.CircleGeometry(RB - 5, 96), groundM); g.rotation.x = -PI / 2; g.receiveShadow = true; outdoor.add(g);
      const n = 260, r = rng(7), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
      const trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.12, 0.18, 2.6, 6).translate(0, 1.3, 0), mat(0x5a3a2a, { roughness: 1 }), n);
      const crown = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1.4, 1).translate(0, 3.2, 0), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, flatShading: true }), n); let i = 0;
      for (let k = 0; k < 3000 && i < n; k++) { const x = (r() - 0.5) * 120, z = 20 - r() * 110; if (Math.abs(x) < 9 && z > -14 && z < 12) continue; if (Math.abs(x - 30) < 12 && Math.abs(z) < 12) continue;
        const s = 0.8 + r() * 0.6; q.setFromEuler(new THREE.Euler(0, r() * TAU, 0)); m4.compose(V3(x, 0, z), q, V3(s, s, s)); trunk.setMatrixAt(i, m4); crown.setMatrixAt(i, m4); crown.setColorAt(i, c.setHSL(0.24 + r() * 0.08, 0.55, 0.32 + r() * 0.12)); i++; }
      trunk.count = crown.count = i; trunk.castShadow = crown.castShadow = true; outdoor.add(trunk, crown); }
    // Narada's ashram: round huts + a tulsi altar
    const ASH = V3(0, 0, 0); { const g = new THREE.Group(); g.position.copy(ASH); outdoor.add(g);
      for (const [hx, hz] of [[-3.6, -3.4], [3.8, -4.2]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.6, 1.7, 16), mat(0xd8b880, { roughness: 1 })); w.position.set(hx, 0.85, hz); g.add(w); const rf = new THREE.Mesh(new THREE.ConeGeometry(2.1, 1.7, 16), mat(0xb89a4a, { roughness: 1 })); rf.position.set(hx, 2.5, hz); g.add(rf); }
      const alt = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.8, 0.7), mat(0xc84a2a)); alt.position.set(0, 0.4, -2.2); g.add(alt); const tul = new THREE.Mesh(new THREE.IcosahedronGeometry(0.4, 1), mat(0x3a8a3a, { flatShading: true })); tul.position.set(0, 1.1, -2.2); g.add(tul); shadowAll(g); }
    // turquoise gurukul pavilion with low desks (at x = 30)
    const GK = V3(30, 0, 0); { const g = new THREE.Group(); g.position.copy(GK); outdoor.add(g); const tile = canvasTex(256, 256, (x, w, h) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = (i + j) % 2 ? '#2ab8b0' : '#f4e8c8'; x.fillRect(i * 32, j * 32, 32, 32); } });
      const fl = new THREE.Mesh(new THREE.BoxGeometry(10, 0.25, 9), new THREE.MeshStandardMaterial({ map: tile, roughness: 0.4 })); fl.position.y = 0.125; g.add(fl);
      for (const [px, pz] of [[-4.6, -4], [4.6, -4], [-4.6, 4], [4.6, 4], [-4.6, 0], [4.6, 0]]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 3.6, 16), mat(0x2ab8b0, { roughness: 0.3 })); p.position.set(px, 2.05, pz); g.add(p); }
      const rf = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.3, 9.6), mat(0xf2c040)); rf.position.y = 4.0; g.add(rf); const rf2 = new THREE.Mesh(new THREE.ConeGeometry(6.6, 1.6, 4), mat(0x1a8a84)); rf2.rotation.y = PI / 4; rf2.position.y = 4.95; rf2.scale.set(1, 1, 0.9); g.add(rf2);
      for (let i = 0; i < 6; i++) { const d = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.3, 0.5), mat(0x8a5a2a)); d.position.set(-2.4 + (i % 3) * 2.4, 0.4, 0.6 + Math.floor(i / 3) * 1.8); g.add(d); } shadowAll(g); }
    // classmates (instanced small seated figures)
    { const parts = []; const ad = (gg, col) => { C.paint(gg, () => new THREE.Color(col)); parts.push(gg); }; const b = new THREE.CapsuleGeometry(0.17, 0.35, 4, 8); b.translate(0, 0.45, 0); ad(b, 0xf0c030); const hd = new THREE.SphereGeometry(0.13, 10, 8); hd.translate(0, 0.9, 0); ad(hd, 0xb07a50); const bn = new THREE.SphereGeometry(0.07, 8, 6); bn.translate(0, 1.03, -0.04); ad(bn, 0x1a1210);
      const geo = C.merge(parts), im = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 }), 5); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(); q.setFromEuler(new THREE.Euler(0, PI, 0));
      for (let i = 0; i < 5; i++) { const k = i < 2 ? i : i + 1; m4.compose(V3(GK.x - 2.4 + (k % 3) * 2.4, 0.25, GK.z + 0.05 + Math.floor(k / 3) * 1.8), q, V3(1, 1, 1)); im.setMatrixAt(i, m4); } outdoor.add(im); }
    // night cliff (at x = -40)
    const cliff = new THREE.Group(); S.add(cliff); const CL = V3(-40, 0, -10);
    { const rm = new THREE.MeshStandardMaterial({ color: 0x3a3a4a, roughness: 1, flatShading: true }); const g = new THREE.CylinderGeometry(6, 9, 14, 9, 4); const p = g.attributes.position; const r = rng(3); for (let i = 0; i < p.count; i++) { p.setX(i, p.getX(i) * (0.85 + r() * 0.3)); p.setZ(i, p.getZ(i) * (0.85 + r() * 0.3)); } g.computeVertexNormals();
      const m = new THREE.Mesh(g, rm); m.position.set(CL.x, 7, CL.z); cliff.add(m); const gr = new THREE.Mesh(new THREE.CircleGeometry(RB - 5, 64), new THREE.MeshStandardMaterial({ color: 0x2a3a30, roughness: 1 })); gr.rotation.x = -PI / 2; gr.position.y = -0.01; cliff.add(gr); shadowAll(cliff); }
    const CTOP = V3(CL.x + 4.5, 14, CL.z + 2);
    // asura court: obsidian floor, emerald-veined pillars, gold throne, torches
    const court = new THREE.Group(); court.position.set(0, 0, 40); S.add(court);
    const veinTex = canvasTex(256, 512, (x, w, h) => { x.fillStyle = '#0a0c0e'; x.fillRect(0, 0, w, h); const r = rng(9); for (let i = 0; i < 26; i++) { x.strokeStyle = `rgba(40,${200 + r() * 55},${120 + r() * 60},${0.5 + r() * 0.5})`; x.lineWidth = 1 + r() * 3; x.beginPath(); let px = r() * w, py = 0; x.moveTo(px, py); while (py < h) { px += (r() - 0.5) * 40; py += 20 + r() * 30; x.lineTo(px, py); } x.stroke(); } });
    const veinM = new THREE.MeshStandardMaterial({ map: veinTex, emissiveMap: veinTex, emissive: new THREE.Color(0.6, 1.0, 0.8), emissiveIntensity: 0.3, roughness: 0.25, metalness: 0.2 });
    const obsM = new THREE.MeshPhysicalMaterial({ color: 0x0a0c10, roughness: 0.12, clearcoat: 1, metalness: 0.3 });
    { const fl = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), obsM); fl.rotation.x = -PI / 2; fl.receiveShadow = true; court.add(fl);
      for (let i = 0; i < 10; i++) { const side = i < 5 ? -1 : 1, k = i % 5; const p = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.5, 7, 20), veinM); p.position.set(side * 3.6, 3.5, 2 - k * 3.2); court.add(p);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.3, 1.2), GOLD2); cap.position.set(side * 3.6, 7.05, 2 - k * 3.2); court.add(cap); const base = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.3, 1.2), GOLD2); base.position.set(side * 3.6, 0.15, 2 - k * 3.2); court.add(base);
        if (k % 2 === 0) { const tb = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.06, 0.3, 8), GOLD); tb.position.set(side * 3.0, 2.4, 2 - k * 3.2); court.add(tb); flame(court, side * 3.0, 2.55, 2 - k * 3.2, 0.35, 0.75); } }
      const wall = new THREE.Mesh(new THREE.PlaneGeometry(14, 9), veinM); wall.position.set(0, 4.5, -11); court.add(wall);
      const ceil = new THREE.Mesh(new THREE.PlaneGeometry(14, 26), obsM); ceil.rotation.x = PI / 2; ceil.position.set(0, 7.2, -2); court.add(ceil);
      const th = new THREE.Group(); th.position.set(0, 0, -8); court.add(th); const st = new THREE.Mesh(new THREE.BoxGeometry(3, 0.5, 2.4), GOLD2); st.position.y = 0.25; th.add(st);
      const seat = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.6, 1.0), GOLD); seat.position.set(0, 0.8, -0.2); th.add(seat); const bk = new THREE.Mesh(lathe([[1.2, 0], [1.15, 1.0], [0.9, 1.8], [0.4, 2.3], [0, 2.4]], 32), GOLD); bk.scale.set(1, 1, 0.12); bk.position.set(0, 1.0, -0.75); th.add(bk);
      const gem = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), RUBY); gem.position.set(0, 2.6, -0.68); th.add(gem); shadowAll(court); }
    const THR = V3(0, 0.6 + 0.5, 40 - 8.2);   // seat of the asura throne
    const courtL = new THREE.PointLight(0x40ffb0, 0, 20, 1.2); courtL.position.set(0, 4, 36); S.add(courtL); const torchL = new THREE.PointLight(0xff8a3a, 0, 16, 1.3); torchL.position.set(0, 3, 38); S.add(torchL);
    // props: spears (instanced asura soldiers), elephants, snakes → garlands, poison cup, fire ring
    const gold = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: new THREE.Color(3, 2.4, 1.0), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); S.add(gold); C.hideable(gold);
    const asuras = new THREE.Group(); S.add(asuras); C.hideable(asuras); const spearTips = [];
    { const bm = mat(0x2a2a3a, { roughness: 0.7 }), sk = mat(0x4a3028); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; const g = new THREE.Group(); g.position.set(Math.cos(a) * 1.9, 0, Math.sin(a) * 1.9); g.rotation.y = -a - PI / 2; asuras.add(g);
        const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.9, 4, 10), bm); b.position.y = 1.05; g.add(b); const h = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), sk); h.position.y = 1.85; g.add(h); for (const sx of [-1, 1]) { const hn = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.18, 6), mat(0xe8e0d0)); hn.position.set(sx * 0.1, 2.0, 0); hn.rotation.z = -sx * 0.4; g.add(hn); }
        const sp = new THREE.Group(); sp.position.set(0.25, 1.2, 0.1); g.add(sp); const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 2.0, 6), mat(0x5a3a1a)); sh.rotation.x = PI / 2; sh.position.z = 0.6; sp.add(sh); const tip = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.3, 8), mat(0xc8ccd4, { metalness: 0.8, roughness: 0.3 })); tip.rotation.x = PI / 2; tip.position.z = 1.7; sp.add(tip); spearTips.push(sp); } }
    function elephant() { const g = new THREE.Group(), m = mat(0x7a7a84, { roughness: 0.8 }); const b = new THREE.Mesh(new THREE.SphereGeometry(1.3, 20, 16), m); b.scale.set(1.4, 1, 1); b.position.y = 2.0; g.add(b); const h = new THREE.Mesh(new THREE.SphereGeometry(0.8, 16, 12), m); h.position.set(1.7, 2.5, 0); g.add(h);
      const tr = new THREE.Mesh(tube([V3(2.3, 2.3, 0), V3(2.7, 1.6, 0), V3(2.8, 0.8, 0), V3(2.6, 0.4, 0)], 0.16, 10, 20), m); g.add(tr); for (const sz of [-1, 1]) { const e = new THREE.Mesh(new THREE.CircleGeometry(0.7, 16), mat(0x8a7a84, { side: THREE.DoubleSide })); e.position.set(1.4, 2.6, sz * 0.75); e.rotation.y = PI / 2; g.add(e);
        const tk = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.6, 8), mat(0xfff8e8)); tk.position.set(2.3, 1.9, sz * 0.3); tk.rotation.z = -2.2; g.add(tk); } const cl = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.1, 2.0), mat(0xb8162a)); cl.position.set(0, 3.0, 0); g.add(cl);
      const legs = []; for (const [lx, lz] of [[0.9, 0.6], [0.9, -0.6], [-0.9, 0.6], [-0.9, -0.6]]) { const lg = new THREE.Group(); lg.position.set(lx, 1.4, lz); g.add(lg); const l = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 1.4, 12), m); l.position.y = -0.7; lg.add(l); legs.push(lg); } g.userData.legs = legs; shadowAll(g); S.add(g); C.hideable(g); return g; }
    const eles = [elephant(), elephant()];
    const snakes = [0, 1, 2].map(i => { const ps = []; for (let k = 0; k <= 20; k++) ps.push(V3(Math.cos(k * 0.6) * 0.3, 0.05, k * 0.08)); const m = new THREE.Mesh(tube(ps, 0.045, 8, 40), mat(0x2a5a2a, { roughness: 0.5 })); S.add(m); C.hideable(m); return m; });
    const garlands = [0, 1, 2].map(i => { const m = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.05, 8, 24), mat(0xff9a10, { roughness: 0.9 })); S.add(m); C.hideable(m); return m; });
    const cup = new THREE.Mesh(lathe([[0, 0], [0.06, 0.0], [0.03, 0.04], [0.03, 0.1], [0.09, 0.16], [0.1, 0.2]], 20), GOLD); S.add(cup); C.hideable(cup);
    const fireRing = new THREE.Group(); S.add(fireRing); C.hideable(fireRing); for (let i = 0; i < 22; i++) { const a = i / 22 * TAU; flame(fireRing, Math.cos(a) * 1.5, 0, Math.sin(a) * 1.5, 0.9, 1.8 + hash(i) * 0.6); }
    const fireL = new THREE.PointLight(0xff8a3a, 0, 10, 1.4); S.add(fireL);
    const petalsG = pts(160, new THREE.Color(1.6, 0.8, 1.0), (i, t) => { if (!petalsOn) return [0, -99, 0, 0, 0]; const ph = (t * 0.25 + hash(i)) % 1; return [petalsC.x + (hash(i + 1) - 0.5) * 3, petalsC.y + 3 - ph * 3, petalsC.z + (hash(i + 2) - 0.5) * 3, 0.05, petalsOn * (1 - ph)]; }); let petalsOn = 0, petalsC = V3(0, 0, 0);
    let starsOn = 0; const stars = pts(400, new THREE.Color(2, 2.2, 2.4), (i, t) => { if (!starsOn) return [0, -99, 0, 0, 0]; const a = hash(i) * TAU, e = 0.25 + hash(i + 1) * 1.1; return [Math.cos(a) * Math.cos(e) * 150, Math.sin(e) * 150, Math.sin(a) * Math.cos(e) * 150, 0.4 + hash(i + 2) * 0.7, starsOn * (0.5 + 0.5 * Math.sin(t * 3 + i))]; });
    const womb = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: new THREE.Color(2.4, 2.0, 1.0), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); S.add(womb); C.hideable(womb);
    const chariot = new THREE.Group(); { const d = new THREE.Mesh(new THREE.BoxGeometry(2, 0.16, 1.4), GOLD2); d.position.y = 1.0; chariot.add(d); for (const sz of [-1, 1]) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.06, 10, 32), GOLD); w.position.set(0, 0.85, sz * 0.8); chariot.add(w); } const p = new THREE.Mesh(new THREE.BoxGeometry(2, 0.6, 0.05), mat(0xf4f0e4)); p.position.set(0, 1.4, 0.7); chariot.add(p); shadowAll(chariot); } S.add(chariot); C.hideable(chariot);

    // ================================================================ cast
    const HIR = gltfChar('assets/myth/hiranyakashipu.glb', { seed: 1.4 }), PRH = gltfChar('assets/myth/prahlada.glb', { seed: 3.9 }), KAY = gltfChar('assets/myth/kayadhu.glb', { seed: 4.7 }), NAR = gltfChar('assets/myth/narada.glb', { seed: 5.5 }), IND = gltfChar('assets/myth/indra.glb', { seed: 6.2 }), GUR = gltfChar('assets/myth/vyasa.glb', { seed: 7.7 });
    const TALK = { school: [PRH, 0.7, 1], lap: [HIR, 0.42, 1], answer: [PRH, 0, 1], rage: [HIR, 0.62, 1], safe: [PRH, 0.5, 1] };
    const TALKING = (M, t) => { for (const l of window.STB_LINES) { const tk = TALK[l.id]; if (!tk || tk[0] !== M) continue; const a = Bt(l.id), b = Et(l.id), u = (t - a) / (b - a); if (u >= tk[1] && u < tk[2]) return VO(t); } return 0; };
    const L1 = (M, t, p, o = {}) => M.apply(life(M, t, p, Object.assign({ talk: TALKING(M, t), gesture: TALKING(M, t) ? 0.6 : 0 }, o)), t);
    const SIT = -0.5, CHAIR = { hipL: [-1.45, 0, 0.12], hipR: [-1.45, 0, -0.12], knL: [1.45, 0, 0], knR: [1.45, 0, 0], shL: [-0.25, 0, 0.12], shR: [-0.25, 0, -0.12], elL: [-1.0, 0, 0], elR: [-1.0, 0, 0] };
    const P = { fists: { shL: [-0.1, 0, 0.25], shR: [-0.1, 0, -0.25], elL: [-1.3, 0, 0], elR: [-1.3, 0, 0], curlL: 1.5, curlR: 1.5, chest: [-0.1, 0, 0], neck: [-0.15, 0, 0] },
      carry: { shL: [-0.8, 0, 0.1], shR: [-0.8, 0, -0.1], elL: [-1.2, 0, 0], elR: [-1.2, 0, 0], curlL: 0.8, curlR: 0.8 }, belly: { shL: [-0.25, 0, 0.12], elL: [-1.5, 0, 0], shR: [-0.25, 0, -0.12], elR: [-1.5, 0, 0], curlL: 0.2, curlR: 0.2 },
      tell: { shR: [-0.8, 0.2, -0.2], elR: [-1.0, 0, 0], curlR: 0.2, shL: [-0.3, 0, 0.15], elL: [-0.9, 0, 0] }, hug: { shL: [-0.9, 0.4, 0.2], shR: [-0.9, -0.4, -0.2], elL: [-1.4, 0, 0], elR: [-1.4, 0, 0], curlL: 0.3, curlR: 0.3 },
      pointUp: { shR: [-2.6, 0, -0.2], elR: [-0.2, 0, 0], curlR: 1.3, shL: [0.05, 0, 0.15], elL: [-0.3, 0, 0] } };
    const handP = (M, s = 'R') => { M.root.updateMatrixWorld(true); return M.hands[s].wr.getWorldPosition(V3(0, 0, 0)); };
    // ================================================================ lights
    const sun = new THREE.DirectionalLight(0xfff4e0, 3.2); sun.position.set(20, 40, 25); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 5, far: 140 }); sun.shadow.bias = -0.0005; S.add(sun); S.add(sun.target);
    const hemi = new THREE.HemisphereLight(0xfff0d8, 0x7a9a50, 1.0); S.add(hemi); const key = new THREE.PointLight(0xffd8a8, 0, 8, 1.4); S.add(key);
    C.setEnv(d => [0.55 + d.y * 0.2, 0.55 + d.y * 0.2, 0.5 + d.y * 0.35]); const ENV_DAY = S.environment; C.setEnv(d => [0.06 + d.y * 0.03, 0.12 + d.y * 0.06, 0.12 + d.y * 0.08]); const ENV_DARK = S.environment;
    const lights = (m, o = {}) => { const dk = m === 'court' || m === 'night'; back.visible = m !== 'court'; outdoor.visible = m === 'day'; court.visible = m === 'court'; cliff.visible = m === 'night'; backM.map = m === 'night' ? PAINT.night : PAINT.day; backM.needsUpdate = true; backM.color.set(m === 'night' ? 0x8aa0a8 : 0xffffff);
      domeM.uniforms.top.value.set(m === 'court' ? 0x020604 : m === 'night' ? 0x050c18 : 0x2f6fd0); domeM.uniforms.hor.value.set(m === 'court' ? 0x0a1a12 : m === 'night' ? 0x3a6a68 : 0xf1dcc4);
      S.environment = dk ? ENV_DARK : ENV_DAY; sun.intensity = o.sun ?? (m === 'court' ? 1.2 : m === 'night' ? 1.3 : 3.2); sun.color.set(m === 'court' ? 0xffd8a8 : m === 'night' ? 0xc8f0ff : 0xfff4e0); sun.position.set(m === 'court' ? 4 : 20, 40, m === 'court' ? 60 : 25);
      hemi.intensity = dk ? 0.5 : 1.0; hemi.color.set(m === 'court' ? 0x8ab8a0 : m === 'night' ? 0x8ab8c0 : 0xfff0d8); S.fog.color.set(m === 'court' ? 0x020604 : m === 'night' ? 0x1c3a40 : 0xe8f0d0); S.fog.near = dk ? 25 : 40; S.fog.far = dk ? 110 : 150;
      courtL.intensity = m === 'court' ? 7 : 0; torchL.intensity = m === 'court' ? 10 : 0; key.intensity = 0; fireL.intensity = 0; petalsOn = 0; starsOn = m === 'night' ? 1 : 0; C.grade(m === 'court' ? { exposure: 1.12, gain: [0.98, 1.04, 1.0] } : m === 'night' ? { exposure: 1.12, gain: [0.94, 1.0, 1.08] } : {}); };
    const keyOn = (M, i = 2.5, col = 0xffd8a8) => { const h = headPos(M); const ry = M.root.rotation.y; key.color.set(col); key.position.copy(h).add(V3(Math.sin(ry) * 1.2 + Math.cos(ry) * 0.6, 0.4, Math.cos(ry) * 1.2 - Math.sin(ry) * 0.6)); key.intensity = i; };
    const chapter = (s1, s2, a) => x => { label(x, s1, 540, 236, 30, '#f2d79a', a, 'EB Garamond', '600', 6); label(x, s2, 540, 278, 26, '#ffffff', a * 0.85, 'EB Garamond', '400', 1, true); };
    const titleHUD = (title, sub, a) => x => { label(x, title, 540, 300, 86, '#ffffff', a, 'EB Garamond', '600', 4); label(x, sub, 540, 378, 30, '#9af0c8', a, 'EB Garamond', '500', 5); x.save(); x.globalAlpha = a * 0.8; x.fillStyle = '#e8c46a'; x.fillRect(470, 336, 140, 2); x.restore(); };
    const camFace = (M, dist, side, up, o = {}) => { const h = headPos(M), ry = M.root.rotation.y, f = V3(Math.sin(ry), 0, Math.cos(ry)), sd = V3(Math.cos(ry), 0, -Math.sin(ry)); C.cam(h.clone().addScaledVector(f, dist).addScaledVector(sd, side).add(V3(0, up, 0)), h.clone().add(V3(0, o.dy ?? -0.05, 0)), Object.assign({ fov: 30, aper: 0.012 }, o)); return h; };
    const onThrone = (M, t, p, f = {}) => { place(M, THR.x, THR.z, 0, THR.y); L1(M, t, ov(Object.assign({}, CHAIR, p), { face: f })); };
    const prayKid = (t, x, z, ry, f = {}, y = 0) => { place(PRH, x, z, ry, y); L1(PRH, t, ov(POSE.namaste, { face: Object.assign({ close: 0.7, smile: 0.4 }, f) }), { energy: 0.5 }); };
    const halo = (M, s = 1.6, a = 1) => { gold.visible = true; gold.position.copy(headPos(M)).add(V3(0, -0.35, -0.15)); gold.scale.setScalar(s); gold.material.opacity = a; };

    // ================================================================ shots
    const SH = {
      recap(t, u) { lights('court'); onThrone(HIR, t, { shL: [-0.25, 0, 0.3], shR: [-0.25, 0, -0.3], elL: [-0.6, 0, 0], elR: [-0.6, 0, 0], curlL: 1.2, curlR: 1.2 }, { smile: 0.4 }); keyOn(HIR, 3, 0x9affd0);
        const k = ease(u); camFace(HIR, lerp(3.6, 1.4, k), 0.35, lerp(-0.3, 0, k), { aper: 0.01, dy: lerp(-0.4, -0.05, k) }); C.HUD = titleHUD('NARASIMHA', 'PART 2/3 · PRAHLADA', clamp(prog(t, 0.4, 1.0)) * (1 - prog(t, 2.8, 3.4))); },
      kayadhu(t, u) { lights('day'); const k = ease(u); chariot.visible = true; chariot.position.set(lerp(6, -2, k), 0, 4); chariot.rotation.y = PI; place(IND, chariot.position.x + 0.3, 4, -PI / 2, 1.08); L1(IND, t, ov(P.carry, { face: { angry: 0.3 } }));
        place(KAY, chariot.position.x - 0.4, 4.1, -PI / 2, 1.08); L1(KAY, t, ov(P.belly, { face: { sad: 0.8, brow: 1, open: 0.3 } })); keyOn(KAY, 2);
        C.cam(V3(chariot.position.x + 1.0, 2.2, 11.5), V3(chariot.position.x, 1.9, 4), { fov: 36, aper: 0.003 }); C.HUD = chapter('KAYADHU', "the asura king's queen", clamp(prog(u, 0.25, 0.4)) * (1 - prog(u, 0.85, 1))); },
      narada(t, u) { lights('day'); place(NAR, ASH.x - 0.6, ASH.z - 0.4, 0.5, 0); L1(NAR, t, ov(POSE.bless, { face: { smile: 0.4 } })); place(KAY, ASH.x + 0.7, ASH.z + 0.3, -PI / 2 - 0.4, 0); L1(KAY, t, ov(P.belly, { face: { smile: 0.2, sad: 0.2 } }));
        const k = ease(u); C.cam(V3(ASH.x + lerp(1.2, 0.6, k), 1.6, ASH.z + lerp(5.5, 4.0, k)), V3(ASH.x, 1.4, ASH.z), { fov: 38, aper: 0.005 }); C.HUD = chapter("NARADA'S ASHRAM", '', clamp(prog(u, 0.1, 0.25)) * (1 - prog(u, 0.8, 0.95))); },
      womb(t, u) { lights('day', { sun: 2.6 }); place(NAR, ASH.x - 1.4, ASH.z + 0.9, PI / 2 + 0.3, SIT); L1(NAR, t, ov(POSE.crossleg, P.tell), { gesture: 0.7 }); place(KAY, ASH.x + 0.7, ASH.z + 0.3, -PI / 2 - 0.4, SIT); L1(KAY, t, ov(POSE.crossleg, ov(P.belly, { face: { smile: 0.45, close: 0.3 } })));
        KAY.root.updateMatrixWorld(true); const sp = KAY.B.spine_01.getWorldPosition(V3(0, 0, 0)); womb.visible = true; womb.position.copy(sp).add(V3(-0.1, 0.08, 0.15)); womb.scale.setScalar(0.4 + 0.08 * Math.sin(t * 3) + ease(prog(u, 0.6, 1)) * 0.3);
        const k = ease(u); camFace(KAY, lerp(2.2, 1.6, k), -0.5, 0.05, { aper: 0.008, dy: -0.35, fov: 34 }); C.grade({ bloom: 0.3, bloomT: 1.4 }); },
      school(t, u) { lights('day'); place(GUR, GK.x, GK.z - 2.4, 0, 0.25); L1(GUR, t, ov(P.tell, { face: { brow: 0.3 } }), { gesture: 0.5 }); prayKid(t, GK.x + 2.4, GK.z + 2.4 - 1.8 + 0.2, PI + 0.0, { close: 0 }, 0.25 + SIT * 0.7); PRH.apply(life(PRH, t, ov(POSE.crossleg, ov(POSE.namaste, { face: { smile: 0.5 } })), { talk: TALKING(PRH, t), energy: 0.5 }), t);
        const k = ease(u); if (u < 0.6) C.cam(V3(GK.x + lerp(4, 3, k), lerp(2.2, 1.9, k), GK.z + lerp(6.5, 5.5, k)), V3(GK.x, 1.0, GK.z), { fov: 42, aper: 0.003 }); else camFace(PRH, 1.0, 0.25, 0.08, { aper: 0.014 });
        C.HUD = chapter('GURUKULA', '', clamp(prog(u, 0.05, 0.18)) * (1 - prog(u, 0.45, 0.55))); },
      lap(t, u) { lights('court'); onThrone(HIR, t, { shR: [-0.9, -0.5, -0.4], elR: [-0.5, 0, 0], curlR: 0.3 }, { smile: 0.5 }); place(PRH, THR.x + 0.75, THR.z + 0.55, -PI / 2 + 0.3, 0); L1(PRH, t, ov(POSE.stand, { face: { smile: 0.5 } }));
        keyOn(HIR, 3, 0xffd8a8); const k = ease(u); if (u < 0.42) C.cam(V3(THR.x + lerp(1.8, 1.4, k), 1.5, THR.z + lerp(3.4, 2.8, k)), V3(THR.x + 0.35, 1.3, THR.z + 0.2), { fov: 38, aper: 0.005 }); else camFace(HIR, 1.2, 0.35, 0.0, { aper: 0.012 }); },
      answer(t, u) { lights('court'); onThrone(HIR, t, { shR: [-0.9, -0.5, -0.4], elR: [-0.5, 0, 0], curlR: 0.3 }, { smile: lerp(0.5, 0, ease(u)), brow: ease(u) * 0.6 }); place(PRH, THR.x + 0.75, THR.z + 0.55, -PI / 2 + 0.3, 0); L1(PRH, t, ov(POSE.namaste, { face: { smile: 0.6 } }));
        keyOn(PRH, 3, 0xffd8a8); camFace(PRH, lerp(1.1, 0.85, ease(u)), -0.2, 0.05, { aper: 0.014 }); halo(PRH, 1.0, 0.4); },
      rage(t, u) { lights('court'); place(HIR, THR.x, THR.z + 1.4, 0, 0); L1(HIR, t, ov(u > 0.6 ? POSE.point : P.fists, { face: { angry: 1 } }), { energy: 1.5 }); place(PRH, THR.x + 0.6, THR.z + 3.0, PI - 0.3, 0); L1(PRH, t, ov(POSE.namaste, { face: { close: 0.4, smile: 0.2 } }));
        keyOn(HIR, 3, 0xff8a4a); const k = ease(u); camFace(HIR, lerp(1.8, 1.1, k), -0.3, -0.25, { aper: 0.012, dy: 0.05, shake: u > 0.6 ? 0.012 : 0 }); C.grade({ gain: [1.08, 0.98, 0.95] }); },
      spears(t, u) { lights('court'); const c = V3(0, 0, 36); prayKid(t, c.x, c.z, 0); asuras.visible = true; asuras.position.copy(c); const thrust = Math.sin(clamp(u * 2) * PI);
        spearTips.forEach((sp, i) => { sp.position.z = 0.1 + thrust * 0.5; sp.visible = u < 0.55 || i % 2; sp.scale.setScalar(u < 0.55 ? 1 : 0.5); }); halo(PRH, 1.2 + thrust * 0.8, 0.8); keyOn(PRH, 2.5, 0xffd890);
        const k = ease(u); C.cam(c.clone().add(V3(lerp(1.0, 0.6, k), lerp(3.0, 2.6, k), lerp(6.0, 5.0, k))), c.clone().add(V3(0, 0.8, 0)), { fov: 42, aper: 0.003 }); C.grade({ bloom: 0.35, bloomT: 1.3 }); },
      eleph(t, u) { lights('day'); const c = V3(-6, 0, 6); prayKid(t, c.x, c.z, PI / 2); halo(PRH, 1.8, 1); const kneel = ease(prog(u, 0.25, 0.5));
        eles.forEach((e, i) => { e.visible = u < 0.55; e.position.set(c.x + (i ? -3.2 : 3.2), -kneel * 0.6, c.z - 0.6); e.rotation.set(0, i ? 0 : PI, i ? kneel * 0.15 : -kneel * 0.15); e.userData.legs.forEach((l, j) => { l.rotation.z = (j < 2 ? 1 : -1) * kneel * 0.6 * (i ? 1 : -1); }); });
        snakes.forEach((s, i) => { s.visible = u >= 0.55 && u < 0.78; s.position.set(c.x + Math.cos(i * 2.1) * 0.9, 0, c.z + Math.sin(i * 2.1) * 0.9); s.rotation.y = i * 2.1 + PI; });
        garlands.forEach((g, i) => { g.visible = u >= 0.78; const gk = ease(prog(u, 0.78, 0.95)); g.position.copy(headPos(PRH)).add(V3(0, -0.28 - i * 0.04 + (1 - gk) * 0.6, 0)); g.rotation.set(PI / 2 - 0.3, 0, 0); g.scale.setScalar(1 + i * 0.12); }); petalsOn = u > 0.78 ? 1 : 0; petalsC = headPos(PRH);
        if (u < 0.55) C.cam(V3(c.x + 0.4, lerp(1.2, 1.6, u), c.z + 7.0), V3(c.x, 1.6, c.z - 0.4), { fov: 46 }); else C.cam(V3(c.x + 1.4, 1.2, c.z + 2.2), V3(c.x, 0.6, c.z), { fov: 40, aper: 0.008 }); },
      cliff(t, u) { lights('night'); if (u < 0.4) { const fk = ease(prog(u, 0.12, 0.4)); const p = CTOP.clone().add(V3(1.0 * fk, -fk * 13.5, 0.4 * fk)); place(PRH, p.x, p.z, -PI / 2, p.y); L1(PRH, t, ov(POSE.namaste, { face: { close: 0.8, smile: 0.4 } })); halo(PRH, 2.4, 1);
          place(HIR, CTOP.x - 1.2, CTOP.z, PI / 2, CTOP.y); L1(HIR, t, ov(POSE.point, { face: { angry: 0.9 } })); keyOn(PRH, 3, 0xffd890); C.cam(V3(CTOP.x + 9, lerp(10, 5, fk), CTOP.z + 9), V3(CTOP.x + 0.5, lerp(13, 3, fk), CTOP.z), { fov: 46 }); return; }
        lights('court'); prayKid(t, 0, 36, 0, {}, 0); halo(PRH, 1.5, 0.8); keyOn(PRH, 2.5, 0xffd890);
        if (u < 0.7) { cup.visible = true; const hp = handP(PRH); cup.position.copy(hp).add(V3(0, 0.05, 0.08)); gold.visible = true; gold.position.copy(cup.position).add(V3(0, 0.15, 0)); gold.scale.setScalar(0.8 * ease(prog(u, 0.45, 0.65))); camFace(PRH, 1.0, 0.3, 0.0, { aper: 0.014, dy: -0.15 }); }
        else { fireRing.visible = true; fireRing.position.set(0, 0, 36); fireL.intensity = 8; fireL.position.set(0, 1.0, 36.5); camFace(PRH, 3.2, 0.6, 0.4, { aper: 0.004, dy: -0.3 }); } C.grade({ bloom: 0.35, bloomT: 1.3 }); },
      safe(t, u) { lights('court'); prayKid(t, 0, 36, 0, { smile: 0.7, close: 0.5 }); PRH.apply(life(PRH, t, ov(POSE.namaste, { face: { smile: 0.7, close: 0.5 } }), { talk: TALKING(PRH, t), energy: 0.5 }), t); fireRing.visible = true; fireRing.position.set(0, 0, 36); fireL.intensity = 8; fireL.position.set(0, 1.0, 36.5); gold.visible = false; fireL.intensity = 2; petalsOn = 1; petalsC = headPos(PRH);
        const k = ease(u); camFace(PRH, lerp(3.4, 2.2, k), -0.4, 0.3, { aper: 0.006, dy: -0.3 }); C.grade({ bloom: 0.18, bloomT: 2.2, exposure: 0.95 }); },
      fear(t, u) { lights('court'); place(HIR, THR.x, THR.z + 1.4, 0, 0); L1(HIR, t, ov(POSE.stand, { neck: [-0.05, 0, 0], face: { brow: 1, sad: 0.6, open: 0.25 } }), { energy: 0.6 }); keyOn(HIR, 3, 0x9affd0);
        const k = ease(u); camFace(HIR, lerp(1.6, 0.85, k), 0.15, 0.0, { aper: 0.016, dy: 0.0 }); C.grade({ sat: 0.9 }); },
      cta(t, u) { SH.safe(t, 1); const a = eo(clamp(u * 2.5));
        C.HUD = x => { let g = x.createLinearGradient(0, 0, 0, 800); g.addColorStop(0, `rgba(4,14,10,${0.9 * a})`); g.addColorStop(1, 'rgba(4,14,10,0)'); x.fillStyle = g; x.fillRect(0, 0, 1080, 800);
          label(x, 'BHAGAVATA PURANA · PART 2/3', 540, 290, 30, '#9af0c8', a, 'EB Garamond', '500', 5); label(x, 'Prahlada', 540, 380, 100, '#ffffff', a, 'EB Garamond', '500', 0, true); label(x, 'ప్రహ్లాదుడు', 540, 470, 48, '#9af0c8', a, 'Noto Sans Telugu', '600');
          label(x, 'PART 3 TOMORROW · FOLLOW', 540, 1620, 32, '#ffffff', eo(clamp((u - 0.3) * 3)), 'EB Garamond', '600', 5); }; },
    };
    const SRC = {}; for (const l of window.STB_LINES) SRC[l.id] = 'BHAGAVATA PURANA';
    const onFrame = t => { petalsG.upd(t); stars.upd(t); };
    const SFX = [['firebed', Bt('recap'), 0.3], ['hooves', Bt('kayadhu'), 0.55], ['horse', F('kayadhu', 0.5), 0.4], ['clang', F('spears', 0.3), 0.6], ['clang', F('spears', 0.36), 0.5], ['elephant', Bt('eleph') + 0.3, 0.9], ['elephant', F('eleph', 0.35), 0.6], ['wind', Bt('cliff'), 0.5], ['firebed', F('cliff', 0.7), 0.6], ['firebed', Bt('safe'), 0.5], ['heartbeat', Bt('fear'), 0.5], ['whoosh', 0.2, 0.5], ['whoosh', Bt('kayadhu') + 0.3, 0.6], ['chime', Bt('narada'), 0.5], ['chime', F('womb', 0.5), 0.5], ['chime', F('school', 0.7), 0.4], ['bass', F('rage', 0.6), 0.9],
      ['zap', F('spears', 0.25), 0.6], ['chime', F('spears', 0.5), 0.5], ['thud', Bt('eleph') + 0.4, 0.8], ['chime', F('eleph', 0.8), 0.5], ['whoosh', F('cliff', 0.15), 0.7], ['chime', Bt('safe'), 0.5], ['bass', Bt('fear'), 0.7], ['chime', Bt('cta'), 0.5]];
    return C.finish({ SH, SRC, SFX, onFrame });
  },
};
