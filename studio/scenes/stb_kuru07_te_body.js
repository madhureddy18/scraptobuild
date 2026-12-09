// Kurukshetra 18 Days · PART 07 — The whispered word (Day 15: Drona-vadha, Narayanastra). CINEMA_KIT + KURU_SERIES + Rhubarb lips (Bhima, Krishna).
// FILM: to make Drona lay down his weapons, an elephant named Ashwatthama is killed and Yudhishthira half-whispers the truth; his chariot touches the earth.
// CHANGE: Drona sits in meditation and is killed; Ashwatthama looses the Narayanastra, and Krishna's order to surrender quiets the sky.
window.SCENE = {
  assets: ['assets/myth/drona.glb', 'assets/myth/krishna.glb', 'assets/myth/arjuna.glb', 'assets/myth/bhima.glb', 'assets/myth/yudhishthira.glb', 'assets/myth/dhrishtadyumna.glb', 'assets/myth/ashwatthama.glb',
    'assets/myth/psoldier.glb'],
  images: ['assets/paint/kv_day.jpg', 'assets/paint/kv_gold.jpg', 'assets/paint/as_night.jpg', 'assets/paint/pk_dusk.jpg', 'assets/paint/as_dawn.jpg'], setup: { bg: 0x000000, fog: null, fov: 35, bloom: null }, lines: window.STB_LINES,
  build(K, T) {
    const C = window.CINEMA(K, T); const KU = window.KURU(C, K);
    const { THREE, S, PI, TAU, clamp, lerp, ease, eo, hash, V3, Bt, mat, GOLD, GOLD2, gltfChar, POSE, place, headPos, label, softTex, flame } = C;
    const { sm, ov, act, look } = KU;
    const ch = (n, s) => gltfChar('assets/myth/' + n + '.glb', { seed: s });
    const DRO = ch('drona', 8.8), KRS = ch('krishna', 6.6), ARJ = ch('arjuna', 3.3), BHM = ch('bhima', 2.2), YUD = ch('yudhishthira', 1.1), DHR = ch('dhrishtadyumna', 4.9), ASH = ch('ashwatthama', 7.7);
    const PS = [1.3, 2.9, 4.1, 5.5, 6.8, 8.2].map(s => ch('psoldier', s));
    C.adorn(DRO, C.ADORN.sage); C.adorn(KRS, C.ADORN.krishna); C.adorn(ARJ, C.ADORN.warrior); C.adorn(BHM, C.ADORN.warrior); C.adorn(YUD, C.ADORN.king); C.adorn(DHR, C.ADORN.warrior); C.adorn(ASH, C.ADORN.warrior);
    const ALL = [DRO, KRS, ARJ, BHM, YUD, DHR, ASH, ...PS]; const hideAll = () => { ALL.forEach(M => { M.root.visible = false; }); };
    const chD = KU.chariot({ flag: 0xf0e0a0, canopy: 0xe8dcc0, base: '#e8d8b0', acc: '#8a2a1a' }), chA = KU.chariot({ flag: 'monkey', rail: 'gold', canopy: 0xe8b830, base: '#1a3a8a', acc: '#f2c24a', cloth: 0x2a5ac0 });
    const chY = KU.chariot({ flag: 0xf6f2ea, canopy: 0xf2e8d0, base: '#f0e6d0', acc: '#c8a040' });
    const far = (...cs) => cs.forEach(c => { c.position.set(90, 0, 90); c.position.y = 0; }); const farAll = () => far(chD, chA, chY);
    // ---------------------------------------------------------------- places (the gap between the armies, Pandava ranks at +z)
    const DZ = V3(0, 0, -4), YZ = V3(5, 0, 7), EZ = V3(-9, 0, 3), AZ = V3(-5, 0, 8);
    const setD = (t, deck = true) => { chD.position.copy(DZ); chD.rotation.y = -PI / 2; chD.anim(t, 0); if (deck) chD.stand(DRO, -0.45, 0, 0); };   // heading +z (toward the Pandavas)
    const setY = (t, lift = 0.22) => { chY.position.set(YZ.x, lift, YZ.z); chY.rotation.y = PI; chY.anim(t, 0); chY.stand(YUD, -0.45, 0, PI * 1.5 - 0.6); };
    // props: Drona's bow, Bhima's mace, a sword; ash; the named elephant; pebble
    const bowOf = () => { const g = new THREE.Group(); const P2 = []; for (let i = 0; i <= 20; i++) { const a = -0.62 + 1.24 * i / 20; P2.push(V3(0, Math.sin(a) * 0.95, -(1 - Math.cos(a)) * 0.45)); } g.add(new THREE.Mesh(C.tube(P2, u => 0.022 * (1.2 - Math.abs(u - 0.5)), 8, 40), mat(0x6a3a1a))); S.add(g); C.hideable(g); return g; };
    const bowD = bowOf(); const holdL = (M, o, r = [0, 0, 0]) => { M.root.updateMatrixWorld(true); o.visible = true; o.position.copy(M.B.hand_l.getWorldPosition(V3(0, 0, 0))); o.rotation.set(r[0], M.root.rotation.y + PI + r[1], r[2]); };
    const mace = new THREE.Group(); { const h = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.0, 8), GOLD2); h.position.y = 0.4; mace.add(h); const hd = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), GOLD); hd.position.y = 0.95; mace.add(hd); S.add(mace); C.hideable(mace); }
    const holdR = (M, o, tilt = 0) => { M.root.updateMatrixWorld(true); o.visible = true; o.position.copy(M.B.hand_r.getWorldPosition(V3(0, 0, 0))); o.rotation.set(tilt, M.root.rotation.y, 0); };
    const sword = new THREE.Group(); { const b = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.9, 0.012), mat(0xd8d8e0, { metalness: 0.9, roughness: 0.2 })); b.position.y = 0.55; sword.add(b); const hl = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.03, 0.04), GOLD); hl.position.y = 0.1; sword.add(hl); S.add(sword); C.hideable(sword); }
    const ELE = KU.elephant({ cloth: 0x2a5ac0 }); C.hideable(ELE);
    const pebble = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), mat(0x8a7a6a)); S.add(pebble); C.hideable(pebble);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.3, 1.0, 40), new THREE.MeshBasicMaterial({ map: softTex, color: 0xd8c0a0, transparent: true, depthWrite: false })); ring.rotation.x = -PI / 2; S.add(ring); C.hideable(ring);
    const scorch = new THREE.Mesh(new THREE.CircleGeometry(5, 40), new THREE.MeshBasicMaterial({ map: softTex, color: 0x1a120c, transparent: true, opacity: 0.8, depthWrite: false })); scorch.rotation.x = -PI / 2; S.add(scorch); C.hideable(scorch);
    const ash = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.05, 0.05), new THREE.MeshBasicMaterial({ color: 0x3a3430, side: THREE.DoubleSide, transparent: true, opacity: 0.8 }), 300); S.add(ash); C.hideable(ash);
    const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion();
    const setAsh = (t, c, k) => { ash.visible = true; for (let i = 0; i < 300; i++) { const h = hash(i * 1.7), y = Math.max(0.01, (5 - ((t * (0.25 + h * 0.2) + h * 9) % 5)) * (1 - 0.6 * k)); m4.compose(V3(c.x + (hash(i) - 0.5) * 12 + Math.sin(t * 0.7 + i) * 0.4, y, c.z + (hash(i + 3) - 0.5) * 10), q4.setFromEuler(new THREE.Euler(t + i, i, 0)), V3(1, 1, 1)); ash.setMatrixAt(i, m4); } ash.instanceMatrix.needsUpdate = true; };
    // fire bursts along the Pandava front (Drona's assault)
    const bursts = Array.from({ length: 7 }, (_, i) => { const g = new THREE.Group(); const f = KU.fire(null, 1.1); g.add(f); const s = KU.glow([3, 1.4, 0.4]); g.add(s); s.scale.setScalar(4); g.position.set(-12 + i * 4 + hash(i) * 2, 0, 15 + hash(i + 2) * 3); S.add(g); C.hideable(g); return g; });
    // ---------------------------------------------------------------- Narayanastra: a sky of burning weapons
    const NW = 900; const wpn = new THREE.InstancedMesh((() => { const g = new THREE.ConeGeometry(0.08, 1.4, 6); g.rotateX(PI); return g; })(), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 1.6, 0.5), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), NW); S.add(wpn); C.hideable(wpn);
    const WD = Array.from({ length: NW }, (_, i) => ({ x: (hash(i) - 0.5) * 120, z: (hash(i + 0.3) - 0.5) * 80 + 10, h: 18 + hash(i + 0.7) * 40, ph: hash(i + 1.1), sp: 0.4 + hash(i + 1.9) * 0.6, d: hash(i + 2.3) }));
    const skyGlow = KU.glow([1.2, 0.5, 0.12]); skyGlow.material.fog = false;
    const setWpn = (t, build, quiet = 0, qc = V3(0, 0, 10)) => { wpn.visible = true; for (let i = 0; i < NW; i++) { const w = WD[i]; const on = build > w.ph; const qd = Math.hypot(w.x - qc.x, w.z - qc.z) / 60; const off = quiet > qd + w.d * 0.2;
        const y = w.h - ((t * w.sp * 3 + w.ph * 20) % 12) * 0.6; const s = on && !off ? 1 : 0.0001; m4.compose(V3(w.x + Math.sin(t + i) * 0.5, y, w.z), q4.setFromEuler(new THREE.Euler(Math.sin(i) * 0.3, 0, Math.cos(i) * 0.3)), V3(s, s, s)); wpn.setMatrixAt(i, m4); } wpn.instanceMatrix.needsUpdate = true; };
    const PART = KU.partHUD(7); const HUD = (x2) => { C.HUD = x => { PART(x); if (x2) x2(x); }; };
    const aimPose = { shL: [-1.5, 0.15, 0.1], elL: [0, 0, 0], curlL: 1.2, shR: [-1.45, -0.35, -0.2], elR: [-2.1, 0, 0], curlR: 0.9, chest: [0, 0.25, 0], neck: [0, -0.25, 0] };
    const reinPose = ov(POSE.stand, { shL: [-0.9, 0, 0.15], shR: [-0.9, 0, -0.15], elL: [-0.5, 0, 0], elR: [-0.5, 0, 0], curlL: 1.3, curlR: 1.3 });
    const macePose = k => ov(POSE.stand, { shR: [-0.6 - 2.0 * k, 0, -0.3], elR: [-0.4, 0, 0], curlR: 1.5 });
    const kneelBow = k => ov(POSE.stand, { spine: [0.5 * k, 0, 0], neck: [0.3 * k, 0, 0], shL: [-0.3 * k, 0, 0.1], shR: [-0.3 * k, 0, -0.1], drop: -0.15 * k });
    const crowd = (t, base, face, o = {}) => PS.forEach((M, i) => { place(M, base.x + (i % 3 - 1) * 1.6 + (i > 2 ? 0.8 : 0), base.z + Math.floor(i / 3) * 1.8, face + (hash(i) - 0.5) * 0.4, 0); act(M, t + i, o.pose ? o.pose(i) : POSE.stand, o.face ? o.face(i) : { brow: 0.3 }); });
    const DG = () => { setD(0.0, false); const p = DZ.clone().add(V3(2.4, 0, 2.0)); place(DRO, p.x, p.z, Math.atan2(YZ.x - p.x, YZ.z - p.z), 0); };
    const lowWheel = () => { chY.updateMatrixWorld(true); const ws = chY.userData.wheels.map(x => x.getWorldPosition(V3(0, 0, 0))); const w = ws.reduce((a, b) => (b.z < a.z ? b : a)); w.y = 0; return w; };
    const wheelCam = (w) => { C.cam(w.clone().add(V3(1.1, 0.06, -3.6)), w.clone().add(V3(0, 0.22, 0)), { fov: 26, aper: 0.01 }); };

    const SH = {
      // 01 — ash settles where Ghatotkacha fell; morning reveals Drona's standard through the haze
      l01(t, u) { hideAll(); farAll(); look('haze', { c: DZ, exp: lerp(0.8, 1, u) }); scorch.visible = true; scorch.position.set(-6, 0.02, 2); setAsh(t, V3(-6, 0, 2), u); setD(t); act(DRO, t, POSE.stand, { brow: 0.3 });
        const k = ease(u); C.cam(V3(-6 + lerp(0, 2, k), lerp(0.5, 1.9, k), lerp(5, 8.5, k)), V3(lerp(-6, 0, k), lerp(0.1, 3.0, k), lerp(2, -4, k)), { fov: 38, aper: 0.004 });
        HUD(x => label(x, 'DAY 15', 540, 300, 34, '#f2d79a', sm(0.4, 0.55, u) * (1 - sm(0.88, 1, u)), 'EB Garamond', '600', 6)); },
      // 02 — Drona's progress told by the effect on nearby ranks; soldiers recognize their former teacher
      l02(t, u) { hideAll(); farAll(); look('day', { c: DZ }); setD(t); act(DRO, t, ov(POSE.stand, aimPose), { angry: 0.5 }); holdL(DRO, bowD); bursts.forEach((b, i) => { b.visible = u > i * 0.07; });
        if (u < 0.6) C.cam(DZ.clone().add(V3(2.6, 3.0, -3.8)), DZ.clone().add(V3(-0.4, 2.3, 4)), { fov: 40, shake: 0.004 }); else { crowd(t, V3(-1, 0, 12), PI, { face: i => ({ sad: 0.5, brow: 0.6, wide: 0.2 }) }); const h = headPos(PS[1]); C.cam(h.clone().add(V3(0.6, -0.1, -2.2)), h.clone().add(V3(0, -0.15, 0)), { fov: 34, aper: 0.006 }); } HUD(); },
      // 03 — Krishna's idea under narration; he watches Drona look toward his son
      l03(t, u) { hideAll(); farAll(); look('day', { c: AZ }); chA.position.copy(AZ); chA.rotation.y = PI / 2; chA.anim(t, 0); chA.stand(KRS, 0.7, 0, PI * 1.1); chA.stand(ARJ, -0.45, 0, PI * 0.9);
        act(KRS, t, ov(POSE.stand, { shR: [-1.0, 0, -0.2], elR: [-0.8, 0, 0], curlR: 0.5 }), { smile: 0.1, brow: 0.3, look: [0.3, 0] }); act(ARJ, t, POSE.stand, { brow: 0.5, sad: 0.3 });
        if (u < 0.55) KU.two(headPos(KRS), headPos(ARJ), { side: 1, fov: 34, dy: -0.2 }); else { setD(t, false); DG(); act(DRO, t, POSE.stand, { look: [-0.6, 0], sad: 0.2 }); const h = headPos(DRO); C.cam(h.clone().add(V3(1.0, 0, 1.6)), h.clone().add(V3(0, -0.05, 0)), { fov: 30, aper: 0.006 }); } HUD(); },
      // 04 — the named elephant in one wide; its bell falls quiet; Bhima turns back
      l04(t, u) { hideAll(); farAll(); look('day', { c: EZ }); ELE.visible = true; ELE.position.copy(EZ); ELE.rotation.y = -0.4; const fall = sm(0.45, 0.75, u); ELE.walk(t, 0.5 * (1 - fall), fall); ELE.userData.bell.rotation.z *= 1 - fall;
        const turn = sm(0.75, 0.95, u); place(BHM, EZ.x + 3.2, EZ.z + 2.2, -PI / 2 - 0.5 + turn * 2.2, 0); const sw = sm(0.3, 0.45, u) * (1 - sm(0.5, 0.6, u)); act(BHM, t, macePose(1 - sw * 1.2), { angry: 0.8 }); holdR(BHM, mace, -0.5 + sw * 1.4);
        C.cam(EZ.clone().add(V3(7, 3.2, 12)), EZ.clone().add(V3(1, 1.8, 0)), { fov: 40 }); HUD(x => label(x, '"ASHWATTHAMA" · the elephant', 540, 1180, 36, '#f2e2c0', sm(0.05, 0.15, u) * (1 - sm(0.4, 0.5, u)), 'EB Garamond', '600', 4)); },
      // 05 — BHIMA (Orus): the news called aloud; let it travel before Drona reacts
      l05(t, u) { hideAll(); farAll(); look('day', { c: EZ }); ELE.visible = true; ELE.position.copy(EZ); ELE.rotation.y = -0.4; ELE.walk(t, 0, 1); place(BHM, EZ.x + 3.2, EZ.z + 2.2, 1.0, 0);
        act(BHM, t, ov(macePose(0.5), { shL: [-1.6, 0, 0.6], elL: [-1.8, 0, 0], curlL: 0.3 }), { angry: 0.6, wide: 0.4 }, { talk: K.voice('bhima', t), energy: 0.7 }); holdR(BHM, mace, 0.3);
        if (u < 0.7) { const h = headPos(BHM); C.cam(h.clone().add(V3(1.6, -0.2, 1.4)), h.clone().add(V3(0, -0.15, 0)), { fov: 32, aper: 0.006 }); } else { setD(t, false); DG(); act(DRO, t, POSE.stand, { wide: 0.5 * sm(0.8, 0.9, u), brow: 0.6 }); holdL(DRO, bowD, [0.3, 0, 0]); const h = headPos(DRO); C.cam(h.clone().add(V3(1.8, 0.05, 1.0)), h.clone().add(V3(0, -0.05, 0)), { fov: 30, aper: 0.006 }); } HUD(); },
      // 06 — Drona searches for the one face he trusts: focus past Bhima to Yudhishthira; daylight beneath the wheel
      l06(t, u) { hideAll(); farAll(); look('day', { c: YZ }); setD(t, false); DG(); setY(t); act(DRO, t, POSE.stand, { brow: 0.6, sad: 0.2 }); act(YUD, t, POSE.stand, { sad: 0.3, brow: 0.3 }); place(BHM, YZ.x - 3.2, YZ.z - 2.2, PI * 0.8, 0); act(BHM, t, macePose(0.4), { brow: 0.3 }); holdR(BHM, mace, 0.3);
        if (u < 0.6) { const h = headPos(DRO); const tg = headPos(YUD); const k = sm(0.15, 0.5, u); C.cam(h.clone().add(V3(-0.6, 0.2, -1.4)), headPos(BHM).lerp(tg, k), { fov: lerp(30, 20, k), focus: k < 0.5 ? headPos(BHM) : tg, aper: 0.01 }); }
        else { const w = lowWheel(); wheelCam(w); } HUD(); },
      // 07 — firm declaration, then the whisper; the angle on Drona explains what he misses
      l07(t, u) { hideAll(); farAll(); look('day', { c: YZ }); setD(t, false); DG(); setY(t); const wh = sm(0.62, 0.7, u); act(YUD, t, ov(POSE.stand, { shR: [-1.0 * (1 - wh), 0, -0.2], elR: [-0.6, 0, 0] }), { sad: 0.3 + 0.4 * wh, brow: 0.4, close: 0.2 * wh });
        act(DRO, t, POSE.stand, { brow: 0.6, sad: 0.5 * sm(0.3, 0.5, u) }); holdL(DRO, bowD, [0.3, 0, 0]);
        if (u < 0.45) { const h = headPos(YUD); C.cam(h.clone().add(V3(-1.4, -0.2, -1.6)), h.clone().add(V3(0, -0.1, 0)), { fov: 30, aper: 0.006 }); } else { const h = headPos(DRO); C.cam(h.clone().add(V3(1.7, 0.05, 0.9)), h.clone().add(V3(0.1, -0.05, 0)), { fov: 28, aper: 0.008 }); } C.grade({ sat: lerp(1, 0.85, wh) }); HUD(); },
      // 08 — the low wheel: the gap vanishes, dust presses out, a pebble rolls free; hold, then faces
      l08(t, u) { hideAll(); farAll(); look('day', { c: YZ }); setD(t); const k = sm(0.15, 0.35, u); setY(t, 0.22 * (1 - ease(k))); act(YUD, t, POSE.stand, { sad: 0.5, brow: 0.5 });
        const w = lowWheel(); ring.visible = k > 0.8 && u < 0.7; ring.position.set(w.x, 0.03, w.z); ring.scale.setScalar(1 + 3 * sm(0.35, 0.6, u)); ring.material.opacity = 0.6 * (1 - sm(0.4, 0.7, u)); KU.dust(k > 0.9 && u < 0.6 ? 0.6 : 0, w, 0.6);
        pebble.visible = u > 0.33; const pr = sm(0.35, 0.65, u); pebble.position.set(w.x + 0.3 + 0.9 * pr, 0.03, w.z + 0.25 + 0.4 * pr); pebble.rotation.z = -pr * 30;
        if (u < 0.72) wheelCam(w); else { place(BHM, YZ.x + 3.4, YZ.z + 1.6, -PI / 2 - 0.3, 0); act(BHM, t, POSE.stand, { wide: 0.4, sad: 0.3 }); place(KRS, YZ.x + 4.6, YZ.z + 0.6, -PI / 2 + 0.2, 0); act(KRS, t, POSE.stand, { sad: 0.4, brow: 0.4 }); KU.two(headPos(BHM), headPos(KRS), { side: -1, fov: 34, dy: -0.2 }); } HUD(); },
      // 09 — Drona sets down his bow; soldiers move in the distance while he sits and closes his eyes
      l09(t, u) { hideAll(); farAll(); look('haze', { c: DZ }); setD(t, false); const k = sm(0.05, 0.4, u), sit = sm(0.45, 0.75, u); const sp = DZ.clone().add(V3(2.2, 0, 1.6));
        if (sit < 0.5) { place(DRO, sp.x, sp.z, -0.6, 0); act(DRO, t, kneelBow(k), { sad: 0.4 }); holdL(DRO, bowD, [1.2 * k, 0, 0.3]); if (k > 0.95) { bowD.position.set(sp.x + 0.5, 0.05, sp.z + 0.5); bowD.rotation.set(PI / 2, 0, 0.4); } }
        else { place(DRO, sp.x, sp.z, -0.6, -0.5 * sit); act(DRO, t, ov(POSE.crossleg, {}), { close: sm(0.75, 0.9, u) * 0.95 }); bowD.visible = true; bowD.position.set(sp.x + 0.5, 0.05, sp.z + 0.5); bowD.rotation.set(PI / 2, 0, 0.4); }
        crowd(t, V3(sp.x - 8, 0, sp.z - 9), 0.8, {}); C.cam(sp.clone().add(V3(2.6, 1.2, 3.4)), sp.clone().add(V3(-0.6, 0.6, 0)), { fov: 36, aper: 0.006 }); HUD(); },
      // 10 — Dhrishtadyumna enters; we stay on the abandoned bow and the witnesses' reaction
      l10(t, u) { hideAll(); farAll(); look('haze', { c: DZ }); const sp = DZ.clone().add(V3(2.2, 0, 1.6)); bowD.visible = true; bowD.position.set(sp.x + 0.5, 0.05, sp.z + 0.5); bowD.rotation.set(PI / 2, 0, 0.4);
        if (u < 0.4) { place(DRO, sp.x, sp.z, -0.6, -0.5); act(DRO, t, ov(POSE.crossleg, {}), { close: 0.95 }); const k = sm(0, 0.4, u); place(DHR, sp.x + lerp(-7, -1.6, k), sp.z + lerp(-2, 0.2, k), PI / 2, 0); act(DHR, t, ov(POSE.stand, { shR: [-0.9, 0, -0.3], elR: [-0.6, 0, 0], curlR: 1.5 }), { angry: 0.8 }); if (k < 1) C.mocap(DHR, 'q_walk_loop', t, { loop: 'wrap' }); holdR(DHR, sword, -0.4);
          C.cam(sp.clone().add(V3(-2.0, 1.5, 9)), sp.clone().add(V3(-1.6, 1.0, 0)), { fov: 40 }); HUD(x => label(x, 'DHRISHTADYUMNA', 540, 1180, 40, '#f2e2c0', sm(0.04, 0.12, u) * (1 - sm(0.32, 0.4, u)), 'EB Garamond', '600', 4)); }
        else if (u < 0.75) { C.cam(bowD.position.clone().add(V3(0.6, 0.35, 0.9)), bowD.position.clone().add(V3(0, 0.05, 0)), { fov: 30, aper: 0.03 }); HUD(); }
        else { place(ARJ, sp.x + 4, sp.z + 5, PI + 0.6, 0); act(ARJ, t, ov(POSE.stand, { shR: [-1.6, 0, -0.2], elR: [-0.2, 0, 0], curlR: 0.1 }), { wide: 0.6, brow: 0.8, sad: 0.4 }); place(YUD, sp.x + 5.2, sp.z + 5.6, PI + 0.5, 0); act(YUD, t, POSE.stand, { sad: 0.8, close: 0.3 });
          KU.two(headPos(ARJ), headPos(YUD), { side: 1, fov: 34, dy: -0.2 }); HUD(); } },
      // 11 — Ashwatthama arrives in a separate shot; he recognizes the bow before we see his face
      l11(t, u) { hideAll(); farAll(); look('haze', { c: DZ, exp: 0.9 }); const sp = DZ.clone().add(V3(2.2, 0, 1.6)); bowD.visible = true; bowD.position.set(sp.x + 0.5, 0.05, sp.z + 0.5); bowD.rotation.set(PI / 2, 0, 0.4);
        const k = sm(0, 0.4, u); place(ASH, sp.x + 0.5 + lerp(-5, -0.9, k), sp.z + 0.5 - 0.2, PI / 2, 0); act(ASH, t, POSE.stand, { angry: 0.9 * sm(0.55, 0.75, u), sad: 0.4, brow: 0.6 }); if (k < 1) C.mocap(ASH, 'q_walk_loop', t, { loop: 'wrap' });
        if (u < 0.55) C.cam(bowD.position.clone().add(V3(0.9, 0.5, 1.4)), bowD.position.clone().add(V3(-0.6, 0.3, 0)), { fov: 34, aper: 0.01 }); else { const h = headPos(ASH); C.cam(h.clone().add(V3(1.4, -0.1, 0.5)), h.clone().add(V3(0, -0.05, 0)), { fov: 30, aper: 0.006 }); KU.lights[0].intensity = 4; KU.lights[0].color.set(0xff7a3a); KU.lights[0].position.copy(h).add(V3(0.6, -0.6, 0.6)); } HUD(); },
      // 12 — the Narayanastra overhead: its light over upturned faces, then the scale of the sky once
      l12(t, u) { hideAll(); farAll(); look('dusk', { c: V3(0, 0, 5), exp: 1.1 }); const b = sm(0, 0.6, u); setWpn(t, b); KU.lights[0].intensity = 10 * b; KU.lights[0].color.set(0xff8a3a); KU.lights[0].position.set(0, 9, 3); KU.lights[0].distance = 40;
        crowd(t, V3(0, 0, 5), 0, { pose: i => POSE.stand, face: i => ({ wide: 0.6, brow: 0.7 }) }); PS.forEach(M => { if (M.B && M.B.head) M.B.head.rotation.x -= 0.5; });
        if (u < 0.6) { const h = headPos(PS[1]); C.cam(h.clone().add(V3(0.5, -0.4, 2.0)), h.clone().add(V3(0, 0.25, 0)), { fov: 34, aper: 0.006 }); } else { skyGlow.visible = true; skyGlow.position.set(0, 45, 40); skyGlow.scale.setScalar(50); C.cam(V3(6, 2, -9), V3(0, 18, 18), { fov: 55 }); } HUD(); },
      // 13 — KRISHNA (Charon): two clear orders over the storm; the nearest warrior opens his hand
      l13(t, u) { hideAll(); farAll(); look('dusk', { c: V3(0, 0, 5), exp: 1.1 }); setWpn(t, 1); KU.lights[0].intensity = 9; KU.lights[0].color.set(0xff8a3a); KU.lights[0].position.set(0, 9, 3); KU.lights[0].distance = 40;
        place(KRS, 0, 2.5, 0, 0); crowd(t, V3(0, 0, 5), PI, { face: i => ({ wide: 0.5, brow: 0.6 }) }); act(KRS, t, ov(POSE.stand, { shR: [-2.4, 0, -0.4], elR: [-0.2, 0, 0], curlR: 0.1, shL: [-0.8, 0, 0.6], elL: [-0.3, 0, 0], curlL: 0.1 }), { brow: 0.4 }, { talk: K.voice('krishna', t), energy: 0.6 });
        if (u < 0.65) { const h = headPos(KRS); C.cam(h.clone().add(V3(0.5, -0.35, 2.4)), h.clone().add(V3(0, 0.1, 0)), { fov: 32, aper: 0.006 }); }
        else { PS.forEach(M => { M.root.visible = false; }); place(PS[0], 1.8, 5.5, PI + 0.4, 0); const op = sm(0.75, 0.85, u); act(PS[0], t, ov(POSE.stand, { shR: [-0.6, 0, -0.2], elR: [-0.4, 0, 0], curlR: 1.5 * (1 - op) }), { brow: 0.4 }); PS[0].root.updateMatrixWorld(true); const hp = PS[0].B.hand_r.getWorldPosition(V3(0, 0, 0));
          sword.visible = true; sword.position.set(hp.x, lerp(hp.y, 0.02, sm(0.8, 0.95, u)), hp.z); sword.rotation.set(sm(0.85, 0.95, u) * PI / 2, 0, 0); C.cam(hp.clone().add(V3(1.3, 0.4, -1.9)), hp.clone().add(V3(0, -0.35, 0)), { fov: 36, aper: 0.008 }); } HUD(); },
      // 14 — surrender ripples from foreground to far ranks; metal settles; the sky goes quiet in the same order
      l14(t, u) { hideAll(); farAll(); look('dusk', { c: V3(0, 0, 5), exp: lerp(1.1, 1.0, u) }); const q = sm(0.05, 0.9, u) * 1.6; setWpn(t, 1, q, V3(0, 0, 5)); KU.lights[0].intensity = 9 * (1 - sm(0.3, 0.9, u)); KU.lights[0].color.set(0xff8a3a); KU.lights[0].position.set(0, 9, 3); KU.lights[0].distance = 40;
        crowd(t, V3(0, 0, 5), 0, { pose: i => kneelBow(sm(0.05 + i * 0.08, 0.2 + i * 0.08, u)), face: i => ({ close: 0.6, sad: 0.3 }) }); sword.visible = true; sword.position.set(1.9, 0.02, 4.0); sword.rotation.set(PI / 2, 0, 0.3);
        C.cam(V3(3.0, 1.6 + 3.5 * ease(u), -4 - 6 * ease(u)), V3(0, 1.2 + 5 * ease(u), 8), { fov: 46 }); HUD(); },
      // 15 — one abandoned weapon under the CTA; the silence continues
      l15(t, u) { hideAll(); farAll(); look('dusk', { c: V3(0, 0, 5) }); sword.visible = true; sword.position.set(1.9, 0.02, 4.0); sword.rotation.set(PI / 2, 0, 0.3); C.cam(V3(2.4, 0.35, 4.8), V3(1.9, 0.05, 4.1), { fov: 32, aper: 0.02 }); const a = eo(clamp(u * 3));
        C.HUD = x => { PART(x); label(x, 'Mahabharata · Drona Parva · Drona-vadha', 540, 300, 28, '#f2e2c0', a * 0.85, 'EB Garamond', '500', 1, true); label(x, '#kurukshetra18days', 540, 1640, 26, '#f2e2c0', a * 0.6, 'EB Garamond', '600', 2); }; },
    };
    const SRC = { l02: 'DRONA PARVA' };
    const SFX = [['wind', 0.2, 0.4], ['fire', Bt('l02'), 0.6], ['boom', Bt('l02') + 1, 0.4], ['crowd', Bt('l02') + 2.5, 0.3], ['elephant', Bt('l04') + 0.3, 0.6], ['thud', Bt('l04') + 2.2, 0.7], ['crowd', Bt('l05') + 1.6, 0.4],
      ['wind', Bt('l07') + 3.3, 0.3], ['thud', Bt('l08') + 1.2, 0.5], ['drop', Bt('l09') + 0.8, 0.4], ['wind', Bt('l09'), 0.3], ['sword', Bt('l10') + 1.2, 0.4], ['riser', Bt('l12'), 0.6], ['fire', Bt('l12') + 1, 0.6], ['thunder', Bt('l12') + 3, 0.5],
      ['drop', Bt('l13') + 2.6, 0.5], ['swell', Bt('l14') + 2, 0.4], ['wind', Bt('l15'), 0.3]];
    const R = C.finish({ SH, SRC, SFX, onFrame: t => { KU.update(t); } });
    return Object.assign(R, KU.caps);
  },
};
