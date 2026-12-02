// Gandhari — why she blindfolded herself for life. REAL-HUMAN 3D look (CINEMA_KIT + MakeHuman GLB characters with life motion + lip-sync), 30 Nov 2026.
// Painted skies: studio/paint/gd_rose.jpg (dusty-rose dawn over snowy Gandhara peaks) and kv_gold.jpg (tinted plum/ash for the war's end), DreamHills.
// Sets: Gandhara terrace with blossom trees, a Shiva shrine with lamps, the white-marble Hastinapura pavilion with marigold garlands + gold throne,
// the arched palace window through the seasons, the widows' Kurukshetra at dusk with crows + diyas, and the silk blindfold rising into a plum night.
// Cast: Gandhari (the blindfold is its own object, toggled per shot), Dhritarashtra (eyes kept closed), Bhishma, Shiva, Yudhishthira, Krishna.
window.SCENE = {
  assets: ['assets/myth/gandhari.glb', 'assets/myth/dhritarashtra.glb', 'assets/myth/bhishma.glb', 'assets/myth/shiva.glb', 'assets/myth/yudhishthira.glb', 'assets/myth/krishna.glb'],
  images: ['assets/paint/gd_rose.jpg', 'assets/paint/kv_gold.jpg'], setup: { bg: 0x000000, fog: null, fov: 35, bloom: null }, lines: window.STB_LINES,
  build(K, T) {
    const C = window.CINEMA(K, T);
    const { THREE, S, PI, TAU, clamp, lerp, ease, eo, ei, prog, rng, hash, V3, Bt, Et, F, D, mat, GOLD, GOLD2, RUBY, canvasTex, softTex, shadowAll, tube, lathe, gltfChar, life, POSE, mixP, place, headPos, pts, label, flame } = C;
    const VO = t => K.voice('narrator', t);
    const ov = (a, b) => Object.assign({}, a, b, { face: Object.assign({}, a.face || {}, b.face || {}) });

    // ================================================================ painted world
    const imgTex = url => { const t = new THREE.Texture(window.IMAGES[url]); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.MirroredRepeatWrapping; t.repeat.set(2, 1); t.needsUpdate = true; t.anisotropy = 4; return t; };
    const PAINT = { rose: imgTex('assets/paint/gd_rose.jpg'), gold: imgTex('assets/paint/kv_gold.jpg') };
    const RB = 170, HB = RB * PI * 1536 / 4096, HOR = 0.7;
    const backM = new THREE.MeshBasicMaterial({ map: PAINT.rose, side: THREE.BackSide, fog: false, depthWrite: false });
    const back = new THREE.Mesh(new THREE.CylinderGeometry(RB, RB, HB, 128, 1, true), backM); back.position.y = 1.2 + (HOR - 0.5) * HB; back.renderOrder = -2; S.add(back);
    const domeM = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { top: { value: new THREE.Color(0x4a4a98) }, hor: { value: new THREE.Color(0xfff0e0) } },
      vertexShader: `varying vec3 vD; void main(){ vD=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `uniform vec3 top, hor; varying vec3 vD; void main(){ float h=clamp(vD.y,0.,1.); gl_FragColor=vec4(mix(hor,top,pow(h,0.45)),1.); }` });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(RB + 20, 48, 24), domeM); dome.renderOrder = -3; S.add(dome);
    S.fog = new THREE.Fog(0xf0d0d8, 30, 140);
    const grassTex = canvasTex(1024, 1024, (x, w, h) => { x.fillStyle = '#8aa860'; x.fillRect(0, 0, w, h); const r = rng(5);
      for (let i = 0; i < 160; i++) { const cx = r() * w, cy = r() * h, rr = 40 + r() * 140; const g = x.createRadialGradient(cx, cy, 0, cx, cy, rr); const c = r() < 0.5 ? '110,140,70' : '170,180,110'; g.addColorStop(0, `rgba(${c},0.4)`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.fillRect(0, 0, w, h); }
      for (let i = 0; i < 8000; i++) { const px = r() * w, py = r() * h; x.strokeStyle = `rgba(${90 + r() * 60},${120 + r() * 60},${50 + r() * 30},${0.3 + r() * 0.3})`; x.lineWidth = 1 + r() * 1.5; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (r() - 0.5) * 6, py - 6 - r() * 10); x.stroke(); } });
    grassTex.repeat.set(26, 26);
    const groundM = new THREE.MeshStandardMaterial({ map: grassTex, roughness: 1 }); const ground = new THREE.Mesh(new THREE.CircleGeometry(RB - 5, 96), groundM); ground.rotation.x = -PI / 2; ground.receiveShadow = true; S.add(ground);
    // blossom trees (Gandhara garden) around the terrace
    const garden = new THREE.Group(); S.add(garden);
    { const n = 120, r = rng(7), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
      const trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.1, 0.16, 2.2, 6).translate(0, 1.1, 0), mat(0x5a3a2a, { roughness: 1 }), n);
      const crown = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1.2, 1).translate(0, 2.7, 0), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, flatShading: true }), n); let i = 0;
      for (let k = 0; k < 2000 && i < n; k++) { const a = r() * TAU, d = 9 + r() * 30; const x = Math.cos(a) * d, z = -4 + Math.sin(a) * d; if (z > 6 && Math.abs(x) < 6) continue;
        const s = 0.8 + r() * 0.6; q.setFromEuler(new THREE.Euler(0, r() * TAU, 0)); m4.compose(V3(x, 0, z), q, V3(s, s, s)); trunk.setMatrixAt(i, m4); crown.setMatrixAt(i, m4); crown.setColorAt(i, c.setHSL(0.93 + r() * 0.05, 0.6, 0.78 + r() * 0.1)); i++; }
      trunk.count = crown.count = i; trunk.castShadow = crown.castShadow = true; garden.add(trunk, crown); }
    // the marble pavilion (Hastinapura hall): floor, 8 pillars, ring beam + lattice canopy, marigold garlands, gold throne, diyas
    const hall = new THREE.Group(); S.add(hall);
    const marbleTex = canvasTex(512, 512, (x, w, h) => { x.fillStyle = '#f4eee4'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(180,170,160,0.5)'; x.lineWidth = 2; for (let i = 0; i <= 8; i++) { x.beginPath(); x.moveTo(i * w / 8, 0); x.lineTo(i * w / 8, h); x.stroke(); x.beginPath(); x.moveTo(0, i * h / 8); x.lineTo(w, i * h / 8); x.stroke(); }
      const r = rng(3); for (let i = 0; i < 40; i++) { x.strokeStyle = `rgba(160,150,170,${0.1 + r() * 0.15})`; x.beginPath(); let px = r() * w, py = r() * h; x.moveTo(px, py); for (let k = 0; k < 6; k++) { px += (r() - 0.5) * 60; py += (r() - 0.5) * 60; x.lineTo(px, py); } x.stroke(); } });
    marbleTex.repeat.set(3, 3);
    const marble = new THREE.MeshPhysicalMaterial({ map: marbleTex, roughness: 0.35, clearcoat: 0.4 }), stoneW = mat(0xf2ece2, { roughness: 0.5 });
    { const fl = new THREE.Mesh(new THREE.BoxGeometry(12, 0.3, 12), marble); fl.position.y = 0.15; fl.receiveShadow = true; hall.add(fl);
      for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + PI / 8; const x = Math.cos(a) * 4.6, z = Math.sin(a) * 4.6; const p = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 4.2, 20), stoneW); p.position.set(x, 2.4, z); hall.add(p);
        for (const y of [0.45, 4.35]) { const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.2, 20), GOLD2); cap.position.set(x, y, z); hall.add(cap); } }
      const ring = new THREE.Mesh(new THREE.TorusGeometry(4.6, 0.16, 10, 64), GOLD2); ring.rotation.x = PI / 2; ring.position.y = 4.5; hall.add(ring);
      const roof = new THREE.Mesh(lathe([[5.0, 0], [4.6, 0.4], [3.4, 1.1], [1.8, 1.7], [0.4, 2.0], [0, 2.05]], 48), mat(0xf6efe2, { roughness: 0.5, side: THREE.DoubleSide })); roof.position.y = 4.55; hall.add(roof);
      const fin = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), GOLD); fin.position.y = 6.7; hall.add(fin);
      const mg = mat(0xff9a10, { roughness: 0.9 }); for (let i = 0; i < 8; i++) { const a0 = i / 8 * TAU + PI / 8, a1 = a0 + TAU / 8; const ps = []; for (let k = 0; k <= 12; k++) { const a = lerp(a0, a1, k / 12); ps.push(V3(Math.cos(a) * 4.45, 4.1 - Math.sin(k / 12 * PI) * 0.6, Math.sin(a) * 4.45)); } hall.add(new THREE.Mesh(tube(ps, 0.05, 8, 30), mg)); }
      const th = new THREE.Group(); th.position.set(0, 0.3, -2.4); hall.add(th); const seat = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.5, 0.9), GOLD); seat.position.y = 0.25; th.add(seat); const backr = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.6, 0.15), GOLD2); backr.position.set(0, 1.1, -0.4); th.add(backr);
      const cush = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.12, 0.8), mat(0x9a1a3a, { roughness: 0.7 })); cush.position.y = 0.56; th.add(cush); const crestT = new THREE.Mesh(new THREE.CircleGeometry(0.4, 24), mat(0x9a1a3a, { side: THREE.DoubleSide })); crestT.position.set(0, 1.6, -0.31); th.add(crestT);
      shadowAll(hall); }
    const THRONE = V3(0, 0.3, -2.4);
    // Shiva shrine (Gandhara): stone linga under a small canopy, lamps
    const SHR = V3(-9, 0, -8), shrine = new THREE.Group(); shrine.position.copy(SHR); S.add(shrine);
    { const st = mat(0x6a6a72, { roughness: 0.4 }); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.8, 0.35, 24), st); b.position.y = 0.18; shrine.add(b); const yoni = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.12, 24), st); yoni.position.y = 0.42; shrine.add(yoni);
      const lg = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.4, 8, 16), mat(0x2a2a32, { roughness: 0.25 })); lg.position.y = 0.75; shrine.add(lg); const tl = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.02, 0.04), mat(0xf4f0e0)); tl.position.set(0, 0.85, 0.2); shrine.add(tl);
      for (const [x, z] of [[-1, 0.6], [1, 0.6]]) { const d = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.05, 0.05, 10), mat(0xa0502a)); d.position.set(x, 0.03, z); shrine.add(d); flame(shrine, x, 0.05, z, 0.12, 0.26, 0xfff0a0, 0xff6a10); }
      for (let i = 0; i < 4; i++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 2.4, 10), mat(0xd8c8a8)); p.position.set(i < 2 ? -1.3 : 1.3, 1.2, i % 2 ? 1.0 : -1.0); shrine.add(p); }
      const rf = new THREE.Mesh(new THREE.ConeGeometry(2.0, 1.2, 4), mat(0xb8a080)); rf.rotation.y = PI / 4; rf.position.y = 3.0; shrine.add(rf); shadowAll(shrine); }
    // palace window (seasons): a wall with an arched opening, a window seat
    const WIN = V3(9, 0, -7), winG = new THREE.Group(); winG.position.copy(WIN); S.add(winG);
    { const sh = new THREE.Shape(); sh.moveTo(-3, -0.1); sh.lineTo(3, -0.1); sh.lineTo(3, 4); sh.lineTo(-3, 4); sh.lineTo(-3, -0.1); const hole = new THREE.Path(); hole.moveTo(-1.0, 0.8); hole.lineTo(1.0, 0.8); hole.lineTo(1.0, 2.2); hole.absarc(0, 2.2, 1.0, 0, PI, false); hole.lineTo(-1.0, 0.8); sh.holes.push(hole);
      const wall = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.3, bevelEnabled: false }), mat(0x6a3a6a, { roughness: 0.8 })); wall.position.z = -0.15; winG.add(wall);
      const sill = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.1, 0.6), GOLD2); sill.position.set(0, 0.78, 0.2); winG.add(sill); const seat = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.45, 0.7), mat(0x9a1a3a)); seat.position.set(0, 0.22, 0.9); winG.add(seat); shadowAll(winG); }
    // widows' field (war): instanced white-robed mourners, crows, diyas
    const field = new THREE.Group(); S.add(field);
    { const parts = []; const ad = (g, col) => { C.paint(g, () => new THREE.Color(col)); parts.push(g); }; const b = new THREE.CylinderGeometry(0.16, 0.3, 1.3, 10); b.translate(0, 0.65, 0); ad(b, 0xf0ece4); const hd = new THREE.SphereGeometry(0.15, 10, 8); hd.translate(0, 1.45, 0); ad(hd, 0xeae4dc);
      const geo = C.merge(parts), n = 140, im = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }), n); const r = rng(55), m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
      for (let i = 0; i < n; i++) { const x = (r() - 0.5) * 30, z = -14 - r() * 20; q.setFromEuler(new THREE.Euler(0.2, r() * TAU, 0)); m4.compose(V3(x, 0, z), q, V3(1, 0.9 + r() * 0.2, 1)); im.setMatrixAt(i, m4); } field.add(im);
      for (let i = 0; i < 40; i++) { const x = (r() - 0.5) * 12, z = -6 - r() * 10; const d = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.05, 0.05, 10), mat(0xa0502a)); d.position.set(x, 0.03, z); field.add(d); flame(field, x, 0.05, z, 0.12, 0.26, 0xfff0a0, 0xff6a10); }
      const cm = mat(0x16161c); for (let i = 0; i < 18; i++) { const c = new THREE.Group(); const bb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), cm); bb.scale.set(1, 0.8, 1.5); c.add(bb); const hh = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), cm); hh.position.set(0, 0.08, 0.15); c.add(hh); c.position.set((r() - 0.5) * 14, 0.1, -5 - r() * 12); c.rotation.y = r() * TAU; field.add(c); }
      const r2 = rng(56); for (let i = 0; i < 40; i++) { const a = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.9, 6), mat(0x6a4a2a)); a.position.set((r2() - 0.5) * 20, 0.25, -4 - r2() * 20); a.rotation.set((r2() - 0.5), r2() * TAU, (r2() - 0.5)); field.add(a); } }
    // particles: petals / snow / rain for the seasons, ash for the war, the floating silk + lamps of the ending
    let fallOn = 0, fallKind = 0, fallC = V3(0, 0, 0); const fall = pts(400, new THREE.Color(1, 1, 1), (i, t) => { if (!fallOn) return [0, -99, 0, 0, 0]; const sp = fallKind === 2 ? 3 : 0.35, ph = (t * sp * 0.3 + hash(i)) % 1;
      return [fallC.x + (hash(i + 1) - 0.5) * 8 + Math.sin(t + i) * (fallKind === 2 ? 0 : 0.3), fallC.y + 5 - ph * 6, fallC.z + (hash(i + 2) - 0.5) * 5, fallKind === 2 ? 0.02 : 0.05, fallOn * (fallKind === 2 ? 0.5 : 0.9)]; }, false);
    const fallCols = [new THREE.Color(1.2, 0.6, 0.8), new THREE.Color(1.0, 1.0, 1.1), new THREE.Color(0.6, 0.7, 0.9), new THREE.Color(1.1, 0.6, 0.2), new THREE.Color(0.5, 0.48, 0.5)];
    let lampsOn = 0; const lamps = pts(160, new THREE.Color(3, 1.8, 0.6), (i, t) => { if (!lampsOn) return [0, -99, 0, 0, 0]; const ph = (t * 0.06 + hash(i)) % 1; return [(hash(i + 1) - 0.5) * 30, 1 + ph * 30, -10 - hash(i + 2) * 30, 0.15 + hash(i + 3) * 0.12, lampsOn * Math.min(1, (1 - ph) * 3)]; });
    let starsOn = 0; const stars = pts(400, new THREE.Color(2, 2, 2.4), (i, t) => { if (!starsOn) return [0, -99, 0, 0, 0]; const a = hash(i) * TAU, e = 0.25 + hash(i + 1) * 1.1; return [Math.cos(a) * Math.cos(e) * 150, Math.sin(e) * 150, Math.sin(a) * Math.cos(e) * 150, 0.4 + hash(i + 2) * 0.7, starsOn * (0.5 + 0.5 * Math.sin(t * 3 + i))]; });
    const silkGeo = new THREE.PlaneGeometry(1.4, 0.08, 30, 1), silkBase = silkGeo.attributes.position.array.slice(); const silk = new THREE.Mesh(silkGeo, new THREE.MeshStandardMaterial({ color: 0xf2ece0, roughness: 0.6, side: THREE.DoubleSide, emissive: new THREE.Color(0x3a2a20) })); S.add(silk); C.hideable(silk);
    const waveSilk = t => { const p = silkGeo.attributes.position; for (let k = 0; k < p.count; k++) { const x0 = silkBase[k * 3]; p.setZ(k, Math.sin(x0 * 4 + t * 3) * 0.12); p.setY(k, silkBase[k * 3 + 1] + Math.sin(x0 * 2.5 - t * 2) * 0.1); } p.needsUpdate = true; };
    const shivaGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: new THREE.Color(1.2, 1.6, 2.4), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); S.add(shivaGlow); C.hideable(shivaGlow);
    const toeSmoke = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: new THREE.Color(0.25, 0.1, 0.05), transparent: true, depthWrite: false, opacity: 0.8 })); S.add(toeSmoke); C.hideable(toeSmoke);
    const scroll = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.32, 10), mat(0xe8d8a8)); S.add(scroll); C.hideable(scroll);

    // ================================================================ cast
    const GAN = gltfChar('assets/myth/gandhari.glb', { seed: 1.9 }), DHR = gltfChar('assets/myth/dhritarashtra.glb', { seed: 3.1 }), BHI = gltfChar('assets/myth/bhishma.glb', { seed: 2.2, blinkEvery: 4.2 }),
      SHI = gltfChar('assets/myth/shiva.glb', { seed: 8.1 }), YUD = gltfChar('assets/myth/yudhishthira.glb', { seed: 6.4 }), KRS = gltfChar('assets/myth/krishna.glb', { seed: 5.1 });
    const BF = GAN.g.getObjectByName('blindfold'); const blind = on => { if (BF) BF.visible = on; };
    const TALK = { why: [GAN, 0, 0.62], curse: [GAN, 0.22, 1] };
    const TALKING = (M, t) => { for (const l of window.STB_LINES) { const tk = TALK[l.id]; if (!tk || tk[0] !== M) continue; const a = Bt(l.id), b = Et(l.id), u = (t - a) / (b - a); if (u >= tk[1] && u < tk[2]) return VO(t); } return 0; };
    const L1 = (M, t, p, o = {}) => M.apply(life(M, t, p, Object.assign({ talk: TALKING(M, t), gesture: TALKING(M, t) ? 0.5 : 0 }, o)), t);
    const SIT = -0.5, CHAIR = { hipL: [-1.45, 0, 0.1], hipR: [-1.45, 0, -0.1], knL: [1.45, 0, 0], knR: [1.45, 0, 0], shL: [-0.25, 0, 0.12], shR: [-0.25, 0, -0.12], elL: [-1.0, 0, 0], elR: [-1.0, 0, 0] };
    const P = { tieCloth: { shL: [-2.2, 0.4, 0.5], shR: [-2.2, -0.4, -0.5], elL: [-1.9, 0, 0], elR: [-1.9, 0, 0], curlL: 0.5, curlR: 0.5, neck: [0.05, 0, 0] },
      holdCloth: { shL: [-0.9, 0.3, 0.2], shR: [-0.9, -0.3, -0.2], elL: [-1.3, 0, 0], elR: [-1.3, 0, 0], curlL: 0.6, curlR: 0.6, neck: [0.25, 0, 0] },
      holdScroll: { shR: [-0.8, 0, -0.15], elR: [-1.0, 0, 0], curlR: 1.2, shL: [-0.3, 0, 0.12], elL: [-0.6, 0, 0] }, bowFeet: { spine: [0.5, 0, 0], chest: [0.35, 0, 0], neck: [0.2, 0, 0], shL: [-1.2, 0, 0.2], shR: [-1.2, 0, -0.2], elL: [-0.3, 0, 0], elR: [-0.3, 0, 0], hipL: [-0.4, 0, 0], hipR: [-0.4, 0, 0], knL: [0.6, 0, 0], knR: [0.6, 0, 0] },
      handHand: { shR: [-0.5, 0.3, -0.05], elR: [-0.6, 0, 0], curlR: 0.5 } };
    const handP = (M, s = 'R') => { M.root.updateMatrixWorld(true); return M.hands[s].wr.getWorldPosition(V3(0, 0, 0)); };
    // ================================================================ lights
    const sun = new THREE.DirectionalLight(0xfff0e8, 3.0); sun.position.set(-20, 30, 30); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 5, far: 120 }); sun.shadow.bias = -0.0005; S.add(sun); S.add(sun.target);
    const hemi = new THREE.HemisphereLight(0xf0d8f0, 0x7a8a5a, 1.0); S.add(hemi); const key = new THREE.PointLight(0xffd8a8, 0, 8, 1.4); S.add(key); const lampL = new THREE.PointLight(0xffa050, 0, 10, 1.5); S.add(lampL);
    C.setEnv(d => [0.52 + d.y * 0.2, 0.48 + d.y * 0.22, 0.55 + d.y * 0.4]); const ENV_DAY = S.environment; C.setEnv(d => [0.1 + d.y * 0.05, 0.07 + d.y * 0.04, 0.16 + d.y * 0.1]); const ENV_NIGHT = S.environment;
    const MODES = { rose: { p: 'rose', tint: 0xffffff, top: 0x4a4a98, hor: 0xfff0e0, sun: [0xfff0e8, 3.0, -20, 30, 30], hemi: [0xf0d8f0, 0x7a8a5a, 1.0], fog: [0xf0d0d8, 30, 140], env: 'd', g: {} },
      hall: { p: 'rose', tint: 0xfff4e8, top: 0x5a5aa8, hor: 0xffe8d0, sun: [0xffe8c8, 3.0, 25, 30, 25], hemi: [0xfff0e0, 0xb0a080, 1.05], fog: [0xf0d8d0, 35, 150], env: 'd', g: { gain: [1.04, 1.0, 0.97] } },
      ash: { p: 'gold', tint: 0xb898b0, top: 0x2a2048, hor: 0xd89a88, sun: [0xff9a7a, 2.2, -10, 10, -60], hemi: [0xb898c0, 0x4a3a30, 0.8], fog: [0x9a7a88, 15, 90], env: 'd', g: { sat: 0.85, gain: [1.0, 0.95, 1.02] } },
      night: { p: 'gold', tint: 0x3a2a5a, top: 0x0e0820, hor: 0x4a2a5a, sun: [0x9a8ac8, 0.7, 10, 20, 20], hemi: [0x5a4a8a, 0x201a20, 0.5], fog: [0x1a1028, 20, 100], env: 'n', g: { exposure: 1.12 } } };
    const lights = (m, o = {}) => { const q = MODES[m]; backM.map = PAINT[q.p]; backM.color.set(q.tint); backM.needsUpdate = true; domeM.uniforms.top.value.set(q.top); domeM.uniforms.hor.value.set(q.hor);
      sun.color.set(q.sun[0]); sun.intensity = o.sun ?? q.sun[1]; sun.position.set(q.sun[2], q.sun[3], q.sun[4]); hemi.color.set(q.hemi[0]); hemi.groundColor.set(q.hemi[1]); hemi.intensity = q.hemi[2]; S.fog.color.set(q.fog[0]); S.fog.near = q.fog[1]; S.fog.far = q.fog[2];
      S.environment = q.env === 'n' ? ENV_NIGHT : ENV_DAY; groundM.color.set(m === 'ash' ? 0x9a8a78 : m === 'night' ? 0x5a5060 : 0xffffff); key.intensity = 0; lampL.intensity = 0; fallOn = 0; lampsOn = 0; starsOn = m === 'night' ? 1 : 0;
      hall.visible = m === 'hall' || m === 'night'; garden.visible = m === 'rose' || m === 'hall'; field.visible = m === 'ash' || m === 'night'; shrine.visible = m === 'rose'; winG.visible = m === 'hall'; C.grade(q.g); };
    const keyOn = (M, i = 2.5, col = 0xffd8a8) => { const h = headPos(M); const ry = M.root.rotation.y; key.color.set(col); key.position.copy(h).add(V3(Math.sin(ry) * 1.2 + Math.cos(ry) * 0.6, 0.4, Math.cos(ry) * 1.2 - Math.sin(ry) * 0.6)); key.intensity = i; };
    const titleHUD = (title, sub, a) => x => { label(x, title, 540, 300, 86, '#ffffff', a, 'EB Garamond', '600', 4); label(x, sub, 540, 378, 30, '#f2d0e0', a, 'EB Garamond', '500', 5); x.save(); x.globalAlpha = a * 0.8; x.fillStyle = '#e8b4c8'; x.fillRect(470, 336, 140, 2); x.restore(); };
    const chapter = (s1, s2, a) => x => { label(x, s1, 540, 236, 30, '#f2d79a', a, 'EB Garamond', '600', 6); label(x, s2, 540, 278, 26, '#ffffff', a * 0.85, 'EB Garamond', '400', 1, true); };
    const camFace = (M, dist, side, up, o = {}) => { const h = headPos(M), ry = M.root.rotation.y, f = V3(Math.sin(ry), 0, Math.cos(ry)), sd = V3(Math.cos(ry), 0, -Math.sin(ry)); C.cam(h.clone().addScaledVector(f, dist).addScaledVector(sd, side).add(V3(0, up, 0)), h.clone().add(V3(0, o.dy ?? -0.05, 0)), Object.assign({ fov: 30, aper: 0.012 }, o)); return h; };
    const onThrone = (M, x, t, p = CHAIR, f = {}) => { place(M, THRONE.x + x, THRONE.z + 0.15, 0, THRONE.y + 0.12); L1(M, t, ov(Object.assign({}, CHAIR, p), { face: f })); };
    const GDN = V3(0, 0, 8);   // Gandhara garden spot (outside the hall, toward the camera side)

    // ================================================================ shots
    const SH = {
      hook(t, u) { lights('hall'); blind(true); onThrone(GAN, 0.45, t, CHAIR, { sad: 0.2 }); onThrone(DHR, -0.45, t, CHAIR, { close: 1 }); lampL.intensity = 3; lampL.position.set(0.5, 1.6, -1); keyOn(GAN, 2.5);
        const k = ease(u); camFace(GAN, lerp(2.4, 0.95, k), lerp(0.6, 0.25, k), 0.02, { aper: lerp(0.004, 0.014, k) }); C.HUD = titleHUD('GANDHARI', 'THE QUEEN WHO CHOSE THE DARK', clamp(prog(t, 0.4, 1.0)) * (1 - prog(t, 2.8, 3.4))); },
      who(t, u) { lights('rose'); blind(false); place(GAN, GDN.x, GDN.z, 0.3, 0.0); L1(GAN, t, ov(POSE.stand, { face: { smile: 0.45 } })); fallOn = 1; fallKind = 0; fall.material.uniforms.col.value.copy(fallCols[0]); fallC = GDN;
        const k = ease(u); if (u < 0.45) C.cam(V3(GDN.x + lerp(4, 3, k), lerp(1.3, 1.6, k), GDN.z + lerp(5, 4, k)), V3(GDN.x, 1.4, GDN.z), { fov: 36, aper: 0.004 }); else camFace(GAN, lerp(1.4, 1.0, k), 0.3, 0.03, { aper: 0.014 });
        C.HUD = chapter('GANDHARA', 'a princess of the mountains', clamp(prog(u, 0.08, 0.2)) * (1 - prog(u, 0.4, 0.5))); },
      boon(t, u) { lights('rose', { sun: 2.4 }); blind(false); place(GAN, SHR.x + 0.2, SHR.z + 2.0, PI, SIT); L1(GAN, t, ov(POSE.crossleg, ov(POSE.namaste, { face: { close: 0.7, smile: 0.2 } }))); const sk = ease(prog(u, 0.3, 0.7));
        place(SHI, SHR.x, SHR.z - 1.6, 0, lerp(-0.3, 0.2, sk)); L1(SHI, t, ov(POSE.bless, { face: { smile: 0.35 } })); shivaGlow.visible = sk > 0; shivaGlow.position.copy(headPos(SHI)).add(V3(0, -0.4, -0.4)); shivaGlow.scale.setScalar(3.5 * sk); shivaGlow.material.opacity = sk;
        const k = ease(u); C.cam(V3(SHR.x + lerp(1.6, 1.2, k), lerp(1.2, 1.5, k), SHR.z + lerp(4.6, 3.8, k)), V3(SHR.x, lerp(0.9, 1.6, k), SHR.z - 0.6), { fov: 38, aper: 0.004 }); C.grade({ bloom: 0.3, bloomT: 1.5 }); },
      prop(t, u) { lights('hall'); place(BHI, 1.5, 1.5, -0.4, 0); L1(BHI, t, ov(P.holdScroll, { face: { smile: 0.2 } }), { gesture: 0.4 }); scroll.visible = true; const hp = handP(BHI); scroll.position.copy(hp).add(V3(0, 0, 0.05)); scroll.rotation.set(0, 0, PI / 2);
        const k = ease(u); if (u < 0.5) C.cam(V3(lerp(-3, -2, k), 1.8, lerp(7, 6, k)), V3(1, 1.5, 0.5), { fov: 40, aper: 0.003 }); else camFace(BHI, 1.4, -0.4, 0.02, { aper: 0.012 });
        C.HUD = chapter('HASTINAPURA', 'a marriage proposal', clamp(prog(u, 0.08, 0.2)) * (1 - prog(u, 0.42, 0.5))); },
      blind(t, u) { lights('hall'); onThrone(DHR, 0, t, CHAIR, { close: 1, smile: 0.1 }); lampL.intensity = 2; lampL.position.set(0.6, 1.8, -1.2); keyOn(DHR, 2);
        const k = ease(u); camFace(DHR, lerp(3.0, 1.0, k), lerp(0.3, 0.15, k), lerp(0.3, 0.05, k), { aper: lerp(0.003, 0.014, k) }); },
      quiet(t, u) { lights('rose', { sun: 2.6 }); blind(false); place(GAN, GDN.x, GDN.z, 0.3, 0); L1(GAN, t, ov(POSE.stand, { neck: [0.2, 0, 0], face: { sad: 0.6, close: 0.25 } }), { energy: 0.3 }); fallOn = 0.6; fallKind = 0; fall.material.uniforms.col.value.copy(fallCols[0]); fallC = GDN;
        const k = ease(u); camFace(GAN, lerp(1.0, 0.75, k), -0.25, 0.04, { aper: 0.016 }); },
      cloth(t, u) { lights('rose', { sun: 2.6 }); place(GAN, GDN.x, GDN.z, 0.3, 0); const tk = ease(prog(u, 0.2, 0.6)); blind(u > 0.62); L1(GAN, t, ov(mixP(P.holdCloth, P.tieCloth, tk), { face: { close: u > 0.5 ? 1 : 0.3, sad: 0.4 } }), { energy: 0.4 });
        silk.visible = u < 0.62; if (silk.visible) { const a = handP(GAN, 'L'), b = handP(GAN, 'R'); silk.position.copy(a.clone().lerp(b, 0.5)); silk.lookAt(silk.position.clone().add(V3(Math.sin(0.3), 0, Math.cos(0.3)))); silk.scale.set(a.distanceTo(b) / 1.4 + 0.2, 2.2, 1); }
        const k = ease(u); camFace(GAN, lerp(1.3, 0.85, k), 0.3, 0.02, { aper: 0.014 }); C.grade({ sat: 0.95 }); },
      why(t, u) { lights('hall'); blind(true); onThrone(GAN, 0.45, t, ov(CHAIR, P.handHand), { smile: 0.15 }); onThrone(DHR, -0.45, t, CHAIR, { close: 1 }); keyOn(GAN, 2.5); lampL.intensity = 2; lampL.position.set(0.6, 1.8, -1.2);
        const k = ease(u); if (u < 0.62) camFace(GAN, lerp(1.2, 0.9, k), 0.3, 0.02, { aper: 0.014 }); else C.cam(V3(lerp(1.6, 1.2, k), 1.5, THRONE.z + 3.0), V3(0, 1.1, THRONE.z), { fov: 38, aper: 0.004 }); },
      years(t, u) { lights('hall'); blind(true); place(GAN, WIN.x, WIN.z + 0.95, PI, -0.05); L1(GAN, t, ov(CHAIR, { neck: [-0.05, 0, 0], face: { sad: 0.3 } }), { energy: 0.3 }); const kind = Math.min(3, Math.floor(u * 4)); fallOn = 1; fallKind = [0, 2, 1, 3][kind]; fall.material.uniforms.col.value.copy(fallCols[[0, 2, 1, 3][kind]]); fallC = WIN.clone().add(V3(0, 0, -3));
        const tint = [0xffd0e0, 0x9ab0d0, 0xe8f0ff, 0xffb070][kind]; sun.color.set(tint); hemi.color.set(tint); C.cam(V3(WIN.x + 2.3, 1.45, WIN.z + 2.2), V3(WIN.x - 0.2, 1.3, WIN.z + 0.2), { fov: 40, aper: 0.004 });
        C.HUD = x => { label(x, ['SPRING', 'MONSOON', 'WINTER', 'AUTUMN'][kind], 540, 260, 34, '#f2d79a', clamp(u * 10) * (1 - prog(u, 0.93, 1)), 'EB Garamond', '600', 8); }; },
      war(t, u) { lights('ash'); blind(true); place(GAN, 0, -6, 0, 0); L1(GAN, t, ov(POSE.stand, { neck: [0.25, 0, 0], face: { sad: 1 } }), { energy: 0.4 }); fallOn = 1; fallKind = 1; fall.material.uniforms.col.value.copy(fallCols[4]); fallC = V3(0, 0, -7); lampL.intensity = 2; lampL.position.set(0, 0.8, -8);
        const k = ease(u); C.cam(V3(lerp(-2.5, -1.2, k), lerp(1.2, 1.6, k), lerp(-1, -3.2, k)), V3(0, 1.3, -7), { fov: 42, aper: 0.004 }); C.HUD = chapter('KURUKSHETRA', 'after the war', clamp(prog(u, 0.1, 0.25)) * (1 - prog(u, 0.8, 0.95))); },
      toe(t, u) { lights('ash'); blind(true); place(GAN, 0, -6, 0, 0); L1(GAN, t, ov(POSE.stand, { neck: [0.55, 0, 0], head: [0.2, 0, 0], face: { angry: 0.8 } })); place(YUD, 0, -4.9, PI, 0); L1(YUD, t, ov(P.bowFeet, { face: { sad: 0.6, close: 0.5 } }));
        const ft = YUD.B.foot_l ? YUD.B.foot_l.getWorldPosition(V3(0, 0, 0)) : V3(0, 0.1, -4.6); const burn = ease(prog(u, 0.55, 0.8)); toeSmoke.visible = burn > 0; toeSmoke.position.copy(ft).add(V3(0, 0.1, 0.1)); toeSmoke.scale.setScalar(0.3 + burn * 0.4); toeSmoke.material.opacity = 0.8 * burn * (1 - prog(u, 0.9, 1));
        { const k = ease(u); C.cam(V3(lerp(4.8, 4.2, k), 1.3, -4.6), V3(0, 0.8, -5.5), { fov: 40, aper: 0.006, shake: burn > 0 && burn < 1 ? 0.01 : 0 }); } },   // 2 Dec: Yudhishthira's back blocked the face close-up; side view for the whole line
      curse(t, u) { lights('ash'); blind(true); place(GAN, 0, -6, 0, 0); L1(GAN, t, ov(POSE.point, { face: { angry: 0.9 } })); place(KRS, 0.3, -3.6, PI, 0); L1(KRS, t, ov(POSE.namaste, { face: { smile: 0.25, close: 0.2 } }));
        const k = ease(u); if (u < 0.22) camFace(KRS, 1.4, 0.3, 0.02, { aper: 0.012 }); else camFace(GAN, lerp(1.4, 1.0, k), -0.35, 0.0, { aper: 0.014 }); C.grade({ sat: 0.95, gain: [1.06, 0.95, 0.98] }); },
      end(t, u) { lights('night'); blind(true); place(GAN, 0, -7, 0, SIT); L1(GAN, t, ov(POSE.crossleg, ov(POSE.namaste, { face: { smile: 0.15 } })), { energy: 0.3 }); keyOn(GAN, 3, 0xffb070); lampL.intensity = 4; lampL.position.set(0, 0.6, -6.2); lampsOn = ease(prog(u, 0.3, 1));
        const k = ease(u); if (u < 0.5) camFace(GAN, lerp(2.4, 1.4, k), 0.4, 0.1, { aper: 0.01 }); else { const sk = ease(prog(u, 0.5, 1)); silk.visible = true; const h = headPos(GAN); silk.position.copy(h.clone().add(V3(0, 0.3 + sk * 5, 0.2))); silk.rotation.set(0, t * 0.3, 0.3); silk.scale.set(1, 3, 1); C.cam(h.clone().add(V3(1.2, 0.2 + sk * 2, 3.4)), silk.position.clone().lerp(h, 0.3), { fov: 40 }); }
        C.grade({ bloom: 0.35, bloomT: 1.3 }); },
      cta(t, u) { SH.end(t, 1); const a = eo(clamp(u * 2.5));
        C.HUD = x => { let g = x.createLinearGradient(0, 0, 0, 800); g.addColorStop(0, `rgba(14,8,26,${0.9 * a})`); g.addColorStop(1, 'rgba(14,8,26,0)'); x.fillStyle = g; x.fillRect(0, 0, 1080, 800);
          label(x, 'MAHABHARATAM · ADI & STRI PARVA', 540, 290, 30, '#f2d0e0', a, 'EB Garamond', '500', 5); label(x, 'Gandhari', 540, 380, 100, '#ffffff', a, 'EB Garamond', '500', 0, true); label(x, 'గాంధారి త్యాగం', 540, 470, 48, '#f2d0e0', a, 'Noto Sans Telugu', '600');
          label(x, 'FOLLOW FOR MORE STORIES', 540, 1620, 32, '#ffffff', eo(clamp((u - 0.3) * 3)), 'EB Garamond', '600', 5); }; },
    };
    const SRC = {}; for (const l of window.STB_LINES) SRC[l.id] = ['war', 'toe', 'curse', 'end', 'cta'].includes(l.id) ? 'STRI PARVA' : 'ADI PARVA';
    const onFrame = t => { fall.upd(t); lamps.upd(t); stars.upd(t); waveSilk(t); };
    const SFX = [['wind', Bt('who'), 0.35], ['gong', F('boon', 0.35), 0.4], ['heartbeat', Bt('blind'), 0.4], ['heartbeat', Bt('quiet'), 0.35], ['wind', Bt('war'), 0.5], ['crow', Bt('war') + 0.6, 0.6], ['crow', F('war', 0.55), 0.5], ['crow', F('toe', 0.2), 0.4], ['firebed', Bt('end'), 0.35], ['firebed', F('end', 0.9), 0.3], ['whoosh', 0.2, 0.5], ['chime', F('who', 0.3), 0.4], ['chime', F('boon', 0.4), 0.6], ['rustle', Bt('prop'), 0.4], ['bass', Bt('blind'), 0.7], ['rustle', F('cloth', 0.3), 0.5], ['thud', F('cloth', 0.62), 0.5],
      ['riser', Bt('years'), 0.4], ['bass', Bt('war'), 0.8], ['bass', F('toe', 0.55), 0.8], ['thud', Bt('curse') + 0.4, 0.7], ['chime', F('end', 0.5), 0.5], ['chime', Bt('cta'), 0.5]];
    return C.finish({ SH, SRC, SFX, onFrame });
  },
};
