// Brahma — why so few temples? REAL-HUMAN 3D look (CINEMA_KIT + MakeHuman GLB characters with life motion + lip-sync), 30 Nov 2026.
// Painted Pushkar panoramas (studio/paint/pk_day.jpg / pk_dusk.jpg, claude-drawing-skill DreamHills) + a cosmic violet void for the pillar of fire.
// Sets: Brahma on a giant lotus among the stars, the falling lotus, the turquoise lake born in the sand-gold desert, ghats + red-spired temple,
// the yagna fire with devas, Gayatri's garland, Savitri's arrival + curse, her hill temple, Shiva's endless pillar of fire, Pushkar at dusk with lamps.
// Cast: Brahma (white beard, red-gold), Savitri (red), Gayatri (yellow-green), Vishnu (blue), Shiva (ash-blue).
window.SCENE = {
  assets: ['assets/myth/brahma.glb', 'assets/myth/savitri.glb', 'assets/myth/gayatri.glb', 'assets/myth/vishnu.glb', 'assets/myth/shiva.glb'], images: ['assets/paint/pk_day.jpg', 'assets/paint/pk_dusk.jpg'], setup: { bg: 0x000000, fog: null, fov: 35, bloom: null }, lines: window.STB_LINES,
  build(K, T) {
    const C = window.CINEMA(K, T);
    const { THREE, S, PI, TAU, clamp, lerp, ease, eo, ei, prog, rng, hash, V3, Bt, Et, F, D, mat, GOLD, GOLD2, RUBY, canvasTex, softTex, shadowAll, tube, lathe, gltfChar, life, POSE, mixP, place, headPos, pts, label, flame } = C;
    const VO = t => K.voice('narrator', t);
    const ov = (a, b) => Object.assign({}, a, b, { face: Object.assign({}, a.face || {}, b.face || {}) });

    // ================================================================ painted world
    const imgTex = url => { const t = new THREE.Texture(window.IMAGES[url]); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.MirroredRepeatWrapping; t.repeat.set(2, 1); t.needsUpdate = true; t.anisotropy = 4; return t; };
    const PAINT = { day: imgTex('assets/paint/pk_day.jpg'), dusk: imgTex('assets/paint/pk_dusk.jpg') };
    const RB = 170, HB = RB * PI * 1536 / 4096, HOR = 0.66;
    const backM = new THREE.MeshBasicMaterial({ map: PAINT.day, side: THREE.BackSide, fog: false, depthWrite: false });
    const back = new THREE.Mesh(new THREE.CylinderGeometry(RB, RB, HB, 128, 1, true), backM); back.position.y = 1.2 + (HOR - 0.5) * HB; back.renderOrder = -2; S.add(back);
    const domeM = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { top: { value: new THREE.Color(0x2a7fd0) }, hor: { value: new THREE.Color(0xf6e4c0) } },
      vertexShader: `varying vec3 vD; void main(){ vD=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `uniform vec3 top, hor; varying vec3 vD; void main(){ float h=clamp(vD.y,0.,1.); gl_FragColor=vec4(mix(hor,top,pow(h,0.45)),1.); }` });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(RB + 20, 48, 24), domeM); dome.renderOrder = -3; S.add(dome);
    S.fog = new THREE.Fog(0xf6e4c0, 50, 160);
    const world = new THREE.Group(); S.add(world);    // everything on earth (hidden in the cosmic void)
    const sandTex = canvasTex(1024, 1024, (x, w, h) => { x.fillStyle = '#e2bd7a'; x.fillRect(0, 0, w, h); const r = rng(3);
      for (let i = 0; i < 140; i++) { const cx = r() * w, cy = r() * h, rr = 60 + r() * 160; const g = x.createRadialGradient(cx, cy, 0, cx, cy, rr); const c = r() < 0.5 ? '196,150,90' : '240,212,150'; g.addColorStop(0, `rgba(${c},0.4)`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.fillRect(0, 0, w, h); }
      x.strokeStyle = 'rgba(170,125,70,0.25)'; x.lineWidth = 2; for (let i = 0; i < 70; i++) { const y0 = r() * h; x.beginPath(); for (let k = 0; k <= 40; k++) { const xx = k / 40 * w; x.lineTo(xx, y0 + Math.sin(xx * 0.03 + i) * 6); } x.stroke(); } });
    sandTex.repeat.set(22, 22);
    const ground = new THREE.Mesh(new THREE.CircleGeometry(RB - 5, 96), new THREE.MeshStandardMaterial({ map: sandTex, roughness: 1 })); ground.rotation.x = -PI / 2; ground.receiveShadow = true; world.add(ground);
    // desert shrubs
    { const n = 500, g = new THREE.IcosahedronGeometry(0.35, 0); const im = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, flatShading: true }), n); const r = rng(9), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
      for (let i = 0; i < n; i++) { const a = r() * TAU, d = 14 + r() * 60; q.setFromEuler(new THREE.Euler(r(), r(), r())); const s = 0.4 + r() * 0.9; m4.compose(V3(Math.cos(a) * d, 0.1, -8 + Math.sin(a) * d), q, V3(s, s * 0.7, s)); im.setMatrixAt(i, m4); im.setColorAt(i, c.setHSL(0.2 + r() * 0.08, 0.35, 0.32 + r() * 0.12)); }
      world.add(im); }
    // the lake (grows in the 'lake' shot)
    const LAKE = V3(0, 0.025, -9), LAKER = 7.5;
    const lakeM = new THREE.MeshPhysicalMaterial({ color: 0x2ab7c0, roughness: 0.06, metalness: 0.1, clearcoat: 1, transparent: true, opacity: 0.92 });
    const lake = new THREE.Mesh(new THREE.CircleGeometry(1, 96), lakeM); lake.rotation.x = -PI / 2; lake.position.copy(LAKE); world.add(lake);
    const shore = new THREE.Mesh(new THREE.RingGeometry(1, 1.12, 96), new THREE.MeshStandardMaterial({ color: 0xc9a46a, roughness: 0.9 })); shore.rotation.x = -PI / 2; shore.position.copy(LAKE).setY(0.02); world.add(shore);
    const setLake = k => { const r = Math.max(0.01, LAKER * k); lake.scale.set(r, r, 1); shore.scale.set(r, r, 1); };
    // ghats (stone steps on the near arc), little shrines with red spires, the Brahma temple
    const town = new THREE.Group(); world.add(town);
    const stoneM = mat(0xe8d8bc, { roughness: 0.85 }), redSp = mat(0xc8302a, { roughness: 0.55 }), whiteM = mat(0xf4efe6, { roughness: 0.7 });
    for (let k = 0; k < 4; k++) { const g = new THREE.Mesh(new THREE.CylinderGeometry(LAKER + 0.5 + k * 0.5, LAKER + 0.5 + k * 0.5, 0.15 + k * 0.15, 96, 1, true, PI * 0.15, PI * 0.7), stoneM); g.material.side = THREE.DoubleSide; g.position.copy(LAKE).setY((0.15 + k * 0.15) / 2); g.rotation.y = 0; town.add(g);
      const top = new THREE.Mesh(new THREE.RingGeometry(LAKER + 0.5 + k * 0.5, LAKER + 1.0 + k * 0.5, 96, 1, PI * 0.15 - PI / 2, PI * 0.7), stoneM); top.rotation.x = -PI / 2; top.rotation.z = 0; top.position.copy(LAKE).setY(0.15 + k * 0.15); town.add(top); }
    const shikhara = (h, col) => lathe([[0.5, 0], [0.48, h * 0.3], [0.4, h * 0.6], [0.25, h * 0.85], [0.08, h], [0, h * 1.02]], 8);
    function shrine(x, z, s = 1, big = false) { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); town.add(g);
      const base = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.2, 1.4), whiteM); base.position.y = 0.6; g.add(base); const pl = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.15, 1.6), stoneM); pl.position.y = 1.25; g.add(pl);
      const sp = new THREE.Mesh(shikhara(big ? 3.2 : 1.8), redSp); sp.position.y = 1.32; sp.scale.set(1.3, 1, 1.3); g.add(sp); const k = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8), GOLD); k.position.y = 1.32 + (big ? 3.3 : 1.86); g.add(k);
      const door = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.75), mat(0x3a1a10)); door.position.set(0, 0.4, 0.71); g.add(door);
      if (big) { const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.4, 6), mat(0x6a4a2a)); pole.position.y = 5.2; g.add(pole); const fl = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.4), mat(0xff7a1a, { side: THREE.DoubleSide })); fl.position.set(0.35, 5.7, 0); g.add(fl); }
      shadowAll(g); return g; }
    const TEMPLE = V3(7.5, 0, -15.5); shrine(TEMPLE.x, TEMPLE.z, 1.6, true);
    { const r = rng(12); for (let i = 0; i < 9; i++) { const a = PI * 0.95 + i / 8 * PI * 1.1; shrine(LAKE.x + Math.cos(a) * (LAKER + 3.5 + r() * 1.5), LAKE.z + Math.sin(a) * (LAKER + 3.5 + r() * 1.5), 0.7 + r() * 0.4); } }
    // Savitri's hill with its small temple far away
    const HILL = V3(-30, 0, -46); { const hl = new THREE.Mesh(new THREE.SphereGeometry(14, 40, 20, 0, TAU, 0, PI / 2), new THREE.MeshStandardMaterial({ color: 0xb48a5a, roughness: 1, flatShading: true })); hl.scale.set(1, 0.75, 1); hl.position.copy(HILL); world.add(hl);
      const st = shrine(0, 0, 1.3); town.remove(st); st.position.set(HILL.x, 10.4, HILL.z); world.add(st); }
    // yagna: brick kund + fire, mats, devas
    const YK = V3(0, 0, -1.2), yag = new THREE.Group(); world.add(yag);
    { const brick = mat(0xa8482a, { roughness: 0.9 }); for (let k = 0; k < 3; k++) { const b = new THREE.Mesh(new THREE.BoxGeometry(1.2 - k * 0.2, 0.12, 1.2 - k * 0.2), brick); b.position.set(YK.x, 0.06 + k * 0.12, YK.z); yag.add(b); }
      for (let i = 0; i < 6; i++) flame(yag, YK.x + (hash(i) - 0.5) * 0.4, 0.36, YK.z + (hash(i + 3) - 0.5) * 0.4, 0.5, 1.0 + hash(i + 5) * 0.4);
      const matM = mat(0xb8202a, { roughness: 0.8 }); for (const x of [-0.55, 0.55]) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.04, 0.95), matM); m.position.set(YK.x + x, 0.02, YK.z - 1.4); yag.add(m); } }
    const fireL = new THREE.PointLight(0xff9a40, 0, 8, 1.5); fireL.position.set(YK.x, 0.9, YK.z); S.add(fireL);
    // the crowd of devas/sages around the yagna (instanced: robe, head, bun/crown)
    { const parts = []; const ad = (g, col) => { C.paint(g, () => new THREE.Color(col)); parts.push(g); };
      const b = new THREE.CapsuleGeometry(0.22, 0.8, 4, 8); b.translate(0, 0.85, 0); ad(b, 0xf0a030); const hd = new THREE.SphereGeometry(0.13, 10, 8); hd.translate(0, 1.55, 0); ad(hd, 0xb07a50); const cr = new THREE.ConeGeometry(0.1, 0.22, 8); cr.translate(0, 1.75, 0); ad(cr, 0xf2c040);
      const geo = C.merge(parts), n = 220, im = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 }), n); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), r = rng(5), c = new THREE.Color();
      for (let i = 0; i < n; i++) { const row = Math.floor(i / 44), a = PI * 0.12 + (i % 44) / 43 * PI * 0.76; const R = 4.2 + row * 0.75; const x = YK.x + Math.cos(a) * R * 1.1, z = YK.z + Math.sin(a) * R * 0.9; q.setFromEuler(new THREE.Euler(0, Math.atan2(YK.x - x, YK.z - z), 0)); m4.compose(V3(x, 0, z), q, V3(1, 0.95 + r() * 0.1, 1)); im.setMatrixAt(i, m4); im.setColorAt(i, c.setHSL([0.08, 0.0, 0.13, 0.55][i % 4], 0.6, 0.8)); }
      yag.add(im); }
    // lotus (Brahma's flower) + the falling ketaki flower + garland
    const pinkM = new THREE.MeshPhysicalMaterial({ color: 0xff8ab8, roughness: 0.4, sheen: 0.6, sheenColor: new THREE.Color(0xffd0e0), side: THREE.DoubleSide, emissive: new THREE.Color(0x401020) });
    function lotus(s = 1) { const g = new THREE.Group(); for (let ring = 0; ring < 3; ring++) for (let i = 0; i < 8; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 8, 0, PI, 0, PI), pinkM); p.scale.set(0.35, 0.12, 1); p.position.y = 0.05 + ring * 0.08; const a = i / 8 * TAU + ring * 0.4; p.rotation.set(-0.5 - ring * 0.35, a, 0); p.translateZ(0.45 - ring * 0.1); g.add(p); }
      const c = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.12, 16), mat(0xffd040, { emissive: new THREE.Color(0x604000) })); c.position.y = 0.2; g.add(c); g.scale.setScalar(s); return g; }
    const bigLotus = lotus(1.7); S.add(bigLotus); C.hideable(bigLotus);
    const smallLotus = lotus(0.28); S.add(smallLotus); C.hideable(smallLotus);
    const ketaki = (() => { const g = new THREE.Group(); for (let i = 0; i < 7; i++) { const p = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.32, 6), mat(0xfff6d8, { emissive: new THREE.Color(0x302a10) })); p.rotation.z = (i - 3) * 0.22; p.position.y = 0.14; g.add(p); } const st = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.3, 6), mat(0x4a8a3a)); st.position.y = -0.1; g.add(st); S.add(g); C.hideable(g); return g; })();
    const garland = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.035, 8, 32), mat(0xffa010, { roughness: 0.9 })); S.add(garland); C.hideable(garland);
    // cosmic void: stars, nebula glows, the pillar of fire
    let starsOn = 0; const stars = pts(700, new THREE.Color(2, 2, 2.4), (i, t) => { if (!starsOn) return [0, -99, 0, 0, 0]; const a = hash(i) * TAU, e = -0.6 + hash(i + 1) * 2.0; return [Math.cos(a) * Math.cos(e) * 150, 10 + Math.sin(e) * 150, Math.sin(a) * Math.cos(e) * 150, 0.5 + hash(i + 2) * 0.9, starsOn * (0.55 + 0.45 * Math.sin(t * 3 + i))]; });
    const nebula = [0, 1, 2, 3].map(i => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: new THREE.Color([0.9, 0.3, 0.6, 0.4][i], [0.3, 0.2, 0.4, 0.3][i], [1.2, 1.0, 0.9, 1.3][i]), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false }));
      s.position.set([-40, 50, -10, 30][i], [30, 10, 60, -20][i], -120); s.scale.set(120, 90, 1); S.add(s); C.hideable(s); return s; });
    const PILLAR = V3(0, 0, -6), pil = new THREE.Group(); pil.position.copy(PILLAR); S.add(pil); C.hideable(pil);
    { const core = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 400, 32, 1, true), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 0.85, 0.28), fog: false })); pil.add(core);
      for (let i = 0; i < 40; i++) { const y = -40 + i * 2.2, a = hash(i) * TAU; const f = flame(pil, Math.cos(a) * 1.6, y, Math.sin(a) * 1.6, 1.1, 2.6, 0xffc060, 0xff3a08); f.material.uniforms.power.value = 0.5; } }
    let embersOn = 0; const embers = pts(300, new THREE.Color(3, 1.6, 0.5), (i, t) => { if (!embersOn) return [0, -99, 0, 0, 0]; const ph = (t * 0.25 + hash(i)) % 1, a = hash(i + 1) * TAU, r = 2 + hash(i + 2) * 5;
      return [PILLAR.x + Math.cos(a + t * 0.2) * r, -10 + ph * 40, PILLAR.z + Math.sin(a + t * 0.2) * r, 0.05 + hash(i + 3) * 0.08, embersOn * Math.sin(ph * PI)]; });
    // floating lamps on the lake at dusk
    const lampG = new THREE.Group(); world.add(lampG); C.hideable(lampG);
    { const leaf = mat(0x3a7a3a, { roughness: 0.8 }); for (let i = 0; i < 60; i++) { const a = hash(i) * TAU, r = Math.sqrt(hash(i + 7)) * (LAKER - 0.6); const x = LAKE.x + Math.cos(a) * r, z = LAKE.z + Math.sin(a) * r; const d = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.08, 0.04, 10), leaf); d.position.set(x, 0.05, z); lampG.add(d); flame(lampG, x, 0.07, z, 0.1, 0.22, 0xfff0a0, 0xff6a10); } }
    let motesOn = 0, motesC = V3(0, 0, 0); const motes = pts(200, new THREE.Color(3, 2.2, 0.9), (i, t) => { if (!motesOn) return [0, -99, 0, 0, 0]; const lf = 3 + hash(i) * 2, ph = ((t + hash(i + 1) * lf) % lf) / lf;
      return [motesC.x + (hash(i + 2) - 0.5) * 4, motesC.y + ph * 4, motesC.z + (hash(i + 3) - 0.5) * 4, 0.03 + hash(i + 4) * 0.04, motesOn * Math.sin(ph * PI)]; });
    const flash = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: new THREE.Color(3, 3.4, 3.6), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); S.add(flash); C.hideable(flash);
    const clouds = []; { const r = rng(31); for (let i = 0; i < 26; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: 0xffffff, transparent: true, opacity: 0.8, depthWrite: false, fog: false })); s.position.set((r() - 0.5) * 40, 24 + r() * 6, -6 + (r() - 0.5) * 30); s.scale.set(8 + r() * 8, 4 + r() * 3, 1); S.add(s); C.hideable(s); clouds.push(s); } }

    // ================================================================ cast
    const BRA = gltfChar('assets/myth/brahma.glb', { seed: 1.1, blinkEvery: 4 }), SAV = gltfChar('assets/myth/savitri.glb', { seed: 2.7 }), GAY = gltfChar('assets/myth/gayatri.glb', { seed: 4.4 }), VIS = gltfChar('assets/myth/vishnu.glb', { seed: 5.9 }), SHI = gltfChar('assets/myth/shiva.glb', { seed: 8.1 });
    const TALK = { curse: [SAV, 0.08, 1], lie: [BRA, 0.0, 0.55], shiva: [SHI, 0.0, 1] };
    const TALKING = (M, t) => { for (const l of window.STB_LINES) { const tk = TALK[l.id]; if (!tk || tk[0] !== M) continue; const a = Bt(l.id), b = Et(l.id), u = (t - a) / (b - a); if (u >= tk[1] && u < tk[2]) return VO(t); } return 0; };
    const L1 = (M, t, p, o = {}) => M.apply(life(M, t, p, Object.assign({ talk: TALKING(M, t), gesture: TALKING(M, t) ? 0.7 : 0 }, o)), t);
    const SIT = -0.5;   // root drop for cross-legged sitting
    const P = { sit: ov(POSE.crossleg, {}), sitPray: ov(POSE.crossleg, { shL: [-0.35, 0, 0.35], shR: [-0.35, 0, -0.35], elL: [-1.7, -0.5, 0], elR: [-1.7, 0.5, 0], wrL: [0.2, 0, -0.2], wrR: [0.2, 0, 0.2], curlL: 0.05, curlR: 0.05 }),
      sitOffer: ov(POSE.crossleg, { shR: [-0.9, 0, -0.2], elR: [-0.6, 0, 0], curlR: 0.5, shL: [-0.3, 0, 0.2], elL: [-1.2, 0, 0] }),
      holdUp: { shR: [-1.2, 0, -0.3], elR: [-1.0, 0, 0], curlR: 0.9, shL: [0.05, 0, 0.15], elL: [-0.3, 0, 0] },
      shock: { shL: [-0.6, 0, 0.3], shR: [-0.6, 0, -0.3], elL: [-1.6, 0, 0], elR: [-1.6, 0, 0], curlL: 0.1, curlR: 0.1, chest: [-0.08, 0, 0], neck: [-0.08, 0, 0] },
      fly: { shL: [-0.2, 0, 0.5], shR: [-0.2, 0, -0.5], elL: [-0.3, 0, 0], elR: [-0.3, 0, 0], hipL: [-0.1, 0, 0], hipR: [0.15, 0, 0], knR: [0.4, 0, 0] },
      dive: { shL: [-2.6, 0, 0.2], shR: [-2.6, 0, -0.2], elL: [-0.1, 0, 0], elR: [-0.1, 0, 0] } };
    const handPos = (M, s = 'R') => { M.root.updateMatrixWorld(true); return M.hands[s].wr.getWorldPosition(V3(0, 0, 0)); };
    // ================================================================ lights
    const sun = new THREE.DirectionalLight(0xfff2dc, 3.2); sun.position.set(30, 40, 25); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 10, far: 120 }); sun.shadow.bias = -0.0005; S.add(sun); S.add(sun.target); sun.target.position.set(0, 0, -3);
    const hemi = new THREE.HemisphereLight(0xdfeaff, 0xc8a070, 1.0); S.add(hemi); const rim = new THREE.PointLight(0xff9a40, 0, 30, 1.2); rim.position.set(0, 2, -4); S.add(rim);
    C.setEnv(d => [0.5 + d.y * 0.2, 0.48 + d.y * 0.25, 0.5 + d.y * 0.4]); const ENV_DAY = S.environment; C.setEnv(d => [0.18 + d.y * 0.1, 0.1 + d.y * 0.08, 0.25 + d.y * 0.2]); const ENV_VOID = S.environment; S.environment = ENV_DAY;
    const lights = (o = {}) => { const m = o.mode || 'day'; const cos = m === 'void', dk = m === 'dusk'; world.visible = !cos; back.visible = !cos; backM.map = dk ? PAINT.dusk : PAINT.day; backM.needsUpdate = true;
      domeM.uniforms.top.value.set(cos ? 0x0a0620 : dk ? 0x2a2a78 : 0x2a7fd0); domeM.uniforms.hor.value.set(cos ? 0x2a1240 : dk ? 0xffb090 : 0xf6e4c0); S.environment = cos ? ENV_VOID : ENV_DAY;
      sun.color.set(cos ? 0xffb070 : dk ? 0xff9a6a : 0xfff2dc); sun.intensity = o.sun ?? (cos ? 2.0 : dk ? 2.2 : 3.2); sun.position.set(cos ? 6 : dk ? 20 : 30, cos ? 8 : dk ? 10 : 40, cos ? 22 : dk ? -50 : 25);
      hemi.color.set(cos ? 0x6a4aa8 : dk ? 0xd8a0c8 : 0xdfeaff); hemi.groundColor.set(cos ? 0x200a20 : 0xc8a070); hemi.intensity = o.hemi ?? (cos ? 0.6 : dk ? 0.8 : 1.0); S.fog.color.set(cos ? 0x0a0620 : dk ? 0xe8a0a0 : 0xf6e4c0); S.fog.near = cos ? 300 : 50; S.fog.far = cos ? 600 : 160;
      starsOn = cos ? 1 : 0; nebula.forEach(n => { n.visible = cos; }); embersOn = 0; motesOn = 0; fireL.intensity = 0; rim.intensity = cos ? 40 : 0; town.visible = true; yag.visible = true; setLake(1);
      if (cos) C.grade({ exposure: 0.95, sat: 1.1 }); else if (dk) C.grade({ gain: [1.05, 0.98, 1.0] }); };
    const titleHUD = (title, sub, a) => x => { label(x, title, 540, 300, 86, '#ffffff', a, 'EB Garamond', '600', 4); label(x, sub, 540, 378, 30, '#f2d79a', a, 'EB Garamond', '500', 5); x.save(); x.globalAlpha = a * 0.8; x.fillStyle = '#e8c46a'; x.fillRect(470, 336, 140, 2); x.restore(); };
    const chapter = (s1, s2, a) => x => { label(x, s1, 540, 236, 30, '#f2d79a', a, 'EB Garamond', '600', 6); label(x, s2, 540, 278, 26, '#ffffff', a * 0.85, 'EB Garamond', '400', 1, true); };
    const camFace = (M, dist, side, up, o = {}) => { const h = headPos(M), ry = M.root.rotation.y, f = V3(Math.sin(ry), 0, Math.cos(ry)), sd = V3(Math.cos(ry), 0, -Math.sin(ry)); C.cam(h.clone().addScaledVector(f, dist).addScaledVector(sd, side).add(V3(0, up, 0)), h.clone().add(V3(0, o.dy ?? -0.05, 0)), Object.assign({ fov: 30, aper: 0.012 }, o)); return h; };
    // blocking at the yagna: Brahma sits facing the fire (+z), the empty wife's seat to his left
    const SEAT_B = V3(YK.x - 0.55, 0, YK.z - 1.4), SEAT_W = V3(YK.x + 0.55, 0, YK.z - 1.4);
    const brahmaAtYagna = (t, p = P.sitOffer, f = {}) => { place(BRA, SEAT_B.x, SEAT_B.z, 0, SIT); L1(BRA, t, ov(p, { face: f })); };
    const devas = t => { place(VIS, YK.x - 2.4, YK.z + 0.6, PI / 2 + 0.5, 0); L1(VIS, t, ov(POSE.stand, { face: { smile: 0.2 } })); place(SHI, YK.x + 2.5, YK.z + 0.7, -PI / 2 - 0.5, 0); L1(SHI, t, ov(POSE.stand, {})); };
    const cosmicBrahma = (t, y = 30, p = POSE.namaste) => { bigLotus.visible = true; bigLotus.position.set(0, y, -6); place(BRA, 0, -6, 0, y + SIT + 0.38); L1(BRA, t, ov(P.sit, p)); };

    // ================================================================ shots
    const SH = {
      hook(t, u) { lights({ mode: 'void' }); cosmicBrahma(t, 0, ov(P.sit, { shR: [-0.9, 0, -0.2], elR: [-0.9, 0, 0], curlR: 0.2, face: { smile: 0.15 } })); const k = ease(u), h = headPos(BRA);
        C.cam(h.clone().add(V3(lerp(1.4, 0.7, k), lerp(-0.4, -0.05, k), lerp(3.4, 1.6, k))), h.clone().add(V3(0, lerp(-0.4, -0.05, k), 0)), { fov: 34, aper: 0.006 }); C.grade({ bloom: 0.3, bloomT: 1.5 });
        C.HUD = titleHUD('BRAHMA', 'THE CREATOR WITH ONE TEMPLE', clamp(prog(t, 0.4, 1.0)) * (1 - prog(t, 2.6, 3.2))); },
      lotus(t, u) { lights({ mode: 'day' }); clouds.forEach(c => { c.visible = true; }); setLake(0); town.visible = false; yag.visible = false; cosmicBrahma(t, 30, ov(P.sit, { shR: [-1.1, 0, -0.4], elR: [-0.2, 0, 0], curlR: lerp(0.9, 0.1, clamp(u * 4)), face: { smile: 0.2 } }));
        const hp = handPos(BRA), fallK = clamp((u - 0.25) / 0.75); smallLotus.visible = true; smallLotus.position.copy(hp.clone().lerp(V3(0, 0.1, LAKE.z), ei(fallK))); smallLotus.rotation.set(t * 1.3, t * 0.7, 0);
        if (u < 0.3) C.cam(hp.clone().add(V3(1.5, 0.5, 2.0)), hp.clone().add(V3(0, -0.3, 0)), { fov: 36, aper: 0.006 }); else C.cam(smallLotus.position.clone().add(V3(2.2, 1.4, 3.4)), smallLotus.position.clone(), { fov: 40 }); },
      lake(t, u, s) { lights({ mode: 'day' }); town.visible = false; yag.visible = false; const lt = t - s.t0, k = ease(clamp((lt - 0.25) / 2.2)); setLake(k); smallLotus.visible = true; smallLotus.position.copy(LAKE).setY(0.08 + 0.02 * Math.sin(t * 2)); smallLotus.rotation.set(0, t * 0.2, 0);
        flash.visible = lt < 0.9; if (flash.visible) { flash.position.copy(LAKE).setY(0.3); const f = 5 * Math.exp(-lt * 3); flash.scale.set(f, f, 1); }
        const kk = ease(u); C.cam(V3(lerp(3, 10, kk), lerp(2.5, 9, kk), LAKE.z + lerp(4, 13, kk)), LAKE.clone().add(V3(0, 0, -1)), { fov: 40 }); C.HUD = chapter('PUSHKAR', 'Rajasthan', clamp(prog(u, 0.45, 0.6)) * (1 - prog(u, 0.9, 1))); },
      yagna(t, u) { lights({ mode: 'day' }); fireL.intensity = 4; brahmaAtYagna(t, P.sitOffer, { smile: 0.2 }); devas(t); const k = ease(u);
        C.cam(V3(YK.x + lerp(2.9, 2.3, k), lerp(2.6, 1.9, k), YK.z + lerp(2.9, 2.2, k)), V3(YK.x - 0.3, 0.7, YK.z - 0.8), { fov: 42, aper: 0.003 }); },
      late(t, u) { lights({ mode: 'day', sun: 3.0 }); fireL.intensity = 4; brahmaAtYagna(t, P.sitPray, { brow: 0.5, sad: 0.3, look: [0.4, 0] }); devas(t); const h = headPos(BRA);
        if (u < 0.5) camFace(BRA, 1.2, -0.45, 0.02, { aper: 0.012 }); else C.cam(SEAT_W.clone().add(V3(0.9, 0.9, 1.6)), SEAT_W.clone().add(V3(-0.3, 0.35, 0)), { fov: 34, aper: 0.01 }); },
      time(t, u) { lights({ mode: 'day' }); fireL.intensity = 4; devas(t); const k = ease(clamp(u / 0.55)), sitK = ease(prog(u, 0.55, 0.75));
        brahmaAtYagna(t, P.sitPray, { smile: 0.15 }); const gx = lerp(SEAT_W.x + 3.0, SEAT_W.x, k), gz = lerp(SEAT_W.z + 1.2, SEAT_W.z, k);
        place(GAY, gx, gz, u < 0.55 ? -PI / 2 - 0.3 : lerp(-PI / 2, 0, sitK), lerp(0, SIT, sitK)); L1(GAY, t, u < 0.55 ? ov(POSE.walk(t * 5), { face: { smile: 0.3 } }) : ov(mixP(POSE.namaste, P.sitPray, sitK), { face: { smile: 0.3 } }));
        garland.visible = u > 0.75; if (garland.visible) { BRA.root.updateMatrixWorld(true); const n = BRA.B.neck_01.getWorldPosition(V3(0, 0, 0)); garland.position.copy(n).add(V3(0, -0.12, 0.06)); garland.rotation.set(PI / 2 - 0.4, 0, 0); garland.scale.set(1.0, 1.25, 1); }
        C.cam(V3(YK.x + 1.0, 1.5, YK.z + 2.4), V3(lerp(SEAT_W.x + 1.4, (SEAT_B.x + SEAT_W.x) / 2, k), 0.8, YK.z - 1.4), { fov: 40, aper: 0.004 }); },
      arrive(t, u) { lights({ mode: 'day', sun: 2.8 }); fireL.intensity = 4; devas(t); brahmaAtYagna(t, P.sitOffer, { smile: 0.1 }); garland.visible = true; { BRA.root.updateMatrixWorld(true); const n = BRA.B.neck_01.getWorldPosition(V3(0, 0, 0)); garland.position.copy(n).add(V3(0, -0.12, 0.06)); garland.rotation.set(PI / 2 - 0.4, 0, 0); garland.scale.set(1.0, 1.25, 1); }
        place(GAY, SEAT_W.x, SEAT_W.z, 0, SIT); L1(GAY, t, ov(P.sitOffer, { face: { smile: 0.2 } }));
        const wk = clamp(u / 0.5), stopK = ease(prog(u, 0.45, 0.6)); place(SAV, YK.x + lerp(4.5, 2.2, ease(wk)), YK.z - 3.2, -PI / 2 + 0.6, 0); L1(SAV, t, mixP(ov(POSE.walk(t * 5), { face: { smile: 0.25 } }), ov(P.shock, { face: { open: 0.5, brow: 1, sad: 0.2 } }), stopK));
        if (u < 0.55) C.cam(V3(YK.x + 0.8, 1.4, YK.z - 0.4), V3(YK.x + 2.8, 1.3, YK.z - 3.2), { fov: 34, aper: 0.006 }); else camFace(SAV, lerp(1.4, 1.0, ease(prog(u, 0.55, 1))), 0.35, 0.02, { aper: 0.014 }); },
      curse(t, u) { lights({ mode: 'dusk', sun: 2.4 }); fireL.intensity = 5; devas(t); brahmaAtYagna(t, ov(P.sitPray, { neck: [0.25, 0, 0] }), { sad: 0.6, brow: 0.5 }); place(GAY, SEAT_W.x, SEAT_W.z, 0, SIT); L1(GAY, t, ov(P.sitPray, { neck: [0.3, 0, 0], face: { sad: 0.5 } }));
        place(SAV, YK.x + 2.2, YK.z - 3.2, -PI / 2 + 0.6, 0); L1(SAV, t, ov(POSE.point, { face: { angry: 0.9, brow: -0.2 } })); const k = ease(u);
        camFace(SAV, lerp(1.6, 1.05, k), -0.35, -0.02, { aper: 0.014, fov: 32 }); C.grade({ sat: 1.12, gain: [1.1, 0.95, 0.95] }); motesOn = 0; },
      hill(t, u) { lights({ mode: 'dusk' }); const k = ease(u); const p0 = V3(HILL.x + 12, 0, HILL.z + 22), p1 = V3(HILL.x + 9, 0, HILL.z + 15); const pp = p0.clone().lerp(p1, u);
        place(SAV, pp.x, pp.z, Math.atan2(p1.x - p0.x, p1.z - p0.z), 0); L1(SAV, t, ov(POSE.walk(t * 4.5), { face: { sad: 0.4 } }));
        C.cam(pp.clone().add(V3(lerp(1.0, 1.4, k), lerp(1.0, 1.3, k), lerp(2.4, 3.2, k))), pp.clone().lerp(V3(HILL.x, 10, HILL.z), lerp(0.03, 0.2, k)).add(V3(0, 1.1, 0)), { fov: 44 }); },
      pillar(t, u) { lights({ mode: 'void' }); pil.visible = true; embersOn = 1; const k = ease(u);
        place(BRA, -1.4, 3.0, PI + 0.3, 0); L1(BRA, t, ov(P.shock, { face: { open: 0.3, brow: 1 } })); place(VIS, 1.4, 3.0, PI - 0.3, 0); L1(VIS, t, ov(P.shock, { face: { open: 0.2, brow: 0.8 } }));
        C.cam(V3(lerp(0.6, 0, k), lerp(1.2, 0.6, k), lerp(9, 7.5, k)), V3(0, lerp(2, 14, k), -6), { fov: lerp(46, 58, k) }); C.grade({ bloom: 0.45, bloomT: 1.4 }); },
      race(t, u) { lights({ mode: 'void' }); pil.visible = true; embersOn = 1; const k = ease(u);
        place(BRA, -2.6, -4.2, PI / 2, lerp(1, 30, ei(k))); L1(BRA, t, ov(P.fly, { face: { brow: 0.6 } })); place(VIS, 2.6, -4.2, -PI / 2, lerp(1, -28, ei(k))); VIS.root.rotation.x = PI * 0.95; L1(VIS, t, ov(P.dive, { face: { brow: 0.6 } }));
        const by = BRA.root.position.y; C.cam(V3(lerp(-5, -7, k), lerp(2, by + 1.5, k * 0.8), lerp(3, 4, k)), V3(-1, lerp(1, by * 0.85 + 1, k), -5), { fov: 48 }); C.grade({ bloom: 0.4, bloomT: 1.4 }); },
      lie(t, u) { lights({ mode: 'void' }); pil.visible = true; embersOn = 1; place(BRA, -2.2, -2.5, PI / 2 + 0.6, 0); L1(BRA, t, ov(P.holdUp, { face: { smile: u < 0.55 ? 0.35 : 0.1 } }));
        const hp = handPos(BRA); ketaki.visible = true; const fk = ease(clamp(u * 3)); ketaki.position.copy(V3(hp.x, hp.y + 4 * (1 - fk), hp.z).add(V3(0, 0.12, 0))); ketaki.rotation.set(0, t, 0.2);
        if (u < 0.55) camFace(BRA, 1.35, 0.5, 0.05, { aper: 0.012 }); else C.cam(hp.clone().add(V3(0.6, 0.1, 0.8)), hp.clone().add(V3(0, 0.15, 0)), { fov: 30, aper: 0.016 }); C.grade({ bloom: 0.35, bloomT: 1.5 }); },
      shiva(t, u) { lights({ mode: 'void', sun: 2.6 }); pil.visible = true; embersOn = 1; const ek = ease(clamp(u * 3)); place(SHI, 0, -6 + lerp(0, 2.3, ek), 0, 0); L1(SHI, t, ov(POSE.point, { face: { angry: 0.9 } }));
        place(BRA, -0.9, 1.6, PI + 0.4, 0); L1(BRA, t, ov(P.shock, { neck: [0.3, 0, 0], face: { sad: 0.7, brow: 0.6 } }));
        if (u < 0.35) C.cam(V3(0.6, 1.5, 3.4), V3(0, 1.5, -4.5), { fov: 40, shake: 0.03 }); else camFace(SHI, lerp(1.7, 1.2, ease(prog(u, 0.35, 1))), 0.4, 0.0, { aper: 0.012 }); C.grade({ bloom: 0.4, bloomT: 1.3, sat: 1.15 }); },
      today(t, u) { lights({ mode: 'dusk', sun: 1.8, hemi: 0.75 }); yag.visible = false; lampG.visible = true; motesOn = 0.5; motesC = LAKE.clone(); const k = ease(u);
        C.cam(V3(LAKE.x + lerp(-3, 2, k), lerp(1.6, 3.5, k), LAKE.z + lerp(10, 12, k)), V3(lerp(2, TEMPLE.x - 1, k), lerp(1.2, 2.6, k), TEMPLE.z + 2), { fov: 42 }); C.grade({ bloom: 0.35, bloomT: 1.3 }); },
      cta(t, u) { SH.today(t, 1); const a = eo(clamp(u * 2.5));
        C.HUD = x => { let g = x.createLinearGradient(0, 0, 0, 800); g.addColorStop(0, `rgba(10,8,26,${0.9 * a})`); g.addColorStop(1, 'rgba(10,8,26,0)'); x.fillStyle = g; x.fillRect(0, 0, 1080, 800);
          label(x, 'PADMA PURANA · SHIVA PURANA', 540, 290, 30, '#f2d79a', a, 'EB Garamond', '500', 5); label(x, 'Brahma', 540, 380, 100, '#ffffff', a, 'EB Garamond', '500', 0, true); label(x, 'పుష్కర్ కథ', 540, 470, 48, '#f2d79a', a, 'Noto Sans Telugu', '600');
          label(x, 'FOLLOW FOR MORE STORIES', 540, 1620, 32, '#ffffff', eo(clamp((u - 0.3) * 3)), 'EB Garamond', '600', 5); }; },
    };
    const SRC = {}; for (const l of window.STB_LINES) SRC[l.id] = ['pillar', 'race', 'lie', 'shiva'].includes(l.id) ? 'SHIVA PURANA' : l.id === 'today' || l.id === 'cta' ? 'PUSHKAR, RAJASTHAN' : 'PADMA PURANA';
    const onFrame = t => { stars.upd(t); embers.upd(t); motes.upd(t); };
    const SFX = [['splash', Bt('lake') + 0.1, 0.7], ['water', F('lake', 0.4), 0.4], ['firebed', Bt('yagna'), 0.45], ['firebed', F('late', 0.2), 0.35], ['gong', Bt('time') + 2.5, 0.35], ['thud', Bt('curse') + 0.2, 0.5], ['rumble', F('pillar', 0.1), 0.6], ['gong', Bt('pillar') + 0.2, 0.6], ['swell', Bt('race'), 0.5], ['thunder', Bt('shiva') + 0.1, 0.55], ['water', Bt('today'), 0.35], ['whoosh', 0.2, 0.5], ['chime', F('hook', 0.3), 0.5], ['whoosh', F('lotus', 0.3), 0.6], ['bass', Bt('lake') + 0.1, 0.9], ['rustle', Bt('lake') + 0.3, 0.5], ['rustle', Bt('yagna'), 0.4], ['chime', F('time', 0.75), 0.5],
      ['bass', F('arrive', 0.5), 0.6], ['thud', Bt('curse') + 0.4, 0.7], ['riser', Bt('pillar') - 0.6, 0.6], ['bass', Bt('pillar'), 1.0], ['whoosh', Bt('race') + 0.3, 0.7], ['chime', F('lie', 0.3), 0.4], ['bass', Bt('shiva'), 1.0], ['thud', Bt('shiva') + 0.2, 0.8], ['chime', Bt('today'), 0.5], ['chime', Bt('cta'), 0.5]];
    return C.finish({ SH, SRC, SFX, onFrame });
  },
};
