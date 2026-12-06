// Parashurama — the five lakes of Samantapanchaka (Mahabharata, Shanti Parva 49 + Adi Parva 2). CINEMA_KIT real-human 3D look.
// FIRST REEL MADE WITH THE MAKE-THE-FILM METHOD (6 Dec 2026). Film: the calf is stolen → the thousand arms fall → the sons kill Jamadagni →
// twenty-one campaigns → five crimson lakes → the ancestors stop him → the lakes turn clear → the same plain becomes Kurukshetra.
// NEW LOOK (vs Gita 2.47 violet dawn, Gita 6.35 cobalt noon + teal/coral room, Shakuni candle amber): JADE-mist Narmada dawn (ashram, river,
// white cow + calf), IVORY + JADE Mahishmati hall with a fan of golden arms, CHARCOAL storm with a COPPER eclipse glow over five crimson lakes,
// and a pale SILVER-blue dawn when the lakes clear. New painted skies pr_mist / pr_storm / pr_silver. Ending: the axe planted at the edge of a
// clear silver lake, the Kurukshetra armies small on the far shore.
window.SCENE = {
  assets: ['assets/myth/parashurama.glb', 'assets/myth/jamadagni.glb', 'assets/myth/kartavirya.glb', 'assets/myth/vyasa.glb', 'assets/myth/drona.glb', 'assets/myth/narada.glb'],
  images: ['assets/paint/pr_mist.jpg', 'assets/paint/pr_storm.jpg', 'assets/paint/pr_silver.jpg'], setup: { bg: 0x000000, fog: null, fov: 35, bloom: null }, lines: window.STB_LINES,
  build(K, T) {
    const C = window.CINEMA(K, T);
    const { THREE, S, PI, TAU, clamp, lerp, ease, eo, ei, prog, rng, hash, V3, Bt, Et, F, D, mat, GOLD, GOLD2, RUBY, EMER, canvasTex, softTex, shadowAll, tube, lathe, gltfChar, life, POSE, place, headPos, pts, label, flame, shaft } = C;
    const ov = (a, b) => Object.assign({}, a, b, { face: Object.assign({}, a.face || {}, b.face || {}) });
    const sst = C.sst;

    // ================================================================ painted skies (two backdrop cylinders so the storm can dissolve into the silver dawn)
    const imgTex = url => { const t = new THREE.Texture(window.IMAGES[url]); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.MirroredRepeatWrapping; t.repeat.set(2, 1); t.needsUpdate = true; t.anisotropy = 4; return t; };
    const PAINT = { mist: imgTex('assets/paint/pr_mist.jpg'), storm: imgTex('assets/paint/pr_storm.jpg'), silver: imgTex('assets/paint/pr_silver.jpg') };
    const RB = 170, HB = RB * PI * 1536 / 4096, HOR = 0.69;
    const mkBack = (r, ro) => { const m = new THREE.MeshBasicMaterial({ map: PAINT.mist, side: THREE.BackSide, fog: false, depthWrite: false, transparent: true, opacity: 1 });
      const b = new THREE.Mesh(new THREE.CylinderGeometry(r, r, HB * r / RB, 128, 1, true), m); b.position.y = 1.2 + (HOR - 0.5) * HB * r / RB; b.renderOrder = ro; S.add(b); return b; };
    const back = mkBack(RB, -2), back2 = mkBack(RB - 2, -1);
    const domeM = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { top: { value: new THREE.Color(0x3e6e78) }, hor: { value: new THREE.Color(0xf2f0e2) } },
      vertexShader: `varying vec3 vD; void main(){ vD=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `uniform vec3 top, hor; varying vec3 vD; void main(){ float h=clamp(vD.y,0.,1.); gl_FragColor=vec4(mix(hor,top,pow(h,0.45)),1.); }` });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(RB + 20, 48, 24), domeM); dome.renderOrder = -3; S.add(dome);
    const DOMES = { mist: [0x3e6e78, 0xf2f0e2], storm: [0x0e0a10, 0xe89a58], silver: [0x34507e, 0xfbf4e6] };
    const sky = (k, k2 = null, m = 0, cx = 0, cz = 0) => { back.visible = true; back.material.color.set(0xffffff); back.material.map = PAINT[k]; back.material.needsUpdate = true; back2.visible = !!k2 && m > 0.001;
      if (k2) { back2.material.map = PAINT[k2]; back2.material.opacity = m; back2.material.needsUpdate = true; }
      const a = DOMES[k], b = DOMES[k2 || k]; domeM.uniforms.top.value.set(a[0]).lerp(new THREE.Color(b[0]), m); domeM.uniforms.hor.value.set(a[1]).lerp(new THREE.Color(b[1]), m);
      for (const o of [back, back2, dome]) { o.position.x = cx; o.position.z = cz; } };
    S.fog = new THREE.Fog(0xdce8dc, 20, 150);
    const sun = new THREE.DirectionalLight(0xfff2dc, 3.0); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 5, far: 160 }); sun.shadow.bias = -0.0005; S.add(sun); S.add(sun.target);
    const hemi = new THREE.HemisphereLight(0xdff0ff, 0x5a4a30, 1.0); S.add(hemi);
    const fireL = new THREE.PointLight(0xff8a3a, 0, 14, 1.6); S.add(fireL);
    C.setEnv(d => [0.45 + d.y * 0.2, 0.5 + d.y * 0.25, 0.55 + d.y * 0.35]);
    const light = (o) => { sun.color.set(o.sun || 0xfff2dc); sun.intensity = o.si ?? 3; sun.position.set(o.cx + (o.sx ?? 25), o.sy ?? 35, o.cz + (o.sz ?? 20)); sun.target.position.set(o.cx, 0, o.cz);
      hemi.color.set(o.hc || 0xdff0ff); hemi.groundColor.set(o.hg || 0x5a4a30); hemi.intensity = o.hi ?? 1; S.fog.color.set(o.fog || 0xdce8dc); S.fog.near = o.fn ?? 20; S.fog.far = o.ff ?? 150; fireL.intensity = 0; };

    // ================================================================ shared props: soldiers, axe, cattle
    const soldierGeo = (tunic, turb, skin = 0x6a4a32) => { const parts = []; const add = (g, col) => { C.paint(g, () => new THREE.Color(col)); parts.push(g); };
      const b = new THREE.CapsuleGeometry(0.2, 0.75, 4, 8); b.translate(0, 0.9, 0); add(b, tunic); const lg = new THREE.CylinderGeometry(0.17, 0.12, 0.6, 8); lg.translate(0, 0.3, 0); add(lg, 0xe8dcc0);
      const hd = new THREE.SphereGeometry(0.13, 10, 8); hd.translate(0, 1.6, 0); add(hd, skin); const tb = new THREE.SphereGeometry(0.15, 10, 6, 0, TAU, 0, PI / 2); tb.translate(0, 1.66, 0); add(tb, turb);
      const sh = new THREE.CylinderGeometry(0.28, 0.28, 0.04, 12); sh.rotateX(PI / 2); sh.translate(-0.24, 1.0, 0.16); add(sh, 0xb08a3a); const sp = new THREE.CylinderGeometry(0.015, 0.015, 2.4, 4); sp.translate(0.28, 1.6, 0); add(sp, 0x4a3a2a);
      const tip = new THREE.ConeGeometry(0.04, 0.18, 6); tip.translate(0.28, 2.85, 0); add(tip, 0xc8c8d0); return C.merge(parts); };
    // the axe (parashu) Shiva gave him: dark wood haft, a crescent steel blade with a pale blue edge-glow
    const axe = (() => { const g = new THREE.Group();
      const haft = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.034, 1.25, 10), mat(0x3a2414, { roughness: 0.6 })); haft.position.y = 0.0; g.add(haft);
      for (const y of [-0.35, -0.15, 0.05]) { const b = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.008, 6, 16), GOLD2); b.rotation.x = PI / 2; b.position.y = y; g.add(b); }
      const sh = new THREE.Shape(); sh.moveTo(0, 0.09); sh.lineTo(0.12, 0.12); sh.quadraticCurveTo(0.36, 0.2, 0.4, 0.0); sh.quadraticCurveTo(0.36, -0.2, 0.12, -0.12); sh.lineTo(0, -0.09); sh.lineTo(0, 0.09);
      const bg = new THREE.ExtrudeGeometry(sh, { depth: 0.02, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 2 }); bg.translate(0.02, 0, -0.01);
      const blade = new THREE.Mesh(bg, new THREE.MeshPhysicalMaterial({ color: 0xc8ccd4, metalness: 1, roughness: 0.18, clearcoat: 1 })); blade.position.y = 0.5; g.add(blade);
      const edge = new THREE.Mesh(tube([[0.4, 0.5, 0], [0.37, 0.62, 0], [0.3, 0.68, 0]].map(p => V3(...p)).concat([]), 0.006, 6, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 2.2, 3.0) }));
      const edge2 = new THREE.Mesh(tube([[0.4, 0.5, 0], [0.37, 0.38, 0], [0.3, 0.32, 0]].map(p => V3(...p)), 0.006, 6, 12), edge.material); g.add(edge); g.add(edge2);
      const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: new THREE.Color(0.6, 0.9, 1.6), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 })); glow.position.set(0.3, 0.5, 0); glow.scale.set(0.9, 0.9, 1); g.add(glow); g.userData.glow = glow;
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), GOLD); cap.position.y = 0.64; g.add(cap); shadowAll(g); S.add(g); C.hideable(g); return g; })();
    const axeIn = (M, side = 'R', glowA = 0, tilt = 0) => { axe.visible = true; M.root.updateMatrixWorld(true); const w = M.hands[side].wr; const hp = w.getWorldPosition(V3(0, 0, 0)); const q = w.getWorldQuaternion(new THREE.Quaternion());
      axe.position.copy(hp); axe.quaternion.copy(q); axe.rotateX(PI / 2 + tilt); axe.translateY(0.1); axe.translateZ(0.0); axe.userData.glow.material.opacity = glowA; };
    const axeAt = (x, y, z, rx, ry, rz, glowA = 0) => { axe.visible = true; axe.position.set(x, y, z); axe.rotation.set(rx, ry, rz); axe.userData.glow.material.opacity = glowA; };
    function bovine(col = 0xf4efe6, calf = false) { const g = new THREE.Group(), m = mat(col, { roughness: 0.75 }), dk = mat(0x2a201a), hornM = mat(0xd8c8a8, { roughness: 0.4 });
      const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.36, 0.85, 8, 16), m); body.rotation.z = PI / 2; body.position.y = 1.0; body.scale.set(1, 1, 0.9); g.add(body);
      const hump = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10), m); hump.position.set(0.42, 1.36, 0); hump.scale.set(1, 0.8, 0.8); if (!calf) g.add(hump);
      const neck = new THREE.Group(); neck.position.set(0.62, 1.12, 0); g.add(neck); const nk = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.3, 6, 12), m); nk.rotation.z = -1.0; nk.position.set(0.15, 0.08, 0); neck.add(nk);
      const dew = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), m); dew.scale.set(1.1, 1.3, 0.5); dew.position.set(0.12, -0.15, 0); if (!calf) neck.add(dew);
      const head = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.3, 6, 12), m); head.rotation.z = -1.75; head.position.set(0.42, 0.18, 0); neck.add(head);
      const nose = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 8), mat(0xd8a89a)); nose.scale.set(0.8, 0.8, 1.1); nose.position.set(0.64, 0.1, 0); neck.add(nose);
      for (const sz of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), dk); e.position.set(0.44, 0.3, sz * 0.12); neck.add(e);
        const ear = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), m); ear.scale.set(0.5, 0.35, 1.3); ear.position.set(0.36, 0.3, sz * 0.2); ear.rotation.x = sz * 0.4; neck.add(ear);
        if (!calf) { const h = new THREE.Mesh(tube([V3(0.34, 0.36, sz * 0.08), V3(0.3, 0.5, sz * 0.16), V3(0.36, 0.62, sz * 0.14)], t => 0.03 * (1 - t * 0.8), 6, 10), hornM); neck.add(h); } }
      const legs = []; for (const [lx, lz] of [[0.42, 0.17], [0.42, -0.17], [-0.42, 0.17], [-0.42, -0.17]]) { const lg = new THREE.Group(); lg.position.set(lx, 0.9, lz); g.add(lg); const l = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.055, 0.9, 8), m); l.position.y = -0.45; lg.add(l); const hf = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.07, 8), dk); hf.position.y = -0.9; lg.add(hf); legs.push(lg); }
      const tail = new THREE.Mesh(tube([V3(-0.8, 1.15, 0), V3(-0.9, 0.8, 0), V3(-0.88, 0.45, 0)], 0.025, 6, 10), m); g.add(tail);
      g.idle = (t, walk = 0) => { legs.forEach((lg, i) => { lg.rotation.z = walk ? Math.sin(t * 7 + (i === 0 || i === 3 ? 0 : PI)) * 0.35 * walk : 0; }); neck.rotation.z = Math.sin(t * 0.8 + col) * 0.06 + (walk ? 0.12 : 0); tail.rotation.x = Math.sin(t * 2.1) * 0.15; };
      if (calf) g.scale.setScalar(0.55); shadowAll(g); S.add(g); return g; }

    // ================================================================ ZONE A — Samantapanchaka (origin): five lakes, storm → silver dawn, Kurukshetra later
    const A = new THREE.Group(); S.add(A); C.hideable(A);
    const earthTex = canvasTex(1024, 1024, (x, w, h) => { x.fillStyle = '#7a6a52'; x.fillRect(0, 0, w, h); const r = rng(13);
      for (let i = 0; i < 200; i++) { const cx = r() * w, cy = r() * h, rr = 30 + r() * 150; const g = x.createRadialGradient(cx, cy, 0, cx, cy, rr); const c = r() < 0.5 ? '70,60,48' : '140,128,100'; g.addColorStop(0, `rgba(${c},0.4)`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.fillRect(0, 0, w, h); }
      x.strokeStyle = 'rgba(40,32,24,0.35)'; for (let i = 0; i < 260; i++) { x.lineWidth = 1 + r() * 2; x.beginPath(); let px = r() * w, py = r() * h; x.moveTo(px, py); for (let k = 0; k < 4; k++) { px += (r() - 0.5) * 60; py += (r() - 0.5) * 60; x.lineTo(px, py); } x.stroke(); } });
    earthTex.repeat.set(22, 22);
    const groundM = new THREE.MeshStandardMaterial({ map: earthTex, roughness: 1, color: 0xffffff });
    const gA = new THREE.Mesh(new THREE.CircleGeometry(RB - 5, 96), groundM); gA.rotation.x = -PI / 2; gA.receiveShadow = true; A.add(gA);
    // grass that greens in the silver dawn
    const grassM = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 });
    { const n = 2400, bg = new THREE.ConeGeometry(0.035, 0.36, 4); bg.translate(0, 0.18, 0); const im = new THREE.InstancedMesh(bg, grassM, n); const r = rng(19), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
      for (let i = 0; i < n; i++) { const cx = (r() - 0.5) * 70, cz = (r() - 0.5) * 70; if (Math.hypot(cx, cz + 4) < 9) { i--; continue; } q.setFromEuler(new THREE.Euler((r() - 0.5) * 0.6, r() * TAU, (r() - 0.5) * 0.6)); const s = 0.6 + r() * 0.9; m4.compose(V3(cx, 0, cz), q, V3(s, s, s)); im.setMatrixAt(i, m4); im.setColorAt(i, c.setHSL(0.2 + r() * 0.08, 0.35, 0.3 + r() * 0.15)); }
      A.add(im); }
    // five lakes in a loose arc; water material: crimson → clear silver (uniform-free: colour + emissive lerp)
    const ripTex = canvasTex(512, 512, (x, w, h) => { x.fillStyle = '#8080ff'; x.fillRect(0, 0, w, h); const r = rng(4); for (let i = 0; i < 70; i++) { const cx = r() * w, cy = r() * h, rr = 10 + r() * 60; x.strokeStyle = `rgba(${r() < 0.5 ? 100 : 160},${r() < 0.5 ? 100 : 160},255,0.5)`; x.lineWidth = 2; x.beginPath(); x.arc(cx, cy, rr, 0, TAU); x.stroke(); } }, false);
    ripTex.repeat.set(3, 3);
    const waterM = new THREE.MeshPhysicalMaterial({ color: 0x5a0408, metalness: 0.12, roughness: 0.14, clearcoat: 0.2, clearcoatRoughness: 0.2, envMapIntensity: 0.3, normalMap: ripTex, normalScale: new THREE.Vector2(0.25, 0.25), emissive: new THREE.Color(0x2a0204) });
    const LAKES = [[-9, -6, 4.2], [-3.5, -10, 3.6], [3, -9, 4.0], [8.5, -5, 3.4], [0, -3.2, 2.9]];
    const lakeMs = LAKES.map(([x, z, r], i) => { const g = new THREE.CircleGeometry(r, 64); const p = g.attributes.position; for (let k = 1; k < p.count; k++) { const a = Math.atan2(p.getY(k), p.getX(k)); const f = 1 + 0.08 * Math.sin(a * 3 + i) + 0.05 * Math.sin(a * 5 + i * 2); p.setX(k, p.getX(k) * f); p.setY(k, p.getY(k) * f); }
      const m = new THREE.Mesh(g, waterM); m.rotation.x = -PI / 2; m.position.set(x, 0.03, z); m.receiveShadow = true; A.add(m);
      const bank = new THREE.Mesh(new THREE.RingGeometry(r * 0.97, r * 1.2, 64), mat(0x4a3a2a, { roughness: 1 })); bank.rotation.x = -PI / 2; bank.position.set(x, 0.02, z); A.add(bank); return m; });
    const lakeState = k => { const c = new THREE.Color(0x5a0408).lerp(new THREE.Color(0x8aa8c4), k); waterM.color.copy(c); waterM.emissive.set(0x3a0306).lerp(new THREE.Color(0x0a1420), k); waterM.metalness = lerp(0.12, 0.6, k); waterM.roughness = lerp(0.14, 0.04, k); waterM.clearcoat = lerp(0.0, 1, k); waterM.envMapIntensity = lerp(0.04, 1, k); waterM.specularIntensity = lerp(0.12, 1, k);
      groundM.color.set(0x8a6a5a).lerp(new THREE.Color(0xd8dcd0), k); grassM.color.set(0x5a4a3a).lerp(new THREE.Color(0xcfe0b0), k); };
    const rip = t => { ripTex.offset.set(t * 0.01, t * 0.013); };
    // Kurukshetra armies on the same plain (only in the reveal), behind the lakes; fade in by rising out of the ground
    const armies = new THREE.Group(); A.add(armies);
    for (const [zc, dir, tunic, turb, flagCol] of [[-34, 0, 0xa82020, 0xd8a020, 0xd8a020], [-58, PI, 0xd8d0b8, 0x2a5ac0, 0x3a6ad0]]) {
      const geo = soldierGeo(tunic, turb), n = 2200, im = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }), n); const r = rng(Math.abs(zc) * 7 + 3), m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
      let i = 0; for (let blk = -4; blk <= 4; blk++) for (let row = 0; row < 10; row++) for (let col = 0; col < 24 && i < n; col++, i++) {
        const x = blk * 10 + (col - 12) * 0.38 + (r() - 0.5) * 0.1, z = zc + (zc > -45 ? -1 : 1) * (row * 0.9) + (r() - 0.5) * 0.2; q.setFromEuler(new THREE.Euler(0, dir + (r() - 0.5) * 0.2, 0)); m4.compose(V3(x, 0, z), q, V3(1, 0.95 + r() * 0.12, 1)); im.setMatrixAt(i, m4); }
      im.count = i; armies.add(im);
      for (let k = -4; k <= 4; k++) { const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 4.5, 6), mat(0x6a4a2a)); pole.position.set(k * 10, 2.25, zc + (zc > -45 ? 2 : -2)); armies.add(pole);
        const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.7), mat(flagCol, { side: THREE.DoubleSide })); fl.position.set(k * 10 + 0.6, 4.1, zc + (zc > -45 ? 2 : -2)); armies.add(fl); } }
    const armyRise = k => { armies.visible = k > 0.001; armies.position.y = -3.2 * (1 - eo(k)); };
    // lightning bolt (storm), ash/ember motes, mist for the ancestors
    const boltM = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.5, 2.2, 2.6), transparent: true, opacity: 0 });
    const bolt = new THREE.Mesh(tube((() => { const r = rng(3), p = []; let x = 0, z = 0; for (let i = 0; i <= 12; i++) { p.push(V3(x, 40 - i * 3.4, z)); x += (r() - 0.5) * 3; z += (r() - 0.5) * 1.5; } return p; })(), 0.12, 6, 60), boltM); bolt.position.set(18, 0, -70); A.add(bolt);
    let emberOn = 0; const embers = pts(220, new THREE.Color(1.0, 0.55, 0.25), (i, t) => { if (!emberOn) return [0, -99, 0, 0, 0]; const ph = (t * 0.08 + hash(i)) % 1; return [(hash(i + 1) - 0.5) * 30 + Math.sin(t * 0.5 + i) * 0.6, ph * 9, (hash(i + 2) - 0.5) * 26 - 5, 0.05 + hash(i + 3) * 0.08, emberOn * 0.9 * Math.sin(ph * PI)]; }, true);
    let mistOn = 0, mistCol = new THREE.Color(0.85, 0.92, 1.0); const mist = pts(180, new THREE.Color(0.85, 0.92, 1.0), (i, t) => { if (!mistOn) return [0, -99, 0, 0, 0]; const ph = (t * 0.05 + hash(i)) % 1;
      return [mistX + (hash(i + 1) - 0.5) * 34 + (ph - 0.5) * 6, 0.2 + hash(i + 2) * 1.6, mistZ + (hash(i + 3) - 0.5) * 26, 2.0 + hash(i + 4) * 3, mistOn * 0.16 * Math.sin(ph * PI)]; }, false);
    let mistX = 0, mistZ = -6;
    const storm = (t, o = {}) => { A.visible = true; sky('storm', 'silver', o.m || 0, 0, 0); const m = o.m || 0; back.material.color.set(0x6a5a66).lerp(new THREE.Color(0xffffff), m);
      light({ cx: 0, cz: -5, sun: new THREE.Color(0xff9a5a).lerp(new THREE.Color(0xfff0e0), m).getHex(), si: lerp(1.3, 2.6, m), sx: lerp(-30, 10, m), sy: lerp(10, 20, m), sz: lerp(-70, -80, m), hc: new THREE.Color(0x5a3a3a).lerp(new THREE.Color(0xc8d8f0), m).getHex(), hg: 0x2a1a14, hi: lerp(0.55, 1.1, m),
        fog: new THREE.Color(0x1e1416).lerp(new THREE.Color(0xc8d4e2), m).getHex(), fn: lerp(15, 40, m), ff: lerp(140, 260, m) });
      lakeState(o.clear ?? m); rip(t); emberOn = (1 - m) * (o.embers ?? 1); mistOn = o.mist || 0; mistX = 0; mistZ = -6; armyRise(o.army || 0);
      const fl = o.bolt ? Math.max(0, 1 - Math.abs(((t * 0.37) % 1) - 0.5) * 14) : 0; boltM.opacity = fl; bolt.visible = fl > 0.01;
      C.grade({ exposure: lerp(0.72, 0.92, m) + fl * 0.4, gain: [lerp(1.0, 0.98, m), lerp(0.9, 1.0, m), lerp(0.92, 1.05, m)], sat: lerp(1.05, 1.0, m), vig: lerp(0.6, 0.3, m), flash: fl * 0.12, bloom: lerp(0.18, 0.12, m) }); };

    // ================================================================ ZONE B — Jamadagni's ashram on the Narmada (x = 140), jade-mist dawn / firelit night
    const BX = 140, BZ = 0; const B = new THREE.Group(); B.position.set(BX, 0, BZ); S.add(B); C.hideable(B);
    const bp = (x, y, z) => V3(BX + x, y, BZ + z);
    const mossTex = canvasTex(1024, 1024, (x, w, h) => { x.fillStyle = '#5a7a4a'; x.fillRect(0, 0, w, h); const r = rng(23); for (let i = 0; i < 9000; i++) { x.strokeStyle = `rgba(${60 + r() * 50},${100 + r() * 60},${60 + r() * 40},${0.3 + r() * 0.3})`; x.lineWidth = 1 + r(); const px = r() * w, py = r() * h; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (r() - 0.5) * 5, py - 5 - r() * 8); x.stroke(); }
      for (let i = 0; i < 40; i++) { const cx = r() * w, cy = r() * h, rr = 30 + r() * 80; const g = x.createRadialGradient(cx, cy, 0, cx, cy, rr); g.addColorStop(0, 'rgba(150,130,90,0.5)'); g.addColorStop(1, 'rgba(150,130,90,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); } });
    mossTex.repeat.set(18, 18);
    const gB = new THREE.Mesh(new THREE.CircleGeometry(90, 64), new THREE.MeshStandardMaterial({ map: mossTex, roughness: 1 })); gB.rotation.x = -PI / 2; gB.receiveShadow = true; B.add(gB);
    const riverM = new THREE.MeshPhysicalMaterial({ color: 0x2a6a62, metalness: 0.5, roughness: 0.06, clearcoat: 1, normalMap: ripTex, normalScale: new THREE.Vector2(0.3, 0.3) });
    const river = new THREE.Mesh(new THREE.PlaneGeometry(260, 40), riverM); river.rotation.x = -PI / 2; river.position.set(0, 0.04, -30); B.add(river);
    // hut: mud walls (ochre with white kolam band), thatched cone roof, doorway
    const hut = new THREE.Group(); hut.position.set(-4, 0, -4); B.add(hut);
    { const wallT = canvasTex(512, 256, (x, w, h) => { x.fillStyle = '#b07a48'; x.fillRect(0, 0, w, h); x.fillStyle = '#f2ead8'; x.fillRect(0, h * 0.78, w, 10); const r = rng(9); for (let i = 0; i < 26; i++) { x.beginPath(); x.arc(i * 20 + 10, h * 0.86, 5, 0, TAU); x.fill(); } for (let i = 0; i < 400; i++) { x.fillStyle = `rgba(80,50,30,${r() * 0.15})`; x.fillRect(r() * w, r() * h, 3 + r() * 8, 2); } });
      const wall = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.3, 2.2, 32, 1, true, 0.35, TAU - 0.7), new THREE.MeshStandardMaterial({ map: wallT, roughness: 1, side: THREE.DoubleSide })); wall.position.y = 1.1; wall.rotation.y = PI / 2 + 0.35; hut.add(wall);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(3.0, 2.2, 32, 4, true), mat(0xa88a4a, { roughness: 1, side: THREE.DoubleSide })); roof.position.y = 3.2; hut.add(roof);
      for (let i = 0; i < 48; i++) { const a = i / 48 * TAU; const s = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.02, 1.2, 4), mat(0x8a6a30)); s.position.set(Math.cos(a) * 2.95, 2.1, Math.sin(a) * 2.95); s.rotation.set(Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3); hut.add(s); } }
    // yagna kund (square brick altar) with fire, tulsi pot, banana + trees, rope post for the cow
    const kund = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.35, 1.1), mat(0x9a4a2a, { roughness: 1 })); kund.position.set(1.2, 0.175, -1.0); B.add(kund);
    const fireB = flame(B, 1.2, 0.3, -1.0, 0.9, 1.4, 0xffd070, 0xff4a10);
    const tulsi = new THREE.Group(); { const p = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.8, 0.6), mat(0xe8d8b8)); p.position.y = 0.4; tulsi.add(p); for (let i = 0; i < 18; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), mat(0x2a6a3a)); l.position.set((hash(i) - 0.5) * 0.4, 0.9 + hash(i + 3) * 0.5, (hash(i + 5) - 0.5) * 0.4); tulsi.add(l); } } tulsi.position.set(3.4, 0, -2.4); B.add(tulsi);
    const treeM = mat(0x2e5a3a, { roughness: 0.9 }), barkM = mat(0x4a3424);
    for (let i = 0; i < 26; i++) { const r = rng(i * 7 + 1); const a = r() * TAU, d = 12 + r() * 26; const x = Math.cos(a) * d, z = Math.sin(a) * d * 0.6 - 4; if (z < -9) continue; const tg = new THREE.Group(); tg.position.set(x, 0, z);
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.3, 4, 8), barkM); tr.position.y = 2; tg.add(tr); for (let k = 0; k < 5; k++) { const c = new THREE.Mesh(new THREE.SphereGeometry(1.4 + r(), 12, 10), treeM); c.position.set((r() - 0.5) * 2, 4 + r() * 1.5, (r() - 0.5) * 2); tg.add(c); } B.add(tg); }
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 1.2, 8), barkM); post.position.set(4.2, 0.6, 1.0); B.add(post);
    const rope = new THREE.Mesh(tube([V3(4.2, 0.9, 1.0), V3(3.8, 0.5, 1.4), V3(3.5, 0.08, 1.9)], 0.015, 6, 12), mat(0xc8a878)); B.add(rope);
    shadowAll(B);
    const cow = bovine(0xf4efe6), calf = bovine(0xd8b890, true); C.hideable(cow, calf);
    const sonsGeo = soldierGeo(0x2a3a34, 0x8a6a2a); const sons = new THREE.InstancedMesh(sonsGeo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }), 3); sons.castShadow = true; S.add(sons); C.hideable(sons);
    const setSons = (pos, ry, dark = 0) => { const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(); pos.forEach((p, i) => { q.setFromEuler(new THREE.Euler(0, ry, 0)); m4.compose(p, q, V3(1, 1, 1)); sons.setMatrixAt(i, m4); }); sons.instanceMatrix.needsUpdate = true; sons.visible = true;
      sons.material.color.setScalar(dark ? 0.12 : 1); };
    const ashram = (t, o = {}) => { B.visible = true; post.visible = true; rope.visible = true; const n = o.night ? 1 : 0; sky('mist', null, 0, BX, BZ); back.visible = !n; dome.visible = true;
      domeM.uniforms.top.value.set(n ? 0x02060e : 0x3e6e78); domeM.uniforms.hor.value.set(n ? 0x14242e : 0xf2f0e2);
      light({ cx: BX, cz: BZ, sun: n ? 0x6a8ab8 : 0xfff0d8, si: n ? 0.35 : 2.6, sx: n ? -20 : 20, sy: n ? 30 : 18, sz: n ? -30 : 30, hc: n ? 0x1a2a44 : 0xd8f0e8, hg: n ? 0x0a0a08 : 0x4a5a3a, hi: n ? 0.25 : 1.05, fog: n ? 0x08121a : 0xdce8dc, fn: n ? 8 : 10, ff: n ? 60 : 110 });
      fireB.visible = o.fire ?? true; fireL.position.copy(bp(1.2, 1.2, -1.0)); fireL.intensity = (o.fire ?? true) ? (n ? 26 : 6) * (0.85 + 0.15 * Math.sin(t * 13)) * (o.fireK ?? 1) : 0; fireB.scale.setScalar(o.fireK ?? 1);
      mistOn = n ? 0.4 : 0.9; mistX = BX; mistZ = BZ - 6; riverM.color.set(n ? 0x0a1a20 : 0x2a6a62); emberOn = 0;
      C.grade(n ? { exposure: 0.8, gain: [1.06, 0.98, 0.95], sat: 1.05, vig: 0.55 } : { exposure: 1.0, gain: [0.98, 1.03, 1.0], sat: 1.02, vig: 0.28, bloom: 0.25, bloomT: 1.7 }); };

    // ================================================================ ZONE C — Mahishmati hall (x = -140): ivory marble, jade pillars, gold throne, the thousand arms
    const CX = -140, CZ = 0; const Cg = new THREE.Group(); Cg.position.set(CX, 0, CZ); S.add(Cg); C.hideable(Cg);
    const cp = (x, y, z) => V3(CX + x, y, CZ + z);
    const marble = canvasTex(1024, 1024, (x, w, h) => { x.fillStyle = '#f2ece0'; x.fillRect(0, 0, w, h); const r = rng(31); x.strokeStyle = 'rgba(150,140,120,0.25)'; for (let i = 0; i < 60; i++) { x.lineWidth = 1 + r() * 2; x.beginPath(); let px = r() * w, py = r() * h; x.moveTo(px, py); for (let k = 0; k < 6; k++) { px += (r() - 0.3) * 90; py += (r() - 0.5) * 40; x.lineTo(px, py); } x.stroke(); }
      x.strokeStyle = 'rgba(20,90,70,0.6)'; x.lineWidth = 6; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * w / 4, 0); x.lineTo(i * w / 4, h); x.stroke(); x.beginPath(); x.moveTo(0, i * h / 4); x.lineTo(w, i * h / 4); x.stroke(); } });
    marble.repeat.set(6, 6);
    const floorC = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshPhysicalMaterial({ map: marble, roughness: 0.15, clearcoat: 0.8 })); floorC.rotation.x = -PI / 2; floorC.receiveShadow = true; Cg.add(floorC);
    const jade = new THREE.MeshPhysicalMaterial({ color: 0x0e6a52, roughness: 0.2, clearcoat: 1, sheen: 0.3, sheenColor: new THREE.Color(0x6af0c0) });
    for (const sx of [-1, 1]) for (let k = 0; k < 5; k++) { const pg = new THREE.Group(); pg.position.set(sx * 4.2, 0, -k * 3.6 + 4); Cg.add(pg);
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.45, 6.4, 24), jade); col.position.y = 3.2; pg.add(col);
      for (const y of [0.25, 6.3]) { const cap = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.4, 1.1), GOLD2); cap.position.y = y; pg.add(cap); }
      for (const y of [1.6, 3.2, 4.8]) { const b = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.04, 8, 32), GOLD); b.rotation.x = PI / 2; b.position.y = y; pg.add(b); } }
    { const ceil = new THREE.Mesh(new THREE.PlaneGeometry(12, 22), mat(0xe8dcc4, { side: THREE.DoubleSide })); ceil.rotation.x = PI / 2; ceil.position.set(0, 6.6, -4); Cg.add(ceil);
      const backW = new THREE.Mesh(new THREE.PlaneGeometry(12, 6.6), mat(0xece2cc)); backW.position.set(0, 3.3, -12.5); Cg.add(backW);
      // arched windows in the back wall open onto the jade river light
      for (const ax of [-3, 0, 3]) { const ar = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 3.2), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.8, 1.6) })); ar.position.set(ax, 3.4, -12.45); Cg.add(ar);
        const top = new THREE.Mesh(new THREE.CircleGeometry(0.8, 24, 0, PI), ar.material); top.position.set(ax, 5.0, -12.45); Cg.add(top); } }
    const dais = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.4, 0.5, 40), new THREE.MeshPhysicalMaterial({ color: 0xf6efe2, roughness: 0.2, clearcoat: 1 })); dais.position.set(0, 0.25, -8); Cg.add(dais);
    const throne = new THREE.Group(); throne.position.set(0, 0.5, -8.4); Cg.add(throne);
    { const seat = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.5, 1.0), GOLD2); seat.position.y = 0.45; throne.add(seat); const cush = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.12, 0.9), mat(0x0e6a52)); cush.position.y = 0.76; throne.add(cush);
      const bk = new THREE.Mesh(lathe([[0, 0], [0.9, 0.0], [1.0, 0.8], [0.85, 1.6], [0.5, 2.1], [0, 2.3]], 4), GOLD); bk.rotation.y = PI / 4; bk.scale.set(1, 1, 0.12); bk.position.set(0, 0.7, -0.5); throne.add(bk);
      const gem = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 12), EMER); gem.position.set(0, 2.4, -0.45); throne.add(gem); }
    const shafts = [-3, 0, 3].map(ax => { const s = shaft(0.6, 1.6, 12, 0xd8f0d0, 0.18); s.position.copy(cp(ax, 5.2, -12.2)); s.rotation.x = -1.05; Cg.add(s); s.position.set(ax, 5.2, -12.2); return s; });
    shadowAll(Cg);
    // the thousand arms: a golden fan of translucent arms behind the king (Dattatreya's boon); can shatter into falling shards
    const armMat = new THREE.MeshPhysicalMaterial({ color: 0xffc860, metalness: 0.9, roughness: 0.25, transparent: true, opacity: 0.85, emissive: new THREE.Color(0x6a3a00) });
    const armGeo = (() => { const ua = new THREE.CapsuleGeometry(0.045, 0.32, 4, 8); ua.translate(0, 0.2, 0); const fa = new THREE.CapsuleGeometry(0.038, 0.3, 4, 8); fa.translate(0, 0.55, 0); const hd = new THREE.SphereGeometry(0.055, 8, 6); hd.scale(1, 1.3, 0.5); hd.translate(0, 0.76, 0);
      return C.merge([ua, fa, hd].map(g => C.paint(g, () => new THREE.Color(1, 1, 1)))); })();
    const NA = 96; const arms = new THREE.InstancedMesh(armGeo, armMat, NA); S.add(arms); C.hideable(arms);
    const armFan = (M, open, shatter = 0, t = 0) => { arms.visible = true; M.root.updateMatrixWorld(true); const ch = M.B.spine_03.getWorldPosition(V3(0, 0, 0)); const ry = M.root.rotation.y; const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
      for (let i = 0; i < NA; i++) { const ring = i % 3, k = Math.floor(i / 3) / (NA / 3); const a = -PI * 0.92 + k * PI * 1.84; const rr = (0.3 + ring * 0.22) * eo(open);
        let p = V3(Math.sin(a) * rr, Math.cos(a) * rr * 0.95 + 0.05, -0.12 - ring * 0.06); let rot = -a + Math.sin(t * 1.5 + i) * 0.05;
        if (shatter > 0) { const s = shatter, d = hash(i) * 0.6 + 0.5; p = V3(p.x * (1 + s * 2.2 * d), p.y + s * 1.2 * d - s * s * 4.5 * d, p.z + (hash(i + 7) - 0.3) * s * 2.5); rot += s * (hash(i + 3) - 0.5) * 8; }
        p.applyAxisAngle(V3(0, 1, 0), ry).add(ch); e.set(0, ry, rot); q.setFromEuler(e); const sc = (0.75 + ring * 0.2) * (shatter > 0 ? Math.max(0, 1 - shatter * 0.7) : 1) * eo(open); m4.compose(p, q, V3(sc, sc, sc)); arms.setMatrixAt(i, m4); }
      arms.instanceMatrix.needsUpdate = true; armMat.opacity = 0.85 * (1 - clamp((shatter - 0.6) * 2.5)); };
    const hall = (t, o = {}) => { Cg.visible = true; sky('mist', null, 0, CX, CZ); light({ cx: CX, cz: CZ - 4, sun: 0xfff0d8, si: 2.4, sx: 6, sy: 22, sz: -30, hc: 0xf0f6ea, hg: 0x8a7a5a, hi: 1.0, fog: 0xe8eee4, fn: 30, ff: 120 });
      shafts.forEach(s => { s.material.uniforms.t.value = t; }); mistOn = 0; emberOn = 0;
      C.grade({ exposure: 1.0, gain: [1.02, 1.02, 0.98], sat: 1.04, vig: 0.3, bloom: 0.3, bloomT: 1.6, ...(o.grade || {}) }); };

    // ================================================================ cast
    const PR = gltfChar('assets/myth/parashurama.glb', { seed: 2.2 }), JM = gltfChar('assets/myth/jamadagni.glb', { seed: 4.4 }), KV = gltfChar('assets/myth/kartavirya.glb', { seed: 6.1 });
    const ghostM = new THREE.MeshStandardMaterial({ color: 0xa8bcd8, emissive: new THREE.Color(0x22324a), roughness: 0.6, transparent: true, opacity: 0.7, depthWrite: false });
    const ANC = ['assets/myth/vyasa.glb', 'assets/myth/drona.glb', 'assets/myth/narada.glb'].map((u, i) => { const M = gltfChar(u, { seed: 7 + i }); M.root.traverse(q => { if (q.isMesh) { q.material = ghostM; q.castShadow = false; } }); return M; });
    const RICH = ANC[0];
    const L1 = (M, t, p, o = {}) => M.apply(life(M, t, p, o), t);
    const talk = (who, t) => K.voice(who, t);
    const P = { axeShoulder: ov(POSE.stand, { shR: [-0.3, 0.2, -0.6], elR: [-2.3, 0, 0], wrR: [0, 0, 0], curlR: 1.4 }),
      axeLow: ov(POSE.stand, { shR: [-0.25, 0, -0.18], elR: [-0.5, 0, 0], curlR: 1.4 }),
      raise: ov(POSE.raise, { curlR: 1.4, face: { angry: 0.9 } }), strike: ov(POSE.strike, { curlR: 1.4 }),
      kneel: ov(POSE.sit, { drop: -0.45, hipL: [-0.4, 0, 0.1], hipR: [-1.6, 0, -0.1], knL: [2.4, 0, 0], knR: [1.6, 0, 0], spine: [0.25, 0, 0], neck: [0.3, 0, 0], shL: [-0.9, 0, 0.3], shR: [-0.9, 0, -0.3], elL: [-1.2, 0.4, 0], elR: [-1.2, -0.4, 0], curlL: 0.2, curlR: 0.2 }),
      throne: ov(POSE.sit, { drop: -0.02, chest: [-0.08, 0, 0], shL: [-0.25, 0, 0.3], shR: [-0.25, 0, -0.3], elL: [-0.9, 0, 0], elR: [-0.9, 0, 0], curlL: 0.8, curlR: 0.8 }),
      dhyana: ov(POSE.crossleg, { shL: [0.2, 0, 0.25], shR: [0.2, 0, -0.25], elL: [-1.1, 0.4, 0], elR: [-1.1, -0.4, 0], curlL: 0.3, curlR: 0.3, face: { close: 1 } }),
      bless: ov(POSE.bless, {}) };
    const camAt = (M, dist, side, up, fov = 32, aper = 0.012, dy = -0.05) => { const h = headPos(M); const ry = M.root.rotation.y; const f = V3(Math.sin(ry), 0, Math.cos(ry)), s = V3(Math.cos(ry), 0, -Math.sin(ry));
      C.cam(h.clone().addScaledVector(f, dist).addScaledVector(s, side).add(V3(0, up, 0)), h.clone().add(V3(0, dy, 0)), { fov, aper }); return h; };

    // HUD
    const titleHUD = (title, sub, a) => x => { label(x, title, 540, 300, 86, '#ffffff', a, 'EB Garamond', '600', 6); label(x, sub, 540, 378, 30, '#f6c8a0', a, 'EB Garamond', '500', 5); x.save(); x.globalAlpha = a * 0.8; x.fillStyle = '#e8763a'; x.fillRect(470, 338, 140, 2); x.restore(); };
    const chapter = (s1, s2, a) => x => { label(x, s1, 540, 236, 30, '#f2d79a', a, 'EB Garamond', '600', 6); label(x, s2, 540, 278, 26, '#ffffff', a * 0.85, 'EB Garamond', '400', 1, true); };
    const counter = (n, a) => x => { if (a <= 0) return; label(x, String(n), 540, 520, 230, '#ffe0c0', a, 'EB Garamond', '600'); label(x, n === 1 ? 'TIME' : 'TIMES', 540, 660, 34, '#f2d79a', a, 'EB Garamond', '600', 8);
      x.save(); x.globalAlpha = a * 0.9; for (let i = 0; i < 21; i++) { x.fillStyle = i < n ? '#e8763a' : 'rgba(255,255,255,0.2)'; x.fillRect(540 - 21 * 14 + i * 28, 712, 18, 6); } x.restore(); };

    // ================================================================ shots
    const SH = {
      // frame one already moving: low glide over a crimson lake toward the axe planted at its edge, lightning on the copper horizon
      hook(t, u) { storm(t, { bolt: 1 }); axeAt(2.2, 0.55, -0.4, 0.15, 0.6, -0.12, 0.5); const k = ease(u);
        C.cam(V3(lerp(-2, 1.0, k), lerp(0.55, 0.9, k), lerp(-9, -2.6, k)), V3(2.2, lerp(0.7, 0.9, k), -0.4), { fov: lerp(44, 34, k), aper: 0.004 });
        C.HUD = titleHUD('PARASHURAMA', 'THE FIVE LAKES', clamp(prog(t, 0.35, 0.95)) * (1 - prog(t, 3.0, 3.6))); },
      // reveal the man: he pulls the axe from the earth, storm wind, ash
      axe(t, u) { storm(t, { bolt: 1 }); place(PR, 2.6, 0.6, -PI * 0.75); const lift = sst(0.15, 0.45, u);
        L1(PR, t, ov(mixP0(P.axeLow, P.axeShoulder, lift), { face: { angry: 0.45 } })); axeIn(PR, 'R', 0.3 + 0.4 * lift); const k = ease(u);
        camAt(PR, lerp(2.6, 1.5, k), lerp(-0.6, -0.4, k), lerp(-0.45, -0.1, k), 34, 0.012); },
      king(t, u) { hall(t); place(KV, CX, CZ - 8.15, 0, 0.5); L1(KV, t, ov(P.throne, { face: { smile: 0.35, brow: 0.2 } })); armFan(KV, sst(0.25, 0.75, u), 0, t); const k = ease(u);
        C.cam(cp(lerp(0.6, 0.2, k), lerp(1.0, 1.6, k), lerp(2.5, -3.6, k)), cp(0, lerp(1.8, 2.0, k), -8.2), { fov: lerp(42, 34, k), aper: 0.004 });
        C.HUD = chapter('MAHISHMATI', 'on the Narmada', clamp(prog(u, 0.05, 0.18)) * (1 - prog(u, 0.4, 0.5))); },
      calf(t, u) { ashram(t); post.visible = false; rope.visible = false; place(JM, BX + 1.6, BZ + 0.8, -2.4); L1(JM, t, ov(POSE.stand, { face: { sad: 0.6, brow: 0.5 } }));
        cow.visible = true; cow.position.copy(bp(3.2, 0, 1.6)); cow.rotation.y = 2.4; cow.idle(t); const w = u; calf.visible = true;
        const cp0 = bp(2.6, 0, 3.0), cp1 = bp(-6, 0, 9); calf.position.copy(cp0).lerp(cp1, sst(0.15, 1, w)); calf.rotation.y = Math.atan2(cp1.x - cp0.x, cp1.z - cp0.z) - PI / 2; calf.idle(t, 1);
        setSons([0, 1, 2].map(i => calf.position.clone().add(V3(-0.9 - i * 0.7, 0, 0.7 + i * 0.4 + (i - 1) * 0.6))), -0.95); const k = ease(u);
        C.cam(bp(lerp(7.5, 6.5, k), lerp(1.6, 1.9, k), lerp(-2.5, -1.5, k)), bp(lerp(1.0, -2.5, k), 0.9, lerp(3.0, 5.5, k)), { fov: 42, aper: 0.003 });
        C.HUD = chapter('JAMADAGNI’S ASHRAM', 'the calf of the homa cow', clamp(prog(u, 0.05, 0.18)) * (1 - prog(u, 0.45, 0.55))); },
      return(t, u) { ashram(t); cow.visible = true; cow.position.copy(bp(3.2, 0, 1.6)); cow.rotation.y = 2.4; cow.idle(t);
        place(JM, BX + 2.4, BZ + 0.6, -0.6); L1(JM, t, ov(POSE.stand, { face: { sad: 0.7 } }));
        const wk = sst(0, 0.4, u); place(PR, BX + lerp(-3, 0.4, wk), BZ + lerp(6, 2.6, wk), 2.6); const pose = u < 0.4 ? ov(POSE.walk(t * 5), P.axeShoulder) : mixP0(P.axeShoulder, P.axeLow, sst(0.55, 0.75, u));
        L1(PR, t, ov(pose, { face: { angry: sst(0.5, 0.8, u) * 0.8 } })); axeIn(PR, 'R', sst(0.65, 0.9, u) * 1.2);
        const k = ease(u); if (u < 0.55) C.cam(bp(lerp(4.5, 3.6, k), 1.4, lerp(7, 5.5, k)), headPos(PR).add(V3(0, -0.3, 0)), { fov: 38, aper: 0.006 });
        else { axe.updateMatrixWorld(true); const ap = axe.localToWorld(V3(0.25, 0.5, 0)); C.cam(ap.clone().add(V3(0.9, 0.25, 0.9)), ap, { fov: 30, aper: 0.02 }); } },
      arms(t, u) { if (u < 2) { hall(t, { grade: { exposure: 1.0 + 0.6 * Math.max(0, 1 - Math.abs(u - 0.36) * 12) } }); place(KV, CX, CZ - 8.15, 0, 0.5); const hit = sst(0.3, 0.36, u);
          L1(KV, t, ov(P.throne, { chest: [-0.1 - hit * 0.3, 0, 0], face: { angry: 0.5, brow: 0.6 + hit * 0.4, open: hit * 0.5 } })); armFan(KV, 1, sst(0.34, 0.75, u) * 1.4, t);
          place(PR, CX + 0.9, CZ - 4.6, PI * 0.92); L1(PR, t, mixP0(P.raise, P.strike, sst(0.22, 0.34, u))); axeIn(PR, 'R', 0.8);
          const k = ease(u); C.cam(cp(lerp(2.4, 2.0, k), lerp(1.6, 1.75, k), lerp(-2.6, -3.2, k)), cp(-0.2, 1.8, -8.0), { fov: 40, aper: 0.004, shake: hit * 0.02 }); }
        else { ashram(t); cow.visible = true; cow.position.copy(bp(3.2, 0, 1.6)); cow.rotation.y = 2.4; cow.idle(t); calf.visible = true; const r = sst(0.66, 0.95, u); calf.position.copy(bp(lerp(-1, 2.5, r), 0, lerp(6, 2.6, r))); calf.rotation.y = 0.4; calf.idle(t, 1 - r);
          C.cam(bp(5.5, 1.1, 5.5), bp(2.6, 0.7, 2.2), { fov: 36, aper: 0.006 }); } },
      // night: Jamadagni in meditation by the fire; three dark figures with spears step out of the mist; the fire dies (nothing shown)
      twist(t, u) { const snuff = sst(0.78, 0.92, u); ashram(t, { night: 1, fireK: 1 - snuff * 0.92 }); place(JM, BX + 0.0, BZ - 0.2, 0.5, 0); L1(JM, t, P.dhyana);
        const adv = sst(0.3, 0.75, u); setSons([0, 1, 2].map(i => bp(-2.5 + i * 1.3, 0, -7 + adv * 4 + i * 0.3)), 0.2, 1); const k = ease(u);
        if (u < 0.78) C.cam(bp(lerp(1.6, 1.2, k), lerp(1.05, 0.95, k), lerp(2.2, 1.6, k)), headPos(JM).add(V3(0, -0.05, 0)), { fov: 34, aper: 0.018, focus: u > 0.45 ? 6 : null });
        else C.cam(bp(2.4, 0.8, 0.6), bp(1.2, 0.6, -1.0), { fov: 34, aper: 0.01 });
        C.grade({ vig: 0.65 }); },
      vow(t, u) { ashram(t, { night: 1, fireK: 1.8 }); place(PR, BX + 1.2, BZ + 1.6, PI * 0.95); L1(PR, t, ov(POSE.stand, { curlL: 1.4, curlR: 1.4, face: { angry: 0.9, sad: 0.3 } }), { talk: talk('parashurama', t), gesture: 0.4 }); axeAt(BX + 2.0, 0.62, BZ + 1.75, 0, 0.4, 0.05, 0.4 + 0.9 * sst(0.55, 0.8, u));
        const k = ease(u); camAt(PR, lerp(2.6, 2.0, k), -lerp(0.8, 0.6, k), lerp(-0.6, -0.5, k), 36, 0.012, 0.15); C.grade({ flash: Math.max(0, 1 - Math.abs(u - 0.8) * 20) * 0.35 }); },
      // twenty-one campaigns: he walks the storm plain, the counter ticks 1 → 21 with the lightning
      times(t, u) { storm(t, { bolt: 1 }); const w = t * 4.2; place(PR, lerp(-14, -6, u), lerp(12, 4, u), PI * 0.8); L1(PR, t, ov(POSE.walk(w), P.axeShoulder), { energy: 0.6 }); axeIn(PR, 'R', 0.5);
        const k = ease(u); C.cam(V3(lerp(-6, -4, k), 0.5, lerp(9, 3, k)), headPos(PR).add(V3(0, 0.2, 0)), { fov: 30, aper: 0.003 });
        const n = Math.max(1, Math.min(21, Math.round(1 + 20 * sst(0.12, 0.72, u)))); C.HUD = counter(n, clamp(prog(u, 0.05, 0.15))); },
      // the five lakes from above; he kneels at the edge and offers tarpana with cupped hands
      lakes(t, u) { storm(t, {}); place(PR, -0.2, -0.0, PI, 0); L1(PR, t, ov(P.kneel, { face: { sad: 0.6, close: 0.3 } }));
        axeAt(0.8, 0.55, 0.35, 0.15, 0.4, -0.12, 0.3); const k = ease(u);
        if (u < 0.5) C.cam(V3(lerp(-4, 0, k * 2), lerp(16, 11, k * 2), lerp(12, 8, k * 2)), V3(0, 0, -6), { fov: 44 });
        else C.cam(V3(1.4, 0.6, 1.4), headPos(PR).add(V3(-0.1, -0.35, -0.5)), { fov: 34, aper: 0.014 });
        C.HUD = chapter('SAMANTAPANCHAKA', 'five lakes', clamp(prog(u, 0.08, 0.2)) * (1 - prog(u, 0.42, 0.5))); },
      ancestors(t, u) { storm(t, { m: 0.18 * u, mist: 1, embers: 0.4 }); place(PR, -0.2, 0, PI, 0); L1(PR, t, ov(P.kneel, { neck: [-0.25, 0, 0], face: { wide: 0.6, brow: 0.5 } }));
        const r = eo(sst(0.1, 0.8, u)); ANC.forEach((M, i) => { place(M, (i - 1) * 2.2, -6.5 + Math.abs(i - 1) * 0.8, 0, -1.6 + 1.62 * r); L1(M, t, ov(i === 0 ? POSE.bless : POSE.stand, { face: { smile: 0.15 } })); });
        ghostM.opacity = 0.7 * r; const k = ease(u); C.cam(V3(lerp(1.6, 1.0, k), lerp(0.8, 1.2, k), lerp(2.6, 3.4, k)), V3(0, lerp(1.2, 1.6, k), -5), { fov: 40, aper: 0.003 }); },
      richika(t, u) { storm(t, { m: 0.25, mist: 1, embers: 0.3 }); ANC.forEach((M, i) => { place(M, (i - 1) * 2.2, -6.5 + Math.abs(i - 1) * 0.8, 0, 0.02); L1(M, t, ov(POSE.bless, {}), { talk: i === 0 ? talk('richika', t) : 0 }); }); ghostM.opacity = 0.72;
        place(PR, -0.2, 0, PI, 0); L1(PR, t, ov(P.kneel, { neck: [-0.25, 0, 0] })); const k = ease(u);
        camAt(RICH, lerp(1.6, 1.25, k), -0.35, -0.12, 30, 0.012, 0.02); },
      // THE TRANSITION: he lowers the axe into the earth; the crimson lakes still and turn clear silver as the storm breaks into dawn
      lower(t, u) { const m = sst(0.2, 0.85, u); storm(t, { m, mist: 1 - m * 0.6 }); ANC.forEach(M => { M.root.visible = false; }); place(PR, -0.2, 0, PI, 0);
        L1(PR, t, ov(mixP0(P.kneel, ov(P.kneel, { spine: [0.1, 0, 0], neck: [0.05, 0, 0], shR: [-1.3, 0, -0.2], elR: [-0.2, 0, 0], curlR: 1.4 }), sst(0, 0.25, u)), { face: { close: 0.4 * m, sad: 0.3 * (1 - m) } }));
        if (u < 0.25) axeIn(PR, 'R', 0.6); else axeAt(0.0, lerp(0.75, 0.55, sst(0.25, 0.35, u)), -1.05, 0.0, 0.3, 0.0, 0.25 * (1 - m)); const k = ease(u);
        C.cam(V3(lerp(0.7, 1.4, k), lerp(1.3, 3.0, k), lerp(2.0, 4.2, k)), V3(-0.2, lerp(0.6, 0.1, k), lerp(-3.5, -6, k)), { fov: lerp(40, 46, k), aper: 0.002 }); },
      // ages later: the same plain, the axe still at the lake edge — armies rise on the far shore
      reveal(t, u) { storm(t, { m: 1, army: sst(0.25, 0.7, u) }); axeAt(0.0, 0.55, -1.05, 0.0, 0.3, 0.0, 0); const k = ease(u);
        C.cam(V3(lerp(1.6, 0.6, k), lerp(0.9, 6.5, k), lerp(2.6, 9, k)), V3(0, lerp(0.6, 1.2, k), lerp(-1.4, -30, k)), { fov: lerp(36, 46, k), aper: 0.002 });
        C.HUD = x => { const a = clamp(prog(u, 0.62, 0.75)); label(x, 'SAMANTAPANCHAKA', 540, 300, 44, '#ffffff', a, 'EB Garamond', '600', 6); label(x, '=', 540, 362, 40, '#f2d79a', a, 'EB Garamond', '600');
          label(x, 'KURUKSHETRA', 540, 430, 66, '#f2d79a', clamp(prog(u, 0.7, 0.82)), 'EB Garamond', '600', 8); }; },
      cta(t, u) { storm(t, { m: 1, army: 1 }); axeAt(0.0, 0.55, -1.05, 0.0, 0.3, 0.0, 0.2); const k = ease(u);
        C.cam(V3(lerp(-2.0, -2.8, k), lerp(0.7, 1.0, k), lerp(1.6, 2.8, k)), V3(0, 0.9, -1.6), { fov: 38, aper: 0.008, focus: 3.2 }); const a = eo(clamp(u * 2.5));
        C.HUD = x => { let g = x.createLinearGradient(0, 0, 0, 820); g.addColorStop(0, `rgba(10,16,34,${0.92 * a})`); g.addColorStop(1, 'rgba(10,16,34,0)'); x.fillStyle = g; x.fillRect(0, 0, 1080, 820);
          label(x, 'MAHABHARATA · ADI PARVA', 540, 280, 30, '#f2d79a', a, 'EB Garamond', '500', 5); label(x, 'Parashurama', 540, 372, 76, '#ffffff', a, 'EB Garamond', '500', 0, true); label(x, 'పరశురాముడు', 540, 462, 52, '#f2d79a', a, 'Noto Sans Telugu', '600');
          label(x, 'FOLLOW FOR MORE STORIES', 540, 1620, 32, '#ffffff', eo(clamp((u - 0.3) * 3)), 'EB Garamond', '600', 5); }; },
    };
    function mixP0(a, b, k) { return C.mixP(a, b, k); }
    const SRC = { hook: 'MAHABHARATA', axe: 'MAHABHARATA', king: 'SHANTI PARVA 49', calf: 'SHANTI PARVA 49', return: 'SHANTI PARVA 49', arms: 'SHANTI PARVA 49', twist: 'SHANTI PARVA 49', vow: 'SHANTI PARVA 49', times: 'SHANTI PARVA 49',
      lakes: 'ADI PARVA 2', ancestors: 'ADI PARVA 2', richika: 'ADI PARVA 2', lower: 'ADI PARVA 2', reveal: 'ADI PARVA 2', cta: null };
    const onFrame = t => { embers.upd(t); mist.upd(t); };
    const SFX = [['thunder', 0.2, 0.6], ['rumble', 0.4, 0.5], ['wind', Bt('axe'), 0.6], ['sword', F('axe', 0.3), 0.5], ['chime', Bt('king') + 0.6, 0.4], ['swell', F('king', 0.3), 0.5],
      ['rustle', Bt('calf'), 0.4], ['hooves', F('calf', 0.3), 0.4], ['wind', Bt('return'), 0.4], ['zap', F('return', 0.7), 0.5], ['whoosh', F('arms', 0.28), 0.7], ['clang', F('arms', 0.35), 0.7], ['boom', F('arms', 0.36), 0.6],
      ['firebed', Bt('twist'), 0.5], ['owl', F('twist', 0.15), 0.35], ['heartbeat', F('twist', 0.4), 0.6], ['drop', F('twist', 0.85), 0.5], ['fire', Bt('vow'), 0.6], ['thunder', F('vow', 0.8), 0.8],
      ['thunder', Bt('times'), 0.6], ['clang', F('times', 0.3), 0.4], ['clang', F('times', 0.5), 0.4], ['boom', F('times', 0.72), 0.5], ['water', Bt('lakes'), 0.5], ['wind', F('lakes', 0.4), 0.4],
      ['riser', Bt('ancestors') - 0.3, 0.5], ['chime', F('ancestors', 0.5), 0.5], ['swell', Bt('richika'), 0.4], ['thud', F('lower', 0.3), 0.6], ['swell', F('lower', 0.4), 0.6], ['chime', F('lower', 0.85), 0.5],
      ['crowd', F('reveal', 0.3), 0.4], ['gong', F('reveal', 0.7), 0.7], ['chime', Bt('cta'), 0.5]];
    return C.finish({ SH, SRC, SFX, onFrame });
  },
};
