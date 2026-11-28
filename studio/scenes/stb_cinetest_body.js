// CINEMA_KIT face test
window.SCENE = {
  assets: [], setup: { bg: 0x000000, fog: null, fov: 35, bloom: null }, lines: window.STB_LINES,
  build(K, T) {
    const C = window.CINEMA(K, T); const { THREE, S, V3, POSE, mixP, place, headPos, hero, mat } = C;
    const HK = hero({ shape: 'hero', skin: 0x7a4a34, hair: 0x0c0806, iris: 0x8a2a10, seed: 1.3, stache: 0.035, beard: 0.06, stubble: true, crown: 'tall', necklace: true, armlets: true, earrings: true, browW: 0.045, lash: 0.06,
      hairCap: { front: 0.5, back: -0.55, frontCurve: 0.2, thick: 0.07, clumps: 14 }, dhoti: 0x2a1a3a, dhotiAccent: '#c8a040', dhotiBorder: '#8a1020', shawl: 0x7a1424, muscle: 1.4,
      dims: { thigh: 0.62, shin: 0.56, torso: 0.9, headR: 0.25, shW: 0.52, chestW: 0.48, chestD: 0.3, armR: 0.1, ua: 0.46, fa: 0.42, hand: 0.2, waist: 0.66 } });
    const PR = hero({ shape: 'child', skin: 0xc98d62, hair: 0x120c08, iris: 0x5a3214, seed: 4.1, blush: 0.7, lash: 0.08, lashFlick: true, eyeScale: 1.0, thread: true, crown: null,
      hairCap: { front: 0.42, back: -0.4, frontCurve: 0.25, thick: 0.09, clumps: 10 }, dhoti: 0xf2b630, dhotiBorder: '#b0201a', shawl: 0x2a6ac0, shawlBorder: '#f2c24a', necklace: true,
      dims: { thigh: 0.26, shin: 0.25, ankle: 0.05, torso: 0.34, neck: 0.04, headR: 0.2, shW: 0.17, hipW: 0.065, ua: 0.19, fa: 0.17, hand: 0.09, armR: 0.042, legR: 0.055, chestW: 0.16, chestD: 0.12, waist: 0.9, belly: 0.4 }, pecs: 0, muscle: 0 });
    const NS = hero({ shape: 'lion', lion: true, skin: 0xd89a48, hair: 0x8a3a12, muzzle: 0xf6e2b8, iris: 0xffb020, glowEyes: true, seed: 2.2, crown: 'tall', crownScale: 0.7, necklace: true, armlets: true, claws: true, browW: 0.05,
      mane: 0xc8641e, maneRoot: 0xe8a050, maneTip: 0x5a1e0a, dhoti: 0xe8b030, dhotiBorder: '#a01818', shawl: 0xb01e1e, muscle: 1.6,
      dims: { thigh: 0.7, shin: 0.62, torso: 1.0, headR: 0.3, shW: 0.6, chestW: 0.56, chestD: 0.34, armR: 0.115, ua: 0.5, fa: 0.46, hand: 0.24, waist: 0.66 } });
    const key = new THREE.DirectionalLight(0xffe2c0, 3.2); key.position.set(3, 5, 6); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); S.add(key);
    const rim = new THREE.DirectionalLight(0xff7a40, 3.5); rim.position.set(-4, 3, -5); S.add(rim);
    S.add(new THREE.HemisphereLight(0x8aa0c0, 0x402010, 0.7));
    const bg = new THREE.Mesh(new THREE.SphereGeometry(80, 32, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.08, 0.05, 0.06), side: THREE.BackSide })); S.add(bg);
    const fl = new THREE.Mesh(new THREE.CircleGeometry(20, 48), mat(0x2a2420, { roughness: 0.4 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; S.add(fl);
    const face = (M, f, look = [0, 0]) => { M.apply(mixP(POSE.stand, { face: Object.assign({ look }, f) }, 1), 1.0); };
    const portrait = (M, f, d = 1.4, fov = 30, side = 0.3) => { place(M, 0, 0, 0); face(M, f); const h = headPos(M); C.cam([h.x + side, h.y + 0.05, h.z + d], [h.x, h.y - 0.02, h.z], { fov, aper: 0.012 }); };
    const full = (M, p) => { place(M, 0, 0, 0.3); M.apply(p, 1); const h = headPos(M); C.cam([1.2, h.y * 0.6, h.y * 2.0], [0, h.y * 0.52, 0], { fov: 35 }); };
    const SH = {
      recap: () => portrait(PR, { smile: 0.6 }), roar: () => portrait(HK, { open: 0.8, angry: 1 }, 1.6), every: () => portrait(PR, { open: 0.5, smile: 0.4, wide: 0.5 }),
      pillar: () => portrait(HK, { angry: 0.6, smile: -0.2 }, 1.5, 30, -0.4), yes: () => full(PR, mixP(POSE.namaste, { face: { smile: 0.8 } }, 1)), strike: () => full(HK, POSE.raise),
      burst: () => portrait(NS, { open: 1, snarl: 1, angry: 1, glow: 1 }, 2.2, 32), door: () => portrait(NS, { angry: 0.3, glow: 0.3 }, 2.2, 32, -0.6), dusk: () => full(NS, POSE.roar),
      lap: () => full(HK, POSE.proud), nails: () => portrait(PR, { close: 1, smile: 0.5 }), calm: () => full(NS, POSE.crossleg), soft: () => portrait(HK, {}, 1.6, 30, 0.9), end: () => full(PR, POSE.sit), cta: () => portrait(NS, {}, 2.4, 32, 1.4) };
    return C.finish({ SH });
  },
};
