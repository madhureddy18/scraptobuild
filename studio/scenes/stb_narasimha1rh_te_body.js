// Narasimha Part 1/3 — Hiranyakashipu's boon. REAL-HUMAN 3D look (CINEMA_KIT + MakeHuman GLB characters with life motion + lip-sync), 30 Nov 2026.
// Painted sky: studio/paint/nr_ochre.jpg (bleached bone-white sky over scorched ochre Mandara ridges) + pk_day.jpg for the heaven of clouds.
// Sets: the obsidian asura court with emerald-veined pillars + gold throne, Varaha (glowing boar) lifting the earth from the cosmic ocean, the tapas on Mandara
// (one leg, time-lapse, the anthill rising round him), the scorching heat, Brahma on his lotus with the kamandalu water, the boon cards, Indra's throne in the
// clouds, and little Prahlada praying by a diya under his father's shadow. Cast: Hiranyakashipu, Brahma, Prahlada.
window.SCENE = {
  assets: ['assets/myth/hiranyakashipu.glb', 'assets/myth/brahma.glb', 'assets/myth/prahlada.glb'], images: ['assets/paint/nr_ochre.jpg', 'assets/paint/pk_day.jpg'], setup: { bg: 0x000000, fog: null, fov: 35, bloom: null }, lines: window.STB_LINES,
  build(K, T) {
    const C = window.CINEMA(K, T);
    const { THREE, S, PI, TAU, clamp, lerp, ease, eo, ei, prog, rng, hash, V3, Bt, Et, F, D, mat, GOLD, GOLD2, RUBY, EMER, canvasTex, softTex, shadowAll, tube, lathe, gltfChar, life, POSE, mixP, place, headPos, pts, label, flame } = C;
    const VO = t => K.voice('narrator', t);
    const ov = (a, b) => Object.assign({}, a, b, { face: Object.assign({}, a.face || {}, b.face || {}) });

    // ================================================================ sky + ground
    const imgTex = url => { const t = new THREE.Texture(window.IMAGES[url]); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.MirroredRepeatWrapping; t.repeat.set(2, 1); t.needsUpdate = true; t.anisotropy = 4; return t; };
    const PAINT = { ochre: imgTex('assets/paint/nr_ochre.jpg'), day: imgTex('assets/paint/pk_day.jpg') };
    const RB = 170, HB = RB * PI * 1536 / 4096, HOR = 0.68;
    const backM = new THREE.MeshBasicMaterial({ map: PAINT.ochre, side: THREE.BackSide, fog: false, depthWrite: false });
    const back = new THREE.Mesh(new THREE.CylinderGeometry(RB, RB, HB, 128, 1, true), backM); back.position.y = 1.2 + (HOR - 0.5) * HB; back.renderOrder = -2; S.add(back);
    const domeM = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { top: { value: new THREE.Color(0xc89a5a) }, hor: { value: new THREE.Color(0xfff6e6) } },
      vertexShader: `varying vec3 vD; void main(){ vD=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `uniform vec3 top, hor; varying vec3 vD; void main(){ float h=clamp(vD.y,0.,1.); gl_FragColor=vec4(mix(hor,top,pow(h,0.45)),1.); }` });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(RB + 20, 48, 24), domeM); dome.renderOrder = -3; S.add(dome);
    S.fog = new THREE.Fog(0xf0dcb8, 40, 160);
    // Mandara: scorched ochre rock ground + rocky peak where he stands
    const mandara = new THREE.Group(); S.add(mandara);
    const rockTex = canvasTex(1024, 1024, (x, w, h) => { x.fillStyle = '#c8945a'; x.fillRect(0, 0, w, h); const r = rng(3); for (let i = 0; i < 200; i++) { const cx = r() * w, cy = r() * h, rr = 30 + r() * 120; const g = x.createRadialGradient(cx, cy, 0, cx, cy, rr); const c = r() < 0.5 ? '150,100,60' : '230,200,150'; g.addColorStop(0, `rgba(${c},0.45)`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.fillRect(0, 0, w, h); }
      x.strokeStyle = 'rgba(90,60,30,0.35)'; x.lineWidth = 2; for (let i = 0; i < 90; i++) { x.beginPath(); let px = r() * w, py = r() * h; x.moveTo(px, py); for (let k = 0; k < 5; k++) { px += (r() - 0.5) * 50; py += (r() - 0.5) * 50; x.lineTo(px, py); } x.stroke(); } });
    rockTex.repeat.set(20, 20); const rockM = new THREE.MeshStandardMaterial({ map: rockTex, roughness: 1 });
    { const g = new THREE.Mesh(new THREE.CircleGeometry(RB - 5, 96), rockM); g.rotation.x = -PI / 2; g.receiveShadow = true; mandara.add(g);
      const peakG = new THREE.ConeGeometry(9, 5, 14, 4); const pp = peakG.attributes.position; const r = rng(4); for (let i = 0; i < pp.count; i++) { if (pp.getY(i) > 2.3) continue; pp.setX(i, pp.getX(i) * (0.85 + r() * 0.3)); pp.setZ(i, pp.getZ(i) * (0.85 + r() * 0.3)); } peakG.computeVertexNormals();
      const peak = new THREE.Mesh(peakG, new THREE.MeshStandardMaterial({ map: rockTex, roughness: 1, flatShading: true })); peak.position.set(0, 2.5 - 2.2, -2); peak.scale.set(1, 0.6, 1); mandara.add(peak);
      const top = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 2.2, 0.6, 12), new THREE.MeshStandardMaterial({ map: rockTex, roughness: 1, flatShading: true })); top.position.set(0, 1.0, -2); mandara.add(top);
      for (let i = 0; i < 60; i++) { const b = new THREE.Mesh(new THREE.DodecahedronGeometry(0.3 + r() * 1.2, 0), rockM); const a = r() * TAU, d = 6 + r() * 40; b.position.set(Math.cos(a) * d, 0.2, -2 + Math.sin(a) * d); b.rotation.set(r(), r(), r()); mandara.add(b); } shadowAll(mandara); }
    const PEAK = V3(0, 1.3, -2);   // where Hiranyakashipu stands for the tapas
    // the anthill: a lumpy mound that rises from his feet to his chest
    const anthill = new THREE.Group(); S.add(anthill); C.hideable(anthill);
    { const g = new THREE.LatheGeometry([[0.0, 0], [0.75, 0], [0.62, 0.3], [0.5, 0.7], [0.42, 1.0], [0.34, 1.25], [0.22, 1.38], [0.0, 1.42]].map(([r, y]) => new THREE.Vector2(r, y)), 28, 0, TAU);
      const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const n = 1 + 0.12 * Math.sin(p.getY(i) * 13 + Math.atan2(p.getZ(i), p.getX(i)) * 5) ; p.setX(i, p.getX(i) * n); p.setZ(i, p.getZ(i) * n); } g.computeVertexNormals();
      const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0xa8784a, roughness: 1, flatShading: true })); anthill.add(m); }
    let antsOn = 0, antsC = V3(0, 0, 0), antsH = 1; const ants = pts(260, new THREE.Color(0.08, 0.05, 0.03), (i, t) => { if (!antsOn) return [0, -99, 0, 0, 0]; const ph = (t * 0.12 + hash(i)) % 1, a = hash(i + 1) * TAU + t * 0.4 * (hash(i + 2) - 0.5);
      const y = ph * antsH, r = lerp(0.78, 0.3, y / 1.42); return [antsC.x + Math.cos(a) * r, antsC.y + y, antsC.z + Math.sin(a) * r, 0.025, antsOn]; }, false);
    // heat: flames around the peak + heat haze
    const heatG = new THREE.Group(); S.add(heatG); C.hideable(heatG); { for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; flame(heatG, PEAK.x + Math.cos(a) * (4 + hash(i) * 3), 0, PEAK.z + Math.sin(a) * (4 + hash(i) * 3), 1.6, 3.2 + hash(i + 2) * 2); } }
    // asura court: obsidian floor, emerald-veined pillars, gold throne, torches
    const court = new THREE.Group(); court.position.set(0, 0, 40); S.add(court);
    const veinTex = canvasTex(256, 512, (x, w, h) => { x.fillStyle = '#0a0c0e'; x.fillRect(0, 0, w, h); const r = rng(9); for (let i = 0; i < 26; i++) { x.strokeStyle = `rgba(40,${200 + r() * 55},${120 + r() * 60},${0.5 + r() * 0.5})`; x.lineWidth = 1 + r() * 3; x.beginPath(); let px = r() * w, py = 0; x.moveTo(px, py); while (py < h) { px += (r() - 0.5) * 40; py += 20 + r() * 30; x.lineTo(px, py); } x.stroke(); } });
    const veinM = new THREE.MeshStandardMaterial({ map: veinTex, emissiveMap: veinTex, emissive: new THREE.Color(0.6, 1.0, 0.8), emissiveIntensity: 0.45, roughness: 0.25, metalness: 0.2 });
    const obsM = new THREE.MeshPhysicalMaterial({ color: 0x0a0c10, roughness: 0.12, clearcoat: 1, metalness: 0.3 });
    { const fl = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), obsM); fl.rotation.x = -PI / 2; fl.receiveShadow = true; court.add(fl);
      for (let i = 0; i < 10; i++) { const side = i < 5 ? -1 : 1, k = i % 5; const p = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.5, 7, 20), veinM); p.position.set(side * 3.6, 3.5, 2 - k * 3.2); court.add(p);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.3, 1.2), GOLD2); cap.position.set(side * 3.6, 7.05, 2 - k * 3.2); court.add(cap); const base = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.3, 1.2), GOLD2); base.position.set(side * 3.6, 0.15, 2 - k * 3.2); court.add(base);
        if (k % 2 === 0) { const tb = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.06, 0.3, 8), GOLD); tb.position.set(side * 3.0, 2.4, 2 - k * 3.2); court.add(tb); flame(court, side * 3.0, 2.55, 2 - k * 3.2, 0.35, 0.75); } }
      const wall = new THREE.Mesh(new THREE.PlaneGeometry(14, 9), veinM); wall.position.set(0, 4.5, -11); court.add(wall);
      const ceil = new THREE.Mesh(new THREE.PlaneGeometry(14, 26), obsM); ceil.rotation.x = PI / 2; ceil.position.set(0, 7.2, -2); court.add(ceil);
      const th = new THREE.Group(); th.position.set(0, 0, -8); court.add(th); const st = new THREE.Mesh(new THREE.BoxGeometry(3, 0.5, 2.4), GOLD2); st.position.y = 0.25; th.add(st);
      const seat = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.6, 1.0), GOLD); seat.position.set(0, 0.8, -0.2); th.add(seat); const bk = new THREE.Mesh(lathe([[1.2, 0], [1.15, 1.0], [0.9, 1.8], [0.4, 2.3], [0, 2.4]], 32), GOLD); bk.scale.set(1, 1, 0.12); bk.position.set(0, 1.0, -0.75); th.add(bk);
      const gem = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), RUBY); gem.position.set(0, 2.6, -0.68); th.add(gem); shadowAll(court); }
    const THR = V3(0, 0.6 + 0.5, 40 - 8.2);   // seat of the asura throne
    const courtL = new THREE.PointLight(0x40ffb0, 0, 20, 1.2); courtL.position.set(0, 4, 36); S.add(courtL); const torchL = new THREE.PointLight(0xff8a3a, 0, 16, 1.3); torchL.position.set(0, 3, 38); S.add(torchL);
    // Prahlada's corner: emerald wall, a diya on the floor (lit by a spot that throws the father's shadow)
    const PRA = V3(1.6, 0, 40 - 9.6);
    const diya = new THREE.Group(); { const d = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.06, 0.05, 12), mat(0xa0502a)); diya.add(d); flame(diya, 0, 0.02, 0, 0.12, 0.26, 0xfff0a0, 0xff6a10); } diya.position.set(PRA.x + 0.45, 0.03, PRA.z + 0.5); S.add(diya); C.hideable(diya);
    const spot = new THREE.SpotLight(0xffb070, 0, 20, 0.6, 0.5, 1.2); spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); S.add(spot); S.add(spot.target);
    // cosmic ocean + Varaha lifting the earth
    const ocean = new THREE.Group(); ocean.position.set(0, -60, 0); S.add(ocean);
    const waveG = new THREE.PlaneGeometry(200, 200, 120, 120); waveG.rotateX(-PI / 2); const waveB = waveG.attributes.position.array.slice(); const sea = new THREE.Mesh(waveG, new THREE.MeshStandardMaterial({ color: 0x0a1a48, roughness: 0.3, metalness: 0.2, emissive: new THREE.Color(0x020820) })); ocean.add(sea);
    const boar = new THREE.Group(); ocean.add(boar);
    { const bm = new THREE.MeshPhysicalMaterial({ color: 0x5a7ab8, roughness: 0.4, emissive: new THREE.Color(0x2a4aa8), emissiveIntensity: 1.6, sheen: 0.8, sheenColor: new THREE.Color(0x9ac0ff) });
      const body = new THREE.Mesh(new THREE.SphereGeometry(4, 32, 24), bm); body.scale.set(1.5, 1, 1); body.position.set(0, 4, 0); boar.add(body);
      const head = new THREE.Mesh(new THREE.SphereGeometry(2.4, 32, 24), bm); head.scale.set(1.3, 1, 1); head.position.set(6.4, 5.6, 0); boar.add(head);
      const snout = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.4, 2.4, 24), bm); snout.rotation.z = PI / 2; snout.position.set(9.0, 5.0, 0); boar.add(snout);
      for (const sz of [-1, 1]) { const tusk = new THREE.Mesh(new THREE.ConeGeometry(0.28, 2.8, 12), mat(0xfff8e8, { emissive: new THREE.Color(0x40403a) })); tusk.position.set(9.6, 6.2, sz * 0.9); tusk.rotation.z = -0.5; boar.add(tusk);
        const e = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 2.6, 1) })); e.position.set(7.8, 6.8, sz * 1.4); boar.add(e); const ear = new THREE.Mesh(new THREE.ConeGeometry(0.6, 1.4, 10), bm); ear.position.set(5.8, 7.8, sz * 1.2); ear.rotation.x = sz * 0.4; boar.add(ear); }
      for (const [lx, lz] of [[3, 2], [3, -2], [-3, 2], [-3, -2]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.7, 4, 12), bm); l.position.set(lx, 1, lz); boar.add(l); }
      const crown = new THREE.Mesh(new THREE.ConeGeometry(1.0, 2.0, 16), GOLD); crown.position.set(6.0, 8.2, 0); boar.add(crown); }
    const earth = new THREE.Mesh(new THREE.SphereGeometry(1.7, 32, 24), new THREE.MeshStandardMaterial({ map: canvasTex(256, 128, (x, w, h) => { x.fillStyle = '#2a6ac8'; x.fillRect(0, 0, w, h); const r = rng(2); x.fillStyle = '#4a9a3a'; for (let i = 0; i < 14; i++) { x.beginPath(); x.ellipse(r() * w, r() * h, 10 + r() * 30, 6 + r() * 16, r() * 3, 0, TAU); x.fill(); } }), roughness: 0.6 })); earth.position.set(10.2, 8.6, 0); boar.add(earth);
    boar.position.set(-4, 0, -6); boar.rotation.y = 0.5;
    // Brahma's lotus + kamandalu water
    const pinkM = new THREE.MeshPhysicalMaterial({ color: 0xff8ab8, roughness: 0.4, sheen: 0.6, sheenColor: new THREE.Color(0xffd0e0), side: THREE.DoubleSide, emissive: new THREE.Color(0x401020) });
    const lotus = (() => { const g = new THREE.Group(); for (let ring = 0; ring < 3; ring++) for (let i = 0; i < 8; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 8, 0, PI, 0, PI), pinkM); p.scale.set(0.35, 0.12, 1); p.position.y = 0.05 + ring * 0.08; const a = i / 8 * TAU + ring * 0.4; p.rotation.set(-0.5 - ring * 0.35, a, 0); p.translateZ(0.45 - ring * 0.1); g.add(p); } g.scale.setScalar(1.0); S.add(g); C.hideable(g); return g; })();
    let dropsOn = 0, dropsA = V3(0, 0, 0), dropsB = V3(0, 0, 0); const drops = pts(260, new THREE.Color(1.4, 2.2, 3.2), (i, t) => { if (!dropsOn) return [0, -99, 0, 0, 0]; const ph = (t * 0.8 + hash(i)) % 1; const p = dropsA.clone().lerp(dropsB, ph).add(V3((hash(i + 1) - 0.5) * 0.8 * ph, Math.sin(ph * PI) * 0.8, (hash(i + 2) - 0.5) * 0.8 * ph)); return [p.x, p.y, p.z, 0.04, dropsOn * (1 - ph * 0.5)]; });
    const goldGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: new THREE.Color(3, 2.2, 0.8), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); S.add(goldGlow); C.hideable(goldGlow);
    let starsOn = 0; const stars = pts(600, new THREE.Color(2, 2, 2.4), (i, t) => { if (!starsOn) return [0, -99, 0, 0, 0]; const a = hash(i) * TAU, e = -0.3 + hash(i + 1) * 1.5; return [Math.cos(a) * Math.cos(e) * 150, -60 + Math.sin(e) * 150, Math.sin(a) * Math.cos(e) * 150, 0.4 + hash(i + 2) * 0.8, starsOn * (0.5 + 0.5 * Math.sin(t * 3 + i))]; });
    // heaven: clouds + Indra's white-gold throne
    const heaven = new THREE.Group(); heaven.position.set(60, 0, 0); S.add(heaven);
    { const r = rng(5); for (let i = 0; i < 40; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: 0xffffff, transparent: true, opacity: 0.85, depthWrite: false })); s.position.set((r() - 0.5) * 24, r() * 1.2, -2 - r() * 20); s.scale.set(6 + r() * 6, 2.5 + r() * 2, 1); heaven.add(s); }
      const st = new THREE.Mesh(new THREE.BoxGeometry(3, 0.5, 2.4), mat(0xf6f0e4)); st.position.set(0, 0.25, -3); heaven.add(st); const seat = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.6, 1.0), GOLD); seat.position.set(0, 0.8, -3.2); heaven.add(seat);
      const bk = new THREE.Mesh(lathe([[1.2, 0], [1.15, 1.0], [0.9, 1.8], [0.4, 2.3], [0, 2.4]], 32), mat(0xf6f0e4)); bk.scale.set(1, 1, 0.12); bk.position.set(0, 1.0, -3.75); heaven.add(bk); const um = new THREE.Mesh(lathe([[1.6, 0], [1.2, 0.5], [0.3, 0.9], [0, 0.95]], 32), mat(0xffffff, { side: THREE.DoubleSide })); um.position.set(0, 4.2, -3.2); heaven.add(um);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 3, 8), GOLD); pole.position.set(0, 2.7, -3.9); heaven.add(pole); }
    const HVT = V3(60, 0.6 + 0.5, -3.4);

    // ================================================================ cast
    const HIR = gltfChar('assets/myth/hiranyakashipu.glb', { seed: 1.4 }), BRA = gltfChar('assets/myth/brahma.glb', { seed: 1.1, blinkEvery: 4 }), PRH = gltfChar('assets/myth/prahlada.glb', { seed: 3.9 });
    const TALK = { vow: [HIR, 0, 0.35], b1: [HIR, 0, 1], b2: [HIR, 0, 1], b3: [HIR, 0, 1], throne: [HIR, 0.42, 1], granted: [BRA, 0, 0.3] };
    const TALKING = (M, t) => { for (const l of window.STB_LINES) { const tk = TALK[l.id]; if (!tk || tk[0] !== M) continue; const a = Bt(l.id), b = Et(l.id), u = (t - a) / (b - a); if (u >= tk[1] && u < tk[2]) return VO(t); } return 0; };
    const L1 = (M, t, p, o = {}) => M.apply(life(M, t, p, Object.assign({ talk: TALKING(M, t), gesture: TALKING(M, t) ? 0.7 : 0 }, o)), t);
    const SIT = -0.5, CHAIR = { hipL: [-1.45, 0, 0.12], hipR: [-1.45, 0, -0.12], knL: [1.45, 0, 0], knR: [1.45, 0, 0], shL: [-0.25, 0, 0.12], shR: [-0.25, 0, -0.12], elL: [-1.0, 0, 0], elR: [-1.0, 0, 0] };
    const P = { fists: { shL: [-0.1, 0, 0.25], shR: [-0.1, 0, -0.25], elL: [-1.3, 0, 0], elR: [-1.3, 0, 0], curlL: 1.5, curlR: 1.5, chest: [-0.1, 0, 0], neck: [-0.15, 0, 0] },
      tapas: { hipR: [-0.9, 0.6, -0.5], knR: [1.9, 0, 0], shL: [-2.95, 0, 0.12], shR: [-2.95, 0, -0.12], elL: [-0.1, 0, 0], elR: [-0.1, 0, 0], curlL: 0.05, curlR: 0.05, wrL: [0, 0, 0], wrR: [0, 0, 0] },
      proud: { shL: [-0.2, 0, 0.9], shR: [-0.2, 0, -0.9], elL: [-0.5, 0, 0], elR: [-0.5, 0, 0], curlL: 0.2, curlR: 0.2, chest: [-0.12, 0, 0], neck: [-0.15, 0, 0] },
      sprinkle: { shR: [-1.3, 0, -0.2], elR: [-0.6, 0, 0], curlR: 0.8, wrR: [0.6, 0, 0], shL: [-0.4, 0, 0.15], elL: [-1.2, 0, 0], curlL: 1.2 },
      count: k => ({ shR: [-1.0, 0.2, -0.2], elR: [-1.2, 0, 0], curlR: 1.0 - 0.3 * k, shL: [-0.3, 0, 0.12], elL: [-0.8, 0, 0] }) };
    const handP = (M, s = 'R') => { M.root.updateMatrixWorld(true); return M.hands[s].wr.getWorldPosition(V3(0, 0, 0)); };
    // ================================================================ lights
    const sun = new THREE.DirectionalLight(0xfff4e0, 3.4); sun.position.set(20, 40, 25); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 5, far: 140 }); sun.shadow.bias = -0.0005; S.add(sun); S.add(sun.target);
    const hemi = new THREE.HemisphereLight(0xfff0d8, 0xb08050, 1.0); S.add(hemi); const key = new THREE.PointLight(0xffd8a8, 0, 8, 1.4); S.add(key);
    C.setEnv(d => [0.55 + d.y * 0.2, 0.5 + d.y * 0.2, 0.45 + d.y * 0.3]); const ENV_DAY = S.environment; C.setEnv(d => [0.06 + d.y * 0.03, 0.12 + d.y * 0.06, 0.1 + d.y * 0.06]); const ENV_DARK = S.environment;
    const lights = (m, o = {}) => { const dk = m === 'court' || m === 'cosmos'; back.visible = !dk; dome.visible = true; mandara.visible = m === 'mandara'; court.visible = m === 'court'; ocean.visible = m === 'cosmos'; heaven.visible = m === 'heaven';
      backM.map = m === 'heaven' ? PAINT.day : PAINT.ochre; backM.needsUpdate = true; backM.color.set(o.tint ?? 0xffffff);
      domeM.uniforms.top.value.set(m === 'court' ? 0x020604 : m === 'cosmos' ? 0x02041a : m === 'heaven' ? 0x2a7fd0 : 0xc89a5a); domeM.uniforms.hor.value.set(m === 'court' ? 0x0a1a12 : m === 'cosmos' ? 0x0a1a48 : m === 'heaven' ? 0xf6e4c0 : 0xfff6e6);
      S.environment = dk ? ENV_DARK : ENV_DAY; sun.intensity = o.sun ?? (dk ? (m === 'cosmos' ? 1.6 : 0.5) : 3.4); sun.color.set(m === 'cosmos' ? 0x9ab8ff : m === 'court' ? 0x8affc8 : 0xfff4e0); sun.position.set(m === 'court' ? 4 : 20, 40, m === 'court' ? 60 : 25);
      hemi.intensity = dk ? 0.45 : 1.0; hemi.color.set(m === 'court' ? 0x3a8a6a : m === 'cosmos' ? 0x4a6ac8 : 0xfff0d8); S.fog.color.set(m === 'court' ? 0x020604 : m === 'cosmos' ? 0x02041a : m === 'heaven' ? 0xf6e4f0 : 0xf0dcb8); S.fog.near = dk ? 30 : 40; S.fog.far = dk ? 120 : 160;
      courtL.intensity = m === 'court' ? 18 : 0; torchL.intensity = m === 'court' ? 10 : 0; key.intensity = 0; spot.intensity = 0; antsOn = 0; dropsOn = 0; starsOn = m === 'cosmos' ? 1 : 0; C.grade(m === 'court' ? { exposure: 1.12, gain: [0.98, 1.04, 1.0] } : m === 'cosmos' ? { exposure: 1.05 } : {}); };
    const keyOn = (M, i = 2.5, col = 0xffd8a8) => { const h = headPos(M); const ry = M.root.rotation.y; key.color.set(col); key.position.copy(h).add(V3(Math.sin(ry) * 1.2 + Math.cos(ry) * 0.6, 0.4, Math.cos(ry) * 1.2 - Math.sin(ry) * 0.6)); key.intensity = i; };
    const titleHUD = (title, sub, a) => x => { label(x, title, 540, 300, 86, '#ffffff', a, 'EB Garamond', '600', 4); label(x, sub, 540, 378, 30, '#9af0c8', a, 'EB Garamond', '500', 5); x.save(); x.globalAlpha = a * 0.8; x.fillStyle = '#e8c46a'; x.fillRect(470, 336, 140, 2); x.restore(); };
    const chapter = (s1, s2, a) => x => { label(x, s1, 540, 236, 30, '#f2d79a', a, 'EB Garamond', '600', 6); label(x, s2, 540, 278, 26, '#ffffff', a * 0.85, 'EB Garamond', '400', 1, true); };
    const camFace = (M, dist, side, up, o = {}) => { const h = headPos(M), ry = M.root.rotation.y, f = V3(Math.sin(ry), 0, Math.cos(ry)), sd = V3(Math.cos(ry), 0, -Math.sin(ry)); C.cam(h.clone().addScaledVector(f, dist).addScaledVector(sd, side).add(V3(0, up, 0)), h.clone().add(V3(0, o.dy ?? -0.05, 0)), Object.assign({ fov: 30, aper: 0.012 }, o)); return h; };
    // the boon cards (HUD): each crossed-out pair appears as he says it
    const cards = (pairs, u) => x => { pairs.forEach((pr, i) => { const a = clamp((u - i * 0.35) * 5), y = 250 + i * 120; if (a <= 0) return; x.save(); x.globalAlpha = a * 0.92; x.fillStyle = 'rgba(8,20,14,0.72)'; K.rrect(x, 150, y - 46, 780, 92, 18); x.fill(); x.strokeStyle = 'rgba(154,240,200,0.6)'; x.lineWidth = 2; K.rrect(x, 150, y - 46, 780, 92, 18); x.stroke(); x.restore();
        label(x, pr[0], 360, y, 40, '#ffffff', a, 'EB Garamond', '600', 3); label(x, pr[1], 720, y, 40, '#ffffff', a, 'EB Garamond', '600', 3); label(x, '·', 540, y, 40, '#9af0c8', a);
        const s = clamp((u - i * 0.35 - 0.12) * 6); if (s > 0) { x.save(); x.globalAlpha = a; x.strokeStyle = '#ff5a4a'; x.lineWidth = 6; for (const cx of [360, 720]) { x.beginPath(); x.moveTo(cx - 110, y + 10); x.lineTo(cx - 110 + 220 * s, y - 10); x.stroke(); } x.restore(); } }); };
    const onThrone = (M, t, p, f = {}) => { place(M, THR.x, THR.z, 0, THR.y); L1(M, t, ov(Object.assign({}, CHAIR, p), { face: f })); };

    // ================================================================ shots
    const SH = {
      hook(t, u) { lights('court'); onThrone(HIR, t, { shL: [-0.25, 0, 0.3], shR: [-0.25, 0, -0.3], elL: [-0.6, 0, 0], elR: [-0.6, 0, 0], curlL: 1.2, curlR: 1.2 }, { angry: 0.3, smile: 0.2 }); keyOn(HIR, 3, 0x9affd0);
        const k = ease(u); camFace(HIR, lerp(4.5, 1.3, k), lerp(0.4, 0.2, k), lerp(-0.4, -0.05, k), { aper: lerp(0.002, 0.012, k), dy: lerp(-0.6, -0.05, k) });
        C.HUD = titleHUD('NARASIMHA', 'PART 1/3 · THE BOON', clamp(prog(t, 0.4, 1.0)) * (1 - prog(t, 2.8, 3.4))); },
      who(t, u) { if (u < 0.42) { lights('court'); onThrone(HIR, t, {}, { angry: 0.5 }); keyOn(HIR, 3, 0x9affd0); camFace(HIR, 1.2, -0.25, 0.02, { aper: 0.012 }); C.HUD = chapter('HIRANYAKASHIPU', 'king of the asuras', clamp(prog(u, 0.05, 0.15)) * (1 - prog(u, 0.32, 0.42))); return; }
        lights('cosmos'); const k = ease(prog(u, 0.42, 1)); boar.position.y = lerp(-6, 0, k); const p = waveG.attributes.position; for (let i = 0; i < p.count; i++) { const x0 = waveB[i * 3], z0 = waveB[i * 3 + 2]; p.setY(i, Math.sin(x0 * 0.15 + t * 1.2) * 0.4 + Math.cos(z0 * 0.2 + t) * 0.3); } p.needsUpdate = true;
        C.cam(V3(lerp(34, 28, k), -60 + lerp(8, 10, k), lerp(6, 3, k)), V3(0, -60 + 5, -8), { fov: 50 }); C.grade({ bloom: 0.35, bloomT: 1.3 }); C.HUD = chapter('VARAHA', 'Vishnu as the boar', clamp(prog(u, 0.5, 0.6)) * (1 - prog(u, 0.9, 1))); },
      vow(t, u) { if (u < 0.5) { lights('court'); place(HIR, 0, 38, PI, 0); L1(HIR, t, ov(P.fists, { face: { angry: 1 } }), { energy: 1.4 }); keyOn(HIR, 3, 0xff9a5a); camFace(HIR, lerp(1.6, 1.1, ease(u * 2)), 0.3, -0.15, { aper: 0.012, dy: 0.02 }); return; }
        lights('mandara'); place(HIR, PEAK.x, PEAK.z, 0, PEAK.y); L1(HIR, t, ov(POSE.stand, { face: { angry: 0.4 } })); const k = ease(prog(u, 0.5, 1)); C.cam(V3(lerp(14, 10, k), lerp(4, 6, k), lerp(16, 12, k)), V3(0, 2.5, -2), { fov: 40 });
        C.HUD = chapter('MANDARA', 'the mountain of tapas', clamp(prog(u, 0.55, 0.65)) * (1 - prog(u, 0.9, 1))); },
      tapas(t, u) { lights('mandara'); place(HIR, PEAK.x, PEAK.z, 0, PEAK.y); L1(HIR, t, ov(P.tapas, { face: { close: 1 } }), { energy: 0.15 }); const sa = u * TAU * 2; sun.position.set(Math.cos(sa) * 40, 30 + Math.sin(sa) * 10, Math.sin(sa) * 40);
        const k = ease(u); C.cam(V3(PEAK.x + lerp(2.6, 3.4, k), PEAK.y + lerp(0.6, 1.4, k), PEAK.z + lerp(3.6, 4.4, k)), V3(PEAK.x, PEAK.y + 1.3, PEAK.z), { fov: 38, aper: 0.004 });
        C.HUD = x => { label(x, 'YEARS…', 540, 260, 34, '#5a3a1a', clamp(u * 6) * (1 - prog(u, 0.9, 1)), 'EB Garamond', '600', 10); }; },
      anthill(t, u) { lights('mandara'); place(HIR, PEAK.x, PEAK.z, 0, PEAK.y); L1(HIR, t, ov(POSE.stand, { shL: [-2.95, 0, 0.12], shR: [-2.95, 0, -0.12], elL: [-0.1, 0, 0], elR: [-0.1, 0, 0], curlL: 0.05, curlR: 0.05, face: { close: 1 } }), { energy: 0.1 });
        const k = ease(u); anthill.visible = true; anthill.position.set(PEAK.x, PEAK.y, PEAK.z); anthill.scale.set(1, lerp(0.15, 1.0, k), 1); antsOn = 1; antsC = V3(PEAK.x, PEAK.y, PEAK.z); antsH = 1.42 * lerp(0.15, 1.0, k);
        C.cam(V3(PEAK.x + 2.4, PEAK.y + lerp(1.0, 1.5, k), PEAK.z + 3.8), V3(PEAK.x, PEAK.y + lerp(0.8, 1.2, k), PEAK.z), { fov: 40, aper: 0.004 }); C.grade({ sat: 0.95 }); },
      heat(t, u) { lights('mandara', { tint: 0xffb080, sun: 3.0 }); heatG.visible = true; anthill.visible = true; anthill.position.set(PEAK.x, PEAK.y, PEAK.z); place(HIR, PEAK.x, PEAK.z, 0, PEAK.y); L1(HIR, t, ov(POSE.stand, { shL: [-2.95, 0, 0.12], shR: [-2.95, 0, -0.12], elL: [-0.1, 0, 0], elR: [-0.1, 0, 0], face: { close: 1 } }), { energy: 0.1 });
        domeM.uniforms.top.value.set(0xa83a1a); domeM.uniforms.hor.value.set(0xffa060); S.fog.color.set(0xd8784a); const k = ease(u); C.cam(V3(lerp(16, 12, k), lerp(3, 5, k), lerp(14, 10, k)), V3(0, 2.4, -2), { fov: 42, shake: 0.01 });
        C.grade({ gain: [1.12, 0.94, 0.85], sat: 1.12, bloom: 0.3, bloomT: 1.4 }); },
      brahma(t, u) { lights('mandara'); anthill.visible = true; anthill.position.set(PEAK.x, PEAK.y, PEAK.z); const melt = ease(prog(u, 0.45, 0.8)); anthill.scale.set(1, lerp(1, 0.05, melt), 1);
        place(HIR, PEAK.x, PEAK.z, 0, PEAK.y); L1(HIR, t, ov(POSE.stand, { face: { close: lerp(1, 0, melt), smile: 0.2 * melt } }), { energy: 0.3 + melt * 0.5 });
        const bk = ease(clamp(u * 2.5)); lotus.visible = true; lotus.position.set(PEAK.x + 2.3, PEAK.y + lerp(8, 1.2, bk), PEAK.z + 0.6); place(BRA, lotus.position.x, lotus.position.z, -PI / 2 - 0.2, lotus.position.y + SIT + 0.22); L1(BRA, t, ov(POSE.crossleg, P.sprinkle), {});
        if (u > 0.3) { dropsOn = 1; dropsA = handP(BRA); dropsB = headPos(HIR).add(V3(0, -0.6, 0)); } goldGlow.visible = melt > 0; goldGlow.position.copy(headPos(HIR)).add(V3(0, -0.5, 0.2)); goldGlow.scale.setScalar(2.5 * melt * (1 - prog(u, 0.85, 1) * 0.5));
        const k = ease(u); C.cam(V3(PEAK.x + lerp(1.0, 0.8, k), PEAK.y + 2.0, PEAK.z + lerp(7.5, 6.5, k)), V3(PEAK.x + 1.1, PEAK.y + 1.5, PEAK.z + 0.3), { fov: 44, aper: 0.002 }); C.grade({ bloom: 0.3, bloomT: 1.5 }); },
      ask(t, u) { lights('mandara'); place(HIR, PEAK.x, PEAK.z, 0, PEAK.y); L1(HIR, t, ov(POSE.namaste, { face: { smile: 0.35, squint: 0.3 } })); lotus.visible = true; lotus.position.set(PEAK.x + 2.3, PEAK.y + 1.2, PEAK.z + 0.6); place(BRA, lotus.position.x, lotus.position.z, -PI / 2 - 0.2, lotus.position.y + SIT + 0.22); L1(BRA, t, ov(POSE.crossleg, POSE.bless), {});
        const k = ease(u); camFace(HIR, lerp(1.8, 1.2, k), 0.4, 0.0, { aper: 0.012 }); },
      b1(t, u) { lights('mandara'); place(HIR, PEAK.x, PEAK.z, 0, PEAK.y); L1(HIR, t, ov(P.count(0), { face: { smile: 0.2 } })); camFace(HIR, lerp(1.4, 1.2, u), -0.3, 0.0, { aper: 0.012 }); C.HUD = cards([['MAN', 'ANIMAL']], u * 1.4); },
      b2(t, u) { lights('mandara'); place(HIR, PEAK.x, PEAK.z, 0, PEAK.y); L1(HIR, t, ov(P.count(0.5), { face: { smile: 0.25 } })); camFace(HIR, lerp(1.3, 1.1, u), 0.35, 0.0, { aper: 0.012 }); C.HUD = cards([['INSIDE', 'OUTSIDE'], ['DAY', 'NIGHT']], u * 1.4); },
      b3(t, u) { lights('mandara'); place(HIR, PEAK.x, PEAK.z, 0, PEAK.y); L1(HIR, t, ov(P.count(1), { face: { smile: 0.3 } })); camFace(HIR, lerp(1.2, 1.0, u), -0.25, -0.05, { aper: 0.012, dy: 0 }); C.HUD = cards([['EARTH', 'SKY'], ['ANY WEAPON', '']], u * 1.4); },
      granted(t, u) { lights('mandara'); place(HIR, PEAK.x, PEAK.z, 0, PEAK.y); L1(HIR, t, ov(u < 0.35 ? POSE.namaste : P.proud, { face: { smile: 0.6, open: u > 0.4 ? 0.3 : 0 } }), { energy: 1.2 }); lotus.visible = u < 0.5; lotus.position.set(PEAK.x + 2.3, PEAK.y + 1.2 + ease(prog(u, 0.3, 0.6)) * 8, PEAK.z + 0.6);
        place(BRA, lotus.position.x, lotus.position.z, -PI / 2 - 0.2, lotus.position.y + SIT + 0.22); if (u >= 0.5) BRA.root.visible = false; else L1(BRA, t, ov(POSE.crossleg, POSE.bless), {});
        const k = ease(u); C.cam(V3(PEAK.x + lerp(1.6, 2.4, k), PEAK.y + lerp(0.4, 0.2, k), PEAK.z + lerp(2.6, 3.4, k)), V3(PEAK.x, PEAK.y + lerp(1.6, 2.0, k), PEAK.z), { fov: lerp(38, 46, k), aper: 0.004 }); C.HUD = chapter('TATHASTU', 'so be it', clamp(prog(u, 0.05, 0.15)) * (1 - prog(u, 0.3, 0.4))); },
      throne(t, u) { lights('heaven'); place(HIR, HVT.x, HVT.z, 0, HVT.y); L1(HIR, t, ov(Object.assign({}, CHAIR, u > 0.4 ? P.proud : {}), { face: { smile: 0.5 } }), { energy: 1.0 });
        const k = ease(u); if (u < 0.42) C.cam(V3(HVT.x + lerp(4, 3, k), lerp(1.4, 1.6, k), HVT.z + lerp(6, 4.5, k)), V3(HVT.x, 1.6, HVT.z), { fov: 40 }); else camFace(HIR, lerp(1.6, 1.1, ease(prog(u, 0.42, 1))), 0.3, -0.15, { aper: 0.012, dy: 0.02 }); },
      twist(t, u) { lights('court'); courtL.intensity = 6; torchL.intensity = 3; place(PRH, PRA.x, PRA.z, PI * 0.85, SIT * 0.7); L1(PRH, t, ov(POSE.crossleg, ov(POSE.namaste, { face: { close: 0.8, smile: 0.3, open: 0.2 + 0.2 * Math.sin(t * 6) } })), { energy: 0.4 }); diya.visible = true;
        place(HIR, PRA.x - 1.2, PRA.z + 3.2, PI + 0.4, 0); L1(HIR, t, ov(P.fists, { face: { angry: 0.7 } })); spot.intensity = 60; spot.position.copy(PRA).add(V3(-2.2, 1.0, 6.0)); spot.target.position.copy(PRA).add(V3(0.4, 1.5, -1.4));
        keyOn(PRH, 2, 0xffb070); const k = ease(u); if (u < 0.5) camFace(PRH, lerp(1.6, 1.0, k * 2), -0.3, 0.1, { aper: 0.014, dy: -0.05 }); else C.cam(PRA.clone().add(V3(lerp(1.8, 2.4, k), lerp(1.0, 2.2, k), 2.6)), PRA.clone().add(V3(0, lerp(0.8, 2.0, k), -1.2)), { fov: 44 }); },
      cta(t, u) { SH.twist(t, 1); const a = eo(clamp(u * 2.5));
        C.HUD = x => { let g = x.createLinearGradient(0, 0, 0, 800); g.addColorStop(0, `rgba(4,14,10,${0.9 * a})`); g.addColorStop(1, 'rgba(4,14,10,0)'); x.fillStyle = g; x.fillRect(0, 0, 1080, 800);
          label(x, 'BHAGAVATA PURANA · PART 1/3', 540, 290, 30, '#9af0c8', a, 'EB Garamond', '500', 5); label(x, 'Narasimha', 540, 380, 100, '#ffffff', a, 'EB Garamond', '500', 0, true); label(x, 'హిరణ్యకశిపుడి వరం', 540, 470, 46, '#9af0c8', a, 'Noto Sans Telugu', '600');
          label(x, 'PART 2 TOMORROW · FOLLOW', 540, 1620, 32, '#ffffff', eo(clamp((u - 0.3) * 3)), 'EB Garamond', '600', 5); }; },
    };
    const SRC = {}; for (const l of window.STB_LINES) SRC[l.id] = 'BHAGAVATA PURANA';
    const onFrame = t => { ants.upd(t); drops.upd(t); stars.upd(t); };
    const SFX = [['firebed', Bt('hook'), 0.3], ['water', F('who', 0.42), 0.45], ['rumble', F('who', 0.5), 0.5], ['wind', Bt('tapas'), 0.45], ['wind', Bt('anthill'), 0.4], ['firebed', Bt('heat'), 0.6], ['rumble', Bt('heat'), 0.4], ['drop', F('brahma', 0.32), 0.5], ['drop', F('brahma', 0.42), 0.4], ['gong', Bt('granted') + 0.1, 0.6], ['crowd', Bt('throne'), 0.35], ['firebed', Bt('twist'), 0.25], ['whoosh', 0.2, 0.5], ['bass', F('who', 0.42), 0.8], ['thud', Bt('vow') + 0.3, 0.7], ['rustle', Bt('tapas'), 0.4], ['rustle', Bt('anthill'), 0.5], ['riser', Bt('heat'), 0.6], ['chime', Bt('brahma'), 0.6], ['chime', F('brahma', 0.5), 0.5],
      ['thud', F('b1', 0.2), 0.4], ['thud', F('b2', 0.2), 0.4], ['thud', F('b3', 0.2), 0.4], ['bass', Bt('granted'), 0.9], ['bass', Bt('throne'), 0.7], ['chime', Bt('twist'), 0.4], ['chime', Bt('cta'), 0.5]];
    return C.finish({ SH, SRC, SFX, onFrame });
  },
};
