// FIGHT + LIP-SYNC TEST (7 Dec 2026). CINEMA_KIT real-human 3D + MOCAP (Quaternius UAL CC0 clips, q_*) + Rhubarb visemes (window.LIPS).
// Place: a dawn riverbank of Kurukshetra — violet-apricot painted sky (as_dawn), pale sand with scattered arrows, low dust.
window.SCENE = {
  assets: ['assets/myth/arjuna.glb', 'assets/myth/karna.glb'], images: ['assets/paint/as_dawn.jpg'], setup: { bg: 0x000000, fog: null, fov: 35, bloom: null }, lines: window.STB_LINES,
  build(K, T) {
    const C = window.CINEMA(K, T);
    const { THREE, S, PI, TAU, clamp, lerp, ease, eo, prog, rng, hash, V3, Bt, Et, F, mat, GOLD, GOLD2, RUBY, canvasTex, softTex, shadowAll, gltfChar, life, POSE, place, headPos, pts, label } = C;
    const ov = (a, b) => Object.assign({}, a, b, { face: Object.assign({}, a.face || {}, b.face || {}) });

    // ---------------------------------------------------------------- painted sky + ground
    const tex = new THREE.Texture(window.IMAGES['assets/paint/as_dawn.jpg']); tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = THREE.MirroredRepeatWrapping; tex.repeat.set(2, 1); tex.needsUpdate = true;
    const RB = 170, HB = RB * PI * 1536 / 4096, HOR = 0.69;
    const back = new THREE.Mesh(new THREE.CylinderGeometry(RB, RB, HB, 128, 1, true), new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false, depthWrite: false })); back.position.y = 1.2 + (HOR - 0.5) * HB; back.renderOrder = -2; S.add(back);
    const domeM = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { top: { value: new THREE.Color(0x4a3a7a) }, hor: { value: new THREE.Color(0xf6c9a0) } },
      vertexShader: `varying vec3 vD; void main(){ vD=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `uniform vec3 top, hor; varying vec3 vD; void main(){ float h=clamp(vD.y,0.,1.); gl_FragColor=vec4(mix(hor,top,pow(h,0.45)),1.); }` });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(RB + 20, 48, 24), domeM); dome.renderOrder = -3; S.add(dome);
    S.fog = new THREE.Fog(0xe8bfa8, 18, 140);
    const sandTex = canvasTex(1024, 1024, (x, w, h) => { x.fillStyle = '#d8b895'; x.fillRect(0, 0, w, h); const r = rng(4);
      for (let i = 0; i < 180; i++) { const cx = r() * w, cy = r() * h, rr = 30 + r() * 150; const g = x.createRadialGradient(cx, cy, 0, cx, cy, rr); const c = r() < 0.5 ? '176,140,110' : '236,210,180'; g.addColorStop(0, `rgba(${c},0.35)`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.fillRect(0, 0, w, h); }
      for (let i = 0; i < 6000; i++) { x.fillStyle = `rgba(${120 + r() * 80},${95 + r() * 60},${70 + r() * 50},${0.2 + r() * 0.3})`; x.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2); } });
    sandTex.repeat.set(24, 24);
    const ground = new THREE.Mesh(new THREE.CircleGeometry(RB - 5, 96), new THREE.MeshStandardMaterial({ map: sandTex, roughness: 1 })); ground.rotation.x = -PI / 2; ground.receiveShadow = true; S.add(ground);
    // scattered arrows + a fallen banner
    const woodM = mat(0x7a4a22), tipM = mat(0x9aa0a8, { metalness: 0.7, roughness: 0.3 }), featherM = mat(0xf4efe4, { side: THREE.DoubleSide });
    const arrow = () => { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.9, 6), woodM)); const tp = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.12, 6), tipM); tp.position.y = 0.5; g.add(tp);
      for (let k = 0; k < 3; k++) { const f = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.16), featherM); f.position.y = -0.38; f.rotation.y = k / 3 * PI; g.add(f); } return g; };
    { const r = rng(12); for (let i = 0; i < 70; i++) { const a = arrow(); const rr = 3 + r() * 22, th = r() * TAU; a.position.set(Math.cos(th) * rr, 0.25, Math.sin(th) * rr - 4); a.rotation.set((r() - 0.5) * 0.9, r() * TAU, (r() - 0.5) * 0.9); S.add(a); } }
    { const r = rng(31); const n = 1800, bg = new THREE.ConeGeometry(0.03, 0.34, 4); bg.translate(0, 0.17, 0); const im = new THREE.InstancedMesh(bg, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 }), n); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
      for (let i = 0; i < n; i++) { const rr = 4 + r() * 40, th = r() * TAU; q.setFromEuler(new THREE.Euler((r() - 0.5) * 0.6, r() * TAU, (r() - 0.5) * 0.6)); const s = 0.6 + r(); m4.compose(V3(Math.cos(th) * rr, 0, Math.sin(th) * rr - 6), q, V3(s, s, s)); im.setMatrixAt(i, m4); im.setColorAt(i, c.setHSL(0.08 + r() * 0.05, 0.35, 0.45 + r() * 0.15)); } S.add(im); }
    let dustOn = 0, dustC = V3(0, 0, 0); const dust = pts(140, new THREE.Color(0.9, 0.75, 0.6), (i, t) => { if (!dustOn) return [0, -99, 0, 0, 0]; const ph = ((t * 0.6 + hash(i)) % 1);
      return [dustC.x + (hash(i + 1) - 0.5) * 2.5 * (0.5 + ph), dustC.y + ph * 0.9, dustC.z + (hash(i + 2) - 0.5) * 2.5 * (0.5 + ph), 0.22 + hash(i + 3) * 0.3, dustOn * 0.45 * (1 - ph)]; }, false);

    // ---------------------------------------------------------------- light (low apricot sun from behind-left = rim light)
    const sun = new THREE.DirectionalLight(0xffd2a8, 3.0); sun.position.set(-30, 16, -40); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 5, far: 120 }); sun.shadow.bias = -0.0005; S.add(sun);
    const fill = new THREE.DirectionalLight(0xc8c8ff, 1.1); fill.position.set(20, 10, 30); S.add(fill);
    const hemi = new THREE.HemisphereLight(0xf0d8ff, 0x8a6a50, 1.0); S.add(hemi);
    C.setEnv(d => [0.55 + d.y * 0.2, 0.48 + d.y * 0.2, 0.55 + d.y * 0.35]);

    const flags = [];
    // ---------------------------------------------------------------- cast + swords
    const ARJ = gltfChar('assets/myth/arjuna.glb', { seed: 3.3 }), KAR = gltfChar('assets/myth/karna.glb', { seed: 1.7 });
    const blade = (len = 0.85) => { const g = new THREE.Group(); const steel = mat(0xd8dde4, { metalness: 0.9, roughness: 0.22 });
      const bl = new THREE.Mesh(new THREE.BoxGeometry(0.05, len, 0.008), steel); bl.position.y = 0.09 + len / 2; g.add(bl); const tip = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.12, 4), steel); tip.scale.z = 0.2; tip.position.y = 0.09 + len + 0.06; g.add(tip);
      const guard = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.03, 0.05), GOLD); guard.position.y = 0.075; g.add(guard); const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.14, 8), mat(0x5a2a1a)); g.add(grip);
      const pom = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), RUBY); pom.position.y = -0.08; g.add(pom); shadowAll(g); S.add(g); return g; };
    // ornaments (Mahabharata warriors: kirita + gold haaras, armlets, bracelets, waist chain; Karna has already given his kundalas to Indra by the war)
    C.adorn(ARJ, C.ADORN.warrior); C.adorn(KAR, Object.assign({}, C.ADORN.warrior, { haar: 3, pendant: 'emerald', anklet: true }));
    // ---------------------------------------------------------------- battlefield set: two armies in formation, banners, chariots, dead trees, hills
    const soldierGeo = (tunic, turb) => { const parts = []; const add = (g, col) => { C.paint(g, () => new THREE.Color(col)); parts.push(g); };
      const b = new THREE.CapsuleGeometry(0.2, 0.75, 4, 8); b.translate(0, 0.9, 0); add(b, tunic); const lg = new THREE.CylinderGeometry(0.17, 0.12, 0.6, 8); lg.translate(0, 0.3, 0); add(lg, 0xe8dcc0);
      const hd = new THREE.SphereGeometry(0.13, 10, 8); hd.translate(0, 1.6, 0); add(hd, 0x8a5a3a); const tb = new THREE.SphereGeometry(0.15, 10, 6, 0, TAU, 0, PI / 2); tb.translate(0, 1.66, 0); add(tb, turb);
      const sh = new THREE.CylinderGeometry(0.28, 0.28, 0.04, 12); sh.rotateX(PI / 2); sh.translate(-0.24, 1.0, 0.16); add(sh, 0xb08a3a); const sp = new THREE.CylinderGeometry(0.015, 0.015, 2.4, 4); sp.translate(0.28, 1.6, 0); add(sp, 0x6a4a2a);
      const tip = new THREE.ConeGeometry(0.04, 0.18, 6); tip.translate(0.28, 2.85, 0); add(tip, 0xc8c8d0); return C.merge(parts); };
    for (const [xc, dir, tunic, turb, flagCol] of [[-16, PI / 2, 0xd8d0b8, 0x2a5ac0, 0x3a6ad0], [16, -PI / 2, 0xa82020, 0xd8a020, 0xe0a020]]) {
      const geo = soldierGeo(tunic, turb), n = 2200, im = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }), n); const r = rng(Math.abs(xc) * 7 + (xc > 0 ? 3 : 1)), m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
      let i = 0; for (let blk = -4; blk <= 4; blk++) for (let row = 0; row < 12; row++) for (let col = 0; col < 22 && i < n; col++, i++) {
        const z = blk * 9 + (col - 11) * 0.38 + (r() - 0.5) * 0.1, x = xc + Math.sign(xc) * (row * 0.9 + Math.abs(blk) * 1.2) + (r() - 0.5) * 0.2; q.setFromEuler(new THREE.Euler(0, dir + (r() - 0.5) * 0.2, 0)); m4.compose(V3(x, 0, z), q, V3(1, 0.95 + r() * 0.12, 1)); im.setMatrixAt(i, m4); }
      im.count = i; S.add(im);
      for (let k = -4; k <= 4; k++) { const z = k * 9; const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 5.5, 6), mat(0x6a4a2a)); pole.position.set(xc - Math.sign(xc) * 1.5, 2.75, z); S.add(pole);
        const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.8, 8, 2), mat(flagCol, { side: THREE.DoubleSide })); fl.position.set(xc - Math.sign(xc) * 1.5, 5.0, z + 0.7); fl.rotation.y = PI / 2; S.add(fl); flags.push(fl); } }
    // broken chariot (tilted, one wheel in the sand) + a dead tree, near the duel
    { const g = new THREE.Group(); const deck = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.14, 1.4), GOLD2); deck.position.y = 0.7; deck.rotation.z = 0.25; g.add(deck);
      const pan = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.6, 0.06), mat(0xa8162a)); pan.position.set(0, 1.05, 0.68); pan.rotation.z = 0.25; g.add(pan);
      const wh = new THREE.Group(); const rim = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.06, 10, 40), GOLD2); wh.add(rim); for (let k = 0; k < 12; k++) { const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.8, 5), mat(0x7a4a22)); sp.rotation.z = k / 12 * PI; wh.add(sp); }
      wh.position.set(0.6, 0.55, 0.8); wh.rotation.set(0.3, 0, 0.1); g.add(wh); const wh2 = wh.clone(); wh2.position.set(-1.6, 0.06, -1.2); wh2.rotation.set(-PI / 2 + 0.05, 0, 0.4); g.add(wh2);
      g.position.set(-4.5, 0, -3.5); g.rotation.y = 0.6; shadowAll(g); S.add(g); }
    const tree = (x, z, s) => { const g = new THREE.Group(), bark = mat(0x4a3424, { roughness: 1 }); const br = (p, d, len, r, lv) => { const e = p.clone().addScaledVector(d, len); const m = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.7, r, len, 6), bark); m.position.copy(p).lerp(e, 0.5); m.quaternion.setFromUnitVectors(V3(0, 1, 0), d); g.add(m);
        if (lv > 0) for (let k = 0; k < 2 + (lv > 2 ? 1 : 0); k++) { const nd = d.clone().add(V3(Math.sin(k * 2.4 + lv) * 0.8, 0.25, Math.cos(k * 2.1 + lv) * 0.8)).normalize(); br(e, nd, len * 0.68, r * 0.62, lv - 1); } };
      br(V3(0, 0, 0), V3(0, 1, 0), 1.8, 0.16, 4); g.position.set(x, 0, z); g.scale.setScalar(s); shadowAll(g); S.add(g); };
    tree(5.5, -5, 1.3); tree(-7, 4, 1.1); tree(9, 6, 1.5); tree(-10, -9, 1.6);
    // distant blue hills ring (layers in the haze)
    for (const [r0, col, hgt] of [[95, 0x8a7aa8, 9], [120, 0x9c8eb8, 14]]) { const n = 90, g = new THREE.BufferGeometry(), v = []; for (let k = 0; k < n; k++) { const a0 = k / n * TAU, a1 = (k + 1) / n * TAU, h0 = hgt * (0.5 + 0.5 * Math.sin(k * 0.7) * Math.cos(k * 0.31)), h1 = hgt * (0.5 + 0.5 * Math.sin((k + 1) * 0.7) * Math.cos((k + 1) * 0.31));
        v.push(Math.cos(a0) * r0, 0, Math.sin(a0) * r0, Math.cos(a1) * r0, 0, Math.sin(a1) * r0, Math.cos(a1) * r0, h1, Math.sin(a1) * r0, Math.cos(a0) * r0, 0, Math.sin(a0) * r0, Math.cos(a1) * r0, h1, Math.sin(a1) * r0, Math.cos(a0) * r0, h0, Math.sin(a0) * r0); }
      g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); S.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide, fog: true }))); }
    const swA = blade(), swK = blade();
    // grip the sword in the right fist: blade = the thumb side, perpendicular to the fingers
    const grip = (M, sw) => { sw.visible = true; M.root.updateMatrixWorld(true); const B = M.B; const h = B.hand_r.getWorldPosition(V3(0, 0, 0)), m = B.middle_01_r.getWorldPosition(V3(0, 0, 0)), th = B.thumb_01_r.getWorldPosition(V3(0, 0, 0));
      const f = m.clone().sub(h).normalize(), tdir = th.clone().sub(h); const bd = tdir.sub(f.clone().multiplyScalar(tdir.dot(f))).normalize();
      sw.position.copy(h).addScaledVector(f, 0.075); sw.quaternion.setFromUnitVectors(V3(0, 1, 0), bd); };
    const FIST = { curlR: 1.5 };
    // drive a character: base life pose (face, fingers, breathing) then the recorded clip
    const act = (M, t, clip, lt, o = {}, face = {}) => { M.apply(life(M, t, ov(POSE.stand, Object.assign({ face }, o.pose || FIST)), { talk: o.talk || 0, energy: 0.3 }), t); if (clip) C.mocap(M, clip, lt, o); };
    const X0 = 1.25;   // fighters stand at x = -X0 (Arjuna, facing +x) and +X0 (Karna, facing -x)
    const HUD = (s1, s2) => (u) => { const a = clamp(prog(u, 0.05, 0.2)) * (1 - prog(u, 0.85, 0.98)); C.HUD = x => { label(x, s1, 540, 230, 30, '#ffe2b8', a, 'EB Garamond', '600', 6); label(x, s2, 540, 272, 24, '#ffffff', a * 0.85, 'EB Garamond', '400', 2, true); }; };

    const SH = {
      // Karna walks in toward the camera along the bank (walk clip moved at the clip's own foot speed, so the feet plant)
      walk(t, u, s) { const lt = t - s.t0; place(KAR, 3.2, 3.0 - 1.25 * 0.9 * lt, PI + 0.0, 0); act(KAR, t, 'q_walk_loop', lt, { loop: 'wrap' }, { angry: 0.3 }); grip(KAR, swK);
        place(ARJ, -X0 - 6, -6, PI / 2, 0); act(ARJ, t, 'q_sword_idle', lt, { loop: 'pingpong' }); grip(ARJ, swA);
        const h = headPos(KAR); C.cam(V3(4.6, 1.0, h.z - 3.0 + 0.0), V3(h.x - 0.2, 1.1, h.z + 0.6), { fov: 36, aper: 0.004 }); dustOn = 0; HUD('WALK', 'Quaternius · Walk_Loop')(u); },
      // Arjuna attacks with the 3-hit combo (travelling forward), Karna holds the block
      clash(t, u, s) { const lt = t - s.t0; place(ARJ, -X0 - 1.9, 0, PI / 2, 0); act(ARJ, t, 'q_sword_regular_combo', lt, { loop: 'clamp', travel: 0.8 }, { angry: 0.7 }); grip(ARJ, swA);
        place(KAR, X0, 0, -PI / 2, 0); act(KAR, t, 'q_sword_block', lt * 0.9, { loop: 'pingpong' }, { angry: 0.5, squint: 0.4 }); grip(KAR, swK);
        const k = ease(u); C.cam(V3(lerp(X0 + 2.8, X0 + 2.3, k), 1.55, lerp(1.9, 1.5, k)), V3(lerp(-2.2, -1.0, k), 1.0, 0), { fov: 40, shake: 0.006 }); dustOn = 1; dustC = ARJ.root.position.clone(); HUD('SWORD COMBO + BLOCK', 'Sword_Regular_Combo · Sword_Block')(u); },
      // Karna counters, Arjuna blocks — over Karna's shoulder
      counter(t, u, s) { const lt = t - s.t0; place(KAR, X0 + 0.6, 0, -PI / 2, 0); act(KAR, t, 'q_sword_attack', lt, { loop: 'clamp', travel: 0.8 }, { angry: 0.8 }); grip(KAR, swK);
        place(ARJ, -X0 + 0.2, 0, PI / 2, 0); act(ARJ, t, 'q_sword_block', lt, { loop: 'pingpong' }, { angry: 0.4 }); grip(ARJ, swA);
        const h = headPos(ARJ); C.cam(h.clone().add(V3(-1.5, 0.1, 1.9)), headPos(KAR).add(V3(0, -0.35, 0)), { fov: 36, aper: 0.006 }); HUD('COUNTER-ATTACK', 'Sword_Attack · Sword_Block')(u); },
      // Arjuna's hook knocks Karna back (low wide, slow-ish)
      hit(t, u, s) { const lt = t - s.t0; place(ARJ, -X0 + 0.3, 0, PI / 2, 0); act(ARJ, t, 'q_melee_hook', lt * 0.8, { loop: 'clamp', travel: 0.6 }, { angry: 0.9 }); grip(ARJ, swA);
        place(KAR, X0 - 0.2, 0, -PI / 2, 0); act(KAR, t, 'q_hit_knockback', Math.max(0, lt * 0.8 - 0.3), { loop: 'clamp', travel: 1 }, { wide: 0.6, brow: 0.6 }); grip(KAR, swK);
        C.cam(V3(-0.6, 0.95, 4.9), V3(0.5, 0.85, 0), { fov: 40, shake: lt > 0.5 ? 0.03 * Math.exp(-(lt - 0.5) * 3) : 0 }); dustOn = 1; dustC = KAR.root.position.clone(); HUD('HIT + KNOCKBACK', 'Melee_Hook · Hit_Knockback')(u); },
      // Arjuna speaks — Rhubarb mouth shapes + the talking idle (upper body) — close-up
      talk(t, u, s) { const lt = t - s.t0; place(ARJ, -X0, 0, PI / 2 - 0.5, 0); act(ARJ, t, 'q_idle_talking_loop', lt, { loop: 'wrap', upper: true, pose: { curlR: 1.5, curlL: 0.5 }, talk: K.voice('arjuna', t) }, { brow: 0.3, sad: 0.2 }); swA.visible = false;
        place(KAR, X0 + 2, 1, -PI / 2, 0); act(KAR, t, 'q_sword_idle', lt); grip(KAR, swK); dustOn = 0;
        const h = headPos(ARJ), ry = ARJ.root.rotation.y, f = V3(Math.sin(ry), 0, Math.cos(ry)), sd = V3(Math.cos(ry), 0, -Math.sin(ry)); const k = ease(u);
        C.cam(h.clone().addScaledVector(f, lerp(1.4, 1.0, k)).addScaledVector(sd, -0.35).add(V3(0, -0.04, 0)), h.clone().add(V3(0, -0.04, 0)), { fov: 30, aper: 0.012 }); HUD('TALKING', 'Rhubarb lip shapes · Idle_Talking_Loop')(u * 3); },
      // Karna falls (death clip with its own fall travel), wide
      fall(t, u, s) { const lt = t - s.t0; place(KAR, X0, 0, -PI / 2, 0); act(KAR, t, 'q_death01', lt * 0.9, { loop: 'clamp', travel: 1 }, { close: clamp(lt - 1.4), sad: 0.6 }); grip(KAR, swK);
        place(ARJ, -X0, 0, PI / 2, 0); act(ARJ, t, 'q_sword_idle', lt, { loop: 'pingpong' }, { sad: 0.3 }); grip(ARJ, swA);
        const k = ease(u); C.cam(V3(lerp(-3.4, -3.8, k), lerp(1.5, 2.2, k), lerp(2.6, 3.4, k)), V3(lerp(0.6, 1.4, k), 0.6, 0), { fov: 40 }); dustOn = lt > 1.0 ? 1 : 0; dustC = KAR.root.position.clone(); HUD('DEATH', 'Death01')(u); },
    };
    const SRC = {}; for (const l of window.STB_LINES) SRC[l.id] = 'MOTION TEST';
    const SFX = [['sword', F('clash', 0.12), 0.7], ['clang', F('clash', 0.35), 0.8], ['clang', F('clash', 0.62), 0.8], ['whoosh', F('counter', 0.15), 0.7], ['clang', F('counter', 0.4), 0.8],
      ['whoosh', F('hit', 0.1), 0.6], ['thud', F('hit', 0.3), 0.9], ['thud', F('fall', 0.45), 0.9], ['bass', F('fall', 0.45), 0.6]];
    return C.finish({ SH, SRC, SFX, onFrame: t => { dust.upd(t); flags.forEach((f, i) => { const p = f.geometry.attributes.position; for (let k = 0; k < p.count; k++) { const x = (k % 9) / 8; p.setZ(k, Math.sin(t * 5 + x * 4 + i) * 0.12 * x); } p.needsUpdate = true; }); } });
  },
};
