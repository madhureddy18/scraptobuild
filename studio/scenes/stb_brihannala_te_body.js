// Brihannala — Urvashi's curse (Mahabharata, Vana Parva: Indralokagamana; Virata Parva). CINEMA_KIT real-human 3D look, MOCAP walks + Rhubarb lips.
// Film: Arjuna bows to Urvashi as the mother of his race → she curses him → Indra makes it one year → Brihannala in Virata's dance hall
// → nobody knows him → the cattle raid: the bangled hand pulls the Gandiva out of the shami tree → the curse was the shield.
// NEW LOOK (vs Parashurama jade/crimson/silver, Gita 6.35 cobalt noon + teal/coral room, Gita 2.47 violet dawn): LAVENDER-PEARL moonlit
// Amaravati floating on a cloud sea with ROSE-GOLD lotus lamps; Virata's dance hall in IVORY SANDSTONE with VERMILION pillars, brass bells and
// marigold strings in morning shafts; the shami field under a PEWTER overcast over RUST-red scrub with cattle dust. New painted skies
// bh_amara / bh_shami. Ending: low under the shami tree, the dancer in turmeric silk raising the Gandiva against the pewter sky, cloth falling.
window.SCENE = {
  assets: ['assets/myth/arjuna.glb', 'assets/myth/urvashi.glb', 'assets/myth/indra.glb', 'assets/myth/brihannala.glb', 'assets/myth/uttara.glb', 'assets/myth/dhritarashtra.glb', 'assets/myth/gayatri.glb', 'assets/myth/savitri.glb'],
  images: ['assets/paint/bh_amara.jpg', 'assets/paint/bh_shami.jpg'], setup: { bg: 0x000000, fog: null, fov: 35, bloom: null }, lines: window.STB_LINES,
  build(K, T) {
    const C = window.CINEMA(K, T);
    const { THREE, S, PI, TAU, clamp, lerp, ease, eo, ei, prog, rng, hash, V3, Bt, Et, F, D, mat, GOLD, GOLD2, RUBY, EMER, canvasTex, softTex, shadowAll, tube, lathe, gltfChar, life, POSE, place, headPos, pts, label, flame, shaft } = C;
    const ov = (a, b) => Object.assign({}, a, b, { face: Object.assign({}, a.face || {}, b.face || {}) });
    const sst = C.sst, mixP = C.mixP;

    // ================================================================ painted skies
    const imgTex = url => { const t = new THREE.Texture(window.IMAGES[url]); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.MirroredRepeatWrapping; t.repeat.set(2, 1); t.needsUpdate = true; t.anisotropy = 4; return t; };
    const PAINT = { amara: imgTex('assets/paint/bh_amara.jpg'), shami: imgTex('assets/paint/bh_shami.jpg') };
    const RB = 170, HB = RB * PI * 1536 / 4096, HOR = 0.69;
    const back = new THREE.Mesh(new THREE.CylinderGeometry(RB, RB, HB, 128, 1, true), new THREE.MeshBasicMaterial({ map: PAINT.amara, side: THREE.BackSide, fog: false, depthWrite: false }));
    back.position.y = 1.2 + (HOR - 0.5) * HB; back.renderOrder = -2; S.add(back);
    const domeM = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { top: { value: new THREE.Color(0x1a1642) }, hor: { value: new THREE.Color(0xf6dcd8) } },
      vertexShader: `varying vec3 vD; void main(){ vD=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `uniform vec3 top, hor; varying vec3 vD; void main(){ float h=clamp(vD.y,0.,1.); gl_FragColor=vec4(mix(hor,top,pow(h,0.45)),1.); }` });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(RB + 20, 48, 24), domeM); dome.renderOrder = -3; S.add(dome);
    const sky = (k, cx, cz, top, hor) => { back.visible = !!k; if (k) { back.material.map = PAINT[k]; back.material.needsUpdate = true; } domeM.uniforms.top.value.set(top); domeM.uniforms.hor.value.set(hor);
      for (const o of [back, dome]) { o.position.x = cx; o.position.z = cz; } };
    S.fog = new THREE.Fog(0xd8c8e0, 20, 150);
    const sun = new THREE.DirectionalLight(0xfff2dc, 3.0); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 5, far: 160 }); sun.shadow.bias = -0.0005; S.add(sun); S.add(sun.target);
    const hemi = new THREE.HemisphereLight(0xdff0ff, 0x5a4a30, 1.0); S.add(hemi);
    const lampL = new THREE.PointLight(0xffa070, 0, 12, 1.6); S.add(lampL);
    C.setEnv(d => [0.5 + d.y * 0.2, 0.46 + d.y * 0.2, 0.58 + d.y * 0.3]);
    const light = o => { sun.color.set(o.sun || 0xfff2dc); sun.intensity = o.si ?? 3; sun.position.set(o.cx + (o.sx ?? 25), o.sy ?? 35, o.cz + (o.sz ?? 20)); sun.target.position.set(o.cx, 0, o.cz);
      hemi.color.set(o.hc || 0xdff0ff); hemi.groundColor.set(o.hg || 0x5a4a30); hemi.intensity = o.hi ?? 1; S.fog.color.set(o.fog || 0xd8c8e0); S.fog.near = o.fn ?? 20; S.fog.far = o.ff ?? 150; lampL.intensity = 0; };

    // ================================================================ ZONE A — Amaravati (origin): pearl terrace on a cloud sea, white-gold pillars, lavender drapes, Indra's throne, Arjuna's couch
    const A = new THREE.Group(); S.add(A); C.hideable(A);
    const pearlTex = canvasTex(1024, 1024, (x, w, h) => { x.fillStyle = '#f4eef2'; x.fillRect(0, 0, w, h); const r = rng(5); x.strokeStyle = 'rgba(170,150,190,0.22)';
      for (let i = 0; i < 50; i++) { x.lineWidth = 1 + r() * 2; x.beginPath(); let px = r() * w, py = r() * h; x.moveTo(px, py); for (let k = 0; k < 6; k++) { px += (r() - 0.3) * 90; py += (r() - 0.5) * 40; x.lineTo(px, py); } x.stroke(); }
      x.strokeStyle = 'rgba(210,170,90,0.75)'; x.lineWidth = 5; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * w / 4, 0); x.lineTo(i * w / 4, h); x.stroke(); x.beginPath(); x.moveTo(0, i * h / 4); x.lineTo(w, i * h / 4); x.stroke(); }
      x.fillStyle = 'rgba(210,170,90,0.8)'; for (let i = 0; i <= 4; i++) for (let j = 0; j <= 4; j++) { x.beginPath(); x.arc(i * w / 4, j * h / 4, 14, 0, TAU); x.fill(); } });
    pearlTex.repeat.set(5, 5);
    const terrace = new THREE.Mesh(new THREE.CylinderGeometry(13, 13.4, 0.6, 64), [new THREE.MeshStandardMaterial({ color: 0xe8dcec, roughness: 0.4 }), new THREE.MeshPhysicalMaterial({ map: pearlTex, roughness: 0.12, clearcoat: 0.9 }), mat(0xd8c8e0)]);
    terrace.position.y = -0.3; terrace.receiveShadow = true; A.add(terrace);
    const rimG = new THREE.Mesh(new THREE.TorusGeometry(13.05, 0.07, 8, 96), GOLD); rimG.rotation.x = PI / 2; rimG.position.y = 0.02; A.add(rimG);
    // cloud sea all around and below the terrace
    const cloudM = new THREE.MeshStandardMaterial({ color: 0xf2e8f6, roughness: 1, emissive: new THREE.Color(0x3a2a52) });
    { const n = 260, g = new THREE.SphereGeometry(1, 14, 10), im = new THREE.InstancedMesh(g, cloudM, n), r = rng(41), m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
      for (let i = 0; i < n; i++) { const a = r() * TAU, d = 14 + r() * 70, s = 2 + r() * 5 + d * 0.06; m4.compose(V3(Math.cos(a) * d, -1.8 - r() * 1.5 - d * 0.02, Math.sin(a) * d), q, V3(s * 1.4, s * 0.55, s)); im.setMatrixAt(i, m4); } A.add(im); }
    const marbleW = new THREE.MeshPhysicalMaterial({ color: 0xfaf4f6, roughness: 0.18, clearcoat: 0.8 });
    const PIL = []; for (let k = 0; k < 10; k++) { const a = -PI * 0.15 - k / 9 * PI * 0.7; PIL.push([Math.cos(a) * 9, Math.sin(a) * 9]); }
    for (const [px, pz] of PIL) { const pg = new THREE.Group(); pg.position.set(px, 0, pz); A.add(pg);
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.32, 6.0, 20), marbleW); col.position.y = 3.0; pg.add(col);
      for (const y of [0.15, 5.95]) { const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.3, 20), GOLD2); cap.position.y = y; pg.add(cap); }
      for (const y of [1.4, 3.0, 4.6]) { const b = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.03, 8, 24), GOLD); b.rotation.x = PI / 2; b.position.y = y; pg.add(b); } }
    // lavender silk drapes between pillars (swaying)
    const drapeM = new THREE.MeshStandardMaterial({ color: 0xb8a0e0, roughness: 0.7, transparent: true, opacity: 0.7, side: THREE.DoubleSide, emissive: new THREE.Color(0x2a1a40) });
    const drapes = []; for (let k = 0; k < PIL.length - 1; k++) { const [x0, z0] = PIL[k], [x1, z1] = PIL[k + 1]; const g = new THREE.PlaneGeometry(Math.hypot(x1 - x0, z1 - z0), 5.6, 12, 6); const m = new THREE.Mesh(g, drapeM);
      m.position.set((x0 + x1) / 2, 3.0, (z0 + z1) / 2); m.rotation.y = -Math.atan2(z1 - z0, x1 - x0); m.userData.base = g.attributes.position.array.slice(); m.userData.k = k; A.add(m); drapes.push(m); }
    const sway = t => drapes.forEach(m => { const p = m.geometry.attributes.position, b = m.userData.base; for (let i = 0; i < p.count; i++) { const x0 = b[i * 3], y0 = b[i * 3 + 1]; p.setZ(i, Math.sin(x0 * 1.6 + t * 1.3 + m.userData.k) * 0.18 * (2.8 - y0) / 5.6); } p.needsUpdate = true; });
    // Indra's throne (white-gold, a vajra crest) at the back of the terrace
    const thr = new THREE.Group(); thr.position.set(0, 0, -6.6); A.add(thr);
    { const dais = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 2.0, 0.4, 40), marbleW); dais.position.y = 0.2; thr.add(dais);
      const seat = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.5, 0.95), GOLD2); seat.position.y = 0.65; thr.add(seat); const cush = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.12, 0.85), mat(0x6a4ab8)); cush.position.y = 0.96; thr.add(cush);
      const bk = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.5, 0.1), GOLD2); bk.position.set(0, 1.7, -0.45); thr.add(bk); const halo = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.05, 10, 40), GOLD); halo.position.set(0, 2.75, -0.46); thr.add(halo);
      const vj = new THREE.Group(); vj.position.set(0, 3.35, -0.42); thr.add(vj); const mid = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.35, 10), GOLD); vj.add(mid);
      for (const s of [-1, 1]) for (const a of [-0.5, 0, 0.5]) { const pr = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.3, 8), GOLD); pr.position.set(a * 0.25, s * 0.3, 0); pr.rotation.z = s > 0 ? -a * 0.8 : PI + a * 0.8; vj.add(pr); } }
    // Arjuna's chamber corner (stage right): low white couch with lavender cushions, two lotus lamps
    const couch = new THREE.Group(); couch.position.set(5.2, 0, -1.6); couch.rotation.y = -0.9; A.add(couch);
    { const base = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.45, 1.0), marbleW); base.position.y = 0.22; couch.add(base); const mt = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.14, 0.92), mat(0xe8dcf4)); mt.position.y = 0.52; couch.add(mt);
      for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.6, 6, 12), mat(0x8a6ac8)); c.rotation.x = PI / 2; c.position.set(s * 0.95, 0.68, 0); couch.add(c); } }
    const lotusLamp = (x, z) => { const g = new THREE.Group(); g.position.set(x, 0, z); A.add(g); const st = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.12, 1.2, 10), GOLD2); st.position.y = 0.6; g.add(st);
      for (let i = 0; i < 8; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), mat(0xf4b8c8, { emissive: new THREE.Color(0x6a2a3a) })); const a = i / 8 * TAU; p.scale.set(0.5, 0.35, 1); p.position.set(Math.cos(a) * 0.12, 1.25, Math.sin(a) * 0.12); p.rotation.y = -a; g.add(p); }
      flame(g, 0, 1.3, 0, 0.35, 0.55, 0xffe0a0, 0xff7040); return g; };
    const LAMPS = [lotusLamp(3.6, -2.6), lotusLamp(6.8, -0.2), lotusLamp(-2.2, -6.0), lotusLamp(2.2, -6.0)];
    shadowAll(A); terrace.castShadow = false;
    const glints = pts(120, new THREE.Color(1.0, 0.85, 1.0), (i, t) => { if (!A.visible) return [0, -99, 0, 0, 0]; const ph = (t * 0.05 + hash(i)) % 1; return [(hash(i + 1) - 0.5) * 22, 0.5 + ph * 6, (hash(i + 2) - 0.5) * 18 - 2, 0.04 + hash(i + 3) * 0.05, 0.6 * Math.sin(ph * PI)]; }, true);
    let night = 1;
    const amara = (t, o = {}) => { A.visible = true; night = o.night ?? 1; const n = night; sway(t);
      sky('amara', 0, 0, n ? 0x1a1642 : 0x5a6ac0, n ? 0xf6dcd8 : 0xfff0f0); back.material.color.set(n ? 0xffffff : 0xffffff);
      light({ cx: 0, cz: -2, sun: n ? 0xc8c0ff : 0xfff4e8, si: n ? 1.5 : 2.8, sx: 18, sy: 26, sz: -28, hc: n ? 0xb8a8e8 : 0xf0f0ff, hg: n ? 0x3a2a4a : 0x8a7a9a, hi: n ? 0.85 : 1.1, fog: n ? 0x8a78b0 : 0xe8dcf0, fn: 25, ff: 160 });
      lampL.position.set(3.6, 1.5, -2.6); lampL.intensity = (o.lamp ?? 1) * 5 * (0.9 + 0.1 * Math.sin(t * 11));
      cloudM.emissive.set(n ? 0x3a2a52 : 0x5a4a6a);
      C.grade({ exposure: n ? 0.95 : 1.05, gain: [1.02, 0.98, 1.06], sat: 1.06, vig: 0.42, bloom: 0.35, bloomT: 1.5, ...(o.grade || {}) }); };

    // ================================================================ ZONE B — Virata's dance hall (x = 140): ivory sandstone, vermilion pillars, brass bells, marigold strings, morning shafts
    const BX = 140, BZ = 0; const B = new THREE.Group(); B.position.set(BX, 0, BZ); S.add(B); C.hideable(B);
    const bp = (x, y, z) => V3(BX + x, y, BZ + z);
    const sandTex = canvasTex(1024, 1024, (x, w, h) => { x.fillStyle = '#ecdcc0'; x.fillRect(0, 0, w, h); const r = rng(77); for (let i = 0; i < 3000; i++) { x.fillStyle = `rgba(${150 + r() * 60},${110 + r() * 50},${70 + r() * 40},${r() * 0.12})`; x.fillRect(r() * w, r() * h, 2 + r() * 6, 2); }
      // painted rangoli medallion in the centre
      x.save(); x.translate(w / 2, h / 2); for (let ring = 5; ring >= 1; ring--) { x.fillStyle = ['#c81e2a', '#f2a81a', '#ffffff', '#1a8a7a', '#c81e2a'][ring - 1]; for (let i = 0; i < 8 + ring * 2; i++) { x.save(); x.rotate(i / (8 + ring * 2) * TAU); x.beginPath(); x.ellipse(0, -ring * 70, 18 + ring * 4, 34 + ring * 6, 0, 0, TAU); x.fill(); x.restore(); } } x.restore();
      x.strokeStyle = 'rgba(160,110,60,0.35)'; x.lineWidth = 3; for (let i = 0; i <= 8; i++) { x.beginPath(); x.moveTo(i * w / 8, 0); x.lineTo(i * w / 8, h); x.stroke(); x.beginPath(); x.moveTo(0, i * h / 8); x.lineTo(w, i * h / 8); x.stroke(); } });
    const floorB = new THREE.Mesh(new THREE.PlaneGeometry(22, 22), new THREE.MeshPhysicalMaterial({ map: sandTex, roughness: 0.35, clearcoat: 0.4 })); floorB.rotation.x = -PI / 2; floorB.receiveShadow = true; B.add(floorB);
    const vermM = new THREE.MeshStandardMaterial({ color: 0xc8241e, roughness: 0.45 }), brassM = new THREE.MeshStandardMaterial({ color: 0xd8a040, metalness: 0.9, roughness: 0.3 });
    const sandM = new THREE.MeshStandardMaterial({ color: 0xe8d4b0, roughness: 0.8 });
    const HP = []; for (const sx of [-1, 1]) for (let k = 0; k < 4; k++) HP.push([sx * 4.4, 3.5 - k * 3.4]);
    for (const [px, pz] of HP) { const pg = new THREE.Group(); pg.position.set(px, 0, pz); B.add(pg);
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.6, 0.9), sandM); base.position.y = 0.3; pg.add(base);
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 5.2, 8), vermM); col.position.y = 3.2; pg.add(col);
      for (const y of [1.0, 2.6, 4.2]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.12, 8), brassM); b.position.y = y; pg.add(b); }
      const cap = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.4, 1.0), sandM); cap.position.y = 6.0; pg.add(cap);
      // hanging brass bell
      const bell = new THREE.Mesh(lathe([[0, 0], [0.12, 0.02], [0.14, 0.12], [0.1, 0.26], [0.04, 0.32], [0, 0.33]], 16), brassM); bell.position.set(px > 0 ? -0.7 : 0.7, 4.6, 0); pg.add(bell);
      const ch = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1.3, 4), brassM); ch.position.set(px > 0 ? -0.7 : 0.7, 5.55, 0); pg.add(ch); }
    { const ceil = new THREE.Mesh(new THREE.PlaneGeometry(12, 16), mat(0xd8c4a0, { side: THREE.DoubleSide })); ceil.rotation.x = PI / 2; ceil.position.set(0, 6.2, -1.5); B.add(ceil);
      const bw = new THREE.Mesh(new THREE.PlaneGeometry(12, 6.2), sandM); bw.position.set(0, 3.1, -8.5); B.add(bw);
      for (const sx of [-1, 1]) { const sw = new THREE.Mesh(new THREE.PlaneGeometry(16, 6.2), sandM); sw.rotation.y = -sx * PI / 2; sw.position.set(sx * 6, 3.1, -1.5); B.add(sw); }
      // jali windows (glowing lattice) in the back wall and side walls
      const jaliT = canvasTex(256, 384, (x, w, h) => { x.fillStyle = '#fff4d8'; x.fillRect(0, 0, w, h); x.fillStyle = '#7a4a28'; for (let i = -2; i < 12; i++) for (let j = -2; j < 16; j++) { x.save(); x.translate(i * 28 + (j % 2) * 14, j * 28); x.rotate(PI / 4); x.fillRect(-12, -3, 24, 6); x.fillRect(-3, -12, 6, 24); x.restore(); }
        x.strokeStyle = '#7a4a28'; x.lineWidth = 16; x.strokeRect(0, 0, w, h); }, false);
      const jM = new THREE.MeshBasicMaterial({ map: jaliT, color: new THREE.Color(1.5, 1.35, 1.1) });
      for (const ax of [-3.2, 0, 3.2]) { const j = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.6), jM); j.position.set(ax, 3.0, -8.45); B.add(j); }
      for (const z of [1.8, -1.6, -5.0]) { const j = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2.4), jM); j.rotation.y = -PI / 2; j.position.set(5.95, 3.0, z); B.add(j); } }
    // marigold strings across the hall (catenaries of orange beads)
    { const mg = new THREE.SphereGeometry(0.055, 8, 6), mo = mat(0xff9a1a, { roughness: 0.8 }), my = mat(0xffd21a, { roughness: 0.8 }); const gm = []; const ms = [];
      for (const z of [2.0, -1.5, -5.0]) for (let i = 0; i <= 40; i++) { const u = i / 40, x = lerp(-4.2, 4.2, u), y = 5.6 - Math.sin(u * PI) * 0.8; (i % 3 ? gm : ms).push(V3(x, y, z)); }
      for (const [arr, m] of [[gm, mo], [ms, my]]) { const im = new THREE.InstancedMesh(mg, m, arr.length), m4 = new THREE.Matrix4(); arr.forEach((p, i) => { m4.makeTranslation(p.x, p.y, p.z); im.setMatrixAt(i, m4); }); B.add(im); } }
    // brass lamp stands (deepa stambha) and a musician's drum
    const fireB = [[-2.6, -6.8], [2.6, -6.8]].map(([x, z]) => { const st = new THREE.Mesh(lathe([[0, 0], [0.3, 0], [0.08, 0.2], [0.06, 1.3], [0.22, 1.4], [0, 1.42]], 16), brassM); st.position.set(x, 0, z); B.add(st); return flame(B, x, 1.45, z, 0.3, 0.5, 0xffe0a0, 0xff6020); });
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.75, 20), mat(0x6a3a1a)); drum.rotation.z = PI / 2; drum.position.set(-3.2, 0.3, -3.5); B.add(drum);
    const shB = [-3.2, 0, 3.2].map(ax => { const s = shaft(0.5, 1.4, 11, 0xffe8c0, 0.16); s.position.set(ax, 3.6, -8.2); s.rotation.x = -1.0; B.add(s); return s; });
    // Virata's seat on a low dais (stage left)
    const vthr = new THREE.Group(); vthr.position.set(-3.4, 0, -1.0); vthr.rotation.y = 0.9; B.add(vthr);
    { const d = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.3, 1.4), sandM); d.position.y = 0.15; vthr.add(d); const s = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.45, 0.8), brassM); s.position.y = 0.52; vthr.add(s);
      const bk = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.2, 0.12), vermM); bk.position.set(0, 1.2, -0.38); vthr.add(bk); }
    shadowAll(B); floorB.castShadow = false;
    let dust = 0, dustX = 0, dustZ = 0;
    const motes = pts(160, new THREE.Color(1.0, 0.85, 0.6), (i, t) => { if (!dust) return [0, -99, 0, 0, 0]; const ph = (t * 0.04 + hash(i)) % 1; return [dustX + (hash(i + 1) - 0.5) * 10, 0.3 + ph * 5, dustZ + (hash(i + 2) - 0.5) * 10, 0.03 + hash(i + 3) * 0.04, dust * 0.7 * Math.sin(ph * PI)]; }, true);
    const hall = (t, o = {}) => { B.visible = true; sky(null, BX, BZ, 0x8a6a4a, 0xf6e0c0);
      light({ cx: BX, cz: BZ - 2, sun: 0xffe2b0, si: 2.6, sx: 14, sy: 16, sz: -22, hc: 0xfff0dc, hg: 0x8a5a3a, hi: 1.05, fog: 0xf0dcc0, fn: 30, ff: 90 });
      shB.forEach(s => { s.material.uniforms.t.value = t; }); lampL.position.copy(bp(0, 2.2, -5)); lampL.color.set(0xffa860); lampL.intensity = 6;
      dust = 1; dustX = BX; dustZ = BZ - 2;
      C.grade({ exposure: 1.02, gain: [1.04, 1.0, 0.95], sat: 1.08, vig: 0.32, bloom: 0.3, bloomT: 1.6, ...(o.grade || {}) }); };

    // ================================================================ ZONE C — the shami tree outside Virata's city (x = -140): pewter sky, rust scrub, cattle dust, Kaurava line
    const CX = -140, CZ = 0; const Cg = new THREE.Group(); Cg.position.set(CX, 0, CZ); S.add(Cg); C.hideable(Cg);
    const cp = (x, y, z) => V3(CX + x, y, CZ + z);
    const rustTex = canvasTex(1024, 1024, (x, w, h) => { x.fillStyle = '#9a5a3e'; x.fillRect(0, 0, w, h); const r = rng(88);
      for (let i = 0; i < 220; i++) { const cx = r() * w, cy = r() * h, rr = 30 + r() * 140; const g = x.createRadialGradient(cx, cy, 0, cx, cy, rr); const c = r() < 0.5 ? '120,64,44' : '176,120,84'; g.addColorStop(0, `rgba(${c},0.45)`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.fillRect(0, 0, w, h); }
      for (let i = 0; i < 1500; i++) { x.strokeStyle = `rgba(${170 + r() * 50},${150 + r() * 40},${90 + r() * 30},${0.3 + r() * 0.3})`; x.lineWidth = 1; const px = r() * w, py = r() * h; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (r() - 0.5) * 4, py - 4 - r() * 6); x.stroke(); } });
    rustTex.repeat.set(20, 20);
    const gC = new THREE.Mesh(new THREE.CircleGeometry(RB - 5, 96), new THREE.MeshStandardMaterial({ map: rustTex, roughness: 1 })); gC.rotation.x = -PI / 2; gC.receiveShadow = true; Cg.add(gC);
    // dry grass tufts + thorn scrub
    { const n = 1800, bg = new THREE.ConeGeometry(0.04, 0.42, 4); bg.translate(0, 0.21, 0); const im = new THREE.InstancedMesh(bg, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 }), n); const r = rng(29), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
      for (let i = 0; i < n; i++) { const x = (r() - 0.5) * 60, z = (r() - 0.5) * 50; if (Math.hypot(x, z) < 3) { i--; continue; } q.setFromEuler(new THREE.Euler((r() - 0.5) * 0.5, r() * TAU, (r() - 0.5) * 0.5)); const s = 0.6 + r(); m4.compose(V3(x, 0, z), q, V3(s, s, s)); im.setMatrixAt(i, m4); im.setColorAt(i, c.setHSL(0.09 + r() * 0.05, 0.35, 0.22 + r() * 0.12)); } Cg.add(im); }
    // THE SHAMI TREE: gnarled dark trunk, forked limbs, clumps of fine grey-green leaves; the weapons bundle wrapped in dark cloth in the fork
    const barkM = mat(0x3a2a22, { roughness: 1 }), leafM = new THREE.MeshStandardMaterial({ color: 0x6a7a52, roughness: 0.95 });
    const tree = new THREE.Group(); tree.position.set(0, 0, -2.2); Cg.add(tree);
    { const trunk = new THREE.Mesh(tube([V3(0, 0, 0), V3(0.15, 1.2, 0.05), V3(-0.05, 2.2, 0), V3(0.1, 2.9, 0)], t => 0.32 * (1 - t * 0.5), 10, 30), barkM); tree.add(trunk);
      const LIMBS = [[V3(0.1, 2.6, 0), V3(1.4, 3.6, 0.3), V3(2.6, 4.1, 0.2)], [V3(0.0, 2.7, 0), V3(-1.2, 3.8, -0.2), V3(-2.4, 4.3, 0.1)], [V3(0.1, 2.9, 0), V3(0.4, 4.2, -0.6), V3(0.2, 5.2, -0.4)], [V3(0, 2.4, 0), V3(-0.6, 3.2, 1.0), V3(-1.4, 3.7, 1.8)]];
      LIMBS.forEach(l => tree.add(new THREE.Mesh(tube(l, t => 0.16 * (1 - t * 0.7), 8, 20), barkM)));
      const r = rng(61); const lg = new THREE.SphereGeometry(1, 10, 8); const n = 70, im = new THREE.InstancedMesh(lg, leafM, n), m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
      for (let i = 0; i < n; i++) { const L = LIMBS[i % 4], e = L[2].clone().lerp(L[1], r() * 0.6); const p = e.add(V3((r() - 0.5) * 1.6, r() * 0.9, (r() - 0.5) * 1.4)); const s = 0.45 + r() * 0.5; m4.compose(p, q, V3(s * 1.4, s * 0.6, s)); im.setMatrixAt(i, m4); } tree.add(im); }
    const bundle = new THREE.Group(); tree.add(bundle); bundle.position.set(0.05, 2.95, 0.25);
    const wrapM = mat(0x2a2430, { roughness: 0.95 });
    const wrap = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 1.5, 6, 12), wrapM); wrap.rotation.z = PI / 2 - 0.25; bundle.add(wrap);
    for (const x of [-0.5, 0, 0.5]) { const tie = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.025, 6, 16), mat(0x8a6a3a)); tie.rotation.y = PI / 2; tie.position.set(x, x * 0.25, 0); tie.rotation.z = -0.25; bundle.add(tie); }
    // cattle herd + dust on the left distance; the Kaurava line with banners far ahead
    function bovine(col) { const g = new THREE.Group(), m = mat(col, { roughness: 0.8 }); const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 0.8, 6, 10), m); body.rotation.z = PI / 2; body.position.y = 0.95; g.add(body);
      const hd = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.3, 4, 8), m); hd.position.set(0.75, 1.05, 0); hd.rotation.z = -1.2; g.add(hd); const hump = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), m); hump.position.set(0.38, 1.3, 0); g.add(hump);
      for (const [lx, lz] of [[0.4, 0.15], [0.4, -0.15], [-0.4, 0.15], [-0.4, -0.15]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.8, 6), m); l.position.set(lx, 0.4, lz); g.add(l); }
      for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.25, 6), mat(0xd8c8a8)); h.position.set(0.72, 1.3, s * 0.1); h.rotation.z = -0.3; g.add(h); } return g; }
    const herd = new THREE.Group(); Cg.add(herd); { const r = rng(5); for (let i = 0; i < 26; i++) { const b = bovine([0xf4efe6, 0xe0d0b8, 0x8a7a6a, 0xd8c0a0][i % 4]); b.position.set(-16 + (r() - 0.5) * 12, 0, -20 + (r() - 0.5) * 8); b.rotation.y = 2.6 + (r() - 0.5) * 0.4; herd.add(b); } }
    const soldierGeo = (tunic, turb) => { const parts = []; const add = (g, col) => { C.paint(g, () => new THREE.Color(col)); parts.push(g); };
      const b = new THREE.CapsuleGeometry(0.2, 0.75, 4, 8); b.translate(0, 0.9, 0); add(b, tunic); const lg = new THREE.CylinderGeometry(0.17, 0.12, 0.6, 8); lg.translate(0, 0.3, 0); add(lg, 0xe8dcc0);
      const hd = new THREE.SphereGeometry(0.13, 10, 8); hd.translate(0, 1.6, 0); add(hd, 0x6a4a32); const tb = new THREE.SphereGeometry(0.15, 10, 6, 0, TAU, 0, PI / 2); tb.translate(0, 1.66, 0); add(tb, turb);
      const sp = new THREE.CylinderGeometry(0.015, 0.015, 2.4, 4); sp.translate(0.28, 1.6, 0); add(sp, 0x4a3a2a); return C.merge(parts); };
    const army = new THREE.Group(); Cg.add(army);
    { const im = new THREE.InstancedMesh(soldierGeo(0xd8b030, 0x8a1a1a), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }), 1400), r = rng(9), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(); let i = 0;
      for (let blk = -5; blk <= 5; blk++) for (let row = 0; row < 8; row++) for (let col = 0; col < 16 && i < 1400; col++, i++) { q.setFromEuler(new THREE.Euler(0, (r() - 0.5) * 0.3, 0)); m4.compose(V3(blk * 7.5 + (col - 8) * 0.4, 0, -46 - row * 0.9), q, V3(1, 1, 1)); im.setMatrixAt(i, m4); }
      im.count = i; army.add(im);
      for (let k = -5; k <= 5; k++) { const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 4.5, 6), mat(0x6a4a2a)); pole.position.set(k * 7.5, 2.25, -44); army.add(pole); const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.7), mat(k % 2 ? 0xd8a020 : 0xa81e1e, { side: THREE.DoubleSide })); fl.position.set(k * 7.5 + 0.6, 4.1, -44); army.add(fl); } }
    // Uttara's chariot (small, open, two white horses), Brihannala drives
    const panelTex = canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#e8d4b0'; x.fillRect(0, 0, w, h); x.strokeStyle = '#c8241e'; x.lineWidth = 12; x.strokeRect(10, 10, w - 20, h - 20); x.fillStyle = '#c8241e'; for (let i = 0; i < 8; i++) { x.save(); x.translate(w / 2, h / 2); x.rotate(i / 8 * TAU); x.beginPath(); x.ellipse(0, -36, 14, 30, 0, 0, TAU); x.fill(); x.restore(); } });
    const panelM = new THREE.MeshStandardMaterial({ map: panelTex, roughness: 0.5 }), woodM = mat(0x5a3a22);
    function wheel(r = 0.85) { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.TorusGeometry(r, 0.06, 10, 40), brassM)); for (let i = 0; i < 12; i++) { const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.024, r * 1.8, 6), woodM); sp.rotation.z = i / 12 * PI; g.add(sp); }
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.2, 16), brassM); hub.rotation.x = PI / 2; g.add(hub); return g; }
    function horse(col = 0xf6f2ea) { const g = new THREE.Group(), m = mat(col, { roughness: 0.6 });
      const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.9, 8, 16), m); body.rotation.z = PI / 2; body.position.y = 1.15; g.add(body);
      const neck = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.5, 6, 12), m); neck.position.set(0.62, 1.55, 0); neck.rotation.z = -0.7; g.add(neck);
      const head = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.36, 6, 12), m); head.position.set(0.92, 1.78, 0); head.rotation.z = -1.9; g.add(head);
      const mane = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.55, 4, 8), mat(0xe8e0d0)); mane.position.set(0.52, 1.72, 0); mane.rotation.z = -0.7; g.add(mane);
      const cloth = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.45, 0.68), vermM); cloth.position.set(-0.05, 1.22, 0); g.add(cloth);
      const legs = []; for (const [lx, lz] of [[0.42, 0.16], [0.42, -0.16], [-0.42, 0.16], [-0.42, -0.16]]) { const lg = new THREE.Group(); lg.position.set(lx, 1.0, lz); g.add(lg); const l = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 1.0, 8), m); l.position.y = -0.5; lg.add(l); legs.push(lg); }
      const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.5, 4, 8), mat(0xe8e0d0)); tail.position.set(-0.85, 1.05, 0); tail.rotation.z = -0.4; g.add(tail);
      g.gallop = (t, sp = 1) => { legs.forEach((lg, i) => { lg.rotation.z = Math.sin(t * 9 * sp + (i < 2 ? 0 : PI) + (i % 2) * 0.6) * 0.55 * sp; }); body.position.y = 1.15 + Math.abs(Math.sin(t * 9 * sp)) * 0.06 * sp; }; return g; }
    const char = new THREE.Group(); Cg.add(char); char.position.set(3.6, 0, 1.2); char.rotation.y = PI / 2 + 0.25;   // chariot faces -z (toward the Kauravas)
    { const deck = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.14, 1.3), brassM); deck.position.y = 0.95; char.add(deck);
      for (const [px, pz, w, rot] of [[0, 0.65, 1.8, 0], [0, -0.65, 1.8, 0], [0.9, 0, 1.3, PI / 2]]) { const p = new THREE.Mesh(new THREE.BoxGeometry(w, 0.6, 0.06), panelM); p.position.set(px, 1.32, pz); p.rotation.y = rot; char.add(p); }
      for (const sz of [-1, 1]) { const w = wheel(); w.position.set(-0.1, 0.88, sz * 0.82); char.add(w); }
      const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.4, 8), woodM); sh.rotation.z = PI / 2; sh.position.set(2.0, 0.95, 0); char.add(sh);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 3.2, 8), woodM); pole.position.set(-0.8, 2.4, 0); char.add(pole);
      const fl = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.55), mat(0xd8a020, { side: THREE.DoubleSide })); fl.position.set(-0.35, 3.7, 0); char.add(fl);
      for (const hz of [-0.35, 0.35]) { const h = horse(); h.position.set(3.0, 0, hz * 1.3); h.scale.setScalar(0.9); char.add(h); char.userData.h = (char.userData.h || []).concat(h); } }
    shadowAll(Cg); gC.castShadow = false;
    const dustC = pts(220, new THREE.Color(0.85, 0.7, 0.55), (i, t) => { if (!Cg.visible) return [0, -99, 0, 0, 0]; const ph = (t * 0.06 + hash(i)) % 1; return [CX - 16 + (hash(i + 1) - 0.5) * 22 + ph * 4, 0.3 + hash(i + 2) * 2.5, CZ - 20 + (hash(i + 3) - 0.5) * 10, 1.4 + hash(i + 4) * 2.4, 0.22 * Math.sin(ph * PI)]; }, false);
    // the arrow volley (instanced), launched from the chariot toward the Kaurava line
    const arrowGeo = (() => { const s = new THREE.CylinderGeometry(0.012, 0.012, 0.9, 4); s.rotateX(PI / 2); const h = new THREE.ConeGeometry(0.03, 0.12, 6); h.rotateX(PI / 2); h.translate(0, 0, 0.5); return C.merge([s, h].map(g => C.paint(g, () => new THREE.Color(0.9, 0.85, 0.7)))); })();
    const NV = 90, volley = new THREE.InstancedMesh(arrowGeo, new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color(1.6, 1.4, 1.0) }), NV); S.add(volley); C.hideable(volley);
    const shootV = (u0, u) => { volley.visible = true; const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), o = cp(3.4, 2.0, 0.6); let n = 0;
      for (let i = 0; i < NV; i++) { const st = u0 + hash(i) * 0.5, k = (u - st) / 0.35; if (k < 0 || k > 1) continue; const tg = cp((hash(i + 3) - 0.5) * 70, 0, -46 - hash(i + 5) * 6);
        const p = o.clone().lerp(tg, k); p.y = lerp(o.y, 0.5, k) + Math.sin(k * PI) * 14; const p2 = o.clone().lerp(tg, k + 0.01); p2.y = lerp(o.y, 0.5, k + 0.01) + Math.sin((k + 0.01) * PI) * 14;
        m4.lookAt(p2, p, V3(0, 1, 0)); q.setFromRotationMatrix(m4); m4.compose(p, q, V3(1, 1, 1)); volley.setMatrixAt(n++, m4); }
      volley.count = n; volley.instanceMatrix.needsUpdate = true; };
    const field = (t, o = {}) => { Cg.visible = true; bundle.visible = !!o.bundle; sky('shami', CX, CZ, 0x3a4450, 0xe6d8b4);
      light({ cx: CX, cz: CZ - 2, sun: 0xfff0dc, si: 1.9, sx: -16, sy: 22, sz: 18, hc: 0xc8d0d8, hg: 0x6a3a2a, hi: 1.15, fog: 0xbab4a4, fn: 30, ff: 170 });
      herd.children.forEach((b, i) => { b.position.x += 0; b.rotation.z = Math.sin(t * 6 + i) * 0.02; }); char.userData.h.forEach((h, i) => h.gallop(t + i * 0.2, o.gallop || 0));
      C.grade({ exposure: 1.0, gain: [1.0, 0.99, 1.02], sat: 0.98, vig: 0.38, bloom: 0.2, ...(o.grade || {}) }); };

    // ================================================================ cast (+ ornaments) and props
    const ARJ = gltfChar('assets/myth/arjuna.glb', { seed: 3.3 }), URV = gltfChar('assets/myth/urvashi.glb', { seed: 5.5 }), IND = gltfChar('assets/myth/indra.glb', { seed: 7.1 });
    const BRI = gltfChar('assets/myth/brihannala.glb', { seed: 2.6 }), UTT = gltfChar('assets/myth/uttara.glb', { seed: 4.2 }), VIR = gltfChar('assets/myth/dhritarashtra.glb', { seed: 6.6 });
    const MAID = [gltfChar('assets/myth/gayatri.glb', { seed: 8.1 }), gltfChar('assets/myth/savitri.glb', { seed: 9.3 })];
    C.adorn(ARJ, C.ADORN.warrior); C.adorn(IND, C.ADORN.king); C.adorn(URV, C.ADORN.queen); C.adorn(VIR, C.ADORN.king); C.adorn(UTT, C.ADORN.queen);
    C.adorn(BRI, { haar: 2, pearls: true, pendant: 'ruby', keyura: true, kankana: true, belt: true, kundala: 'gold', anklet: true }); MAID.forEach(M => C.adorn(M, { haar: 1, kankana: true, kundala: 'gold', anklet: true }));
    // Brihannala's long braid (jada) with a gold tassel, hung from the head every frame
    const braid = new THREE.Group(); S.add(braid); C.hideable(braid);
    { const hm = mat(0x120c0a, { roughness: 0.5 }); for (let i = 0; i < 16; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.055 - i * 0.0018, 10, 8), hm); b.scale.set(1, 1.5, 0.8); b.position.set(((i % 2) - 0.5) * 0.02, -i * 0.065, 0); braid.add(b); }
      const ts = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.14, 10), GOLD); ts.position.y = -16 * 0.065; ts.rotation.x = PI; braid.add(ts);
      const jm = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.012, 6, 16), mat(0xffffff, { emissive: new THREE.Color(0x444444) })); jm.position.y = 0.02; jm.rotation.x = PI / 2; braid.add(jm); }
    const putBraid = (M, t) => { braid.visible = true; M.root.updateMatrixWorld(true); const h = headPos(M); const ry = M.root.rotation.y; braid.position.copy(h).add(V3(-Math.sin(ry) * 0.1, -0.08, -Math.cos(ry) * 0.1)); braid.rotation.set(0.12 + Math.sin(t * 2) * 0.03, ry, Math.sin(t * 1.4) * 0.04); };
    // Urvashi's apsara glow + Indra's halo
    const glowSp = (col) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: col, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 })); S.add(s); C.hideable(s); return s; };
    const uGlow = glowSp(new THREE.Color(1.2, 0.85, 1.3)), iGlow = glowSp(new THREE.Color(1.4, 1.3, 1.0)), curseFl = glowSp(new THREE.Color(2.0, 1.0, 2.2));
    const glowAt = (s, M, a, sc = 2.2, dy = -0.3) => { s.visible = true; const h = headPos(M); const ry = M.root.rotation.y; s.position.copy(h).add(V3(-Math.sin(ry) * 0.35, dy, -Math.cos(ry) * 0.35)); s.scale.set(sc, sc * 1.4, 1); s.material.opacity = a; };
    // the Gandiva (long dark bow, gold tips) — held in the left fist when drawn
    const bowMat = mat(0x4a2a14, { roughness: 0.45 });
    const gandiva = (() => { const g = new THREE.Group(); const P0 = []; for (let i = 0; i <= 20; i++) { const a = -0.62 + 1.24 * i / 20; P0.push(V3(0, Math.sin(a) * 1.0, -(1 - Math.cos(a)) * 0.55)); }
      g.add(new THREE.Mesh(tube(P0, t => 0.02 * (1.2 - Math.abs(t - 0.5)), 8, 40), bowMat)); for (const e of [0, 20]) { const c = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), GOLD); c.position.copy(P0[e]); g.add(c); }
      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.16, 8), GOLD); g.add(grip); const str = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, P0[20].y - P0[0].y, 4), new THREE.MeshBasicMaterial({ color: 0xf8f0e0 })); str.position.z = P0[0].z; g.add(str);
      const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: new THREE.Color(1.6, 1.3, 0.7), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 })); gl.scale.set(0.9, 1.6, 1); g.add(gl); g.userData.gl = gl;
      shadowAll(g); S.add(g); C.hideable(g); return g; })();
    const holdBow = (M, glow = 0, raise = 0) => { gandiva.visible = true; M.root.updateMatrixWorld(true); const hp = M.hands.L.wr.getWorldPosition(V3(0, 0, 0)); const ry = M.root.rotation.y;
      gandiva.position.copy(hp).add(V3(Math.sin(ry) * 0.05, -0.02, Math.cos(ry) * 0.05)); gandiva.rotation.set(0, ry + PI, raise); gandiva.userData.gl.material.opacity = glow; };
    const L1 = (M, t, p, o = {}) => M.apply(life(M, t, p, o), t);
    const walk = (M, t, lt, face = {}) => { L1(M, t, ov(POSE.stand, { face })); C.mocap(M, 'q_walk_loop', lt, { loop: 'wrap' }); };   // MOCAP walk (Quaternius UAL, CC0)
    const camAt = (M, dist, side, up, fov = 32, aper = 0.012, dy = -0.05) => { const h = headPos(M); const ry = M.root.rotation.y; const f = V3(Math.sin(ry), 0, Math.cos(ry)), s = V3(Math.cos(ry), 0, -Math.sin(ry));
      C.cam(h.clone().addScaledVector(f, dist).addScaledVector(s, side).add(V3(0, up, 0)), h.clone().add(V3(0, dy, 0)), { fov, aper }); return h; };
    const P = {
      // Bharatanatyam-style aramandi: knees out, arms open in a line, wrists flicking — k drives the beat
      dance: (k, side = 1) => ({ drop: -0.12, hipL: [-0.45, 0.5, 0.35], hipR: [-0.45, -0.5, -0.35], knL: [0.85, 0, 0], knR: [0.85, 0, 0], chest: [0, 0.12 * Math.sin(k) * side, 0.05 * Math.sin(k)], neck: [0, 0.18 * Math.sin(k + 0.6) * side, -0.08 * Math.sin(k)],
        shL: [-0.1 - 0.5 * Math.max(0, Math.sin(k)), 0, 1.35], shR: [-0.1 - 0.5 * Math.max(0, -Math.sin(k)), 0, -1.35], elL: [-0.25 - 0.9 * Math.max(0, Math.sin(k)), 0, 0], elR: [-0.25 - 0.9 * Math.max(0, -Math.sin(k)), 0, 0],
        wrL: [0, 0, 0.6 * Math.sin(k * 2)], wrR: [0, 0, -0.6 * Math.sin(k * 2)], curlL: 0.15, curlR: 0.15, face: { smile: 0.55, brow: 0.25 } }),
      bowEyes: ov(POSE.namaste, { neck: [0.35, 0, 0], spine: [0.12, 0, 0], face: { close: 0.6 } }),
      curse: ov(POSE.point, { chest: [-0.12, 0, 0], neck: [-0.1, 0, 0], face: { angry: 1.0, brow: 0.8 } }),
      throne: ov(POSE.sit, { drop: -0.02, chest: [-0.08, 0, 0], shL: [-0.25, 0, 0.3], shR: [-0.25, 0, -0.3], elL: [-0.9, 0, 0], elR: [-0.9, 0, 0], curlL: 0.8, curlR: 0.8 }),
      reachUp: ov(POSE.stand, { shL: [-2.7, 0, 0.2], elL: [-0.25, 0, 0], curlL: 1.2, shR: [-0.5, 0, -0.3], elR: [-0.6, 0, 0], neck: [-0.4, 0, 0], chest: [-0.12, 0, 0] }),
      draw: ov(POSE.stand, { shL: [-1.45, -0.15, 0.1], elL: [-0.05, 0, 0], curlL: 1.4, shR: [-1.4, 0.5, -0.4], elR: [-1.9, 0, 0], curlR: 1.2, chest: [0, 0.4, 0], neck: [0, -0.55, 0], face: { angry: 0.4, brow: 0.5 } }),
      raiseBow: ov(POSE.stand, { shL: [-2.9, 0, 0.15], elL: [-0.1, 0, 0], curlL: 1.4, shR: [0.1, 0, -0.35], elR: [-0.4, 0, 0], chest: [-0.1, 0, 0], neck: [-0.3, 0, 0], face: { smile: 0.4 } }),
    };
    const titleHUD = (title, sub, a) => x => { if (a > 0) { const g = x.createLinearGradient(0, 160, 0, 460); g.addColorStop(0, `rgba(30,10,10,${0.5 * a})`); g.addColorStop(1, 'rgba(30,10,10,0)'); x.fillStyle = g; x.fillRect(0, 160, 1080, 300); } label(x, title, 540, 300, 86, '#ffffff', a, 'EB Garamond', '600', 6); label(x, sub, 540, 378, 30, '#f6d8a0', a, 'EB Garamond', '500', 5); x.save(); x.globalAlpha = a * 0.8; x.fillStyle = '#d8a040'; x.fillRect(470, 338, 140, 2); x.restore(); };
    const chapter = (s1, s2, a) => x => { if (a > 0) { const g = x.createLinearGradient(0, 120, 0, 380); g.addColorStop(0, `rgba(20,14,30,${0.55 * a})`); g.addColorStop(1, 'rgba(20,14,30,0)'); x.fillStyle = g; x.fillRect(0, 120, 1080, 260); } label(x, s1, 540, 236, 30, '#f2d79a', a, 'EB Garamond', '600', 6); label(x, s2, 540, 278, 26, '#ffffff', a * 0.85, 'EB Garamond', '400', 1, true); };

    // ================================================================ shots
    const SH = {
      // frame one already moving: Brihannala dancing in the vermilion hall, bangles flashing, camera sliding in; title over the dance
      hook(t, u) { hall(t); place(BRI, BX + 0.0, BZ - 1.0, 0.15); L1(BRI, t, P.dance(t * 3.2)); putBraid(BRI, t);
        place(UTT, BX + 1.8, BZ + 0.6, -0.9); L1(UTT, t, ov(POSE.stand, { face: { smile: 0.5 } })); const k = ease(u);
        C.cam(bp(lerp(-1.4, -0.5, k), lerp(1.2, 1.45, k), lerp(2.8, 1.6, k)), headPos(BRI).add(V3(0, lerp(-0.35, -0.1, k), 0)), { fov: lerp(40, 32, k), aper: 0.008 });
        C.HUD = titleHUD('BRIHANNALA', 'URVASHI’S CURSE', clamp(prog(t, 0.3, 0.9)) * (1 - prog(t, 3.0, 3.6))); },
      // the curse teased: Urvashi's face in violet light, a flash
      why(t, u) { amara(t); place(URV, 4.0, -0.4, -2.2); L1(URV, t, ov(POSE.stand, { face: { angry: sst(0.2, 0.7, u) * 0.9, brow: 0.6 } })); glowAt(uGlow, URV, 0.5);
        camAt(URV, lerp(1.25, 0.95, ease(u)), 0.2, -0.05, 30, 0.014, 0.02); C.grade({ flash: Math.max(0, 1 - Math.abs(u - 0.75) * 12) * 0.3 }); },
      // Amaravati: Arjuna walks across the pearl terrace toward Indra's throne (MOCAP walk)
      amara(t, u, s) { amara(t, { night: 0 }); const lt = t - s.t0; place(ARJ, -0.4, 3.6 - 1.1 * lt, PI, 0); walk(ARJ, t, lt);
        place(IND, 0, -6.6 + 0.05, 0, 0.98); L1(IND, t, P.throne); glowAt(iGlow, IND, 0.35, 3.0, 0.2); const k = ease(u);
        C.cam(V3(lerp(3.5, 2.2, k), lerp(2.4, 1.8, k), lerp(8.5, 6.0, k)), V3(-0.2, 1.4, lerp(0, -3, k)), { fov: lerp(46, 40, k), aper: 0.003 });
        C.HUD = chapter('AMARAVATI', 'the city of Indra', clamp(prog(u, 0.05, 0.18)) * (1 - prog(u, 0.55, 0.65))); },
      // night: Urvashi walks in through the lavender drapes to Arjuna's couch
      night(t, u, s) { amara(t); const lt = t - s.t0; place(ARJ, 5.0, -0.8, -2.4 + 0.0, 0); L1(ARJ, t, ov(POSE.stand, { face: { wide: sst(0.5, 0.9, u) * 0.5 } }));
        place(URV, 0.6 + 1.05 * lt * 0.82, -3.4 + 0.65 * lt * 0.82, 2.13); walk(URV, t, lt, { smile: 0.4 }); glowAt(uGlow, URV, 0.45); const k = ease(u);
        C.cam(V3(lerp(6.7, 6.5, k), 1.8, lerp(-0.1, -0.3, k)), V3(lerp(1.8, 3.0, k), 1.35, lerp(-3.0, -2.1, k)), { fov: 38, aper: 0.008, focus: lerp(4.6, 3.4, k) }); },
      // he lowers his eyes and folds his hands (over Urvashi's shoulder)
      bow(t, u) { amara(t); place(ARJ, 5.0, -0.8, -2.2); L1(ARJ, t, mixP(POSE.stand, P.bowEyes, sst(0.1, 0.45, u))); place(URV, 3.6, -1.35, 1.2); L1(URV, t, ov(POSE.stand, { face: { smile: 0.4 * (1 - u), wide: 0.5 * u } }));
        const k = ease(u); C.cam(V3(lerp(2.6, 2.9, k), lerp(1.85, 1.75, k), lerp(-1.9, -1.6, k)), headPos(ARJ).add(V3(0, -0.15, 0)), { fov: lerp(34, 30, k), aper: 0.012 }); },
      // ARJUNA speaks: "Amma…"
      amma(t, u) { amara(t); place(ARJ, 5.0, -0.8, -2.2); L1(ARJ, t, ov(P.bowEyes, { neck: [0.15, 0, 0], face: { close: 0.2, sad: 0.3 } }), { talk: K.voice('arjuna', t), gesture: 0.2 }); place(URV, 3.6, -1.35, 1.2); L1(URV, t, ov(POSE.stand, { face: { wide: 0.6 } }));
        camAt(ARJ, lerp(1.3, 1.05, ease(u)), 0.35, -0.08, 30, 0.014, 0.0); },
      // why: Urvashi was Pururava's wife — the lineage card over Urvashi stepping back
      pururava(t, u) { amara(t); place(URV, 3.6, -1.35, 1.2 + 0.0); L1(URV, t, ov(POSE.stand, { face: { sad: 0.4 * (1 - u), angry: 0.6 * u, brow: 0.5 } })); glowAt(uGlow, URV, 0.45);
        place(ARJ, 5.0, -0.8, -2.2); L1(ARJ, t, P.bowEyes); const k = ease(u); C.cam(V3(lerp(4.9, 5.2, k), 1.6, lerp(-0.2, 0.2, k)), headPos(URV).add(V3(0, -0.35, 0)), { fov: 36, aper: 0.008 });
        C.HUD = x => { const a = clamp(prog(u, 0.08, 0.2)); x.save(); x.globalAlpha = a * 0.55; x.fillStyle = '#1a1438'; x.fillRect(190, 200, 700, 330); x.restore();
          label(x, 'URVASHI', 540, 260, 44, '#f4d0f0', a, 'EB Garamond', '600', 6); label(x, 'wife of', 540, 306, 26, '#ffffff', a, 'EB Garamond', '400', 1, true);
          label(x, 'PURURAVA', 540, 360, 44, '#f2d79a', clamp(prog(u, 0.25, 0.37)), 'EB Garamond', '600', 6); label(x, 'ancestor of the Puru–Kuru line', 540, 406, 26, '#ffffff', clamp(prog(u, 0.35, 0.47)), 'EB Garamond', '400', 1, true);
          label(x, '↓  ARJUNA', 540, 472, 38, '#ffffff', clamp(prog(u, 0.5, 0.62)), 'EB Garamond', '600', 6); }; },
      // URVASHI curses: low angle, lamps flare violet, the flash
      curse(t, u) { amara(t, { lamp: 1 + sst(0.6, 0.8, u) * 1.5, grade: { gain: [1.06, 0.94, 1.1] } }); place(URV, 3.6, -1.35, 1.2); L1(URV, t, mixP(POSE.stand, P.curse, sst(0.05, 0.3, u)), { talk: K.voice('urvashi', t), gesture: 0.2 });
        glowAt(uGlow, URV, 0.35 + 0.35 * sst(0.5, 0.8, u), 2.0, -0.2); curseFl.visible = true; curseFl.position.copy(headPos(URV)).add(V3(0.9, -0.3, 0.35)); curseFl.scale.setScalar(3 * sst(0.75, 0.95, u)); curseFl.material.opacity = sst(0.75, 0.95, u) * 0.8;
        place(ARJ, 5.0, -0.8, -2.2); L1(ARJ, t, P.bowEyes); const k = ease(u);
        camAt(URV, lerp(1.6, 1.25, k), -0.75, -0.55, 34, 0.01, 0.05); C.grade({ flash: sst(0.8, 0.9, u) * (1 - sst(0.9, 1, u)) * 0.4 }); },
      // Indra comes: Arjuna kneels in grief, Indra's blessing hand — the card shrinks "FOREVER" to "1 YEAR"
      indra(t, u) { amara(t, { night: 0, grade: { exposure: 1.08 } }); place(ARJ, 0, -2.6, PI, 0); L1(ARJ, t, ov(POSE.namaste, { neck: [0.45, 0, 0], spine: [0.15, 0, 0], face: { sad: 0.7, close: 0.4 } }));
        place(IND, 0, -4.4, 0); L1(IND, t, mixP(POSE.stand, POSE.bless, sst(0.15, 0.4, u)), { gesture: 0.3 }); glowAt(iGlow, IND, 0.6, 3.2, 0.1); const k = ease(u);
        C.cam(V3(lerp(1.8, 1.3, k), lerp(1.1, 1.3, k), lerp(-0.6, -1.0, k)), headPos(IND).add(V3(0, -0.35, 0)), { fov: 36, aper: 0.006 });
        C.HUD = x => { const a = clamp(prog(u, 0.35, 0.45)); const g = sst(0.55, 0.7, u); label(x, 'FOREVER', 540, 360, 70, '#ffffff', a * (1 - g), 'EB Garamond', '600', 8);
          x.save(); x.globalAlpha = a * (1 - g) * 0.9; x.fillStyle = '#e8763a'; x.fillRect(360, 352, 360 * (1 - sst(0.45, 0.55, u)) + 0.01, 5); x.restore();
          label(x, '1 YEAR', 540, 360, 96, '#f2d79a', g, 'EB Garamond', '600', 8); label(x, 'in the 13th year of exile', 540, 420, 28, '#ffffff', g, 'EB Garamond', '400', 1, true); }; },
      // year 13: the hall in the morning — Virata on his seat, maidens practising
      exile(t, u) { hall(t); place(VIR, BX - 3.4, BZ - 1.0, 0.9, 0.62); L1(VIR, t, P.throne); MAID.forEach((M, i) => { place(M, BX - 0.9 + i * 1.8, BZ - 3.2, 0.1); L1(M, t, P.dance(t * 3 + i, i ? -1 : 1)); });
        place(UTT, BX + 0.0, BZ - 2.2, 0.05); L1(UTT, t, P.dance(t * 3 + 2)); const k = ease(u);
        C.cam(bp(lerp(0.6, 0.2, k), lerp(4.2, 2.6, k), lerp(6.5, 3.8, k)), bp(0, 1.0, -2.4), { fov: lerp(46, 40, k), aper: 0.003 });
        C.HUD = chapter('VIRATA’S PALACE', 'year 13 · in hiding', clamp(prog(u, 0.08, 0.2)) * (1 - prog(u, 0.6, 0.7))); },
      // THE CHANGE: Arjuna in the same place, a silk sweep, Brihannala — braid, bangles, turmeric silk — then teaching Uttara
      brihan(t, u) { hall(t); const sw = sst(0.16, 0.48, u); const who = u < 0.32 ? ARJ : BRI;
        place(who, BX + 0.4, BZ - 0.6, -0.35); if (u < 0.32) L1(ARJ, t, ov(POSE.proud, { face: {} })); else { L1(BRI, t, mixP(POSE.stand, P.dance(t * 3.2, -1), sst(0.45, 0.65, u))); putBraid(BRI, t); }
        place(UTT, BX - 0.9, BZ - 1.4, 0.6); L1(UTT, t, u > 0.55 ? P.dance(t * 3.2 + 0.4) : ov(POSE.stand, { face: { smile: 0.4 } }));
        uGlow.visible = true; uGlow.material.color.setRGB(2.0, 1.6, 1.0); uGlow.position.copy(bp(lerp(-2, 2.6, sw), 1.4, -0.2)); uGlow.scale.set(3.0, 5.2, 1); uGlow.material.opacity = Math.sin(sw * PI) * 1.0;
        const k = ease(u); if (u < 0.6) camAt(who, 1.8, -0.2, -0.25, 32, 0.008, -0.2); else C.cam(bp(lerp(1.8, 2.2, k), 1.4, lerp(2.4, 2.6, k)), bp(-0.3, 1.2, -1.0), { fov: 38, aper: 0.006 }); },
      // nobody knew: the king watches, smiling; the bangled hands close-up
      nobody(t, u) { hall(t); place(BRI, BX + 0.4, BZ - 0.6, -0.35); L1(BRI, t, P.dance(t * 3.4, -1)); putBraid(BRI, t); place(UTT, BX - 0.9, BZ - 1.4, 0.6); L1(UTT, t, P.dance(t * 3.4 + 0.4));
        place(VIR, BX - 3.4, BZ - 1.0, 0.9, 0.62); L1(VIR, t, ov(P.throne, { face: { smile: 0.6 } })); const k = ease(u);
        if (u < 0.5) C.cam(bp(-2.0, 1.75, 0.6), headPos(VIR).add(V3(0, -0.1, 0)).lerp(bp(0.4, 1.2, -0.6), 0.0), { fov: 30, aper: 0.012 }); else camAt(BRI, lerp(1.1, 0.9, k), 0.15, -0.05, 30, 0.014, -0.05); },
      // the raid: cattle dust, the chariot at the shami tree — the bangled hand pulls the bundle down, the cloth falls open, the Gandiva
      shami(t, u) { field(t, { bundle: 1 }); place(BRI, CX + 0.35, CZ - 1.55, lerp(PI, 0.55, sst(0.6, 0.85, u)), 0); const reach = sst(0.25, 0.5, u), pull = sst(0.5, 0.72, u);
        L1(BRI, t, mixP(ov(POSE.stand, { face: { angry: 0.2 } }), P.reachUp, reach * (1 - pull * 0.6))); putBraid(BRI, t);
        bundle.visible = pull < 0.6; bundle.position.set(0.05, 2.95 - pull * 1.2, 0.25 + pull * 0.4); wrap.scale.set(1, 1, 1);
        if (pull > 0.55) { L1(BRI, t, mixP(P.reachUp, P.raiseBow, sst(0.6, 0.9, u))); holdBow(BRI, sst(0.6, 0.95, u) * 0.9); }
        const k = ease(u); if (u < 0.55) C.cam(cp(lerp(2.6, 1.6, k), lerp(1.2, 1.5, k), lerp(2.6, 1.4, k)), cp(0.1, lerp(2.2, 2.6, k), -2.0), { fov: 40, aper: 0.004 });
        else C.cam(cp(lerp(1.3, 1.5, k), lerp(0.8, 0.6, k), lerp(0.7, 1.0, k)), headPos(BRI).add(V3(0, 0.3, 0)), { fov: 40, aper: 0.006 });
        C.HUD = chapter('THE SHAMI TREE', 'outside Virata’s city', clamp(prog(u, 0.04, 0.16)) * (1 - prog(u, 0.4, 0.5))); },
      // alone on the chariot: the draw, the volley over the plain toward the Kaurava line; names cross out
      reveal(t, u) { field(t, { gallop: 0.5 }); const st = char.position.clone(); place(BRI, CX + 3.6, CZ + 1.0, PI + 0.25, 0.96); putBraid(BRI, t);
        const cyc = (u * 3) % 1; L1(BRI, t, mixP(P.raiseBow, P.draw, sst(0.05, 0.3, u))); holdBow(BRI, 0.5); if (u > 0.2) shootV(0.25, u);
        const k = ease(u); if (u < 0.45) C.cam(cp(lerp(2.0, 1.8, k), lerp(1.6, 1.8, k), lerp(3.6, 3.0, k)), headPos(BRI).add(V3(0, -0.1, -0.3)), { fov: 34, aper: 0.008 });
        else C.cam(cp(lerp(6.5, 8.0, k), lerp(3.0, 6.0, k), lerp(6.0, 10, k)), cp(-2, 2.0, -30), { fov: 46, aper: 0.002 });
        C.HUD = x => { const nm = ['BHISHMA', 'DRONA', 'KARNA']; nm.forEach((n, i) => { const a = clamp(prog(u, 0.12 + i * 0.08, 0.2 + i * 0.08)) * (1 - prog(u, 0.62, 0.7)); label(x, n, 540, 260 + i * 70, 50, '#ffffff', a, 'EB Garamond', '600', 8);
          x.save(); x.globalAlpha = a; x.fillStyle = '#e8763a'; x.fillRect(380, 252 + i * 70, 320 * sst(0.3 + i * 0.07, 0.4 + i * 0.07, u), 5); x.restore(); });
          label(x, 'ONE ARCHER', 540, 300, 60, '#f2d79a', clamp(prog(u, 0.7, 0.8)), 'EB Garamond', '600', 8); }; },
      // ENDING: low under the shami tree, the dancer raises the Gandiva against the pewter sky; navy card
      cta(t, u) { field(t, { grade: { exposure: 1.04 } }); place(BRI, CX + 0.35, CZ - 1.55, 0.55, 0); L1(BRI, t, P.raiseBow); putBraid(BRI, t); holdBow(BRI, 0.1, 0.0); const k = ease(u);
        C.cam(cp(lerp(1.2, 1.6, k), lerp(0.4, 0.3, k), lerp(1.2, 1.9, k)), headPos(BRI).add(V3(0, 0.55, 0)), { fov: lerp(42, 46, k), aper: 0.004 }); const a = eo(clamp(u * 2.5));
        C.HUD = x => { let g = x.createLinearGradient(0, 0, 0, 820); g.addColorStop(0, `rgba(10,16,34,${0.92 * a})`); g.addColorStop(1, 'rgba(10,16,34,0)'); x.fillStyle = g; x.fillRect(0, 0, 1080, 820);
          label(x, 'MAHABHARATA · VIRATA PARVA', 540, 280, 30, '#f2d79a', a, 'EB Garamond', '500', 5); label(x, 'Brihannala', 540, 372, 76, '#ffffff', a, 'EB Garamond', '500', 0, true); label(x, 'బృహన్నల', 540, 462, 52, '#f2d79a', a, 'Noto Sans Telugu', '600');
          label(x, 'FOLLOW FOR MORE STORIES', 540, 1620, 32, '#ffffff', eo(clamp((u - 0.3) * 3)), 'EB Garamond', '600', 5); }; },
    };
    const SRC = { hook: 'MAHABHARATA', why: 'VANA PARVA', amara: 'VANA PARVA', night: 'VANA PARVA', bow: 'VANA PARVA', amma: 'VANA PARVA', pururava: 'VANA PARVA', curse: 'VANA PARVA', indra: 'VANA PARVA',
      exile: 'VIRATA PARVA', brihan: 'VIRATA PARVA', nobody: 'VIRATA PARVA', shami: 'VIRATA PARVA', reveal: 'VIRATA PARVA', cta: null };
    const onFrame = t => { glints.upd(t); motes.upd(t); dustC.upd(t); };
    const SFX = [['chime', 0.2, 0.5], ['dice', 0.6, 0.0], ['swell', F('hook', 0.5), 0.4], ['zap', F('why', 0.72), 0.5], ['wind', Bt('amara'), 0.4], ['swell', F('amara', 0.3), 0.4],
      ['rustle', Bt('night'), 0.4], ['chime', F('night', 0.5), 0.4], ['heartbeat', Bt('bow'), 0.4], ['swell', Bt('pururava'), 0.35], ['riser', Bt('curse') - 0.3, 0.5], ['thunder', F('curse', 0.82), 0.7], ['zap', F('curse', 0.84), 0.5],
      ['chime', F('indra', 0.2), 0.5], ['swell', F('indra', 0.6), 0.5], ['gong', Bt('exile'), 0.5], ['chime', F('brihan', 0.3), 0.6], ['whoosh', F('brihan', 0.25), 0.5],
      ['wind', Bt('shami'), 0.5], ['hooves', Bt('shami'), 0.4], ['rustle', F('shami', 0.5), 0.6], ['thud', F('shami', 0.62), 0.5], ['swell', F('shami', 0.65), 0.5],
      ['bowshot', F('reveal', 0.25), 0.7], ['arrowpass', F('reveal', 0.32), 0.6], ['bowshot', F('reveal', 0.4), 0.6], ['crowd', F('reveal', 0.5), 0.4], ['arrowhit', F('reveal', 0.6), 0.5], ['boom', F('reveal', 0.7), 0.5], ['chime', Bt('cta'), 0.5]].filter(s => s[2] > 0);
    return C.finish({ SH, SRC, SFX, onFrame });
  },
};
