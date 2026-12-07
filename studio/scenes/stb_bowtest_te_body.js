// BOW-FIGHT TEST (7 Dec 2026, Maddy: "instead of sword fights lets plan bow fights with arrows and chariot, if no chariot on land").
// CINEMA_KIT real-human 3D, Karna Vadha set (painted skies, two armies, golden canopy chariots + white horses). No mocap combat clips:
// a hand-built ARCHERY CYCLE (reach to the quiver → nock → slow draw to the cheek → hold → release snap → follow-through) on moving chariots
// that circle each other; every arrow is a real projectile (arc, spin-free flight, sticks where it lands, dust/sparks); arrows meet mid-air;
// last shot on foot (Karna beside his stuck chariot). FILM: Arjuna and Karna circle and shoot; their arrows meet in the air; Karna's wheel sinks, he fights on foot.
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

    const ARJ = gltfChar('assets/myth/arjuna.glb', { seed: 3.3 }), KAR = gltfChar('assets/myth/karna.glb', { seed: 1.7 }), KRS = gltfChar('assets/myth/krishna.glb', { seed: 5.1 }), SHL = gltfChar('assets/myth/shalya.glb', { seed: 7.7 });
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
    // ================================================================ lights
    const sun = new THREE.DirectionalLight(0xfff0d8, 3.2); sun.position.set(40, 34, 30); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 10, far: 120 }); sun.shadow.bias = -0.0005; S.add(sun);
    const hemi = new THREE.HemisphereLight(0xdfeaff, 0xb08a50, 1.0); S.add(hemi);
    C.setEnv(d => [0.5 + d.y * 0.2, 0.5 + d.y * 0.25, 0.55 + d.y * 0.4]);
    // ornaments (Kurukshetra war: Karna has already given his kundalas + kavacha to Indra)
    C.adorn(ARJ, C.ADORN.warrior); C.adorn(KAR, Object.assign({}, C.ADORN.warrior, { haar: 3, pendant: 'emerald' })); C.adorn(KRS, C.ADORN.krishna); C.adorn(SHL, { haar: 1, keyura: true, kankana: true });
    // quivers on the archers' backs (attached to the chest bone so they move with the body)
    const quiver = M => { const g = new THREE.Group(); const q = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.06, 0.62, 14, 1, true), mat(0x7a2a18, { side: THREE.DoubleSide, roughness: 0.7 })); g.add(q);
      for (const y of [-0.24, 0.24]) { const b = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.012, 6, 20), GOLD); b.rotation.x = PI / 2; b.position.y = y; g.add(b); }
      for (let k = 0; k < 7; k++) { const a = arrowGeo.clone(); const r = 0.04 * Math.sqrt(k / 7), th = k * 2.4; a.position.set(Math.cos(th) * r, 0.42, Math.sin(th) * r); a.scale.setScalar(0.8); g.add(a); }
      M.root.updateMatrixWorld(true); const c = M.B.spine_03.getWorldPosition(V3(0, 0, 0)); g.position.copy(c).add(V3(-0.1, 0.02, -0.17)); g.rotation.set(-0.25, 0, -0.35); M.B.spine_03.attach(g); shadowAll(g); return g; };
    quiver(ARJ); quiver(KAR);
    const VOLLEY_GEO = arrowGeo;

    // ================================================================ chariots circle each other (deterministic: everything is a function of t)
    const RC = 8.5, WV = 0.36;               // circle radius, angular speed (≈3 m/s)
    const dummy = new THREE.Object3D();
    const chState = (k, t) => { const th = WV * t + (k ? PI : 0); return { th, p: V3(RC * Math.cos(th), 0, RC * Math.sin(th)), ry: -th - PI / 2 }; };
    const chLocal = (k, t, lp) => { const s = chState(k, t); dummy.position.copy(s.p); dummy.rotation.set(0, s.ry, 0); dummy.updateMatrixWorld(true); return dummy.localToWorld(lp.clone()); };
    const faceCenter = th => Math.atan2(-Math.cos(th), -Math.sin(th)), faceFwd = th => -th;
    const setCh = (t, sinkK = 0) => { for (const [k, ch] of [[0, chA], [1, chK]]) { const s = chState(k, t); ch.position.copy(s.p); ch.rotation.set(0, s.ry, 0); ch.anim(t, 1.0); }
      chK.position.y = -0.38 * sinkK; chK.rotation.set(-0.12 * sinkK, chK.rotation.y, 0, 'YXZ'); };
    const standOn = (M, ch, x, z, ry) => { ch.updateMatrixWorld(true); const p = ch.localToWorld(V3(x, 1.08, z)); place(M, p.x, p.z, ry, p.y); };

    // ================================================================ the archery cycle (one shot every `per` seconds, release at 78%)
    const P = { hold: { shL: [-0.35, 0, 0.18], elL: [-0.9, 0, 0], curlL: 1.2, shR: [0.05, 0, -0.12], elR: [-0.3, 0, 0], curlR: 0.5 },
      reach: { shL: [-0.6, 0.1, 0.2], elL: [-0.6, 0, 0], curlL: 1.2, shR: [-2.75, 0.25, -0.25], elR: [-2.1, 0, 0], curlR: 0.9, chest: [0, 0.18, 0], neck: [0, 0.1, 0] },
      nock: { shL: [-1.45, 0.2, 0.1], elL: [-0.15, 0, 0], curlL: 1.2, shR: [-1.25, 0.05, -0.05], elR: [-1.5, 0, 0], curlR: 0.9, chest: [0, 0.12, 0], neck: [0, -0.1, 0] },
      draw: { shL: [-1.5, 0.15, 0.1], elL: [0, 0, 0], curlL: 1.2, shR: [-1.45, -0.35, -0.2], elR: [-2.1, 0, 0], curlR: 0.9, chest: [0, 0.25, 0], neck: [0, -0.25, 0] },
      loose: { shL: [-1.5, 0.12, 0.12], elL: [0, 0, 0], curlL: 1.2, shR: [-1.35, -0.75, -0.55], elR: [-1.25, 0, 0], curlR: 0.15, chest: [0, 0.3, 0], neck: [0, -0.25, 0] } };
    const KEYS = [[0, 'hold'], [0.12, 'reach'], [0.3, 'reach'], [0.44, 'nock'], [0.5, 'nock'], [0.72, 'draw'], [0.78, 'draw'], [0.8, 'loose'], [0.92, 'loose'], [1, 'hold']];
    const REL = 0.785;
    const archPose = ph => { ph = ((ph % 1) + 1) % 1; let i = 0; while (i + 1 < KEYS.length && KEYS[i + 1][0] <= ph) i++; const [a0, n0] = KEYS[i], [a1, n1] = KEYS[Math.min(i + 1, KEYS.length - 1)];
      const k = a1 > a0 ? (ph - a0) / (a1 - a0) : 0; const e = n1 === 'loose' ? 1 - Math.pow(1 - k, 4) : ease(k); return { pose: mixP(P[n0], P[n1], e), nocked: ph > 0.4 && ph < REL, pull: ph > 0.44 && ph < REL ? clamp((ph - 0.44) / 0.3) : 0, ph }; };
    // archer helper: pose + string + nocked arrow. o: { per, off (phase offset), aimDy (look up/down), face }
    const nockA = [0, 1].map(() => { const a = VOLLEY_GEO.clone(); a.scale.setScalar(0.9); S.add(a); C.hideable(a); return a; });
    const archer = (i, M, b, t, o = {}) => { const st = o.still ? { pose: P[o.still], nocked: o.still === 'draw', pull: o.still === 'draw' ? 1 : 0 } : archPose((t - (o.off || 0)) / (o.per || 2.4));
      const pose = ov(st.pose, { face: Object.assign({ angry: 0.35, squint: 0.3 * st.pull }, o.face || {}) }); if (o.aimDy) pose.chest = [(pose.chest || [0, 0, 0])[0] + o.aimDy, (pose.chest || [0, 0, 0])[1], 0];
      M.apply(life(M, t, pose, { energy: 0.5 }), t); const hand = drawString(i, M, b, st.pull > 0.02 || st.nocked);
      const na = nockA[i]; na.visible = st.nocked; if (st.nocked) { b.updateMatrixWorld(true); const grip = b.getWorldPosition(V3(0, 0, 0)); const d = grip.clone().sub(hand).normalize(); na.position.copy(hand).addScaledVector(d, 0.42); na.quaternion.setFromUnitVectors(V3(0, 1, 0), d); } };
    // crew: archers face the centre, drivers face forward with reins
    const reins = ov(POSE.stand, { shL: [-0.9, 0, 0.15], shR: [-0.9, 0, -0.15], elL: [-0.5, 0, 0], elR: [-0.5, 0, 0], curlL: 1.2, curlR: 1.2 });
    const crew = (t, oA = {}, oK = {}, footK = false) => { const sA = chState(0, t), sK = chState(1, t);
      standOn(ARJ, chA, -0.45, 0, faceCenter(sA.th)); standOn(KRS, chA, 0.7, 0, faceFwd(sA.th)); standOn(SHL, chK, 0.7, 0, faceFwd(sK.th));
      if (!footK) standOn(KAR, chK, -0.45, 0, faceCenter(sK.th));
      KRS.apply(life(KRS, t, ov(reins, { face: { smile: 0.2 } }), { energy: 0.6 }), t); SHL.apply(life(SHL, t, ov(reins, { face: { angry: 0.2 } }), { energy: 0.6 }), t);
      if (oA !== null) archer(0, ARJ, bowA, t, oA); if (oK !== null) archer(1, KAR, bowK, t, oK); };

    // ================================================================ projectiles: every arrow is {t0 release, dur, from(t0), to(t0+dur), h arc, end: 'stick'|'clash'|'ground'}
    const FLY = []; const flyM = []; for (let i = 0; i < 40; i++) { const a = VOLLEY_GEO.clone(); a.scale.setScalar(1.5); S.add(a); C.hideable(a); flyM.push(a); }
    const trailM = flyM.map(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.018, 1, 6, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff2d0, transparent: true, opacity: 0.45, depthWrite: false, blending: THREE.AdditiveBlending })); S.add(m); C.hideable(m); return m; });
    const shoot = (t0, dur, from, to, h = 0.8, end = 'stick') => { FLY.push({ t0, dur, from, to, h, end }); };
    const arrowAt = (f, t) => { const s = clamp((t - f.t0) / f.dur); const p = f.from.clone().lerp(f.to, s); p.y += f.h * 4 * s * (1 - s); return p; };
    const sparks = pts(160, new THREE.Color(4, 3, 1.4), (i, t) => { for (const f of FLY) if (f.end === 'clash' && t > f.t0 + f.dur && t < f.t0 + f.dur + 0.9) { const lt = t - f.t0 - f.dur, c = f.to;
        const d = V3(hash(i) - 0.5, hash(i + 7) - 0.3, hash(i + 13) - 0.5).normalize(), sp = 3 + hash(i + 3) * 6; return [c.x + d.x * sp * lt, c.y + d.y * sp * lt - 4.9 * lt * lt, c.z + d.z * sp * lt, 0.05 + hash(i + 5) * 0.05, Math.max(0, 1 - lt / 0.9)]; } return [0, -99, 0, 0, 0]; });
    const flash = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: new THREE.Color(4, 3, 1.5), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); S.add(flash); C.hideable(flash);
    let puffs = []; const dust = pts(200, new THREE.Color(0.85, 0.72, 0.5), (i, t) => { const pf = puffs[i % Math.max(1, puffs.length)]; if (!pf) return [0, -99, 0, 0, 0]; const lt = t - pf.t; if (lt < 0 || lt > 1.4) return [0, -99, 0, 0, 0];
        return [pf.p.x + (hash(i) - 0.5) * 1.2 * (0.3 + lt), pf.p.y + lt * 0.7 * hash(i + 2), pf.p.z + (hash(i + 4) - 0.5) * 1.2 * (0.3 + lt), 0.18 + hash(i + 3) * 0.25 + lt * 0.2, 0.55 * (1 - lt / 1.4)]; }, false);
    const updFly = t => { let n = 0; puffs = []; flash.visible = false;
      for (const f of FLY) { if (t < f.t0 || n >= flyM.length) continue; const done = t >= f.t0 + f.dur; if (done && f.end === 'clash') { const lt = t - f.t0 - f.dur; if (lt < 0.35) { flash.visible = true; flash.position.copy(f.to); const s = 3.5 * (1 - lt / 0.35); flash.scale.set(s, s, 1); } continue; }
        const a = flyM[n], tr = trailM[n]; n++; a.visible = true; const p = arrowAt(f, Math.min(t, f.t0 + f.dur)), q = arrowAt(f, Math.min(t, f.t0 + f.dur) - 0.01); const d = p.clone().sub(q); if (d.lengthSq() < 1e-8) d.copy(f.to).sub(f.from);
        a.position.copy(p); a.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); if (done) a.position.addScaledVector(d, 0.25);   // sunk into the target
        tr.visible = !done; if (!done) { const tail = arrowAt(f, Math.max(f.t0, t - 0.09)); const m = p.clone().sub(tail); tr.position.copy(tail).addScaledVector(m, 0.5); tr.scale.set(1, m.length(), 1); tr.quaternion.setFromUnitVectors(V3(0, 1, 0), m.normalize()); }
        if (done && f.end !== 'clash' && t - f.t0 - f.dur < 1.4) puffs.push({ t: f.t0 + f.dur, p: f.to.clone().setY(Math.max(0.05, f.to.y - 0.3)) }); }
      for (let i = n; i < flyM.length; i++) { flyM[i].visible = false; trailM[i].visible = false; } };
    // release point / target point helpers (from the chariot transforms at those times)
    const handAt = (k, t) => chLocal(k, t, V3(-0.45, 2.55, 0)).add(V3(0, 0, 0));
    const panelAt = (k, t, side = 0) => chLocal(k, t, V3(side, 1.45, 0)).lerp(chState(k, t).p.clone().multiplyScalar(0).setY(1.45), 0.08);

    // ================================================================ lights (dusty gold afternoon)
    const lights = (o = {}) => { const g = o.gold ? 1 : 0; setPaint(g ? 'gold' : 'day'); sun.color.set(g ? 0xffc080 : 0xfff0d8); sun.intensity = o.sun ?? 3.2; sun.position.set(g ? -10 : 40, g ? 14 : 34, g ? -60 : 30);
      hemi.color.set(g ? 0xd8b8e8 : 0xdfeaff); hemi.intensity = o.hemi ?? 1.0; S.fog.color.set(g ? 0xf0c8a0 : 0xf0d8a8); strings.flat().forEach(m => { m.visible = false; }); nockA.forEach(a => { a.visible = false; }); };

    // ================================================================ arrow schedule (times are absolute; shots defined from the shot starts)
    const T0 = id => Bt(id);
    { // draw: Arjuna's first arrow released at the end of his cycle, lands in Karna's chariot panel
      const per = 2.6, off = T0('draw') - 0.05, tr = off + REL * per; shoot(tr, 1.5, handAt(0, tr), panelAt(1, tr + 1.5, -0.2), 0.9, 'stick');
      // track: the same flight is followed by the camera in 'track'
      // clash: both release at the same instant, the arrows meet halfway and burst
      const tc = T0('clash') + 1.3, mid = handAt(0, tc).lerp(handAt(1, tc), 0.5).add(V3(0, 1.2, 0)); shoot(tc, 1.6, handAt(0, tc), mid, 0.6, 'clash'); shoot(tc, 1.6, handAt(1, tc), mid, 0.6, 'clash');
      // volley: both archers fire fast (per 1.3), each arrow hits the other chariot or the ground beside it
      for (let k = 0; k < 4; k++) { const ta = T0('volley') + 0.2 + REL * 1.3 + k * 1.3, tk = ta + 0.55; shoot(ta, 0.9, handAt(0, ta), k % 2 ? panelAt(1, ta + 0.9, 0.3) : chLocal(1, ta + 0.9, V3(0, 0, -1.6)), 0.7, 'stick');
        shoot(tk, 0.9, handAt(1, tk), k % 2 ? chLocal(0, tk + 0.9, V3(0.3, 0, 1.7)) : panelAt(0, tk + 0.9, -0.3), 0.7, 'stick'); }
      // on foot: Karna (wheel stuck) shoots up at Arjuna's chariot
      const tf = T0('foot') + REL * 2.4; shoot(tf, 1.0, null, panelAt(0, tf + 1.0, 0.2), 1.0, 'stick'); FLY[FLY.length - 1].footK = true; }

    const SH = {
      // low wide: the two chariots circling, dust, armies behind
      charge(t, u, s) { lights(); setCh(t); crew(t, { still: 'hold' }, { still: 'hold' }); const a = WV * (s.t1 - 0.4), cp = V3((RC + 4.5) * Math.cos(a), 0.55, (RC + 4.5) * Math.sin(a));
        C.cam(cp, chLocal(0, t, V3(0.6, 1.5, 0)), { fov: 40, shake: 0.01 }); C.HUD = null; },
      // close on Arjuna on the moving chariot: reach, nock, draw, release
      draw(t, u, s) { lights(); setCh(t); crew(t, { per: 2.6, off: s.t0 - 0.05 }, { still: 'hold' }); const h = headPos(ARJ), st = chState(0, t);
        const out = st.p.clone().normalize(); const fw = V3(-Math.sin(st.th), 0, Math.cos(st.th)); C.cam(h.clone().addScaledVector(out, -1.5).addScaledVector(fw, 1.0).add(V3(0, -0.15, 0)), h.clone().addScaledVector(out, -0.35).add(V3(0, -0.2, 0)), { fov: 34, aper: 0.008, shake: 0.006 }); },
      // the camera rides behind the arrow to Karna's chariot
      track(t, u) { lights(); setCh(t); crew(t, { still: 'loose' }, { still: 'hold', face: { brow: 0.5 } }); const f = FLY[0]; const lt = clamp((t - f.t0) / f.dur);
        const p = arrowAt(f, Math.min(t, f.t0 + f.dur * 0.62)); const d = f.to.clone().sub(f.from).normalize(); const side = V3(-d.z, 0, d.x);
        C.cam(p.clone().addScaledVector(d, -1.05).add(V3(0, 0.22, 0)).addScaledVector(side, 0.28), p.clone().addScaledVector(d, 2.5).add(V3(0, -0.1, 0)), { fov: 34 }); },
      // both fire, the arrows meet in the air: sparks + flash
      clash(t, u, s) { lights({ sun: 3.0 }); setCh(t); crew(t, { per: 2.0, off: s.t0 + 1.3 - REL * 2.0 }, { per: 2.0, off: s.t0 + 1.3 - REL * 2.0 }); const f = FLY[1];
        const mid = f.to; const sA = chState(0, t), out = sA.p.clone().normalize(), fw = V3(-Math.sin(sA.th), 0, Math.cos(sA.th)); const k = ease(u); const h = headPos(ARJ);
        C.cam(h.clone().addScaledVector(fw, lerp(-3.4, -3.0, k)).addScaledVector(out, 1.4).add(V3(0, 0.25, 0)), mid.clone().lerp(chLocal(1, t, V3(0, 1.6, 0)), 0.25), { fov: 38, shake: t > f.t0 + f.dur ? 0.04 * Math.exp(-(t - f.t0 - f.dur) * 3) : 0 }); C.grade({ bloom: 0.4, bloomT: 1.4 }); },
      // fast exchange: low behind Arjuna's shoulder, arrows flying both ways, hits around
      volley(t, u, s) { lights(); setCh(t); crew(t, { per: 1.3, off: s.t0 + 0.2 }, { per: 1.3, off: s.t0 + 0.2 + 0.55 }); const h = headPos(ARJ), st = chState(0, t), out = st.p.clone().normalize(), fw = V3(-Math.sin(st.th), 0, Math.cos(st.th));
        C.cam(h.clone().addScaledVector(fw, -3.2).addScaledVector(out, 1.6).add(V3(0, 0.1, 0)), chLocal(1, t, V3(0, 1.4, 0)).lerp(h, 0.3), { fov: 40, shake: 0.01 }); },
      // on land: the wheel sinks, Karna jumps down and shoots from the ground
      foot(t, u, s) { lights({ gold: 1, sun: 2.8 }); setCh(t, 1); const sK = chState(1, t); crew(t, { still: 'hold' }, null, true);
        const g = chLocal(1, t, V3(-0.2, 0, 2.0)); place(KAR, g.x, g.z, faceCenter(sK.th), 0); archer(1, KAR, bowK, t, { per: 2.4, off: s.t0, aimDy: -0.12, face: { angry: 0.7 } });
        const h = headPos(KAR), out = sK.p.clone().normalize(), fw = V3(-Math.sin(sK.th), 0, Math.cos(sK.th)); C.cam(h.clone().addScaledVector(fw, 2.4).addScaledVector(out, -2.2).add(V3(0, -0.75, 0)), h.clone().addScaledVector(out, -0.35).add(V3(0, -0.45, 0)), { fov: 42, aper: 0.004 }); },
    };
    // Karna's on-foot arrow starts from his real hand
    const fF = FLY.find(f => f.footK); if (fF) { fF.from = chLocal(1, fF.t0, V3(-0.2, 1.5, 1.6)).add(chState(1, fF.t0).p.clone().normalize().multiplyScalar(-0.5)); }
    const SRC = {}; for (const l of window.STB_LINES) SRC[l.id] = 'BOW TEST';
    const SFX = [['hooves', 0.2, 0.7], ['rumble', 0.2, 0.4], ['bowshot', FLY[0].t0, 0.9], ['arrowpass', FLY[0].t0 + 0.2, 0.7], ['arrowhit', FLY[0].t0 + FLY[0].dur, 0.9], ['bowshot', FLY[1].t0, 0.9], ['bowshot', FLY[2].t0 + 0.02, 0.8],
      ['riser', FLY[1].t0 - 0.3, 0.5], ['zap', FLY[1].t0 + FLY[1].dur, 1.0], ['thud', FLY[1].t0 + FLY[1].dur, 0.7], ['hooves', Bt('volley'), 0.6],
      ...FLY.slice(3).flatMap(f => [['bowshot', f.t0, 0.7], ['arrowhit', f.t0 + f.dur, 0.7]]), ['thud', Bt('foot') + 0.2, 0.8]];
    return C.finish({ SH, SRC, SFX, onFrame: t => { updFly(t); sparks.upd(t); dust.upd(t); } });
  },
};
