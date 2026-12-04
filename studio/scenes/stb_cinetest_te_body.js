// CINEMATIC LOOK TEST (4 Dec 2026) — Maddy's reference: big-studio Indian epic animation look, made in OUR designs with code. CINEMA_KIT + MOCAP.
// What we take from the reference (not its designs): golden-hour backlight + rim light, heavy haze in layers, silhouettes on a giant sun,
// extreme close-ups with shallow focus, foreground framing, slow-motion flags, teal-orange film grade, smooth recorded (mocap) motion.
window.SCENE = {
  assets: ['assets/myth/arjuna.glb', 'assets/myth/krishna.glb', 'assets/myth/yudhishthira.glb', 'assets/myth/karna.glb'], images: ['assets/paint/kv_day.jpg', 'assets/paint/kv_gold.jpg'], setup: { bg: 0x000000, fog: null, fov: 35, bloom: null }, lines: window.STB_LINES,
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


    // ================================================================ CINEMATIC KIT for this test
    S.fog = new THREE.Fog(0xd9944f, 10, 95);
    const sun = new THREE.DirectionalLight(0xffb060, 4.2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 5, far: 160 }); sun.shadow.bias = -0.0004; S.add(sun);
    const rim = new THREE.DirectionalLight(0xffd8a0, 0); S.add(rim);
    const hemi = new THREE.HemisphereLight(0x3a5a88, 0x2a1408, 0.22); S.add(hemi);   // weak cool fill vs warm bounce = teal/orange, faces mostly in shadow
    C.setEnv(d => [0.12 + d.y * 0.06, 0.12 + d.y * 0.08, 0.16 + d.y * 0.14]);
    // giant setting sun: disc + glow, always placed on the line from camera through a chosen horizon point
    const discTex = canvasTex(512, 512, (x, w, h) => { const g = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); g.addColorStop(0, 'rgba(255,236,170,1)'); g.addColorStop(0.62, 'rgba(255,178,70,1)'); g.addColorStop(0.7, 'rgba(255,150,50,0.9)'); g.addColorStop(1, 'rgba(255,120,30,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
    const disc = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex, fog: false, depthWrite: false, transparent: true, color: new THREE.Color(1.6, 1.3, 1.0) })); disc.renderOrder = -1; S.add(disc); C.hideable(disc);
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, fog: false, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending, color: new THREE.Color(1.4, 0.7, 0.25) })); S.add(glow); C.hideable(glow);
    const sunAt = (camPos, dirXZ, size, elev = 0.02) => { const d = V3(dirXZ.x, 0, dirXZ.z).normalize(); const p = camPos.clone().add(d.multiplyScalar(150)); p.y = camPos.y + 150 * elev; disc.position.copy(p); disc.scale.set(size, size, 1); disc.visible = true; glow.position.copy(p); glow.scale.set(size * 3, size * 3, 1); glow.visible = true; glow.material.opacity = 0.8;
      sun.position.copy(p.clone().sub(camPos).normalize().multiplyScalar(60).add(V3(0, 8, 0))); sun.target.position.set(0, 1, 0); sun.target.updateMatrixWorld(); };
    // haze: big soft layers between the camera and the far plane (additive, warm)
    const hazeTex = canvasTex(256, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,190,110,0)'); g.addColorStop(0.55, 'rgba(255,170,90,0.55)'); g.addColorStop(1, 'rgba(255,160,80,0.0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
    const hazes = [0, 1, 2, 3].map(i => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: hazeTex, depthWrite: false, transparent: true, opacity: 0.35, color: new THREE.Color(1.0, 0.6, 0.3) })); S.add(m); C.hideable(m); return m; });
    const hazeOn = (camPos, look, a = 1) => { const f = look.clone().sub(camPos).normalize(); hazes.forEach((m, i) => { const d = [9, 18, 32, 55][i]; m.position.copy(camPos).addScaledVector(f, d); m.position.y = camPos.y - 0.5 + i * 0.6; m.scale.set(d * 2.2, d * 0.9, 1); m.material.opacity = a * [0.0, 0.06, 0.12, 0.2][i]; m.visible = true; }); };
    // dust drifting in the light
    let motesOn = 0, motesC = V3(0, 1.5, 0); const motes = pts(220, new THREE.Color(2.2, 1.5, 0.7), (i, t) => { if (!motesOn) return [0, -99, 0, 0, 0]; const ph = (t * 0.05 + hash(i)) % 1;
      return [motesC.x + (hash(i + 1) - 0.5) * 6 + Math.sin(t * 0.3 + i) * 0.3, motesC.y + (hash(i + 2) - 0.5) * 3 + ph * 0.8, motesC.z + (hash(i + 3) - 0.5) * 6, 0.012 + hash(i + 4) * 0.02, motesOn * 0.8 * Math.sin(ph * PI)]; });
    // the ridge for the silhouette shot
    const ridge = new THREE.Mesh(new THREE.SphereGeometry(30, 48, 16, 0, TAU, 0, PI * 0.12), mat(0x1a0d06, { roughness: 1 })); ridge.position.set(84, -26.4, 0); S.add(ridge); C.hideable(ridge);
    // Pandava silhouettes (five brothers + Krishna): clones of our rigs, varied height, with weapons
    const LINE = [['assets/myth/yudhishthira.glb', 1.0, 'spear'], ['assets/myth/karna.glb', 1.08, 'mace'], ['assets/myth/arjuna.glb', 1.0, 'bow'], ['assets/myth/krishna.glb', 0.98, ''], ['assets/myth/arjuna.glb', 0.95, 'sword'], ['assets/myth/yudhishthira.glb', 0.94, 'spear']]
      .map(([u, s, w], i) => { const M = gltfChar(u, { seed: 2 + i * 1.3, scale: s }); const wp = new THREE.Group();
        if (w === 'spear') { const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 2.4, 6), mat(0x2a1a10)); wp.add(sh); const tp = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.22, 6), mat(0x2a1a10)); tp.position.y = 1.3; wp.add(tp); }
        if (w === 'mace') { const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.1, 6), mat(0x2a1a10)); wp.add(sh); const hd = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), mat(0x2a1a10)); hd.position.y = 0.6; wp.add(hd); }
        if (w === 'sword') { const bl = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.9, 0.01), mat(0x2a1a10)); wp.add(bl); }
        if (w === 'bow') { const b2 = bow.clone(); b2.scale.setScalar(0.9); wp.add(b2); }
        S.add(wp); C.hideable(wp); return { M, wp, w }; });
    // drawable bow string for the bow shot
    const strM = new THREE.MeshBasicMaterial({ color: 0xf8f0d8 }); const strs = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 1, 4), strM); S.add(m); C.hideable(m); return m; });
    const P2 = { aim: { shL: [-1.5, 0.15, 0.1], elL: [0, 0, 0], curlL: 1.2, shR: [-1.45, -0.35, -0.2], elR: [-2.1, 0, 0], curlR: 0.9, chest: [0, 0.25, 0], neck: [0, -0.25, 0] },
      bless: { shR: [-2.4, 0.0, -0.3], elR: [-0.5, 0, 0], wrR: [-0.6, 0, 0], curlR: 0.05, shL: [0.05, 0, 0.12], elL: [-0.3, 0, 0] } };
    const grade = (o = {}) => C.grade(Object.assign({ exposure: 0.92, lift: [0.0, 0.012, 0.035], gain: [1.14, 0.97, 0.8], sat: 1.18, vig: 0.7, bloom: 0.55, bloomT: 1.05, bloomR: 0.65, grain: 0.035, ca: 0.0018 }, o));
    const golden = (o = {}) => { setPaint('gold'); domeM.uniforms.top.value.set(0x141432); domeM.uniforms.hor.value.set(0xe8702a); S.fog.color.set(0xb8642a); S.fog.near = o.fogNear ?? 14; S.fog.far = o.fogFar ?? 110; ch.visible = true;
      sun.intensity = (o.sun ?? 4.2) * 1.5; rim.intensity = 0; hemi.intensity = o.hemi ?? 0.22; mistOn = o.dust ?? 0.5; windK = o.wind ?? 0.6; motesOn = o.motes ?? 1; grade(o.grade); };
    const silh = (o = {}) => { setPaint('gold'); ch.visible = false; domeM.uniforms.top.value.set(0x4a1a10); domeM.uniforms.hor.value.set(0xffa040); S.fog.color.set(0xff8a30); S.fog.near = 400; S.fog.far = 900; sun.intensity = 0.15; hemi.intensity = 0.05; mistOn = 0; motesOn = 0;
      grade({ exposure: 1.05, lift: [0.0, 0.0, 0.0], gain: [1.15, 0.95, 0.75], sat: 1.25, vig: 0.6, bloom: 0.55, bloomT: 1.1 }); };
    const camAt = (pos, look, o = {}) => { C.cam(pos, look, Object.assign({ fov: 32, aper: 0.0 }, o)); return [pos, look]; };

    // ================================================================ shots
    const SH = {
      sun(t, u, s) { silh(); const lt = t - s.t0; const k = ease(u);
        const pos = V3(lerp(50.5, 51.8, k), lerp(1.0, 1.2, k), 0), look = V3(84, 2.1, 0); camAt(pos, look, { fov: 30 }); sunAt(pos, V3(1, 0, 0), 70, 0.07); disc.material.fog = false; disc.scale.set(78, 78, 1); glow.scale.set(160, 160, 1);
        LINE.forEach(({ M, wp, w }, i) => { const z = (i - 2.5) * 1.05 + Math.sin(i * 7) * 0.12; place(M, 81.4 + Math.abs(i - 2.5) * 0.15, z, -PI / 2 + (i - 2.5) * 0.12, 3.6 - Math.abs(z) * 0.012); M.apply(life(M, t, POSE.stand, { energy: 0.6 }), t); C.mocap(M, i % 2 ? 'listen' : 'explain', lt, { at: 2 + i * 1.7, w: 0.55, armsDown: 0.5 });
          if (w) { M.root.updateMatrixWorld(true); const hp = M.hands.R.wr.getWorldPosition(V3(0, 0, 0)); wp.position.copy(hp).add(V3(0, w === 'mace' ? 0.35 : 0.5, 0)); wp.rotation.set(0, 0, w === 'mace' ? 0.5 : 0.08); wp.visible = true; } });
        C.HUD = x => { label(x, 'MAHABHARATAM', 540, 1540, 58, '#ffe0b0', clamp(prog(u, 0.25, 0.5)) * (1 - prog(u, 0.9, 1)), 'EB Garamond', '600', 14); }; },
      profile(t, u, s) { golden({ sun: 4.6 }); const lt = t - s.t0; krishnaFwd(t); arjunaStand(t, POSE.stand, { brow: 0.35, squint: 0.3 }); C.mocap(ARJ, 'listen', lt, { at: 4, w: 0.5, upper: true }); bowInHand(ARJ);
        const h = headPos(ARJ); const ry = ARJ.root.rotation.y, f = V3(Math.sin(ry), 0, Math.cos(ry)), sd = V3(Math.cos(ry), 0, -Math.sin(ry)); const k = ease(u);
        const pos = h.clone().addScaledVector(sd, lerp(0.62, 0.5, k)).addScaledVector(f, 0.08).add(V3(0, -0.02, 0)); const look = h.clone().addScaledVector(f, 0.1).add(V3(0, -0.04, 0));
        camAt(pos, look, { fov: 30, aper: 0.03 }); sunAt(pos, f.clone().negate().add(sd.clone().multiplyScalar(-0.6)), 22, 0.05); hazeOn(pos, look, 0.7); motesC = h.clone(); grade({ bloom: 0.6 }); },
      flag(t, u, s) { golden({ wind: 2.2, dust: 1 }); krishnaFwd(t); arjunaStand(t, P.holdBow, {}); ch.updateMatrixWorld(true); const fl = ch.userData.flag.getWorldPosition(V3(0, 0, 0)); const k = ease(u);
        const pos = fl.clone().add(V3(lerp(2.4, 2.0, k), lerp(-1.2, -1.0, k), lerp(1.6, 1.3, k))); camAt(pos, fl.clone().add(V3(0, 0.1, 0)), { fov: 34, aper: 0.006 }); sunAt(pos, V3(-1, 0, -0.4), 16, 0.03); hazeOn(pos, fl, 0.8); motesC = fl.clone().add(V3(0, -1, 0)); },
      krishna(t, u, s) { golden({ sun: 4.4 }); const lt = t - s.t0; krishnaTalk(t, POSE.stand, { smile: 0.08, angry: 0.25, brow: -0.1 }); C.mocap(KRS, 'listen', lt, { at: 7, w: 0.35, upper: true }); arjunaStand(t, P.holdBow, {});
        const h = headPos(KRS); const ry = KRS.root.rotation.y, f = V3(Math.sin(ry), 0, Math.cos(ry)); const k = ease(u);
        const pos = h.clone().addScaledVector(f, lerp(0.95, 0.62, k)).add(V3(0, 0.0, 0)); camAt(pos, h.clone().add(V3(0, 0.0, 0)), { fov: 28, aper: 0.03 }); sunAt(pos, f.clone().negate(), 26, 0.05); hazeOn(pos, h, 0.5); motesC = h.clone(); grade({ bloom: 0.7, bloomT: 1.1 }); },
      bow(t, u, s) { golden({ sun: 4.8, wind: 1 }); krishnaFwd(t); onDeck(ARJ, -0.5, 0.05, FWD - 0.9); const pull = ease(prog(u, 0.05, 0.6)); L1(ARJ, t, ov(C.mixP(P.holdBow, P2.aim, pull), { face: { angry: 0.5 * pull, squint: 0.4 } }));
        bowInHand(ARJ); bow.rotation.y += -0.9; bow.updateMatrixWorld(true); const tp = bow.localToWorld(V3(0, 0.93, -0.5)), bt = bow.localToWorld(V3(0, -0.93, -0.5)), hand = ARJ.hands.R.wr.getWorldPosition(V3(0, 0, 0));
        const mid = tp.clone().lerp(bt, 0.5).lerp(hand, pull); const seg2 = (m, a, b) => { const d = b.clone().sub(a); m.position.copy(a).addScaledVector(d, 0.5); m.scale.set(1, d.length(), 1); m.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); m.visible = true; }; seg2(strs[0], tp, mid); seg2(strs[1], mid, bt);
        const h = headPos(ARJ); const k = ease(u); const pos = h.clone().add(V3(lerp(1.6, 1.3, k), lerp(-1.25, -1.1, k), lerp(1.4, 1.1, k))); const look = h.clone().add(V3(0, -0.25, 0)); camAt(pos, look, { fov: 36, aper: 0.012 });
        sunAt(pos, look.clone().sub(pos).setY(0).add(V3(-0.5, 0, 0)), 20, 0.12); hazeOn(pos, look, 0.6); motesC = h.clone(); grade({ bloom: 0.65 }); },
      hand(t, u, s) { golden({ sun: 4.2, dust: 1 }); const lt = t - s.t0; onDeck(KRS, 0.55, 0.05, FWD); L1(KRS, t, ov(P2.bless, { face: { smile: 0.2 } })); arjunaStand(t, P.holdBow, {}); bowInHand(ARJ);
        const h = headPos(KRS); const ry = KRS.root.rotation.y, f = V3(Math.sin(ry), 0, Math.cos(ry)), sd = V3(Math.cos(ry), 0, -Math.sin(ry)); const k = ease(u);
        const pos = h.clone().addScaledVector(f, -lerp(0.75, 0.6, k)).addScaledVector(sd, -0.35).add(V3(0, 0.12, 0)); const look = h.clone().addScaledVector(f, 6).add(V3(0.6, -0.4, 0)); camAt(pos, look, { fov: 40, aper: 0.004 });
        sunAt(pos, f.clone().add(V3(0.3, 0, 0)), 18, 0.04); hazeOn(pos, look, 0.9); motesC = h.clone().addScaledVector(f, 2); },
      wide(t, u, s) { golden({ sun: 4.0, dust: 1.2, fogNear: 6, fogFar: 80 }); krishnaFwd(t); arjunaStand(t, P.holdBow, {}); bowInHand(ARJ); const k = ease(u);
        const pos = V3(lerp(9, 11, k), lerp(1.4, 4.5, k), lerp(9, 12, k)), look = V3(0, lerp(1.8, 1.4, k), -4); camAt(pos, look, { fov: 38 }); sunAt(pos, V3(-0.55, 0, -1), 30, 0.03); hazeOn(pos, look, 1); motesC = V3(0, 1.5, 2);
        const a = eo(clamp(prog(u, 0.35, 0.65))); C.HUD = x => { let g = x.createLinearGradient(0, 0, 0, 760); g.addColorStop(0, `rgba(10,6,4,${0.75 * a})`); g.addColorStop(1, 'rgba(10,6,4,0)'); x.fillStyle = g; x.fillRect(0, 0, 1080, 760);
          label(x, 'THE GREAT WAR', 540, 300, 30, '#f2d79a', a, 'EB Garamond', '600', 10); label(x, 'Kurukshetra', 540, 392, 96, '#ffffff', a, 'EB Garamond', '500', 0, true); label(x, 'కురుక్షేత్రం', 540, 486, 48, '#f2d79a', a, 'Noto Sans Telugu', '600'); }; },
    };
    const SRC = {};
    const onFrame = t => { mist.upd(t); motes.upd(t); flagWave(t); };
    const SFX = [['wind', 0.2, 0.6], ['swell', 2.4, 0.5], ['wind', 7.6, 0.8], ['chime', 10.2, 0.4], ['bowshot', 15.3, 0.6], ['gong', 15.8, 0.6], ['riser', 17.6, 0.5]];
    return C.finish({ SH, SRC, SFX, onFrame });
  },
};
