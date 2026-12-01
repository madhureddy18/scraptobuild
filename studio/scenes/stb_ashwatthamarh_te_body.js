// Ashwatthama — the curse that keeps him alive. REAL-HUMAN 3D look (CINEMA_KIT + MakeHuman GLB characters with life motion + lip-sync), 30 Nov 2026.
// Painted skies: studio/paint/as_night.jpg (green-black misty night, cold moon) and as_dawn.jpg (violet-apricot dawn river), claude-drawing-skill DreamHills.
// Sets: misty forest road, Drona's ashram at dawn, smoking battlefield at dusk, the owl tree with sleeping crows, torch-lit Pandava camp (the raid is kept off
// screen: shadows + tent glow), dawn river bank for the astra clash, Vyasa between the two blazes, Krishna's curse, Draupadi with the gem, the lone road.
// Cast: Ashwatthama (cyan forehead gem), Drona, Arjuna, Krishna, Vyasa, Draupadi, Uttara.
window.SCENE = {
  assets: ['assets/myth/ashwatthama.glb', 'assets/myth/drona.glb', 'assets/myth/arjuna.glb', 'assets/myth/krishna.glb', 'assets/myth/vyasa.glb', 'assets/myth/draupadi.glb', 'assets/myth/uttara.glb'],
  images: ['assets/paint/as_night.jpg', 'assets/paint/as_dawn.jpg', 'assets/paint/kv_gold.jpg'], setup: { bg: 0x000000, fog: null, fov: 35, bloom: null }, lines: window.STB_LINES,
  build(K, T) {
    const C = window.CINEMA(K, T);
    const { THREE, S, PI, TAU, clamp, lerp, ease, eo, ei, prog, rng, hash, V3, Bt, Et, F, D, mat, GOLD, GOLD2, RUBY, canvasTex, softTex, shadowAll, tube, lathe, gltfChar, life, POSE, mixP, place, headPos, pts, label, flame } = C;
    const VO = t => K.voice('narrator', t);
    const ov = (a, b) => Object.assign({}, a, b, { face: Object.assign({}, a.face || {}, b.face || {}) });

    // ================================================================ painted world
    const imgTex = url => { const t = new THREE.Texture(window.IMAGES[url]); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.MirroredRepeatWrapping; t.repeat.set(2, 1); t.needsUpdate = true; t.anisotropy = 4; return t; };
    const PAINT = { night: imgTex('assets/paint/as_night.jpg'), dawn: imgTex('assets/paint/as_dawn.jpg'), dusk: imgTex('assets/paint/kv_gold.jpg') };
    const RB = 170, HB = RB * PI * 1536 / 4096, HOR = 0.67;
    const backM = new THREE.MeshBasicMaterial({ map: PAINT.night, side: THREE.BackSide, fog: false, depthWrite: false });
    const back = new THREE.Mesh(new THREE.CylinderGeometry(RB, RB, HB, 128, 1, true), backM); back.position.y = 1.2 + (HOR - 0.5) * HB; back.renderOrder = -2; S.add(back);
    const domeM = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { top: { value: new THREE.Color(0x050c18) }, hor: { value: new THREE.Color(0x5a8a80) } },
      vertexShader: `varying vec3 vD; void main(){ vD=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `uniform vec3 top, hor; varying vec3 vD; void main(){ float h=clamp(vD.y,0.,1.); gl_FragColor=vec4(mix(hor,top,pow(h,0.45)),1.); }` });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(RB + 20, 48, 24), domeM); dome.renderOrder = -3; S.add(dome);
    S.fog = new THREE.Fog(0x1c3a40, 12, 90);
    const groundTex = canvasTex(1024, 1024, (x, w, h) => { x.fillStyle = '#6a7a4a'; x.fillRect(0, 0, w, h); const r = rng(5);
      for (let i = 0; i < 160; i++) { const cx = r() * w, cy = r() * h, rr = 40 + r() * 140; const g = x.createRadialGradient(cx, cy, 0, cx, cy, rr); const c = r() < 0.5 ? '70,80,50' : '120,120,80'; g.addColorStop(0, `rgba(${c},0.4)`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.fillRect(0, 0, w, h); }
      for (let i = 0; i < 8000; i++) { const px = r() * w, py = r() * h; x.strokeStyle = `rgba(${60 + r() * 50},${80 + r() * 50},${40 + r() * 30},${0.3 + r() * 0.3})`; x.lineWidth = 1 + r() * 1.5; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (r() - 0.5) * 6, py - 6 - r() * 10); x.stroke(); } });
    groundTex.repeat.set(26, 26);
    const groundM = new THREE.MeshStandardMaterial({ map: groundTex, roughness: 1 }); const ground = new THREE.Mesh(new THREE.CircleGeometry(RB - 5, 96), groundM); ground.rotation.x = -PI / 2; ground.receiveShadow = true; S.add(ground);
    // forest: instanced trunks + layered canopies, leaving a road along z (x≈0) and clearings for the camp (+x) and river (-x)
    const forest = new THREE.Group(); S.add(forest);
    { const n = 700, r = rng(7), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
      const trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.12, 0.2, 3.2, 6).translate(0, 1.6, 0), mat(0x3a2a20, { roughness: 1 }), n);
      const crown = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1.4, 1).translate(0, 3.6, 0), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, flatShading: true }), n); let i = 0;
      for (let k = 0; k < 4000 && i < n; k++) { const x = (r() - 0.5) * 120, z = 20 - r() * 110; if (Math.abs(x) < 3.5 || Math.hypot(x + 5.2, z + 6) < 4.5) continue; if (x > 6 && x < 26 && z > -22 && z < -4) continue; if (x < -6 && x > -40 && z > -40 && z < -10) continue;
        const s = 0.8 + r() * 0.9; q.setFromEuler(new THREE.Euler(0, r() * TAU, 0)); m4.compose(V3(x, 0, z), q, V3(s, s * (0.9 + r() * 0.5), s)); trunk.setMatrixAt(i, m4); crown.setMatrixAt(i, m4); crown.setColorAt(i, c.setHSL(0.28 + r() * 0.08, 0.35, 0.16 + r() * 0.1)); i++; }
      trunk.count = crown.count = i; trunk.castShadow = crown.castShadow = true; forest.add(trunk, crown); }
    // the dirt road
    const road = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 140), mat(0x6a5a44, { roughness: 1 })); road.rotation.x = -PI / 2; road.position.set(0, 0.01, -40); S.add(road);
    // mist sprites close to the ground
    const smokeTex = C.smokeTex; const mists = []; { const r = rng(17); for (let i = 0; i < 40; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: 0x9ac8c0, transparent: true, opacity: 0.18, depthWrite: false })); s.position.set((r() - 0.5) * 30, 0.6 + r() * 0.8, 10 - r() * 60); s.scale.set(10 + r() * 8, 2 + r() * 1.5, 1); S.add(s); mists.push(s); } }
    // the owl tree (banyan) with sleeping crows + the owl
    const OWLT = V3(-5.2, 0, -6), owlG = new THREE.Group(); S.add(owlG);
    { const bark = mat(0x4a3628, { roughness: 1 }); const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.8, 5, 10), bark); tr.position.set(OWLT.x, 2.5, OWLT.z); owlG.add(tr);
      for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; const br = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.22, 3.4, 6), bark); br.position.set(OWLT.x + Math.cos(a) * 1.3, 4.6, OWLT.z + Math.sin(a) * 1.3); br.rotation.set(Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9); owlG.add(br); }
      const can = new THREE.Mesh(new THREE.IcosahedronGeometry(3.2, 1), new THREE.MeshStandardMaterial({ color: 0x1e3a28, roughness: 1, flatShading: true })); can.position.set(OWLT.x, 6.4, OWLT.z); can.scale.set(1.2, 0.6, 1.2); owlG.add(can); shadowAll(owlG); }
    const birdGeo = (s, col) => { const g = new THREE.Group(), m = mat(col, { roughness: 0.6 }); const b = new THREE.Mesh(new THREE.SphereGeometry(0.12 * s, 10, 8), m); b.scale.set(1, 0.8, 1.4); g.add(b); const h = new THREE.Mesh(new THREE.SphereGeometry(0.07 * s, 10, 8), m); h.position.set(0, 0.08 * s, 0.13 * s); g.add(h);
      const bk = new THREE.Mesh(new THREE.ConeGeometry(0.02 * s, 0.07 * s, 6), mat(0x2a2a2a)); bk.rotation.x = PI / 2; bk.position.set(0, 0.07 * s, 0.21 * s); g.add(bk); const wings = [-1, 1].map(sd => { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.28 * s, 0.12 * s), mat(col, { side: THREE.DoubleSide })); w.position.set(sd * 0.14 * s, 0.02 * s, 0); g.add(w); return w; }); g.userData.wings = wings; return g; };
    const crows = []; { const r = rng(23); for (let i = 0; i < 9; i++) { const b = birdGeo(1, 0x16161c); const a = r() * TAU; b.position.set(OWLT.x + Math.cos(a) * (1.0 + r() * 1.4), 3.7 + r() * 0.5, OWLT.z + Math.sin(a) * (1.0 + r() * 1.4)); b.rotation.y = r() * TAU; owlG.add(b); crows.push(b); } }
    const owl = birdGeo(2.2, 0x8a6a48); { for (const sd of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 2.4, 0.4) })); e.position.set(sd * 0.06, 0.2, 0.36); owl.add(e); } S.add(owl); C.hideable(owl); }
    // Pandava camp: striped tents + torches (+x clearing)
    const CAMP = V3(15, 0, -13), camp = new THREE.Group(); S.add(camp);
    const stripeTex = canvasTex(256, 64, (x, w, h) => { for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? '#e8dcc0' : '#2a5ac0'; x.fillRect(i * w / 16, 0, w / 16, h); } });
    { const tm = new THREE.MeshStandardMaterial({ map: stripeTex, roughness: 0.8, side: THREE.DoubleSide }); const r = rng(33);
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, R = 5 + (i % 2) * 2.2; const x = CAMP.x + Math.cos(a) * R, z = CAMP.z + Math.sin(a) * R; const t = new THREE.Mesh(new THREE.ConeGeometry(1.6, 2.4, 10, 1, true), tm); t.position.set(x, 1.2, z); camp.add(t);
        const fl = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.25), mat(0x2a5ac0, { side: THREE.DoubleSide })); fl.position.set(x + 0.2, 2.7, z); camp.add(fl);
        if (i % 2 === 0) { const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.8, 6), mat(0x4a3020)); pole.position.set(x + 1.6, 0.9, z + 0.4); camp.add(pole); flame(camp, x + 1.6, 1.8, z + 0.4, 0.35, 0.7); } }
      shadowAll(camp); }
    const campL = new THREE.PointLight(0xff8a3a, 0, 16, 1.4); campL.position.set(CAMP.x, 2.5, CAMP.z); S.add(campL);
    // river (-x clearing) for the dawn clash
    const RIV = V3(-24, 0.03, -24); const riverM = new THREE.MeshPhysicalMaterial({ color: 0x6a8ab8, roughness: 0.08, metalness: 0.1, clearcoat: 1 });
    const river = new THREE.Mesh(new THREE.PlaneGeometry(10, 160), riverM); river.rotation.set(-PI / 2, 0, 0.5); river.position.copy(RIV).add(V3(-6, 0, 0)); S.add(river);
    // ashram hut (Drona's) near the road
    const HUT = V3(3.6, 0, 4); { const g = new THREE.Group(); g.position.copy(HUT); S.add(g); const w = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.5, 1.6, 16), mat(0xc8a070, { roughness: 1 })); w.position.y = 0.8; g.add(w);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(2.0, 1.6, 16), mat(0x9a7a3a, { roughness: 1 })); roof.position.y = 2.3; g.add(roof); const d = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 1.0), mat(0x2a1a10)); d.position.set(0, 0.5, 1.51); g.add(d); shadowAll(g); }
    // battlefield props for 'rage': broken wheel + smoke
    const rageG = new THREE.Group(); S.add(rageG); C.hideable(rageG);
    { const wh = new THREE.Group(); const rim = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.07, 10, 40), GOLD2); wh.add(rim); for (let i = 0; i < 12; i++) { if (i === 3 || i === 7) continue; const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 1.7, 6), GOLD2); sp.rotation.z = i / 12 * PI; wh.add(sp); }
      wh.position.set(1.6, 0.5, -1.2); wh.rotation.set(-1.2, 0.4, 0); rageG.add(wh); const r = rng(41); for (let i = 0; i < 30; i++) { const a = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.9, 6), mat(0x6a4a2a)); a.position.set((r() - 0.5) * 8, 0.25, -r() * 8); a.rotation.set((r() - 0.5), r() * TAU, (r() - 0.5)); rageG.add(a); }
      for (let i = 0; i < 4; i++) flame(rageG, -3 + i * 2.2, 0, -5 - (i % 2) * 2, 1.2, 2.2); }
    // light: the gem glow, astras, wound
    const glowSpr = (col, s) => { const g = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: col, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); g.scale.set(s, s, 1); S.add(g); C.hideable(g); return g; };
    const gemGlow = glowSpr(new THREE.Color(0.25, 0.8, 0.95), 0.1), wound = glowSpr(new THREE.Color(0.7, 0.08, 0.06), 0.08), handGem = glowSpr(new THREE.Color(0.35, 1.1, 1.3), 0.12);
    const astraA = glowSpr(new THREE.Color(3.5, 2.6, 4.0), 2.4), astraB = glowSpr(new THREE.Color(4.0, 3.4, 1.6), 2.4), blaze = glowSpr(new THREE.Color(2.4, 2.0, 2.6), 8), streak = glowSpr(new THREE.Color(4, 1.4, 1.2), 1.4);
    const rings = [0, 1, 2].map(i => { const m = C.ring(new THREE.Color(0.6, 2.0, 2.4)); C.hideable(m); return m; });
    let sparkOn = 0, sparkC = V3(0, 0, 0), sparkCol = 0; const sparks = pts(360, new THREE.Color(3, 2.6, 3.6), (i, t) => { if (!sparkOn) return [0, -99, 0, 0, 0]; const ph = (t * 0.6 + hash(i)) % 1, a = hash(i + 1) * TAU, e = (hash(i + 2) - 0.3) * 2; const r = ph * (3 + hash(i + 3) * 4);
      return [sparkC.x + Math.cos(a) * Math.cos(e) * r, sparkC.y + Math.sin(e) * r, sparkC.z + Math.sin(a) * Math.cos(e) * r, 0.05 + hash(i + 4) * 0.08, sparkOn * (1 - ph)]; });
    let starsOn = 0; const stars = pts(400, new THREE.Color(2, 2.2, 2.4), (i, t) => { if (!starsOn) return [0, -99, 0, 0, 0]; const a = hash(i) * TAU, e = 0.25 + hash(i + 1) * 1.1; return [Math.cos(a) * Math.cos(e) * 150, Math.sin(e) * 150, Math.sin(a) * Math.cos(e) * 150, 0.4 + hash(i + 2) * 0.7, starsOn * (0.5 + 0.5 * Math.sin(t * 3 + i))]; });
    const flash = glowSpr(new THREE.Color(3, 3, 3.4), 3);
    const swordM = mat(0xc8ccd4, { metalness: 0.9, roughness: 0.25 }); const sword = new THREE.Group(); { const b = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.85, 0.01), swordM); b.position.y = 0.5; sword.add(b); const h = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.18, 6), GOLD); sword.add(h); const g = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.03, 0.04), GOLD); g.position.y = 0.09; sword.add(g); } S.add(sword); C.hideable(sword);

    // ================================================================ cast
    const ASH = gltfChar('assets/myth/ashwatthama.glb', { seed: 1.3 }), DRO = gltfChar('assets/myth/drona.glb', { seed: 2.6, blinkEvery: 4.4 }), ARJ = gltfChar('assets/myth/arjuna.glb', { seed: 3.3 }), KRS = gltfChar('assets/myth/krishna.glb', { seed: 5.1 }),
      VYA = gltfChar('assets/myth/vyasa.glb', { seed: 6.6 }), DRP = gltfChar('assets/myth/draupadi.glb', { seed: 7.2 }), UTT = gltfChar('assets/myth/uttara.glb', { seed: 8.8 });
    const TALK = { curse: [KRS, 0.12, 1], recall: [VYA, 0, 0.35] };
    const TALKING = (M, t) => { for (const l of window.STB_LINES) { const tk = TALK[l.id]; if (!tk || tk[0] !== M) continue; const a = Bt(l.id), b = Et(l.id), u = (t - a) / (b - a); if (u >= tk[1] && u < tk[2]) return VO(t); } return 0; };
    const L1 = (M, t, p, o = {}) => M.apply(life(M, t, p, Object.assign({ talk: TALKING(M, t), gesture: TALKING(M, t) ? 0.6 : 0 }, o)), t);
    const P = { fists: { shL: [-0.1, 0, 0.25], shR: [-0.1, 0, -0.25], elL: [-1.3, 0, 0], elR: [-1.3, 0, 0], curlL: 1.5, curlR: 1.5, chest: [-0.1, 0, 0], neck: [-0.15, 0, 0] },
      sneak: k => ov(POSE.walk(k), { spine: [0.25, 0, 0], chest: [0.1, 0, 0], neck: [-0.2, 0, 0], shR: [-0.6, 0, -0.2], elR: [-1.0, 0, 0], curlR: 1.4 }),
      invoke: { shR: [-1.6, 0.1, -0.15], elR: [-0.2, 0, 0], curlR: 0.6, shL: [-0.5, 0, 0.3], elL: [-1.2, 0, 0], chest: [-0.1, 0.2, 0], neck: [-0.1, -0.1, 0] },
      stop: { shL: [-1.4, 0, 0.5], shR: [-1.4, 0, -0.5], elL: [-0.3, 0, 0], elR: [-0.3, 0, 0], curlL: 0.05, curlR: 0.05, wrL: [-0.8, 0, 0], wrR: [-0.8, 0, 0] },
      holdGem: { shR: [-0.7, 0, -0.1], elR: [-1.4, 0.4, 0], curlR: 0.2, wrR: [0.3, 0, 0], shL: [-0.5, 0, 0.1], elL: [-1.3, -0.4, 0], curlL: 0.2 },
      bless: { shR: [-1.6, 0.1, -0.1], elR: [-1.2, 0, 0], curlR: 0.1, shL: [0.05, 0, 0.15], elL: [-0.3, 0, 0] }, belly: { shL: [-0.35, 0, 0.1], elL: [-1.3, -0.5, 0], shR: [-0.35, 0, -0.1], elR: [-1.3, 0.5, 0], curlL: 0.1, curlR: 0.1 } };
    const headP = M => headPos(M);
    const gemAt = (M, spr, col) => { M.root.updateMatrixWorld(true); const h = M.head.getWorldPosition(V3(0, 0, 0)); const q = M.head.getWorldQuaternion(new THREE.Quaternion()); const f = V3(Math.sin(M.root.rotation.y), 0, Math.cos(M.root.rotation.y));
      spr.visible = true; spr.position.copy(h).add(V3(0, 0.115, 0)).addScaledVector(f, 0.1); return spr.position.clone(); };
    const handP = (M, s = 'R') => { M.root.updateMatrixWorld(true); return M.hands[s].wr.getWorldPosition(V3(0, 0, 0)); };
    const holdSword = M => { sword.visible = true; const hp = handP(M, 'R'); M.root.updateMatrixWorld(true); const q = M.hands.R.wr.getWorldQuaternion(new THREE.Quaternion()); sword.position.copy(hp); sword.quaternion.copy(q); sword.rotateX(PI / 2); sword.rotateZ(PI); };
    // ================================================================ lights
    const sun = new THREE.DirectionalLight(0xc8f0ff, 1.2); sun.position.set(30, 30, -20); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 5, far: 120 }); sun.shadow.bias = -0.0005; S.add(sun); S.add(sun.target);
    const hemi = new THREE.HemisphereLight(0x8ab8c0, 0x2a2a20, 0.6); S.add(hemi);
    const key = new THREE.PointLight(0xbfefff, 0, 8, 1.4); S.add(key);   // a soft moon key near the faces in night shots
    C.setEnv(d => [0.5 + d.y * 0.2, 0.48 + d.y * 0.25, 0.5 + d.y * 0.4]); const ENV_DAY = S.environment; C.setEnv(d => [0.08 + d.y * 0.04, 0.14 + d.y * 0.06, 0.16 + d.y * 0.1]); const ENV_NIGHT = S.environment;
    const MODES = { night: { paint: 'night', tint: 0x7a9aa0, top: 0x050c18, hor: 0x3a6a68, sun: [0xc8f0ff, 1.3, 30, 30, -20], hemi: [0x8ab8c0, 0x20281e, 0.7], fog: [0x1c3a40, 12, 90], env: 'n', grade: { gain: [0.92, 1.02, 1.08], exposure: 1.15 } },
      dawn: { paint: 'dawn', tint: 0xffffff, top: 0x2a3a78, hor: 0xffe0c0, sun: [0xffc8a0, 2.8, -40, 12, -60], hemi: [0xd0b8e8, 0x6a6a40, 0.9], fog: [0xd8b8c8, 25, 120], env: 'd', grade: {} },
      dusk: { paint: 'dusk', tint: 0xffb0a0, top: 0x3a2a68, hor: 0xffc090, sun: [0xff9a6a, 2.6, -10, 12, -60], hemi: [0xd89ab8, 0x5a3a20, 0.8], fog: [0xc89070, 20, 100], env: 'd', grade: { gain: [1.06, 0.96, 0.94] } } };
    const lights = m => { const o = MODES[m]; backM.map = PAINT[o.paint]; backM.color.set(o.tint); backM.needsUpdate = true; domeM.uniforms.top.value.set(o.top); domeM.uniforms.hor.value.set(o.hor);
      sun.color.set(o.sun[0]); sun.intensity = o.sun[1]; sun.position.set(o.sun[2], o.sun[3], o.sun[4]); hemi.color.set(o.hemi[0]); hemi.groundColor.set(o.hemi[1]); hemi.intensity = o.hemi[2]; S.fog.color.set(o.fog[0]); S.fog.near = o.fog[1]; S.fog.far = o.fog[2];
      S.environment = o.env === 'n' ? ENV_NIGHT : ENV_DAY; mists.forEach(s => { s.visible = m === 'night'; s.material.opacity = 0.18; }); starsOn = m === 'night' ? 1 : 0; key.intensity = 0; campL.intensity = 0; sparkOn = 0; C.grade(o.grade); };
    const keyOn = (M, i = 2.5) => { const h = headPos(M); const ry = M.root.rotation.y; key.position.copy(h).add(V3(Math.sin(ry) * 1.2 + Math.cos(ry) * 0.6, 0.4, Math.cos(ry) * 1.2 - Math.sin(ry) * 0.6)); key.intensity = i; };
    const titleHUD = (title, sub, a) => x => { label(x, title, 540, 300, 80, '#ffffff', a, 'EB Garamond', '600', 4); label(x, sub, 540, 374, 30, '#bfeaf0', a, 'EB Garamond', '500', 5); x.save(); x.globalAlpha = a * 0.8; x.fillStyle = '#9adce8'; x.fillRect(470, 334, 140, 2); x.restore(); };
    const chapter = (s1, s2, a) => x => { label(x, s1, 540, 236, 30, '#f2d79a', a, 'EB Garamond', '600', 6); label(x, s2, 540, 278, 26, '#ffffff', a * 0.85, 'EB Garamond', '400', 1, true); };
    const camFace = (M, dist, side, up, o = {}) => { const h = headPos(M), ry = M.root.rotation.y, f = V3(Math.sin(ry), 0, Math.cos(ry)), sd = V3(Math.cos(ry), 0, -Math.sin(ry)); C.cam(h.clone().addScaledVector(f, dist).addScaledVector(sd, side).add(V3(0, up, 0)), h.clone().add(V3(0, o.dy ?? -0.05, 0)), Object.assign({ fov: 30, aper: 0.012 }, o)); return h; };
    const walkRoad = (M, t, z0, z1, u, dir = 1, extra = {}) => { const z = lerp(z0, z1, u); place(M, 0.2, z, dir > 0 ? 0 : PI, 0); L1(M, t, ov(POSE.walk(t * 4.2), extra)); return z; };
    const D0 = V3(1.5, 0, 6.5);   // Drona's ashram yard

    // ================================================================ shots
    const SH = {
      hook(t, u) { lights('night'); const z = walkRoad(ASH, t, -8, -6.2, u, 1, { neck: [0.12, 0, 0], face: { sad: 0.4 } }); gemAt(ASH, wound); wound.scale.setScalar(0.09); keyOn(ASH, 3);
        const k = ease(u); C.cam(V3(lerp(0.9, 0.5, k), lerp(1.1, 1.55, k), z + lerp(4.5, 2.2, k)), headPos(ASH).add(V3(0, -0.15, 0)), { fov: 34, aper: 0.008 });
        C.HUD = titleHUD('ASHWATTHAMA', 'THE ONE WHO STILL WANDERS', clamp(prog(t, 0.4, 1.0)) * (1 - prog(t, 2.8, 3.4))); },
      who(t, u) { lights('dawn'); place(DRO, D0.x - 0.55, D0.z, PI / 2 + 0.3, 0); L1(DRO, t, ov(P.bless, { face: { smile: 0.4 } })); place(ASH, D0.x + 0.35, D0.z + 0.05, -PI / 2 - 0.2, 0); L1(ASH, t, ov(POSE.namaste, { neck: [0.2, 0, 0], face: { smile: 0.2, close: 0.2 } }));
        gemAt(ASH, gemGlow); gemGlow.scale.setScalar(0.1); const k = ease(u);
        if (u < 0.5) C.cam(V3(D0.x + lerp(0.2, -0.1, k), 1.55, D0.z + lerp(3.4, 2.8, k)), V3(D0.x - 0.1, 1.45, D0.z), { fov: 34, aper: 0.006 }); else camFace(ASH, lerp(1.0, 0.75, k), 0.2, 0.05, { aper: 0.014, dy: 0.02 });
        C.HUD = chapter("DRONA'S SON", 'born with a gem', clamp(prog(u, 0.08, 0.2)) * (1 - prog(u, 0.4, 0.5))); },
      gem(t, u) { lights('night'); place(ASH, 0.2, -3, 0, 0); L1(ASH, t, ov(POSE.stand, { face: { close: 0.4, smile: 0.15 } }), { energy: 0.4 }); const gp = gemAt(ASH, gemGlow); gemGlow.scale.setScalar(0.16 + 0.03 * Math.sin(t * 5)); keyOn(ASH, 3);
        rings.forEach((m, i) => { m.visible = true; const ph = (t * 0.5 + i / 3) % 1; m.position.copy(gp); m.scale.setScalar(0.1 + ph * 1.2); m.material.opacity = 1 - ph; m.lookAt(gp.clone().add(V3(0, 0, 1))); }); sparkOn = 0.3; sparkC = gp;
        const k = ease(u); C.cam(gp.clone().add(V3(lerp(0.35, 0.2, k), -0.02, lerp(1.4, 0.75, k))), gp.clone().add(V3(0, -0.06, 0)), { fov: 30, aper: 0.018 }); C.grade({ bloom: 0.4, bloomT: 1.2 }); },
      rage(t, u) { lights('dusk'); rageG.visible = true; place(ASH, 0, 0, 0, 0); L1(ASH, t, ov(P.fists, { face: { angry: 1, open: 0.35 + 0.2 * Math.sin(t * 3) } }), { energy: 1.4 }); gemAt(ASH, gemGlow); gemGlow.scale.setScalar(0.1);
        const k = ease(u); if (u < 0.45) C.cam(V3(lerp(4, 3, k), lerp(0.6, 0.8, k), lerp(4, 3.3, k)), V3(0, 1.3, -1), { fov: 40, aper: 0.004 }); else camFace(ASH, lerp(1.4, 0.85, ease(prog(u, 0.45, 1))), -0.25, -0.1, { aper: 0.012, shake: 0.01, dy: 0 });
        C.grade({ sat: 1.1 }); },
      owl(t, u) { lights('night'); owlG.visible = true; place(ASH, OWLT.x + 2.6, OWLT.z + 2.8, PI + 0.75, 0); L1(ASH, t, ov(POSE.stand, { neck: [-0.35, 0, 0], head: [-0.2, 0, 0], face: { brow: 0.4 } })); gemAt(ASH, gemGlow); gemGlow.scale.setScalar(0.1); keyOn(ASH, 2);
        const k = clamp((u - 0.15) / 0.55); owl.visible = true; const p0 = V3(OWLT.x + 6, 9, OWLT.z - 4), p1 = V3(OWLT.x + 0.9, 4.2, OWLT.z + 0.6); owl.position.copy(p0.clone().lerp(p1, ease(k))); owl.lookAt(p1.clone().add(V3(0, -0.5, 0))); owl.userData.wings.forEach((w, i) => { w.rotation.z = (i ? -1 : 1) * Math.sin(t * 14) * 0.9; });
        crows.forEach((c, i) => { const sc = u > 0.7 ? ease(prog(u, 0.7, 1)) : 0; c.position.y += sc * 0.02 * (1 + hash(i)); c.userData.wings.forEach((w, j) => { w.rotation.z = sc ? (j ? -1 : 1) * Math.sin(t * 20 + i) * 0.9 : 0; }); });
        if (u < 0.6) C.cam(V3(1.6, 1.3, OWLT.z + 5.0), V3(OWLT.x + 0.6, lerp(3.4, 4.1, u), OWLT.z + 0.3), { fov: 42 }); else camFace(ASH, 1.1, 0.5, -0.15, { dy: 0.1, aper: 0.012 }); },
      raid(t, u) { lights('night'); campL.intensity = 6 + 2 * Math.sin(t * 9); const p0 = V3(CAMP.x - 7, 0, CAMP.z + 4), p1 = V3(CAMP.x - 3.2, 0, CAMP.z + 1.2); const pp = p0.clone().lerp(p1, ease(clamp(u * 1.3)));
        place(ASH, pp.x, pp.z, Math.atan2(p1.x - p0.x, p1.z - p0.z), 0); L1(ASH, t, ov(P.sneak(t * 3.2), { face: { angry: 0.7, squint: 0.4 } })); holdSword(ASH); gemAt(ASH, gemGlow); gemGlow.scale.setScalar(0.1);
        const k = ease(u); C.cam(V3(CAMP.x + 0.3, lerp(1.3, 1.6, k), CAMP.z - 0.4), pp.clone().add(V3(0, 1.15, 0)), { fov: lerp(36, 30, k), aper: 0.006 });
        C.grade({ gain: [1.04, 0.98, 1.02] }); C.HUD = chapter('THE NIGHT RAID', 'Sauptika Parva', clamp(prog(u, 0.1, 0.22)) * (1 - prog(u, 0.8, 0.95))); },
      chase(t, u) { lights('dawn'); const R0 = V3(-15, 0, -20); place(ASH, R0.x, R0.z, -PI / 2 - 0.5, 0); const inv = u > 0.45; L1(ASH, t, inv ? ov(P.invoke, { face: { angry: 1, open: 0.4 } }) : ov(POSE.walk(t * 7), { face: { angry: 0.6 } }), { energy: 1.3 }); gemAt(ASH, gemGlow); gemGlow.scale.setScalar(0.1);
        if (inv) { const hp = handP(ASH); astraA.visible = true; astraA.position.copy(hp).add(V3(-0.1, 0.45, 0)); astraA.scale.setScalar(lerp(0.2, 0.9, ease(prog(u, 0.45, 1)))); sparkOn = 0.6; sparkC = astraA.position; }
        place(ARJ, R0.x - 8, R0.z - 5, PI / 2 + 0.6, 0); L1(ARJ, t, ov(POSE.walk(t * 7), {})); place(KRS, R0.x - 8.8, R0.z - 4.2, PI / 2 + 0.6, 0); L1(KRS, t, ov(POSE.walk(t * 7), {}));
        if (u < 0.45) C.cam(V3(R0.x + 2.5, 1.4, R0.z + 4), V3(R0.x - 3, 1.2, R0.z - 2), { fov: 42 }); else camFace(ASH, 1.9, 0.9, -0.1, { aper: 0.008, dy: 0.15 }); C.grade({ bloom: 0.35, bloomT: 1.4 }); },
      clash(t, u) { lights('dawn'); const R0 = V3(-15, 0, -20), A1 = V3(R0.x - 8, 0, R0.z - 5); place(ASH, R0.x, R0.z, -PI / 2 - 0.5, 0); L1(ASH, t, ov(P.invoke, { face: { angry: 1 } }), { energy: 1.3 }); place(ARJ, A1.x, A1.z, PI / 2 + 0.6, 0); L1(ARJ, t, ov(P.invoke, { face: { angry: 0.6 } }), { energy: 1.3 });
        const ha = handP(ASH), hb = handP(ARJ), mid = ha.clone().lerp(hb, 0.5).add(V3(0, 2.5, 0)), k = ease(clamp(u / 0.4)); astraA.visible = astraB.visible = true; astraA.position.copy(ha.clone().lerp(mid, k)); astraB.position.copy(hb.clone().lerp(mid, k)); astraA.scale.setScalar(2.2); astraB.scale.setScalar(2.2);
        blaze.visible = u > 0.35; if (blaze.visible) { const bk = ease(prog(u, 0.35, 0.8)); blaze.position.copy(mid); blaze.scale.setScalar(lerp(3, 14, bk)); sparkOn = 1; sparkC = mid; }
        C.cam(mid.clone().add(V3(9, -1.2, 12)), mid.clone().add(V3(0, -0.8, 0)), { fov: 50, shake: u > 0.35 ? 0.06 : 0.01 }); C.grade({ bloom: 0.55, bloomT: 1.1, flash: u > 0.35 ? 0.5 * Math.exp(-(u - 0.35) * 8) : 0 }); },
      recall(t, u) { lights('dawn'); const R0 = V3(-15, 0, -20), A1 = V3(R0.x - 8, 0, R0.z - 5), mid = R0.clone().lerp(A1, 0.5); place(VYA, mid.x, mid.z, PI / 2 - 0.2, 0); L1(VYA, t, ov(P.stop, { face: { brow: 0.5 } }));
        place(ARJ, A1.x, A1.z, PI / 2 + 0.6, 0); L1(ARJ, t, ov(u > 0.4 ? POSE.namaste : P.invoke, { face: { sad: 0.2 } })); place(ASH, R0.x, R0.z, -PI / 2 - 0.5, 0); L1(ASH, t, ov(P.invoke, { face: { angry: 0.8 } }));
        const hb = handP(ARJ), ha = handP(ASH); astraA.visible = true; astraA.position.copy(ha).add(V3(-0.6, 0.6, -0.3)); astraA.scale.setScalar(2.0); astraB.visible = u < 0.85; astraB.position.copy(hb.clone().add(V3(1.5, 1.6, 0.8)).lerp(hb, ease(prog(u, 0.4, 0.85)))); astraB.scale.setScalar(lerp(2.0, 0.2, ease(prog(u, 0.4, 0.85))));
        if (u < 0.4) camFace(VYA, 1.7, -0.5, 0.05, { aper: 0.01 }); else C.cam(hb.clone().add(V3(2.2, 0.6, 2.2)), hb.clone().add(V3(0.6, 0.5, 0.3)), { fov: 40, aper: 0.006 }); C.grade({ bloom: 0.4, bloomT: 1.3 }); },
      womb(t, u) { lights('dawn'); const R0 = V3(-15, 0, -20); place(ASH, R0.x, R0.z, -PI / 2 - 0.5 + lerp(0, -1.3, ease(clamp(u * 2))), 0); L1(ASH, t, ov(P.invoke, { shR: [-2.4, 0.1, -0.15], face: { angry: 1 } }), { energy: 1.2 });
        const ha = handP(ASH), k = ease(prog(u, 0.25, 1)); streak.visible = true; const far = V3(R0.x + 40, 25, R0.z + 30); streak.position.copy(ha.clone().lerp(far, k)); streak.scale.setScalar(lerp(1.5, 0.4, k)); sparkOn = 0.6; sparkC = streak.position;
        if (u < 0.5) camFace(ASH, 1.5, 0.5, -0.2, { dy: 0.1, aper: 0.01 }); else { place(UTT, 0, 8, PI + 0.4, 0); L1(UTT, t, ov(P.belly, { face: { sad: 0.4, brow: 0.6 } })); lights('night'); keyOn(UTT, 3); camFace(UTT, 1.4, 0.4, 0.0, { aper: 0.012 }); } C.grade({ bloom: 0.4, bloomT: 1.3 }); },
      curse(t, u) { lights('dawn'); const R0 = V3(-15, 0, -20); place(KRS, R0.x - 1.6, R0.z - 1.2, PI / 2 - 0.3 + PI / 2 * 0.0, 0); L1(KRS, t, ov(POSE.point, { face: { angry: 0.7 } })); place(ASH, R0.x + 0.2, R0.z, -PI / 2 - 0.4, 0); L1(ASH, t, ov(P.fists, { neck: [0.35, 0, 0], face: { sad: 0.6, angry: 0.3 } }));
        const k = ease(u); if (u < 0.6) camFace(KRS, lerp(1.6, 1.1, k), -0.45, 0.02, { aper: 0.012 }); else camFace(ASH, 1.2, 0.35, 0.05, { aper: 0.012 }); C.grade({ sat: 0.95 }); },
      gemloss(t, u) { lights('night'); campL.intensity = 4; if (u < 0.5) { place(DRP, CAMP.x - 3, CAMP.z + 2.5, -PI / 2 - 0.5, 0); L1(DRP, t, ov(P.holdGem, { face: { sad: 0.5 } })); keyOn(DRP, 3); const hp = handP(DRP, 'R').lerp(handP(DRP, 'L'), 0.5); handGem.visible = true; handGem.position.copy(hp).add(V3(0, 0.06, 0)); handGem.scale.setScalar(0.14 + 0.02 * Math.sin(t * 5)); camFace(DRP, 1.3, -0.45, 0.0, { aper: 0.012, dy: -0.2 }); }
        else { place(ASH, 0.2, -10, 0, 0); L1(ASH, t, ov(POSE.stand, { neck: [0.3, 0, 0], face: { sad: 0.9, close: 0.3 } }), { energy: 0.5 }); gemAt(ASH, wound); wound.scale.setScalar(0.09); keyOn(ASH, 3); camFace(ASH, lerp(1.3, 0.85, ease(prog(u, 0.5, 1))), 0.25, 0.08, { aper: 0.014 }); } },
      belief(t, u) { lights('night'); const z = walkRoad(ASH, t, -14, -21, u, -1, { neck: [0.2, 0, 0], face: { sad: 0.5 } }); gemAt(ASH, wound); wound.scale.setScalar(0.09); mists.forEach(s => { s.material.opacity = 0.28; });
        const k = ease(u); C.cam(V3(0.6, lerp(1.5, 2.6, k), -11 + lerp(0, 2, k)), V3(0.2, 1.2, z - 3), { fov: 40 }); },
      cta(t, u) { SH.belief(t, 1); const a = eo(clamp(u * 2.5));
        C.HUD = x => { let g = x.createLinearGradient(0, 0, 0, 800); g.addColorStop(0, `rgba(6,12,20,${0.9 * a})`); g.addColorStop(1, 'rgba(6,12,20,0)'); x.fillStyle = g; x.fillRect(0, 0, 1080, 800);
          label(x, 'MAHABHARATAM · SAUPTIKA PARVA', 540, 290, 30, '#bfeaf0', a, 'EB Garamond', '500', 5); label(x, 'Ashwatthama', 540, 380, 96, '#ffffff', a, 'EB Garamond', '500', 0, true); label(x, 'అశ్వత్థామ', 540, 470, 48, '#bfeaf0', a, 'Noto Sans Telugu', '600');
          label(x, 'FOLLOW FOR MORE STORIES', 540, 1620, 32, '#ffffff', eo(clamp((u - 0.3) * 3)), 'EB Garamond', '600', 5); }; },
    };
    const SRC = {}; for (const l of window.STB_LINES) SRC[l.id] = 'SAUPTIKA PARVA';
    const onFrame = t => { sparks.upd(t); stars.upd(t); };
    const SFX = [['wind', Bt('hook'), 0.45], ['owl', Bt('hook') + 1.2, 0.4], ['gong', F('gem', 0.2), 0.3], ['firebed', Bt('rage'), 0.45], ['owl', Bt('owl') + 0.3, 0.6], ['whoosh', F('owl', 0.35), 0.6], ['crow', F('owl', 0.72), 0.7], ['crow', F('owl', 0.8), 0.6], ['crow', F('owl', 0.88), 0.5], ['firebed', Bt('raid'), 0.4], ['sword', F('raid', 0.55), 0.5], ['hooves', Bt('chase'), 0.4], ['boom', F('clash', 0.35), 0.9], ['thunder', F('clash', 0.4), 0.5], ['wind', Bt('belief'), 0.5], ['whoosh', 0.2, 0.5], ['chime', F('who', 0.5), 0.5], ['chime', Bt('gem'), 0.4], ['bass', Bt('rage'), 0.8], ['whoosh', F('owl', 0.2), 0.6], ['thud', F('owl', 0.6), 0.5], ['rustle', Bt('raid'), 0.5],
      ['riser', F('chase', 0.3), 0.6], ['bass', F('clash', 0.35), 1.0], ['thud', F('clash', 0.4), 0.9], ['chime', F('recall', 0.5), 0.5], ['whoosh', F('womb', 0.3), 0.7], ['bass', Bt('curse'), 0.8], ['chime', Bt('belief'), 0.4], ['chime', Bt('cta'), 0.5]];
    return C.finish({ SH, SRC, SFX, onFrame });
  },
};
