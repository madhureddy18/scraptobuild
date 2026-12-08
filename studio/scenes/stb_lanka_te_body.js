// "లంకకు నిప్పు ఇచ్చింది ఎవరు?" — Valmiki Ramayana, Sundara Kanda 41–55. CINEMA_KIT real-human 3D + MOCAP walks + Rhubarb lips.
// ONE LANKA (8 Dec 2026, Maddy's shot brief): Sita's Ashoka grove in the south (walled; her tree with LOW RED BLOSSOMS) → the golden city of flat
// roofs (rooftop route R1-R2-R3 + the TOWER WITH A FORKED PENNANT) → the palace courtyard (two side gates, great doors) → Ravana's RAISED THRONE in a
// hall on a plinth whose open arcade overlooks the city, under the tall golden vimana (the skyline landmark).
// LOOK (new vs Brihannala/Parashurama/Gita): morning EMERALD + cream sun in the grove; sand-gold noon courtyard; INDIGO-black + gold + crimson torchlit
// court; violet-black night with ORANGE fire and grey smoke over the city. Ending: Ravana's ringed hand losing its grip as firelight reaches it,
// then the burning skyline over his shoulder. Hanuman = hanuman.glb + a code muzzle (hinged jaw driven by the lip sync), brow ridge, cheek fur and a
// 32-segment tail rooted at the pelvis every frame (fire anchored to its tip).
window.SCENE = {
  assets: ['assets/myth/hanuman.glb', 'assets/myth/ravana.glb', 'assets/myth/sita.glb', 'assets/myth/vibhishana.glb', 'assets/myth/akshakumara.glb', 'assets/myth/indrajit.glb', 'assets/myth/rakshasa.glb'],
  images: [], setup: { bg: 0x000000, fog: null, fov: 35, bloom: null }, lines: window.STB_LINES,
  build(K, T) {
    const C = window.CINEMA(K, T);
    const { THREE, S, PI, TAU, clamp, lerp, ease, eo, ei, prog, rng, hash, V3, Bt, Et, F, mat, GOLD, GOLD2, RUBY, EMER, PEARL, canvasTex, softTex, shadowAll, tube, lathe, gltfChar, life, POSE, mixP, place, headPos, pts, label, flame, flameMat } = C;
    const ov = (a, b) => Object.assign({}, a, b, { face: Object.assign({}, a.face || {}, b.face || {}) });
    const sm = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
    const LT = (t, id) => t - Bt(id);   // time since the line's first word

    // ================================================================ sky dome (gradient + stars + fire glow on the horizon) and lights
    const domeU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, stars: { value: 0 }, glow: { value: new THREE.Color(0, 0, 0) }, sun: { value: V3(0, 0.3, 1).normalize() }, sunC: { value: new THREE.Color(0, 0, 0) } };
    const dome = new THREE.Mesh(new THREE.SphereGeometry(420, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: domeU,
      vertexShader: `varying vec3 vD; void main(){ vD=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `uniform vec3 top,hor,glow,sunC,sun; uniform float stars; varying vec3 vD; float h21(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
        void main(){ float h=clamp(vD.y,0.,1.); vec3 c=mix(hor,top,pow(h,0.5)); c+=glow*exp(-max(vD.y,0.)*7.)*0.9; float sd=max(dot(vD,sun),0.); c+=sunC*(pow(sd,600.)*6.+pow(sd,8.)*0.35);
          vec2 g=floor(vD.xz/(vD.y+0.25)*180.); float s=step(0.9965,h21(g))*smoothstep(0.05,0.4,vD.y)*stars; gl_FragColor=vec4(c+vec3(s),1.); }` }));
    dome.renderOrder = -5; S.add(dome);
    S.fog = new THREE.Fog(0xcfe0d0, 30, 260);
    const sun = new THREE.DirectionalLight(0xfff2dc, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; S.add(sun); S.add(sun.target);
    const hemi = new THREE.HemisphereLight(0xdff0ff, 0x5a4a30, 1); S.add(hemi);
    const fireL = [0, 1, 2].map(() => { const l = new THREE.PointLight(0xff8a3a, 0, 18, 1.6); S.add(l); return l; });
    const tailL = new THREE.PointLight(0xff7a2a, 0, 6, 1.8); S.add(tailL);
    const ENV = {}; const mkEnv = (k, f) => { C.setEnv(f); ENV[k] = S.environment; };
    mkEnv('grove', d => [0.45 + d.y * 0.2, 0.52 + d.y * 0.25, 0.5 + d.y * 0.35]); mkEnv('court', d => [0.55 + d.y * 0.2, 0.5 + d.y * 0.22, 0.45 + d.y * 0.3]);
    mkEnv('hall', d => [0.09 + d.y * 0.03, 0.07 + d.y * 0.03, 0.1 + d.y * 0.05]); mkEnv('dusk', d => [0.2 + d.y * 0.05, 0.13 + d.y * 0.06, 0.18 + d.y * 0.12]); mkEnv('night', d => [0.07 + Math.max(0, -d.y) * 0.05, 0.05, 0.08 + d.y * 0.05]);
    const LOOK = {
      grove: { top: 0x5aa0d8, hor: 0xf4ecd0, fog: 0xd8e8c8, fn: 25, ff: 160, sun: 0xfff0c8, si: 3.2, sp: [30, 40, 50], hc: 0xe8f4ff, hg: 0x3a5a2a, hi: 1.0, sunC: 0xfff4d0, stars: 0 },
      court: { top: 0x3f86d0, hor: 0xf6e2b8, fog: 0xf2dcb0, fn: 30, ff: 220, sun: 0xfff0d8, si: 3.4, sp: [-25, 45, 30], hc: 0xdfeaff, hg: 0xb08a50, hi: 1.0, sunC: 0xfff0c0, stars: 0 },
      hall: { top: 0x1a1838, hor: 0x6a4a6a, fog: 0x1a1220, fn: 18, ff: 120, sun: 0x8a90c8, si: 0.5, sp: [10, 30, 40], hc: 0x6a6890, hg: 0x2a1810, hi: 0.35, sunC: 0x000000, stars: 0.4 },
      dusk: { top: 0x1e1640, hor: 0xb0603e, fog: 0x3a2a40, fn: 20, ff: 160, sun: 0xff9a60, si: 0.7, sp: [-40, 12, -60], hc: 0x6a5a90, hg: 0x1a1a10, hi: 0.35, sunC: 0x000000, stars: 0.3 },
      night: { top: 0x0c0a1e, hor: 0x3a1c2a, fog: 0x2a1418, fn: 25, ff: 240, sun: 0x8a94d8, si: 0.45, sp: [30, 50, 40], hc: 0x4a4a80, hg: 0x2a1208, hi: 0.22, sunC: 0x000000, stars: 1.0 },
    };
    let glowAmt = 0;
    const look = (k, o = {}) => { const L = Object.assign({}, LOOK[k], o); S.environment = ENV[k]; domeU.top.value.set(L.top); domeU.hor.value.set(L.hor); domeU.stars.value = L.stars; domeU.sunC.value.set(L.sunC); domeU.glow.value.setRGB(1.0, 0.35, 0.08).multiplyScalar(o.glow ?? 0); glowAmt = o.glow ?? 0;
      S.fog.color.set(L.fog); S.fog.near = L.fn; S.fog.far = L.ff; sun.color.set(L.sun); sun.intensity = L.si; hemi.color.set(L.hc); hemi.groundColor.set(L.hg); hemi.intensity = L.hi;
      const c = o.c || V3(0, 0, 0); sun.position.set(c.x + L.sp[0], L.sp[1], c.z + L.sp[2]); sun.target.position.copy(c); Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 5, far: 200 }); sun.shadow.camera.updateProjectionMatrix();
      domeU.sun.value.copy(V3(L.sp[0], L.sp[1], L.sp[2]).normalize()); fireL.forEach(l => { l.intensity = 0; }); tailL.intensity = 0; houseMat.emissive.setHex(k === 'night' ? 0x8a5a2a : k === 'dusk' ? 0x3a2410 : 0x000000); C.grade({ exposure: o.exp ?? 1.0 }); };

    // ================================================================ textures + materials
    const grassTex = canvasTex(1024, 1024, (x, w, h) => { x.fillStyle = '#4f7a34'; x.fillRect(0, 0, w, h); const r = rng(3); for (let i = 0; i < 9000; i++) { x.strokeStyle = `rgba(${40 + r() * 60},${90 + r() * 70},${30 + r() * 30},0.5)`; x.lineWidth = 1 + r() * 2; const px = r() * w, py = r() * h; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (r() - 0.5) * 5, py - 6 - r() * 8); x.stroke(); } });
    grassTex.repeat.set(14, 14);
    const paveTex = canvasTex(1024, 1024, (x, w, h) => { x.fillStyle = '#d8c39a'; x.fillRect(0, 0, w, h); const r = rng(8); for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { x.fillStyle = `rgb(${200 + r() * 30},${178 + r() * 28},${130 + r() * 26})`; x.fillRect(i * 128 + 3, j * 128 + 3, 122, 122); } });
    paveTex.repeat.set(10, 10);
    const marbleTex = canvasTex(1024, 1024, (x, w, h) => { x.fillStyle = '#16131f'; x.fillRect(0, 0, w, h); const r = rng(5); for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { x.fillStyle = (i + j) % 2 ? '#1c1828' : '#241e30'; x.fillRect(i * 128, j * 128, 128, 128); } x.strokeStyle = 'rgba(200,160,80,0.35)'; x.lineWidth = 3; for (let i = 0; i <= 8; i++) { x.beginPath(); x.moveTo(i * 128, 0); x.lineTo(i * 128, h); x.stroke(); x.beginPath(); x.moveTo(0, i * 128); x.lineTo(w, i * 128); x.stroke(); } });
    marbleTex.repeat.set(4, 4);
    const wallTex = canvasTex(512, 512, (x, w, h) => { x.fillStyle = '#e8d6ae'; x.fillRect(0, 0, w, h); const r = rng(2); for (let i = 0; i < 400; i++) { x.fillStyle = `rgba(${150 + r() * 60},${120 + r() * 50},${80 + r() * 40},0.12)`; x.fillRect(r() * w, r() * h, 20 + r() * 60, 6 + r() * 20); } x.fillStyle = '#b8862a'; x.fillRect(0, 0, w, 18); x.fillRect(0, h - 26, w, 26); });
    const houseTex = canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#ecd8ae'; x.fillRect(0, 0, w, h); x.fillStyle = '#c8962e'; x.fillRect(0, 0, w, 14); for (const [cx, cy] of [[64, 110], [192, 110], [64, 200], [192, 200]]) { x.fillStyle = '#5a3a1a'; x.beginPath(); x.moveTo(cx - 18, cy + 26); x.lineTo(cx - 18, cy - 6); x.arc(cx, cy - 6, 18, PI, 0); x.lineTo(cx + 18, cy + 26); x.fill(); } });
    const houseNight = canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#000'; x.fillRect(0, 0, w, h); for (const [cx, cy] of [[64, 110], [192, 110], [64, 200], [192, 200]]) { x.fillStyle = '#ffb050'; x.beginPath(); x.moveTo(cx - 14, cy + 24); x.lineTo(cx - 14, cy - 6); x.arc(cx, cy - 6, 14, PI, 0); x.lineTo(cx + 14, cy + 24); x.fill(); } });
    const leafG = new THREE.MeshStandardMaterial({ color: 0x2f6a2a, roughness: 0.8, flatShading: true }), leafG2 = new THREE.MeshStandardMaterial({ color: 0x3f8a32, roughness: 0.8, flatShading: true });
    const bark = mat(0x4a3324, { roughness: 1 }), blossomM = new THREE.MeshStandardMaterial({ color: 0xe8341e, roughness: 0.6, emissive: 0x3a0800 }), blossomM2 = new THREE.MeshStandardMaterial({ color: 0xff7a1a, roughness: 0.6, emissive: 0x2a0a00 });
    const fruitM = mat(0xe8a020, { roughness: 0.5 }), stoneM = mat(0x9a8a78, { roughness: 0.95 }), wallM = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.9 });
    const add = (m, x, y, z) => { m.position.set(x, y, z); S.add(m); return m; };

    // ================================================================ LANKA LAYOUT
    const G = V3(-80, 0, 4);                     // Sita's stone, beneath her tree
    const WALLZ = -14;                           // grove wall (city beyond, to the north)
    const CY = V3(-80, 0, -112);                 // palace courtyard centre
    const DOORZ = -127.5, HALLY = 10;            // palace doors; hall floor height (raised on a plinth)
    const THRONE = V3(-80, HALLY + 1.8, -156);   // throne seat
    const ROOF = [{ x: -97, z: -42, h: 6.0, s: 5 }, { x: -90, z: -47.5, h: 7.4, s: 5 }, { x: -83, z: -53, h: 6.6, s: 5.2 }];
    const TOWER = V3(-86.5, 0, -60);

    // ---------------------------------------------------------------- ground (grass in the grove, sand-stone everywhere else)
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), mat(0xb8a27a, { roughness: 1 })); ground.rotation.x = -PI / 2; ground.receiveShadow = true; S.add(ground);
    const grass = new THREE.Mesh(new THREE.CircleGeometry(34, 64), new THREE.MeshStandardMaterial({ map: grassTex, roughness: 1 })); grass.rotation.x = -PI / 2; grass.position.set(G.x, 0.01, G.z + 6); grass.receiveShadow = true; S.add(grass);
    const pave = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), new THREE.MeshStandardMaterial({ map: paveTex, roughness: 0.85 })); pave.rotation.x = -PI / 2; pave.position.set(CY.x, 0.02, CY.z); pave.receiveShadow = true; S.add(pave);

    // ---------------------------------------------------------------- trees (grove canopy instanced; Sita's ashoka tree hand-built)
    const canopyTree = (n, seed, place2) => { const r = rng(seed), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
      const trunkI = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.16, 0.28, 1, 7).translate(0, 0.5, 0), bark, n); const blobI = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), leafG, n * 4);
      let k = 0; for (let i = 0; i < n; i++) { const [x, z, s] = place2(r, i); const h = (3 + r() * 2.5) * s; m4.compose(V3(x, 0, z), q.identity(), V3(s, h, s)); trunkI.setMatrixAt(i, m4);
        for (let j = 0; j < 4; j++) { const a = r() * TAU, rr = (0.6 + r() * 1.2) * s; m4.compose(V3(x + Math.cos(a) * rr, h + (r() - 0.2) * 1.2 * s, z + Math.sin(a) * rr), q.setFromEuler(new THREE.Euler(r(), r(), r())), V3(1.6 + r(), 1.1 + r() * 0.5, 1.6 + r()).multiplyScalar(s)); blobI.setMatrixAt(k, m4); blobI.setColorAt(k, c.setHSL(0.27 + r() * 0.06, 0.45, 0.24 + r() * 0.12)); k++; } }
      trunkI.castShadow = blobI.castShadow = true; blobI.receiveShadow = true; S.add(trunkI); S.add(blobI); };
    // grove: ring around Sita's clearing (kept clear 6 m), and the outer grove to the east
    canopyTree(110, 11, (r) => { let x, z; do { x = G.x + (r() - 0.5) * 64; z = G.z + 8 + (r() - 0.5) * 40; } while (Math.hypot(x - G.x, z - G.z) < 7 || z < WALLZ + 3 || (Math.abs(x - (G.x + 10)) < 3 && Math.abs(z - (G.z + 2)) < 3)); return [x, z, 0.9 + r() * 0.5]; });
    // the outer grove along the courtyard's south edge (where Hanuman waits for the guards)
    canopyTree(26, 13, (r, i) => [CY.x - 19 + i * 1.5 + (r() - 0.5), -97.5 + (r() - 0.5) * 2.5, 0.8 + r() * 0.4]);
    // Sita's tree: thick leaning trunk, dark canopy, LOW RED-ORANGE BLOSSOM CLUSTERS hanging around her head height
    const sitaTree = new THREE.Group(); sitaTree.position.set(G.x - 1.3, 0, G.z - 1.1); S.add(sitaTree);
    { const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.42, 3.6, 10), bark); tr.position.y = 1.8; tr.rotation.z = 0.12; sitaTree.add(tr);
      for (const [bx, by, bz, rz, ry, l] of [[0.3, 2.6, 0, -0.9, 0, 2.2], [-0.2, 2.9, 0.2, 0.8, 0.6, 2.0], [0.1, 3.1, -0.2, -0.4, 2.2, 1.8], [0.2, 2.2, 0.4, -1.2, -0.8, 2.4]]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.12, l, 7), bark); b.position.set(bx, by, bz); b.rotation.set(0, ry, rz); b.translateY(l / 2); sitaTree.add(b); }
      const r = rng(77); for (let i = 0; i < 22; i++) { const a = r() * TAU, rr = 0.6 + r() * 2.2; const bl = new THREE.Mesh(new THREE.IcosahedronGeometry(0.8 + r() * 0.6, 1), r() < 0.5 ? leafG : leafG2); bl.position.set(Math.cos(a) * rr, 3.6 + r() * 1.6, Math.sin(a) * rr); bl.scale.y = 0.65; bl.castShadow = true; sitaTree.add(bl); }
      const bg = new THREE.IcosahedronGeometry(0.075, 0); const nB = 260, bi = new THREE.InstancedMesh(bg, blossomM, nB), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(); let k = 0;
      for (let cl = 0; cl < 26; cl++) { const a = r() * TAU, rr = 0.9 + r() * 1.9, cx = Math.cos(a) * rr, cz = Math.sin(a) * rr, cy = 2.1 + r() * 1.2; for (let j = 0; j < 10 && k < nB; j++, k++) { m4.compose(V3(cx + (r() - 0.5) * 0.3, cy - j * 0.06 - r() * 0.15, cz + (r() - 0.5) * 0.3), q, V3(1, 1, 1).multiplyScalar(0.7 + r() * 0.6)); bi.setMatrixAt(k, m4); } }
      sitaTree.add(bi); const bi2 = new THREE.InstancedMesh(bg, blossomM2, 60); for (let j = 0; j < 60; j++) { const a = r() * TAU, rr = 1 + r() * 2; m4.compose(V3(Math.cos(a) * rr, 2.0 + r() * 1.3, Math.sin(a) * rr), q, V3(1, 1, 1)); bi2.setMatrixAt(j, m4); } sitaTree.add(bi2); }
    const stone = add(new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 1), stoneM), G.x, 0.22, G.z); stone.scale.set(1.3, 0.6, 1); stone.castShadow = stone.receiveShadow = true;
    // the one leaf above Sita's shoulder (beat 13), the macro leaf (beat 2)
    const leafShape = new THREE.Shape(); leafShape.moveTo(0, 0); leafShape.quadraticCurveTo(0.06, 0.08, 0, 0.2); leafShape.quadraticCurveTo(-0.06, 0.08, 0, 0);
    const leafGeo = new THREE.ShapeGeometry(leafShape, 8); const leafMat = new THREE.MeshStandardMaterial({ color: 0x5aa03a, side: THREE.DoubleSide, roughness: 0.6, emissive: 0x0a2a08 });
    const leafOne = new THREE.Mesh(leafGeo, leafMat); S.add(leafOne);
    const leafMacro = new THREE.Mesh(new THREE.ShapeGeometry(leafShape, 16), new THREE.MeshStandardMaterial({ color: 0x8acb4a, side: THREE.DoubleSide, roughness: 0.4, emissive: 0x3a6a10, emissiveIntensity: 0.8,
      map: canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(60,110,30,0.75)'; x.lineWidth = 3; x.beginPath(); x.moveTo(w / 2, h); x.lineTo(w / 2, 0); x.stroke(); for (let i = 1; i < 9; i++) { x.lineWidth = 1.5; x.beginPath(); x.moveTo(w / 2, h - i * 26); x.lineTo(w / 2 - 70, h - i * 26 - 40); x.moveTo(w / 2, h - i * 26); x.lineTo(w / 2 + 70, h - i * 26 - 40); x.stroke(); } }) }));
    leafMacro.material.map.repeat.set(5, 5); leafMacro.material.map.offset.set(-2, 0); S.add(leafMacro); C.hideable(leafMacro);
    // grove wall (city beyond)
    { const w = new THREE.Mesh(new THREE.BoxGeometry(80, 5, 1.2), wallM); w.position.set(G.x, 2.5, WALLZ); w.castShadow = w.receiveShadow = true; S.add(w);
      for (let i = -19; i <= 19; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.7, 1.4), GOLD2); m.position.set(G.x + i * 2.1, 5.3, WALLZ); S.add(m); } }
    // the branch that breaks (outer grove, east of the clearing)
    const BT = V3(G.x + 10, 0, G.z + 2); { const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.34, 4.2, 9), bark); tr.position.set(BT.x, 2.1, BT.z); tr.castShadow = true; S.add(tr);
      for (let j = 0; j < 7; j++) { const bl = new THREE.Mesh(new THREE.IcosahedronGeometry(1 + hash(j) * 0.5, 1), leafG2); bl.position.set(BT.x + (hash(j + 3) - 0.5) * 2.5, 4.4 + hash(j + 5), BT.z + (hash(j + 7) - 0.5) * 2.5); bl.scale.y = 0.7; bl.castShadow = true; S.add(bl); } }
    const branch = new THREE.Group(); branch.position.set(BT.x - 0.1, 3.5, BT.z); S.add(branch);
    { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.11, 2.6, 7), bark); b.rotation.z = PI / 2; b.position.x = -1.3; branch.add(b);
      for (let j = 0; j < 5; j++) { const bl = new THREE.Mesh(new THREE.IcosahedronGeometry(0.45, 1), leafG2); bl.position.set(-0.6 - j * 0.45, 0.15 + hash(j) * 0.2, (hash(j + 2) - 0.5) * 0.4); branch.add(bl); }
      for (let j = 0; j < 6; j++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), fruitM); f.position.set(-0.8 - j * 0.3, -0.12, (hash(j + 9) - 0.5) * 0.4); branch.add(f); } shadowAll(branch); }

    // ---------------------------------------------------------------- the golden city: instanced houses (flat roofs + small gold domes), route roofs, the tower with the forked pennant
    const houseMat = new THREE.MeshStandardMaterial({ map: houseTex, roughness: 0.85, emissiveMap: houseNight, emissive: 0x000000 });
    const domeMat = new THREE.MeshStandardMaterial({ color: 0xd8a43a, metalness: 0.6, roughness: 0.35 });
    const HOUSES = []; { const r = rng(21); for (let gx = -128; gx <= -34; gx += 7.2) for (let gz = -20; gz >= -96; gz -= 7.4) { const x = gx + (r() - 0.5) * 1.6, z = gz + (r() - 0.5) * 1.6;
        if (ROOF.some(R => Math.abs(R.x - x) < 6 && Math.abs(R.z - z) < 6) || (Math.abs(x - TOWER.x) < 5 && Math.abs(z - TOWER.z) < 5)) continue; HOUSES.push({ x, z, w: 4.2 + r() * 1.6, d: 4.2 + r() * 1.6, h: 4 + r() * 5, dome: r() < 0.45, ign: 99 }); }
      for (const R of ROOF) HOUSES.push({ x: R.x, z: R.z, w: R.s, d: R.s, h: R.h, dome: false, route: true, ign: 99 }); }
    { const n = HOUSES.length, bi = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), houseMat, n), di = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 16, 10, 0, TAU, 0, PI / 2), domeMat, n),
        pi = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat(0xb8862a, { roughness: 0.6 }), n * 4); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(); let k = 0;
      HOUSES.forEach((H, i) => { m4.compose(V3(H.x, 0, H.z), q, V3(H.w, H.h, H.d)); bi.setMatrixAt(i, m4); m4.compose(V3(H.x, H.h, H.z), q, H.dome ? V3(1.3, 1.5, 1.3) : V3(0.001, 0.001, 0.001)); di.setMatrixAt(i, m4);
        for (const [dx, dz, sx, sz] of [[0, H.d / 2, H.w, 0.25], [0, -H.d / 2, H.w, 0.25], [H.w / 2, 0, 0.25, H.d], [-H.w / 2, 0, 0.25, H.d]]) { m4.compose(V3(H.x + dx, H.h + 0.25, H.z + dz), q, V3(sx, 0.5, sz)); pi.setMatrixAt(k++, m4); } });
      bi.castShadow = bi.receiveShadow = true; S.add(bi); S.add(di); S.add(pi); }
    // tower with a forked (swallow-tail) pennant
    const pennant = new THREE.Mesh((() => { const g = new THREE.BufferGeometry(); const P = [], N = 12; for (let i = 0; i <= N; i++) { const u = i / N; P.push(u * 3.2, 0.7, 0, u * 3.2, -0.7, 0); } const idx = [];
      for (let i = 0; i < N; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; })(), mat(0xc8141e, { side: THREE.DoubleSide, roughness: 0.6 }));
    const penBase = pennant.geometry.attributes.position.array.slice();
    { const g = new THREE.Group(); g.position.copy(TOWER); S.add(g); const sh = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.8, 15, 8).translate(0, 7.5, 0), new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.85 })); g.add(sh);
      for (const y of [5, 10, 15]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.0, 0.5, 8), GOLD2); b.position.y = y; g.add(b); } const cap = new THREE.Mesh(new THREE.SphereGeometry(1.7, 16, 10, 0, TAU, 0, PI / 2), domeMat); cap.position.y = 15.2; g.add(cap);
      const fin = new THREE.Mesh(new THREE.ConeGeometry(0.25, 1.4, 8), GOLD); fin.position.y = 17.4; g.add(fin); const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 4.5, 6), mat(0x5a3a1a)); pole.position.y = 18.5; g.add(pole);
      pennant.position.set(0.05, 20.0, 0); g.add(pennant); shadowAll(g); }
    // ravana's palace: plinth + hall + the tall stepped golden vimana over the throne (the skyline landmark), great doors on the courtyard
    const palace = new THREE.Group(); S.add(palace);
    { const pl = new THREE.Mesh(new THREE.BoxGeometry(44, HALLY, 40), wallM); pl.position.set(CY.x, HALLY / 2, DOORZ - 20); palace.add(pl);
      for (let i = 0; i < 7; i++) { const s = 18 - i * 2.4, h = 4; const tier = new THREE.Mesh(new THREE.BoxGeometry(s, h, s), i % 2 ? domeMat : new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.8 })); tier.position.set(THRONE.x, HALLY + 9 + i * h + h / 2, THRONE.z); palace.add(tier); }
      const kal = new THREE.Mesh(new THREE.SphereGeometry(1.8, 16, 12), GOLD); kal.position.set(THRONE.x, HALLY + 9 + 28 + 1.6, THRONE.z); palace.add(kal); const spk = new THREE.Mesh(new THREE.ConeGeometry(0.5, 3, 10), GOLD); spk.position.set(THRONE.x, HALLY + 9 + 28 + 4.2, THRONE.z); palace.add(spk);
      for (const sx of [-1, 1]) { const tw = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.6, 22, 10).translate(0, 11, 0), wallM); tw.position.set(CY.x + sx * 21, 0, DOORZ - 1); palace.add(tw); const td = new THREE.Mesh(new THREE.SphereGeometry(2.4, 16, 10, 0, TAU, 0, PI / 2), domeMat); td.position.set(CY.x + sx * 21, 22, DOORZ - 1); palace.add(td); }
      shadowAll(palace); }
    const doorL = new THREE.Group(), doorR = new THREE.Group(); { const doorM = new THREE.MeshStandardMaterial({ color: 0x8a5a1a, metalness: 0.5, roughness: 0.4 });
      for (const [g, sx] of [[doorL, -1], [doorR, 1]]) { g.position.set(CY.x + sx * 2.6, 0, DOORZ + 0.05); const p = new THREE.Mesh(new THREE.BoxGeometry(2.6, 7, 0.25), doorM); p.position.set(-sx * 1.3, 3.5, 0); g.add(p);
        for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), GOLD); s.position.set(-sx * (0.6 + j * 1.3), 1.2 + i * 1.6, 0.15); g.add(s); } S.add(g); shadowAll(g); }
      const arch = new THREE.Mesh(new THREE.TorusGeometry(2.8, 0.35, 10, 30, PI), GOLD2); arch.position.set(CY.x, 7, DOORZ + 0.1); S.add(arch);
      const dark = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 7), new THREE.MeshBasicMaterial({ color: 0x0a0604 })); dark.position.set(CY.x, 3.5, DOORZ - 0.2); S.add(dark); }
    // courtyard side walls with two gates (west near, east far)
    for (const [x0, z0, z1, gz] of [[CY.x - 20, -98, -127, -114], [CY.x + 20, -98, -127, -106]]) { for (const [a, b] of [[z0, gz + 2.2], [gz - 2.2, z1]]) { const w = new THREE.Mesh(new THREE.BoxGeometry(1.2, 5, Math.abs(b - a)), wallM); w.position.set(x0, 2.5, (a + b) / 2); w.castShadow = true; S.add(w); }
      const lint = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1, 4.6), GOLD2); lint.position.set(x0, 5.4, gz); S.add(lint); }
    const GATE_W = V3(CY.x - 20, 0, -114), GATE_E = V3(CY.x + 20, 0, -106);

    // ---------------------------------------------------------------- the throne hall (raised): marble, pillars, crimson hangings, dais + throne, open south arcade over the city
    const hall = new THREE.Group(); S.add(hall);
    { const fl = new THREE.Mesh(new THREE.PlaneGeometry(32, 34), new THREE.MeshStandardMaterial({ map: marbleTex, roughness: 0.25, metalness: 0.1 })); fl.rotation.x = -PI / 2; fl.position.set(CY.x, HALLY + 0.02, -146); fl.receiveShadow = true; hall.add(fl);
      const pillarG = lathe([[0.55, 0], [0.55, 0.3], [0.42, 0.5], [0.4, 7.2], [0.55, 7.6], [0.7, 7.9], [0.7, 8.2]], 20);
      for (const sx of [-1, 1]) for (let i = 0; i < 6; i++) { const p = new THREE.Mesh(pillarG, i % 2 ? GOLD2 : mat(0x2a2236, { roughness: 0.3, metalness: 0.3 })); p.position.set(CY.x + sx * 8, HALLY, -132 - i * 4.4); p.castShadow = true; hall.add(p);
        if (i < 5) { const hang = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 5.5, 6, 6), mat(0x8a0a1a, { side: THREE.DoubleSide, roughness: 0.7 })); hang.position.set(CY.x + sx * 10.5, HALLY + 4.8, -134.2 - i * 4.4); hang.rotation.y = sx * PI / 2; hall.add(hang); } }
      for (const sx of [-1, 1]) { const w = new THREE.Mesh(new THREE.BoxGeometry(0.8, 9, 34), mat(0x1a1424, { roughness: 0.5 })); w.position.set(CY.x + sx * 12.5, HALLY + 4.5, -146); hall.add(w); }
      const back = new THREE.Mesh(new THREE.BoxGeometry(26, 12, 0.8), mat(0x1a1424, { roughness: 0.5 })); back.position.set(CY.x, HALLY + 6, -162.5); hall.add(back);
      const halo = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.16, 12, 64), GOLD); halo.position.set(CY.x, HALLY + 4.6, -161.9); hall.add(halo); const halo2 = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.08, 10, 64), GOLD2); halo2.position.copy(halo.position); hall.add(halo2);
      const ceil = new THREE.Mesh(new THREE.PlaneGeometry(26, 34), mat(0x120e18)); ceil.rotation.x = PI / 2; ceil.position.set(CY.x, HALLY + 9, -146); hall.add(ceil);
      // dais: 5 steps up to the throne
      for (let i = 0; i < 6; i++) { const st = new THREE.Mesh(new THREE.BoxGeometry(9 - i * 0.6, 0.3, 7 - i * 0.6), i % 2 ? mat(0x2a2236, { roughness: 0.3 }) : GOLD2); st.position.set(CY.x, HALLY + 0.15 + i * 0.3, -157 + i * 0.05); st.receiveShadow = true; hall.add(st); }
      shadowAll(hall); }
    // the throne (lion armrests; the right armrest follows Ravana's hand so the hook/command/ending framings stay locked)
    const throne = new THREE.Group(); throne.position.copy(THRONE); S.add(throne);
    { const seat = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.5, 1.2), mat(0x7a0a18, { roughness: 0.6 })); seat.position.y = -0.05; throne.add(seat); const base = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.5, 1.4), GOLD2); base.position.y = -0.45; throne.add(base);
      const backR = new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.6, 0.25), GOLD2); backR.position.set(0, 1.2, -0.62); throne.add(backR); const crest = new THREE.Mesh(new THREE.CircleGeometry(1.1, 40, 0, PI), GOLD); crest.position.set(0, 2.5, -0.5); throne.add(crest);
      const gem = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), RUBY); gem.position.set(0, 2.85, -0.45); throne.add(gem); shadowAll(throne); }
    const armR = new THREE.Group(); S.add(armR); { const a = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.16, 0.9), GOLD); a.position.z = -0.25; armR.add(a); const lionH = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), GOLD); lionH.position.set(0, 0.02, 0.24); armR.add(lionH);
      const mane = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.05, 8, 20), GOLD2); mane.position.set(0, 0.02, 0.2); armR.add(mane); const leg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.55, 0.18), GOLD2); leg.position.set(0, -0.35, 0.15); armR.add(leg); shadowAll(armR); }
    const armL = armR.clone(); S.add(armL);
    // torches: wall brackets in the hall + hand torches
    const torch = (len = 0.7) => { const g = new THREE.Group(); const st = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, len, 6), mat(0x4a2a14)); g.add(st); const cl = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.14, 8), mat(0x2a1a10)); cl.position.y = len / 2; g.add(cl);
      for (let k = 0; k < 3; k++) { const f = flame(g, 0, len / 2 + 0.02, 0, 0.22, 0.5); f.rotation.y = k * PI / 3; } const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: new THREE.Color(1.6, 0.8, 0.3), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); gl.scale.set(0.9, 0.9, 1); gl.position.y = len / 2 + 0.2; g.add(gl); S.add(g); return g; };
    for (const sx of [-1, 1]) for (let i = 0; i < 5; i++) { const tch = torch(0.5); tch.position.set(CY.x + sx * 7.4, HALLY + 3.4, -133.5 - i * 4.4); tch.rotation.z = -sx * 0.3; }
    const hallL = [0, 1].map(sx => { const l = new THREE.PointLight(0xff9a4a, 9, 22, 1.4); l.position.set(CY.x + (sx ? 6 : -6), HALLY + 3.6, -142); S.add(l); return l; });
    const thrL = new THREE.SpotLight(0xffc880, 40, 30, 0.5, 0.6, 1.2); thrL.position.set(CY.x, HALLY + 8.5, -147); thrL.target.position.copy(THRONE); S.add(thrL); S.add(thrL.target);
    const handTorch = torch(0.75); C.hideable(handTorch);

    // ================================================================ CAST
    const HAN = gltfChar('assets/myth/hanuman.glb', { seed: 2.2, blinkEvery: 4.1 }), RAV = gltfChar('assets/myth/ravana.glb', { seed: 6.1, blinkEvery: 5.2 }), SITA = gltfChar('assets/myth/sita.glb', { seed: 3.3 }),
      VIB = gltfChar('assets/myth/vibhishana.glb', { seed: 4.4 }), AKS = gltfChar('assets/myth/akshakumara.glb', { seed: 5.5 }), IND = gltfChar('assets/myth/indrajit.glb', { seed: 7.1 });
    { RAV.root.updateMatrixWorld(true); for (const [fn, gm] of [['index', RUBY], ['middle', EMER], ['ring', null]]) { const b2 = RAV.B[fn + '_02_r'], b3 = RAV.B[fn + '_03_r']; if (!b2 || !b3) continue; const a = b2.getWorldPosition(V3(0, 0, 0)), c = b3.getWorldPosition(V3(0, 0, 0)); const d = c.clone().sub(a).normalize();
        const rg = new THREE.Group(); const tor = new THREE.Mesh(new THREE.TorusGeometry(0.0125, 0.0038, 8, 20), GOLD); tor.rotation.x = PI / 2; rg.add(tor); if (gm) { const g2 = new THREE.Mesh(new THREE.SphereGeometry(0.0055, 10, 8), gm); g2.position.set(0, 0, 0.012); rg.add(g2); }
        rg.position.copy(a).lerp(c, 0.15); rg.quaternion.setFromUnitVectors(V3(0, 1, 0), d); S.add(rg); b2.attach(rg); } }
    const GU = [0, 1, 2, 3].map(i => gltfChar('assets/myth/rakshasa.glb', { seed: 8 + i }));
    C.adorn(HAN, { haar: 1, pendant: 'ruby', keyura: true, kankana: true, belt: true, kundala: 'gold' }); C.adorn(RAV, C.ADORN.king); C.adorn(SITA, { haar: 1, kankana: true, kundala: 'gold' });
    C.adorn(VIB, { haar: 2, keyura: true, kankana: true, belt: true }); C.adorn(AKS, C.ADORN.warrior); C.adorn(IND, Object.assign({}, C.ADORN.warrior, { haar: 3, pendant: 'emerald', kundala: 'gold' })); GU.forEach(g => C.adorn(g, { keyura: true, belt: true }));
    // ---------------------------------------------------------------- HANUMAN'S FACE: muzzle with a hinged jaw (follows mouth-open = lip sync), nose, brow ridge, cheek fur
    const furM = new THREE.MeshPhysicalMaterial({ color: 0xc88a3c, roughness: 0.75, sheen: 0.8, sheenColor: new THREE.Color(0xffd08a), sheenRoughness: 0.5 });
    const muzM = new THREE.MeshPhysicalMaterial({ color: 0xe2ac7e, roughness: 0.55, sheen: 0.4, sheenColor: new THREE.Color(0xffe8d8) });
    const ruffM = new THREE.MeshPhysicalMaterial({ color: 0xd8984a, roughness: 0.8, sheen: 1, sheenColor: new THREE.Color(0xfff0c8), sheenRoughness: 0.4 });
    const mouthM = mat(0x2a0806, { roughness: 0.6 }), noseM = mat(0x3a2418, { roughness: 0.35 });
    let jaw; { HAN.root.updateMatrixWorld(true); const face = new THREE.Group();
      const up = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), muzM); up.scale.set(0.056, 0.036, 0.046); up.position.set(0, 1.649, 0.176); face.add(up);
      const mo = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 14), mouthM); mo.scale.set(0.038, 0.011, 0.034); mo.position.set(0, 1.614, 0.172); face.add(mo);
      jaw = new THREE.Group(); jaw.position.set(0, 1.628, 0.11); const lo = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 16), muzM); lo.scale.set(0.045, 0.022, 0.042); lo.position.set(0, -0.021, 0.062); jaw.add(lo); face.add(jaw);
      const ns = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), noseM); ns.scale.set(0.021, 0.01, 0.012); ns.position.set(0, 1.676, 0.219); face.add(ns);
      for (const sx of [-1, 1]) { const nh = new THREE.Mesh(new THREE.SphereGeometry(0.006, 8, 6), mat(0x120806)); nh.position.set(sx * 0.008, 1.672, 0.229); nh.scale.setScalar(0.7); face.add(nh); }
      const brow = new THREE.Mesh(tube(Array.from({ length: 9 }, (_, i) => { const x = -0.075 + i * 0.01875; return V3(x, 1.739 + Math.cos(x * 24) * 0.004, 0.172 - x * x * 5.5); }), u => 0.009 * (0.6 + 0.4 * Math.sin(u * PI)), 8, 24), furM); face.add(brow);
      for (const sx of [-1, 1]) for (let i = 0; i < 5; i++) { const a = -0.15 - i * 0.24, c = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), ruffM);   // soft cheek tufts (sideburns), not a mane
        c.scale.set(0.019, 0.024, 0.011); c.position.set(sx * (0.079 + 0.006 * Math.cos(a)), 1.67 + 0.07 * Math.sin(a), 0.1 + 0.035 * Math.cos(a)); c.rotation.set(0, sx * 0.9, sx * (0.5 + i * 0.12)); face.add(c); }
      for (let i = 0; i < 3; i++) { const c = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), ruffM); c.scale.set(0.018, 0.022, 0.012); c.position.set((i - 1) * 0.022, 1.582, 0.145); face.add(c); }
      S.add(face); face.traverse(q => { if (q.isMesh) q.castShadow = true; }); HAN.B.head.attach(face); }
    HAN.onFace = (t, f) => { jaw.rotation.x = clamp(f.open || 0) * 0.3; };
    // ---------------------------------------------------------------- HANUMAN'S TAIL: 32 segments from the pelvis, curve + sway + stream + curl; tip cloth + fire
    const tailM = new THREE.Mesh(new THREE.BufferGeometry(), furM); tailM.castShadow = true; tailM.frustumCulled = false; S.add(tailM); C.hideable(tailM);
    const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 10), mat(0x8a5a2a, { roughness: 0.9 })); tuft.scale.set(1, 1.6, 1); S.add(tuft); C.hideable(tuft);
    const cloth = new THREE.Group(); for (let i = 0; i < 4; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.016, 8, 16), mat(i % 2 ? 0xe8dcc0 : 0xc8b890, { roughness: 1 })); r.position.y = -i * 0.035; r.rotation.x = PI / 2; cloth.add(r); } S.add(cloth); C.hideable(cloth);
    const tailFire = new THREE.Group(); for (let k = 0; k < 4; k++) { const f = flame(tailFire, 0, -0.05, 0, 0.32, 0.75, 0xffe080, 0xff3a08); f.rotation.y = k * PI / 4; } S.add(tailFire); C.hideable(tailFire);
    const tfGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: new THREE.Color(2.2, 1.0, 0.3), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); S.add(tfGlow); C.hideable(tfGlow);
    let tailTip = V3(0, 0, 0), tailTan = V3(0, 1, 0);
    // o: { curl 0..1 (tip rises and curls forward), lift (base angle), stream: world vector the tail trails along (jumps), swing: follow-through amplitude, sway, fire: 0..1, wrapped }
    const tail = (M, t, o = {}) => { M.root.updateMatrixWorld(true); const B = M.B; const pv = B.pelvis.getWorldPosition(V3(0, 0, 0)), sp = B.spine_01.getWorldPosition(V3(0, 0, 0));
      const U = sp.clone().sub(pv).normalize(), ry = M.root.rotation.y, fw = V3(Math.sin(ry), 0, Math.cos(ry)); const Bk = fw.clone().multiplyScalar(-1).sub(U.clone().multiplyScalar(-fw.dot(U))).normalize(), Sd = U.clone().cross(Bk).normalize();
      const N = 32, L = o.len ?? 1.35, ds = L / N, curl = o.curl ?? 0.55, sw = o.sway ?? 1; let p = pv.clone().addScaledVector(Bk, 0.1).addScaledVector(U, -0.03); const P = [p.clone()];
      for (let i = 1; i <= N; i++) { const s = i / N; let th = (o.lift ?? -0.55) + (0.9 + 2.2 * curl) * Math.pow(s, 1.5) + 0.16 * sw * Math.sin(t * 1.7 - s * 4) * s;
        let d = Bk.clone().multiplyScalar(Math.cos(th)).addScaledVector(U, Math.sin(th)); if (o.stream) d.lerp(o.stream.clone().normalize(), clamp(o.streamK ?? 0.8) * (0.3 + 0.7 * s)).normalize();
        d.addScaledVector(Sd, (0.25 * sw * Math.sin(t * 1.3 + s * 2.2) + (o.swing || 0) * Math.sin(s * 2.4)) * s); p = p.clone().addScaledVector(d.normalize(), ds); P.push(p); }
      tailM.geometry.dispose(); tailM.geometry = tube(P, u => 0.034 * (1 - u * 0.55), 8, 48); tailM.visible = true; tailTip = P[N]; tailTan = P[N].clone().sub(P[N - 3]).normalize();
      tuft.visible = !o.wrapped; tuft.position.copy(tailTip); tuft.quaternion.setFromUnitVectors(V3(0, 1, 0), tailTan);
      cloth.visible = !!o.wrapped; cloth.position.copy(tailTip).addScaledVector(tailTan, -0.04); cloth.quaternion.setFromUnitVectors(V3(0, 1, 0), tailTan);
      const fi = o.fire || 0; tailFire.visible = fi > 0.01; tailFire.position.copy(tailTip); tailFire.scale.setScalar(0.3 + 0.9 * fi); tfGlow.visible = fi > 0.01; tfGlow.position.copy(tailTip).add(V3(0, 0.12, 0)); tfGlow.scale.setScalar(0.8 * fi);
      tailL.intensity = fi * 6 * (0.85 + 0.15 * Math.sin(t * 23) * Math.sin(t * 7)); tailL.position.copy(tailTip).add(V3(0, 0.2, 0)); return P; };
    // ---------------------------------------------------------------- Akshakumara's crest (on his head, later rolling on the paving), Indrajit's bow
    const crest = new THREE.Group(); { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 0.12, 16), GOLD); crest.add(b); for (let i = 0; i < 9; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.42, 6), mat(i % 2 ? 0xd81420 : 0xff5a1a, { roughness: 0.6 })); const a = (i - 4) * 0.16; f.position.set(Math.sin(a) * 0.18, 0.24 + Math.cos(a) * 0.05, -Math.abs(a) * 0.08); f.rotation.z = -a; crest.add(f); }
      const g2 = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), EMER); g2.position.set(0, 0.03, 0.09); crest.add(g2); S.add(crest); shadowAll(crest); }
    const bowM = mat(0x2a1a2a, { roughness: 0.4 }); const indBow = new THREE.Group(); { const P2 = []; for (let i = 0; i <= 20; i++) { const a = -0.62 + 1.24 * i / 20; P2.push(V3(0, Math.sin(a) * 0.9, -(1 - Math.cos(a)) * 0.45)); }
      indBow.add(new THREE.Mesh(tube(P2, u => 0.02 * (1.2 - Math.abs(u - 0.5)), 8, 40), bowM)); const st = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 1.12, 4), new THREE.MeshBasicMaterial({ color: 0xfff0c0 })); st.position.z = -0.0; indBow.add(st); S.add(indBow); }
    // ---------------------------------------------------------------- crowds: simple instanced rakshasa soldiers (spears) for the gates
    const soldierGeo = (() => { const parts = []; const pc = (g, col) => { C.paint(g, () => new THREE.Color(col)); parts.push(g); };
      const b = new THREE.CapsuleGeometry(0.24, 0.8, 4, 8); b.translate(0, 0.95, 0); pc(b, 0x3a2018); const lg = new THREE.CylinderGeometry(0.18, 0.13, 0.62, 8); lg.translate(0, 0.31, 0); pc(lg, 0x2a1a14);
      const hd = new THREE.SphereGeometry(0.15, 10, 8); hd.translate(0, 1.68, 0); pc(hd, 0x2a1c16); const hm = new THREE.SphereGeometry(0.17, 10, 6, 0, TAU, 0, PI / 2); hm.translate(0, 1.74, 0); pc(hm, 0x9a7a2a);
      const sh = new THREE.CylinderGeometry(0.3, 0.3, 0.05, 12); sh.rotateX(PI / 2); sh.translate(-0.26, 1.0, 0.18); pc(sh, 0x6a2a1a); const spr = new THREE.CylinderGeometry(0.016, 0.016, 2.6, 4); spr.translate(0.3, 1.7, 0); pc(spr, 0x3a2a1a);
      const tip = new THREE.ConeGeometry(0.045, 0.22, 6); tip.translate(0.3, 3.05, 0); pc(tip, 0xc8c8d0); return C.merge(parts); })();
    const crowd = (n) => { const im = new THREE.InstancedMesh(soldierGeo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }), n); im.castShadow = true; S.add(im); C.hideable(im); return im; };
    const rankW = crowd(36), rankE = crowd(30), hallCrowd = crowd(40);
    const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion();
    // a rank marching in through a gate: rows of 4, entering along `dir`, k = how far the column has come (0..1)
    const march = (im, gate, dir, n, k, t, face) => { im.visible = true; const side = V3(-dir.z, 0, dir.x); for (let i = 0; i < n; i++) { const row = Math.floor(i / 4), col = i % 4; const along = k * 14 - row * 1.3;
        const vis = along > -1.5; const bob = Math.abs(Math.sin(t * 6 + row)) * 0.05; const p = gate.clone().addScaledVector(dir, Math.max(-3, along)).addScaledVector(side, (col - 1.5) * 0.9); p.y = vis ? bob : -50;
        m4.compose(p, q4.setFromAxisAngle(V3(0, 1, 0), face), V3(1, 1, 1)); im.setMatrixAt(i, m4); } im.count = n; im.instanceMatrix.needsUpdate = true; };

    // ================================================================ POSES (radians, x<0 = forward)
    const P = {
      stand: POSE.stand,
      ready: { shL: [-0.25, 0, 0.3], shR: [-0.25, 0, -0.3], elL: [-0.9, 0, 0], elR: [-0.9, 0, 0], curlL: 1.1, curlR: 1.1, spine: [0.08, 0, 0], hipL: [-0.25, 0, 0.08], hipR: [-0.25, 0, -0.08], knL: [0.45, 0, 0], knR: [0.45, 0, 0], drop: -0.08 },
      crouch: { spine: [0.5, 0, 0], chest: [0.2, 0, 0], neck: [-0.55, 0, 0], hipL: [-1.35, 0, 0.18], hipR: [-1.35, 0, -0.18], knL: [1.9, 0, 0], knR: [1.9, 0, 0], anL: [-0.5, 0, 0], anR: [-0.5, 0, 0], shL: [-0.5, 0, 0.35], shR: [-0.5, 0, -0.35], elL: [-0.7, 0, 0], elR: [-0.7, 0, 0], curlL: 0.8, curlR: 0.8, drop: -0.55 },
      leap: { spine: [0.15, 0, 0], chest: [-0.1, 0, 0], neck: [-0.2, 0, 0], hipL: [-1.1, 0, 0.1], hipR: [0.2, 0, -0.1], knL: [1.3, 0, 0], knR: [0.9, 0, 0], shL: [-2.4, 0, 0.3], shR: [-2.4, 0, -0.3], elL: [-0.3, 0, 0], elR: [-0.3, 0, 0], curlL: 0.6, curlR: 0.6 },
      tuck: { spine: [0.35, 0, 0], hipL: [-1.6, 0, 0.15], hipR: [-1.5, 0, -0.15], knL: [2.0, 0, 0], knR: [2.0, 0, 0], shL: [-1.2, 0, 0.5], shR: [-1.2, 0, -0.5], elL: [-1.0, 0, 0], elR: [-1.0, 0, 0], curlL: 1.2, curlR: 1.2 },
      hang: { shL: [-3.0, 0, 0.12], shR: [-3.0, 0, -0.12], elL: [-0.1, 0, 0], elR: [-0.1, 0, 0], curlL: 1.5, curlR: 1.5, hipL: [-0.35, 0, 0.05], hipR: [-0.15, 0, -0.05], knL: [0.6, 0, 0], knR: [0.3, 0, 0], neck: [0.15, 0, 0] },
      sitStone: { hipL: [-1.45, 0, 0.12], hipR: [-1.45, 0, -0.12], knL: [1.5, 0, 0], knR: [1.5, 0, 0], shL: [-0.25, 0, 0.12], shR: [-0.25, 0, -0.12], elL: [-1.2, 0, 0], elR: [-1.2, 0, 0], curlL: 0.4, curlR: 0.4, spine: [0.08, 0, 0], drop: -0.5 },
      namasteSit: { hipL: [-1.45, 0, 0.12], hipR: [-1.45, 0, -0.12], knL: [1.5, 0, 0], knR: [1.5, 0, 0], shL: [-0.5, 0, 0.12], shR: [-0.5, 0, -0.12], elL: [-0.7, 0, -1.43], elR: [-0.7, 0, 1.43], wrL: [0, -1.35, 0], wrR: [0, 1.35, 0], curlL: 0.05, curlR: 0.05, drop: -0.5 },
      throne: { hipL: [-1.4, 0, 0.22], hipR: [-1.4, 0, -0.22], knL: [1.4, 0, 0], knR: [1.4, 0, 0], shL: [-0.35, 0, 0.32], shR: [-0.35, 0, -0.32], elL: [-1.15, 0, 0], elR: [-1.15, 0, 0], curlL: 0.6, curlR: 0.5, chest: [-0.06, 0, 0], neck: [-0.04, 0, 0], drop: -0.46 },
      bowHold: { shL: [-0.35, 0, 0.2], elL: [-0.9, 0, 0], curlL: 1.3, shR: [0.05, 0, -0.12], elR: [-0.3, 0, 0] },
      bowAim: { shL: [-1.5, 0.15, 0.1], elL: [0, 0, 0], curlL: 1.3, shR: [-1.45, -0.35, -0.2], elR: [-2.1, 0, 0], curlR: 0.9, chest: [0, 0.25, 0], neck: [0, -0.25, 0] },
      halt: { shR: [-1.45, 0.1, -0.25], elR: [-0.25, 0, 0], curlR: 0.0, wrR: [-0.6, 0, 0], shL: [-0.2, 0, 0.18], elL: [-0.5, 0, 0], chest: [-0.04, 0.12, 0] },
      torch: { shR: [-0.6, 0, -0.25], elR: [-1.1, 0, 0], curlR: 1.4, shL: [0.05, 0, 0.15], elL: [-0.3, 0, 0] },
      torchLow: { shR: [-0.9, 0.2, -0.35], elR: [-0.35, 0, 0], curlR: 1.4, spine: [0.25, 0, 0], neck: [0.2, 0, 0], shL: [0.05, 0, 0.15], elL: [-0.3, 0, 0] },
    };
    const act = (M, t, pose, face = {}, o = {}) => { M.apply(life(M, t, ov(pose, { face }), Object.assign({ energy: 0.5 }, o)), t); };
    // Ravana on the throne; f2 = his two-finger order (0..1 down), grip 0..1 (1 = holding, 0 = fingers slack)
    const seatRavana = (t, face = {}, o = {}) => { place(RAV, THRONE.x, THRONE.z - 0.1, 0, THRONE.y - HALLY - 1.4 + HALLY - 0.0); RAV.root.position.y = THRONE.y - 0.98; act(RAV, t, ov(P.throne, o.pose || {}), face, { talk: o.talk || 0, energy: 0.25 });
      const k = o.order || 0; const g = o.grip ?? 1; RAV.B.hand_r.rotateX(0.55 * k); ['index', 'middle'].forEach(n => RAV.finger(n, 'r', 0.15 + 0.35 * (1 - k) * 0 + 0.1)); ['ring', 'pinky'].forEach(n => RAV.finger(n, 'r', lerp(0.4, 1.35, g))); RAV.finger('thumb', 'r', 0.9 * g);
      if (o.slack != null) { ['index', 'middle', 'ring', 'pinky'].forEach((n, i) => RAV.finger(n, 'r', lerp(1.1, 0.15, clamp(o.slack * 1.4 - i * 0.12)))); RAV.B.hand_r.rotateX(-0.25 * o.slack); }
      RAV.root.updateMatrixWorld(true); for (const [arm, s] of [[armR, 'r'], [armL, 'l']]) { const hp = RAV.B['hand_' + s].getWorldPosition(V3(0, 0, 0)), lp = RAV.B['lowerarm_' + s].getWorldPosition(V3(0, 0, 0)); arm.position.set(lp.x + (hp.x - lp.x) * 0.3, Math.min(hp.y, lp.y) - 0.075, (hp.z + lp.z) / 2); } };
    const handR = M => { M.root.updateMatrixWorld(true); return M.B.hand_r.getWorldPosition(V3(0, 0, 0)); };
    const holdTorch = (M, low = 0) => { const h = handR(M); const m = M.B.middle_01_r.getWorldPosition(V3(0, 0, 0)), f = m.clone().sub(h).normalize(); handTorch.visible = true; handTorch.position.copy(h).addScaledVector(f, 0.06); handTorch.quaternion.setFromUnitVectors(V3(0, 1, 0), V3(0, 1, 0).lerp(f, 0.25 + low * 0.5).normalize()); return handTorch; };
    const eyeOf = (M, side = 1) => { const ry = M.root.rotation.y, f = V3(Math.sin(ry), 0, Math.cos(ry)), sd = V3(Math.cos(ry), 0, -Math.sin(ry)); return headPos(M).add(V3(0, 0.033, 0)).addScaledVector(f, 0.112).addScaledVector(sd, 0.032 * side); };
    const ots = (M, target, back = 0.85, side = 0.13, up = 0.1, fov = 36, aper = 0.005) => { const h = headPos(M), d = target.clone().sub(h).setY(0).normalize(), sd = V3(-d.z, 0, d.x); C.cam(h.clone().addScaledVector(d, -back).addScaledVector(sd, side).add(V3(0, up, 0)), target, { fov, aper }); };
    const handShot = () => { RAV.root.updateMatrixWorld(true); const h = RAV.B.hand_r.getWorldPosition(V3(0, 0, 0)), m = RAV.B.middle_02_r.getWorldPosition(V3(0, 0, 0)); const c = h.clone().lerp(m, 0.5);
      C.cam(c.clone().add(V3(-0.22, 0.2, 0.42)), c.clone().add(V3(0, -0.03, 0)), { fov: 30, aper: 0.018 }); C.grade({ exposure: 1.1 }); };
    // jump: from (a) to (b) world feet positions, takeoff time t0, flight dur; returns {p (root), pose, air(0..1 or -1), landK}
    const jump = (t, a, b, t0, dur, hMax = 1.6) => { const crouchIn = 0.35, land = 0.4; const lt = t - t0;
      if (lt < 0) { const k = clamp((lt + crouchIn) / crouchIn); return { p: a.clone(), pose: mixP(P.ready, P.crouch, ease(k)), air: -1, landK: 0 }; }
      if (lt < dur) { const s = lt / dur; const p = a.clone().lerp(b, s); p.y = lerp(a.y, b.y, s) + hMax * 4 * s * (1 - s); return { p, pose: s < 0.45 ? mixP(P.leap, P.tuck, ease(s / 0.45)) : mixP(P.tuck, P.ready, ease((s - 0.45) / 0.55) * 0.6), air: s, landK: 0 }; }
      const k = clamp((lt - dur) / land); const absorb = Math.sin(clamp(k * 1.6) * PI) ; return { p: b.clone(), pose: mixP(P.crouch, P.ready, ease(clamp((lt - dur - 0.12) / 0.5))), air: 2, landK: absorb, since: lt - dur }; };

    // ================================================================ FIRE across the city (each house has an ignition time), smoke columns, embers
    const RT = { r1: 0, r2: 0, r3: 0 };   // set after the roofs line is timed (below)
    const FIRE = []; { const r = rng(99); const tb = Bt('roofs'); HOUSES.forEach(H => { const dR = Math.min(...ROOF.map(R => Math.hypot(R.x - H.x, R.z - H.z))); if (H.route) return; if (r() < 0.55 || dR < 14) H.ign = tb + 1.2 + dR * 0.13 + r() * 2.5; });
      const tR = Bt('roofs'); HOUSES.filter(H => H.route).forEach((H, i) => { H.ign = tR + [0.75, 3.75, 4.5][i]; });
      HOUSES.filter(H => H.ign < 99).forEach((H, i) => { const g = new THREE.Group(); g.position.set(H.x, H.h, H.z); const nf = 3 + Math.floor(hash(i + 9) * 3); for (let k = 0; k < nf; k++) { const f = flame(g, (hash(i + k) - 0.5) * H.w * 0.8, 0, (hash(i + k + 3) - 0.5) * H.d * 0.8, 2.2 + hash(i + k) * 2.4, 3.5 + hash(i + k + 1) * 6, 0xffd070, 0xff3a08); f.rotation.y = k * PI / nf + hash(i); }
        const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: new THREE.Color(1.4, 0.45, 0.1), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); gl.scale.set(H.w * 2.4, H.w * 2.0, 1); gl.position.y = 2.5; gl.material.opacity = 0.55; g.add(gl); S.add(g); C.hideable(g); FIRE.push({ H, g }); }); }
    const updFire = t => { FIRE.forEach(({ H, g }) => { const k = clamp((t - H.ign) / 1.4); g.visible = k > 0.01; g.scale.set(1, k, 1); }); };
    const smoke = pts(240, new THREE.Color(0.24, 0.2, 0.2), (i, t) => { const L = FIRE[i % Math.max(1, FIRE.length)]; if (!L || t < L.H.ign + 0.5) return [0, -999, 0, 0, 0]; const life2 = 7, ph = ((t - L.H.ign) * 0.18 + hash(i)) % 1; const lt = t - L.H.ign;
      return [L.H.x + (hash(i + 1) - 0.5) * 2 + ph * 6, L.H.h + 2 + ph * 26, L.H.z + (hash(i + 2) - 0.5) * 2 - ph * 3, 3 + ph * 9, Math.min(1, lt * 0.3) * 0.55 * Math.sin(ph * PI)]; }, false);
    const embers = pts(220, new THREE.Color(3, 1.4, 0.4), (i, t) => { const L = FIRE[(i * 7) % Math.max(1, FIRE.length)]; if (!L || t < L.H.ign) return [0, -999, 0, 0, 0]; const ph = ((t * 0.35 + hash(i)) % 1);
      return [L.H.x + (hash(i + 4) - 0.5) * 4 + Math.sin(t + i) * ph * 2, L.H.h + ph * 14, L.H.z + (hash(i + 5) - 0.5) * 4, 0.12 + hash(i + 6) * 0.1, Math.sin(ph * PI)]; });
    // falling leaves + fruit (beat 2), drifting leaves (beats 3-5), the Brahmastra coil (beat 5)
    let leafFall = null; const leafPts = pts(140, new THREE.Color(0.3, 0.55, 0.2), (i, t) => { if (!leafFall) return [0, -999, 0, 0, 0]; const lt = t - leafFall.t - hash(i) * 0.35; if (lt < 0) return [0, -999, 0, 0, 0]; const y = Math.max(0.03, leafFall.p.y + 0.6 - lt * (1.2 + hash(i + 1) * 0.8));
      return [leafFall.p.x + (hash(i + 2) - 0.5) * 2.6 + Math.sin(lt * 3 + i) * 0.25, y, leafFall.p.z + (hash(i + 3) - 0.5) * 2.2 + Math.cos(lt * 2.6 + i) * 0.2, 0.07 + hash(i + 4) * 0.05, 1]; }, false);
    const fruits = Array.from({ length: 6 }, (_, i) => { const f = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), fruitM); f.castShadow = true; S.add(f); C.hideable(f); return f; });
    let drift = null; const driftPts = pts(160, new THREE.Color(0.5, 0.62, 0.22), (i, t) => { if (!drift) return [0, -999, 0, 0, 0]; const ph = ((t * 0.12 + hash(i)) % 1); return [drift.x + (hash(i + 1) - 0.5) * 14 + ph * 4 + Math.sin(t * 1.3 + i) * 0.4, 0.2 + (1 - ph) * 5 * hash(i + 2), drift.z + (hash(i + 3) - 0.5) * 12, 0.09, 1]; }, false);
    let coil = null; const coilPts = pts(420, new THREE.Color(3.2, 2.6, 1.3), (i, t) => { if (!coil) return [0, -999, 0, 0, 0]; const s = i / 420, k = coil.k; if (s > k) return [0, -999, 0, 0, 0];
      const a = s * TAU * 7 + t * 3, r = lerp(0.95, 0.42, ease(coil.tight)) * (0.9 + 0.1 * Math.sin(s * 40)); return [coil.c.x + Math.cos(a) * r, coil.c.y + 0.1 + s * 1.6, coil.c.z + Math.sin(a) * r, 0.05 + 0.04 * hash(i), 0.9]; });
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1, 8, 1, true), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 2.5, 1.2), transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false })); S.add(beam); C.hideable(beam);
    const glint = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: new THREE.Color(3, 1.6, 0.5), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); S.add(glint); C.hideable(glint);
    const sunFlare = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: new THREE.Color(3, 2.6, 1.6), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); S.add(sunFlare); C.hideable(sunFlare);
    const segment = (m, a, b) => { const d = b.clone().sub(a); m.position.copy(a).addScaledVector(d, 0.5); m.scale.set(1, d.length(), 1); m.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); };

    // ================================================================ blocking helpers per set
    const hallBlock = (t, o = {}) => { // positions in the hall: Hanuman below the dais facing the throne, Vibhishana beside the dais, guards at Hanuman's sides
      const hz = o.hz ?? -141; place(HAN, THRONE.x + (o.hx || 0), hz, PI, HALLY); place(VIB, THRONE.x + (o.vx ?? 3.4), o.vz ?? -151.5, o.vry ?? -PI * 0.75, HALLY);
      place(GU[0], THRONE.x - 1.6, hz + 0.6 + (o.g0 || 0), PI + 0.1, HALLY); place(GU[1], THRONE.x + 1.6, hz + 0.6, PI - 0.1, HALLY); place(GU[2], THRONE.x - 5.5, -146, PI / 2, HALLY); place(GU[3], THRONE.x + 5.5, -147, -PI / 2, HALLY);
      hallCrowd.visible = true; for (let i = 0; i < 40; i++) { const sx = i % 2 ? 1 : -1, row = Math.floor(i / 2); m4.compose(V3(THRONE.x + sx * (6.2 + (row % 2) * 0.9), HALLY, -133 - row * 1.15), q4.setFromAxisAngle(V3(0, 1, 0), sx > 0 ? -PI / 2 : PI / 2), V3(1, 1, 1)); hallCrowd.setMatrixAt(i, m4); } hallCrowd.instanceMatrix.needsUpdate = true;
      for (let i = 2; i < 4; i++) act(GU[i], t, P.stand, { angry: 0.3 }); };
    const lookAtP = (M, p) => { const h = headPos(M); const ry = M.root.rotation.y; const d = p.clone().sub(h); const lx = Math.atan2(d.x, d.z) - ry; return [clamp(Math.atan2(Math.sin(lx), Math.cos(lx)) * 1.6, -1, 1), clamp(Math.atan2(d.y, Math.hypot(d.x, d.z)) * 2, -1, 1)]; };

    // ================================================================ SHOTS
    const SH = {
      // 01 — the ringed hand gives a small order; a torch; its reflection crosses Hanuman's eye; Ravana's profile on "Raavanude"
      hook(t, u, s) { const lt = t - s.t0; look('hall'); hallBlock(t); seatRavana(t, { angry: 0.15 }, { order: sm(0.45, 0.75, lt) * (1 - sm(1.05, 1.3, lt)) }); act(VIB, t, P.stand, { sad: 0.3 });
        act(HAN, t, P.stand, { look: lt < 2.4 ? [0, 0] : [lerp(-0.7, 0.6, sm(2.5, 3.5, lt)), 0.05], brow: 0.15 }); tail(HAN, t, { curl: 0.5 }); act(GU[0], t, P.torch, { angry: 0.3 }); act(GU[1], t, P.stand, {});
        if (lt < 1.45) handShot();
        else if (lt < 2.45) { // a torch enters the foreground, Hanuman beyond it
          const k = sm(1.45, 2.4, lt); holdTorch(GU[0]); handTorch.position.copy(headPos(HAN).add(V3(lerp(-1.4, 0.35, k), -0.12, -1.15))); const h = headPos(HAN); C.cam(h.clone().add(V3(0.1, -0.03, -2.0)), h.clone().add(V3(0, -0.03, 0)), { fov: 30, aper: 0.012 }); tailL.intensity = 4; tailL.position.copy(handTorch.position).add(V3(0, 0.4, 0)); }
        else if (lt < 3.6) { // extreme close on the eye; the amber reflection crosses it
          const e = eyeOf(HAN, 1); const k = sm(2.45, 3.55, lt); glint.visible = true; glint.position.copy(e).add(V3(lerp(0.008, -0.008, k), 0.003, -0.013)); glint.scale.setScalar(0.006 + 0.002 * Math.sin(t * 20));
          tailL.intensity = 3; tailL.position.copy(e).add(V3(lerp(0.8, -0.8, k), 0.1, -0.9));
          C.cam(e.clone().add(V3(0.025, 0.012, -0.2)), e.clone().add(V3(0.0, -0.004, 0)), { fov: 24, aper: 0.02 }); }
        else { const h = headPos(RAV); C.cam(h.clone().add(V3(1.25, -0.04, 0.0)), h.clone().add(V3(0, -0.02, 0)), { fov: 26, aper: 0.012 }); RAV.apply(life(RAV, t, ov(P.throne, { face: { angry: 0.2, look: [0.3, 0] } }), { energy: 0.2 }), t);
          thrL.intensity = 18; tailL.intensity = 4; tailL.color.set(0xff8a3a); tailL.position.copy(h).add(V3(0.6, -0.1, 0.6)); } },
      // 02 — morning leaf; Sita beneath her tree, Hanuman looks back and goes; side-on: the branch bends, breaks, he drops; leaves + fruit land a beat later
      grove(t, u, s) { const lt = t - s.t0; look('grove', { c: G }); place(SITA, G.x, G.z + 0.15, 0.1, 0); act(SITA, t, P.sitStone, { sad: 0.35, look: [0.15, -0.1] }); leafOne.visible = false;
        if (lt < 0.95) { leafMacro.visible = true; const c = V3(G.x + 3, 2.4, G.z + 5); leafMacro.position.copy(c); leafMacro.rotation.set(-0.2, 0.3, 0.15 + Math.sin(t * 1.5) * 0.05); sunFlare.visible = true; sunFlare.position.copy(c).add(V3(-0.35, 0.55, -2.4)); sunFlare.scale.setScalar(0.45 + 0.05 * Math.sin(t * 2));
          place(HAN, G.x + 30, G.z, 0, 0); act(HAN, t, P.stand); tail(HAN, t); C.cam(c.clone().add(V3(0.05, 0.12, 0.55)), c.clone().add(V3(0, 0.1, 0)), { fov: 34, aper: 0.03 }); C.grade({ exposure: 0.92, bloom: 0.3, bloomT: 1.3 }); return; }
        if (lt < 2.7) { const k = sm(0.95, 2.7, lt); const hx = G.x + 2.4 + k * 1.2; place(HAN, hx, G.z + 2.2, lerp(PI * 0.3, PI * 0.55, sm(1.8, 2.5, lt)), 0); act(HAN, t, mixP(P.ready, P.stand, 0.4), { look: [lerp(-0.9, 0, sm(1.9, 2.5, lt)), 0], sad: 0.2 }); tail(HAN, t, { curl: 0.45 });
          C.cam(V3(G.x + 4.6, 1.3, G.z + 6.2), V3(G.x + 0.6, 1.25, G.z + 0.6), { fov: 38, aper: 0.004 }); return; }
        // side-on: the branch
        const bl = lt - 2.7, tip0 = V3(BT.x - 2.5, 3.45, BT.z); const bend = sm(0, 0.7, bl) * 0.35, brk = 0.85; let tip;
        if (bl < brk) { branch.rotation.set(0, 0, bend); branch.position.set(BT.x - 0.1, 3.5, BT.z); branch.updateMatrixWorld(true); tip = branch.localToWorld(V3(-2.45, -0.02, 0)); act(HAN, t, P.hang, { angry: 0.2 }); place(HAN, 0, 0, PI / 2, 0); HAN.root.updateMatrixWorld(true);
          const hp = HAN.B.hand_l.getWorldPosition(V3(0, 0, 0)).add(HAN.B.hand_r.getWorldPosition(V3(0, 0, 0))).multiplyScalar(0.5); HAN.root.position.add(tip.clone().sub(hp)); tail(HAN, t, { curl: 0.2, lift: -1.2, sway: 1.6 }); }
        else { const fl = bl - brk; const fall = Math.min(1, fl / 0.5); branch.rotation.set(0, 0, 0.35 + fall * 1.2); branch.position.set(BT.x - 0.1 - fall * 0.6, 3.5 - fall * fall * 3.1, BT.z); const ground0 = tip0.clone(); ground0.y = 0;
          const j = jump(t, V3(ground0.x, 1.3, ground0.z), V3(ground0.x - 0.4, 0, ground0.z), Bt('grove') + 2.7 - 0.3 + brk + s.t0 - Bt('grove'), 0.45, 0.2); place(HAN, j.p.x, j.p.z, PI / 2, j.p.y + (j.air === 2 ? -0.05 * j.landK : 0)); act(HAN, t, j.air === 2 ? j.pose : P.tuck, { angry: 0.2 }); tail(HAN, t, { curl: 0.3, swing: j.air === 2 ? 0.6 * Math.exp(-(j.since || 0) * 3) * Math.sin((j.since || 0) * 9) : 0 });
          leafFall = { t: s.t0 + 2.7 + brk + 0.55, p: V3(ground0.x, 3.0, ground0.z) }; fruits.forEach((f, i) => { const ft = t - (s.t0 + 2.7 + brk + 0.6 + i * 0.07); f.visible = true; const y = ft < 0 ? -9 : Math.max(0.07, 3.2 - 4.9 * ft * ft); const bounce = ft > 0.8 ? Math.abs(Math.sin((ft - 0.8) * 9)) * 0.08 * Math.exp(-(ft - 0.8) * 5) : 0;
            f.position.set(ground0.x - 0.3 + (hash(i) - 0.5) * 1.6, y + bounce, ground0.z + (hash(i + 5) - 0.5) * 1.2); }); }
        C.cam(V3(BT.x - 2.2, 1.9, BT.z + 6.4), V3(BT.x - 2.4, 1.9, BT.z), { fov: 40 }); },
      // 03 — leaves settle; he hears the guards: the near (west) gate fills, a second rank at the far (east) gate; his eyes move, his body stays still
      why(t, u, s) { const lt = t - s.t0; look('court', { c: CY }); drift = V3(CY.x - 8, 0, -100); const hp = V3(CY.x - 9, 0, -100.2); place(HAN, hp.x, hp.z, PI * 0.98, 0); tail(HAN, t, { curl: 0.35, sway: 0.4 });
        march(rankW, GATE_W, V3(1, 0, 0), 36, sm(0, 2.6, lt), t, PI / 2); march(rankE, GATE_E, V3(-1, 0, 0), 30, sm(1.1, 3.6, lt), t, -PI / 2); rankE.visible = lt > 1.0;
        const gz = lt < 1.0 ? [-0.55, 0] : lt < 2.0 ? [0.55, 0] : [lerp(-0.6, 0.65, sm(2.2, 3.0, lt)), 0.05];
        act(HAN, t, mixP(P.ready, P.crouch, 0.35), { look: gz, angry: 0.1 }, { energy: 0.15 });
        if (lt < 1.05) ots(HAN, GATE_W.clone().add(V3(3, 1.3, 0)), 0.85, 0.13, 0.1, 36);
        else if (lt < 2.1) ots(HAN, GATE_E.clone().add(V3(-4, 1.3, 0)), 0.85, -0.13, 0.1, 32);
        else { const h = headPos(HAN); C.cam(h.clone().add(V3(0.1, -0.03, -0.95)), h.clone().add(V3(0, -0.03, 0)), { fov: 28, aper: 0.012 }); } },
      // 04 — Akshakumara (crest) enters; one decisive leap in silhouette; cut on landing: the crest rolls across the paving to Hanuman's foot; quiet
      aksha(t, u, s) { const lt = t - s.t0; look('court', { c: CY }); drift = null; rankW.visible = rankE.visible = false; const aksP = V3(CY.x + 3, 0, -118);
        if (lt < 1.45) { place(AKS, aksP.x, aksP.z + lt * 1.1, 0, 0); act(AKS, t, P.stand, { angry: 0.6 }); C.mocap(AKS, 'q_walk_loop', lt, { loop: 'wrap' }); place(HAN, CY.x - 3, -106, PI * 0.9, 0); act(HAN, t, P.ready, { angry: 0.2 }); tail(HAN, t, { curl: 0.35 });
          AKS.root.updateMatrixWorld(true); crest.visible = true; const hb = AKS.B.head; crest.position.copy(headPos(AKS)).add(V3(0, 0.27, 0)); crest.rotation.set(0, AKS.root.rotation.y, 0);
          const h = headPos(AKS); C.cam(h.clone().add(V3(-0.9, -0.35, 2.4)), h.clone().add(V3(0, -0.15, 0)), { fov: 34, aper: 0.006 }); return; }
        if (lt < 2.5) { // silhouette leap across the frame against the bright sky
          const a = V3(CY.x - 4.2, 0, -117), b = V3(CY.x + 1.6, 0, -110.5); const j = jump(t, a, b, s.t0 + 1.62, 0.62, 2.0); place(HAN, j.p.x, j.p.z, Math.atan2(b.x - a.x, b.z - a.z), j.p.y); act(HAN, t, j.pose, { angry: 0.7 }); tail(HAN, t, { curl: 0.2, stream: j.air >= 0 && j.air <= 1 ? V3(-0.67, 0.15, -0.74) : null, swing: j.air === 2 ? 0.7 * Math.exp(-(j.since || 0) * 3) * Math.sin((j.since || 0) * 9) : 0 });
          place(AKS, CY.x + 2.9, -109.4, -PI * 0.78, 0); act(AKS, t, P.ready, { angry: 0.8 }); crest.visible = true; crest.position.copy(headPos(AKS)).add(V3(0, 0.27, 0));
          look('court', { c: CY, sp: [2, 14, -70], si: 4, hi: 0.35, exp: 0.7 }); C.cam(V3(CY.x + 1.2, 0.4, -106.8), V3(CY.x - 1.6, 2.0, -114), { fov: 52 }); C.grade({ sat: 0.85 }); sunFlare.visible = true; sunFlare.position.set(CY.x - 3, 12, -160); sunFlare.scale.setScalar(30); return; }
        // the crest rolls to his foot; quiet
        const rl = lt - 2.5; const foot = V3(CY.x + 1.6, 0, -110.5); place(HAN, foot.x, foot.z, -PI / 2 + 0.3, 0); act(HAN, t, mixP(P.ready, P.stand, sm(0.4, 1.6, rl)), { angry: 0.1 }); tail(HAN, t, { curl: 0.4, sway: 0.4 });
        const k = eo(clamp(rl / 1.1)); crest.visible = true; crest.position.set(foot.x - 2.6 + 2.35 * k, 0.12, foot.z + 0.3); crest.rotation.set(0, 0, k * 9); AKS.root.visible = false;
        C.cam(V3(foot.x + 0.9, 0.55, foot.z + 2.6), V3(foot.x - 0.9, 0.12, foot.z + 0.2), { fov: 42, aper: 0.008 }); },
      // 05 — Indrajit; a narrow band of divine light through drifting leaves coils around Hanuman; fingers tense; he sees the doors open; deliberately relaxes; escorted
      brahma(t, u, s) { const lt = t - s.t0; look('court', { c: CY, exp: 0.95 }); drift = V3(CY.x, 0, -110); crest.visible = false; const hp = V3(CY.x, 0, -110); const ip = V3(CY.x + 6, 0, -122);
        place(IND, ip.x, ip.z, Math.atan2(hp.x - ip.x, hp.z - ip.z), 0); act(IND, t, lt < 0.9 ? P.bowHold : P.bowAim, { angry: 0.6, squint: 0.4 }); IND.root.updateMatrixWorld(true); indBow.position.copy(IND.B.hand_l.getWorldPosition(V3(0, 0, 0))); indBow.rotation.set(0, IND.root.rotation.y + PI / 2, 0);
        const relax = sm(3.3, 4.3, lt), tense = sm(1.3, 1.8, lt) * (1 - relax); const coilK = sm(1.0, 2.4, lt);
        if (lt < 4.5) { place(HAN, hp.x, hp.z, Math.atan2(0, -1), 0); act(HAN, t, ov(P.ready, { curlL: lerp(1.1, 1.7, tense) - relax * 0.9, curlR: lerp(1.1, 1.7, tense) - relax * 0.9, shL: [-0.1, 0, 0.12 + 0.1 * tense], shR: [-0.1, 0, -0.12 - 0.1 * tense] }), { angry: 0.5 * tense, brow: 0.3 * relax, look: lt > 2.6 && lt < 3.4 ? [0, 0.05] : [0.2, 0] }, { energy: 0.1 });
          tail(HAN, t, { curl: lerp(0.4, 0.15, coilK), sway: 0.2 }); }
        // guards gather around him
        GU.forEach((g, i) => { const a = i / 4 * TAU + 0.6, rr = lt < 4.5 ? 2.6 : 1.4; place(g, hp.x + Math.cos(a) * rr, hp.z + Math.sin(a) * rr, Math.atan2(-Math.cos(a), -Math.sin(a)), 0); act(g, t, P.ready, { angry: 0.5 }); });
        coil = coilK > 0 ? { c: HAN.root.position.clone(), k: coilK, tight: sm(1.6, 3.0, lt) } : null; beam.visible = lt > 0.9 && lt < 1.9; if (beam.visible) { const a = IND.B.hand_l.getWorldPosition(V3(0, 0, 0)), b = HAN.root.position.clone().add(V3(0, 1.0, 0)); const k = sm(0.9, 1.3, lt); segment(beam, a, a.clone().lerp(b, k)); }
        const doorK = sm(2.7, 3.6, lt); doorL.rotation.y = doorK * 1.3; doorR.rotation.y = -doorK * 1.3;
        if (lt < 1.0) { const h = headPos(IND); C.cam(h.clone().add(V3(1.3, -0.2, 1.4)), h.clone().add(V3(0, -0.15, 0)), { fov: 32, aper: 0.006 }); }
        else if (lt < 2.6) { C.cam(V3(hp.x + 2.6, 1.3, hp.z + 3.4), V3(hp.x, 1.05, hp.z), { fov: 36 }); C.grade({ bloom: 0.5, bloomT: 1.1 }); }
        else if (lt < 3.3) { const h = headPos(HAN); C.cam(h.clone().add(V3(0.35, 0.05, 0.75)), V3(CY.x, 3.2, DOORZ), { fov: 32, aper: 0.004 }); }
        else if (lt < 4.5) { HAN.root.updateMatrixWorld(true); const hd = HAN.B.hand_r.getWorldPosition(V3(0, 0, 0)); C.cam(hd.clone().add(V3(0.45, 0.12, 0.35)), hd, { fov: 28, aper: 0.03 }); }
        else { const el = lt - 4.5; const z = hp.z - el * 1.1; place(HAN, hp.x, z, PI, 0); act(HAN, t, P.stand, { brow: 0.2 }); C.mocap(HAN, 'q_walk_formal_loop', el, { loop: 'wrap' }); tail(HAN, t, { curl: 0.3, sway: 0.6 }); coil = { c: HAN.root.position.clone(), k: 1, tight: 1 };
          GU.forEach((g, i) => { place(g, hp.x + (i % 2 ? 1.0 : -1.0), z + (i < 2 ? -0.9 : 0.9), PI, 0); act(g, t, P.stand, { angry: 0.4 }); C.mocap(g, 'q_walk_loop', el + i * 0.3, { loop: 'wrap' }); });
          C.cam(V3(hp.x + 0.6, 1.7, z + 3.6), V3(hp.x, 1.5, z - 4), { fov: 40 }); } },
      // 06 — the throne room in one wide: Hanuman below, Ravana above, Vibhishana beside the dais; footfalls die; eye-level: he lifts his chin, breathes
      sabha(t, u, s) { const lt = t - s.t0; look('hall'); coil = null; drift = null; hallBlock(t); seatRavana(t, { angry: 0.1 }); act(VIB, t, P.stand, { sad: 0.25 }); act(GU[0], t, P.stand, { angry: 0.3 }); act(GU[1], t, P.stand, { angry: 0.3 });
        const chin = sm(1.9, 2.6, lt), br = Math.sin(clamp((lt - 2.4) / 0.9) * PI) * 0.05; act(HAN, t, ov(P.stand, { neck: [-0.22 * chin, 0, 0], head: [-0.1 * chin, 0, 0], chest: [-br, 0, 0] }), { look: [0, 0.35 * chin], brow: 0.15 }, { energy: 0.2 }); tail(HAN, t, { curl: 0.35, sway: 0.4 });
        if (lt < 1.85) C.cam(V3(THRONE.x - 6.5, HALLY + 4.8, -131.5), V3(THRONE.x + 0.5, HALLY + 1.5, -150), { fov: 44 });
        else { const h = headPos(HAN); C.cam(h.clone().add(V3(-0.35, -0.02, -1.05)), h.clone().add(V3(0, 0.0, 0)), { fov: 30, aper: 0.01 }); } },
      // 07 — HANUMAN (Orus), lip sync; half a step forward in the pause; cut to Ravana after the last word
      warn(t, u, s) { const lt = t - Bt('warn'); look('hall'); hallBlock(t, { hz: -141 + 0.3 * sm(1.95, 2.7, lt) * -1 }); seatRavana(t, { angry: 0.35 }); act(VIB, t, P.stand, { sad: 0.4, brow: 0.3 }); act(GU[0], t, P.stand, { angry: 0.4 }); act(GU[1], t, P.stand, { angry: 0.4 });
        const step = sm(1.95, 2.7, lt); HAN.root.position.z -= 0.0; act(HAN, t, ov(P.stand, { neck: [-0.18, 0, 0], hipL: [-0.25 * Math.sin(step * PI), 0, 0], knL: [0.4 * Math.sin(step * PI), 0, 0] }), { look: [0, 0.32], brow: 0.1, angry: lt > 2.7 ? 0.25 : 0 }, { talk: K.voice('hanuman', t), energy: 0.25 }); tail(HAN, t, { curl: 0.45, sway: 0.3 });
        if (lt < Et('warn') - Bt('warn') + 0.05) { const h = headPos(HAN); C.cam(h.clone().add(V3(-0.32, -0.08, -1.25)), h.clone().add(V3(0, -0.06, 0)), { fov: 30, aper: 0.008 }); }
        else { const h = headPos(RAV); C.cam(h.clone().add(V3(0.2, -0.15, 1.5)), h.clone().add(V3(0, -0.05, 0)), { fov: 30, aper: 0.008 }); } },
      // 08 — Ravana signals; a guard steps toward Hanuman; Vibhishana moves between them, open hand raised to the throne; Ravana's eyes shift to the tail
      vibhi(t, u, s) { const lt = t - s.t0; look('hall'); hallBlock(t, { hz: -141.3 }); const sig = sm(0.25, 0.6, lt) * (1 - sm(1.1, 1.5, lt)); seatRavana(t, { angry: 0.6, look: lt > 3.4 ? [0.15, -0.45] : [0, -0.1] }, { order: sig });
        const gk = sm(0.7, 1.8, lt), vk = sm(1.6, 2.7, lt); place(GU[1], THRONE.x + 1.6 - gk * 1.0, -140.7 - gk * 0.2, PI + 0.9 * (1 - vk * 0.3), HALLY); act(GU[1], t, P.ready, { angry: 0.7 }); if (gk > 0 && gk < 1) C.mocap(GU[1], 'q_walk_loop', lt, { loop: 'wrap' });
        place(VIB, lerp(THRONE.x + 3.4, THRONE.x + 0.8, vk), lerp(-151.5, -142.6, vk), lerp(-PI * 0.75, PI * 0.0 + 0.0, vk) + (vk > 0.6 ? PI : 0) * 0, HALLY); VIB.root.rotation.y = vk < 1 ? Math.atan2(THRONE.x + 0.8 - (THRONE.x + 3.4), -142.6 + 151.5) : PI; if (vk >= 0.98) VIB.root.rotation.y = PI;
        act(VIB, t, mixP(P.stand, P.halt, sm(2.5, 3.1, lt)), { brow: 0.5, sad: 0.3 }); if (vk > 0.01 && vk < 0.99) C.mocap(VIB, 'q_walk_formal_loop', lt, { loop: 'wrap', upper: false });
        act(HAN, t, ov(P.stand, { neck: [-0.15, 0, 0] }), { look: [0.2, 0.25] }, { energy: 0.2 }); tail(HAN, t, { curl: 0.5, sway: 0.5 }); act(GU[0], t, P.stand, { angry: 0.3 });
        const k = ease(u); C.cam(V3(THRONE.x - 0.9, HALLY + 2.3, lerp(-137.0, -137.6, k)), V3(THRONE.x + 0.6, HALLY + 1.9, -150), { fov: 42 }); },
      // 09 — RAVANA (Alnilam): profile with the tail below his eyeline; on the command the hook's hand framing; the torch lowers; the wrapped tip catches
      command(t, u, s) { const lt = t - Bt('command'); look('hall'); hallBlock(t, { hz: -141.3 }); act(VIB, t, P.stand, { sad: 0.6, brow: 0.5 }); place(VIB, THRONE.x + 1.6, -143.4, PI * 0.8, HALLY);
        const cmdK = sm(3.55, 3.95, lt) * (1 - sm(4.6, 4.9, lt)); seatRavana(t, { angry: 0.5, look: lt < 2.9 ? [0.1, -0.5] : [0, -0.2], smile: lt < 2.9 ? 0.25 : 0 }, { talk: K.voice('ravana', t), order: cmdK });
        act(HAN, t, ov(P.stand, { neck: [-0.15, 0, 0] }), { look: [0, 0.3], brow: 0.1 }, { energy: 0.2 }); const ign = Bt('command') + 4.55, fi = sm(ign, ign + 0.35, t);
        tail(HAN, t, { curl: 0.15, lift: -0.9, wrapped: true, fire: fi, sway: 0.4 }); place(GU[1], tailTip.x - 0.75, tailTip.z + 0.25, PI / 2 + 0.25, HALLY); act(GU[1], t, mixP(P.torch, P.torchLow, sm(3.9, 4.5, lt)), { angry: 0.5 }); holdTorch(GU[1], sm(3.9, 4.5, lt)); act(GU[0], t, P.stand, { angry: 0.3 });
        fireL[0].intensity = fi * 14; fireL[0].position.copy(tailTip).add(V3(0, 0.6, 0.6)); fireL[0].color.set(0xff7a2a);
        if (lt < 3.45) { const h = headPos(RAV); const d = tailTip.clone().sub(h).normalize(); C.cam(h.clone().add(V3(0.75, 0.02, 0.5)), h.clone().addScaledVector(d, 0.12).add(V3(0, -0.05, 0)), { fov: 38, aper: 0.003 }); }
        else if (lt < 4.3) handShot();
        else { C.cam(tailTip.clone().add(V3(1.5, 0.75, 1.2)), tailTip.clone().add(V3(-0.5, 0.35, -0.7)), { fov: 40, aper: 0.004 }); C.grade({ exposure: 0.78 }); } },
      // 10 — the crackle carries into the grove; Sita looks toward the city, palms together, eyes closed; the low red blossoms
      twist(t, u, s) { const lt = t - s.t0; look('dusk', { c: G, glow: 0.35 }); place(SITA, G.x, G.z + 0.15, 0.1 + PI * sm(0.4, 1.6, lt) * 0.0, 0); const pr = sm(1.4, 2.6, lt); act(SITA, t, mixP(P.sitStone, P.namasteSit, pr), { look: [0, 0.25 * (1 - pr)], close: sm(2.6, 3.4, lt), sad: 0.3 * (1 - pr) });
        SITA.root.rotation.y = lerp(0.1, PI - 0.35, sm(0.2, 1.4, lt)); fireL[1].intensity = 14; fireL[1].position.set(G.x, 4, WALLZ + 2); fireL[1].color.set(0xff6a2a);
        const k = ease(u); const h = headPos(SITA); const ry = SITA.root.rotation.y, f = V3(Math.sin(ry), 0, Math.cos(ry)); C.cam(lt < 1.4 ? V3(G.x + 2.6, 1.25, G.z + 3.4) : h.clone().addScaledVector(f, lerp(2.0, 1.25, k)).add(V3(0.35, -0.02, 0)), h.clone().add(V3(0, -0.18, 0)), { fov: 34, aper: 0.007 }); },
      // 11 — close on the burning cloth; he turns expecting pain; the tail curls into view; brow releases, shoulders lower, breathing steadies
      cool(t, u, s) { const lt = t - s.t0; look('night', { c: CY, glow: 0.25 }); place(HAN, CY.x, -112, PI * 0.15, 0); const rel = sm(1.9, 2.8, lt), turn = sm(0.7, 1.4, lt);
        act(HAN, t, ov(P.stand, { neck: [0.05, -0.6 * turn * (1 - rel * 0.5), 0], shL: [0.05, 0, 0.12 + 0.12 * (1 - rel)], shR: [0.05, 0, -0.12 - 0.12 * (1 - rel)], chest: [-0.04 * Math.sin(lt * 2.2) * rel, 0, 0] }), { angry: 0.55 * turn * (1 - rel), squint: 0.5 * turn * (1 - rel), brow: 0.35 * rel, smile: 0.18 * rel, look: [-0.6 * turn, -0.2 * turn] }, { energy: 0.2 });
        tail(HAN, t, { curl: lerp(0.15, 0.95, sm(1.1, 2.4, lt)), lift: -0.6, wrapped: true, fire: 1, sway: 0.5, swing: -0.4 * sm(1.1, 2.4, lt) }); fireL[0].intensity = 12; fireL[0].position.copy(tailTip).add(V3(0.3, 0.3, 0.4));
        GU.forEach((g, i) => { place(g, CY.x + (i - 1.5) * 1.8, -116.5 - (i % 2) * 0.8, 0, 0); act(g, t, P.torch, { angry: 0.4 }); });
        if (lt < 1.0) { tailFire.scale.setScalar(0.55); tfGlow.scale.setScalar(0.35); C.cam(tailTip.clone().add(V3(0.95, 0.12, 1.15)), tailTip.clone().add(V3(0, 0.05, 0)), { fov: 34, aper: 0.012 }); C.grade({ exposure: 0.7 }); }
        else { const h = headPos(HAN); C.cam(h.clone().add(V3(0.75, -0.1, 0.95)), h.clone().add(V3(-0.1, -0.12, 0)), { fov: 32, aper: 0.008 }); } },
      // 12 — one continuous route across three rooftops: side-on jump, low angle with the forked pennant, then wide; glow and smoke staggered
      roofs(t, u, s) { const lt = t - s.t0; look('night', { c: V3(-90, 0, -48), glow: 0.6, exp: 1.05 }); const [R1, R2, R3] = ROOF; const top = R => V3(R.x, R.h, R.z);
        const tA = s.t0 + 0.55, tB = s.t0 + 2.15, tC = s.t0 + 3.7; let j;
        if (t < tB - 0.4) j = jump(t, top(R1).add(V3(1.6, 0, -1.2)), top(R2).add(V3(-1.2, 0, 0.9)), tA, 0.72, 1.6);
        else if (t < tC - 0.4) j = jump(t, top(R2).add(V3(1.2, 0, -0.9)), top(R3).add(V3(-1.3, 0, 1.0)), tB, 0.72, 1.7);
        else j = jump(t, top(R3).add(V3(0.6, 0, -0.5)), top(R3).add(V3(1.4, 0, -1.2)), tC, 0.5, 0.6);
        const dir = ROOF[1].x - ROOF[0].x, ry = Math.atan2(R2.x - R1.x, R2.z - R1.z); place(HAN, j.p.x, j.p.z, ry, j.p.y - (j.air === 2 ? 0.06 * j.landK : 0)); act(HAN, t, j.pose, { angry: 0.3, brow: 0.2 }, { energy: 0.3 });
        const flying = j.air >= 0 && j.air <= 1; tail(HAN, t, { curl: flying ? 0.1 : 0.5, lift: flying ? -0.2 : -0.6, stream: flying ? V3(-(R2.x - R1.x), 0.4, -(R2.z - R1.z)) : null, streamK: 0.9, wrapped: true, fire: 1, swing: j.air === 2 ? 0.8 * Math.exp(-(j.since || 0) * 2.5) * Math.sin((j.since || 0) * 8) : 0 });
        // roofs catch where he has been
        fireL[0].intensity = 10; fireL[0].position.copy(tailTip).add(V3(0, 0.5, 0)); fireL[1].intensity = 16; fireL[1].position.set(R1.x, R1.h + 3, R1.z); fireL[2].intensity = 16; fireL[2].position.set(R2.x, R2.h + 3, R2.z);
        if (lt < 1.75) { const a = top(R1).add(V3(1.6, 0, -1.2)), b = top(R2).add(V3(-1.2, 0, 0.9)), m = a.clone().lerp(b, 0.5), d = b.clone().sub(a).setY(0).normalize(), pp = V3(-d.z, 0, d.x); if (pp.z < 0) pp.negate(); C.cam(m.clone().addScaledVector(pp, 7.0).add(V3(0, 3.4, 0)), m.clone().add(V3(0, 1.0, 0)), { fov: 44 }); }
        else if (lt < 3.4) C.cam(V3(R2.x - 2.2, R2.h + 0.62, R2.z + 2.3), V3(R2.x + 4.2, R2.h + 2.6, R2.z - 6.0), { fov: 54 });
        else { const k = ease(clamp((lt - 3.4) / (s.t1 - s.t0 - 3.4))); C.cam(top(R3).add(V3(lerp(5, 12, k), lerp(4, 16, k), lerp(9, 26, k))), top(R3).add(V3(lerp(-3, -10, k), lerp(1, 3, k), lerp(-1, -14, k))), { fov: lerp(40, 50, k) }); } },
      // 13 — from the orange skyline down past the wall into Sita's clearing: same framing as beat 2; blossoms intact; one leaf oscillates; firelight beyond the wall
      safe(t, u, s) { const lt = t - s.t0; look('night', { c: G, glow: 0.8 }); place(SITA, G.x, G.z + 0.15, 0.1, 0); act(SITA, t, P.namasteSit, { close: 1, sad: 0.1 }); place(HAN, G.x + 40, G.z, 0, 0); act(HAN, t, P.stand); tail(HAN, t);
        fireL[1].intensity = 9 * (0.8 + 0.2 * Math.sin(t * 9) * Math.sin(t * 3.7)); fireL[1].position.set(G.x + 2, 8, WALLZ - 3); fireL[2].intensity = 5; fireL[2].position.set(G.x - 5, 7, WALLZ - 2);
        leafOne.visible = true; const sh = headPos(SITA).add(V3(0.32, 0.5, 0.05)); leafOne.position.copy(sh); leafOne.rotation.set(0.3 + Math.sin(t * 3.1) * 0.35, 0.5, Math.sin(t * 2.3) * 0.25);
        if (lt < 1.25) { const k = ease(clamp(lt / 1.25)); C.cam(V3(G.x + 1, lerp(16, 5.8, k), WALLZ + lerp(-6, 1.2, k)), V3(G.x, lerp(12, 4.5, k), lerp(-60, WALLZ - 2, k)), { fov: 42 }); }
        else C.cam(V3(G.x + 4.6, 1.3, G.z + 6.2), V3(G.x + 0.6, 1.25, G.z + 0.6), { fov: 38, aper: 0.004 }); },
      // 14 — the throne arm, the same hand; moving firelight reaches it; the fingers lose their grip; over his shoulder: Lanka
      ante(t, u, s) { const lt = t - s.t0; look('night', { glow: 1.0 }); hallBlock(t); HAN.root.visible = false; tailM.visible = tuft.visible = cloth.visible = tailFire.visible = tfGlow.visible = false; VIB.root.visible = false; GU.forEach(g => { g.root.visible = false; }); hallCrowd.visible = false;
        seatRavana(t, { sad: 0.3, angry: 0.3, look: [0, -0.15] }, { slack: sm(0.6, 2.0, lt), grip: 1 - sm(0.6, 2.0, lt) }); thrL.intensity = 8;
        const h = handR(RAV); fireL[0].intensity = 10 * (0.75 + 0.25 * Math.sin(t * 11) * Math.sin(t * 4.3)); fireL[0].position.copy(h).add(V3(1.2 + Math.sin(t * 2) * 0.4, 0.8, 2.2)); fireL[0].color.set(0xff6a1a);
        if (lt < 2.05) handShot();
        else { const hd = headPos(RAV); const k = ease(clamp((lt - 2.05) / 2.2)); C.cam(hd.clone().add(V3(0.5, 0.28, -0.65)), V3(-86, lerp(6, 8, k), -60), { fov: lerp(30, 34, k), aper: 0.002 }); } },
      // 15 — hold the skyline; ambience recedes; small signature + source credit
      cta(t, u, s) { SH.ante(t, 1, { t0: s.t0 - 4.5, t1: s.t1 }); const a = eo(clamp(u * 2.5));
        C.HUD = x => { label(x, 'Valmiki Ramayana · Sundara Kanda · Sargas 41–55', 540, 300, 30, '#f2e2c0', a * 0.9, 'EB Garamond', '500', 1, true); label(x, '@myth.scale', 540, 1630, 30, '#f2e2c0', a * 0.75, 'EB Garamond', '600', 3); }; },
    };
    const SRC = { grove: 'VALMIKI RAMAYANA · SUNDARA KANDA' };
    const onFrame = t => { updFire(t); smoke.upd(t); embers.upd(t); leafPts.upd(t); driftPts.upd(t); coilPts.upd(t);
      const p = pennant.geometry.attributes.position; for (let k = 0; k < p.count; k++) { const x0 = penBase[k * 3], y0 = penBase[k * 3 + 1]; p.setZ(k, Math.sin(x0 * 2.2 - t * 6) * 0.18 * (x0 / 3.2)); p.setY(k, y0 * (1 - 0.15 * x0 / 3.2) + (y0 > 0 ? 1 : -1) * 0 + Math.sin(x0 * 1.5 - t * 4) * 0.06 * x0 / 3.2); } p.needsUpdate = true;
 };
    const SFX = [
      ['fire', Bt('hook') + 1.5, 0.35], ['rustle', Bt('grove') + 0.9, 0.4], ['creak', Bt('grove') + 2.8, 0.8], ['thud', Bt('grove') + 3.6, 0.9], ['drop', Bt('grove') + 4.2, 0.7], ['drop', Bt('grove') + 4.35, 0.6], ['drop', Bt('grove') + 4.5, 0.6],
      ['rumble', Bt('why') + 0.1, 0.5], ['crowd', Bt('why') + 0.4, 0.35], ['whoosh', Bt('aksha') + 1.62, 0.8], ['thud', Bt('aksha') + 2.25, 0.9], ['clang', Bt('aksha') + 2.6, 0.5],
      ['zap', Bt('brahma') + 0.95, 0.8], ['riser', Bt('brahma') + 1.0, 0.5], ['chain', Bt('brahma') + 1.8, 0.6], ['creak', Bt('brahma') + 2.75, 0.7],
      ['gong', Bt('sabha') + 0.05, 0.5], ['bass', Bt('command') + 3.6, 0.6], ['whoosh', Bt('command') + 4.5, 0.9], ['fire', Bt('command') + 4.55, 0.9],
      ['firebed', Bt('twist'), 0.25], ['wind', Bt('twist') + 0.3, 0.4], ['chime', Bt('twist') + 2.6, 0.5], ['fire', Bt('cool') + 0.05, 0.7], ['swell', Bt('cool') + 1.9, 0.5],
      ['whoosh', Bt('roofs') + 0.55, 0.8], ['thud', Bt('roofs') + 1.27, 0.9], ['fire', Bt('roofs') + 1.3, 0.8], ['whoosh', Bt('roofs') + 2.15, 0.8], ['thud', Bt('roofs') + 2.87, 0.9], ['firebed', Bt('roofs') + 2.0, 0.8], ['boom', Bt('roofs') + 3.8, 0.6],
      ['wind', Bt('safe') + 1.25, 0.5], ['chime', Bt('safe') + 1.4, 0.45], ['firebed', Bt('ante'), 0.6], ['rumble', Bt('ante') + 2.0, 0.5]];
    const R = C.finish({ SH, SRC, SFX, onFrame });
    return Object.assign(R, { capFont: 'EB Garamond', capSize: 60, capMarginV: 470, capPrim: '&H00D8ECF8', capHi: '&H0058C0FF', capOut: '&H70100A06', capBack: '&H00000000', capBorder: 3, capOutline: 16, capShadow: 0, capPhrase: true });
  },
};
