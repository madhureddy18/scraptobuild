// "బంగారు జింక" — Ramayanam Part 1 — Valmiki Ramayana, Aranya Kanda. CINEMA_KIT real-human 3D + MOCAP walks + Rhubarb lips.
// FILM: a golden deer pulls Rama away from the ashram, so the old sanyasi at the door gets his moment. Twist: the deer is Maricha, the sanyasi is Ravana.
// PLANT: line 1 "Adi jinka kaadu" on the deer's eye turning red. PAY-OFF: the sanyasi's shadow on the ground has TEN HEADS; Sita's foot crosses the line.
// LOOK (new vs Lanka/Kurukshetra): Panchavati at dawn — mint-green forest + pale gold mist, thatched parnashala, Godavari behind; deep green forest with god
// rays for the chase; GREY flashback (Vishwamitra's yagna by the sea); a dark Lanka chamber in colour for "Ravanudu pampadu"; copper-red dusk for the door.
// Ending: the sanyasi's eyes catch red, then the end card.
window.SCENE = {
  assets: ['assets/myth/sita.glb', 'assets/myth/rama.glb', 'assets/myth/lakshmana.glb', 'assets/myth/rakshasa.glb', 'assets/myth/hermit.glb', 'assets/myth/ravana.glb'],
  images: [], setup: { bg: 0x000000, fog: null, fov: 35, bloom: null }, lines: window.STB_LINES,
  build(K, T) {
    const C = window.CINEMA(K, T);
    const { THREE, S, PI, TAU, clamp, lerp, ease, eo, rng, hash, V3, Bt, Et, mat, GOLD, GOLD2, RUBY, canvasTex, softTex, shadowAll, tube, gltfChar, life, POSE, mixP, place, headPos, pts, label, flame } = C;
    const ov = (a, b) => Object.assign({}, a, b, { face: Object.assign({}, a.face || {}, b.face || {}) });
    const sm = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };

    // ================================================================ sky dome + lights + looks
    const domeU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sun: { value: V3(0, 0.3, 1).normalize() }, sunC: { value: new THREE.Color(0, 0, 0) } };
    const dome = new THREE.Mesh(new THREE.SphereGeometry(420, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: domeU,
      vertexShader: `varying vec3 vD; void main(){ vD=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `uniform vec3 top,hor,sunC,sun; varying vec3 vD; void main(){ float h=clamp(vD.y,0.,1.); vec3 c=mix(hor,top,pow(h,0.5)); float sd=max(dot(vD,sun),0.); c+=sunC*(pow(sd,500.)*5.+pow(sd,6.)*0.45); gl_FragColor=vec4(c,1.); }` }));
    dome.renderOrder = -5; S.add(dome);
    S.fog = new THREE.Fog(0xd8e8d0, 25, 200);
    const sun = new THREE.DirectionalLight(0xfff2dc, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; S.add(sun); S.add(sun.target);
    const hemi = new THREE.HemisphereLight(0xdff0ff, 0x4a5a30, 1); S.add(hemi);
    const fireL = new THREE.PointLight(0xff8a3a, 0, 16, 1.6); S.add(fireL);
    const lineL = new THREE.PointLight(0xffb040, 0, 5, 1.6); S.add(lineL);
    const ENV = {}; const mkEnv = (k, f) => { C.setEnv(f); ENV[k] = S.environment; };
    mkEnv('dawn', d => [0.5 + d.y * 0.2, 0.55 + d.y * 0.22, 0.48 + d.y * 0.3]); mkEnv('forest', d => [0.3 + d.y * 0.15, 0.4 + d.y * 0.2, 0.3 + d.y * 0.2]);
    mkEnv('sea', d => [0.55 + d.y * 0.2, 0.58 + d.y * 0.2, 0.6 + d.y * 0.3]); mkEnv('lanka', d => [0.08, 0.05 + d.y * 0.02, 0.07]); mkEnv('dusk', d => [0.35 + d.y * 0.1, 0.2 + d.y * 0.08, 0.16 + d.y * 0.1]);
    const LOOK = {
      dawn: { top: 0x6aa6d8, hor: 0xf6e8c4, fog: 0xdfe8cc, fn: 22, ff: 150, sun: 0xfff0cc, si: 3.0, sp: [-30, 22, 40], hc: 0xe8f4ff, hg: 0x4a5a2a, hi: 1.0, sunC: 0xfff0c0 },
      forest: { top: 0x4a8a8a, hor: 0xc8dcb0, fog: 0x9ab890, fn: 10, ff: 90, sun: 0xfff2c8, si: 3.4, sp: [-20, 40, 15], hc: 0xd8f0d8, hg: 0x2a3a18, hi: 0.7, sunC: 0x000000 },
      sea: { top: 0x4a76a0, hor: 0xb8c8d0, fog: 0xa8b4bc, fn: 40, ff: 300, sun: 0xfff4e0, si: 2.6, sp: [30, 28, 40], hc: 0xd8e4ee, hg: 0x6a5a40, hi: 0.75, sunC: 0xfff0d0 },
      lanka: { top: 0x0e0a16, hor: 0x2a1418, fog: 0x140a0e, fn: 8, ff: 60, sun: 0x8a90c8, si: 0.25, sp: [10, 30, 40], hc: 0x4a3a50, hg: 0x1a0a08, hi: 0.25, sunC: 0x000000 },
      dusk: { top: 0x3a3060, hor: 0xe8804a, fog: 0x8a5048, fn: 22, ff: 160, sun: 0xff9a5a, si: 3.8, sp: [0.5, 12, 40], hc: 0xa07ab0, hg: 0x3a2210, hi: 0.45, sunC: 0xffa060 },
    };
    const look = (k, o = {}) => { const L = Object.assign({}, LOOK[k], o); S.environment = ENV[k]; domeU.top.value.set(L.top); domeU.hor.value.set(L.hor); domeU.sunC.value.set(L.sunC);
      S.fog.color.set(L.fog); S.fog.near = L.fn; S.fog.far = L.ff; sun.color.set(L.sun); sun.intensity = L.si; hemi.color.set(L.hc); hemi.groundColor.set(L.hg); hemi.intensity = L.hi;
      const c = o.c || V3(0, 0, 0); sun.position.set(c.x + L.sp[0], L.sp[1], c.z + L.sp[2]); sun.target.position.copy(c); Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 140 }); sun.shadow.camera.updateProjectionMatrix();
      domeU.sun.value.copy(V3(L.sp[0], L.sp[1], L.sp[2]).normalize()); fireL.intensity = 0; lineL.intensity = 0; C.grade({ exposure: o.exp ?? 1.0 }); };

    // ================================================================ ground, trees, Panchavati ashram, river
    const grassTex = canvasTex(1024, 1024, (x, w, h) => { x.fillStyle = '#5a8a3a'; x.fillRect(0, 0, w, h); const r = rng(3); for (let i = 0; i < 9000; i++) { x.strokeStyle = `rgba(${50 + r() * 60},${100 + r() * 70},${30 + r() * 30},0.5)`; x.lineWidth = 1 + r() * 2; const px = r() * w, py = r() * h; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (r() - 0.5) * 5, py - 6 - r() * 8); x.stroke(); } });
    grassTex.repeat.set(40, 40);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), new THREE.MeshStandardMaterial({ map: grassTex, roughness: 1 })); ground.rotation.x = -PI / 2; ground.receiveShadow = true; S.add(ground);
    const earth = new THREE.Mesh(new THREE.CircleGeometry(6.5, 48), mat(0xb89a6a, { roughness: 1 })); earth.rotation.x = -PI / 2; earth.position.set(0, 0.01, -2.5); earth.receiveShadow = true; S.add(earth);
    const bark = mat(0x4a3324, { roughness: 1 }), leafM = new THREE.MeshStandardMaterial({ color: 0x3f7a34, roughness: 0.8, flatShading: true });
    const canopyTree = (n, seed, where) => { const r = rng(seed), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
      const trunkI = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.18, 0.3, 1, 7).translate(0, 0.5, 0), bark, n), blobI = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), leafM, n * 4); let k = 0;
      for (let i = 0; i < n; i++) { const [x, z, s] = where(r, i); const h = (4 + r() * 4) * s; m4.compose(V3(x, 0, z), q.identity(), V3(s, h, s)); trunkI.setMatrixAt(i, m4);
        for (let j = 0; j < 4; j++) { const a = r() * TAU, rr = (0.6 + r() * 1.4) * s; m4.compose(V3(x + Math.cos(a) * rr, h + (r() - 0.2) * 1.4 * s, z + Math.sin(a) * rr), q.setFromEuler(new THREE.Euler(r(), r(), r())), V3(1.8 + r(), 1.2 + r() * 0.6, 1.8 + r()).multiplyScalar(s)); blobI.setMatrixAt(k, m4); blobI.setColorAt(k, c.setHSL(0.26 + r() * 0.07, 0.45, 0.22 + r() * 0.14)); k++; } }
      trunkI.castShadow = blobI.castShadow = true; blobI.receiveShadow = true; S.add(trunkI); S.add(blobI); };
    // ring around the ashram clearing (open towards the camera side +z and the forest path −x)
    canopyTree(120, 11, r => { let x, z; do { x = (r() - 0.5) * 70; z = -4 + (r() - 0.5) * 60; } while (Math.hypot(x, z + 3) < 9.5 || (z > -1 && Math.abs(x) < 14)); return [x, z, 0.9 + r() * 0.6]; });
    // the chase forest: a long corridor west of the ashram (x −14 … −90), trees both sides
    canopyTree(160, 12, r => { const x = -14 - r() * 80; let z; do { z = -6 + (r() - 0.5) * 40; } while (Math.abs(z + 6) < 3.2); return [x, z, 1.0 + r() * 0.7]; });
    // god rays in the chase forest
    const rayM = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.0, 0.95, 0.75), transparent: true, opacity: 0.08, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    for (let i = 0; i < 14; i++) { const ry = new THREE.Mesh(new THREE.PlaneGeometry(1.4 + hash(i) * 1.6, 26), rayM); ry.position.set(-18 - i * 5.5, 10, -6 + (hash(i + 3) - 0.5) * 8); ry.rotation.set(0, PI / 2 + (hash(i) - 0.5) * 0.4, -0.35); S.add(ry); }
    // the parnashala: bamboo walls, thatched roof, doorway facing +z
    const HUT = V3(0, 0, -5.5);
    { const g = new THREE.Group(); g.position.copy(HUT); S.add(g); const bam = mat(0xa07a44, { roughness: 0.9 });
      for (let i = -8; i <= 8; i++) for (const [x, z, ry] of [[i * 0.25, 1.6, 0], [i * 0.25, -1.6, 0]]) { if (z > 0 && Math.abs(i) < 2) continue; const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 2.2, 6), bam); p.position.set(x, 1.1, z); g.add(p); }
      for (let i = -6; i <= 6; i++) for (const sx of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 2.2, 6), bam); p.position.set(sx * 2.05, 1.1, i * 0.26); g.add(p); }
      const roof = new THREE.Mesh(new THREE.ConeGeometry(3.4, 2.2, 4, 1, true), new THREE.MeshStandardMaterial({ color: 0xc8a050, roughness: 1, side: THREE.DoubleSide, map: canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#c8a050'; x.fillRect(0, 0, w, h); const r = rng(4); for (let i = 0; i < 900; i++) { x.strokeStyle = `rgba(${120 + r() * 80},${90 + r() * 50},${30 + r() * 30},0.6)`; x.beginPath(); const px = r() * w; x.moveTo(px, 0); x.lineTo(px + (r() - 0.5) * 8, h); x.stroke(); } }) }));
      roof.position.y = 3.25; roof.rotation.y = PI / 4; roof.scale.set(1, 1, 0.75); g.add(roof); const lint = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.12, 0.14), bam); lint.position.set(0, 2.0, 1.62); g.add(lint);
      const dark = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 2.0), new THREE.MeshBasicMaterial({ color: 0x140c06 })); dark.position.set(0, 1.0, 1.55); g.add(dark); shadowAll(g); }
    // tulasi altar, water pot, a mat; the Godavari behind the ashram
    { const alt = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.7, 0.7), mat(0xd8b07a, { roughness: 0.9 })); alt.position.set(2.6, 0.35, -2.2); alt.castShadow = true; S.add(alt);
      for (let i = 0; i < 12; i++) { const l = new THREE.Mesh(new THREE.IcosahedronGeometry(0.16, 0), mat(0x2f6a2a, { flatShading: true })); l.position.set(2.6 + (hash(i) - 0.5) * 0.4, 0.85 + hash(i + 3) * 0.4, -2.2 + (hash(i + 5) - 0.5) * 0.4); S.add(l); }
      const pot = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), mat(0xa0502a, { roughness: 0.7 })); pot.position.set(-3.4, 0.22, -3.8); pot.castShadow = true; S.add(pot); }
    const river = new THREE.Mesh(new THREE.PlaneGeometry(300, 18), new THREE.MeshStandardMaterial({ color: 0x5a8aa8, roughness: 0.15, metalness: 0.3 })); river.rotation.x = -PI / 2; river.position.set(0, 0.03, -40); S.add(river);

    // ================================================================ flashback set (far east): Vishwamitra's yagna by the sea
    const FB = V3(220, 0, 0);
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(600, 300), new THREE.MeshStandardMaterial({ color: 0x3a6a90, roughness: 0.2, metalness: 0.4 })); sea.rotation.x = -PI / 2; sea.position.set(FB.x, 0.04, FB.z - 170); S.add(sea);
    const sand = new THREE.Mesh(new THREE.PlaneGeometry(120, 40), mat(0xd8c090, { roughness: 1 })); sand.rotation.x = -PI / 2; sand.position.set(FB.x, 0.02, FB.z - 8); sand.receiveShadow = true; S.add(sand);
    { const k = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.9, 0.5, 4), mat(0xa8683a, { roughness: 0.9 })); k.position.set(FB.x - 2, 0.25, FB.z + 1); k.rotation.y = PI / 4; S.add(k);
      for (let i = 0; i < 5; i++) { const f = flame(S, FB.x - 2 + (hash(i) - 0.5) * 0.6, 0.5, FB.z + 1 + (hash(i + 2) - 0.5) * 0.6, 0.6, 1.4 + hash(i) * 0.6); f.rotation.y = i * 0.7; } }
    canopyTree(30, 21, r => [FB.x - 30 + r() * 60, FB.z + 10 + r() * 20, 1 + r() * 0.5]);

    // ================================================================ Lanka chamber (far west): Ravana in the dark, one torch
    const LK = V3(-260, 0, 0);
    { const fl = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), mat(0x1a1420, { roughness: 0.3, metalness: 0.2 })); fl.rotation.x = -PI / 2; fl.position.set(LK.x, 0.02, LK.z); S.add(fl);
      const back = new THREE.Mesh(new THREE.BoxGeometry(14, 9, 0.6), mat(0x241826, { roughness: 0.6 })); back.position.set(LK.x, 4.5, LK.z - 3); S.add(back);
      const halo = new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.12, 12, 64), GOLD); halo.position.set(LK.x, 3.4, LK.z - 2.6); S.add(halo);
      const seat = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.6, 1.3), mat(0x7a0a18, { roughness: 0.6 })); seat.position.set(LK.x, 0.3, LK.z - 1.2); S.add(seat);
      const backR = new THREE.Mesh(new THREE.BoxGeometry(1.9, 2.6, 0.25), GOLD2); backR.position.set(LK.x, 1.6, LK.z - 1.85); S.add(backR); }
    const lankaL = new THREE.PointLight(0xff8a3a, 0, 12, 1.4); lankaL.position.set(LK.x + 2.2, 2.6, LK.z + 1); S.add(lankaL);

    // ================================================================ the golden deer (code-built: fur with silver spots, legs on hinges, head turns, eyes can glow red)
    const furTex = canvasTex(512, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#f6c64a'); g.addColorStop(0.6, '#e2a02c'); g.addColorStop(1, '#f6ead0'); x.fillStyle = g; x.fillRect(0, 0, w, h); const r = rng(6);
      for (let i = 0; i < 140; i++) { x.fillStyle = `rgba(250,248,240,${0.7 + r() * 0.3})`; x.beginPath(); x.ellipse(r() * w, 30 + r() * 120, 5 + r() * 6, 4 + r() * 4, r() * 3, 0, TAU); x.fill(); } });
    const furM = new THREE.MeshPhysicalMaterial({ map: furTex, roughness: 0.55, metalness: 0.25, sheen: 1, sheenColor: new THREE.Color(1, 0.85, 0.4), emissive: 0x3a2000, emissiveIntensity: 0.6 });
    const legM = new THREE.MeshPhysicalMaterial({ color: 0xe0a438, roughness: 0.5, metalness: 0.25, sheen: 1, sheenColor: new THREE.Color(1, 0.85, 0.4) }), hoofM = mat(0x2a1a10);
    const eyeM = new THREE.MeshStandardMaterial({ color: 0x120804, roughness: 0.15, emissive: 0x000000 }), antM = new THREE.MeshStandardMaterial({ color: 0xf4f0e8, metalness: 0.8, roughness: 0.25 });
    const DEER = new THREE.Group(); S.add(DEER); C.hideable(DEER);
    const body = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), furM); body.scale.set(0.27, 0.3, 0.6); body.position.y = 0.98; DEER.add(body);
    const chest = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), furM); chest.scale.set(0.25, 0.3, 0.28); chest.position.set(0, 1.04, 0.36); DEER.add(chest);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.16, 0.62, 12), furM); neck.position.set(0, 1.34, 0.58); neck.rotation.x = 0.62; DEER.add(neck);
    const headG = new THREE.Group(); headG.position.set(0, 1.62, 0.76); DEER.add(headG);
    { const sk = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), furM); sk.scale.set(0.11, 0.12, 0.2); sk.position.z = 0.06; headG.add(sk);
      const sn = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), furM); sn.scale.set(0.07, 0.07, 0.11); sn.position.set(0, -0.03, 0.2); headG.add(sn);
      const nose = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), hoofM); nose.position.set(0, -0.02, 0.31); headG.add(nose);
      for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.026, 14, 10), eyeM); e.position.set(sx * 0.085, 0.03, 0.11); headG.add(e); const hl = new THREE.Mesh(new THREE.SphereGeometry(0.006, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff })); hl.position.set(sx * 0.1, 0.042, 0.126); headG.add(hl);
        const ear = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.16, 8), furM); ear.position.set(sx * 0.1, 0.12, -0.04); ear.rotation.set(-0.3, 0, -sx * 0.9); headG.add(ear);
        const a1 = tube([V3(sx * 0.05, 0.1, -0.02), V3(sx * 0.1, 0.3, -0.06), V3(sx * 0.16, 0.48, -0.02), V3(sx * 0.2, 0.62, 0.04)], () => 0.014, 6, 12); headG.add(new THREE.Mesh(a1, antM));
        const a2 = tube([V3(sx * 0.11, 0.32, -0.05), V3(sx * 0.06, 0.44, 0.06), V3(sx * 0.04, 0.52, 0.1)], () => 0.01, 6, 8); headG.add(new THREE.Mesh(a2, antM)); } }
    const eyeGlow = [-1, 1].map(sx => { const s2 = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: new THREE.Color(3, 0.2, 0.05), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); s2.position.set(sx * 0.085, 0.03, 0.13); s2.scale.setScalar(0.001); headG.add(s2); return s2; });
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.18, 8), new THREE.MeshStandardMaterial({ color: 0xf6f0e0 })); tail.position.set(0, 1.12, -0.6); tail.rotation.x = -2.2; DEER.add(tail);
    const LEGS = [[-0.13, 0.36], [0.13, 0.36], [-0.13, -0.4], [0.13, -0.4]].map(([x, z]) => { const hip = new THREE.Group(); hip.position.set(x, 0.98, z); DEER.add(hip);
      const up = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.04, 0.48, 8).translate(0, -0.24, 0), legM); hip.add(up); const knee = new THREE.Group(); knee.position.y = -0.48; hip.add(knee);
      const lo = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.025, 0.46, 8).translate(0, -0.23, 0), legM); knee.add(lo); const hf = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.05, 8), hoofM); hf.position.y = -0.47; knee.add(hf); return { hip, knee }; });
    shadowAll(DEER);
    // place the deer: feet at (x,z), facing ry; run 0..1 = gallop; look 0..1 = head turned back; red 0..1 = eyes glow
    const deer = (t, x, z, ry, o = {}) => { DEER.visible = true; const run = o.run || 0, ph = t * 9;
      DEER.position.set(x, run ? Math.abs(Math.sin(ph)) * 0.14 : 0, z); DEER.rotation.set(run ? Math.sin(ph) * 0.06 : 0, ry, o.fall || 0);
      LEGS.forEach((L, i) => { const front = i < 2, off = (i % 2) * 0.35 + (front ? 0 : PI); const sw = run ? Math.sin(ph + off) * 0.75 : Math.sin(t * 1.2 + i) * 0.03 + (o.fall ? 0.8 : 0);
        L.hip.rotation.x = sw; L.knee.rotation.x = run ? (front ? -1 : 1) * Math.max(0, Math.sin(ph + off + 1.2)) * 0.9 : 0; });
      const graze = o.graze ? Math.max(0, Math.sin(t * 0.8)) * 0.9 : 0; headG.rotation.set(graze + (run ? Math.sin(ph * 2) * 0.05 : 0), (o.look || 0) * 2.4, 0);
      const r = o.red || 0; eyeM.emissive.setRGB(r * 1.6, r * 0.1, 0); eyeGlow.forEach(g => g.scale.setScalar(0.001 + r * 0.16)); };
    const deerEye = (sx = 1) => { DEER.updateMatrixWorld(true); return headG.localToWorld(V3(sx * 0.085, 0.03, 0.12)); };
    // golden glitter around the deer
    let glitter = null; const gPts = pts(200, new THREE.Color(3, 2.2, 0.8), (i, t) => { if (!glitter) return [0, -999, 0, 0, 0]; const ph = (t * 0.3 + hash(i)) % 1;
      return [glitter.x + (hash(i + 1) - 0.5) * 2.4, 0.3 + ph * 2.4, glitter.z + (hash(i + 2) - 0.5) * 2.4, 0.03 + hash(i + 3) * 0.03, Math.sin(ph * PI) * (0.5 + 0.5 * Math.sin(t * 6 + i))]; });
    // gold dust when the deer becomes Maricha
    let dust = null; const dPts = pts(260, new THREE.Color(3, 2.0, 0.6), (i, t) => { if (!dust) return [0, -999, 0, 0, 0]; const lt = t - dust.t; if (lt < 0 || lt > 2.2) return [0, -999, 0, 0, 0];
      return [dust.p.x + (hash(i) - 0.5) * 1.6 * (0.4 + lt), 0.3 + hash(i + 1) * 1.4 + lt * (0.4 + hash(i + 2)), dust.p.z + (hash(i + 3) - 0.5) * 1.6 * (0.4 + lt), 0.035, Math.max(0, 1 - lt / 2.2)]; });

    // ================================================================ props: bow, arrow, staff, bowl, the glowing line, the ten-headed shadow caster
    const bowG = new THREE.Group(); { const pts2 = []; for (let i = 0; i <= 16; i++) { const u = i / 16, y = (u - 0.5) * 1.5; pts2.push(V3(0.12 * Math.cos((u - 0.5) * PI) - 0.02 * Math.abs(u - 0.5) * 6 * (Math.abs(u - 0.5) > 0.42 ? 1 : 0), y, 0)); }
      bowG.add(new THREE.Mesh(tube(pts2, u => 0.016 * (1 - Math.abs(u - 0.5) * 0.8), 6, 32), mat(0x5a3018, { roughness: 0.5 })));
      const str = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.0025, 1.48, 4), mat(0xeee2c4)); str.position.x = -0.0; bowG.add(str);
      for (const y of [-0.45, 0.45]) { const b = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.006, 6, 12), GOLD); b.position.set(0.11, y, 0); b.rotation.x = PI / 2; bowG.add(b); } S.add(bowG); C.hideable(bowG); shadowAll(bowG); }
    const arrow = new THREE.Group(); { const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.9, 5), mat(0x6a4422)); sh.rotation.z = PI / 2; arrow.add(sh); const tip = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.07, 6), mat(0xc8ccd8, { metalness: 0.8, roughness: 0.3 })); tip.rotation.z = -PI / 2; tip.position.x = 0.48; arrow.add(tip);
      const fl = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.04), mat(0xf0e8d8, { side: THREE.DoubleSide })); fl.position.x = -0.42; arrow.add(fl); S.add(arrow); C.hideable(arrow); }
    const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.024, 1.8, 6), mat(0x6a4422, { roughness: 0.8 })); S.add(staff); C.hideable(staff); staff.castShadow = true;
    const bowl = new THREE.Group(); { const b = new THREE.Mesh(new THREE.SphereGeometry(0.12, 18, 10, 0, TAU, PI / 2, PI / 2), mat(0xd8a640, { metalness: 0.7, roughness: 0.3, side: THREE.DoubleSide })); bowl.add(b);
      const rice = new THREE.Mesh(new THREE.CircleGeometry(0.11, 18), mat(0xf4ecd4)); rice.rotation.x = -PI / 2; rice.position.y = -0.02; bowl.add(rice); for (let i = 0; i < 4; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), mat([0xe2541e, 0xf0a020, 0x3e8a3a, 0xe2541e][i])); f.position.set((hash(i) - 0.5) * 0.12, 0.0, (hash(i + 2) - 0.5) * 0.12); bowl.add(f); } S.add(bowl); C.hideable(bowl); }
    const LINEZ = -0.85;
    const lineM = new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 1.9, 0.6), transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false });
    const lineMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.06), lineM); lineMesh.rotation.x = -PI / 2; S.add(lineMesh); C.hideable(lineMesh);
    const lineHalo = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.5), new THREE.MeshBasicMaterial({ map: softTex, color: new THREE.Color(1.4, 0.7, 0.15), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); lineHalo.rotation.x = -PI / 2; S.add(lineHalo); C.hideable(lineHalo);
    const showLine = (k, t) => { const L0 = -3.2, L1 = 3.2, len = (L1 - L0) * k; lineMesh.visible = lineHalo.visible = k > 0.001; const fl = 0.85 + 0.15 * Math.sin(t * 9) * Math.sin(t * 3.3);
      lineMesh.scale.set(Math.max(0.001, len), 1, 1); lineMesh.position.set(L0 + len / 2, 0.035, LINEZ); lineHalo.scale.set(Math.max(0.001, len), 1, 1); lineHalo.position.set(L0 + len / 2, 0.03, LINEZ); lineM.opacity = 0.95 * fl;
      lineL.intensity = 3 * k * fl; lineL.position.set(L0 + len * 0.6, 0.4, LINEZ); return V3(L0 + len, 0.03, LINEZ); };
    // the sanyasi's shadow on the earth, stretched toward the hut by the low sun: one body, TEN crowned heads (a ground decal, so it reads in every frame)
    const shadowTex = canvasTex(512, 1024, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = '#000';
      x.beginPath(); x.moveTo(w / 2 - 44, h); x.lineTo(w / 2 - 70, h * 0.42); x.lineTo(w / 2 + 70, h * 0.42); x.lineTo(w / 2 + 44, h); x.fill();          // robe + body
      x.beginPath(); x.moveTo(w / 2 - 120, h * 0.44); x.lineTo(w / 2 - 150, h * 0.3); x.lineTo(w / 2 + 150, h * 0.3); x.lineTo(w / 2 + 120, h * 0.44); x.fill();   // shoulders
      for (let i = 0; i < 10; i++) { const k = (i - 4.5) / 4.5, cx = w / 2 + k * 215, cy = h * 0.2 + Math.abs(k) * 60; x.beginPath(); x.ellipse(cx, cy, 34, 46, 0, 0, TAU); x.fill();
        x.beginPath(); x.moveTo(cx - 24, cy - 32); x.lineTo(cx, cy - 92); x.lineTo(cx + 24, cy - 32); x.fill(); x.beginPath(); x.moveTo(w / 2 + k * 60, h * 0.3); x.lineTo(cx, cy + 30); x.lineWidth = 34; x.strokeStyle = '#000'; x.stroke(); } });
    const shadowM = new THREE.MeshBasicMaterial({ map: shadowTex, color: 0x1a0a14, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    const shadowDecal = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 4.8), shadowM); shadowDecal.rotation.x = -PI / 2; S.add(shadowDecal); C.hideable(shadowDecal);
    const showShadow = (a, sanZ) => { shadowDecal.visible = a > 0.001; shadowM.opacity = 0.72 * a; shadowDecal.position.set(0.1, 0.04, sanZ - 2.4); };

    // ================================================================ CAST
    const SITA = gltfChar('assets/myth/sita.glb', { seed: 3.3 }), RAMA = gltfChar('assets/myth/rama.glb', { seed: 1.7, blinkEvery: 4.3 }), LAK = gltfChar('assets/myth/lakshmana.glb', { seed: 2.9, blinkEvery: 3.7 }),
      MAR = gltfChar('assets/myth/rakshasa.glb', { seed: 8.1 }), SAN = gltfChar('assets/myth/hermit.glb', { seed: 5.2, blinkEvery: 6 }), RAV = gltfChar('assets/myth/ravana.glb', { seed: 6.1, blinkEvery: 5.2 });
    C.adorn(SITA, { haar: 2, kankana: true, kundala: 'gold', anklet: true }); C.adorn(RAMA, { haar: 1, keyura: true, kankana: true }); C.adorn(LAK, { haar: 1, keyura: true, kankana: true });
    C.adorn(MAR, { keyura: true, belt: true }); C.adorn(SAN, { haar: 1 }); C.adorn(RAV, C.ADORN.king);
    const P = {
      stand: POSE.stand, point: POSE.point, namaste: POSE.namaste,
      bowHold: { shL: [-0.35, 0, 0.2], elL: [-0.9, 0, 0], curlL: 1.3, shR: [0.05, 0, -0.12], elR: [-0.3, 0, 0] },
      bowAim: { shL: [-1.5, 0.15, 0.1], elL: [0, 0, 0], curlL: 1.3, shR: [-1.45, -0.35, -0.2], elR: [-2.1, 0, 0], curlR: 0.9, chest: [0, 0.25, 0], neck: [0, -0.25, 0] },
      plead: { shL: [-0.9, 0, 0.3], shR: [-0.9, 0, -0.3], elL: [-1.2, 0, 0], elR: [-1.2, 0, 0], wrL: [0.3, 0, 0], wrR: [0.3, 0, 0], curlL: 0.3, curlR: 0.3, chest: [0.08, 0, 0], neck: [0.06, 0, 0] },
      offer: { shL: [-0.85, 0, 0.18], shR: [-0.85, 0, -0.18], elL: [-1.0, 0, 0], elR: [-1.0, 0, 0], curlL: 0.6, curlR: 0.6, neck: [0.1, 0, 0] },
      draw: { spine: [0.45, 0, 0], chest: [0.2, 0, 0], neck: [0.2, 0, 0], shR: [-0.75, 0.25, -0.25], elR: [-0.25, 0, 0], curlR: 1.4, shL: [-0.1, 0, 0.25], elL: [-0.4, 0, 0], hipL: [-0.6, 0, 0.05], hipR: [-0.1, 0, -0.05], knL: [0.9, 0, 0], knR: [0.3, 0, 0], drop: -0.18 },
      staffHold: { shR: [-0.55, 0, -0.18], elR: [-0.9, 0, 0], curlR: 1.4, shL: [-0.3, 0, 0.2], elL: [-1.2, 0, 0], curlL: 0.8, chest: [0.12, 0, 0], neck: [0.1, 0, 0] },
      cry: { chest: [-0.2, 0, 0], neck: [-0.35, 0, 0], shL: [-2.2, 0, 0.5], shR: [-2.2, 0, -0.5], elL: [-0.6, 0, 0], elR: [-0.6, 0, 0], curlL: 0.8, curlR: 0.8, hipL: [-1.45, 0, 0.15], hipR: [-1.45, 0, -0.15], knL: [2.2, 0, 0], knR: [2.2, 0, 0], drop: -0.55 },
      fling: { chest: [-0.35, 0, 0], neck: [-0.3, 0, 0], shL: [-2.6, 0, 0.8], shR: [-2.6, 0, -0.8], elL: [-0.3, 0, 0], elR: [-0.3, 0, 0], hipL: [-0.6, 0, 0.2], hipR: [0.3, 0, -0.2], knL: [0.8, 0, 0], knR: [0.4, 0, 0] },
      charge: { chest: [0.25, 0, 0], shL: [-1.4, 0, 0.6], shR: [-1.4, 0, -0.6], elL: [-0.6, 0, 0], elR: [-0.6, 0, 0], curlL: 1.4, curlR: 1.4, neck: [-0.15, 0, 0] },
      throne: { hipL: [-1.4, 0, 0.22], hipR: [-1.4, 0, -0.22], knL: [1.4, 0, 0], knR: [1.4, 0, 0], shL: [-0.35, 0, 0.32], shR: [-0.35, 0, -0.32], elL: [-1.15, 0, 0], elR: [-1.15, 0, 0], curlL: 0.6, curlR: 0.5, chest: [-0.06, 0, 0], neck: [-0.04, 0, 0], drop: -0.46 },
      send: { hipL: [-1.4, 0, 0.22], hipR: [-1.4, 0, -0.22], knL: [1.4, 0, 0], knR: [1.4, 0, 0], shR: [-1.35, 0.4, -0.2], elR: [-0.15, 0, 0], curlR: 0.2, shL: [-0.35, 0, 0.32], elL: [-1.15, 0, 0], drop: -0.46, chest: [0.05, 0.15, 0] },
    };
    const act = (M, t, pose, face = {}, o = {}) => { M.apply(life(M, t, ov(pose, { face }), Object.assign({ energy: 0.5 }, o)), t); };
    const walk = (M, t, lt, from, to, speed, clip = 'q_walk_loop') => { const d = to.clone().sub(from), L = d.length(), k = Math.min(1, lt * speed / L), p = from.clone().lerp(to, k); place(M, p.x, p.z, Math.atan2(d.x, d.z), 0);
      M.apply(life(M, t, P.stand, { energy: 0.3 }), t); if (k < 1) C.mocap(M, clip, lt, { loop: 'wrap' }); return p; };
    const hand = (M, s = 'l') => { M.root.updateMatrixWorld(true); return M.B['hand_' + s].getWorldPosition(V3(0, 0, 0)); };
    const holdBow = M => { const h = hand(M, 'l'); bowG.visible = true; bowG.position.copy(h); bowG.rotation.set(0, M.root.rotation.y - PI / 2, 0); };
    const eyeOf = (M, side = 1) => { const ry = M.root.rotation.y, f = V3(Math.sin(ry), 0, Math.cos(ry)), sd = V3(Math.cos(ry), 0, -Math.sin(ry)); return headPos(M).add(V3(0, 0.033, 0)).addScaledVector(f, 0.11).addScaledVector(sd, 0.032 * side); };
    const close = (M, back = 0.95, side = 0.25, up = 0.02, fov = 30, aper = 0.012) => { const h = headPos(M), ry = M.root.rotation.y, f = V3(Math.sin(ry), 0, Math.cos(ry)), sd = V3(Math.cos(ry), 0, -Math.sin(ry));
      C.cam(h.clone().addScaledVector(f, back).addScaledVector(sd, side).add(V3(0, up, 0)), h.clone().add(V3(0, -0.02, 0)), { fov, aper }); };
    const ots = (M, target, back = 0.85, side = 0.15, up = 0.1, fov = 36, aper = 0.006) => { const h = headPos(M), d = target.clone().sub(h).setY(0).normalize(), sd = V3(-d.z, 0, d.x); C.cam(h.clone().addScaledVector(d, -back).addScaledVector(sd, side).add(V3(0, up, 0)), target, { fov, aper }); };
    const SITA_P = V3(0.4, 0, -2.0), LAK_P = V3(-1.6, 0, -1.2), RAMA_P = V3(1.9, 0, -0.9), DEER_P = V3(-6.5, 0, -8.5);
    const ashram = (t, o = {}) => { look(o.look || 'dawn', { c: V3(0, 0, -3), exp: o.exp }); glitter = null; };

    // ================================================================ SHOTS
    const SH = {
      // 01 — extreme close on the deer's eye: gold fur, a calm dark eye … on "kaadu" it burns red
      hook(t, u, s) { const lt = t - s.t0; ashram(t); deer(t, DEER_P.x, DEER_P.z, PI * 0.55, { red: sm(0.85, 1.25, lt) });
        place(SITA, SITA_P.x, SITA_P.z, -0.4, 0); act(SITA, t, P.stand);
        const e = deerEye(1); DEER.updateMatrixWorld(true); const cp = headG.localToWorld(V3(0.62 - lt * 0.05, 0.1, 0.42)); C.cam(cp, e.clone().add(V3(0, 0.01, 0)), { fov: 30, aper: 0.02 }); C.grade({ vig: 0.5, exposure: lerp(1.0, 0.85, sm(0.85, 1.3, lt)) }); },
      // 02 — wide Panchavati at dawn: hut, tulasi, mist; the golden deer steps out of the trees, glittering; Sita turns
      panch(t, u, s) { const lt = t - s.t0; ashram(t); glitter = V3(DEER_P.x, 0, DEER_P.z);
        const dp = V3(lerp(-9, DEER_P.x, sm(0, 2.0, lt)), 0, lerp(-10, DEER_P.z, sm(0, 2.0, lt))); deer(t, dp.x, dp.z, PI * 0.55, { graze: lt > 2.2 }); glitter = dp;
        place(SITA, SITA_P.x, SITA_P.z, lerp(0.2, -0.9, sm(1.6, 2.6, lt)), 0); act(SITA, t, P.stand, { look: [lt > 2.2 ? -0.5 : 0, 0], smile: sm(2.4, 3.2, lt) * 0.6 });
        place(RAMA, RAMA_P.x, RAMA_P.z, -0.6, 0); act(RAMA, t, P.stand); place(LAK, LAK_P.x, LAK_P.z, 0.6, 0); act(LAK, t, P.stand); holdBow(RAMA);
        const k = ease(clamp(lt / (s.t1 - s.t0))); C.cam(V3(lerp(7, 4.5, k), lerp(5.5, 2.4, k), lerp(9, 6.5, k)), V3(lerp(-1, -2.5, k), 1.2, -4), { fov: 42 }); },
      // 03 — Sita, delighted, points: "Swami, aa jinka naaku kaavali"; reverse over her shoulder onto the deer
      want(t, u, s) { const lt = t - s.t0; ashram(t); const dp = DEER_P; deer(t, dp.x, dp.z, PI * 0.55, { graze: true }); glitter = dp;
        place(SITA, SITA_P.x, SITA_P.z, -0.9, 0); act(SITA, t, mixP(P.stand, P.point, sm(0.2, 0.7, lt)), { smile: 0.7, look: [-0.2, 0.05] }, { talk: 1 });
        place(RAMA, RAMA_P.x, RAMA_P.z, -0.6, 0); act(RAMA, t, P.stand, { smile: 0.2 }); holdBow(RAMA);
        if (lt < (s.t1 - s.t0) * 0.62) close(SITA, 1.0, -0.2, 0.02, 30); else ots(SITA, V3(dp.x, 1.1, dp.z), 0.8, 0.18, 0.05, 30); },
      // 04 — Lakshmana, uneasy, eyes on the deer: "Annayya, idi maayala undi"
      maaya(t, u, s) { const lt = t - s.t0; ashram(t); deer(t, DEER_P.x, DEER_P.z, PI * 0.55, { graze: true }); glitter = DEER_P;
        place(LAK, LAK_P.x, LAK_P.z, -0.3, 0); act(LAK, t, P.stand, { angry: 0.35, look: [-0.5, 0], brow: -0.2 }, { talk: 1 });
        place(SITA, SITA_P.x, SITA_P.z, -0.9, 0); act(SITA, t, P.stand, { smile: 0.4 }); place(RAMA, RAMA_P.x, RAMA_P.z, -0.9, 0); act(RAMA, t, P.stand); holdBow(RAMA);
        close(LAK, 1.0, 0.22, 0.0, 28, 0.014); },
      // 05 — Rama turns, calm: "Seetaki kaapala undu, Lakshmana" — lifts the bow and goes
      guard(t, u, s) { const lt = t - s.t0; ashram(t); deer(t, DEER_P.x - sm(1.2, 2.2, lt) * 2, DEER_P.z, PI * 0.55 + PI * sm(1.0, 1.4, lt), { run: lt > 1.4 }); glitter = DEER_P;
        place(LAK, LAK_P.x, LAK_P.z, 0.8, 0); act(LAK, t, P.stand, { angry: 0.15 }); place(SITA, SITA_P.x, SITA_P.z, -0.5, 0); act(SITA, t, P.stand, { smile: 0.3 });
        if (lt < 1.35) { place(RAMA, RAMA_P.x, RAMA_P.z, -1.4, 0); act(RAMA, t, mixP(P.stand, P.bowHold, sm(0.6, 1.2, lt)), { smile: 0.15, look: [-0.3, 0] }, { talk: 1 }); holdBow(RAMA); close(RAMA, 1.0, -0.25, 0.0, 30); }
        else { const p = walk(RAMA, t, lt - 1.35, RAMA_P, V3(-8, 0, -8), 1.35); holdBow(RAMA); C.cam(V3(3.5, 1.6, 2.5), V3(p.x, 1.2, p.z), { fov: 38 }); } },
      // 06 — the chase: god rays, the deer bounding ahead, Rama following deeper; the deer looks back — its eyes red (only we see)
      chase(t, u, s) { const lt = t - s.t0, D = s.t1 - s.t0; look('forest', { c: V3(-40, 0, -6) }); const dx = lerp(-18, -70, lt / (D + 0.6)), rx = dx + 9 - lt * 0.15;
        const lookBack = sm(D * 0.42, D * 0.5, lt) * (1 - sm(D * 0.68, D * 0.76, lt)); deer(t, dx, -6, -PI / 2, { run: 1, look: lookBack, red: lookBack });
        const rp = walk(RAMA, t, lt, V3(rx + 0.01, 0, -6.2), V3(rx - 0.01, 0, -6.2), 0.0001, 'q_jog_fwd_loop'); place(RAMA, rx, -6.2, -PI / 2, 0); RAMA.apply(life(RAMA, t, P.stand, { energy: 0.3 }), t); C.mocap(RAMA, 'q_jog_fwd_loop', lt, { loop: 'wrap' }); holdBow(RAMA); void rp;
        if (lookBack > 0.05) { const e = deerEye(1); C.cam(e.clone().add(V3(-1.4, 0.15, 0.9)), e.clone(), { fov: 26, aper: 0.012 }); }
        else C.cam(V3((dx + rx) / 2 + 1, 1.4, -1.0), V3((dx + rx) / 2 - 1.5, 1.0, -6.2), { fov: 46 }); },
      // 07 — GREY FLASHBACK: Vishwamitra's yagna by the sea; Maricha charges; one arrow from young Rama hurls him into the sea
      past(t, u, s) { const lt = t - s.t0, D = s.t1 - s.t0; look('sea', { c: FB }); C.grade({ sat: 0, vig: 0.5, exposure: 0.86, gain: [1.05, 1.05, 1.05] }); fireL.intensity = 6; fireL.position.set(FB.x - 2, 1.4, FB.z + 1);
        const rel = D * 0.48; RAMA.root.scale.setScalar(0.86); place(RAMA, FB.x - 4, FB.z + 3.0, PI / 2, 0); act(RAMA, t, lt < rel ? mixP(P.bowHold, P.bowAim, sm(rel - 1.0, rel - 0.3, lt)) : P.bowHold, { angry: 0.2 }); holdBow(RAMA);
        const fly = clamp((lt - rel - 0.15) / 1.6);
        if (fly <= 0) { const mx = lerp(FB.x + 9, FB.x + 3, clamp(lt / rel)); place(MAR, mx, FB.z + 3.0, -PI / 2, 0); act(MAR, t, P.charge, { angry: 1, open: 0.6 }); C.mocap(MAR, 'q_jog_fwd_loop', lt, { loop: 'wrap', upper: false }); }
        else { MAR.root.visible = true; place(MAR, lerp(FB.x + 3, FB.x + 26, eo(fly)), lerp(FB.z + 3, FB.z - 60, fly), -PI / 2, Math.sin(fly * PI) * 9); MAR.root.rotation.x = -fly * 6; act(MAR, t, P.fling, { angry: 0.5, open: 1 }); }
        if (lt > rel - 0.05 && lt < rel + 0.2) { arrow.visible = true; const k = (lt - rel + 0.05) / 0.25; arrow.position.set(lerp(FB.x - 3.4, FB.x + 3, k), 1.4, FB.z + 3.0); arrow.rotation.set(0, 0, 0); }
        if (lt < rel - 0.3) ots(RAMA, V3(FB.x + 4, 1.3, FB.z + 3), 0.9, -0.2, 0.08, 34);
        else if (lt < rel + 0.4) C.cam(V3(FB.x - 0.5, 1.2, FB.z + 7.5), V3(FB.x + 0.5, 1.3, FB.z + 3), { fov: 40 });
        else C.cam(V3(FB.x - 1, 2.2, FB.z + 8), V3(lerp(FB.x + 4, FB.x + 18, eo(fly)), lerp(2, 5, fly), lerp(FB.z + 2, FB.z - 40, fly)), { fov: 44 });
        C.HUD = x => { label(x, 'FLASHBACK', 540, 300, 30, '#e8e8e8', 0.8 * (1 - sm(D - 0.5, D, lt)), 'EB Garamond', '600', 8); }; },
      // 08 — still grey: Maricha rising from the sea … then colour: Lanka, Ravana in the dark points — "go"
      sent(t, u, s) { const lt = t - s.t0, D = s.t1 - s.t0; RAMA.root.scale.setScalar(1);
        if (lt < D * 0.38) { look('sea', { c: FB }); C.grade({ sat: 0, vig: 0.5, exposure: 0.86 }); place(MAR, FB.x + 6, FB.z - 14, PI * 0.9, lerp(-1.6, -0.6, lt / (D * 0.38))); act(MAR, t, P.stand, { angry: 0.7, look: [0, -0.1] });
          const h = headPos(MAR); C.cam(h.clone().add(V3(0.4, 0.0, -1.8)), h.clone(), { fov: 30, aper: 0.01 }); return; }
        look('lanka', { c: LK }); lankaL.intensity = 14 * (0.85 + 0.15 * Math.sin(t * 9) * Math.sin(t * 3.1)); place(RAV, LK.x, LK.z - 1.1, 0, 0); RAV.root.position.y = 0.5;
        act(RAV, t, mixP(P.throne, P.send, sm(D * 0.55, D * 0.75, lt)), { angry: 0.5, look: [0, -0.05] }, { energy: 0.25 });
        const h = headPos(RAV), k = ease(clamp((lt - D * 0.38) / (D * 0.62))); C.cam(h.clone().add(V3(lerp(0.4, -0.3, k), lerp(-0.15, -0.05, k), lerp(3.4, 2.2, k))), h.clone().add(V3(0, -0.2, 0)), { fov: 32, aper: 0.006 }); C.grade({ vig: 0.5 }); },
      // 09 — Rama draws, the arrow lands; the gold dissolves into dust and Maricha is on his knees, crying out in Rama's voice
      cry(t, u, s) { const lt = t - s.t0, D = s.t1 - s.t0; look('forest', { c: V3(-62, 0, -6) }); lankaL.intensity = 0;
        const hit = 0.55; const RP = V3(-60, 0, -6.2), DP = V3(-67.5, 0, -6.2);
        place(RAMA, RP.x, RP.z, -PI / 2, 0); act(RAMA, t, lt < hit ? P.bowAim : mixP(P.bowAim, P.bowHold, sm(hit + 0.2, hit + 0.8, lt)), { angry: 0.25, sad: lt > D * 0.5 ? 0.6 : 0, look: [0, 0] }); holdBow(RAMA);
        if (lt < hit + 0.05) { deer(t, DP.x, DP.z, PI / 2, { red: 0.4 }); if (lt > hit - 0.2) { arrow.visible = true; const k = (lt - hit + 0.2) / 0.25; arrow.position.set(lerp(RP.x - 0.6, DP.x + 0.4, k), 1.2, RP.z); arrow.rotation.set(0, PI, 0); } }
        else { dust = { t: s.t0 + hit, p: DP }; place(MAR, DP.x, DP.z, PI / 2, 0); act(MAR, t, P.cry, { sad: 0.8, angry: 0.3 }, { talk: 1, energy: 0.8 }); if (lt > D - 0.6) MAR.root.rotation.z = -sm(D - 0.6, D, lt) * 0.6; }
        if (lt < hit + 0.25) C.cam(V3(RP.x + 1.2, 1.5, RP.z + 1.2), V3(DP.x, 1.0, DP.z), { fov: 34 });
        else if (lt < D * 0.62) { const h = headPos(MAR); C.cam(h.clone().add(V3(1.3, 0.25, 0.6)), h.clone(), { fov: 32, aper: 0.01 }); }
        else close(RAMA, 0.9, 0.2, 0.0, 26, 0.016); },
      // 10 — at the hut: Sita, frightened, pleads; Lakshmana torn
      plead(t, u, s) { const lt = t - s.t0; ashram(t, { exp: 0.95 }); DEER.visible = false; dust = null;
        place(SITA, SITA_P.x + 0.4, SITA_P.z + 0.5, -0.9, 0); act(SITA, t, P.plead, { sad: 0.8, brow: 0.6 }, { talk: 1, energy: 0.9 });
        place(LAK, LAK_P.x + 0.4, LAK_P.z, 1.2, 0); act(LAK, t, P.stand, { sad: 0.5, look: [0.1, -0.15] }); holdBow(LAK);
        if (lt < 1.6) close(SITA, 0.95, -0.25, 0.02, 30); else ots(SITA, headPos(LAK), 0.8, 0.16, 0.04, 32); },
      // 11 — Lakshmana bends and draws a line in the earth with his arrow; it glows; he walks into the forest
      line(t, u, s) { const lt = t - s.t0, D = s.t1 - s.t0; ashram(t, { exp: 0.95 }); place(SITA, SITA_P.x, SITA_P.z, 0, 0); act(SITA, t, P.stand, { sad: 0.6 });
        const dk = clamp((lt - 0.2) / 1.6); const tip = showLine(dk, t);
        if (lt < 1.9) { place(LAK, tip.x - 0.55, LINEZ + 0.55, -PI / 2 + 0.3, 0); act(LAK, t, P.draw, { sad: 0.3, look: [0, -0.5] }); const hr = hand(LAK, 'r'), dv = tip.clone().sub(hr); arrow.visible = true; arrow.position.copy(hr).addScaledVector(dv, 0.5); arrow.quaternion.setFromUnitVectors(V3(1, 0, 0), dv.clone().normalize()); arrow.scale.set(dv.length() / 0.9, 1, 1);
          C.cam(V3(tip.x + 2.2, 1.1, LINEZ + 3.0), V3(tip.x - 0.5, 0.55, LINEZ), { fov: 40, aper: 0.004 }); }
        else { showLine(1, t); walk(LAK, t, lt - 1.9, V3(1.6, 0, LINEZ + 0.6), V3(-12, 0, -7), 1.3); C.cam(V3(0.6, 1.5, 3.2), V3(-1.5, 0.9, -2), { fov: 40 }); } },
      // 12 — dusk. An old sanyasi at the line. "Bhikshaam dehi." Sita comes with rice. Silence — the low sun throws his shadow: TEN HEADS.
      bhiksha(t, u, s) { const lt = t - s.t0, D = s.t1 - s.t0; look('dusk', { c: V3(0, 0, -1) }); showLine(1, t);
        const SP = V3(0.1, 0, 0.75); place(SAN, SP.x, SP.z, PI, 0); act(SAN, t, P.staffHold, { smile: 0.25, look: [0, -0.05] }, { talk: t < Et('bhiksha') ? 1 : 0, energy: 0.3 });
        const hR = hand(SAN, 'r'); staff.visible = true; staff.position.set(hR.x, 0.9, hR.z); staff.rotation.set(0, 0, 0);
        const sp = V3(0.1, 0, lerp(-2.4, -1.45, sm(0.8, 2.4, lt))); place(SITA, sp.x, sp.z, 0, 0); act(SITA, t, P.offer, { look: [0, -0.1], sad: 0.1 }); const hl = hand(SITA, 'l'), hr = hand(SITA, 'r'); bowl.visible = true; bowl.position.copy(hl.lerp(hr, 0.5)).add(V3(0, 0.08, 0.1));
        const rev = Et('bhiksha') + 0.9; showShadow(t > rev ? ease(clamp((t - rev) / 0.5)) : 0.0, SP.z);
        if (t < Et('bhiksha') + 0.2) { const h = headPos(SAN); ots(SITA, h, 0.9, -0.16, 0.04, 34, 0.006); }
        else if (t < rev) C.cam(V3(2.6, 1.3, 1.8), V3(0, 1.0, -0.4), { fov: 38 });
        else { const k = ease(clamp((t - rev) / 1.6)); C.cam(V3(lerp(2.6, 1.7, k), lerp(2.4, 1.6, k), lerp(-0.6, -1.4, k)), V3(lerp(0.2, 0.1, k), 0.05, lerp(-2.6, -3.1, k)), { fov: lerp(44, 38, k) }); C.grade({ vig: 0.45 }); } },
      // 13 — her foot crosses the line (freeze); the sanyasi's eyes catch red; "Ravanudu"; end card
      reveal(t, u, s) { const lt = t - s.t0, D = s.t1 - s.t0; look('dusk', { c: V3(0, 0, -1) }); const tip = showLine(1, t);
        const SP = V3(0.1, 0, 0.75); place(SAN, SP.x, SP.z, PI, 0); act(SAN, t, P.staffHold, { smile: lt > 1.2 ? 0.7 : 0.25 }, { energy: 0.2 }); showShadow(1, SP.z);
        const hR = hand(SAN, 'r'); staff.visible = true; staff.position.set(hR.x, 0.9, hR.z);
        const step = Math.min(clamp(lt / 1.0), 0.72); const sp = V3(0.1, 0, lerp(-1.45, -0.55, step)); place(SITA, sp.x, sp.z, 0, 0); SITA.apply(life(SITA, t, P.offer, { energy: 0.2 }), t); if (lt < 0.72) C.mocap(SITA, 'q_walk_loop', lt, { loop: 'wrap' });
        const hl = hand(SITA, 'l'), hr = hand(SITA, 'r'); bowl.visible = true; bowl.position.copy(hl.lerp(hr, 0.5)).add(V3(0, 0.08, 0.1)); void tip;
        if (lt < 1.25) { C.cam(V3(1.1, 0.38, LINEZ + 0.7), V3(0.1, 0.12, LINEZ - 0.1), { fov: 36, aper: 0.01 }); C.grade({ sat: lerp(1, 0.55, sm(0.7, 0.9, lt)) }); }
        else { const e = eyeOf(SAN, 1), h = headPos(SAN); const k = ease(clamp((lt - 1.25) / 1.4)); C.cam(h.clone().add(V3(0.05, 0.02, lerp(-1.1, -0.55, k))), h.clone().add(V3(0, 0.02, 0)), { fov: 28, aper: 0.02 });
          const r = sm(1.6, 2.1, lt); eyeGlow.forEach(g => { g.scale.setScalar(0.001); }); redEye.forEach((g, i) => { g.visible = r > 0.01; g.position.copy(eyeOf(SAN, i ? -1 : 1)).add(V3(0, 0, -0.008)); g.scale.setScalar(0.012 + r * 0.02); }); C.grade({ vig: 0.55 }); }
        const card = sm(Et('reveal') + 0.25, Et('reveal') + 0.7, t);
        if (card > 0) C.HUD = x => { x.save(); x.globalAlpha = card * 0.86; x.fillStyle = '#0c0e22'; x.fillRect(0, 0, 1080, 1920); x.restore();
          label(x, 'RAVANUDU', 540, 760, 120, '#ffcf70', card, 'EB Garamond', '700', 10); label(x, 'రావణుడు', 540, 900, 64, '#f2e2c0', card, 'NotoSansTelugu', '600');
          label(x, 'Ramayanam · Part 1 · Bangaru Jinka', 540, 1010, 38, '#f2e2c0', card * 0.9, 'EB Garamond', '500', 2, true);
          label(x, 'Next: Jatayu vs Ravana', 540, 1130, 44, '#ffd875', card, 'EB Garamond', '600', 2); label(x, 'FOLLOW FOR MORE STORIES', 540, 1250, 32, '#f2e2c0', card * 0.85, 'EB Garamond', '600', 6); }; },
    };
    // every shot starts from clean transforms (the flashback scales Rama down and spins Maricha)
    for (const k of Object.keys(SH)) { const f = SH[k]; SH[k] = (t, u, s2) => { RAMA.root.scale.setScalar(1); MAR.root.rotation.set(0, 0, 0); RAV.root.position.y = 0; arrow.scale.set(1, 1, 1); arrow.quaternion.identity(); lineL.intensity = 0; lankaL.intensity = 0; return f(t, u, s2); }; }
    const redEye = [0, 1].map(() => { const s2 = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: new THREE.Color(3, 0.25, 0.05), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); S.add(s2); C.hideable(s2); return s2; });
    const SRC = { panch: 'VALMIKI RAMAYANA · ARANYA KANDA' };
    const onFrame = t => { gPts.upd(t); dPts.upd(t); };
    const SFX = [
      ['heartbeat', Bt('hook') + 0.1, 0.6], ['bass', Bt('hook') + 0.9, 0.6], ['rustle', Bt('panch') + 0.6, 0.4], ['chime', Bt('panch') + 2.0, 0.35],
      ['creak', Bt('guard') + 0.8, 0.4], ['hooves', Bt('chase') + 0.2, 0.5], ['rustle', Bt('chase') + 1.0, 0.4], ['riser', Bt('chase') + 2.2, 0.4],
      ['fire', Bt('past'), 0.35], ['bowshot', F2('past', 0.48), 0.8], ['splash', F2('past', 0.48) + 1.6, 0.7], ['water', Bt('sent'), 0.3], ['gong', Bt('sent') + 1.4, 0.4],
      ['bowshot', Bt('cry') + 0.35, 0.8], ['arrowhit', Bt('cry') + 0.55, 0.8], ['swell', Bt('cry') + 0.6, 0.4],
      ['wind', Bt('plead'), 0.3], ['zap', Bt('line') + 0.25, 0.35], ['rustle', Bt('line') + 2.0, 0.3],
      ['wind', Bt('bhiksha'), 0.35], ['boom', Et('bhiksha') + 0.9, 0.7], ['heartbeat', Bt('reveal') + 0.4, 0.6], ['bass', Bt('reveal') + 1.25, 0.7]];
    function F2(id, f) { return Bt(id) + (Et(id) - Bt(id)) * f; }
    const R = C.finish({ SH, SRC, SFX, onFrame });
    return Object.assign(R, { capFont: 'EB Garamond', capSize: 60, capMarginV: 470, capPrim: '&H00D8ECF8', capHi: '&H0058C0FF', capOut: '&H70100A06', capBack: '&H00000000', capBorder: 3, capOutline: 16, capShadow: 0, capPhrase: true });
  },
};
