// Bhishma Part 3/3 — the bed of arrows. REAL-HUMAN 3D look (Maddy approved with Karna Vadha, 30 Nov 2026): CINEMA_KIT + MakeHuman GLB characters
// (studio/blender/export_char.py) with procedural life motion and voice lip-sync, in front of the hand-painted panoramas (kv_day / kv_gold).
// Cast: Bhishma (white hair + beard, white dhoti, crown), Arjuna (Gandiva), Krishna (charioteer), Yudhishthira. Kept clean: arrows hold him up,
// no blood. Shots: recap volley, fall onto the arrows, bed, armies stop, 3-arrow pillow, arrow into the earth, water stream, waiting, 58-night
// time-lapse, teaching Yudhishthira, northern sunrise, Bhishma Ashtami diyas, wide, end card.
window.SCENE = {
  assets: ['assets/myth/bhishma.glb', 'assets/myth/arjuna.glb', 'assets/myth/krishna.glb', 'assets/myth/yudhishthira.glb'], images: ['assets/paint/kv_day.jpg', 'assets/paint/kv_gold.jpg'], setup: { bg: 0x000000, fog: null, fov: 35, bloom: null }, lines: window.STB_LINES,
  build(K, T) {
    const C = window.CINEMA(K, T);
    const { THREE, S, PI, TAU, clamp, lerp, ease, eo, ei, prog, sst, rng, hash, V3, Bt, Et, F, D, mat, GOLD, GOLD2, RUBY, EMER, silk, canvasTex, softTex, shadowAll, tube, lathe, gltfChar, life, POSE, mixP, add, track, place, headPos, pts, label, flame } = C;
    const VO = t => K.voice('narrator', t);
    const ov = (a, b) => Object.assign({}, a, b, { face: Object.assign({}, a.face || {}, b.face || {}) });

    const AZ = 10, BX = 0, BZ = -2;   // Arjuna's chariot far +z; the bed (where Bhishma falls) at (BX, BZ), head toward -z
    // ================================================================ painted world
    const imgTex = url => { const t = new THREE.Texture(window.IMAGES[url]); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.MirroredRepeatWrapping; t.repeat.set(2, 1); t.needsUpdate = true; t.anisotropy = 4; return t; };
    const PAINT = { day: imgTex('assets/paint/kv_day.jpg'), gold: imgTex('assets/paint/kv_gold.jpg') };
    const RB = 170, HB = RB * PI * 1536 / 4096, HOR = 0.69;
    const backM = new THREE.MeshBasicMaterial({ map: PAINT.day, side: THREE.BackSide, fog: false, depthWrite: false });
    const back = new THREE.Mesh(new THREE.CylinderGeometry(RB, RB, HB, 128, 1, true), backM); back.position.y = 1.2 + (HOR - 0.5) * HB; back.renderOrder = -2; S.add(back);
    const domeM = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { top: { value: new THREE.Color(0x2f6fd0) }, hor: { value: new THREE.Color(0xf1dcc4) } },
      vertexShader: `varying vec3 vD; void main(){ vD=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `uniform vec3 top, hor; varying vec3 vD; void main(){ float h=clamp(vD.y,0.,1.); gl_FragColor=vec4(mix(hor,top,pow(h,0.45)),1.); }` });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(RB + 20, 48, 24), domeM); dome.renderOrder = -3; S.add(dome);
    S.fog = new THREE.Fog(0xf0d8a8, 40, 150);
    const groundTex = canvasTex(1024, 1024, (x, w, h) => { x.fillStyle = '#d9b36a'; x.fillRect(0, 0, w, h); const r = rng(5);
      for (let i = 0; i < 160; i++) { const cx = r() * w, cy = r() * h, rr = 40 + r() * 140; const g = x.createRadialGradient(cx, cy, 0, cx, cy, rr); const c = r() < 0.5 ? '170,140,70' : '226,196,120'; g.addColorStop(0, `rgba(${c},0.35)`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.fillRect(0, 0, w, h); }
      for (let i = 0; i < 9000; i++) { const px = r() * w, py = r() * h; x.strokeStyle = `rgba(${130 + r() * 60},${110 + r() * 50},${50 + r() * 30},${0.25 + r() * 0.3})`; x.lineWidth = 1 + r() * 1.5; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (r() - 0.5) * 6, py - 6 - r() * 10); x.stroke(); } });
    groundTex.repeat.set(26, 26);
    const groundM = new THREE.MeshStandardMaterial({ map: groundTex, roughness: 1 });
    const ground = new THREE.Mesh(new THREE.CircleGeometry(RB - 5, 96), groundM); ground.rotation.x = -PI / 2; ground.receiveShadow = true; S.add(ground);
    { const n = 2400, bg = new THREE.ConeGeometry(0.035, 0.42, 4); bg.translate(0, 0.21, 0); const im = new THREE.InstancedMesh(bg, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 }), n); const r = rng(9), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
      for (let i = 0; i < n; i++) { const cx = (r() - 0.5) * 70, cz = 10 - r() * 70; if (Math.abs(cx - BX) < 1.2 && Math.abs(cz - BZ + 0.8) < 1.6) continue; q.setFromEuler(new THREE.Euler((r() - 0.5) * 0.6, r() * TAU, (r() - 0.5) * 0.6)); const s = 0.6 + r() * 0.9; m4.compose(V3(cx + (r() - 0.5) * 0.3, 0, cz), q, V3(s, s, s)); im.setMatrixAt(i, m4); im.setColorAt(i, c.setHSL(0.11 + r() * 0.06, 0.5, 0.42 + r() * 0.15)); }
      S.add(im); }
    const woodM = mat(0x8a5a2a), featherM = mat(0xf4efe4, { side: THREE.DoubleSide }), tipM = mat(0x9aa0a8, { metalness: 0.7, roughness: 0.3 });
    const arrowGeo = (() => { const g = new THREE.Group(); const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.9, 6), woodM); g.add(sh); const tp = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.12, 6), tipM); tp.position.y = 0.5; g.add(tp);
      for (let k = 0; k < 3; k++) { const f = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.16), featherM); f.position.y = -0.38; f.rotation.y = k / 3 * PI; g.add(f); } return g; })();
    { const r = rng(21); for (let i = 0; i < 90; i++) { const a = arrowGeo.clone(); const x = (r() - 0.5) * 40, z = 6 - r() * 50; if (Math.abs(x - BX) < 1.5 && Math.abs(z - BZ + 0.8) < 2) continue; a.position.set(x, 0.25, z); a.rotation.set((r() - 0.5) * 0.9, r() * TAU, (r() - 0.5) * 0.9); a.scale.setScalar(0.9 + r() * 0.3); S.add(a); } }

    // armies: Pandavas (+z, behind Arjuna) and Kauravas (-z, behind Bhishma)
    const soldierGeo = (tunic, turb) => { const parts = []; const ad = (g, col) => { C.paint(g, () => new THREE.Color(col)); parts.push(g); };
      const b = new THREE.CapsuleGeometry(0.2, 0.75, 4, 8); b.translate(0, 0.9, 0); ad(b, tunic); const lg = new THREE.CylinderGeometry(0.17, 0.12, 0.6, 8); lg.translate(0, 0.3, 0); ad(lg, 0xe8dcc0);
      const hd = new THREE.SphereGeometry(0.13, 10, 8); hd.translate(0, 1.6, 0); ad(hd, 0x8a5a3a); const tb = new THREE.SphereGeometry(0.15, 10, 6, 0, TAU, 0, PI / 2); tb.translate(0, 1.66, 0); ad(tb, turb);
      const sh = new THREE.CylinderGeometry(0.28, 0.28, 0.04, 12); sh.rotateX(PI / 2); sh.translate(-0.24, 1.0, 0.16); ad(sh, 0xb08a3a); const sp = new THREE.CylinderGeometry(0.015, 0.015, 2.4, 4); sp.translate(0.28, 1.6, 0); ad(sp, 0x6a4a2a);
      const tip = new THREE.ConeGeometry(0.04, 0.18, 6); tip.translate(0.28, 2.85, 0); ad(tip, 0xc8c8d0); return C.merge(parts); };
    const armyM = [];
    for (const [zc, dir, tunic, turb, flagCol] of [[AZ + 13, PI, 0xd8d0b8, 0x2a5ac0, 0x3a6ad0], [BZ - 16, 0, 0xa82020, 0xd8a020, 0xd8a020]]) {
      const geo = soldierGeo(tunic, turb), n = 2600, m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }), im = new THREE.InstancedMesh(geo, m, n); armyM.push(m); const r = rng(zc * 7 + 3), m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
      let i = 0; for (let blk = -3; blk <= 3; blk++) for (let row = 0; row < 14; row++) for (let col = 0; col < 26 && i < n; col++, i++) {
        const x = blk * 11 + (col - 13) * 0.38 + (r() - 0.5) * 0.1, z = zc + Math.sign(zc) * (row * 0.9 + Math.abs(blk) * 1.5) + (r() - 0.5) * 0.2; q.setFromEuler(new THREE.Euler(0, dir + (r() - 0.5) * 0.2, 0)); m4.compose(V3(x, 0, z), q, V3(1, 0.95 + r() * 0.12, 1)); im.setMatrixAt(i, m4); }
      im.count = i; im.castShadow = false; S.add(im);
      for (let k = -3; k <= 3; k++) { const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 4.5, 6), mat(0x6a4a2a)); pole.position.set(k * 11, 2.25, zc + Math.sign(zc) * 2); S.add(pole);
        const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.7), mat(flagCol, { side: THREE.DoubleSide })); fl.position.set(k * 11 + 0.6, 4.1, zc + Math.sign(zc) * 2); S.add(fl); } }

    // ================================================================ golden canopy chariots + white horses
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
      g.gallop = (t, sp = 1) => { legs.forEach((lg, i) => { lg.rotation.z = Math.sin(t * 9 * sp + (i < 2 ? 0 : PI) + (i % 2) * 0.6) * 0.55 * sp; }); body.position.y = 1.15 + Math.abs(Math.sin(t * 9 * sp)) * 0.06 * sp; }; shadowAll(g); return g; }
    function chariot(flagCol = 0xc0302a) { const g = new THREE.Group(); S.add(g);
      const deck = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.16, 1.5), GOLD2); deck.position.y = 1.0; g.add(deck);
      for (const [px, pz, w, rot] of [[0, 0.75, 2.0, 0], [0, -0.75, 2.0, 0], [1.0, 0, 1.5, PI / 2]]) { const p = new THREE.Mesh(new THREE.BoxGeometry(w, 0.7, 0.06), panelM); p.position.set(px, 1.43, pz); p.rotation.y = rot; g.add(p);
        const tr = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, 0.08, 0.1), GOLD); tr.position.set(px, 1.8, pz); tr.rotation.y = rot; g.add(tr); }
      const wheels = [-1, 1].map(sz => { const w = wheel(); w.position.set(-0.1, 0.95, sz * 0.95); g.add(w); return w; });
      for (const [px, pz] of [[-0.9, 0.65], [-0.9, -0.65], [0.85, 0.65], [0.85, -0.65]]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 2.2, 10), GOLD); p.position.set(px, 2.15, pz); g.add(p); }
      const dm = new THREE.Mesh(lathe([[1.25, 0], [1.2, 0.12], [1.0, 0.45], [0.6, 0.75], [0.2, 0.9], [0, 0.95]], 32), mat(0xd63a2a, { roughness: 0.5, side: THREE.DoubleSide, emissive: new THREE.Color(0x5a1008) })); dm.position.y = 3.2; dm.scale.set(1, 1, 0.85); g.add(dm);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.07, 10, 40), GOLD); rim.rotation.x = PI / 2; rim.scale.set(1, 0.85, 1); rim.position.y = 3.2; g.add(rim);
      for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; const b = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), C.PEARL); b.position.set(Math.cos(a) * 1.28, 3.12, Math.sin(a) * 1.28 * 0.85); g.add(b); }
      const fin = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), GOLD); fin.position.y = 4.2; g.add(fin);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 3, 8), woodM); pole.position.set(-0.95, 4.6, 0); g.add(pole);
      const fg = new THREE.PlaneGeometry(1.0, 0.6, 10, 2); const flag = new THREE.Mesh(fg, mat(flagCol, { side: THREE.DoubleSide })); flag.position.set(-0.45, 5.75, 0); g.add(flag); const fbase = fg.attributes.position.array.slice();
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.6, 8), woodM); shaft.rotation.z = PI / 2; shaft.position.set(2.2, 0.95, 0); g.add(shaft);
      const horses = [-0.62, -0.2, 0.2, 0.62].map((hz, i) => { const h = horse(); h.position.set(3.2 + (i % 2) * 0.15, 0, hz * 1.3); h.scale.setScalar(0.92); g.add(h); return h; });
      g.userData = { wheels, horses, flag, fbase, deck }; shadowAll(g);
      g.anim = (t, speed = 0) => { horses.forEach((h, i) => h.gallop(t + i * 0.13, speed)); wheels.forEach(w => { w.rotation.z = -t * speed * 2.5; });
        const p = fg.attributes.position; for (let k = 0; k < p.count; k++) { const x0 = fbase[k * 3]; p.setZ(k, Math.sin(x0 * 6 - t * 6) * 0.09 * (x0 + 0.5)); } p.needsUpdate = true; };
      return g; }
    const chA = chariot(0x3a6ad0), chB = chariot(0xf4f0e6);   // Arjuna (Hanuman banner, blue) / Bhishma (white palm-tree banner)
    { const em = new THREE.Mesh(new THREE.CircleGeometry(0.16, 20), new THREE.MeshBasicMaterial({ color: 0xffd060, side: THREE.DoubleSide })); em.position.z = 0.01; chA.userData.flag.add(em);
      const palm = new THREE.Mesh(new THREE.CircleGeometry(0.17, 5), new THREE.MeshBasicMaterial({ color: 0xd8a020, side: THREE.DoubleSide })); palm.position.z = 0.01; chB.userData.flag.add(palm); }
    const setChariots = (t, speed = 0) => { chA.position.set(-1.2, 0, AZ); chA.rotation.y = PI / 2 + 0.25; chB.position.set(BX - 3.6, 0, BZ + 1.2); chB.rotation.y = -PI / 2 - 0.35; chA.anim(t, speed); chB.anim(t + 1.3, speed); };

    // ================================================================ cast
    const BHI = gltfChar('assets/myth/bhishma.glb', { seed: 2.2, blinkEvery: 4.2 }), ARJ = gltfChar('assets/myth/arjuna.glb', { seed: 3.3 }), KRS = gltfChar('assets/myth/krishna.glb', { seed: 5.1 }), YUD = gltfChar('assets/myth/yudhishthira.glb', { seed: 6.4 });
    // who speaks (lip-sync + nods) and over which part of the line
    const TALK = { pillow: [BHI, 0, 0.42], teach: [BHI, 0, 1] };
    const TALKING = (M, t) => { for (const l of window.STB_LINES) { const tk = TALK[l.id]; if (!tk || tk[0] !== M) continue; const a = Bt(l.id), b = Et(l.id), u = (t - a) / (b - a); if (u >= tk[1] && u < tk[2]) return VO(t); } return 0; };
    // arrows piercing Bhishma (parented to his bones so they follow the body)
    place(BHI, 0, 0, 0, 0); BHI.apply(POSE.stand, 0); BHI.root.updateMatrixWorld(true);
    { const r = rng(44); const bones = [['spine_03', 9, 0.16, 0.12], ['spine_02', 7, 0.15, 0.08], ['spine_01', 5, 0.15, 0.04], ['thigh_l', 3, 0.07, 0.25], ['thigh_r', 3, 0.07, 0.25]];
      for (const [bn, n, wx, hy] of bones) { const b = BHI.B[bn]; if (!b) continue; const bp = b.getWorldPosition(V3(0, 0, 0));
        for (let i = 0; i < n; i++) { const a = arrowGeo.clone(); a.scale.setScalar(1.05); const dx = (r() - 0.5) * 2 * wx, dy = (bn.startsWith('thigh') ? -r() * hy * 1.6 : (r() - 0.5) * 2 * hy);
          const tilt = new THREE.Euler(-PI / 2 + (r() - 0.5) * 0.5, 0, (r() - 0.5) * 0.5); a.quaternion.setFromEuler(tilt); const dirIn = V3(0, 1, 0).applyQuaternion(a.quaternion);   // tip points into the body (-z)
          a.position.set(bp.x + dx, bp.y + dy, bp.z + 0.12).addScaledVector(dirIn, -0.36); S.add(a); a.updateMatrixWorld(true); b.attach(a); } } }
    // the bed: arrows standing in the ground under his back, angled, plus the three-arrow pillow
    const bedG = new THREE.Group(); S.add(bedG); const LIE_Y = 0.78;
    { const r = rng(61); for (let i = 0; i < 42; i++) { const a = arrowGeo.clone(); a.scale.setScalar(0.95); const z = BZ - 1.5 + r() * 1.5, x = BX + (r() - 0.5) * 0.5; a.position.set(x, 0.36, z); a.rotation.set((r() - 0.5) * 0.6, r() * TAU, (r() - 0.5) * 0.6); bedG.add(a); } }
    const pillow = [0, 1, 2].map(i => { const a = arrowGeo.clone(); a.scale.setScalar(1.25); S.add(a); C.hideable(a); return a; });
    const pillowPose = (i, k) => { const tgt = V3(BX + (i - 1) * 0.12, 0.45, BZ - 1.62 - (i - 1) * 0.05), from = V3(BX + 2 + i * 0.4, 2.5, AZ - 2);
      const a = pillow[i]; a.visible = k > 0; if (k <= 0) return; const kk = clamp(k * 1.15 - i * 0.07); a.position.copy(from.clone().lerp(tgt, ease(kk))); if (kk < 1) { const d = tgt.clone().sub(from).normalize(); a.quaternion.setFromUnitVectors(V3(0, 1, 0), d); } else a.rotation.set(0, 0, (i - 1) * 0.45); };
    // lying helper: on his back on the arrows, head toward -z
    const lie = (t, p, o = {}) => { place(BHI, BX, BZ, 0, LIE_Y); BHI.root.rotation.x = -PI / 2 + 0.04; BHI.apply(life(BHI, t, p, { talk: TALKING(BHI, t), energy: o.energy ?? 0.5, gesture: o.gesture || 0 }), t); };
    const LIE = { shL: [0.0, 0, 0.18], shR: [0.0, 0, -0.18], elL: [-0.25, 0, 0], elR: [-0.25, 0, 0], curlL: 0.4, curlR: 0.4, hipL: [0, 0, 0.04], hipR: [0, 0, -0.04] };
    const headHang = { neck: [-0.55, 0, 0], head: [-0.35, 0, 0] };
    // bows
    const bowMat = mat(0x6a3a1a, { roughness: 0.5 });
    function bow(len = 1.5) { const g = new THREE.Group(); const ps = []; for (let i = 0; i <= 20; i++) { const a = -0.62 + 1.24 * i / 20; ps.push(V3(0, Math.sin(a) * len * 0.62, -(1 - Math.cos(a)) * len * 0.35)); }
      g.add(new THREE.Mesh(tube(ps, t => 0.022 * (1.2 - Math.abs(t - 0.5)), 8, 40), bowMat)); for (const e of [0, 20]) { const c = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), GOLD); c.position.copy(ps[e]); g.add(c); }
      g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.18, 8), GOLD)); g.userData = { top: ps[20], bot: ps[0] }; return g; }
    const bowA = bow(1.5); S.add(bowA); C.hideable(bowA); bowA.scale.setScalar(0.68);
    const holdBow = (M, b) => { b.visible = true; M.root.updateMatrixWorld(true); const hp = M.hands.L.wr.getWorldPosition(V3(0, 0, 0)); const ry = M.root.rotation.y; b.position.copy(hp).add(V3(Math.sin(ry) * 0.05, -0.04, Math.cos(ry) * 0.05)); b.rotation.set(0, ry + PI, 0); };
    const strM = new THREE.MeshBasicMaterial({ color: 0xf8f4e8 }); const strings = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 1, 4), strM); S.add(m); C.hideable(m); return m; });
    const segment = (m, a, b) => { const d = b.clone().sub(a); m.position.copy(a).addScaledVector(d, 0.5); m.scale.set(1, d.length(), 1); m.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); };
    const drawString = (M, b, pull) => { holdBow(M, b); b.updateMatrixWorld(true); const tp = b.localToWorld(b.userData.top.clone()), bt = b.localToWorld(b.userData.bot.clone());
      const hand = pull ? M.hands.R.wr.getWorldPosition(V3(0, 0, 0)) : tp.clone().lerp(bt, 0.5); segment(strings[0], tp, hand); segment(strings[1], hand, bt); strings.forEach(m => { m.visible = true; }); return hand; };
    const volley = []; { const r = rng(77); for (let i = 0; i < 60; i++) { const a = arrowGeo.clone(); a.scale.setScalar(1.3); S.add(a); volley.push({ a, x: (r() - 0.5) * 3, h: 2 + r() * 3, ph: r() }); C.hideable(a); } }
    const updVolley = t => volley.forEach(v => { v.a.visible = true; const u = ((t * 0.55 + v.ph) % 1), z0 = AZ - 1.5, z1 = BZ + 0.6; const z = lerp(z0, z1, u), y = 2.2 + v.h * 4 * u * (1 - u) - u * 1.0;
      v.a.position.set(BX + v.x * (1 - u) - 1.2 * (1 - u), y, z); const vy = v.h * 4 * (1 - 2 * u) - 1.0, vz = z1 - z0; v.a.quaternion.setFromUnitVectors(V3(0, 1, 0), V3(0, vy, vz).normalize()); });
    const shotArrow = arrowGeo.clone(); shotArrow.scale.setScalar(1.3); S.add(shotArrow); C.hideable(shotArrow);
    const flash = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: new THREE.Color(3, 3.2, 4), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); S.add(flash); C.hideable(flash);
    // water: a cold stream rising from the earth and arcing to his lips
    const SPRING = V3(BX + 0.75, 0, BZ - 1.45);
    let waterOn = 0, waterTo = V3(0, 0, 0);
    const water = pts(420, new THREE.Color(1.6, 2.3, 3.2), (i, t) => { if (!waterOn) return [0, -99, 0, 0, 0]; const k = hash(i), ph = ((t * 0.9 + k) % 1);
      if (i < 300) { const a = SPRING.clone(), c = waterTo.clone(), m = a.clone().lerp(c, 0.5).add(V3(0, 1.0, 0)); const u = ph; const p = a.clone().multiplyScalar((1 - u) * (1 - u)).addScaledVector(m, 2 * u * (1 - u)).addScaledVector(c, u * u);
        const j = 0.02 + 0.03 * Math.sin(u * PI); return [p.x + (hash(i + 7) - 0.5) * j, p.y + (hash(i + 9) - 0.5) * j, p.z + (hash(i + 11) - 0.5) * j, 0.03 + hash(i + 3) * 0.03, waterOn * (0.6 + 0.4 * Math.sin(u * PI))]; }
      const ang = k * TAU, rr = ph * 0.5; return [SPRING.x + Math.cos(ang) * rr, 0.03 + Math.sin(ph * PI) * 0.25, SPRING.z + Math.sin(ang) * rr, 0.03, waterOn * (1 - ph) * 0.8]; });
    const pool = new THREE.Mesh(new THREE.CircleGeometry(0.45, 32), new THREE.MeshStandardMaterial({ color: 0x9ac8f0, roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.75 })); pool.rotation.x = -PI / 2; pool.position.copy(SPRING).setY(0.012); S.add(pool); C.hideable(pool);
    // light rising + motes
    const soul = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: new THREE.Color(4, 3, 1.4), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); S.add(soul); C.hideable(soul);
    const sunSpr = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: new THREE.Color(5, 3.6, 1.8), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); S.add(sunSpr); C.hideable(sunSpr);
    const moonSpr = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: new THREE.Color(2.2, 2.4, 3), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); S.add(moonSpr); C.hideable(moonSpr);
    let motesOn = 0, motesC = V3(0, 0, 0); const motes = pts(220, new THREE.Color(3, 2.2, 0.9), (i, t) => { if (!motesOn) return [0, -99, 0, 0, 0]; const lf = 3 + hash(i) * 2, ph = ((t + hash(i + 1) * lf) % lf) / lf;
      return [motesC.x + (hash(i + 2) - 0.5) * 3 + Math.sin(t + i) * 0.3, motesC.y + ph * 5, motesC.z + (hash(i + 3) - 0.5) * 3, 0.03 + hash(i + 4) * 0.04, motesOn * Math.sin(ph * PI)]; });
    let starsOn = 0; const stars = pts(500, new THREE.Color(2, 2, 2.4), (i, t) => { if (!starsOn) return [0, -99, 0, 0, 0]; const a = hash(i) * TAU, e = 0.15 + hash(i + 1) * 1.2; return [Math.cos(a) * Math.cos(e) * 150, 1 + Math.sin(e) * 150, Math.sin(a) * Math.cos(e) * 150, 0.5 + hash(i + 2) * 0.8, starsOn * (0.5 + 0.5 * Math.sin(t * 3 + i))]; });
    // Bhishma Ashtami: rings of clay diyas around the empty bed
    const diyaG = new THREE.Group(); S.add(diyaG); C.hideable(diyaG);
    { const clay = mat(0xa0502a, { roughness: 0.8 }), dg = lathe([[0.0, 0], [0.07, 0.01], [0.09, 0.04], [0.085, 0.05], [0.06, 0.03]], 16); const r = rng(88);
      for (const [rad, n] of [[1.9, 26], [2.6, 34], [3.3, 42]]) for (let i = 0; i < n; i++) { const a = i / n * TAU + rad; const x = BX + Math.cos(a) * rad * 0.8, z = BZ - 0.8 + Math.sin(a) * rad; const d = new THREE.Mesh(dg, clay); d.position.set(x, 0, z); diyaG.add(d);
        flame(diyaG, x, 0.045, z, 0.09, 0.2 + r() * 0.05, 0xfff0a0, 0xff6a10); } }
    const diyaLight = new THREE.PointLight(0xffa050, 0, 9, 1.6); diyaLight.position.set(BX, 0.6, BZ - 0.8); S.add(diyaLight);
    const marigold = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.06, 8, 32), mat(0xffa010, { roughness: 0.9 })); marigold.rotation.x = -PI / 2; marigold.position.set(BX, 0.06, BZ - 0.8); diyaG.add(marigold);

    // ================================================================ lights
    const sun = new THREE.DirectionalLight(0xfff0d8, 3.2); sun.position.set(40, 34, 30); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 10, far: 120 }); sun.shadow.bias = -0.0005; S.add(sun); S.add(sun.target); sun.target.position.set(0, 0, BZ);
    const hemi = new THREE.HemisphereLight(0xdfeaff, 0xb08a50, 1.0); S.add(hemi);
    C.setEnv(d => [0.5 + d.y * 0.2, 0.5 + d.y * 0.25, 0.55 + d.y * 0.4]); const ENV_DAY = S.environment;
    C.setEnv(d => [0.05 + d.y * 0.03, 0.06 + d.y * 0.04, 0.12 + d.y * 0.08]); const ENV_NIGHT = S.environment; S.environment = ENV_DAY;
    const lights = (o = {}) => { const g = o.gold ? 1 : 0, n = o.night || 0; backM.map = g || n ? PAINT.gold : PAINT.day; backM.needsUpdate = true;
      const day = g ? [0x3a4fa8, 0xffe3b4] : [0x2f6fd0, 0xf1dcc4]; domeM.uniforms.top.value.set(day[0]).lerp(new THREE.Color(0x0a1030), n); domeM.uniforms.hor.value.set(day[1]).lerp(new THREE.Color(0x3a3a6a), n);
      backM.color.setRGB(1, 1, 1).lerp(new THREE.Color(0x2a3468), n);
      sun.color.set(g ? 0xffc080 : 0xfff0d8).lerp(new THREE.Color(0x8aa0ff), n); sun.intensity = o.sun ?? lerp(3.2, 0.5, n); sun.position.set(g ? -10 : 40, g ? 14 : 34, g ? -60 : 30);
      hemi.color.set(g ? 0xd8b8e8 : 0xdfeaff).lerp(new THREE.Color(0x4a5a9a), n); hemi.groundColor.set(0xb08a50).lerp(new THREE.Color(0x201a2a), n); hemi.intensity = o.hemi ?? lerp(1.0, 0.5, n);
      S.fog.color.set(g ? 0xf0c8a0 : 0xf0d8a8).lerp(new THREE.Color(0x1a2040), n); armyM.forEach(m => m.color.setRGB(1, 1, 1).lerp(new THREE.Color(0x404a70), n));
      S.environment = n > 0.5 ? ENV_NIGHT : ENV_DAY; C.grade({ exposure: lerp(1.02, 1.12, n), gain: n > 0.5 ? [0.9, 0.95, 1.1] : [1.02, 1, 0.98] });
      motesOn = 0; waterOn = 0; starsOn = n > 0.5 ? 1 : 0; diyaLight.intensity = 0; bedG.visible = true; };
    const pil = k => { for (let i = 0; i < 3; i++) pillowPose(i, k); };
    // ================================================================ blocking
    const standOn = (M, ch, x, z, ry) => { ch.updateMatrixWorld(true); const p = ch.localToWorld(V3(x, 1.08, z)); place(M, p.x, p.z, ry, p.y); };
    const P = { aim: { shL: [-1.5, 0.15, 0.1], elL: [0, 0, 0], curlL: 1.2, shR: [-1.45, -0.35, -0.2], elR: [-2.1, 0, 0], curlR: 0.9, chest: [0, 0.25, 0], neck: [0, -0.25, 0] },
      aimDown: { shL: [-1.15, 0.15, 0.1], elL: [0, 0, 0], curlL: 1.2, shR: [-1.1, -0.35, -0.2], elR: [-2.1, 0, 0], curlR: 0.9, chest: [0.25, 0.25, 0], neck: [0.25, -0.25, 0], spine: [0.15, 0, 0] },
      holdBow: { shL: [-0.35, 0, 0.18], elL: [-0.9, 0, 0], curlL: 1.2, shR: [0.05, 0, -0.12], elR: [-0.3, 0, 0] },
      grieve: { neck: [0.45, 0, 0], chest: [0.12, 0, 0], shL: [-0.2, 0, 0.12], elL: [-0.5, 0, 0], shR: [-0.2, 0, -0.12], elR: [-0.5, 0, 0] },
      kneel: { hipL: [-0.1, 0, 0.06], hipR: [-0.1, 0, -0.06], knL: [1.55, 0, 0], knR: [1.55, 0, 0], anL: [0.6, 0, 0], anR: [0.6, 0, 0], chest: [0.18, 0, 0], neck: [0.15, 0, 0] },
      reins: { shL: [-0.9, 0, 0.15], shR: [-0.9, 0, -0.15], elL: [-0.5, 0, 0], elR: [-0.5, 0, 0], curlL: 1.2, curlR: 1.2 } };
    const L1 = (M, t, p, o = {}) => M.apply(life(M, t, p, Object.assign({ talk: TALKING(M, t) }, o)), t);
    // Arjuna + Krishna on their chariot
    const crewA = (t, pA = P.holdBow, fA = {}) => { standOn(ARJ, chA, -0.45, 0, chA.rotation.y - PI / 2 + PI); standOn(KRS, chA, 0.65, 0, chA.rotation.y - PI / 2 + PI); L1(ARJ, t, ov(pA, { face: fA })); L1(KRS, t, ov(P.reins, { face: { smile: 0.15 } })); holdBow(ARJ, bowA); };
    // the warriors gathered at the bed (on foot)
    const gather = (t, o = {}) => { place(ARJ, BX + 1.3, BZ + 0.5, -PI / 2 - 0.5, 0); L1(ARJ, t, o.arj || ov(P.grieve, { face: { sad: 0.7 } })); holdBow(ARJ, bowA);
      place(KRS, BX - 1.35, BZ - 1.7, PI / 2 + 0.2, 0); L1(KRS, t, o.krs || ov(POSE.stand, { face: { sad: 0.3, smile: 0.1 } }));
      if (o.yud !== false) { place(YUD, BX - 1.2, BZ - 0.3, PI / 2 - 0.2, 0); L1(YUD, t, o.yudP || ov(POSE.namaste, { neck: [0.35, 0, 0], face: { sad: 0.8 } })); } };
    const titleHUD = (title, sub, a) => x => { label(x, title, 540, 300, 86, '#ffffff', a, 'EB Garamond', '600', 4); label(x, sub, 540, 378, 30, '#f2d79a', a, 'EB Garamond', '500', 5); x.save(); x.globalAlpha = a * 0.8; x.fillStyle = '#e8c46a'; x.fillRect(470, 336, 140, 2); x.restore(); };
    const chapter = (s1, s2, a) => x => { label(x, s1, 540, 236, 30, '#f2d79a', a, 'EB Garamond', '600', 6); label(x, s2, 540, 278, 26, '#ffffff', a * 0.85, 'EB Garamond', '400', 1, true); };
    const headB = () => headPos(BHI);
    const camFace = (M, dist, side, up, o = {}) => { const h = headPos(M), ry = M.root.rotation.y, f = V3(Math.sin(ry), 0, Math.cos(ry)), sd = V3(Math.cos(ry), 0, -Math.sin(ry)); C.cam(h.clone().addScaledVector(f, dist).addScaledVector(sd, side).add(V3(0, up, 0)), h.clone().add(V3(0, o.dy ?? -0.05, 0)), Object.assign({ fov: 30, aper: 0.012 }, o)); return h; };

    const standBhishma = (t, p, f = {}) => { place(BHI, BX, BZ, 0, 0); BHI.root.rotation.x = 0; L1(BHI, t, ov(p, { face: f })); };

    // ================================================================ shots
    const SH = {
      recap(t, u) { lights({ gold: 1, sun: 2.8 }); setChariots(t, 0); crewA(t, P.aim, { angry: 0.5, squint: 0.3 }); drawString(ARJ, bowA, true); updVolley(t);
        standBhishma(t, ov(P.holdBow, { chest: [-0.05, 0, 0] }), { angry: 0.2 }); const h = headPos(ARJ), k = ease(u);
        if (u < 0.55) camFace(ARJ, lerp(1.9, 1.5, k), 0.75, 0.0, { dy: -0.1, aper: 0.008 }); else C.cam(h.clone().add(V3(0.35, 0.35, 2.6)), V3(BX, 1.2, BZ), { fov: 26 });
        C.HUD = titleHUD('BHISHMA', 'PART 3 · THE BED OF ARROWS', clamp(prog(t, 0.4, 1.0)) * (1 - prog(t, 2.6, 3.2))); },
      fall(t, u, s) { lights({ gold: 1, sun: 2.7 }); setChariots(t, 0); const lt = t - s.t0, k = ease(clamp((lt - 0.4) / 1.6));
        place(BHI, BX, BZ, 0, LIE_Y * Math.sin(k * PI / 2)); BHI.root.rotation.x = -(PI / 2 - 0.04) * k; L1(BHI, t, ov(mixP(ov(P.holdBow, { chest: [-0.1, 0, 0] }), ov(LIE, headHang), k), { face: { sad: 0.4 + 0.4 * k, close: 0.3 * k, brow: 0.3 } }), { energy: 1 - k * 0.6 });
        const sp = V3(BX, 0, BZ - 0.7); C.cam(sp.clone().add(V3(lerp(4.6, 3.8, k), lerp(1.5, 1.4, k), lerp(2.6, 1.8, k))), sp.clone().add(V3(0, lerp(1.2, 0.7, k), lerp(0.4, -0.1, k))), { fov: 36, aper: 0.004, shake: lt > 2.0 ? 0.03 * Math.exp(-(lt - 2.0) * 3) : 0 });
        C.HUD = chapter('DAY 10', 'Kurukshetra · sunset', clamp(prog(u, 0.05, 0.2)) * (1 - prog(u, 0.7, 0.85))); },
      bed(t, u) { lights({ gold: 1, sun: 2.6 }); setChariots(t, 0); lie(t, ov(LIE, ov(headHang, { face: { sad: 0.5, close: 0.25 } })));
        const k = ease(u), a = lerp(0.15, 0.95, k), c = V3(BX, 0.65, BZ - 0.8); C.cam(c.clone().add(V3(Math.cos(a) * 3.2, lerp(1.0, 1.7, k), Math.sin(a) * 2.6)), c.clone(), { fov: 34, aper: 0.004 }); C.grade({ bloom: 0.24, bloomT: 1.8 }); },
      stop(t, u) { lights({ gold: 1, sun: 2.6 }); setChariots(t, 0); lie(t, ov(LIE, headHang)); gather(t);
        const k = ease(u); C.cam(V3(BX + lerp(8, 5.5, k), lerp(5, 2.8, k), BZ + lerp(8, 5, k)), V3(BX - 0.3, 0.9, BZ - 0.8), { fov: 40 }); },
      pillow(t, u, s) { lights({ gold: 1, sun: 2.6 }); setChariots(t, 0); const shoot = u > 0.45, fk = clamp((u - 0.5) / 0.3); pil(shoot ? fk : 0);
        const hk = ease(clamp((u - 0.8) / 0.15)); lie(t, ov(LIE, ov(mixP(headHang, { neck: [0.05, 0, 0], head: [0, 0, 0] }, hk), { face: { sad: 0.5 * (1 - hk), smile: 0.25 * hk, brow: 0.3 } })));
        gather(t, { arj: shoot ? ov(P.aimDown, { face: { sad: 0.3 } }) : ov(P.grieve, { face: { sad: 0.7 } }) }); if (shoot) drawString(ARJ, bowA, true);
        const h = headB(); if (u < 0.45) C.cam(h.clone().add(V3(0.95, 0.12, 0.3)), h.clone().add(V3(0, -0.05, 0)), { fov: 30, aper: 0.012 });
        else C.cam(V3(BX + 2.6, 1.3, BZ - 2.6), V3(BX + 0.2, 0.55, BZ - 1.4), { fov: 36, aper: 0.004 }); },
      thirst(t, u, s) { lights({ gold: 1, sun: 2.5 }); setChariots(t, 0); pil(1);
        lie(t, ov(LIE, { neck: [0.05, 0.25, 0], face: { open: 0.15, sad: 0.4, brow: 0.4 } })); gather(t, { arj: ov(P.aimDown, { face: { angry: 0.3, squint: 0.3 } }) });
        const hand = drawString(ARJ, bowA, u < 0.6); if (u >= 0.6) { const k = clamp((u - 0.6) / 0.12); shotArrow.visible = true; shotArrow.position.copy(hand.clone().lerp(SPRING.clone().add(V3(0, 0.25, 0)), ease(k))); shotArrow.quaternion.setFromUnitVectors(V3(0, 1, 0), SPRING.clone().sub(hand).normalize());
          if (k >= 1) { flash.visible = u < 0.85; const f = 2.5 * Math.exp(-(u - 0.72) * 18); flash.position.copy(SPRING).setY(0.2); flash.scale.set(f, f, 1); } }
        if (u < 0.6) camFace(ARJ, 1.3, -0.55, 0.05, { dy: -0.15 });
        else C.cam(SPRING.clone().add(V3(1.7, 0.9, -1.2)), SPRING.clone().add(V3(0, 0.3, 0)), { fov: 38, shake: u > 0.72 ? 0.03 * Math.exp(-(u - 0.72) * 8) : 0 }); },
      water(t, u) { lights({ gold: 1, sun: 2.5 }); setChariots(t, 0); pil(1); lie(t, ov(LIE, { neck: [0.05, 0.35, 0], face: { open: 0.35 * (1 - ease(prog(u, 0.6, 0.9))), smile: 0.3 * ease(prog(u, 0.6, 0.9)), close: 0.3 } })); gather(t, { arj: ov(P.holdBow, { face: { smile: 0.2 } }) });
        const h = headB(); waterOn = clamp(u * 6); waterTo = h.clone().add(V3(0.06, 0.06, 0.08)); shotArrow.visible = true; shotArrow.position.copy(SPRING).setY(0.25); shotArrow.quaternion.setFromUnitVectors(V3(0, 1, 0), V3(-0.3, -1, 0.2).normalize()); pool.visible = true;
        const k = ease(u); C.cam(h.clone().add(V3(lerp(2.2, 1.5, k), lerp(0.6, 0.4, k), lerp(0.9, 0.6, k))), h.clone().lerp(SPRING, 0.4).add(V3(0, 0.25, 0)), { fov: 34, aper: 0.006 }); C.grade({ bloom: 0.3, bloomT: 1.6 }); },
      wait(t, u) { lights({ gold: 1, sun: 2.4 }); setChariots(t, 0); pil(1); lie(t, ov(LIE, { neck: [0.0, 0.05, 0], face: { smile: 0.12, close: 0.15 } }));
        const h = headB(), k = ease(u); C.cam(h.clone().add(V3(lerp(1.0, 0.7, k), lerp(0.2, 0.12, k), lerp(0.25, 0.15, k))), h.clone().add(V3(0, 0.0, 0.02)), { fov: 30, aper: 0.014 }); C.grade({ sat: 1.0 }); },
      days(t, u, s) { const cyc = u * 4, ph = cyc % 1, dayL = Math.max(0, Math.sin(ph * TAU)), n = 1 - clamp(dayL * 2.2);
        lights({ gold: 1, night: n, sun: lerp(0.4, 2.6, 1 - n), hemi: lerp(0.4, 1.0, 1 - n) }); setChariots(t, 0); pil(1); lie(t, ov(LIE, { face: { close: 0.5 } }), { energy: 0.3 });
        sunSpr.visible = true; const sa = ph * TAU; sunSpr.position.set(BX + Math.cos(sa) * 110, Math.sin(sa) * 70 + 4, BZ - 120); sunSpr.scale.set(26, 26, 1); moonSpr.visible = true; moonSpr.position.set(BX - Math.cos(sa) * 110, -Math.sin(sa) * 70 + 4, BZ - 120); moonSpr.scale.set(14, 14, 1);
        sun.position.set(Math.cos(sa) * 40, Math.max(6, Math.sin(sa) * 40), -30); const k = ease(u); C.cam(V3(BX + lerp(4.5, 3.6, k), lerp(1.6, 2.2, k), BZ + lerp(3.5, 2.8, k)), V3(BX, lerp(0.8, 2.6, k), BZ - 3.5), { fov: 48 });
        const nights = Math.min(58, Math.floor(1 + u * 58.9)); C.HUD = x => { label(x, String(nights), 540, 300, 140, '#ffffff', clamp(u * 8) * (1 - prog(u, 0.93, 1)), 'EB Garamond', '500'); label(x, 'NIGHTS ON THE ARROWS', 540, 395, 30, '#f2d79a', clamp(u * 8) * (1 - prog(u, 0.93, 1)), 'EB Garamond', '600', 5); }; },
      teach(t, u) { lights({ night: 0.75, sun: 0.9, hemi: 0.6 }); setChariots(t, 0); pil(1); diyaLight.intensity = 4; diyaLight.position.set(BX + 0.6, 1.0, BZ - 2.2); starsOn = 1;
        lie(t, ov(LIE, { neck: [0.25, 0, 0], face: { brow: 0.2, smile: 0.1 } }), { energy: 0.6, gesture: 0.5 });
        place(YUD, BX, BZ - 2.5, 0, -0.43); L1(YUD, t, ov(P.kneel, ov(POSE.namaste, { neck: [0.3, 0, 0], face: { sad: 0.3 } }))); place(KRS, BX - 1.1, BZ - 2.7, 0.5, 0); L1(KRS, t, ov(POSE.stand, { face: { smile: 0.25 } }));
        const h = headB(), k = ease(u);
        if (u < 0.5) C.cam(V3(BX + lerp(1.9, 1.6, k), lerp(2.3, 2.1, k), BZ + lerp(0.6, 0.3, k)), V3(BX, 0.85, BZ - 2.1), { fov: 36, aper: 0.004 });
        else C.cam(h.clone().add(V3(lerp(0.9, 0.75, k), 0.15, 0.3)), h.clone().add(V3(0, 0, -0.05)), { fov: 30, aper: 0.012 }); },
      sun(t, u) { lights({ gold: 1, sun: 2.2 }); setChariots(t, 0); pil(1); const k = ease(u), cl = ease(prog(u, 0.45, 0.85)); lie(t, ov(LIE, { neck: [0, 0.05, 0], face: { close: cl, smile: 0.25 * cl } }), { energy: 0.4 * (1 - cl) });
        sunSpr.visible = true; sunSpr.position.set(BX - 20, lerp(-2, 12, k), BZ - 120); sunSpr.scale.set(30, 30, 1); const h = headB();
        if (u < 0.4) C.cam(V3(BX + 0.9, 1.0, BZ + 1.4), V3(BX - 2, lerp(1.2, 2.6, k), BZ - 20), { fov: 40 }); else C.cam(h.clone().add(V3(0.8, 0.18, 0.2)), h.clone().add(V3(0, 0, 0.02)), { fov: 30, aper: 0.014 });
        if (u > 0.85) { soul.visible = true; const kk = ease(prog(u, 0.85, 1)); soul.position.copy(h.clone().lerp(h.clone().add(V3(0, 3, -3)), kk)); soul.scale.setScalar(lerp(0.3, 2, kk)); motesOn = kk; motesC = h; }
        C.grade({ bloom: 0.35, bloomT: 1.5 }); },
      ashtami(t, u) { lights({ night: 0.85, sun: 0.6, hemi: 0.5 }); setChariots(t, 0); pil(1); diyaG.visible = true; diyaLight.intensity = 6; diyaLight.position.set(BX, 0.6, BZ - 0.8); starsOn = 1; bedG.visible = true;
        motesOn = 0.6; motesC = V3(BX, 0.2, BZ - 0.8); const k = ease(u); C.cam(V3(BX + lerp(4.2, 2.6, k), lerp(0.55, 1.4, k), BZ + lerp(2.8, 2.0, k)), V3(BX, 0.4, BZ - 0.9), { fov: 38, aper: 0.01 }); C.grade({ bloom: 0.4, bloomT: 1.2 });
        C.HUD = chapter('BHISHMA ASHTAMI', 'remembered every year', clamp(prog(u, 0.15, 0.3)) * (1 - prog(u, 0.85, 1))); },
      source(t, u) { SH.ashtami(t, 1); C.HUD = null; const k = ease(u); C.cam(V3(BX + lerp(2.6, 5, k), lerp(1.4, 6, k), BZ + lerp(2.0, 6, k)), V3(BX, 0.4, BZ - 0.9), { fov: 40 }); },
      cta(t, u) { SH.source(t, 1); const a = eo(clamp(u * 2.5));
        C.HUD = x => { let g = x.createLinearGradient(0, 0, 0, 800); g.addColorStop(0, `rgba(10,8,26,${0.9 * a})`); g.addColorStop(1, 'rgba(10,8,26,0)'); x.fillStyle = g; x.fillRect(0, 0, 1080, 800);
          label(x, 'MAHABHARATAM · BHISHMA PARVA', 540, 290, 30, '#f2d79a', a, 'EB Garamond', '500', 5); label(x, 'Bhishma', 540, 380, 100, '#ffffff', a, 'EB Garamond', '500', 0, true); label(x, 'అంపశయ్య', 540, 470, 48, '#f2d79a', a, 'Noto Sans Telugu', '600');
          label(x, 'FOLLOW FOR MORE STORIES', 540, 1620, 32, '#ffffff', eo(clamp((u - 0.3) * 3)), 'EB Garamond', '600', 5); }; },
    };
    const SRC = {}; for (const l of window.STB_LINES) SRC[l.id] = ['teach', 'sun', 'ashtami', 'source', 'cta'].includes(l.id) ? 'ANUSHASANA PARVA' : 'BHISHMA PARVA';
    const onFrame = t => { motes.upd(t); water.upd(t); stars.upd(t); };
    const SFX = [['bowshot', F('recap', 0.25), 0.8], ['arrowpass', F('recap', 0.35), 0.6], ['bowshot', F('recap', 0.65), 0.7], ['arrowhit', F('fall', 0) + 1.9, 0.7], ['bowshot', F('pillow', 0.5), 0.8], ['arrowhit', F('pillow', 0.78), 0.6], ['arrowhit', F('pillow', 0.83), 0.6], ['bowshot', F('thirst', 0.6), 0.8], ['water', Bt('water'), 0.6], ['splash', Bt('water') + 0.1, 0.4], ['wind', Bt('days'), 0.5], ['wind', F('days', 0.5), 0.5], ['gong', F('sun', 0.85), 0.35], ['firebed', Bt('ashtami'), 0.35], ['firebed', F('ashtami', 0.9), 0.3], ['whoosh', 0.2, 0.5], ['zap', F('recap', 0.3), 0.4], ['zap', F('recap', 0.6), 0.4], ['whoosh', F('fall', 0) + 0.4, 0.7], ['bass', F('fall', 0) + 2.0, 1.0], ['thud', F('fall', 0) + 2.0, 0.8],
      ['whoosh', F('pillow', 0.5), 0.6], ['thud', F('pillow', 0.8), 0.5], ['zap', F('thirst', 0.6), 0.5], ['bass', F('thirst', 0.72), 0.8], ['rustle', Bt('water'), 0.5], ['riser', Bt('days'), 0.5], ['chime', F('sun', 0.85), 0.6], ['chime', Bt('ashtami'), 0.5], ['chime', Bt('cta'), 0.5]];
    return C.finish({ SH, SRC, SFX, onFrame });
  },
};
