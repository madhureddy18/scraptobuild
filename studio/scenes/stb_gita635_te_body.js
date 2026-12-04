// Bhagavad Gita 6.34–35 — the restless mind (phone & focus). CINEMA_KIT real-human 3D look. FIRST REEL WITH CHARACTER VOICES (Arjuna, Krishna).
// NEW LOOK (vs Gita 2.47's violet dawn + indigo study): blazing NOON Kurukshetra under a cobalt sky with WIND — dust swirling across the
// field, flags whipping, the white horses restless — for "the mind is like the wind"; and a teal + coral BEDROOM at 12:58 AM: bed, a phone
// glowing with an endless reel feed (scrolling), notifications; the lesson props: a 25:00 focus timer, the phone parked on a shelf by the
// door, a face-down phone buzzing ignored; morning: sunlight, an open book and a little plant. Ending: Krishna's hands steady on the reins,
// the horses calm, navy verse card.
window.SCENE = {
  assets: ['assets/myth/arjuna.glb', 'assets/myth/krishna.glb'], images: ['assets/paint/kv_day.jpg', 'assets/paint/kv_gold.jpg'], setup: { bg: 0x000000, fog: null, fov: 35, bloom: null }, lines: window.STB_LINES,
  build(K, T) {
    const C = window.CINEMA(K, T);
    const { THREE, S, PI, TAU, clamp, lerp, ease, eo, ei, prog, rng, hash, V3, Bt, Et, F, D, mat, GOLD, GOLD2, RUBY, canvasTex, softTex, shadowAll, tube, lathe, gltfChar, life, POSE, place, headPos, pts, label } = C;
    const ov = (a, b) => Object.assign({}, a, b, { face: Object.assign({}, a.face || {}, b.face || {}) });

    // ================================================================ painted dawn world
    const imgTex = url => { const t = new THREE.Texture(window.IMAGES[url]); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.MirroredRepeatWrapping; t.repeat.set(2, 1); t.needsUpdate = true; t.anisotropy = 4; return t; };
    const PAINT = { dawn: imgTex('assets/paint/kv_day.jpg'), gold: imgTex('assets/paint/kv_gold.jpg') };
    const RB = 170, HB = RB * PI * 1536 / 4096, HOR = 0.69;
    const backM = new THREE.MeshBasicMaterial({ map: PAINT.dawn, side: THREE.BackSide, fog: false, depthWrite: false });
    const back = new THREE.Mesh(new THREE.CylinderGeometry(RB, RB, HB, 128, 1, true), backM); back.position.y = 1.2 + (HOR - 0.5) * HB; back.renderOrder = -2; S.add(back);
    const domeM = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { top: { value: new THREE.Color(0x1f7fc8) }, hor: { value: new THREE.Color(0xf4e2c0) } },
      vertexShader: `varying vec3 vD; void main(){ vD=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `uniform vec3 top, hor; varying vec3 vD; void main(){ float h=clamp(vD.y,0.,1.); gl_FragColor=vec4(mix(hor,top,pow(h,0.45)),1.); }` });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(RB + 20, 48, 24), domeM); dome.renderOrder = -3; S.add(dome);
    const setPaint = k => { backM.map = PAINT[k]; backM.needsUpdate = true; if (k === 'gold') { domeM.uniforms.top.value.set(0x3a4fa8); domeM.uniforms.hor.value.set(0xffe3b4); } else { domeM.uniforms.top.value.set(0x1f7fc8); domeM.uniforms.hor.value.set(0xf4e2c0); } };
    S.fog = new THREE.Fog(0xf0dcb0, 25, 140);
    // dewy dawn meadow: green-gold grass, no battle litter yet (the war has not begun)
    const groundTex = canvasTex(1024, 1024, (x, w, h) => { x.fillStyle = '#c9a866'; x.fillRect(0, 0, w, h); const r = rng(5);
      for (let i = 0; i < 160; i++) { const cx = r() * w, cy = r() * h, rr = 40 + r() * 140; const g = x.createRadialGradient(cx, cy, 0, cx, cy, rr); const c = r() < 0.5 ? '120,130,70' : '200,180,120'; g.addColorStop(0, `rgba(${c},0.35)`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.fillRect(0, 0, w, h); }
      for (let i = 0; i < 9000; i++) { const px = r() * w, py = r() * h; x.strokeStyle = `rgba(${90 + r() * 60},${110 + r() * 50},${50 + r() * 30},${0.25 + r() * 0.3})`; x.lineWidth = 1 + r() * 1.5; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (r() - 0.5) * 6, py - 6 - r() * 10); x.stroke(); } });
    groundTex.repeat.set(26, 26);
    const ground = new THREE.Mesh(new THREE.CircleGeometry(RB - 5, 96), new THREE.MeshStandardMaterial({ map: groundTex, roughness: 1 })); ground.rotation.x = -PI / 2; ground.receiveShadow = true; S.add(ground);
    { const n = 2600, bg = new THREE.ConeGeometry(0.035, 0.42, 4); bg.translate(0, 0.21, 0); const im = new THREE.InstancedMesh(bg, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 }), n); const r = rng(9), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
      for (let i = 0; i < n; i++) { const cx = (r() - 0.5) * 60, cz = (r() - 0.5) * 50; q.setFromEuler(new THREE.Euler((r() - 0.5) * 0.6, r() * TAU, (r() - 0.5) * 0.6)); const s = 0.6 + r() * 0.9; m4.compose(V3(cx, 0, cz), q, V3(s, s, s)); im.setMatrixAt(i, m4); im.setColorAt(i, c.setHSL(0.12 + r() * 0.05, 0.5, 0.42 + r() * 0.15)); }
      S.add(im); }
    // low dawn mist sprites drifting between the armies
    let mistOn = 0; const mist = pts(160, new THREE.Color(0.95, 0.8, 0.55), (i, t) => { if (!mistOn) return [0, -99, 0, 0, 0]; const ph = (t * 0.12 + hash(i)) % 1;   // wind-blown dust (the restless mind)
      return [(hash(i + 1) - 0.5) * 30 + (ph - 0.5) * 24, 0.3 + hash(i + 2) * 2.2 + Math.sin(t * 2 + i) * 0.3, (hash(i + 3) - 0.5) * 24, 1.2 + hash(i + 4) * 2.2, mistOn * 0.22 * Math.sin(ph * PI)]; }, false);

    // two armies waiting (instanced soldiers), Pandavas behind the chariot (+z), Kauravas ahead (-z)
    const soldierGeo = (tunic, turb) => { const parts = []; const add = (g, col) => { C.paint(g, () => new THREE.Color(col)); parts.push(g); };
      const b = new THREE.CapsuleGeometry(0.2, 0.75, 4, 8); b.translate(0, 0.9, 0); add(b, tunic); const lg = new THREE.CylinderGeometry(0.17, 0.12, 0.6, 8); lg.translate(0, 0.3, 0); add(lg, 0xe8dcc0);
      const hd = new THREE.SphereGeometry(0.13, 10, 8); hd.translate(0, 1.6, 0); add(hd, 0x8a5a3a); const tb = new THREE.SphereGeometry(0.15, 10, 6, 0, TAU, 0, PI / 2); tb.translate(0, 1.66, 0); add(tb, turb);
      const sh = new THREE.CylinderGeometry(0.28, 0.28, 0.04, 12); sh.rotateX(PI / 2); sh.translate(-0.24, 1.0, 0.16); add(sh, 0xb08a3a); const sp = new THREE.CylinderGeometry(0.015, 0.015, 2.4, 4); sp.translate(0.28, 1.6, 0); add(sp, 0x6a4a2a);
      const tip = new THREE.ConeGeometry(0.04, 0.18, 6); tip.translate(0.28, 2.85, 0); add(tip, 0xc8c8d0); return C.merge(parts); };
    for (const [zc, dir, tunic, turb, flagCol] of [[22, PI, 0xd8d0b8, 0x2a5ac0, 0x3a6ad0], [-22, 0, 0xa82020, 0xd8a020, 0xd8a020]]) {
      const geo = soldierGeo(tunic, turb), n = 2600, im = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }), n); const r = rng(zc * 7 + 3), m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
      let i = 0; for (let blk = -3; blk <= 3; blk++) for (let row = 0; row < 14; row++) for (let col = 0; col < 26 && i < n; col++, i++) {
        const x = blk * 11 + (col - 13) * 0.38 + (r() - 0.5) * 0.1, z = zc + Math.sign(zc) * (row * 0.9 + Math.abs(blk) * 1.5) + (r() - 0.5) * 0.2; q.setFromEuler(new THREE.Euler(0, dir + (r() - 0.5) * 0.2, 0)); m4.compose(V3(x, 0, z), q, V3(1, 0.95 + r() * 0.12, 1)); im.setMatrixAt(i, m4); }
      im.count = i; S.add(im);
      for (let k = -3; k <= 3; k++) { const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 4.5, 6), mat(0x6a4a2a)); pole.position.set(k * 11, 2.25, zc + Math.sign(zc) * 2); S.add(pole);
        const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.7), mat(flagCol, { side: THREE.DoubleSide })); fl.position.set(k * 11 + 0.6, 4.1, zc + Math.sign(zc) * 2); S.add(fl); } }

    // ================================================================ golden canopy chariot + white horses (Arjuna's, Hanuman banner)
    const woodM = mat(0x8a5a2a);
    const panelTex = canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#b8162a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#f2c24a'; x.lineWidth = 10; x.strokeRect(10, 10, w - 20, h - 20);
      x.fillStyle = '#f2b830'; for (let i = 0; i < 8; i++) { x.save(); x.translate(w / 2, h / 2); x.rotate(i / 8 * TAU); x.beginPath(); x.ellipse(0, -36, 16, 34, 0, 0, TAU); x.fill(); x.restore(); } x.fillStyle = '#0e8a4a'; x.beginPath(); x.arc(w / 2, h / 2, 18, 0, TAU); x.fill(); });
    const redM = mat(0xb8162a, { roughness: 0.5 }), panelM = new THREE.MeshStandardMaterial({ map: panelTex, roughness: 0.5 });
    function wheel(r = 0.95) { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.TorusGeometry(r, 0.07, 12, 48), GOLD)); g.add(new THREE.Mesh(new THREE.TorusGeometry(r * 0.9, 0.03, 8, 48), redM));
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
      g.idle = t => { legs.forEach((lg, i) => { lg.rotation.z = i === 0 ? Math.max(0, Math.sin(t * 0.9 + i)) * 0.25 : 0; }); neck.rotation.z = -0.7 + Math.sin(t * 0.7 + col) * 0.05; }; shadowAll(g); return g; }
    const ch = new THREE.Group(); S.add(ch);
    { const deck = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.16, 1.5), GOLD2); deck.position.y = 1.0; ch.add(deck);
      for (const [px, pz, w, rot] of [[0, 0.75, 2.0, 0], [0, -0.75, 2.0, 0], [1.0, 0, 1.5, PI / 2]]) { const p = new THREE.Mesh(new THREE.BoxGeometry(w, 0.7, 0.06), panelM); p.position.set(px, 1.43, pz); p.rotation.y = rot; ch.add(p);
        const tr = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, 0.08, 0.1), GOLD); tr.position.set(px, 1.8, pz); tr.rotation.y = rot; ch.add(tr); }
      for (const sz of [-1, 1]) { const w = wheel(); w.position.set(-0.1, 0.95, sz * 0.95); ch.add(w); }
      for (const [px, pz] of [[-0.9, 0.65], [-0.9, -0.65], [0.85, 0.65], [0.85, -0.65]]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 2.2, 10), GOLD); p.position.set(px, 2.15, pz); ch.add(p); }
      const dm = new THREE.Mesh(lathe([[1.25, 0], [1.2, 0.12], [1.0, 0.45], [0.6, 0.75], [0.2, 0.9], [0, 0.95]], 32), mat(0xd63a2a, { roughness: 0.5, side: THREE.DoubleSide, emissive: new THREE.Color(0x5a1008) })); dm.position.y = 3.2; dm.scale.set(1, 1, 0.85); ch.add(dm);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.07, 10, 40), GOLD); rim.rotation.x = PI / 2; rim.scale.set(1, 0.85, 1); rim.position.y = 3.2; ch.add(rim);
      for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; const b = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), C.PEARL); b.position.set(Math.cos(a) * 1.28, 3.12, Math.sin(a) * 1.28 * 0.85); ch.add(b); }
      const fin = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), GOLD); fin.position.y = 4.2; ch.add(fin);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 3, 8), woodM); pole.position.set(-0.95, 4.6, 0); ch.add(pole);
      const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.6, 10, 2), mat(0x3a6ad0, { side: THREE.DoubleSide })); flag.position.set(-0.45, 5.75, 0); ch.add(flag); ch.userData.flag = flag;
      const em = new THREE.Mesh(new THREE.CircleGeometry(0.16, 20), new THREE.MeshBasicMaterial({ color: 0xffd060, side: THREE.DoubleSide })); em.position.z = 0.01; flag.add(em);
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.6, 8), woodM); shaft.rotation.z = PI / 2; shaft.position.set(2.2, 0.95, 0); ch.add(shaft);
      ch.userData.horses = [-0.62, -0.2, 0.2, 0.62].map((hz, i) => { const h = horse(); h.position.set(3.2 + (i % 2) * 0.15, 0, hz * 1.3); h.scale.setScalar(0.92); ch.add(h); return h; });
      shadowAll(ch); }
    ch.position.set(0, 0, 0); ch.rotation.y = PI / 2;   // horses face the Kaurava army (-z)
    let windK = 0; const flagWave = t => { const p = ch.userData.flag.geometry.attributes.position; if (!ch.userData.fb) ch.userData.fb = p.array.slice(); const fb = ch.userData.fb; for (let k = 0; k < p.count; k++) p.setZ(k, Math.sin(fb[k * 3] * 7 - t * 9) * 0.14 * (fb[k * 3] + 0.5)); p.needsUpdate = true; ch.userData.horses.forEach((h, i) => h.idle(t * (1 + windK * 2.5) + i)); };

    // the Gandiva (bow)
    const bowMat = mat(0x6a3a1a, { roughness: 0.5 });
    const bow = (() => { const g = new THREE.Group(); const p = []; for (let i = 0; i <= 20; i++) { const a = -0.62 + 1.24 * i / 20; p.push(V3(0, Math.sin(a) * 1.5 * 0.62, -(1 - Math.cos(a)) * 1.5 * 0.35)); }
      g.add(new THREE.Mesh(tube(p, t => 0.022 * (1.2 - Math.abs(t - 0.5)), 8, 40), bowMat)); for (const e of [0, 20]) { const c = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), GOLD); c.position.copy(p[e]); g.add(c); }
      g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.18, 8), GOLD)); const str = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, Math.abs(p[20].y - p[0].y), 4), new THREE.MeshBasicMaterial({ color: 0xf4f0e0 })); str.position.set(0, 0, p[0].z); g.add(str);
      g.scale.setScalar(0.68); S.add(g); return g; })();
    C.hideable(bow);
    const bowOnDeck = () => { bow.visible = true; ch.updateMatrixWorld(true); bow.position.copy(ch.localToWorld(V3(-0.2, 1.12, 0.35))); bow.rotation.set(PI / 2, 0, 0.4); };
    const bowInHand = M => { bow.visible = true; M.root.updateMatrixWorld(true); const hp = M.hands.L.wr.getWorldPosition(V3(0, 0, 0)); const ry = M.root.rotation.y; bow.position.copy(hp).add(V3(Math.sin(ry) * 0.05, -0.04, Math.cos(ry) * 0.05)); bow.rotation.set(0, ry + PI, 0); };

    // ================================================================ cast
    const ARJ = gltfChar('assets/myth/arjuna.glb', { seed: 3.3 }), KRS = gltfChar('assets/myth/krishna.glb', { seed: 5.1 });
    const L1 = (M, t, p, o = {}) => M.apply(life(M, t, p, o), t);
    const onDeck = (M, x, z, ry, dy = 0) => { ch.updateMatrixWorld(true); const p = ch.localToWorld(V3(x, 1.08, z)); place(M, p.x, p.z, ry, p.y + dy); };
    const FWD = PI, BACK = 0;   // facing the horses (-z) / turned back toward Arjuna (+z)
    const P = { reins: ov(POSE.stand, { shL: [-0.9, 0, 0.15], shR: [-0.9, 0, -0.15], elL: [-0.5, 0, 0], elR: [-0.5, 0, 0], curlL: 1.2, curlR: 1.2 }),
      slump: ov(POSE.crossleg, { spine: [0.35, 0, 0], chest: [0.2, 0, 0], neck: [0.45, 0, 0], shL: [0.1, 0, 0.2], shR: [0.1, 0, -0.2], elL: [-0.9, 0.2, 0], elR: [-0.9, -0.2, 0], curlL: 0.5, curlR: 0.5 }),
      headHand: ov(POSE.crossleg, { spine: [0.3, 0, 0], chest: [0.15, 0, 0], neck: [0.35, 0, 0.1], shR: [-1.2, 0.3, -0.5], elR: [-2.2, 0, 0], curlR: 0.4, shL: [0.1, 0, 0.2], elL: [-0.9, 0.2, 0] }),
      lookUp: ov(POSE.crossleg, { spine: [0.1, 0, 0], neck: [-0.25, 0, 0], shL: [0.1, 0, 0.2], shR: [0.1, 0, -0.2], elL: [-0.9, 0.2, 0], elR: [-0.9, -0.2, 0] }),
      teach: ov(POSE.stand, { shR: [-1.0, 0.3, -0.4], elR: [-1.2, 0, 0], wrR: [-0.2, 0, 0], curlR: 0.1, shL: [-0.5, 0, 0.2], elL: [-0.9, 0, 0], curlL: 0.3 }),
      holdBow: ov(POSE.stand, { shL: [-0.35, 0, 0.18], elL: [-0.9, 0, 0], curlL: 1.2, shR: [0.05, 0, -0.12], elR: [-0.3, 0, 0] }) };
    const SIT = -0.38;
    const krishnaFwd = (t, face = {}) => { onDeck(KRS, 0.65, 0, FWD); L1(KRS, t, ov(P.reins, { face: ov({ smile: 0.2 }, face) })); };
    const krishnaBack = (t, pose = POSE.stand, face = {}) => { onDeck(KRS, 0.55, 0.05, BACK + 0.25); L1(KRS, t, ov(pose, { face: ov({ smile: 0.45 }, face) }), { gesture: pose === P.teach ? 0.7 : 0 }); };
    const arjunaSit = (t, pose = P.slump, face = { sad: 0.8, brow: 0.4 }) => { onDeck(ARJ, -0.45, 0.05, FWD - 0.15, SIT); L1(ARJ, t, ov(pose, { face })); };
    const camOn = (M, dist, side, up, fov = 32, aper = 0.01, dy = -0.05) => { const h = headPos(M); const ry = M.root.rotation.y; const f = V3(Math.sin(ry), 0, Math.cos(ry)), s = V3(Math.cos(ry), 0, -Math.sin(ry));
      C.cam(h.clone().addScaledVector(f, dist).addScaledVector(s, side).add(V3(0, up, 0)), h.clone().add(V3(0, dy, 0)), { fov, aper }); return h; };

    const talk = (who, t) => K.voice(who, t);
    P.plea = { shR: [-1.2, 0.25, -0.35], elR: [-0.5, 0, 0], curlR: 0.1, shL: [-1.1, -0.2, 0.35], elL: [-0.5, 0, 0], curlL: 0.1, chest: [-0.05, 0, 0] };
    const arjunaStand = (t, pose, face, speak = false) => { onDeck(ARJ, -0.5, 0.05, FWD - 0.1); L1(ARJ, t, ov(pose, { face }), { talk: speak ? talk('arjuna', t) : 0, gesture: speak ? 0.8 : 0 }); };
    const krishnaTalk = (t, pose, face = {}, speak = false) => { onDeck(KRS, 0.55, 0.05, BACK + 0.25); L1(KRS, t, ov(pose, { face: ov({ smile: 0.45 }, face) }), { talk: speak ? talk('krishna', t) : 0, gesture: speak ? 0.7 : 0 }); };
    // reins: Krishna's hands -> the lead horses' heads
    const reinM = new THREE.MeshBasicMaterial({ color: 0x6a3a1a }); const reins = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1, 5), reinM); S.add(m); C.hideable(m); return m; });
    const seg = (m, a, b) => { const d = b.clone().sub(a); m.position.copy(a).addScaledVector(d, 0.5); m.scale.set(1, d.length(), 1); m.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); m.visible = true; };
    const showReins = () => { KRS.root.updateMatrixWorld(true); ch.updateMatrixWorld(true); [['L', 1], ['R', 2]].forEach(([s, hi], k) => { const h = ch.userData.horses[hi]; h.updateMatrixWorld(true); seg(reins[k], KRS.hands[s].wr.getWorldPosition(V3(0, 0, 0)), h.localToWorld(V3(0.75, 1.6, 0))); }); };

    // ================================================================ teal + coral bedroom (life-lesson set)
    const RX = 70, RZ = 0;
    const room = new THREE.Group(); room.position.set(RX, 0, RZ); S.add(room); C.hideable(room);
    const wallM = mat(0x0e3438, { roughness: 0.95 }), floorM = mat(0x5a3a28, { roughness: 0.85 });
    { const fl = new THREE.Mesh(new THREE.PlaneGeometry(5, 5), floorM); fl.rotation.x = -PI / 2; fl.position.y = 0.01; room.add(fl);
      const ce = new THREE.Mesh(new THREE.PlaneGeometry(5, 5), wallM); ce.rotation.x = PI / 2; ce.position.y = 2.8; room.add(ce);
      const bw = new THREE.Mesh(new THREE.PlaneGeometry(5, 2.8), wallM); bw.position.set(0, 1.4, -1.2); room.add(bw);
      for (const sx of [-1, 1]) { const sw = new THREE.Mesh(new THREE.PlaneGeometry(5, 2.8), wallM); sw.rotation.y = -sx * PI / 2; sw.position.set(sx * 2.5, 1.4, 1.3); room.add(sw); }
      const fw = new THREE.Mesh(new THREE.PlaneGeometry(5, 2.8), wallM); fw.rotation.y = PI; fw.position.set(0, 1.4, 3.8); room.add(fw); }
    const winNight = canvasTex(512, 384, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#04161c'); g.addColorStop(1, '#0e3a44'); x.fillStyle = g; x.fillRect(0, 0, w, h); const r = rng(8);
      for (let i = 0; i < 80; i++) { x.fillStyle = `rgba(230,255,250,${0.3 + r() * 0.7})`; x.fillRect(r() * w, r() * h * 0.6, 2, 2); } x.fillStyle = '#f0f4e0'; x.beginPath(); x.arc(w * 0.25, h * 0.22, 20, 0, TAU); x.fill();
      x.fillStyle = '#06222a'; for (let i = 0; i < 12; i++) { const bx = i * 46 - 10, bh = 60 + r() * 120; x.fillRect(bx, h - bh, 40, bh); for (let k = 0; k < 9; k++) if (r() < 0.3) { x.fillStyle = '#ff9a7a'; x.fillRect(bx + 6 + (k % 3) * 11, h - bh + 12 + Math.floor(k / 3) * 22, 6, 9); x.fillStyle = '#06222a'; } } });
    const winDay = canvasTex(512, 384, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#7ec8e8'); g.addColorStop(1, '#fff0c8'); x.fillStyle = g; x.fillRect(0, 0, w, h);
      const sg = x.createRadialGradient(w * 0.3, h * 0.3, 0, w * 0.3, h * 0.3, 110); sg.addColorStop(0, 'rgba(255,255,235,1)'); sg.addColorStop(1, 'rgba(255,240,200,0)'); x.fillStyle = sg; x.fillRect(0, 0, w, h);
      const r = rng(8); x.fillStyle = '#8ab0a0'; for (let i = 0; i < 12; i++) { const bx = i * 46 - 10, bh = 20 + r() * 50; x.fillRect(bx, h - bh, 40, bh); } });
    const winM = new THREE.MeshBasicMaterial({ map: winNight }); const win = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.1), winM); win.position.set(-0.6, 1.75, -1.19); room.add(win);
    const frameM = mat(0xf2e8dc); for (const [w, h, px, py] of [[1.4, 0.06, -0.6, 2.33], [1.4, 0.06, -0.6, 1.17], [0.06, 1.2, -1.27, 1.75], [0.06, 1.2, 0.07, 1.75]]) { const f = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.05), frameM); f.position.set(px, py, -1.17); room.add(f); }
    // bed (coral blanket), desk (white), coral lamp, shelf by the door, plant, book, focus timer
    { const fr = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.3, 2.0), mat(0x6a4a34)); fr.position.set(-1.75, 0.15, 0.2); room.add(fr);
      const mt = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.18, 1.95), mat(0xf4f0e8)); mt.position.set(-1.75, 0.39, 0.2); room.add(mt);
      const bl = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.06, 1.3), mat(0xe0604e, { roughness: 0.9 })); bl.position.set(-1.75, 0.5, 0.5); room.add(bl);
      const pl = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.55, 4, 8), mat(0xffffff)); pl.rotation.z = PI / 2; pl.position.set(-1.75, 0.55, -0.6); room.add(pl); }
    const deskM = mat(0xece6dc, { roughness: 0.5 });
    const desk = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.05, 0.65), deskM); desk.position.set(0.75, 0.76, -0.8); room.add(desk);
    for (const [lx, lz] of [[0.15, -1.08], [1.35, -1.08], [0.15, -0.52], [1.35, -0.52]]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.75, 0.05), deskM); l.position.set(lx, 0.375, lz); room.add(l); }
    { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.03, 20), mat(0xe0604e)); b.position.set(0.25, 0.8, -1.0); room.add(b); const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.45, 8), mat(0xe0604e)); arm.position.set(0.25, 1.02, -1.0); room.add(arm);
      const shade = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.15, 20, 1, true), mat(0xe0604e, { side: THREE.DoubleSide })); shade.position.set(0.3, 1.25, -0.95); shade.rotation.z = -0.5; room.add(shade); }
    const bulb = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: new THREE.Color(3, 2.2, 1.4), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); bulb.position.set(0.34, 1.18, -0.92); bulb.scale.set(0.3, 0.3, 1); room.add(bulb);
    const lampL = new THREE.PointLight(0xffb880, 0, 4, 1.4); lampL.position.set(0.36, 1.15, -0.88); room.add(lampL);
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.03, 0.22), mat(0x8a6a4a)); shelf.position.set(2.2, 1.25, 1.6); room.add(shelf);
    const plant = new THREE.Group(); { const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.1, 16), mat(0xe0604e)); pot.position.y = 0.05; plant.add(pot); for (let i = 0; i < 7; i++) { const lf = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), mat(0x3a9a5a)); lf.scale.set(0.6, 1.6, 0.3); lf.position.set(Math.cos(i) * 0.04, 0.16 + (i % 3) * 0.03, Math.sin(i) * 0.04); lf.rotation.z = Math.cos(i) * 0.5; plant.add(lf); } } plant.position.set(1.3, 0.785, -1.0); room.add(plant);
    const bookTex = canvasTex(512, 360, (x, w, h) => { x.fillStyle = '#fbf7ea'; x.fillRect(0, 0, w, h); x.fillStyle = '#d8d0bc'; x.fillRect(w / 2 - 2, 0, 4, h); x.fillStyle = '#3a3a4a'; const r = rng(2); for (let p = 0; p < 2; p++) for (let ln = 0; ln < 12; ln++) x.fillRect(20 + p * 256, 24 + ln * 26, 200 * (0.6 + r() * 0.4), 6); });
    const book = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.28), new THREE.MeshStandardMaterial({ map: bookTex, roughness: 0.9 })); book.rotation.x = -PI / 2; book.position.set(0.75, 0.79, -0.72); room.add(book);
    const timerTex = canvasTex(256, 160, (x, w, h) => { x.fillStyle = '#121a1c'; x.fillRect(0, 0, w, h); x.fillStyle = '#ff8a6a'; x.font = '700 96px Poppins-Bold'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('25:00', w / 2, h / 2 + 4); });
    const timer = new THREE.Group(); { const b = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.08), mat(0xf4f0e8)); timer.add(b); const f = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.08), new THREE.MeshBasicMaterial({ map: timerTex })); f.position.z = 0.041; timer.add(f); } timer.position.set(1.08, 0.84, -0.7); timer.rotation.y = -0.3; room.add(timer);
    // phone with a scrolling reel feed (tall texture, offset animated)
    const feedTex = canvasTex(360, 2280, (x, w, h) => { x.fillStyle = '#05070a'; x.fillRect(0, 0, w, h); const r = rng(31); const cols = ['#e0604e', '#2a8a9a', '#f2b830', '#7a5ad0', '#3a9a5a', '#d04a8a'];
      for (let k = 0; k < 6; k++) { const y0 = k * 380; const g = x.createLinearGradient(0, y0, w, y0 + 380); g.addColorStop(0, cols[k]); g.addColorStop(1, cols[(k + 2) % 6]); x.fillStyle = g; x.fillRect(8, y0 + 8, w - 16, 364);
        x.fillStyle = 'rgba(255,255,255,0.9)'; x.font = '700 30px Poppins-Bold'; x.fillText('♥ ' + Math.floor(10 + r() * 900) + 'K', 24, y0 + 340); x.beginPath(); x.arc(w - 40, y0 + 200, 16, 0, TAU); x.fill(); } });
    feedTex.wrapT = THREE.RepeatWrapping; feedTex.repeat.set(1, 1 / 3);
    const clockTex = canvasTex(360, 60, (x, w, h) => { x.fillStyle = '#05070a'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = '600 30px Poppins-SemiBold'; x.fillText('12:58', 18, 40); x.fillText('▮▮▮ 9%', w - 130, 40); });
    const phone = new THREE.Group(); { const body = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.009, 0.165), mat(0x15151a, { roughness: 0.3 })); phone.add(body);
      const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.072, 0.142), new THREE.MeshBasicMaterial({ map: feedTex })); sc.rotation.x = -PI / 2; sc.position.set(0, 0.0051, 0.004); phone.add(sc);
      const ck = new THREE.Mesh(new THREE.PlaneGeometry(0.072, 0.012), new THREE.MeshBasicMaterial({ map: clockTex })); ck.rotation.x = -PI / 2; ck.position.set(0, 0.0052, -0.074); phone.add(ck); phone.userData.sc = [sc, ck]; }
    room.add(phone);
    const phGlow = new THREE.PointLight(0x9adcff, 0, 1.4, 1.5); room.add(phGlow);
    const phoneAt = (where, t) => { const lit = where === 'bed'; phone.userData.sc.forEach(m => { m.visible = lit; }); phGlow.intensity = lit ? 1.8 : 0;
      if (where === 'bed') { phone.position.set(-1.55, 0.54, 0.25); phone.rotation.set(0, 0.4, 0); feedTex.offset.y = -((t * 0.22) % 1); }
      else if (where === 'shelf') { phone.position.set(2.2, 1.27, 1.6); phone.rotation.set(0, PI / 2, 0); }
      else if (where === 'down') { phone.position.set(0.5 + Math.sin(t * 60) * 0.002 * (Math.sin(t * 2) > 0.3 ? 1 : 0), 0.79, -0.62); phone.rotation.set(PI, -0.2, 0); }
      phGlow.position.copy(phone.position).add(V3(0, 0.12, 0)); };
    shadowAll(room);
    const R0 = V3(RX, 0, RZ); const rp = (x, y, z) => R0.clone().add(V3(x, y, z));
    const sun = new THREE.DirectionalLight(0xfff2dc, 3.2); sun.position.set(30, 40, 20); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 10, far: 120 }); sun.shadow.bias = -0.0005; S.add(sun);
    const hemi = new THREE.HemisphereLight(0xdff0ff, 0xb08a50, 1.0); S.add(hemi);
    C.setEnv(d => [0.5 + d.y * 0.2, 0.55 + d.y * 0.25, 0.6 + d.y * 0.4]);
    const field = (o = {}) => { const g = o.gold ? 1 : 0; setPaint(g ? 'gold' : 'dawn'); sun.color.set(g ? 0xffc080 : 0xfff2dc); sun.intensity = o.sun ?? 3.3; sun.position.set(g ? -10 : 30, g ? 14 : 40, g ? -60 : 20);
      hemi.color.set(g ? 0xd8b8e8 : 0xdff0ff); hemi.groundColor.set(0xb08a50); hemi.intensity = o.hemi ?? 1.0; S.fog.color.set(g ? 0xf0c8a0 : 0xf0dcb0); S.fog.near = 25; S.fog.far = 140; windK = o.wind ?? 1; mistOn = windK; lampL.intensity = 0; phGlow.intensity = 0;
      C.grade({ gain: [1.04, 1.0, 0.95], sat: 1.12 }); };
    const night = (o = {}) => { room.visible = true; wallM.color.set(0x0e3438); S.fog.near = 200; S.fog.far = 400; mistOn = 0; windK = 0; sun.intensity = 0.2; sun.color.set(0x7ac8d8); hemi.color.set(0x2a6a7a); hemi.groundColor.set(0x0a1414); hemi.intensity = 0.2;
      lampL.intensity = o.lamp ?? 0; bulb.visible = (o.lamp ?? 0) > 0; winM.map = winNight; winM.needsUpdate = true; book.visible = !!o.book; plant.visible = true; timer.visible = !!o.timer; C.grade({ exposure: 0.55, gain: [0.9, 1.0, 1.06], sat: 1.08, vig: 0.55 }); };
    const morning = () => { room.visible = true; wallM.color.set(0x5aa8a8); S.fog.near = 200; S.fog.far = 400; mistOn = 0; windK = 0; sun.intensity = 2.6; sun.color.set(0xfff0d0); sun.position.set(RX - 20, 22, RZ - 60); hemi.color.set(0xfff4e0); hemi.groundColor.set(0x6a5040); hemi.intensity = 1.15;
      lampL.intensity = 0; bulb.visible = false; winM.map = winDay; winM.needsUpdate = true; book.visible = true; timer.visible = true; plant.visible = true; C.grade({ gain: [1.05, 1.02, 0.97], bloom: 0.3, bloomT: 1.6 }); };

    // HUD helpers
    const titleHUD = (title, sub, a) => x => { label(x, title, 540, 300, 80, '#ffffff', a, 'EB Garamond', '600', 4); label(x, sub, 540, 374, 30, '#ffd0b8', a, 'EB Garamond', '500', 5); x.save(); x.globalAlpha = a * 0.8; x.fillStyle = '#ff9a7a'; x.fillRect(470, 334, 140, 2); x.restore(); };
    const chapter = (s1, s2, a) => x => { label(x, s1, 540, 236, 30, '#f2d79a', a, 'EB Garamond', '600', 6); label(x, s2, 540, 278, 26, '#ffffff', a * 0.85, 'EB Garamond', '400', 1, true); };
    const chips = (items, u, a = 1) => x => { items.forEach(([s, X, Y], i) => { const k = clamp((u - i * 0.12) * 5) * a; if (k <= 0) return; x.save(); x.globalAlpha = k; x.font = '700 40px Poppins-Bold'; const w = x.measureText(s).width + 50; x.fillStyle = 'rgba(6,30,34,0.78)'; K.rrect(x, X - w / 2, Y - 34 - (1 - k) * 20, w, 68, 34); x.fill(); x.fillStyle = '#ff9a7a'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, X, Y - (1 - k) * 20); x.restore(); }); };
    const wordCard = (te, en, Y, a) => x => { if (a <= 0) return; x.save(); x.globalAlpha = a * 0.75; x.fillStyle = 'rgba(6,30,34,0.8)'; K.rrect(x, 190, Y - 70, 700, 140, 30); x.fill(); x.restore(); label(x, te, 540, Y - 18, 54, '#ffe7a8', a, 'Noto Sans Telugu', '700'); label(x, en, 540, Y + 40, 30, '#ffffff', a, 'Poppins-SemiBold', '600', 3); };
    const verseCard = a => x => { if (a <= 0) return; x.save(); x.globalAlpha = a * 0.6; const g = x.createLinearGradient(0, 380, 0, 900); g.addColorStop(0, 'rgba(6,24,30,0)'); g.addColorStop(0.25, 'rgba(6,24,30,0.85)'); g.addColorStop(0.75, 'rgba(6,24,30,0.85)'); g.addColorStop(1, 'rgba(6,24,30,0)'); x.fillStyle = g; x.fillRect(0, 380, 1080, 520); x.restore();
      label(x, 'అసంశయం మహాబాహో', 540, 500, 60, '#ffe7a8', a, 'Noto Sans Telugu', '700'); label(x, 'మనో దుర్నిగ్రహం చలం', 540, 582, 60, '#ffe7a8', a, 'Noto Sans Telugu', '700');
      label(x, 'అభ్యాసేన తు కౌంతేయ', 540, 688, 50, '#ffffff', a * 0.92, 'Noto Sans Telugu', '600'); label(x, 'వైరాగ్యేణ చ గృహ్యతే', 540, 758, 50, '#ffffff', a * 0.92, 'Noto Sans Telugu', '600');
      label(x, '— BHAGAVAD GITA 6.35 —', 540, 846, 28, '#f2d79a', a, 'EB Garamond', '600', 6); };
    let haloOn = 0; const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: new THREE.Color(2.4, 1.8, 0.9), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); S.add(halo); C.hideable(halo);
    const haloAt = (M, s, a) => { halo.visible = true; const h = headPos(M); const ry = M.root.rotation.y; halo.position.copy(h).add(V3(-Math.sin(ry) * 0.25, 0.05, -Math.cos(ry) * 0.25)); halo.scale.set(s, s, 1); halo.material.opacity = a; };
    const sideCam = (M, side, fwd, up, lookDy = -0.1, fov = 32, aper = 0.012) => { const h = headPos(M); const ry = M.root.rotation.y; const f = V3(Math.sin(ry), 0, Math.cos(ry)), s = V3(Math.cos(ry), 0, -Math.sin(ry));
      C.cam(h.clone().addScaledVector(s, side).addScaledVector(f, fwd).add(V3(0, up, 0)), h.clone().add(V3(0, lookDy, 0)), { fov, aper }); };

    // ================================================================ shots
    const SH = {
      hook(t, u) { night(); phoneAt('bed', t); const k = ease(u); C.cam(rp(lerp(0.2, -0.6, k), lerp(1.5, 1.0, k), lerp(2.2, 1.0, k)), rp(lerp(-1.3, -1.5, k), lerp(0.9, 0.6, k), lerp(-0.3, 0.2, k)), { fov: lerp(46, 36, k), aper: 0.008 });   // bed, pillow, window, then the glowing phone
        C.HUD = titleHUD('BHAGAVAD GITA', '6.35  ·  THE RESTLESS MIND', clamp(prog(t, 0.4, 1.0)) * (1 - prog(t, 2.8, 3.4))); },
      field(t, u) { field({ wind: 1.2 }); krishnaFwd(t); arjunaStand(t, P.holdBow, { brow: 0.4, sad: 0.3 }); bowInHand(ARJ); const k = ease(u);
        C.cam(V3(lerp(-10, -7, k), lerp(3.5, 2.6, k), lerp(9, 6, k)), V3(0, 2.0, lerp(-2, 0, k)), { fov: 40, shake: 0.004 }); C.HUD = chapter('KURUKSHETRA', 'a restless wind', clamp(prog(u, 0.1, 0.25)) * (1 - prog(u, 0.85, 1))); },
      arjuna(t, u) { field({ wind: 1.4 }); krishnaTalk(t, POSE.stand, { smile: 0.25 }); arjunaStand(t, P.plea, { sad: 0.7, brow: 0.6 }, true); const k = ease(u);
        sideCam(ARJ, lerp(1.5, 1.2, k), lerp(0.9, 0.7, k), 0.05, -0.08, 30, 0.012); },
      wind(t, u) { field({ wind: 1.8 }); krishnaFwd(t); arjunaStand(t, ov(P.holdBow, { neck: [0.25, 0, 0] }), { sad: 0.6 }); bowInHand(ARJ); ch.updateMatrixWorld(true); const hd = ch.userData.horses[1].localToWorld(V3(0.9, 1.7, 0)); const k = ease(u);
        C.cam(hd.clone().add(V3(lerp(2.8, 2.2, k), lerp(-0.6, -0.3, k), lerp(-2.4, -1.6, k))), V3(0, 2.2, 0.5), { fov: 38, shake: 0.008 }); },
      smile(t, u) { field({ wind: 0.8 }); krishnaTalk(t, POSE.stand, { smile: 0.55 + 0.15 * ease(u) }); arjunaStand(t, P.holdBow, { sad: 0.4 }); bowInHand(ARJ); const k = ease(u);
        sideCam(KRS, -lerp(1.3, 1.0, k), lerp(0.8, 0.6, k), 0.0, -0.08, 30, 0.012); C.HUD = chapter('CHAPTER 6', 'Verses 34 – 35', clamp(prog(u, 0.45, 0.6)) * (1 - prog(u, 0.92, 1))); },
      shloka(t, u) { field({ wind: 0.5 }); krishnaTalk(t, P.teach, {}, true); arjunaStand(t, POSE.stand, { sad: 0.2, wide: 0.2 }); haloAt(KRS, lerp(2.2, 3.2, ease(u)), 0.75);
        const a = headPos(ARJ), kh = headPos(KRS); const dir = kh.clone().sub(a).setY(0).normalize(), side = V3(dir.z, 0, -dir.x); const k = ease(u);
        C.cam(a.clone().addScaledVector(dir, -lerp(1.2, 0.95, k)).addScaledVector(side, 0.6).add(V3(0, 0.2, 0)), kh.clone().add(V3(0, -0.15, 0)), { fov: 34, aper: 0.008 });
        C.grade({ bloom: 0.35, bloomT: 1.5 }); C.HUD = verseCard(clamp(prog(u, 0.03, 0.15)) * (1 - prog(u, 0.95, 1))); },
      meaning(t, u) { field({ wind: 0.4 }); krishnaTalk(t, P.teach, { smile: 0.5 }, true); arjunaStand(t, POSE.stand, { sad: 0.1, wide: 0.2 }); haloAt(KRS, 2.4, 0.4); const k = ease(u);
        sideCam(KRS, -lerp(1.5, 1.2, k), 0.9, -0.05, -0.15, 32, 0.01); },
      two(t, u) { field({ wind: 0.3 }); krishnaTalk(t, P.teach, { smile: 0.5 }); arjunaStand(t, POSE.stand, { smile: 0.15 }); const k = ease(u);
        C.cam(V3(lerp(5.5, 4.6, k), lerp(3.4, 3.0, k), lerp(3.5, 2.6, k)), V3(0, 2.2, 0), { fov: 38 });
        C.HUD = x => { wordCard('అభ్యాసం', 'PRACTICE · DAILY', 520, clamp(prog(u, 0.12, 0.25)))(x); wordCard('వైరాగ్యం', 'LET GO · DON’T CLING', 720, clamp(prog(u, 0.55, 0.68)))(x); }; },
      today(t, u) { night(); phoneAt('bed', t); const k = ease(u); C.cam(rp(-1.55 + lerp(0.25, 0.12, k), lerp(0.95, 0.78, k), 0.25 + lerp(0.25, 0.12, k)), rp(-1.55, 0.54, 0.25), { fov: 36, aper: 0.014 });
        C.HUD = chips([['NOT IN 1 DAY', 540, 560]], prog(u, 0.5, 0.75)); },
      practice(t, u) { night({ lamp: 6, book: true, timer: true }); phoneAt('shelf', t); const k = ease(u); C.cam(rp(lerp(0.9, 1.2, k), lerp(1.15, 1.05, k), lerp(0.25, 0.0, k)), rp(1.05, 0.84, -0.72), { fov: 36, aper: 0.01 });
        C.HUD = chips([['25 MIN', 300, 520], ['PHONE → OTHER ROOM', 600, 640], ['TOMORROW 30', 400, 760]], prog(u, 0.05, 0.6)); },
      detach(t, u) { night({ lamp: 6, book: true }); phoneAt('down', t); const k = ease(u); C.cam(rp(lerp(0.85, 0.7, k), lerp(1.05, 0.98, k), lerp(-0.2, -0.35, k)), rp(0.5, 0.8, -0.62), { fov: 34, aper: 0.014 });
        C.HUD = x => { chips([['🔔 NOTIFICATION', 540, 520]], prog(u, 0.02, 0.2), 1 - prog(u, 0.45, 0.55))(x); chips([['LATER ✓', 540, 620]], prog(u, 0.55, 0.75))(x); }; },
      twist(t, u) { field({ gold: 1, wind: lerp(1.0, 0.1, ease(u)) }); krishnaFwd(t, { smile: 0.4 }); showReins(); arjunaStand(t, P.holdBow, { smile: 0.15 }); bowInHand(ARJ); KRS.root.updateMatrixWorld(true);
        const hp = KRS.hands.R.wr.getWorldPosition(V3(0, 0, 0)); const k = ease(u); C.cam(hp.clone().add(V3(lerp(1.4, 1.0, k), lerp(0.3, 0.15, k), lerp(-1.2, -0.8, k))), hp.clone().add(V3(0, 0.05, -0.6 * k)), { fov: 34, aper: 0.01 }); C.grade({ bloom: 0.35, bloomT: 1.5 }); },
      takeaway(t, u) { morning(); phoneAt('shelf', t); const k = ease(u); C.cam(rp(lerp(0.6, 0.3, k), lerp(1.3, 1.5, k), lerp(1.2, 2.2, k)), rp(0.05, lerp(1.1, 1.35, k), -1.1), { fov: 50, aper: 0.002 }); },   // window sun + desk with book, plant, timer
      cta(t, u) { field({ gold: 1, wind: 0.1 }); krishnaFwd(t, { smile: 0.4 }); showReins(); arjunaStand(t, P.holdBow, { smile: 0.2 }); bowInHand(ARJ); const k = ease(u);
        C.cam(V3(lerp(-6, -9, k), lerp(2.2, 4, k), lerp(-6, -10, k)), V3(0, 2.2, 0), { fov: 40 }); const a = eo(clamp(u * 2.5));
        C.HUD = x => { let g = x.createLinearGradient(0, 0, 0, 820); g.addColorStop(0, `rgba(6,24,30,${0.9 * a})`); g.addColorStop(1, 'rgba(6,24,30,0)'); x.fillStyle = g; x.fillRect(0, 0, 1080, 820);
          label(x, 'BHAGAVAD GITA · 6.35', 540, 280, 30, '#f2d79a', a, 'EB Garamond', '500', 5); label(x, 'Abhyasena, vairagyena', 540, 372, 66, '#ffffff', a, 'EB Garamond', '500', 0, true); label(x, 'అభ్యాసేన తు కౌంతేయ', 540, 462, 48, '#f2d79a', a, 'Noto Sans Telugu', '600');
          label(x, 'FOLLOW FOR MORE', 540, 1620, 32, '#ffffff', eo(clamp((u - 0.3) * 3)), 'EB Garamond', '600', 5); }; },
    };
    const SRC = {}; for (const l of window.STB_LINES) SRC[l.id] = ['hook', 'today', 'practice', 'detach', 'takeaway'].includes(l.id) ? 'LIFE LESSON' : l.id === 'arjuna' ? 'ARJUNA · GITA 6.34' : ['shloka', 'meaning'].includes(l.id) ? 'KRISHNA · GITA 6.35' : 'BHAGAVAD GITA 6.35';
    const onFrame = t => { mist.upd(t); flagWave(t); };
    const SFX = [['heartbeat', 0.3, 0.35], ['wind', Bt('field'), 0.8], ['horse', F('field', 0.5), 0.5], ['wind', Bt('arjuna'), 0.6], ['wind', Bt('wind'), 0.9], ['horse', F('wind', 0.3), 0.6], ['chime', F('smile', 0.4), 0.5],
      ['gong', Bt('shloka') - 0.2, 0.6], ['swell', Bt('shloka'), 0.5], ['chime', F('two', 0.15), 0.4], ['chime', F('two', 0.58), 0.4], ['drop', F('detach', 0.05), 0.4], ['riser', Bt('twist') - 0.4, 0.5], ['swell', F('twist', 0.4), 0.5], ['chime', Bt('cta'), 0.5]];
    return C.finish({ SH, SRC, SFX, onFrame });
  },
};
