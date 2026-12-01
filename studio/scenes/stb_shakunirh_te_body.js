// Shakuni — why he destroyed the Kauravas (folk tale, said as folk tale). REAL-HUMAN 3D look (CINEMA_KIT + MakeHuman GLB characters), 30 Nov 2026.
// Sets (all interiors, candle amber + slate grey + ivory): the candle-lit dice hall with a red/ivory chaupar board, a tholu bommalata shadow-puppet screen for the
// folk part (the goat wedding, the brothers falling and the broken leg are shown only as backlit leather-puppet shadows), the stone dungeon with a light shaft
// and bars, and two ivory dice rolling to a stop. Cast: Shakuni, Duryodhana, Yudhishthira, Subala.
window.SCENE = {
  assets: ['assets/myth/shakuni.glb', 'assets/myth/duryodhana.glb', 'assets/myth/yudhishthira.glb', 'assets/myth/subala.glb'], images: [], setup: { bg: 0x000000, fog: null, fov: 35, bloom: null }, lines: window.STB_LINES,
  build(K, T) {
    const C = window.CINEMA(K, T);
    const { THREE, S, PI, TAU, clamp, lerp, ease, eo, ei, prog, rng, hash, V3, Bt, Et, F, D, mat, GOLD, GOLD2, RUBY, canvasTex, softTex, shadowAll, tube, lathe, gltfChar, life, POSE, mixP, place, headPos, pts, label, flame } = C;
    const VO = t => K.voice('narrator', t);
    const ov = (a, b) => Object.assign({}, a, b, { face: Object.assign({}, a.face || {}, b.face || {}) });
    S.fog = new THREE.Fog(0x0a0806, 14, 60); S.background = new THREE.Color(0x050403);
    // ================================================================ dice hall (origin)
    const hall = new THREE.Group(); S.add(hall);
    const woodTex = canvasTex(512, 512, (x, w, h) => { x.fillStyle = '#3a2214'; x.fillRect(0, 0, w, h); const r = rng(4); for (let i = 0; i < 120; i++) { x.strokeStyle = `rgba(${90 + r() * 40},${50 + r() * 30},${20 + r() * 20},0.5)`; x.lineWidth = 1 + r() * 3; x.beginPath(); x.moveTo(0, r() * h); x.bezierCurveTo(w * 0.3, r() * h, w * 0.6, r() * h, w, r() * h); x.stroke(); } });
    woodTex.repeat.set(4, 4);
    { const fl = new THREE.Mesh(new THREE.PlaneGeometry(18, 18), new THREE.MeshPhysicalMaterial({ map: woodTex, roughness: 0.35, clearcoat: 0.5 })); fl.rotation.x = -PI / 2; fl.receiveShadow = true; hall.add(fl);
      const wallM = mat(0x5a3a2a, { roughness: 0.8 }); for (const [x, z, ry] of [[0, -6, 0], [-7, 0, PI / 2], [7, 0, -PI / 2]]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(14, 7), wallM); w.position.set(x, 3.5, z); w.rotation.y = ry; hall.add(w); }
      for (let i = 0; i < 6; i++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 6, 16), mat(0x8a4a2a, { roughness: 0.5 })); p.position.set(i < 3 ? -4.5 : 4.5, 3, -4 + (i % 3) * 3.5); hall.add(p); const c = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.25, 0.8), GOLD2); c.position.set(p.position.x, 5.9, p.position.z); hall.add(c); }
      // hanging silk drapes (deep red)
      for (let i = 0; i < 5; i++) { const d = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 3.2, 8, 1), mat(0x7a1020, { side: THREE.DoubleSide, roughness: 0.7 })); const p = d.geometry.attributes.position; for (let k = 0; k < p.count; k++) p.setZ(k, Math.sin(p.getX(k) * 4) * 0.12); d.geometry.computeVertexNormals(); d.position.set(-4 + i * 2, 4.6, -5.9); hall.add(d); }
      // low carpet + the chaupar board
      const carpet = new THREE.Mesh(new THREE.PlaneGeometry(5, 3.6), mat(0x8a1a1a, { roughness: 0.9 })); carpet.rotation.x = -PI / 2; carpet.position.set(0, 0.01, 0); hall.add(carpet);
      const boardTex = canvasTex(512, 512, (x, w, h) => { x.fillStyle = '#f2e6cc'; x.fillRect(0, 0, w, h); x.fillStyle = '#a8141e'; const c = w / 2, a = w / 8; x.fillRect(c - a * 0.5, 0, a, h); x.fillRect(0, c - a * 0.5, w, a); x.strokeStyle = '#3a1a10'; x.lineWidth = 2;
        for (let i = 0; i < 8; i++) { x.beginPath(); x.moveTo(c - a * 0.5, i * h / 8); x.lineTo(c + a * 0.5, i * h / 8); x.stroke(); x.beginPath(); x.moveTo(i * w / 8, c - a * 0.5); x.lineTo(i * w / 8, c + a * 0.5); x.stroke(); } x.fillStyle = '#d8a020'; x.beginPath(); x.arc(c, c, a * 0.7, 0, TAU); x.fill(); });
      const board = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.06, 1.4), [mat(0x5a2a14), mat(0x5a2a14), new THREE.MeshStandardMaterial({ map: boardTex, roughness: 0.6 }), mat(0x5a2a14), mat(0x5a2a14), mat(0x5a2a14)]); board.position.set(0, 0.03, 0); hall.add(board);
      for (let i = 0; i < 12; i++) { const pc = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.09, 12), mat([0xc81e1e, 0x1e6ac8, 0xe8c020, 0x1e9a4a][i % 4])); pc.position.set((hash(i) - 0.5) * 1.1, 0.1, (hash(i + 5) - 0.5) * 1.1); hall.add(pc); }
      for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; const x = Math.cos(a) * 3.0, z = Math.sin(a) * 2.4 - 0.4; const st = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 1.0, 8), GOLD2); st.position.set(x, 0.5, z); hall.add(st); flame(hall, x, 1.0, z, 0.18, 0.4, 0xfff0a0, 0xff7a10); }
      shadowAll(hall); }
    const candleL = new THREE.PointLight(0xffa050, 0, 12, 1.3); candleL.position.set(0, 2.0, 0.5); S.add(candleL);
    // ================================================================ dungeon (x = 40)
    const DG = V3(40, 0, 0), dungeon = new THREE.Group(); dungeon.position.copy(DG); S.add(dungeon);
    const stoneTex = canvasTex(512, 512, (x, w, h) => { x.fillStyle = '#4a4a50'; x.fillRect(0, 0, w, h); const r = rng(8); for (let j = 0; j < 10; j++) for (let i = 0; i < 6; i++) { const ox = (j % 2) * 40; x.fillStyle = `rgb(${70 + r() * 30},${70 + r() * 30},${76 + r() * 30})`; x.fillRect(i * 90 + ox + 3, j * 52 + 3, 84, 46); } });
    stoneTex.repeat.set(2, 1); const stoneM = new THREE.MeshStandardMaterial({ map: stoneTex, roughness: 0.95 });
    { const fl = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), mat(0x3a3a3e, { roughness: 1 })); fl.rotation.x = -PI / 2; fl.receiveShadow = true; dungeon.add(fl);
      for (const [x, z, ry] of [[0, -3.5, 0], [-3.5, 0, PI / 2], [3.5, 0, -PI / 2]]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(7, 5), stoneM); w.position.set(x, 2.5, z); w.rotation.y = ry; dungeon.add(w); }
      const ceil = new THREE.Mesh(new THREE.PlaneGeometry(7, 7), stoneM); ceil.rotation.x = PI / 2; ceil.position.y = 5; dungeon.add(ceil);
      for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 4.2, 8), mat(0x2a2a2e, { metalness: 0.8, roughness: 0.5 })); b.position.set(-2.4 + i * 0.6, 2.1, 2.6); dungeon.add(b); }
      const bar = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.12, 0.1), mat(0x2a2a2e, { metalness: 0.8 })); bar.position.set(0, 3.9, 2.6); dungeon.add(bar); const bar2 = bar.clone(); bar2.position.y = 0.4; dungeon.add(bar2);
      const win = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.5), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.1, 1.8) })); win.position.set(0.6, 4.4, -3.45); dungeon.add(win); shadowAll(dungeon); }
    const shaftL = new THREE.SpotLight(0xfff0d8, 0, 12, 0.32, 0.4, 1); shaftL.position.set(DG.x + 0.6, 4.6, -3.2); shaftL.target.position.set(DG.x, 0, 0.2); shaftL.castShadow = true; S.add(shaftL); S.add(shaftL.target);
    const shaft = C.shaft(0.25, 1.0, 5.2, 0xfff0d0, 0.22); shaft.position.set(DG.x + 0.6, 4.5, -3.2); shaft.lookAt(DG.x, 0, 0.2); shaft.rotateX(-PI / 2); C.hideable(shaft);
    // brothers: instanced seated figures (thin, grey cloth) in the cell
    const brothersIM = (() => { const parts = []; const ad = (g, col) => { C.paint(g, () => new THREE.Color(col)); parts.push(g); }; const b = new THREE.CapsuleGeometry(0.17, 0.4, 4, 8); b.translate(0, 0.45, 0); ad(b, 0x8a8478); const hd = new THREE.SphereGeometry(0.12, 10, 8); hd.translate(0, 0.92, 0); ad(hd, 0x9a7458);
      const knees = new THREE.CapsuleGeometry(0.1, 0.3, 4, 8); knees.rotateX(PI / 2); knees.translate(0, 0.2, 0.18); ad(knees, 0x8a8478); const geo = C.merge(parts), n = 7, im = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }), n);
      const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(); for (let i = 0; i < n; i++) { const a = PI * 0.25 + i / (n - 1) * PI * 0.5; const x = Math.cos(a) * 1.8, z = -Math.sin(a) * 1.8 + 0.6; q.setFromEuler(new THREE.Euler(0.15, Math.atan2(-x, 0.6 - z), 0)); m4.compose(V3(DG.x + x, 0, z), q, V3(1, 1, 1)); im.setMatrixAt(i, m4); } im.castShadow = true; S.add(im); return im; })();
    const bowl = new THREE.Group(); { const b = new THREE.Mesh(lathe([[0, 0], [0.1, 0.0], [0.14, 0.05], [0.15, 0.08]], 20), mat(0x6a4a2a, { side: THREE.DoubleSide })); bowl.add(b); for (let i = 0; i < 26; i++) { const g = new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 4), mat(0xf6f2e8)); g.position.set((hash(i) - 0.5) * 0.12, 0.05 + hash(i + 2) * 0.02, (hash(i + 4) - 0.5) * 0.12); bowl.add(g); } } S.add(bowl); C.hideable(bowl);
    // ================================================================ shadow-puppet screen (x = -40): a backlit cloth with leather puppets between screen and lamp
    const PS = V3(-40, 0, 0), puppet = new THREE.Group(); puppet.position.copy(PS); S.add(puppet);
    const screenM = new THREE.MeshStandardMaterial({ color: 0xffe8c0, emissive: new THREE.Color(1.0, 0.62, 0.3), emissiveIntensity: 0.5, roughness: 1 });
    { const scr = new THREE.Mesh(new THREE.PlaneGeometry(6, 3.6), screenM); scr.position.set(0, 2.2, 0); puppet.add(scr); const fr = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.2, 0.2), mat(0x3a1a10)); fr.position.set(0, 4.1, 0); puppet.add(fr); const fr2 = fr.clone(); fr2.position.y = 0.35; puppet.add(fr2);
      for (const sx of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.2, 4.2, 0.2), mat(0x3a1a10)); p.position.set(sx * 3.2, 2.1, 0); puppet.add(p); } }
    // puppet silhouettes are flat canvas cut-outs drawn just in front of the screen (dark, slightly translucent colours like tholu bommalata leather)
    const pupTex = (draw) => { const t = canvasTex(256, 256, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = 'rgba(40,12,6,0.97)'; x.strokeStyle = 'rgba(200,80,30,0.9)'; x.lineWidth = 3; draw(x, w, h); }); return t; };
    const figure = (x, w, h, o = {}) => { const cx = w / 2; x.beginPath(); x.ellipse(cx, h * 0.18, 18, 22, 0, 0, TAU); x.fill(); if (o.crown) { x.beginPath(); x.moveTo(cx - 14, h * 0.1); x.lineTo(cx, h * 0.02); x.lineTo(cx + 14, h * 0.1); x.fill(); }
      x.beginPath(); x.moveTo(cx - 26, h * 0.27); x.lineTo(cx + 26, h * 0.27); x.lineTo(cx + 34, h * 0.62); x.lineTo(cx - 34, h * 0.62); x.closePath(); x.fill(); x.stroke();
      x.beginPath(); x.moveTo(cx - 30, h * 0.62); x.lineTo(cx - 12, h * 0.97); x.lineTo(cx + 12, h * 0.97); x.lineTo(cx + 30, h * 0.62); x.fill(); x.lineWidth = 8; x.beginPath(); x.moveTo(cx - 26, h * 0.3); x.lineTo(cx - 44, h * (o.armUp ? 0.12 : 0.55)); x.moveTo(cx + 26, h * 0.3); x.lineTo(cx + 44, h * 0.55); x.stroke();
      x.fillStyle = 'rgba(255,190,90,0.6)'; for (let i = 0; i < 6; i++) { x.beginPath(); x.arc(cx - 15 + (i % 3) * 15, h * 0.36 + Math.floor(i / 3) * 40, 4, 0, TAU); x.fill(); } };
    const PUP = { bride: pupTex((x, w, h) => figure(x, w, h, { crown: true })), man: pupTex((x, w, h) => figure(x, w, h, {})), king: pupTex((x, w, h) => figure(x, w, h, { crown: true, armUp: true })),
      goat: pupTex((x, w, h) => { x.beginPath(); x.ellipse(w * 0.5, h * 0.55, 70, 38, 0, 0, TAU); x.fill(); x.beginPath(); x.ellipse(w * 0.8, h * 0.38, 26, 20, -0.4, 0, TAU); x.fill(); x.lineWidth = 7; x.beginPath(); for (const lx of [0.35, 0.45, 0.58, 0.66]) { x.moveTo(w * lx, h * 0.62); x.lineTo(w * lx, h * 0.9); } x.moveTo(w * 0.82, h * 0.3); x.quadraticCurveTo(w * 0.78, h * 0.12, w * 0.7, h * 0.14); x.moveTo(w * 0.86, h * 0.3); x.quadraticCurveTo(w * 0.9, h * 0.12, w * 0.98, h * 0.16); x.stroke();
        x.fillStyle = 'rgba(255,190,90,0.6)'; x.beginPath(); x.arc(w * 0.84, h * 0.36, 4, 0, TAU); x.fill(); }),
      garland: pupTex((x, w, h) => { x.strokeStyle = 'rgba(255,150,30,0.95)'; x.lineWidth = 10; x.beginPath(); x.arc(w / 2, h * 0.4, 60, 0.2, PI - 0.2); x.stroke(); }) };
    const pupMesh = (tex, s = 1.3) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, side: THREE.DoubleSide })); m.position.z = 0.05; m.renderOrder = 2; puppet.add(m); return m; };
    const pups = { bride: pupMesh(PUP.bride), goat: pupMesh(PUP.goat, 1.2), garland: pupMesh(PUP.garland, 1.2), king: pupMesh(PUP.king, 1.5), b: [0, 1, 2, 3, 4].map(() => pupMesh(PUP.man, 1.2)), sh: pupMesh(PUP.man, 1.2) };
    const pupsOff = () => { pups.bride.visible = pups.goat.visible = pups.garland.visible = pups.king.visible = pups.sh.visible = false; pups.b.forEach(m => { m.visible = false; }); };
    const pupL = new THREE.PointLight(0xffa050, 0, 10, 1.2); pupL.position.set(PS.x, 2.2, PS.z + 2.5); S.add(pupL);
    // ================================================================ the bone dice
    const diceM = new THREE.MeshPhysicalMaterial({ color: 0xf2e8d0, roughness: 0.35, clearcoat: 0.6, sheen: 0.3 }); const dotM = mat(0x2a1a10);
    const die = () => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.08, 0.08), diceM); g.add(b); for (let i = 0; i < 4; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.008, 8, 6), dotM); d.position.set(-0.12 + i * 0.08, 0.041, 0); g.add(d); } shadowAll(g); S.add(g); C.hideable(g); return g; };
    const dice = [die(), die()]; const diceGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: new THREE.Color(2.2, 1.8, 1.2), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); S.add(diceGlow); C.hideable(diceGlow);
    const roll = (t, k, base = V3(0, 0.1, 0)) => dice.forEach((d, i) => { d.visible = true; const kk = ease(clamp(k)); const sp = (1 - kk); d.position.set(base.x + lerp(-0.5 + i * 0.25, -0.1 + i * 0.22, kk), base.y + Math.abs(Math.sin(k * 9 + i)) * 0.25 * sp + 0.04, base.z + lerp(0.6, 0.05 + i * 0.12, kk)); d.rotation.set(sp * t * 9 * (i ? 1 : -1), 0.4 + i * 0.8 + sp * t * 3, sp * t * 7); });
    // ================================================================ cast
    const SHK = gltfChar('assets/myth/shakuni.glb', { seed: 2.1 }), DUR = gltfChar('assets/myth/duryodhana.glb', { seed: 4.4 }), YUD = gltfChar('assets/myth/yudhishthira.glb', { seed: 6.4 }), SUB = gltfChar('assets/myth/subala.glb', { seed: 7.3, blinkEvery: 4.6 });
    const TALK = { leg: [SUB, 0.45, 1], bones: [SUB, 0, 1] };
    const TALKING = (M, t) => { for (const l of window.STB_LINES) { const tk = TALK[l.id]; if (!tk || tk[0] !== M) continue; const a = Bt(l.id), b = Et(l.id), u = (t - a) / (b - a); if (u >= tk[1] && u < tk[2]) return VO(t); } return 0; };
    const L1 = (M, t, p, o = {}) => M.apply(life(M, t, p, Object.assign({ talk: TALKING(M, t), gesture: TALKING(M, t) ? 0.5 : 0 }, o)), t);
    const SIT = -0.5;
    const P = { shake: { shR: [-0.9, 0, -0.2], elR: [-0.9, 0, 0], curlR: 1.3, wrR: [0.3, 0, 0], shL: [-0.3, 0, 0.15], elL: [-0.8, 0, 0] }, throw: k => ({ shR: [lerp(-1.0, -0.6, k), 0, -0.2], elR: [lerp(-1.1, -0.3, k), 0, 0], curlR: lerp(1.3, 0.1, k), shL: [-0.3, 0, 0.15], elL: [-0.8, 0, 0] }),
      bowl: { shL: [-0.7, 0, 0.1], shR: [-0.7, 0, -0.1], elL: [-1.0, 0, 0], elR: [-1.0, 0, 0], curlL: 0.4, curlR: 0.4, neck: [0.3, 0, 0] }, whisper: { neck: [0.25, 0.3, 0], shR: [-0.6, 0, -0.2], elR: [-1.2, 0, 0], curlR: 0.2 } };
    const handP = (M, s = 'R') => { M.root.updateMatrixWorld(true); return M.hands[s].wr.getWorldPosition(V3(0, 0, 0)); };
    // ================================================================ lights
    const key = new THREE.PointLight(0xffc080, 0, 8, 1.4); S.add(key); const hemi = new THREE.HemisphereLight(0x8a7a6a, 0x1a1008, 0.5); S.add(hemi);
    C.setEnv(d => [0.14 + d.y * 0.06, 0.1 + d.y * 0.04, 0.07 + d.y * 0.03]);
    const lights = (m) => { candleL.intensity = m === 'hall' ? 9 : 0; shaftL.intensity = m === 'dungeon' ? 40 : 0; pupL.intensity = m === 'puppet' ? 4 : 0; hemi.intensity = m === 'dungeon' ? 0.35 : 0.5; key.intensity = 0; pupsOff(); dice.forEach(d => { d.visible = false; });
      C.grade(m === 'dungeon' ? { exposure: 1.15, sat: 0.75, gain: [0.95, 0.98, 1.05] } : m === 'puppet' ? { exposure: 1.05, sat: 1.1 } : { exposure: 1.12, gain: [1.06, 0.98, 0.9] }); };
    const keyOn = (M, i = 2.5, col = 0xffc080) => { const h = headPos(M); const ry = M.root.rotation.y; key.color.set(col); key.position.copy(h).add(V3(Math.sin(ry) * 1.2 + Math.cos(ry) * 0.6, 0.4, Math.cos(ry) * 1.2 - Math.sin(ry) * 0.6)); key.intensity = i; };
    const titleHUD = (title, sub, a) => x => { label(x, title, 540, 300, 86, '#ffffff', a, 'EB Garamond', '600', 4); label(x, sub, 540, 378, 30, '#f2c88a', a, 'EB Garamond', '500', 5); x.save(); x.globalAlpha = a * 0.8; x.fillStyle = '#e8a46a'; x.fillRect(470, 336, 140, 2); x.restore(); };
    const chapter = (s1, s2, a) => x => { label(x, s1, 540, 236, 30, '#f2d79a', a, 'EB Garamond', '600', 6); label(x, s2, 540, 278, 26, '#ffffff', a * 0.85, 'EB Garamond', '400', 1, true); };
    const camFace = (M, dist, side, up, o = {}) => { const h = headPos(M), ry = M.root.rotation.y, f = V3(Math.sin(ry), 0, Math.cos(ry)), sd = V3(Math.cos(ry), 0, -Math.sin(ry)); C.cam(h.clone().addScaledVector(f, dist).addScaledVector(sd, side).add(V3(0, up, 0)), h.clone().add(V3(0, o.dy ?? -0.05, 0)), Object.assign({ fov: 30, aper: 0.012 }, o)); return h; };
    const atBoard = (t, ps = P.shake, fs = {}, py = null, fy = {}) => { place(SHK, 0, -1.0, 0, SIT); L1(SHK, t, ov(POSE.crossleg, ov(ps, { face: fs }))); if (py) { place(YUD, 0, 1.0, PI, SIT); L1(YUD, t, ov(POSE.crossleg, ov(py, { face: fy }))); } };
    const pupCam = (o = {}) => C.cam(V3(PS.x + (o.x || 0), 2.3, PS.z + (o.d || 5.2)), V3(PS.x + (o.x || 0), 2.3, PS.z), { fov: o.fov || 40 });
    const pupAt = (m, x, y, a = 1, r = 0) => { m.visible = a > 0; m.position.set(x, y, 0.05); m.material.opacity = a; m.rotation.z = r; };

    // ================================================================ shots
    const SH = {
      hook(t, u) { lights('hall'); atBoard(t, P.shake, { smile: 0.45, squint: 0.5 }); keyOn(SHK, 2.5); dice.forEach((d, i) => { d.visible = true; const hp = handP(SHK); d.position.copy(hp).add(V3(0.02 + i * 0.05, 0.05, 0.08)); d.rotation.set(t * 3 + i, t * 2, 0); });
        const k = ease(u); camFace(SHK, lerp(2.6, 1.0, k), 0.4, 0.1, { aper: 0.012, dy: lerp(-0.3, -0.05, k) }); C.HUD = titleHUD('SHAKUNI', 'THE DICE OF REVENGE', clamp(prog(t, 0.4, 1.0)) * (1 - prog(t, 2.8, 3.4))); },
      truth(t, u) { lights('hall'); atBoard(t, P.shake, { smile: 0.3 }); place(DUR, -0.9, -1.4, 0.4, 0); L1(DUR, t, ov(POSE.proud, { face: { smile: 0.3 } })); keyOn(SHK, 2);
        const k = ease(u); C.cam(V3(lerp(1.8, 1.3, k), 1.7, lerp(2.8, 2.2, k)), V3(-0.4, 1.2, -1.2), { fov: 40, aper: 0.004 }); C.HUD = chapter("DURYODHANA'S UNCLE", 'in Vyasa’s Mahabharata', clamp(prog(u, 0.25, 0.4)) * (1 - prog(u, 0.85, 1))); },
      folk(t, u) { lights('puppet'); const k = ease(u); pupAt(pups.king, -0.45, 2.3, ease(prog(u, 0.3, 0.6))); pupAt(pups.sh, 0.45, 2.2, ease(prog(u, 0.4, 0.7))); pupCam({ d: lerp(6, 4.6, k) }); C.HUD = chapter('A FOLK TALE', 'told later, not in Vyasa', clamp(prog(u, 0.15, 0.3)) * (1 - prog(u, 0.85, 1))); },
      goat(t, u) { lights('puppet'); const k = ease(u); pupAt(pups.bride, lerp(0.9, 0.4, k), 2.3); pupAt(pups.goat, lerp(-0.9, -0.45, k), 2.0); pupAt(pups.garland, lerp(0.9, 0.4, k), lerp(2.3, 2.65, ease(prog(u, 0.6, 0.9))), ease(prog(u, 0.5, 0.7))); pups.goat.rotation.z = Math.sin(t * 4) * 0.05; pupCam({ d: 4.6 }); },
      prison(t, u) { lights('dungeon'); shaft.visible = true; place(SUB, DG.x - 0.3, 0.2, 0, SIT); L1(SUB, t, ov(POSE.crossleg, { neck: [0.35, 0, 0], face: { sad: 0.8, close: 0.3 } }), { energy: 0.3 }); place(SHK, DG.x + 0.7, 0.4, -0.3, SIT); L1(SHK, t, ov(POSE.crossleg, { neck: [0.2, 0, 0], face: { sad: 0.7 } }), { energy: 0.3 }); keyOn(SUB, 1.2, 0xc8d8ff);
        const k = ease(u); C.cam(V3(DG.x + lerp(0.6, 0.3, k), lerp(1.8, 1.5, k), lerp(5.5, 4.4, k)), V3(DG.x, 0.8, 0), { fov: 42 }); C.HUD = chapter('THE DUNGEON', '', clamp(prog(u, 0.15, 0.3)) * (1 - prog(u, 0.85, 1))); },
      rice(t, u) { lights('dungeon'); shaft.visible = true; place(SUB, DG.x - 0.3, 0.2, 0, SIT); L1(SUB, t, ov(POSE.crossleg, P.bowl), { energy: 0.3 }); const hp = handP(SUB, 'L').lerp(handP(SUB, 'R'), 0.5); bowl.visible = true; bowl.position.copy(hp).add(V3(0, 0.02, 0.06));
        place(SHK, DG.x + 0.7, 0.4, -0.3, SIT); L1(SHK, t, ov(POSE.crossleg, { face: { sad: 0.5 } })); const k = ease(u); C.cam(bowl.position.clone().add(V3(lerp(0.9, 0.5, k), lerp(0.5, 0.35, k), lerp(0.9, 0.6, k))), bowl.position.clone(), { fov: 34, aper: 0.02 }); },
      choose(t, u) { lights('dungeon'); shaft.visible = true; const k = ease(u); place(SUB, DG.x - 0.3, 0.2, 0.5, SIT); L1(SUB, t, ov(POSE.crossleg, P.bowl), { energy: 0.3 }); place(SHK, DG.x + 0.7, 0.4, -0.3 - 0.6 * k, SIT); L1(SHK, t, ov(POSE.crossleg, { shL: [-0.6, 0, 0.1], elL: [-1.2, 0, 0], shR: [-0.6, 0, -0.1], elR: [-1.2, 0, 0], face: { sad: 0.4, brow: 0.6 } }));
        bowl.visible = true; const a = handP(SUB, 'L').lerp(handP(SUB, 'R'), 0.5), b = handP(SHK, 'L').lerp(handP(SHK, 'R'), 0.5); bowl.position.copy(a.lerp(b, ease(prog(u, 0.3, 0.8)))).add(V3(0, 0.03, 0)); keyOn(SHK, 1.6, 0xc8d8ff); camFace(SHK, lerp(1.6, 1.0, k), -0.3, 0.1, { aper: 0.014, dy: -0.15 }); },
      die(t, u) { lights('puppet'); pupL.intensity = lerp(4, 2.4, u); pups.b.forEach((m, i) => { const fall = ease(prog(u, 0.12 + i * 0.15, 0.28 + i * 0.15)); m.scale.setScalar(0.62); pupAt(m, -0.8 + i * 0.32, 2.2 - fall * 0.35, 1 - fall * 0.6, fall * (i % 2 ? 1.4 : -1.4)); }); pups.sh.scale.setScalar(0.62); pupAt(pups.sh, 0.85, 2.2); pupCam({ d: 4.6 }); C.grade({ sat: 0.7 }); },
      leg(t, u) { lights('puppet'); const k = ease(prog(u, 0.1, 0.35)); pupAt(pups.king, lerp(-0.5, -0.3, k), 2.35, 1, -0.25 * Math.sin(k * PI)); pupAt(pups.sh, 0.4, 2.2 - 0.2 * k, 1, k * 0.25); pupCam({ d: 4.6 }); C.grade({ flash: u > 0.3 && u < 0.4 ? 0.25 : 0 }); },
      bones(t, u) { lights('dungeon'); shaft.visible = true; place(SUB, DG.x - 0.2, 0.25, 0.6, SIT); L1(SUB, t, ov(POSE.crossleg, ov(P.whisper, { face: { sad: 0.4, angry: 0.3 } })), { energy: 0.4 }); place(SHK, DG.x + 0.45, 0.35, -0.9, SIT); L1(SHK, t, ov(POSE.crossleg, { neck: [0.2, 0, 0], face: { sad: 0.4, squint: 0.4 } }));
        keyOn(SUB, 1.6, 0xc8d8ff); if (u < 0.6) camFace(SUB, 1.1, 0.35, 0.05, { aper: 0.014 }); else { const p = V3(DG.x + 0.15, 0.08, 0.9); roll(t, 1, p); diceGlow.visible = true; diceGlow.position.copy(p).add(V3(0, 0.1, 0)); diceGlow.scale.setScalar(0.8 * ease(prog(u, 0.6, 0.8))); C.cam(p.clone().add(V3(0.4, 0.35, 0.6)), p.clone().add(V3(0, 0.05, 0)), { fov: 32, aper: 0.02 }); } },
      game(t, u) { lights('hall'); const k = clamp((u - 0.15) / 0.5); atBoard(t, u < 0.15 ? P.shake : P.throw(ease(clamp(u / 0.2 - 0.75))), { smile: 0.5, squint: 0.4 }, POSE.namaste, { sad: lerp(0.1, 0.8, ease(u)), brow: 0.4 }); if (u > 0.15) roll(t, k); keyOn(SHK, 2.2);
        if (u < 0.6) C.cam(V3(0.9, 0.7, 0.9), V3(-0.05, 0.1, 0.1), { fov: 34, aper: 0.012 }); else camFace(YUD, 1.3, -0.3, 0.05, { aper: 0.012 }); },
      end(t, u) { lights('hall'); atBoard(t, P.shake, { smile: 0.6, squint: 0.6 }); place(DUR, -0.9, -1.4, 0.4, 0); L1(DUR, t, ov(POSE.proud, { face: { smile: 0.5 } })); roll(t, 1); keyOn(SHK, 2.2, 0xff9050);
        const k = ease(u); camFace(SHK, lerp(1.6, 0.9, k), -0.35, 0.05, { aper: 0.014 }); C.grade({ gain: [1.1, 0.95, 0.88] }); },
      cta(t, u) { lights('hall'); place(SHK, 0, -1.0, 0, SIT); L1(SHK, t, ov(POSE.crossleg, P.shake)); roll(t, clamp(u * 1.6)); keyOn(SHK, 1.5); C.cam(V3(0.5, 0.5, 0.8), V3(-0.05, 0.05, 0.1), { fov: 34, aper: 0.014 }); const a = eo(clamp(u * 2.5));
        C.HUD = x => { let g = x.createLinearGradient(0, 0, 0, 800); g.addColorStop(0, `rgba(14,8,6,${0.9 * a})`); g.addColorStop(1, 'rgba(14,8,6,0)'); x.fillStyle = g; x.fillRect(0, 0, 1080, 800);
          label(x, 'A FOLK TALE · NOT IN VYASA', 540, 290, 30, '#f2c88a', a, 'EB Garamond', '500', 5); label(x, 'Shakuni', 540, 380, 100, '#ffffff', a, 'EB Garamond', '500', 0, true); label(x, 'శకుని పాచికలు', 540, 470, 48, '#f2c88a', a, 'Noto Sans Telugu', '600');
          label(x, 'FOLLOW FOR MORE STORIES', 540, 1620, 32, '#ffffff', eo(clamp((u - 0.3) * 3)), 'EB Garamond', '600', 5); }; },
    };
    const SRC = {}; for (const l of window.STB_LINES) SRC[l.id] = ['hook', 'truth'].includes(l.id) ? 'MAHABHARATA' : ['game', 'end'].includes(l.id) ? 'SABHA PARVA' : 'FOLK TALE';
    const onFrame = t => {};
    const SFX = [['dice', F('hook', 0.35), 0.8], ['dice', F('hook', 0.7), 0.6], ['chain', Bt('prison') + 0.3, 0.6], ['creak', Bt('prison'), 0.5], ['drop', F('rice', 0.3), 0.5], ['heartbeat', Bt('die'), 0.45], ['chain', F('bones', 0.3), 0.4], ['dice', F('bones', 0.65), 0.7], ['dicethrow', F('game', 0.18), 0.9], ['dice', F('game', 0.4), 0.7], ['dice', Bt('cta') + 0.2, 0.8], ['whoosh', 0.2, 0.5], ['rustle', F('hook', 0.5), 0.4], ['chime', Bt('folk'), 0.4], ['rustle', Bt('goat'), 0.4], ['thud', Bt('prison') + 0.3, 0.7], ['bass', Bt('die'), 0.6], ['thud', F('leg', 0.32), 0.7], ['chime', F('bones', 0.6), 0.5],
      ['rustle', F('game', 0.2), 0.6], ['thud', F('game', 0.6), 0.5], ['bass', Bt('end'), 0.6], ['rustle', Bt('cta') + 0.2, 0.5]];
    return C.finish({ SH, SRC, SFX, onFrame });
  },
};
