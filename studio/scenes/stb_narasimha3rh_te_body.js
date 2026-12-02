// Narasimha Part 3/3 — the pillar. REAL-HUMAN 3D look (CINEMA_KIT + MakeHuman GLB characters with life motion + lip-sync), 30 Nov 2026.
// Sets: the copper-bronze pillared hall with an arched threshold opening onto a rose-violet dusk (painted sky pk_dusk.jpg, DreamHills), the cracking pillar
// and its burst of light + debris, the threshold at twilight, and the calm ending with diyas and petals. Narasimha = a MakeHuman body (narasimha.glb) whose human
// head bone is collapsed and replaced by a code-built lion head (mane, glowing eyes, hinged jaw, kirita). The end of Hiranyakashipu is shown only as a
// silhouette and a flash at dusk. Cast: Hiranyakashipu, Prahlada, Narasimha.
window.SCENE = {
  assets: ['assets/myth/hiranyakashipu.glb', 'assets/myth/prahlada.glb', 'assets/myth/narasimha.glb'], images: ['assets/paint/pk_dusk.jpg'], setup: { bg: 0x000000, fog: null, fov: 35, bloom: null }, lines: window.STB_LINES,
  build(K, T) {
    const C = window.CINEMA(K, T);
    const { THREE, S, PI, TAU, clamp, lerp, ease, eo, ei, prog, rng, hash, V3, Bt, Et, F, D, mat, GOLD, GOLD2, RUBY, canvasTex, softTex, shadowAll, tube, lathe, gltfChar, life, POSE, mixP, place, headPos, pts, label, flame } = C;
    const VO = t => K.voice('narrator', t);
    const ov = (a, b) => Object.assign({}, a, b, { face: Object.assign({}, a.face || {}, b.face || {}) });
    const imgTex = url => { const t = new THREE.Texture(window.IMAGES[url]); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.MirroredRepeatWrapping; t.repeat.set(2, 1); t.needsUpdate = true; t.anisotropy = 4; return t; };
    const RB = 170, HB = RB * PI * 1536 / 4096, HOR = 0.66;
    const backM = new THREE.MeshBasicMaterial({ map: imgTex('assets/paint/pk_dusk.jpg'), side: THREE.BackSide, fog: false, depthWrite: false });
    const back = new THREE.Mesh(new THREE.CylinderGeometry(RB, RB, HB, 128, 1, true), backM); back.position.y = 1.2 + (HOR - 0.5) * HB; back.renderOrder = -2; S.add(back);
    const domeM = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { top: { value: new THREE.Color(0x2a2a78) }, hor: { value: new THREE.Color(0xffb090) } },
      vertexShader: `varying vec3 vD; void main(){ vD=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `uniform vec3 top, hor; varying vec3 vD; void main(){ float h=clamp(vD.y,0.,1.); gl_FragColor=vec4(mix(hor,top,pow(h,0.45)),1.); }` });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(RB + 20, 48, 24), domeM); dome.renderOrder = -3; S.add(dome);
    S.fog = new THREE.Fog(0x9a6a8a, 30, 150);
    const sand = new THREE.Mesh(new THREE.CircleGeometry(RB - 5, 64), new THREE.MeshStandardMaterial({ color: 0xb8907a, roughness: 1 })); sand.rotation.x = -PI / 2; sand.position.y = -0.02; S.add(sand);
    // the copper hall: floor, two rows of fluted copper pillars, rear wall, front wall with the arched threshold (z = +6), a raised step outside
    const hall = new THREE.Group(); S.add(hall);
    const copper = new THREE.MeshStandardMaterial({ color: 0xc8703a, metalness: 0.85, roughness: 0.32 }), bronze = new THREE.MeshStandardMaterial({ color: 0x8a5a2a, metalness: 0.7, roughness: 0.4 });
    const floorTex = canvasTex(512, 512, (x, w, h) => { x.fillStyle = '#3a2418'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(200,130,70,0.5)'; x.lineWidth = 3; for (let i = 0; i <= 8; i++) { x.beginPath(); x.moveTo(i * w / 8, 0); x.lineTo(i * w / 8, h); x.stroke(); x.beginPath(); x.moveTo(0, i * h / 8); x.lineTo(w, i * h / 8); x.stroke(); } });
    floorTex.repeat.set(3, 3); { const fl = new THREE.Mesh(new THREE.PlaneGeometry(16, 20), new THREE.MeshPhysicalMaterial({ map: floorTex, roughness: 0.25, clearcoat: 0.6 })); fl.rotation.x = -PI / 2; fl.position.z = -3; fl.receiveShadow = true; hall.add(fl); }
    const pillarG = (() => { const g = new THREE.CylinderGeometry(0.42, 0.48, 6, 16, 1); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)); const k = 1 + 0.06 * Math.cos(a * 16); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } g.computeVertexNormals(); return g; })();
    const pillars = []; for (let i = 0; i < 8; i++) { const side = i < 4 ? -1 : 1, k = i % 4; const p = new THREE.Mesh(pillarG, copper); p.position.set(side * 3.4, 3, 3 - k * 3.4); hall.add(p); pillars.push(p);
      for (const y of [0.2, 5.85]) { const c = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.3, 1.2), bronze); c.position.set(side * 3.4, y, 3 - k * 3.4); hall.add(c); } }
    // the hero pillar (stands alone in the centre) with crack lines that glow
    const PIL = V3(0, 0, -3.2);
    const crackTex = canvasTex(256, 512, (x, w, h) => { x.fillStyle = '#000'; x.fillRect(0, 0, w, h); const r = rng(77); x.strokeStyle = '#fff'; for (let i = 0; i < 14; i++) { x.lineWidth = 2 + r() * 4; x.beginPath(); let px = w / 2 + (r() - 0.5) * 40, py = h * 0.45; x.moveTo(px, py); for (let k = 0; k < 8; k++) { px += (r() - 0.5) * 60; py += (r() - 0.5) * 80; x.lineTo(px, py); } x.stroke(); } });
    const heroM = new THREE.MeshStandardMaterial({ color: 0xc8703a, metalness: 0.85, roughness: 0.32, emissiveMap: crackTex, emissive: new THREE.Color(3, 2.2, 1.0), emissiveIntensity: 0 });
    const heroPil = new THREE.Mesh(pillarG, heroM); heroPil.position.set(PIL.x, 3, PIL.z); heroPil.scale.set(1.2, 1, 1.2); hall.add(heroPil);
    { const rear = new THREE.Mesh(new THREE.PlaneGeometry(16, 7), bronze); rear.position.set(0, 3.5, -13); hall.add(rear); const ceil = new THREE.Mesh(new THREE.PlaneGeometry(16, 20), bronze); ceil.rotation.x = PI / 2; ceil.position.set(0, 6, -3); hall.add(ceil);
      const sh = new THREE.Shape(); sh.moveTo(-8, 0); sh.lineTo(8, 0); sh.lineTo(8, 6); sh.lineTo(-8, 6); sh.lineTo(-8, 0); const hole = new THREE.Path(); hole.moveTo(-1.5, 0.05); hole.lineTo(1.5, 0.05); hole.lineTo(1.5, 3.4); hole.absarc(0, 3.4, 1.5, 0, PI, false); hole.lineTo(-1.5, 0.05); sh.holes.push(hole);
      const front = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.6, bevelEnabled: false }), bronze); front.position.z = 6.4; hall.add(front);
      const arch = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.1, 10, 40, PI), GOLD2); arch.position.set(0, 3.4, 7.05); hall.add(arch);
      const step = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.45, 1.6), mat(0xd8c0a0)); step.position.set(0, 0.22, 7.6); hall.add(step); shadowAll(hall); }
    const THRESH = V3(0, 0.45, 7.5);
    // debris + light burst
    const debris = []; { const r = rng(5); for (let i = 0; i < 40; i++) { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.1 + r() * 0.22, 0), copper); S.add(m); C.hideable(m); debris.push({ m, v: V3((r() - 0.5) * 8, 2 + r() * 6, (r() - 0.5) * 8), h: 0.5 + r() * 5, s: V3(r(), r(), r()) }); } }
    const burst = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: new THREE.Color(4, 3.2, 1.6), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); S.add(burst); C.hideable(burst);
    let sparkOn = 0, sparkC = V3(0, 0, 0); const sparks = pts(300, new THREE.Color(3, 2, 0.8), (i, t) => { if (!sparkOn) return [0, -99, 0, 0, 0]; const ph = (t * 0.5 + hash(i)) % 1, a = hash(i + 1) * TAU, e = (hash(i + 2) - 0.2) * 1.6; const r = ph * (2 + hash(i + 3) * 5); return [sparkC.x + Math.cos(a) * Math.cos(e) * r, sparkC.y + Math.sin(e) * r, sparkC.z + Math.sin(a) * Math.cos(e) * r, 0.05 + hash(i + 4) * 0.06, sparkOn * (1 - ph)]; });
    let petalsOn = 0, petalsC = V3(0, 0, 0); const petals = pts(200, new THREE.Color(1.6, 0.7, 1.0), (i, t) => { if (!petalsOn) return [0, -99, 0, 0, 0]; const ph = (t * 0.2 + hash(i)) % 1; return [petalsC.x + (hash(i + 1) - 0.5) * 5 + Math.sin(t + i) * 0.3, petalsC.y + 4 - ph * 4.5, petalsC.z + (hash(i + 2) - 0.5) * 4, 0.06, petalsOn * Math.min(1, (1 - ph) * 3)]; }, false);
    const diyaG = new THREE.Group(); S.add(diyaG); C.hideable(diyaG); { const clay = mat(0xa0502a); for (let i = 0; i < 26; i++) { const a = PI * 0.15 + i / 25 * PI * 0.7, R = 2.4 + (i % 2) * 0.5; const x = THRESH.x + Math.cos(a) * R, z = THRESH.z + 0.2 + Math.sin(a) * R; const d = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.05, 0.05, 10), clay); d.position.set(x, 0.03, z); diyaG.add(d); flame(diyaG, x, 0.05, z, 0.12, 0.26, 0xfff0a0, 0xff6a10); } }
    const silGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: new THREE.Color(4, 1.8, 1.2), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); S.add(silGlow); C.hideable(silGlow);

    // ================================================================ cast + the lion head
    const HIR = gltfChar('assets/myth/hiranyakashipu.glb', { seed: 1.4 }), PRH = gltfChar('assets/myth/prahlada.glb', { seed: 3.9 }), NRS = gltfChar('assets/myth/narasimha.glb', { seed: 9.1, blinkEvery: 9 });
    NRS.B.head.scale.setScalar(0.01); NRS.g.traverse(q => { if (q.isMesh && /^hair/.test(q.name)) q.visible = false; });   // the human head is collapsed; the lion head below takes its place
    const lion = new THREE.Group(); S.add(lion); C.hideable(lion);
    const furM = new THREE.MeshPhysicalMaterial({ color: 0xe8a040, roughness: 0.6, sheen: 0.8, sheenColor: new THREE.Color(0xffd890), sheenRoughness: 0.4 }), maneM = new THREE.MeshPhysicalMaterial({ color: 0xa8521a, roughness: 0.7, sheen: 0.6, sheenColor: new THREE.Color(0xe89050) });
    let jaw; { const skull = new THREE.Mesh(new THREE.SphereGeometry(0.15, 32, 24), furM); skull.scale.set(1, 1.05, 1.05); skull.position.set(0, 0.06, 0); lion.add(skull);
      const muz = new THREE.Mesh(new THREE.SphereGeometry(0.09, 24, 16), furM); muz.scale.set(1.15, 0.8, 1.0); muz.position.set(0, -0.0, 0.12); lion.add(muz);
      const nose = new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 12), mat(0x3a1a14, { roughness: 0.3 })); nose.scale.set(1.3, 0.8, 0.9); nose.position.set(0, 0.03, 0.205); lion.add(nose);
      jaw = new THREE.Group(); jaw.position.set(0, -0.04, 0.06); lion.add(jaw); const jw = new THREE.Mesh(new THREE.SphereGeometry(0.075, 20, 12, 0, TAU, PI / 2, PI / 2), furM); jw.scale.set(1.1, 0.7, 1.3); jw.position.set(0, 0, 0.06); jaw.add(jw);
      const mouthIn = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 10, 0, TAU, PI / 2, PI / 2), mat(0x6a1a1a)); mouthIn.scale.set(0.9, 0.5, 1.1); mouthIn.position.set(0, 0.005, 0.07); jaw.add(mouthIn);
      for (const sx of [-1, 1]) { for (const [jy, par, rot] of [[-0.035, lion, 0], [0.0, jaw, PI]]) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.009, 0.04, 8), mat(0xfff8e8)); f.position.set(sx * 0.035, jy, 0.17); f.rotation.x = rot; par.add(f); }
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.024, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 1.8, 0.4) })); eye.position.set(sx * 0.06, 0.09, 0.135); lion.add(eye); const pu = new THREE.Mesh(new THREE.SphereGeometry(0.011, 10, 8), mat(0x0a0604)); pu.position.set(sx * 0.06, 0.09, 0.155); lion.add(pu);
        const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 0.06, 4, 8), furM); brow.rotation.z = PI / 2 + sx * 0.35; brow.position.set(sx * 0.06, 0.125, 0.14); lion.add(brow);
        const ear = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 10), furM); ear.scale.set(1, 1, 0.5); ear.position.set(sx * 0.12, 0.2, 0.0); lion.add(ear); }
      for (let ring = 0; ring < 3; ring++) for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + ring * 0.12; const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.06 - ring * 0.01, 0.26 + ring * 0.08, 8), maneM); const r = 0.17 + ring * 0.05;
        tuft.position.set(Math.cos(a) * r, 0.05 + Math.sin(a) * r * 1.05 - 0.02, -0.03 - ring * 0.05); tuft.rotation.set(0, 0, a - PI / 2); tuft.rotateX(-0.35 - ring * 0.15); lion.add(tuft); }
      for (let i = 0; i < 14; i++) { const a = PI * 0.15 + i / 13 * PI * 0.7; const b = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.3, 8), maneM); b.position.set(Math.cos(a) * 0.14, -0.12 - Math.sin(a) * 0.05, -0.02 + Math.sin(a) * 0.04); b.rotation.set(PI, 0, 0); lion.add(b); }
      const crown = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.26, 24), GOLD); crown.position.set(0, 0.3, -0.02); lion.add(crown); for (const [y, r] of [[0.19, 0.12], [0.25, 0.1]]) { const t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.012, 8, 24), GOLD); t.rotation.x = PI / 2; t.position.set(0, y, -0.02); lion.add(t); }
      const gem = new THREE.Mesh(new THREE.SphereGeometry(0.02, 12, 8), RUBY); gem.position.set(0, 0.22, 0.1); lion.add(gem); shadowAll(lion); }
    const lionOn = (roar = 0) => { lion.visible = true; NRS.root.updateMatrixWorld(true); const n = NRS.B.neck_01.getWorldPosition(V3(0, 0, 0)); const q = NRS.B.neck_01.getWorldQuaternion(new THREE.Quaternion());
      lion.position.copy(n).add(V3(0, 0.13, 0).applyQuaternion(q)); const e = new THREE.Euler().setFromQuaternion(q, 'YXZ'); lion.rotation.set(0, NRS.root.rotation.y, 0); lion.rotateX(NRS.root.rotation.x); lion.scale.setScalar(1.25); jaw.rotation.x = 0.55 * roar; };
    const TALK = { roar: [HIR, 0.42, 1], every: [PRH, 0, 1], pillar: [HIR, 0, 1], yes: [PRH, 0, 1] };
    const TALKING = (M, t) => { for (const l of window.STB_LINES) { const tk = TALK[l.id]; if (!tk || tk[0] !== M) continue; const a = Bt(l.id), b = Et(l.id), u = (t - a) / (b - a); if (u >= tk[1] && u < tk[2]) return VO(t); } return 0; };
    const L1 = (M, t, p, o = {}) => M.apply(life(M, t, p, Object.assign({ talk: TALKING(M, t), gesture: TALKING(M, t) ? 0.6 : 0 }, o)), t);
    const SIT = -0.5, CHAIR = { hipL: [-1.45, 0, 0.12], hipR: [-1.45, 0, -0.12], knL: [1.45, 0, 0], knR: [1.45, 0, 0], shL: [-0.25, 0, 0.12], shR: [-0.25, 0, -0.12], elL: [-1.0, 0, 0], elR: [-1.0, 0, 0] };
    const P = { fists: { shL: [-0.1, 0, 0.25], shR: [-0.1, 0, -0.25], elL: [-1.3, 0, 0], elR: [-1.3, 0, 0], curlL: 1.5, curlR: 1.5, chest: [-0.1, 0, 0], neck: [-0.15, 0, 0] },
      punch: k => ({ shR: [lerp(-2.4, -1.4, k), 0, -0.2], elR: [lerp(-1.6, -0.1, k), 0, 0], curlR: 1.5, shL: [-0.2, 0, 0.3], elL: [-0.8, 0, 0], curlL: 1.3, chest: [0.1, lerp(-0.3, 0.3, k), 0], spine: [0.05, lerp(-0.2, 0.2, k), 0] }),
      roarL: { shL: [-0.6, 0, 0.9], shR: [-0.6, 0, -0.9], elL: [-1.3, 0, 0], elR: [-1.3, 0, 0], curlL: 1.0, curlR: 1.0, chest: [-0.15, 0, 0] },
      carry: { shL: [-1.1, 0, 0.15], shR: [-1.1, 0, -0.15], elL: [-0.9, 0, 0], elR: [-0.9, 0, 0], curlL: 0.8, curlR: 0.8 },
      claws: { shR: [-2.7, 0, -0.3], elR: [-0.5, 0, 0], curlR: 0.6, shL: [-0.9, 0, 0.3], elL: [-0.8, 0, 0], curlL: 0.6 }, blessHead: { shR: [-1.3, 0.1, -0.1], elR: [-0.7, 0, 0], curlR: 0.2, wrR: [0.5, 0, 0], shL: [-0.3, 0, 0.2], elL: [-0.9, 0, 0] } };
    // ================================================================ lights
    const sun = new THREE.DirectionalLight(0xff9a7a, 2.4); sun.position.set(6, 10, 40); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 5, far: 100 }); sun.shadow.bias = -0.0005; S.add(sun); S.add(sun.target); sun.target.position.set(0, 0, 0);
    const hemi = new THREE.HemisphereLight(0xd8a0c8, 0x4a2a20, 0.7); S.add(hemi); const key = new THREE.PointLight(0xffc890, 0, 8, 1.4); S.add(key); const lamp = new THREE.PointLight(0xffa050, 0, 14, 1.3); lamp.position.set(0, 4, -2); S.add(lamp);
    C.setEnv(d => [0.4 + d.y * 0.15, 0.28 + d.y * 0.12, 0.3 + d.y * 0.2]);
    const lights = (o = {}) => { lion.visible = false; key.intensity = 0; lamp.intensity = o.lamp ?? 6; sun.intensity = o.sun ?? 2.4; sparkOn = 0; petalsOn = 0; heroM.emissiveIntensity = 0; heroPil.visible = true; heroPil.scale.set(1.2, 1, 1.2); C.grade({ exposure: 1.08, gain: [1.05, 0.98, 1.0] }); };
    const keyOn = (M, i = 2.5, col = 0xffc890) => { const h = headPos(M); const ry = M.root.rotation.y; key.color.set(col); key.position.copy(h).add(V3(Math.sin(ry) * 1.2 + Math.cos(ry) * 0.6, 0.4, Math.cos(ry) * 1.2 - Math.sin(ry) * 0.6)); key.intensity = i; };
    const titleHUD = (title, sub, a) => x => { label(x, title, 540, 300, 86, '#ffffff', a, 'EB Garamond', '600', 4); label(x, sub, 540, 378, 30, '#ffc8a0', a, 'EB Garamond', '500', 5); x.save(); x.globalAlpha = a * 0.8; x.fillStyle = '#e8a46a'; x.fillRect(470, 336, 140, 2); x.restore(); };
    const chapter = (s1, s2, a) => x => { label(x, s1, 540, 236, 30, '#f2d79a', a, 'EB Garamond', '600', 6); label(x, s2, 540, 278, 26, '#ffffff', a * 0.85, 'EB Garamond', '400', 1, true); };
    const camFace = (M, dist, side, up, o = {}) => { const h = headPos(M), ry = M.root.rotation.y, f = V3(Math.sin(ry), 0, Math.cos(ry)), sd = V3(Math.cos(ry), 0, -Math.sin(ry)); C.cam(h.clone().addScaledVector(f, dist).addScaledVector(sd, side).add(V3(0, up, 0)), h.clone().add(V3(0, o.dy ?? -0.05, 0)), Object.assign({ fov: 30, aper: 0.012 }, o)); return h; };
    const lionCam = (dist, side, up, o = {}) => { const h = lion.position.clone().add(V3(0, 0.05, 0)), ry = NRS.root.rotation.y, f = V3(Math.sin(ry), 0, Math.cos(ry)), sd = V3(Math.cos(ry), 0, -Math.sin(ry)); C.cam(h.clone().addScaledVector(f, dist).addScaledVector(sd, side).add(V3(0, up, 0)), h.clone().add(V3(0, o.dy ?? 0, 0)), Object.assign({ fov: 32, aper: 0.01 }, o)); };
    // blocking: father near the pillar, the boy facing him
    const HP = V3(-1.3, 0, -1.4), PP = V3(1.2, 0, 0.2);
    const pair = (t, hp, pp, hf = {}, pf = {}) => { place(HIR, HP.x, HP.z, Math.atan2(PP.x - HP.x, PP.z - HP.z), 0); L1(HIR, t, ov(hp, { face: hf })); place(PRH, PP.x, PP.z, Math.atan2(HP.x - PP.x, HP.z - PP.z), 0); L1(PRH, t, ov(pp, { face: pf })); };
    const halo = (M, s, a) => { burst.visible = true; burst.position.copy(headPos(M)).add(V3(0, -0.3, -0.2)); burst.scale.setScalar(s); burst.material.opacity = a; };

    // ================================================================ shots
    const SH = {
      recap(t, u) { lights(); pair(t, P.fists, POSE.namaste, { angry: 0.6 }, { close: 0.6, smile: 0.4 }); keyOn(PRH, 2.5); const k = ease(u); camFace(PRH, lerp(3.2, 1.3, k), 0.5, 0.2, { aper: 0.008, dy: lerp(-0.4, -0.05, k) });
        C.HUD = titleHUD('NARASIMHA', 'PART 3/3 · THE PILLAR', clamp(prog(t, 0.4, 1.0)) * (1 - prog(t, 2.8, 3.4))); },
      roar(t, u) { lights(); pair(t, ov(P.roarL, {}), POSE.namaste, { angry: 1 }, { close: 0.5, smile: 0.3 }); keyOn(HIR, 3, 0xff9a6a); const k = ease(u); camFace(HIR, lerp(1.8, 1.1, k), -0.3, -0.25, { aper: 0.012, dy: 0.05, shake: 0.008 }); C.grade({ gain: [1.1, 0.96, 0.95] }); },
      every(t, u) { lights(); pair(t, P.fists, ov(POSE.namaste, {}), { angry: 0.6 }, { smile: 0.5 }); keyOn(PRH, 3); const k = ease(u); camFace(PRH, lerp(1.4, 1.0, k), 0.3, 0.05, { aper: 0.014 }); },
      pillar(t, u) { lights(); place(HIR, HP.x, HP.z, Math.atan2(PIL.x - HP.x, PIL.z - HP.z), 0); L1(HIR, t, ov(POSE.point, { face: { angry: 0.6, smile: 0.3 } })); place(PRH, PP.x, PP.z, Math.atan2(HP.x - PP.x, HP.z - PP.z), 0); L1(PRH, t, ov(POSE.namaste, { face: { smile: 0.3 } }));
        keyOn(HIR, 2.5, 0xff9a6a); const k = ease(u); C.cam(V3(lerp(3.2, 2.6, k), 1.6, lerp(2.6, 2.0, k)), V3(lerp(-1.0, PIL.x, k), 1.6, lerp(-1.6, PIL.z, k)), { fov: 40, aper: 0.004 }); },
      yes(t, u) { lights(); pair(t, POSE.point, POSE.namaste, { angry: 0.6 }, { smile: 0.7 }); keyOn(PRH, 3); camFace(PRH, lerp(1.1, 0.9, u), -0.2, 0.05, { aper: 0.016 }); },
      strike(t, u, s) { lights(); const hit = 0.55, k = clamp((u - 0.2) / (hit - 0.2)); place(HIR, PIL.x - 1.0, PIL.z + 0.6, Math.atan2(1.0, -0.6), 0); L1(HIR, t, ov(P.punch(ease(k)), { face: { angry: 1, open: 0.4 } }), { energy: 1.4 });
        place(PRH, PP.x, PP.z, Math.atan2(PIL.x - PP.x, PIL.z - PP.z), 0); L1(PRH, t, ov(POSE.namaste, { face: { close: 0.6 } })); heroM.emissiveIntensity = u > hit ? 0.6 + 0.3 * Math.sin(t * 20) : 0;
        C.cam(V3(PIL.x + 2.6, 1.7, PIL.z + 3.0), V3(PIL.x - 0.4, 1.7, PIL.z), { fov: 40, aper: 0.004, shake: u > hit ? 0.04 * Math.exp(-(u - hit) * 6) : 0 }); C.grade({ flash: u > hit ? 0.4 * Math.exp(-(u - hit) * 14) : 0 }); },
      burst(t, u, s) { lights({ lamp: 8 }); const bk = clamp(u / 0.3); heroPil.visible = u < 0.18; heroM.emissiveIntensity = 1.5; sparkOn = 1; sparkC = PIL.clone().add(V3(0, 2, 0));
        debris.forEach(d => { d.m.visible = u > 0.15; const tt = Math.max(0, (u - 0.15) * 3); d.m.position.set(PIL.x + d.v.x * tt * 0.4, Math.max(0.1, d.h + d.v.y * tt * 0.4 - 4.9 * tt * tt * 0.3), PIL.z + d.v.z * tt * 0.4); d.m.rotation.set(d.s.x * tt * 6, d.s.y * tt * 6, 0); });
        burst.visible = true; burst.position.copy(PIL).add(V3(0, 2.4, 0)); burst.scale.setScalar(lerp(1, 9, ease(bk)) * (1 - 0.6 * prog(u, 0.4, 1))); burst.material.opacity = 1;
        const ek = ease(prog(u, 0.15, 0.6)); place(NRS, PIL.x, PIL.z + lerp(0, 0.8, ek), 0, 0); L1(NRS, t, ov(P.roarL, {}), { energy: 1.5 }); lionOn(u > 0.4 ? 0.6 + 0.4 * Math.sin(t * 8) : 0.3);
        place(HIR, PIL.x - 1.6, PIL.z + 1.6, Math.atan2(1.6, -1.6) + 0.3, 0); L1(HIR, t, ov(P.fists, { chest: [-0.25, 0, 0], face: { brow: 1, open: 0.5 } }));
        if (u < 0.45) C.cam(V3(PIL.x + 3.5, 2.0, PIL.z + 5.5), V3(PIL.x, 2.4, PIL.z), { fov: 44, shake: 0.05 }); else lionCam(lerp(2.2, 1.4, ease(prog(u, 0.45, 1))), 0.2, -0.25, { dy: 0.05, shake: 0.015 });
        C.grade({ bloom: 0.5, bloomT: 1.2, flash: u < 0.25 ? 0.6 * (1 - u / 0.25) : 0 }); C.HUD = chapter('NARASIMHA', 'neither man nor beast', clamp(prog(u, 0.55, 0.65)) * (1 - prog(u, 0.9, 1))); },
      door(t, u) { lights({ sun: 2.8 }); const k = ease(u); const p = V3(PIL.x, 0, lerp(PIL.z + 1.5, THRESH.z - 0.4, k)); place(NRS, p.x, p.z, 0, 0); L1(NRS, t, ov(mixP(POSE.walk(t * 3.5), P.carry, 0.6), {}), { energy: 1.0 }); lionOn(0.2);
        NRS.root.updateMatrixWorld(true); const hp = NRS.hands.L.wr.getWorldPosition(V3(0, 0, 0)).lerp(NRS.hands.R.wr.getWorldPosition(V3(0, 0, 0)), 0.5); place(HIR, hp.x - 0.95, hp.z + 0.12, 0, hp.y + 0.12); HIR.root.rotation.z = -PI / 2; L1(HIR, t, ov(P.fists, { face: { brow: 1, open: 0.4 } }));
        C.cam(V3(lerp(3.0, 2.2, k), 1.8, p.z + 3.0), V3(p.x, 1.6, p.z), { fov: 42, aper: 0.003 }); C.HUD = chapter('THE THRESHOLD', '', clamp(prog(u, 0.55, 0.65)) * (1 - prog(u, 0.9, 1))); },
      dusk(t, u) { lights({ sun: 3.0 }); place(NRS, THRESH.x, THRESH.z, 0, THRESH.y - 0.45 + 0.45); L1(NRS, t, P.carry, { energy: 0.8 }); lionOn(0.15);
        NRS.root.updateMatrixWorld(true); const hp = NRS.hands.L.wr.getWorldPosition(V3(0, 0, 0)).lerp(NRS.hands.R.wr.getWorldPosition(V3(0, 0, 0)), 0.5); place(HIR, hp.x - 0.95, hp.z + 0.12, 0, hp.y + 0.12); HIR.root.rotation.z = -PI / 2; L1(HIR, t, ov(P.fists, { face: { brow: 1 } }));
        const k = ease(u); C.cam(V3(lerp(1.5, 0.5, k), lerp(1.2, 2.0, k), THRESH.z - lerp(6.5, 4.5, k)), V3(0, 2.2, THRESH.z + 4), { fov: 46 }); C.grade({ sat: 1.15 });
        C.HUD = x => { const a = clamp(u * 6) * (1 - prog(u, 0.9, 1)); label(x, 'NOT INSIDE · NOT OUTSIDE', 540, 250, 30, '#ffffff', a, 'EB Garamond', '600', 5); label(x, 'NOT DAY · NOT NIGHT', 540, 300, 30, '#ffd0a0', clamp((u - 0.45) * 6) * (1 - prog(u, 0.9, 1)), 'EB Garamond', '600', 5); }; },
      lap(t, u) { lights({ sun: 3.0 }); place(NRS, THRESH.x, THRESH.z - 0.1, 0, THRESH.y + SIT); L1(NRS, t, ov(CHAIR, { shL: [-0.9, 0, 0.3], shR: [-0.9, 0, -0.3], elL: [-0.6, 0, 0], elR: [-0.6, 0, 0], curlL: 0.8, curlR: 0.8 }), { energy: 0.8 }); lionOn(0.25);
        NRS.root.updateMatrixWorld(true); const kn = NRS.B.calf_l.getWorldPosition(V3(0, 0, 0)).lerp(NRS.B.calf_r.getWorldPosition(V3(0, 0, 0)), 0.5); place(HIR, kn.x - 0.95, kn.z + 0.05, 0, kn.y + 0.18); HIR.root.rotation.z = -PI / 2; L1(HIR, t, ov(P.fists, { face: { brow: 1, open: 0.3 } }));
        const k = ease(u); C.cam(V3(lerp(3.2, 2.4, k), lerp(1.4, 1.7, k), THRESH.z + lerp(3.4, 2.6, k)), V3(0, 1.2, THRESH.z), { fov: 40, aper: 0.003 });
        C.HUD = x => { const a = clamp(u * 6) * (1 - prog(u, 0.9, 1)); label(x, 'NOT ON EARTH · NOT IN THE SKY', 540, 250, 30, '#ffffff', a, 'EB Garamond', '600', 5); }; },
      nails(t, u) { lights({ sun: 3.2, lamp: 0 }); place(NRS, THRESH.x, THRESH.z - 0.1, 0, THRESH.y + SIT); L1(NRS, t, ov(CHAIR, P.claws), { energy: 1.2 }); lionOn(0.9); HIR.root.visible = false;
        silGlow.visible = u > 0.55; silGlow.position.copy(lion.position).add(V3(0, 0.3, -1.5)); silGlow.scale.setScalar(6 * ease(prog(u, 0.55, 0.75)) * (1 - prog(u, 0.85, 1)));
        C.cam(V3(0.4, 0.9, THRESH.z - 4.5), V3(0, 1.6, THRESH.z), { fov: 40 }); C.grade({ exposure: 0.85, sat: 1.2, flash: u > 0.6 ? 0.5 * Math.exp(-(u - 0.6) * 10) : 0, bloom: 0.4, bloomT: 1.2 });
        C.HUD = x => { const a = clamp(u * 6) * (1 - prog(u, 0.5, 0.6)); label(x, 'NO WEAPON', 540, 250, 30, '#ffffff', a, 'EB Garamond', '600', 6); }; },
      calm(t, u) { lights({ sun: 2.6 }); place(NRS, 0, 3.0, PI * 0.02, 0); L1(NRS, t, ov(P.roarL, {}), { energy: 1.3 }); lionOn(0.5 + 0.3 * Math.sin(t * 5)); sparkOn = 0.5; sparkC = lion.position.clone();
        const wk = clamp(u * 1.6); const pp = V3(lerp(2.6, 0.5, wk), 0, lerp(0.8, 3.7, wk)); place(PRH, pp.x, pp.z, Math.atan2(0 - pp.x, 3.0 - pp.z), u > 0.7 ? SIT * 0.7 : 0); L1(PRH, t, u > 0.7 ? ov(POSE.crossleg, ov(POSE.namaste, { face: { smile: 0.5, close: 0.4 } })) : ov(POSE.walk(t * 3.5), { face: { smile: 0.3 } }));
        const k = ease(u); C.cam(V3(lerp(2.75, 2.4, k), lerp(1.6, 1.4, k), lerp(6.7, 6.3, k)), V3(0.2, lerp(2.0, 1.2, k), 3.2), { fov: 42, aper: 0.003 }); },   // 2 Dec: start clear of the pillar
      soft(t, u) { lights({ sun: 2.4 }); place(NRS, 0, 3.0, PI * 0.02, 0); L1(NRS, t, ov(mixP(POSE.stand, P.blessHead, ease(clamp(u * 2.5))), { chest: [0.2, 0, 0], neck: [0.3, 0, 0] }), { energy: 0.5 }); lionOn(0.05);
        place(PRH, 0.5, 3.7, Math.atan2(-0.5, -0.7), SIT * 0.7); L1(PRH, t, ov(POSE.crossleg, ov(POSE.namaste, { face: { smile: 0.6, close: 0.6 } }))); halo(PRH, 1.2 * ease(u), 0.5); petalsOn = ease(u); petalsC = V3(0.3, 1.5, 3.4);
        const k = ease(u); if (u < 0.5) lionCam(lerp(1.8, 1.3, k * 2), 0.4, -0.15, { dy: 0.0 }); else C.cam(V3(1.8, 1.4, 6.2), V3(0.3, 1.2, 3.3), { fov: 40, aper: 0.004 }); C.grade({ bloom: 0.3, bloomT: 1.5 }); },
      end(t, u) { lights({ sun: 2.2, lamp: 4 }); diyaG.visible = true; place(NRS, THRESH.x, THRESH.z - 0.1, 0, THRESH.y + SIT); L1(NRS, t, ov(CHAIR, { shL: [-0.5, 0, 0.3], elL: [-1.1, 0, 0], shR: [-0.7, 0, -0.2], elR: [-0.9, 0, 0], curlL: 0.3, curlR: 0.3 }), { energy: 0.4 }); lionOn(0.0);
        NRS.root.updateMatrixWorld(true); const kn = NRS.B.thigh_l.getWorldPosition(V3(0, 0, 0)).lerp(NRS.B.thigh_r.getWorldPosition(V3(0, 0, 0)), 0.5); place(PRH, kn.x, kn.z + 0.25, 0, kn.y - 0.28); L1(PRH, t, ov(CHAIR, ov(POSE.namaste, { face: { smile: 0.6 } })));
        petalsOn = 1; petalsC = THRESH.clone().add(V3(0, 1, 0)); const k = ease(u); C.cam(V3(lerp(0.6, 0.2, k), lerp(1.5, 1.9, k), THRESH.z + lerp(4.5, 6.5, k)), V3(0, 1.4, THRESH.z), { fov: 40, aper: 0.003 }); C.grade({ bloom: 0.3, bloomT: 1.5 }); },
      cta(t, u) { SH.end(t, 1); const a = eo(clamp(u * 2.5));
        C.HUD = x => { let g = x.createLinearGradient(0, 0, 0, 800); g.addColorStop(0, `rgba(26,10,30,${0.9 * a})`); g.addColorStop(1, 'rgba(26,10,30,0)'); x.fillStyle = g; x.fillRect(0, 0, 1080, 800);
          label(x, 'BHAGAVATA PURANA · PART 3/3', 540, 290, 30, '#ffc8a0', a, 'EB Garamond', '500', 5); label(x, 'Narasimha', 540, 380, 100, '#ffffff', a, 'EB Garamond', '500', 0, true); label(x, 'నరసింహ అవతారం', 540, 470, 48, '#ffc8a0', a, 'Noto Sans Telugu', '600');
          label(x, 'FOLLOW FOR MORE STORIES', 540, 1620, 32, '#ffffff', eo(clamp((u - 0.3) * 3)), 'EB Garamond', '600', 5); }; },
    };
    const SRC = {}; for (const l of window.STB_LINES) SRC[l.id] = 'BHAGAVATA PURANA';
    const onFrame = t => { sparks.upd(t); petals.upd(t); };
    const SFX = [['heartbeat', Bt('pillar'), 0.4], ['clang', F('strike', 0.55), 0.8], ['rumble', F('strike', 0.6), 0.7], ['boom', Bt('burst'), 1.0], ['lionroar', F('burst', 0.4), 1.0], ['lionroar', F('nails', 0.45), 0.8], ['wind', Bt('dusk'), 0.45], ['lionroar', Bt('calm') + 0.2, 0.7], ['gong', F('soft', 0.5), 0.35], ['firebed', Bt('end'), 0.3], ['whoosh', 0.2, 0.5], ['bass', Bt('roar') + 0.2, 0.8], ['chime', F('every', 0.3), 0.4], ['thud', F('strike', 0.55), 1.0], ['bass', F('strike', 0.55), 0.9], ['bass', Bt('burst'), 1.0], ['thud', Bt('burst') + 0.2, 0.9], ['riser', Bt('door') - 0.5, 0.5],
      ['whoosh', F('nails', 0.6), 0.8], ['bass', F('nails', 0.6), 0.9], ['chime', F('soft', 0.4), 0.6], ['chime', Bt('end'), 0.5], ['chime', Bt('cta'), 0.5]];
    return C.finish({ SH, SRC, SFX, onFrame });
  },
};
