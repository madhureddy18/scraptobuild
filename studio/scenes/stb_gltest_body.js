// CINEMA_KIT glTF human test: MakeHuman Karna, alive (breathing, gaze, talking, gestures) in a dusk grass field like Maddy's reference.
window.SCENE = {
  assets: ['assets/myth/karna.glb'], images: ['assets/paint/kv_gold.jpg'], setup: { bg: 0x000000, fog: null, fov: 35, bloom: null }, lines: window.STB_LINES,
  build(K, T) {
    const C = window.CINEMA(K, T); const { THREE, S, V3, PI, TAU, POSE, place, headPos, gltfChar, life, mat, rng, ease } = C;
    const KAR = gltfChar('assets/myth/karna.glb', { seed: 1.7 });
    const t0 = new THREE.Texture(window.IMAGES['assets/paint/kv_gold.jpg']); t0.colorSpace = THREE.SRGBColorSpace; t0.wrapS = THREE.MirroredRepeatWrapping; t0.repeat.set(2, 1); t0.needsUpdate = true;
    const RB = 170, HB = RB * PI * 1536 / 4096; const back = new THREE.Mesh(new THREE.CylinderGeometry(RB, RB, HB, 96, 1, true), new THREE.MeshBasicMaterial({ map: t0, side: THREE.BackSide, fog: false })); back.position.y = 1.2 + 0.19 * HB; S.add(back);
    const g = new THREE.Mesh(new THREE.CircleGeometry(165, 64), new THREE.MeshStandardMaterial({ color: 0x8a7a3a, roughness: 1 })); g.rotation.x = -PI / 2; g.receiveShadow = true; S.add(g);
    { const n = 40000, bg = new THREE.PlaneGeometry(0.03, 0.75, 1, 4); bg.translate(0, 0.37, 0); const p = bg.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) * (1 - y / 0.8)); p.setZ(i, y * y * 0.3); }
      const im = new THREE.InstancedMesh(bg, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8, side: THREE.DoubleSide }), n); const r = rng(9), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
      for (let i = 0; i < n; i++) { const a = r() * TAU, d = 0.5 + Math.sqrt(r()) * 12; q.setFromEuler(new THREE.Euler((r() - 0.5) * 0.5, r() * TAU, (r() - 0.5) * 0.5)); const s = 0.6 + r() * 0.9; m4.compose(V3(Math.cos(a) * d, 0, Math.sin(a) * d - 3), q, V3(s, s, s)); im.setMatrixAt(i, m4);
        im.setColorAt(i, r() < 0.35 ? c.setHSL(0.3 + r() * 0.05, 0.35, 0.3 + r() * 0.15) : c.setHSL(0.09 + r() * 0.04, 0.5, 0.42 + r() * 0.18)); } S.add(im); }
    S.fog = new THREE.Fog(0xc89a9a, 20, 140);
    const sun = new THREE.DirectionalLight(0xffb07a, 3.2); sun.position.set(-30, 10, -20); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 100 }); S.add(sun);
    const fill = new THREE.DirectionalLight(0x9aa8ff, 1.0); fill.position.set(10, 6, 20); S.add(fill); S.add(new THREE.HemisphereLight(0xc8b0e0, 0x6a4a2a, 0.9));
    C.setEnv(d => [0.35 + d.y * 0.2, 0.3 + d.y * 0.2, 0.4 + d.y * 0.3]);
    const VO = t => K.voice('narrator', t);
    const base = Object.assign({}, POSE.stand, { shL: [0.05, 0, 0.08], shR: [0.05, 0, -0.08], elL: [-0.25, 0, 0], elR: [-0.3, 0, 0] });
    const shot = (d, side, up, look, talk, gesture) => (t, u) => { place(KAR, 0, 0, -0.35 + 0.15 * Math.sin(t * 0.3)); KAR.apply(life(KAR, t, base, { talk: talk ? VO(t) : 0, gesture }), t); const h = headPos(KAR);
      C.cam(h.clone().add(V3(side, up, d)), h.clone().add(V3(0, look, 0)), { fov: 30, aper: 0.01 }); C.grade({ exposure: 1.0, bloom: 0.2, bloomT: 2.0, vig: 0.3 }); };
    const SH = {}; window.STB_LINES.forEach((l, i) => { SH[l.id] = [shot(1.0, 0.2, 0.0, -0.05, true, 0.6), shot(2.6, 0.8, -0.5, -0.5, true, 1), shot(0.7, -0.15, 0.02, -0.02, true, 0.3)][i % 3]; });
    return C.finish({ SH });
  },
};
