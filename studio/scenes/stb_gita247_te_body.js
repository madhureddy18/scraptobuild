// Bhagavad Gita 2.47 — "karmanye vadhikaraste" (first Gita reel). CINEMA_KIT real-human 3D look.
// NEW LOOK: violet-apricot DAWN Kurukshetra before the war (painted sky studio/paint/as_dawn.jpg, clean meadow — no arrows yet, mist), both armies
// waiting, one golden canopy chariot between them; and a NEW SET for the life lesson: a student's room at night (indigo walls, warm desk lamp,
// a phone glowing "RESULT… 2:47 AM", books, a notebook and pen, a laptop for the job line), which turns to morning at the end (lamp off, sunrise
// in the window, phone face down). Ending: Arjuna rises with the Gandiva in the gold sunrise; navy card with the verse.
window.SCENE = {
  assets: ['assets/myth/arjuna.glb', 'assets/myth/krishna.glb'], images: ['assets/paint/as_dawn.jpg', 'assets/paint/kv_gold.jpg'], setup: { bg: 0x000000, fog: null, fov: 35, bloom: null }, lines: window.STB_LINES,
  build(K, T) {
    const C = window.CINEMA(K, T);
    const { THREE, S, PI, TAU, clamp, lerp, ease, eo, ei, prog, rng, hash, V3, Bt, Et, F, D, mat, GOLD, GOLD2, RUBY, canvasTex, softTex, shadowAll, tube, lathe, gltfChar, life, POSE, place, headPos, pts, label } = C;
    const ov = (a, b) => Object.assign({}, a, b, { face: Object.assign({}, a.face || {}, b.face || {}) });

    // ================================================================ painted dawn world
    const imgTex = url => { const t = new THREE.Texture(window.IMAGES[url]); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.MirroredRepeatWrapping; t.repeat.set(2, 1); t.needsUpdate = true; t.anisotropy = 4; return t; };
    const PAINT = { dawn: imgTex('assets/paint/as_dawn.jpg'), gold: imgTex('assets/paint/kv_gold.jpg') };
    const RB = 170, HB = RB * PI * 1536 / 4096, HOR = 0.69;
    const backM = new THREE.MeshBasicMaterial({ map: PAINT.dawn, side: THREE.BackSide, fog: false, depthWrite: false });
    const back = new THREE.Mesh(new THREE.CylinderGeometry(RB, RB, HB, 128, 1, true), backM); back.position.y = 1.2 + (HOR - 0.5) * HB; back.renderOrder = -2; S.add(back);
    const domeM = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { top: { value: new THREE.Color(0x5a4a9a) }, hor: { value: new THREE.Color(0xf6c8a8) } },
      vertexShader: `varying vec3 vD; void main(){ vD=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `uniform vec3 top, hor; varying vec3 vD; void main(){ float h=clamp(vD.y,0.,1.); gl_FragColor=vec4(mix(hor,top,pow(h,0.45)),1.); }` });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(RB + 20, 48, 24), domeM); dome.renderOrder = -3; S.add(dome);
    const setPaint = k => { backM.map = PAINT[k]; backM.needsUpdate = true; if (k === 'gold') { domeM.uniforms.top.value.set(0x3a4fa8); domeM.uniforms.hor.value.set(0xffe3b4); } else { domeM.uniforms.top.value.set(0x5a4a9a); domeM.uniforms.hor.value.set(0xf6c8a8); } };
    S.fog = new THREE.Fog(0xe8c8c0, 25, 140);
    // dewy dawn meadow: green-gold grass, no battle litter yet (the war has not begun)
    const groundTex = canvasTex(1024, 1024, (x, w, h) => { x.fillStyle = '#9aa06a'; x.fillRect(0, 0, w, h); const r = rng(5);
      for (let i = 0; i < 160; i++) { const cx = r() * w, cy = r() * h, rr = 40 + r() * 140; const g = x.createRadialGradient(cx, cy, 0, cx, cy, rr); const c = r() < 0.5 ? '120,130,70' : '200,180,120'; g.addColorStop(0, `rgba(${c},0.35)`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.fillRect(0, 0, w, h); }
      for (let i = 0; i < 9000; i++) { const px = r() * w, py = r() * h; x.strokeStyle = `rgba(${90 + r() * 60},${110 + r() * 50},${50 + r() * 30},${0.25 + r() * 0.3})`; x.lineWidth = 1 + r() * 1.5; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (r() - 0.5) * 6, py - 6 - r() * 10); x.stroke(); } });
    groundTex.repeat.set(26, 26);
    const ground = new THREE.Mesh(new THREE.CircleGeometry(RB - 5, 96), new THREE.MeshStandardMaterial({ map: groundTex, roughness: 1 })); ground.rotation.x = -PI / 2; ground.receiveShadow = true; S.add(ground);
    { const n = 2600, bg = new THREE.ConeGeometry(0.035, 0.42, 4); bg.translate(0, 0.21, 0); const im = new THREE.InstancedMesh(bg, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 }), n); const r = rng(9), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
      for (let i = 0; i < n; i++) { const cx = (r() - 0.5) * 60, cz = (r() - 0.5) * 50; q.setFromEuler(new THREE.Euler((r() - 0.5) * 0.6, r() * TAU, (r() - 0.5) * 0.6)); const s = 0.6 + r() * 0.9; m4.compose(V3(cx, 0, cz), q, V3(s, s, s)); im.setMatrixAt(i, m4); im.setColorAt(i, c.setHSL(0.2 + r() * 0.06, 0.4, 0.38 + r() * 0.15)); }
      S.add(im); }
    // low dawn mist sprites drifting between the armies
    let mistOn = 0; const mist = pts(90, new THREE.Color(1.0, 0.92, 0.95), (i, t) => { if (!mistOn) return [0, -99, 0, 0, 0]; const ph = (t * 0.02 + hash(i)) % 1;
      return [(hash(i + 1) - 0.5) * 50 + ph * 6, 0.4 + hash(i + 2) * 1.2, (hash(i + 3) - 0.5) * 40, 2.5 + hash(i + 4) * 3, mistOn * 0.16 * Math.sin(ph * PI)]; }, false);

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
    const flagWave = t => { const p = ch.userData.flag.geometry.attributes.position; if (!ch.userData.fb) ch.userData.fb = p.array.slice(); const fb = ch.userData.fb; for (let k = 0; k < p.count; k++) p.setZ(k, Math.sin(fb[k * 3] * 6 - t * 4) * 0.07 * (fb[k * 3] + 0.5)); p.needsUpdate = true; ch.userData.horses.forEach((h, i) => h.idle(t + i)); };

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

    // ================================================================ the student's room (life-lesson set), built far from the battlefield
    const RX = 70, RZ = 0;   // room origin
    const room = new THREE.Group(); room.position.set(RX, 0, RZ); S.add(room); C.hideable(room);
    const wallM = mat(0x1c1a40, { roughness: 0.95 }), floorM = mat(0x2a1e18, { roughness: 0.9 });
    { const fl = new THREE.Mesh(new THREE.PlaneGeometry(5, 5), floorM); fl.rotation.x = -PI / 2; fl.position.y = 0.01; room.add(fl);
      const ce = new THREE.Mesh(new THREE.PlaneGeometry(5, 5), wallM); ce.rotation.x = PI / 2; ce.position.y = 2.8; room.add(ce);
      const bw = new THREE.Mesh(new THREE.PlaneGeometry(5, 2.8), wallM); bw.position.set(0, 1.4, -1.2); room.add(bw);
      for (const sx of [-1, 1]) { const sw = new THREE.Mesh(new THREE.PlaneGeometry(5, 2.8), wallM); sw.rotation.y = -sx * PI / 2; sw.position.set(sx * 2.5, 1.4, 1.3); room.add(sw); }
      const fw = new THREE.Mesh(new THREE.PlaneGeometry(5, 2.8), wallM); fw.rotation.y = PI; fw.position.set(0, 1.4, 3.8); room.add(fw); }
    // window: night city / sunrise
    const winNight = canvasTex(512, 384, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0c0e2e'); g.addColorStop(1, '#2a2a6a'); x.fillStyle = g; x.fillRect(0, 0, w, h); const r = rng(3);
      for (let i = 0; i < 70; i++) { x.fillStyle = `rgba(255,255,240,${0.3 + r() * 0.7})`; x.fillRect(r() * w, r() * h * 0.6, 2, 2); } x.fillStyle = '#f4ecd0'; x.beginPath(); x.arc(w * 0.75, h * 0.25, 26, 0, TAU); x.fill();
      x.fillStyle = '#10102a'; for (let i = 0; i < 12; i++) { const bx = i * 46 - 10, bh = 80 + r() * 150; x.fillRect(bx, h - bh, 40, bh); for (let k = 0; k < 10; k++) if (r() < 0.35) { x.fillStyle = '#ffd27a'; x.fillRect(bx + 6 + (k % 3) * 11, h - bh + 12 + Math.floor(k / 3) * 22, 6, 9); x.fillStyle = '#10102a'; } } });
    const winDawn = canvasTex(512, 384, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#8fb4e8'); g.addColorStop(0.55, '#ffd3a0'); g.addColorStop(1, '#ff9a6a'); x.fillStyle = g; x.fillRect(0, 0, w, h);
      const sg = x.createRadialGradient(w * 0.6, h * 0.7, 0, w * 0.6, h * 0.7, 120); sg.addColorStop(0, 'rgba(255,250,220,1)'); sg.addColorStop(1, 'rgba(255,220,160,0)'); x.fillStyle = sg; x.fillRect(0, 0, w, h);
      const r = rng(3); x.fillStyle = '#6a5a7a'; for (let i = 0; i < 12; i++) { const bx = i * 46 - 10, bh = 25 + r() * 55; x.fillRect(bx, h - bh, 40, bh); } });
    const winM = new THREE.MeshBasicMaterial({ map: winNight }); const win = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.2), winM); win.position.set(0.3, 1.75, -1.19); room.add(win);
    const frameM = mat(0xe8e0d0); for (const [w, h, px, py] of [[1.7, 0.06, 0.3, 2.38], [1.7, 0.06, 0.3, 1.12], [0.06, 1.3, -0.52, 1.75], [0.06, 1.3, 1.12, 1.75], [0.04, 1.2, 0.3, 1.75]]) { const f = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.05), frameM); f.position.set(px, py, -1.17); room.add(f); }
    // desk, chair, lamp, books, notebook + pen, phone, laptop
    const deskM = mat(0x8a5a36, { roughness: 0.6 });
    const desk = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.05, 0.75), deskM); desk.position.set(0, 0.76, -0.55); room.add(desk);
    for (const [lx, lz] of [[-0.75, -0.88], [0.75, -0.88], [-0.75, -0.22], [0.75, -0.22]]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.75, 0.05), deskM); l.position.set(lx, 0.375, lz); room.add(l); }
    { const seat = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.05, 0.45), mat(0x3a3a46)); seat.position.set(0.05, 0.48, 0.25); room.add(seat); const bk = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.55, 0.05), mat(0x3a3a46)); bk.position.set(0.05, 0.78, 0.47); room.add(bk); }
    const lampG = new THREE.Group(); lampG.position.set(-0.55, 0.785, -0.75); room.add(lampG);
    { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.03, 20), mat(0x22222a)); lampG.add(b); const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.5, 8), mat(0x22222a)); arm.position.set(0.06, 0.24, 0); arm.rotation.z = -0.25; lampG.add(arm);
      const shade = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.16, 20, 1, true), mat(0x2a5a4a, { side: THREE.DoubleSide })); shade.position.set(0.17, 0.48, 0.03); shade.rotation.z = -0.7; lampG.add(shade); }
    const bulb = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: new THREE.Color(3, 2.2, 1.2), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); bulb.position.set(-0.36, 1.2, -0.72); bulb.scale.set(0.35, 0.35, 1); room.add(bulb);
    const lampL = new THREE.PointLight(0xffc27a, 0, 4, 1.4); lampL.position.set(-0.36, 1.18, -0.68); room.add(lampL);
    const books = new THREE.Group(); room.add(books); { const r = rng(12); let y = 0.785; for (let i = 0; i < 6; i++) { const hgt = 0.035 + r() * 0.03; const b = new THREE.Mesh(new THREE.BoxGeometry(0.32 + r() * 0.06, hgt, 0.24), mat([0xc04a3a, 0x3a6ab0, 0xe8c060, 0x4a8a5a, 0x8a4ab0, 0xe0e0d8][i])); b.position.set(0.6, y + hgt / 2, -0.75); b.rotation.y = (r() - 0.5) * 0.3; books.add(b); y += hgt; } }
    const noteTex = canvasTex(512, 360, (x, w, h) => { x.fillStyle = '#fbf8ee'; x.fillRect(0, 0, w, h); x.strokeStyle = '#9ab8e0'; x.lineWidth = 2; for (let y = 40; y < h; y += 26) { x.beginPath(); x.moveTo(0, y); x.lineTo(w, y); x.stroke(); }
      x.strokeStyle = '#e07a7a'; x.beginPath(); x.moveTo(50, 0); x.lineTo(50, h); x.stroke(); x.strokeStyle = '#1a2a6a'; x.lineWidth = 3; const r = rng(4); for (let ln = 0; ln < 8; ln++) { x.beginPath(); let px = 60; const py = 34 + ln * 26; x.moveTo(px, py); while (px < 60 + 380 * (ln < 7 ? 1 : 0.5)) { px += 6 + r() * 6; x.lineTo(px, py - 4 - r() * 8); x.lineTo(px + 3, py); } x.stroke(); } x.fillStyle = '#1a2a6a'; x.font = 'bold 30px Poppins-SemiBold'; x.fillText('E = mc²   ∫ f(x) dx', 70, 20); });
    const note = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.3), new THREE.MeshStandardMaterial({ map: noteTex, roughness: 0.9 })); note.rotation.x = -PI / 2; note.position.set(-0.05, 0.79, -0.5); room.add(note);
    const pen = new THREE.Group(); { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.15, 8), mat(0x1a3aa0)); b.position.y = 0.075; pen.add(b); const tp = new THREE.Mesh(new THREE.ConeGeometry(0.006, 0.02, 8), mat(0xd0d0d0)); tp.rotation.x = PI; tp.position.y = -0.008; pen.add(tp); } room.add(pen);
    const phoneScreen = (time, mode) => canvasTex(360, 760, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#141a3a'); g.addColorStop(1, '#2a1a4a'); x.fillStyle = g; x.fillRect(0, 0, w, h);
      x.fillStyle = '#ffffff'; x.textAlign = 'center'; x.font = '600 64px Poppins-SemiBold'; x.fillText(time, w / 2, 150); x.font = '500 22px Poppins-SemiBold'; x.fillStyle = '#b8c0e8'; x.fillText('Wednesday', w / 2, 190);
      x.fillStyle = 'rgba(255,255,255,0.14)'; K.rrect(x, 26, 300, w - 52, 170, 26); x.fill(); x.fillStyle = '#ffd05a'; x.font = '700 30px Poppins-Bold'; x.fillText(mode === 'job' ? 'APPRAISAL 2026' : 'EXAM RESULTS', w / 2, 352);
      x.fillStyle = '#ffffff'; x.font = '500 24px Poppins-SemiBold'; x.fillText(mode === 'job' ? 'Hike: pending…' : 'Result: loading…', w / 2, 396); x.fillStyle = 'rgba(255,255,255,0.25)'; x.fillRect(60, 428, w - 120, 10); x.fillStyle = '#ffd05a'; x.fillRect(60, 428, (w - 120) * 0.62, 10); });
    const scrResult = phoneScreen('2:47', 'exam');
    const phone = new THREE.Group(); { const body = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.009, 0.165), mat(0x15151a, { roughness: 0.3 })); phone.add(body); const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.072, 0.152), new THREE.MeshBasicMaterial({ map: scrResult })); sc.rotation.x = -PI / 2; sc.position.y = 0.0051; phone.add(sc); phone.userData.sc = sc; }
    phone.position.set(0.28, 0.79, -0.42); phone.rotation.y = -0.35; room.add(phone);
    const phGlow = new THREE.PointLight(0x9ab0ff, 0, 1.2, 1.5); phGlow.position.set(0.28, 0.9, -0.42); room.add(phGlow);
    const lapTex = canvasTex(512, 320, (x, w, h) => { x.fillStyle = '#f4f6fa'; x.fillRect(0, 0, w, h); x.fillStyle = '#2a3a8a'; x.fillRect(0, 0, w, 44); x.fillStyle = '#fff'; x.font = '700 24px Poppins-Bold'; x.fillText('Performance Review 2026', 18, 30);
      const r = rng(7); for (let i = 0; i < 7; i++) { const bh = 40 + r() * 170; x.fillStyle = i === 6 ? '#ffb020' : '#4a7ad0'; x.fillRect(40 + i * 62, h - 30 - bh, 40, bh); } x.fillStyle = '#2a2a3a'; x.font = '600 22px Poppins-SemiBold'; x.fillText('Hike?   Promotion?', 250, 80); });
    const laptop = new THREE.Group(); { const base = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.018, 0.32), mat(0xb8bcc4, { metalness: 0.4, roughness: 0.4 })); laptop.add(base);
      const lid = new THREE.Group(); lid.position.set(0, 0.009, -0.16); lid.rotation.x = -0.25; laptop.add(lid); const lb = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.3, 0.012), mat(0xb8bcc4, { metalness: 0.4, roughness: 0.4 })); lb.position.y = 0.15; lid.add(lb);
      const ls = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.26), new THREE.MeshBasicMaterial({ map: lapTex })); ls.position.set(0, 0.15, 0.007); lid.add(ls); }
    laptop.position.set(-0.05, 0.795, -0.6); room.add(laptop);
    shadowAll(room);
    const R0 = V3(RX, 0, RZ); const rp = (x, y, z) => R0.clone().add(V3(x, y, z));
    // room light states
    const sun = new THREE.DirectionalLight(0xffd8c0, 2.6); sun.position.set(-30, 22, -50); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 10, far: 120 }); sun.shadow.bias = -0.0005; S.add(sun);
    const hemi = new THREE.HemisphereLight(0xe8d8ff, 0x8a7a60, 1.0); S.add(hemi);
    C.setEnv(d => [0.55 + d.y * 0.2, 0.5 + d.y * 0.2, 0.6 + d.y * 0.35]);
    const field = (o = {}) => { const g = o.gold ? 1 : 0; setPaint(g ? 'gold' : 'dawn'); sun.color.set(g ? 0xffc080 : 0xffd8c0); sun.intensity = o.sun ?? 2.6; sun.position.set(g ? -10 : -30, g ? 14 : 22, g ? -60 : -50);
      hemi.color.set(g ? 0xd8b8e8 : 0xe8d8ff); hemi.groundColor.set(0x8a7a60); hemi.intensity = o.hemi ?? 1.0; S.fog.color.set(g ? 0xf0c8a0 : 0xe8c8c0); S.fog.near = 25; S.fog.far = 140; mistOn = g ? 0.4 : 1; lampL.intensity = 0; phGlow.intensity = 0; };
    const night = (o = {}) => { room.visible = true; wallM.color.set(0x1c1a40); S.fog.near = 200; S.fog.far = 400; mistOn = 0; sun.intensity = 0.25; sun.color.set(0x8a9aff); hemi.color.set(0x5a5aa8); hemi.groundColor.set(0x1a1424); hemi.intensity = 0.55;
      hemi.intensity = 0.3; lampL.intensity = o.lamp ?? 7; bulb.visible = (o.lamp ?? 7) > 0; winM.map = winNight; winM.needsUpdate = true; phGlow.intensity = o.phone ?? 1.2; books.visible = !o.job; laptop.visible = !!o.job; phone.userData.sc.visible = true; phone.rotation.set(0, -0.35, 0); pen.visible = false;
      C.grade({ exposure: 0.62, gain: [0.92, 0.95, 1.12], sat: 1.05, vig: 0.5 }); };
    const morning = () => { room.visible = true; wallM.color.set(0x6a5a8a); S.fog.near = 200; S.fog.far = 400; mistOn = 0; sun.intensity = 2.4; sun.color.set(0xffc890); sun.position.set(RX - 20, 18, RZ - 60); hemi.color.set(0xffe8d0); hemi.groundColor.set(0x6a5040); hemi.intensity = 1.1;
      lampL.intensity = 0; bulb.visible = false; winM.map = winDawn; winM.needsUpdate = true; phGlow.intensity = 0; books.visible = true; laptop.visible = false; phone.rotation.set(PI, -0.35, 0); phone.position.y = 0.79; pen.visible = false; C.grade({ gain: [1.06, 1.0, 0.96], bloom: 0.3, bloomT: 1.6 }); };

    // HUD helpers
    const titleHUD = (title, sub, a) => x => { label(x, title, 540, 300, 80, '#ffffff', a, 'EB Garamond', '600', 4); label(x, sub, 540, 374, 30, '#f2d79a', a, 'EB Garamond', '500', 5); x.save(); x.globalAlpha = a * 0.8; x.fillStyle = '#e8c46a'; x.fillRect(470, 334, 140, 2); x.restore(); };
    const chapter = (s1, s2, a) => x => { label(x, s1, 540, 236, 30, '#f2d79a', a, 'EB Garamond', '600', 6); label(x, s2, 540, 278, 26, '#ffffff', a * 0.85, 'EB Garamond', '400', 1, true); };
    const chips = (items, u, a = 1) => x => { items.forEach(([s, X, Y], i) => { const k = clamp((u - i * 0.12) * 5) * a; if (k <= 0) return; x.save(); x.globalAlpha = k; x.font = '700 40px Poppins-Bold'; const w = x.measureText(s).width + 50; x.fillStyle = 'rgba(20,16,40,0.72)'; K.rrect(x, X - w / 2, Y - 34 - (1 - k) * 20, w, 68, 34); x.fill(); x.fillStyle = '#ffd05a'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, X, Y - (1 - k) * 20); x.restore(); }); };
    const verseCard = a => x => { if (a <= 0) return; x.save(); x.globalAlpha = a * 0.6; const g = x.createLinearGradient(0, 380, 0, 900); g.addColorStop(0, 'rgba(10,8,30,0)'); g.addColorStop(0.25, 'rgba(10,8,30,0.85)'); g.addColorStop(0.75, 'rgba(10,8,30,0.85)'); g.addColorStop(1, 'rgba(10,8,30,0)'); x.fillStyle = g; x.fillRect(0, 380, 1080, 520); x.restore();
      label(x, 'కర్మణ్యేవాధికారస్తే', 540, 500, 62, '#ffe7a8', a, 'Noto Sans Telugu', '700'); label(x, 'మా ఫలేషు కదాచన', 540, 584, 62, '#ffe7a8', a, 'Noto Sans Telugu', '700');
      label(x, 'మా కర్మఫలహేతుర్భూః', 540, 690, 50, '#ffffff', a * 0.92, 'Noto Sans Telugu', '600'); label(x, 'మా తే సంగోఽస్త్వకర్మణి', 540, 760, 50, '#ffffff', a * 0.92, 'Noto Sans Telugu', '600');
      label(x, '— BHAGAVAD GITA 2.47 —', 540, 846, 28, '#f2d79a', a, 'EB Garamond', '600', 6); };
    let haloOn = 0; const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: new THREE.Color(2.4, 1.8, 0.9), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); S.add(halo); C.hideable(halo);
    const haloAt = (M, s, a) => { halo.visible = true; const h = headPos(M); const ry = M.root.rotation.y; halo.position.copy(h).add(V3(-Math.sin(ry) * 0.25, 0.05, -Math.cos(ry) * 0.25)); halo.scale.set(s, s, 1); halo.material.opacity = a; };

    // ================================================================ shots
    const SH = {
      hook(t, u) { night(); const k = ease(u); C.cam(rp(lerp(0.85, 0.42, k), lerp(1.25, 1.02, k), lerp(0.55, -0.12, k)), rp(0.26, 0.8, -0.44), { fov: 34, aper: 0.01 });
        C.HUD = titleHUD('BHAGAVAD GITA', '2.47  ·  THE RESULT', clamp(prog(t, 0.4, 1.0)) * (1 - prog(t, 2.8, 3.4))); },
      field(t, u) { field(); krishnaFwd(t); onDeck(ARJ, -0.45, 0, FWD); L1(ARJ, t, ov(P.holdBow, { face: { brow: 0.3 } })); bowInHand(ARJ); const k = ease(u);
        C.cam(V3(lerp(9, 6.5, k), lerp(6.5, 3.4, k), lerp(14, 8.5, k)), V3(0, lerp(1.6, 2.0, k), lerp(-4, -1, k)), { fov: 40 }); C.HUD = chapter('KURUKSHETRA', 'the first morning', clamp(prog(u, 0.1, 0.25)) * (1 - prog(u, 0.85, 1))); },
      sit(t, u) { field({ sun: 2.4 }); krishnaFwd(t); const k = ease(u); const sitK = ease(prog(u, 0.25, 0.6));
        if (sitK < 0.5) { onDeck(ARJ, -0.45, 0.05, FWD - 0.15); L1(ARJ, t, ov(P.holdBow, { neck: [0.2 * sitK, 0, 0], face: { sad: 0.6, brow: 0.4 } })); bowInHand(ARJ); } else { arjunaSit(t); bowOnDeck(); }
        const h = headPos(ARJ); C.cam(h.clone().add(V3(lerp(2.4, 1.7, k), lerp(1.3, 1.0, k), lerp(2.8, 2.0, k))), h.clone().add(V3(0, lerp(-0.2, -0.45, sitK), 0)), { fov: 36, aper: 0.006 }); },   // rear-left, above the panels
      fear(t, u) { field({ sun: 2.2, hemi: 0.9 }); krishnaFwd(t); arjunaSit(t, P.headHand, { sad: 1, close: 0.3, brow: 0.5 }); bowOnDeck(); const k = ease(u);
        { const h = headPos(ARJ); C.cam(h.clone().add(V3(lerp(1.3, 0.95, k), lerp(0.55, 0.35, k), lerp(1.2, 0.85, k))), h.clone().add(V3(0, -0.12, 0)), { fov: 30, aper: 0.014 }); } C.grade({ sat: 0.88, gain: [0.98, 0.98, 1.05] }); },
      krishna(t, u) { field({ sun: 2.8 }); krishnaBack(t, POSE.stand, { smile: 0.55 + 0.1 * ease(u) }); arjunaSit(t); bowOnDeck(); const k = ease(u);
        camOn(KRS, lerp(1.7, 1.2, k), -0.5, 0.0, 30, 0.012); C.HUD = chapter('CHAPTER 2', 'Verse 47', clamp(prog(u, 0.45, 0.6)) * (1 - prog(u, 0.92, 1))); },
      shloka(t, u) { field({ sun: 2.8 }); krishnaBack(t, P.teach); arjunaSit(t, P.lookUp, { sad: 0.4, wide: 0.2 }); bowOnDeck(); haloAt(KRS, lerp(2.2, 3.2, ease(u)), 0.75);
        const a = headPos(ARJ), kh = headPos(KRS); const dir = kh.clone().sub(a).setY(0).normalize(), side = V3(dir.z, 0, -dir.x); const k = ease(u);
        C.cam(a.clone().addScaledVector(dir, -lerp(1.3, 1.0, k)).addScaledVector(side, 0.55).add(V3(0, 0.25, 0)), kh.clone().add(V3(0, -0.15, 0)), { fov: 34, aper: 0.008 });
        C.grade({ bloom: 0.35, bloomT: 1.5 }); C.HUD = verseCard(clamp(prog(u, 0.03, 0.15)) * (1 - prog(u, 0.95, 1))); },
      meaning(t, u) { field({ sun: 2.8 }); krishnaBack(t, P.teach, { smile: 0.5 }); arjunaSit(t, P.lookUp, { sad: 0.3 }); bowOnDeck(); haloAt(KRS, 2.4, 0.4); const k = ease(u);
        camOn(KRS, lerp(2.3, 1.9, k), 0.7, -0.2, 34, 0.008, -0.3); },
      meaning2(t, u) { field({ sun: 2.8 }); krishnaBack(t, P.teach, { smile: 0.4 }); arjunaSit(t, P.lookUp, { sad: 0.1, brow: -0.1, wide: 0.3 }); bowOnDeck(); const k = ease(u);
        camOn(ARJ, lerp(1.3, 1.05, k), -0.4, 0.15, 30, 0.014, -0.05); },
      today(t, u) { night(); pen.visible = true; const k = ease(u); const wx = -0.2 + ((t * 0.35) % 1) * 0.26, wz = -0.56 + Math.floor((t * 0.35) % 3) * 0.04; pen.position.copy(rp(wx, 0.795 + Math.abs(Math.sin(t * 14)) * 0.004, wz)); pen.rotation.set(0.5, 0, -0.5);
        C.cam(rp(lerp(0.25, 0.12, k), lerp(1.3, 1.12, k), lerp(-0.05, -0.2, k)), rp(-0.05, 0.79, -0.52), { fov: 36, aper: 0.012 }); C.HUD = chips([['STUDY ✓', 300, 560], ['WRITE ✓', 780, 640]], prog(u, 0.45, 0.9)); },
      marks(t, u) { night({ phone: 1.6 }); const a = (1 - ease(u)) * 0.5 + 0.2; C.cam(rp(0.28 + Math.sin(a) * 0.38, lerp(1.08, 1.0, ease(u)), -0.42 + Math.cos(a) * 0.38), rp(0.28, 0.8, -0.42), { fov: 34, aper: 0.012 });
        C.HUD = chips([['MARKS?', 290, 470], ['RANK?', 780, 560], ['CUT-OFF?', 330, 690], ['COMPETITION?', 740, 800]], prog(u, 0.05, 0.65), 1 - prog(u, 0.85, 1)); },
      job(t, u) { night({ job: true, lamp: 6 }); const k = ease(u); C.cam(rp(lerp(0.75, 0.45, k), lerp(1.25, 1.1, k), lerp(0.45, 0.1, k)), rp(-0.05, 0.95, -0.7), { fov: 34, aper: 0.008 });
        C.HUD = x => { chips([['HIKE?', 300, 480], ['PROMOTION?', 760, 560]], prog(u, 0.05, 0.4), 1 - prog(u, 0.55, 0.65))(x); chips([['YOUR WORK ✓', 540, 620]], prog(u, 0.62, 0.8))(x); }; },
      twist(t, u) { field({ gold: 1, sun: 3.0 }); krishnaBack(t, POSE.stand, { smile: 0.6 }); const up = ease(prog(u, 0.05, 0.5));
        if (up < 0.5) { arjunaSit(t, P.lookUp, { sad: 0, smile: 0.2 }); bowOnDeck(); } else { onDeck(ARJ, -0.45, 0.05, FWD - 0.15); L1(ARJ, t, ov(P.holdBow, { face: { smile: 0.15, brow: -0.2 } })); bowInHand(ARJ); }
        const h = headPos(ARJ); const k = ease(u); C.cam(h.clone().add(V3(lerp(2.6, 2.1, k), lerp(-1.2, -0.7, k), lerp(-2.2, -1.6, k))), h.clone().add(V3(0, -0.2, 0)), { fov: 36, aper: 0.006 }); C.grade({ bloom: 0.4, bloomT: 1.4 }); },
      takeaway(t, u) { morning(); const k = ease(u); C.cam(rp(lerp(0.55, 0.95, k), lerp(1.25, 1.45, k), lerp(0.55, 1.6, k)), rp(0.25, lerp(1.25, 1.55, k), -1.1), { fov: 40, aper: 0.003 }); },   // desk + the sunrise window
      cta(t, u) { field({ gold: 1, sun: 3.0 }); krishnaFwd(t, { smile: 0.4 }); onDeck(ARJ, -0.45, 0.05, FWD - 0.15); L1(ARJ, t, ov(P.holdBow, { face: { smile: 0.2 } })); bowInHand(ARJ); const k = ease(u);
        C.cam(V3(lerp(6, 9, k), lerp(2.2, 4, k), lerp(-6, -10, k)), V3(0, 2.2, 0), { fov: 40 }); const a = eo(clamp(u * 2.5));
        C.HUD = x => { let g = x.createLinearGradient(0, 0, 0, 820); g.addColorStop(0, `rgba(10,8,30,${0.9 * a})`); g.addColorStop(1, 'rgba(10,8,30,0)'); x.fillStyle = g; x.fillRect(0, 0, 1080, 820);
          label(x, 'BHAGAVAD GITA · 2.47', 540, 280, 30, '#f2d79a', a, 'EB Garamond', '500', 5); label(x, 'Karmanye vadhikaraste', 540, 372, 72, '#ffffff', a, 'EB Garamond', '500', 0, true); label(x, 'కర్మణ్యేవాధికారస్తే', 540, 462, 50, '#f2d79a', a, 'Noto Sans Telugu', '600');
          label(x, 'FOLLOW FOR MORE', 540, 1620, 32, '#ffffff', eo(clamp((u - 0.3) * 3)), 'EB Garamond', '600', 5); }; },
    };
    const SRC = {}; for (const l of window.STB_LINES) SRC[l.id] = ['hook', 'today', 'marks', 'job', 'takeaway'].includes(l.id) ? 'LIFE LESSON' : 'BHAGAVAD GITA 2.47';
    const onFrame = t => { mist.upd(t); flagWave(t); };
    const SFX = [['heartbeat', 0.3, 0.5], ['wind', Bt('field'), 0.5], ['horse', F('field', 0.4), 0.35], ['thud', F('sit', 0.45), 0.6], ['chime', F('krishna', 0.4), 0.5],
      ['gong', Bt('shloka') - 0.2, 0.6], ['swell', Bt('shloka'), 0.5], ['rustle', Bt('today'), 0.3], ['heartbeat', Bt('marks'), 0.45], ['riser', Bt('twist') - 0.4, 0.5], ['swell', F('twist', 0.4), 0.5], ['chime', Bt('cta'), 0.5]];
    return C.finish({ SH, SRC, SFX, onFrame });
  },
};
