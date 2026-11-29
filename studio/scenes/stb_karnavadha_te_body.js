// Karna Vadha — Arjuna kills Karna (Karna Parva). CINEMA_KIT cartoon look (cel shading + ink outlines, smooth one-piece bodies, soft mouths)
// in front of HAND-PAINTED panoramic skies (studio/paint/kv_day.jpg, kv_gold.jpg, painted in code with claude-drawing-skill / DreamHills).
// Sets: dusty-golden Kurukshetra plain with grass tufts, scattered arrows and broken wheels; two golden canopy chariots (red panels, flower
// medallions, spoked wheels) drawn by white horses. Cast: Arjuna (Gandiva), Karna (gold upper cloth, red dhoti), Krishna (blue, peacock
// feather) and Shalya (white beard, turban) as charioteers. The death is kept clean: the Anjalika arrow's flash, Karna falls back, a light
// rises from him into the sun.
window.SCENE = {
  assets: ['assets/myth/karna.glb', 'assets/myth/arjuna.glb', 'assets/myth/krishna.glb', 'assets/myth/shalya.glb'], images: ['assets/paint/kv_day.jpg', 'assets/paint/kv_gold.jpg'], setup: { bg: 0x000000, fog: null, fov: 35, bloom: null }, lines: window.STB_LINES,
  build(K, T) {
    const C = window.CINEMA(K, T);
    const { THREE, S, PI, TAU, clamp, lerp, ease, eo, ei, prog, sst, rng, hash, V3, Bt, Et, F, D, mat, GOLD, GOLD2, RUBY, EMER, silk, canvasTex, softTex, shadowAll, tube, lathe, human, gltfChar, life, POSE, mixP, add, track, place, headPos, pts, label } = C;
    const VO = t => K.voice('narrator', t);
    const ov = (a, b) => Object.assign({}, a, b, { face: Object.assign({}, a.face || {}, b.face || {}) });

    const AZ0 = 9, KZ0 = -9;
    // ================================================================ painted world
    const imgTex = url => { const t = new THREE.Texture(window.IMAGES[url]); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.MirroredRepeatWrapping; t.repeat.set(2, 1); t.needsUpdate = true; t.anisotropy = 4; return t; };
    const PAINT = { day: imgTex('assets/paint/kv_day.jpg'), gold: imgTex('assets/paint/kv_gold.jpg') };
    const RB = 170, HB = RB * PI * 1536 / 4096, HOR = 0.69;   // full circle: the painting + its mirror image (seamless)          // backdrop cylinder: painted horizon at ground level
    const backM = new THREE.MeshBasicMaterial({ map: PAINT.day, side: THREE.BackSide, fog: false, depthWrite: false });
    const back = new THREE.Mesh(new THREE.CylinderGeometry(RB, RB, HB, 128, 1, true), backM); back.position.y = 1.2 + (HOR - 0.5) * HB; back.renderOrder = -2; S.add(back);
    // painted textures are only mapped on the arc; the rest of the sky is a matching gradient dome
    const domeM = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { top: { value: new THREE.Color(0x2f6fd0) }, hor: { value: new THREE.Color(0xf1dcc4) } },
      vertexShader: `varying vec3 vD; void main(){ vD=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `uniform vec3 top, hor; varying vec3 vD; void main(){ float h=clamp(vD.y,0.,1.); gl_FragColor=vec4(mix(hor,top,pow(h,0.45)),1.); }` });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(RB + 20, 48, 24), domeM); dome.renderOrder = -3; S.add(dome);
    const setPaint = k => { backM.map = PAINT[k]; backM.needsUpdate = true; if (k === 'gold') { domeM.uniforms.top.value.set(0x3a4fa8); domeM.uniforms.hor.value.set(0xffe3b4); } else { domeM.uniforms.top.value.set(0x2f6fd0); domeM.uniforms.hor.value.set(0xf1dcc4); } };
    S.fog = new THREE.Fog(0xf0d8a8, 40, 150);
    // ground: painted-look dusty grass
    const groundTex = canvasTex(1024, 1024, (x, w, h) => { x.fillStyle = '#d9b36a'; x.fillRect(0, 0, w, h); const r = rng(5);
      for (let i = 0; i < 160; i++) { const cx = r() * w, cy = r() * h, rr = 40 + r() * 140; const g = x.createRadialGradient(cx, cy, 0, cx, cy, rr); const c = r() < 0.5 ? '170,140,70' : '226,196,120'; g.addColorStop(0, `rgba(${c},0.35)`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.fillRect(0, 0, w, h); }
      for (let i = 0; i < 9000; i++) { const px = r() * w, py = r() * h; x.strokeStyle = `rgba(${130 + r() * 60},${110 + r() * 50},${50 + r() * 30},${0.25 + r() * 0.3})`; x.lineWidth = 1 + r() * 1.5; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (r() - 0.5) * 6, py - 6 - r() * 10); x.stroke(); } });
    groundTex.repeat.set(26, 26);
    const ground = new THREE.Mesh(new THREE.CircleGeometry(RB - 5, 96), new THREE.MeshStandardMaterial({ map: groundTex, roughness: 1 })); ground.rotation.x = -PI / 2; ground.receiveShadow = true; S.add(ground);
    // grass tufts (cartoon blades)
    { const n = 2400, bg = new THREE.ConeGeometry(0.035, 0.42, 4); bg.translate(0, 0.21, 0); const im = new THREE.InstancedMesh(bg, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 }), n); const r = rng(9), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
      for (let i = 0; i < n; i++) { const cx = (r() - 0.5) * 70, cz = 10 - r() * 70; q.setFromEuler(new THREE.Euler((r() - 0.5) * 0.6, r() * TAU, (r() - 0.5) * 0.6)); const s = 0.6 + r() * 0.9; m4.compose(V3(cx + (r() - 0.5) * 0.3, 0, cz), q, V3(s, s, s)); im.setMatrixAt(i, m4); im.setColorAt(i, c.setHSL(0.11 + r() * 0.06, 0.5, 0.42 + r() * 0.15)); }
      S.add(im); }
    // battle litter: arrows stuck in the ground, broken wheels, fallen banners
    const woodM = mat(0x8a5a2a), featherM = mat(0xf4efe4), tipM = mat(0x9aa0a8, { metalness: 0.7, roughness: 0.3 });
    const arrowGeo = (() => { const g = new THREE.Group(); const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.9, 6), woodM); g.add(sh); const tp = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.12, 6), tipM); tp.position.y = 0.5; g.add(tp);
      for (let k = 0; k < 3; k++) { const f = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.16), featherM); f.material.side = THREE.DoubleSide; f.position.y = -0.38; f.rotation.y = k / 3 * PI; f.position.x = 0; g.add(f); } return g; })();
    { const r = rng(21); for (let i = 0; i < 90; i++) { const a = arrowGeo.clone(); a.position.set((r() - 0.5) * 40, 0.25, 6 - r() * 50); a.rotation.set((r() - 0.5) * 0.9, r() * TAU, (r() - 0.5) * 0.9); a.scale.setScalar(0.9 + r() * 0.3); S.add(a); } }

    // two armies in formation (instanced soldiers: tunic, head, turban/helmet, shield, raised spear), Pandavas behind Arjuna, Kauravas behind Karna
    const soldierGeo = (tunic, turb) => { const parts = []; const add = (g, col) => { C.paint(g, () => new THREE.Color(col)); parts.push(g); };
      const b = new THREE.CapsuleGeometry(0.2, 0.75, 4, 8); b.translate(0, 0.9, 0); add(b, tunic); const lg = new THREE.CylinderGeometry(0.17, 0.12, 0.6, 8); lg.translate(0, 0.3, 0); add(lg, 0xe8dcc0);
      const hd = new THREE.SphereGeometry(0.13, 10, 8); hd.translate(0, 1.6, 0); add(hd, 0x8a5a3a); const tb = new THREE.SphereGeometry(0.15, 10, 6, 0, TAU, 0, PI / 2); tb.translate(0, 1.66, 0); add(tb, turb);
      const sh = new THREE.CylinderGeometry(0.28, 0.28, 0.04, 12); sh.rotateX(PI / 2); sh.translate(-0.24, 1.0, 0.16); add(sh, 0xb08a3a); const sp = new THREE.CylinderGeometry(0.015, 0.015, 2.4, 4); sp.translate(0.28, 1.6, 0); add(sp, 0x6a4a2a);
      const tip = new THREE.ConeGeometry(0.04, 0.18, 6); tip.translate(0.28, 2.85, 0); add(tip, 0xc8c8d0); return C.merge(parts.map(g => g.index ? g : g)); };
    const armies = [];
    for (const [zc, dir, tunic, turb, flagCol] of [[AZ0 + 14, PI, 0xd8d0b8, 0x2a5ac0, 0x3a6ad0], [KZ0 - 14, 0, 0xa82020, 0xd8a020, 0xd8a020]]) {
      const geo = soldierGeo(tunic, turb), n = 2600, im = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }), n); const r = rng(zc * 7 + 3), m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
      let i = 0; for (let blk = -3; blk <= 3; blk++) for (let row = 0; row < 14; row++) for (let col = 0; col < 26 && i < n; col++, i++) {
        const x = blk * 11 + (col - 13) * 0.38 + (r() - 0.5) * 0.1, z = zc + Math.sign(zc) * (row * 0.9 + Math.abs(blk) * 1.5) + (r() - 0.5) * 0.2; q.setFromEuler(new THREE.Euler(0, dir + (r() - 0.5) * 0.2, 0)); m4.compose(V3(x, 0, z), q, V3(1, 0.95 + r() * 0.12, 1)); im.setMatrixAt(i, m4); }
      im.count = i; im.castShadow = false; S.add(im); armies.push(im);
      for (let k = -3; k <= 3; k++) { const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 4.5, 6), mat(0x6a4a2a)); pole.position.set(k * 11, 2.25, zc + Math.sign(zc) * 2); S.add(pole);
        const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.7), mat(flagCol, { side: THREE.DoubleSide })); fl.position.set(k * 11 + 0.6, 4.1, zc + Math.sign(zc) * 2); S.add(fl); } }

    // ================================================================ golden canopy chariot + white horses
    const panelTex = canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#b8162a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#f2c24a'; x.lineWidth = 10; x.strokeRect(10, 10, w - 20, h - 20);
      x.fillStyle = '#f2b830'; for (let i = 0; i < 8; i++) { x.save(); x.translate(w / 2, h / 2); x.rotate(i / 8 * TAU); x.beginPath(); x.ellipse(0, -36, 16, 34, 0, 0, TAU); x.fill(); x.restore(); } x.fillStyle = '#0e8a4a'; x.beginPath(); x.arc(w / 2, h / 2, 18, 0, TAU); x.fill(); });
    const redM = mat(0xb8162a, { roughness: 0.5 }), panelM = new THREE.MeshStandardMaterial({ map: panelTex, roughness: 0.5 });
    function wheel(r = 0.95) { const g = new THREE.Group(); const rim = new THREE.Mesh(new THREE.TorusGeometry(r, 0.07, 12, 48), GOLD); g.add(rim); const rim2 = new THREE.Mesh(new THREE.TorusGeometry(r * 0.9, 0.03, 8, 48), redM); g.add(rim2);
      for (let i = 0; i < 16; i++) { const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, r * 1.8, 6), GOLD2); sp.rotation.z = i / 16 * PI; g.add(sp); }
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.22, 20), GOLD); hub.rotation.x = PI / 2; g.add(hub); const gm = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), RUBY); gm.position.z = 0.12; g.add(gm); return g; }
    function horse(col = 0xf6f2ea) { const g = new THREE.Group(), m = mat(col, { roughness: 0.6 });
      const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.9, 8, 16), m); body.rotation.z = PI / 2; body.position.y = 1.15; g.add(body);
      const neck = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.5, 6, 12), m); neck.position.set(0.62, 1.55, 0); neck.rotation.z = -0.7; g.add(neck);
      const head = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.36, 6, 12), m); head.position.set(0.92, 1.78, 0); head.rotation.z = -1.9; g.add(head);
      const mane = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.55, 4, 8), mat(0xe8e0d0)); mane.position.set(0.52, 1.72, 0); mane.rotation.z = -0.7; g.add(mane);
      const plume = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.35, 8), redM); plume.position.set(0.82, 2.05, 0); g.add(plume);
      for (const sz of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), mat(0x1a1410)); e.position.set(0.98, 1.84, sz * 0.1); g.add(e); const ear = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.12, 6), m); ear.position.set(0.86, 1.98, sz * 0.07); g.add(ear); }
      const cloth = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.45, 0.68), redM); cloth.position.set(-0.05, 1.22, 0); g.add(cloth); const tr = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.05, 0.7), GOLD); tr.position.set(-0.05, 1.0, 0); g.add(tr);
      const legs = []; for (const [lx, lz] of [[0.42, 0.16], [0.42, -0.16], [-0.42, 0.16], [-0.42, -0.16]]) { const lg = new THREE.Group(); lg.position.set(lx, 1.0, lz); g.add(lg); const l = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 1.0, 8), m); l.position.y = -0.5; lg.add(l); const hf = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.08, 8), mat(0x6a5a4a)); hf.position.y = -1.0; lg.add(hf); legs.push(lg); }
      const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.5, 4, 8), mat(0xe8e0d0)); tail.position.set(-0.85, 1.05, 0); tail.rotation.z = -0.4; g.add(tail);
      g.userData.legs = legs; g.gallop = (t, sp = 1) => { legs.forEach((lg, i) => { lg.rotation.z = Math.sin(t * 9 * sp + (i < 2 ? 0 : PI) + (i % 2) * 0.6) * 0.55 * sp; }); body.position.y = 1.15 + Math.abs(Math.sin(t * 9 * sp)) * 0.06 * sp; }; shadowAll(g); return g; }
    function chariot(flagCol = 0xc0302a) { const g = new THREE.Group(); S.add(g);
      const deck = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.16, 1.5), GOLD2); deck.position.y = 1.0; g.add(deck);
      for (const [px, pz, w, rot] of [[0, 0.75, 2.0, 0], [0, -0.75, 2.0, 0], [1.0, 0, 1.5, PI / 2]]) { const p = new THREE.Mesh(new THREE.BoxGeometry(w, 0.7, 0.06), panelM); p.position.set(px, 1.43, pz); p.rotation.y = rot; g.add(p);
        const tr = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, 0.08, 0.1), GOLD); tr.position.set(px, 1.8, pz); tr.rotation.y = rot; g.add(tr); }
      const wheels = [-1, 1].map(sz => { const w = wheel(); w.position.set(-0.1, 0.95, sz * 0.95); g.add(w); return w; });
      for (const [px, pz] of [[-0.9, 0.65], [-0.9, -0.65], [0.85, 0.65], [0.85, -0.65]]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 2.2, 10), GOLD); p.position.set(px, 2.15, pz); g.add(p); }
      const dome = new THREE.Mesh(lathe([[1.25, 0], [1.2, 0.12], [1.0, 0.45], [0.6, 0.75], [0.2, 0.9], [0, 0.95]], 32), mat(0xd63a2a, { roughness: 0.5, side: THREE.DoubleSide, emissive: new THREE.Color(0x5a1008) })); dome.position.y = 3.2; dome.scale.set(1, 1, 0.85); g.add(dome);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.07, 10, 40), GOLD); rim.rotation.x = PI / 2; rim.scale.set(1, 0.85, 1); rim.position.y = 3.2; g.add(rim);
      for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; const b = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), C.PEARL); b.position.set(Math.cos(a) * 1.28, 3.12, Math.sin(a) * 1.28 * 0.85); g.add(b); }
      const fin = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), GOLD); fin.position.y = 4.2; g.add(fin);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 3, 8), woodM); pole.position.set(-0.95, 4.6, 0); g.add(pole);
      const fg = new THREE.PlaneGeometry(1.0, 0.6, 10, 2); const flag = new THREE.Mesh(fg, mat(flagCol, { side: THREE.DoubleSide })); flag.position.set(-0.45, 5.75, 0); g.add(flag); const fbase = fg.attributes.position.array.slice();
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.6, 8), woodM); shaft.rotation.z = PI / 2; shaft.position.set(2.2, 0.95, 0); g.add(shaft);
      const horses = [-0.62, -0.2, 0.2, 0.62].map((hz, i) => { const h = horse(); h.position.set(3.2 + (i % 2) * 0.15, 0, hz * 1.3); h.scale.setScalar(0.92); g.add(h); return h; });
      g.userData = { wheels, horses, flag, fbase, deck }; shadowAll(g);
      g.anim = (t, speed = 0) => { horses.forEach((h, i) => h.gallop(t + i * 0.13, speed)); wheels.forEach(w => { w.rotation.z = -t * speed * 2.5; });
        const p = fg.attributes.position; for (let k = 0; k < p.count; k++) { const x0 = fbase[k * 3], y0 = fbase[k * 3 + 1]; p.setZ(k, Math.sin(x0 * 6 - t * 6) * 0.09 * (x0 + 0.5)); } p.needsUpdate = true; };
      return g; }
    const chA = chariot(0x3a6ad0), chK = chariot(0xd8a020);   // Arjuna: Hanuman banner (blue); Karna: elephant-rope banner (gold)
    // monkey emblem on Arjuna's flag (Kapidhvaja) — a little gold disc
    { const em = new THREE.Mesh(new THREE.CircleGeometry(0.16, 20), new THREE.MeshBasicMaterial({ color: 0xffd060, side: THREE.DoubleSide })); em.position.set(0, 0, 0.01); chA.userData.flag.add(em); }

    // ================================================================ cast (smooth one-piece bodies, toon + ink, soft mouths)
    const ARJ = gltfChar('assets/myth/arjuna.glb', { seed: 3.3 }), KAR = gltfChar('assets/myth/karna.glb', { seed: 1.7 }), KRS = gltfChar('assets/myth/krishna.glb', { seed: 5.1 }), SHL = gltfChar('assets/myth/shalya.glb', { seed: 7.7 });
    // who is talking / gesturing in each line (lip-sync + head nods + hand gestures from the voice)
    const TALK = { plea: KAR, draupadi: KRS, abhi: KRS }; const NOGEST = new Set(['draupadi', 'abhi']);
    // bows + arrows
    const bowMat = mat(0x6a3a1a, { roughness: 0.5 });
    function bow(len = 1.5, glow = false) { const g = new THREE.Group(); const pts = []; for (let i = 0; i <= 20; i++) { const a = -0.62 + 1.24 * i / 20; pts.push(V3(Math.sin(a * 1.0) * 0.0 + (1 - Math.cos(a)) * -0.9 * 0, Math.sin(a) * len * 0.62, -(1 - Math.cos(a)) * len * 0.35)); }
      g.add(new THREE.Mesh(tube(pts, t => 0.022 * (1.2 - Math.abs(t - 0.5)), 8, 40), bowMat)); for (const e of [0, 20]) { const c = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), GOLD); c.position.copy(pts[e]); g.add(c); }
      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.18, 8), GOLD); g.add(grip);
      const str = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 1, 4), new THREE.MeshBasicMaterial({ color: 0xf4f0e0 })); g.add(str); g.userData = { str, top: pts[20], bot: pts[0] };
      g.pull = d => { const tp = g.userData.top, bt = g.userData.bot, mid = V3(0, 0, -(tp.z) - d); str.visible = true; /* two halves */ };
      return g; }
    const bowA = bow(1.5), bowK = bow(1.5); S.add(bowA); S.add(bowK); for (const b of [bowA, bowK]) b.scale.setScalar(0.68);
    // the bow is held upright in the left fist, its belly facing the target (updated every frame from the hand bone + body yaw)
    const holdBow = (M, b) => { M.root.updateMatrixWorld(true); const hp = M.hands.L.wr.getWorldPosition(V3(0, 0, 0)); const ry = M.root.rotation.y; b.position.copy(hp).add(V3(Math.sin(ry) * 0.05, -0.04, Math.cos(ry) * 0.05)); b.rotation.set(0, ry + PI, 0); };
    // bow string drawn as two segments to the right hand
    const strM = new THREE.MeshBasicMaterial({ color: 0xf8f4e8 }); const strings = [ARJ, KAR].map(() => [0, 1].map(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 1, 4), strM); S.add(m); return m; }));
    const segment = (m, a, b) => { const d = b.clone().sub(a); m.position.copy(a).addScaledVector(d, 0.5); m.scale.set(1, d.length(), 1); m.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); };
    const drawString = (i, M, b, pull) => { holdBow(M, b); b.updateMatrixWorld(true); const tp = b.localToWorld(b.userData.top.clone()), bt = b.localToWorld(b.userData.bot.clone()); b.userData.str.visible = false;
      const hand = pull ? M.hands.R.wr.getWorldPosition(V3(0, 0, 0)) : tp.clone().lerp(bt, 0.5); segment(strings[i][0], tp, hand); segment(strings[i][1], hand, bt); strings[i].forEach(m => { m.visible = true; }); return hand; };
    const anjM = new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 2.2, 0.8) });
    const anjalika = (() => { const g = new THREE.Group(); const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.0, 6), GOLD); sh.rotation.z = PI / 2; g.add(sh);
      const cres = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.022, 8, 24, PI), anjM); cres.position.x = 0.55; cres.rotation.z = -PI / 2; g.add(cres);
      const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: new THREE.Color(3, 2, 0.6), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); gl.scale.set(0.8, 0.8, 1); gl.position.x = 0.55; g.add(gl); S.add(g); return g; })();
    const flash = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: new THREE.Color(4, 3, 1.5), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); S.add(flash);
    C.hideable(anjalika, flash);
    // flying arrows (the "rain of arrows")
    const volley = []; { const r = rng(77); for (let i = 0; i < 70; i++) { const a = arrowGeo.clone(); a.scale.setScalar(1.3); S.add(a); volley.push({ a, x: (r() - 0.5) * 6, h: 3 + r() * 4, ph: r(), dir: r() < 0.5 ? 1 : -1 }); C.hideable(a); } }
    const updVolley = (t, on) => volley.forEach(v => { if (!on) { v.a.visible = false; return; } v.a.visible = true; const u = ((t * 0.5 + v.ph) % 1), span = AZ - KZ - 3; const z = v.dir > 0 ? KZ + 1.5 + span * u : AZ - 1.5 - span * u;
      const y = 2.2 + v.h * 4 * u * (1 - u); v.a.position.set(v.x, y, z); const vy = v.h * 4 * (1 - 2 * u), vz = v.dir * span; v.a.rotation.set(Math.atan2(vz, vy) * 1 , 0, 0); v.a.rotation.x = PI / 2 - Math.atan2(vy, vz * 1) ; });
    // light rising into the sun + golden motes
    const soul = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: new THREE.Color(4, 3, 1.4), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); S.add(soul); C.hideable(soul);
    let motesOn = 0, motesC = V3(0, 0, 0); const motes = pts(200, new THREE.Color(3, 2.2, 0.9), (i, t) => { if (!motesOn) return [0, -99, 0, 0, 0]; const life = 3 + hash(i) * 2, ph = ((t + hash(i + 1) * life) % life) / life;
      return [motesC.x + (hash(i + 2) - 0.5) * 3 + Math.sin(t + i) * 0.3, motesC.y + ph * 6, motesC.z + (hash(i + 3) - 0.5) * 3, 0.03 + hash(i + 4) * 0.04, motesOn * Math.sin(ph * PI)]; });
    let dustOn = 0, dustC = V3(0, 0, 0); const dust = pts(120, new THREE.Color(0.85, 0.7, 0.45), (i, t) => { if (!dustOn) return [0, -99, 0, 0, 0]; const ph = ((t * 0.5 + hash(i)) % 1);
      return [dustC.x + (hash(i + 1) - 0.5) * 3 * (0.5 + ph), dustC.y + ph * 1.2, dustC.z + (hash(i + 2) - 0.5) * 3 * (0.5 + ph), 0.25 + hash(i + 3) * 0.3, dustOn * 0.5 * (1 - ph)]; }, false);

    // ================================================================ lights
    const sun = new THREE.DirectionalLight(0xfff0d8, 3.2); sun.position.set(40, 34, 30); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 10, far: 120 }); sun.shadow.bias = -0.0005; S.add(sun);
    const hemi = new THREE.HemisphereLight(0xdfeaff, 0xb08a50, 1.0); S.add(hemi);
    C.setEnv(d => [0.5 + d.y * 0.2, 0.5 + d.y * 0.25, 0.55 + d.y * 0.4]);
    const lights = (o = {}) => { const g = o.gold ? 1 : 0; setPaint(g ? 'gold' : 'day'); sun.color.set(g ? 0xffc080 : 0xfff0d8); sun.intensity = o.sun ?? 3.2; sun.position.set(g ? -10 : 40, g ? 14 : 34, g ? -60 : 30);
      hemi.color.set(g ? 0xd8b8e8 : 0xdfeaff); hemi.intensity = o.hemi ?? 1.0; S.fog.color.set(g ? 0xf0c8a0 : 0xf0d8a8); motesOn = 0; dustOn = 0; strings.flat().forEach(m => { m.visible = false; });
      chK.position.y = 0; chK.rotation.set(0, chK.rotation.y, 0); };

    // ================================================================ blocking: chariots face each other across the plain
    const AZ = AZ0, KZ = KZ0;
    const groundSpot = () => { chK.updateMatrixWorld(true); const w = chK.userData.wheels[0].getWorldPosition(V3(0, 0, 0)), c = chK.getWorldPosition(V3(0, 0, 0)); const out = w.clone().sub(c).setY(0).normalize(); return w.clone().addScaledVector(out, 0.75).setY(0); };
    const standOn = (M, ch, x, z, ry) => { ch.updateMatrixWorld(true); const p = ch.localToWorld(V3(x, 1.08, z)); place(M, p.x, p.z, ry, p.y); };
    const setChariots = (t, speed = 0) => { chA.position.set(-1.2, 0, AZ); chA.rotation.y = PI / 2 + 0.25; chK.position.set(1.0, 0, KZ); chK.rotation.y = -PI / 2 + 0.25; chA.anim(t, speed); chK.anim(t + 1.3, speed); };
    const crew = (t, pA = POSE.stand, pK = POSE.stand, fA = {}, fK = {}) => {
      standOn(ARJ, chA, -0.45, 0, chA.rotation.y - PI / 2 + PI); standOn(KRS, chA, 0.65, 0.0, chA.rotation.y - PI / 2 + PI); standOn(KAR, chK, -0.45, 0, chK.rotation.y - PI / 2 + PI); standOn(SHL, chK, 0.65, 0, chK.rotation.y - PI / 2 + PI);
      ARJ.apply(life(ARJ, t, ov(pA, { face: fA }), { talk: TALKING(ARJ, t), gesture: GEST(ARJ, t) }), t); KAR.apply(life(KAR, t, ov(pK, { face: fK }), { talk: TALKING(KAR, t), gesture: GEST(KAR, t) }), t);
      const reins = ov(POSE.stand, { shL: [-0.9, 0, 0.15], shR: [-0.9, 0, -0.15], elL: [-0.5, 0, 0], elR: [-0.5, 0, 0], curlL: 1.2, curlR: 1.2 }); KRS.apply(life(KRS, t, ov(reins, { face: { smile: 0.25 } }), { talk: TALKING(KRS, t), gesture: GEST(KRS, t) }), t); SHL.apply(life(SHL, t, reins, { talk: TALKING(SHL, t), gesture: GEST(SHL, t) }), t); };
    // poses (human v2: x<0 = forward)
    const P = { aim: { shL: [-1.5, 0.15, 0.1], elL: [0, 0, 0], curlL: 1.2, shR: [-1.45, -0.35, -0.2], elR: [-2.1, 0, 0], curlR: 0.9, chest: [0, 0.25, 0], neck: [0, -0.25, 0] },
      holdBow: { shL: [-0.35, 0, 0.18], elL: [-0.9, 0, 0], curlL: 1.2, shR: [0.05, 0, -0.12], elR: [-0.3, 0, 0] },
      plea: { shR: [-1.3, 0.2, -0.3], elR: [-0.2, 0, 0], curlR: 0.0, shL: [-0.4, 0, 0.2], elL: [-0.8, 0, 0], curlL: 1.2, chest: [-0.08, 0, 0] },
      point: { shR: [-1.45, 0.15, -0.1], elR: [-0.05, 0, 0], curlR: 1.3, shL: [0.05, 0, 0.12], elL: [-0.2, 0, 0] },
      liftWheel: { spine: [0.5, 0, 0], chest: [0.3, 0, 0], shL: [-1.2, 0, 0.3], shR: [-1.2, 0, -0.3], elL: [-0.5, 0, 0], elR: [-0.5, 0, 0], hipL: [-0.9, 0, 0.1], hipR: [-0.5, 0, -0.1], knL: [1.3, 0, 0], knR: [0.8, 0, 0], drop: -0.25 },
      bowHead: { neck: [0.5, 0, 0], chest: [0.15, 0, 0], shL: [-0.2, 0, 0.15], elL: [-0.6, 0, 0], shR: [0.0, 0, -0.12], elR: [-0.2, 0, 0] } };

    const TALKING = (M, t) => { for (const l of window.STB_LINES) if (TALK[l.id] === M && t >= Bt(l.id) && t < Et(l.id)) return VO(t); return 0; };
    const GEST = (M, t) => { for (const l of window.STB_LINES) if (TALK[l.id] === M && !NOGEST.has(l.id) && t >= Bt(l.id) - 0.3 && t < Et(l.id) + 0.3) return 0.8; return 0; };
    // HUD
    const titleHUD = (title, sub, a) => x => { label(x, title, 540, 300, 86, '#ffffff', a, 'EB Garamond', '600', 4); label(x, sub, 540, 378, 30, '#f2d79a', a, 'EB Garamond', '500', 5); x.save(); x.globalAlpha = a * 0.8; x.fillStyle = '#e8c46a'; x.fillRect(470, 336, 140, 2); x.restore(); };
    const chapter = (s1, s2, a) => x => { label(x, s1, 540, 236, 30, '#f2d79a', a, 'EB Garamond', '600', 6); label(x, s2, 540, 278, 26, '#ffffff', a * 0.85, 'EB Garamond', '400', 1, true); };
    const camOn = (M, dist, side, up, fov = 32, aper = 0.01, dy = -0.05) => { const h = headPos(M); const ry = M.root.rotation.y; const f = V3(Math.sin(ry), 0, Math.cos(ry)), s = V3(Math.cos(ry), 0, -Math.sin(ry));
      C.cam(h.clone().addScaledVector(f, dist).addScaledVector(s, side).add(V3(0, up, 0)), h.clone().add(V3(0, dy, 0)), { fov, aper }); return h; };

    // ================================================================ shots
    const SH = {
      hook(t, u) { lights(); setChariots(t, 0); crew(t, P.holdBow, P.aim, {}, { angry: 0.6 }); const h = headPos(KAR);
        const k = ease(u); C.cam(h.clone().add(V3(lerp(3.2, 1.9, k), lerp(-1.6, -0.9, k), lerp(2.6, 1.5, k))), h.clone().add(V3(0, -0.3 + 0.2 * k, 0)), { fov: 34, aper: 0.006 });
        drawString(1, KAR, bowK, true); C.HUD = titleHUD('KARNA', 'MAHABHARATAM  ·  THE LAST DAY', clamp(prog(t, 0.5, 1.1)) * (1 - prog(t, 2.6, 3.2))); },
      day(t, u) { lights(); setChariots(t, 0.25); crew(t, P.holdBow, P.holdBow); const k = ease(u);
        C.cam(V3(lerp(5, 3, k), lerp(6, 3.2, k), lerp(AZ + 10, AZ + 6, k)), V3(0.5, 1.6, KZ + 2), { fov: 40 }); C.HUD = chapter('DAY 17', 'Kurukshetra', clamp(prog(u, 0.1, 0.25)) * (1 - prog(u, 0.85, 1))); },
      drivers(t, u, s) { lights(); setChariots(t, 0); crew(t, P.holdBow, P.holdBow, { look: [0.3, 0] }, {}); const half = u < 0.5;
        if (half) { KRS.apply(life(KRS, t, ov(POSE.stand, { shL: [-0.9, 0, 0.15], shR: [-0.9, 0, -0.15], elL: [-0.5, 0, 0], elR: [-0.5, 0, 0], curlL: 1.2, curlR: 1.2, face: { smile: 0.4, open: VO(t) * 0 } }), { talk: TALKING(KRS, t), gesture: GEST(KRS, t) }), t); camOn(KRS, 1.6, 0.7, 0.05, 30, 0.012); }
        else camOn(SHL, 1.6, -0.7, 0.05, 30, 0.012); },
      arrows(t, u) { lights({ sun: 2.6, hemi: 0.85 }); setChariots(t, 0); crew(t, P.aim, P.aim, { angry: 0.7 }, { angry: 0.7 }); drawString(0, ARJ, bowA, true); drawString(1, KAR, bowK, true); updVolley(t, true);
        const k = ease(u); C.cam(V3(lerp(12, 10, k), lerp(1.4, 2.4, k), lerp(-2, 1, k)), V3(0, lerp(3.5, 4.5, k), 0), { fov: 50, shake: 0.02 }); C.grade({ exposure: 0.92, sat: 1.0 }); },
      wheel(t, u, s) { lights(); setChariots(t, 0); const sink = ease(prog(t, s.t0, s.t1 - 0.5)); chK.rotation.x = 0; chK.rotateX(0); const w = chK.userData.wheels[0];
        chK.position.y = -0.38 * sink; chK.rotation.set(-0.12 * sink, chK.rotation.y, 0); crew(t, P.holdBow, ov(P.holdBow, { chest: [-0.1, 0, 0] }), {}, { wide: 0.6, brow: 0.6 }); dustOn = 1; w.updateMatrixWorld(true); dustC = w.getWorldPosition(V3(0, 0, 0)).setY(0);
        const wp = w.getWorldPosition(V3(0, 0, 0)); C.cam(wp.clone().add(V3(2.6, 0.2, 2.4)), wp.clone().add(V3(0, 0.1, 0)), { fov: 34, aper: 0.01, shake: 0.03 * sink }); },
      curse(t, u) { lights({ sun: 2.6 }); setChariots(t, 0); chK.position.y = -0.38; crew(t, P.holdBow, ov(P.bowHead, { neck: [0.15, 0, 0] }), {}, { sad: 0.8, close: 0.25 + 0.4 * ease(u), brow: -0.3 });
        camOn(KAR, 1.3, 0.45, -0.05, 30, 0.014); C.grade({ sat: 0.85, gain: [0.98, 0.98, 1.05] }); },
      plea(t, u) { lights(); setChariots(t, 0); chK.position.y = -0.38; crew(t, P.aim, P.plea, { angry: 0.5 }, { open: VO(t) * 0.8, brow: 0.6, wide: 0.4 }); drawString(0, ARJ, bowA, true);
        { const g = groundSpot(); place(KAR, g.x, g.z, -0.15, 0); KAR.apply(life(KAR, t, ov(P.plea, { face: { open: VO(t) * 0.8, brow: 0.6, wide: 0.4 } }), { talk: TALKING(KAR, t), gesture: GEST(KAR, t) }), t); const out = g.clone().sub(V3(chK.position.x, 0, chK.position.z)).normalize(); const h = headPos(KAR);
          C.cam(h.clone().addScaledVector(out, 1.6).add(V3(0, -0.35, 2.4)), h.clone().add(V3(0, -0.2, 0)), { fov: 32, aper: 0.008 }); } },
      draupadi(t, u) { lights(); setChariots(t, 0); crew(t, P.aim, P.plea); KRS.apply(life(KRS, t, ov(P.point, { face: { open: VO(t) * 0.7, angry: 0.3, brow: 0.2 } }), { talk: TALKING(KRS, t), gesture: GEST(KRS, t) }), t); camOn(KRS, 1.5, -0.55, 0.0, 30, 0.012); },
      abhi(t, u) { lights(); setChariots(t, 0); crew(t, P.aim, P.plea); KRS.apply(life(KRS, t, ov(P.point, { face: { open: VO(t) * 0.7, angry: 0.5, sad: 0.2 } }), { talk: TALKING(KRS, t), gesture: GEST(KRS, t) }), t); const k = ease(u); camOn(KRS, lerp(2.2, 1.3, k), 0.6, 0.05, 30, 0.012); },
      silent(t, u) { lights({ sun: 2.8 }); setChariots(t, 0); chK.position.y = -0.38; crew(t, P.aim, P.bowHead); { const g = groundSpot(); place(KAR, g.x, g.z, -0.15, 0); } KAR.apply(life(KAR, t, ov(P.liftWheel, { face: { sad: 1, close: 0.4 } }), { talk: TALKING(KAR, t), gesture: GEST(KAR, t) }), t);
        const h = headPos(KAR); const k = ease(u); C.cam(h.clone().add(V3(lerp(2.8, 2.0, k), 0.6, lerp(2.6, 1.8, k))), h.clone().add(V3(0, -0.5, 0)), { fov: 32, aper: 0.008 }); C.grade({ sat: 0.85 }); },
      anjalika(t, u) { lights({ gold: 1, sun: 2.8 }); setChariots(t, 0); crew(t, P.aim, P.bowHead, { angry: 0.4, squint: 0.4 }); const hand = drawString(0, ARJ, bowA, true);
        bowA.updateMatrixWorld(true); const grip = bowA.getWorldPosition(V3(0, 0, 0)); anjalika.visible = true; anjalika.position.copy(hand).lerp(grip, 0.45); anjalika.lookAt(grip); anjalika.rotateY(-PI / 2); anjalika.scale.setScalar(1);
        const h = headPos(ARJ); const ry = chA.rotation.y, out = V3(Math.sin(ry), 0, Math.cos(ry)), fw = V3(Math.sin(ARJ.root.rotation.y), 0, Math.cos(ARJ.root.rotation.y)); const k = ease(u); C.cam(h.clone().addScaledVector(out, lerp(2.4, 1.7, k)).addScaledVector(fw, lerp(1.4, 0.9, k)).add(V3(0, -0.15, 0)), h.clone().addScaledVector(fw, 0.25).add(V3(0, -0.15, 0)), { fov: 34, aper: 0.008 }); C.grade({ bloom: 0.35, bloomT: 1.5 }); },
      fall(t, u, s) { lights({ gold: 1, sun: 2.6 }); setChariots(t, 0); chK.position.y = -0.38; crew(t, P.aim, P.bowHead); const lt = t - s.t0, hit = 0.8;
        { const g = groundSpot(); place(KAR, g.x, g.z, -0.15, 0); } const fallK = ease(clamp((lt - hit) / 1.3)); KAR.apply(life(KAR, t, ov(P.bowHead, { face: { close: fallK, sad: 0.6 } }), { talk: TALKING(KAR, t), gesture: GEST(KAR, t) }), t); KAR.root.rotation.x = -fallK * 1.52; KAR.root.position.y = -fallK * 0.02;
        const k0 = headPos(KAR); if (lt < hit) { anjalika.visible = true; const from = headPos(ARJ); anjalika.position.copy(from.lerp(k0, ease(lt / hit))); anjalika.lookAt(k0); anjalika.rotateY(-PI / 2); }
        flash.visible = lt > hit && lt < hit + 0.8; if (flash.visible) { flash.position.copy(k0); const f = 4 * Math.exp(-(lt - hit) * 4); flash.scale.set(f, f, 1); }
        dustOn = lt > hit + 1.0 ? 1 : 0; dustC = groundSpot().add(V3(0, 0, -0.9));
        { const g = groundSpot(); C.cam(g.clone().add(V3(3.2, 1.0, 2.6)), g.clone().add(V3(0, lerp(1.5, 0.5, fallK), -0.5)), { fov: 36, aper: 0.006, shake: lt > hit ? 0.05 * Math.exp(-(lt - hit) * 2) : 0 }); } C.grade({ flash: lt > hit ? 0.7 * Math.exp(-(lt - hit) * 6) : 0 }); },
      light(t, u, s) { lights({ gold: 1, sun: 2.4 }); setChariots(t, 0); chK.position.y = -0.38; crew(t, ov(POSE.stand, { neck: [0.3, 0, 0] }), POSE.stand);
        { const g = groundSpot(); place(KAR, g.x, g.z, -0.15, 0.12); } KAR.apply(life(KAR, t, ov(P.bowHead, { face: { close: 1 } }), { talk: TALKING(KAR, t), gesture: GEST(KAR, t) }), t); KAR.root.rotation.x = -1.52;
        const body = groundSpot().add(V3(0, 0.45, -1.0)); soul.visible = true; const k = ease(u); soul.position.copy(body.clone().lerp(V3(-6, 18, KZ - 60), ei(k))); const ss = lerp(1.2, 6, k); soul.scale.set(ss, ss, 1); motesOn = 1; motesC = body;
        C.cam(V3(5.5, 1.2, KZ + 6.5), V3(0, lerp(1.0, 7.0, ease(prog(u, 0.25, 1))), lerp(KZ, KZ - 30, ease(prog(u, 0.25, 1)))), { fov: 40 }); C.grade({ bloom: 0.45, bloomT: 1.4 }); },
      end(t, u) { lights({ gold: 1, sun: 2.4 }); setChariots(t, 0); chK.position.y = -0.38; crew(t, ov(P.bowHead, {}), POSE.stand, { sad: 0.6, close: 0.3 });
        { const g = groundSpot(); place(KAR, g.x, g.z, -0.15, 0.12); } KAR.apply(life(KAR, t, ov(P.bowHead, { face: { close: 1 } }), { talk: TALKING(KAR, t), gesture: GEST(KAR, t) }), t); KAR.root.rotation.x = -1.52; motesOn = 0.6; motesC = groundSpot().add(V3(0, 0.4, -1.0));
        const g = groundSpot(), out = g.clone().sub(V3(chK.position.x, 0, chK.position.z)).normalize(); const k = ease(u); C.cam(g.clone().addScaledVector(out, lerp(3, 7, k)).add(V3(0, lerp(1.6, 6, k), lerp(2.5, 7, k))), g.clone().add(V3(0, 0.4, -0.8)), { fov: 38 }); },
      cta(t, u, s) { SH.end(t, 1); const a = eo(clamp(u * 2.5));
        C.HUD = x => { let g = x.createLinearGradient(0, 0, 0, 800); g.addColorStop(0, `rgba(10,8,26,${0.9 * a})`); g.addColorStop(1, 'rgba(10,8,26,0)'); x.fillStyle = g; x.fillRect(0, 0, 1080, 800);
          label(x, 'MAHABHARATAM · KARNA PARVA', 540, 290, 30, '#f2d79a', a, 'EB Garamond', '500', 5); label(x, 'Karna', 540, 380, 100, '#ffffff', a, 'EB Garamond', '500', 0, true); label(x, 'కర్ణ వధ', 540, 470, 48, '#f2d79a', a, 'Noto Sans Telugu', '600');
          label(x, 'FOLLOW FOR MORE STORIES', 540, 1620, 32, '#ffffff', eo(clamp((u - 0.3) * 3)), 'EB Garamond', '600', 5); }; },
    };
    const SRC = {}; for (const l of window.STB_LINES) SRC[l.id] = 'KARNA PARVA';
    const onFrame = t => { motes.upd(t); dust.upd(t); holdBow(ARJ, bowA); holdBow(KAR, bowK); };
    const SFX = [['whoosh', 0.2, 0.5], ['rustle', Bt('day'), 0.5], ['whoosh', Bt('arrows'), 0.7], ['zap', F('arrows', 0.3), 0.4], ['zap', F('arrows', 0.6), 0.4], ['thud', F('wheel', 0.3), 0.9], ['bass', F('wheel', 0.3), 0.7],
      ['riser', Bt('anjalika') - 0.5, 0.6], ['whoosh', F('fall', 0) + 0.6, 0.9], ['bass', F('fall', 0) + 0.8, 1.0], ['thud', F('fall', 0) + 2.0, 0.8], ['chime', F('light', 0.2), 0.6], ['chime', Bt('cta'), 0.5]];
    return C.finish({ SH, SRC, SFX, onFrame });
  },
};
