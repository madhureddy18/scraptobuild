// Kurukshetra 18 Days · PART 03 — The bed of arrows (Night 9, Day 10). CINEMA_KIT + KURU_SERIES + MOCAP walks + Rhubarb lips (Bhishma).
// FILM: the brothers ask Bhishma how to defeat him and he tells them, so on Day 10 Shikhandi rides in front of Arjuna and Bhishma lowers his bow.
// CHANGE: he falls but never touches the earth — a bed of arrows holds him for fifty-eight nights.
window.SCENE = {
  assets: ['assets/myth/bhishma.glb', 'assets/myth/arjuna.glb', 'assets/myth/krishna.glb', 'assets/myth/bhima.glb', 'assets/myth/yudhishthira.glb', 'assets/myth/nakula.glb', 'assets/myth/sahadeva.glb', 'assets/myth/shikhandi.glb',
    'assets/myth/amba.glb', 'assets/myth/duryodhana.glb', 'assets/myth/drona.glb', 'assets/myth/psoldier.glb'],
  images: ['assets/paint/kv_day.jpg', 'assets/paint/kv_gold.jpg', 'assets/paint/as_night.jpg', 'assets/paint/pk_dusk.jpg', 'assets/paint/as_dawn.jpg'], setup: { bg: 0x000000, fog: null, fov: 35, bloom: null }, lines: window.STB_LINES,
  build(K, T) {
    const C = window.CINEMA(K, T); const KU = window.KURU(C, K);
    const { THREE, S, PI, TAU, clamp, lerp, ease, eo, hash, rng, V3, Bt, Et, mat, GOLD, GOLD2, gltfChar, life, POSE, mixP, place, headPos, label, tube, softTex } = C;
    const { sm, ov, act, walk, look } = KU;
    const ch = (n, s) => gltfChar('assets/myth/' + n + '.glb', { seed: s });
    const BHS = ch('bhishma', 7.7), ARJ = ch('arjuna', 3.3), KRS = ch('krishna', 6.6), BHM = ch('bhima', 2.2), YUD = ch('yudhishthira', 1.1), NAK = ch('nakula', 4.4), SAH = ch('sahadeva', 5.5), SHK = ch('shikhandi', 2.7), AMB = ch('amba', 3.1),
      DUR = ch('duryodhana', 8.1), DRO = ch('drona', 8.8), PS = ch('psoldier', 4.1);
    C.adorn(BHS, { haar: 1, pearls: true, keyura: true, kankana: true, belt: true }); C.adorn(ARJ, C.ADORN.warrior); C.adorn(KRS, C.ADORN.krishna); C.adorn(BHM, C.ADORN.warrior); C.adorn(YUD, C.ADORN.king); C.adorn(NAK, { haar: 1, keyura: true }); C.adorn(SAH, { haar: 1, keyura: true });
    C.adorn(SHK, C.ADORN.warrior); C.adorn(AMB, { haar: 1, kankana: true, kundala: 'gold' }); C.adorn(DUR, C.ADORN.king); C.adorn(DRO, C.ADORN.sage);
    const ALL = [BHS, ARJ, KRS, BHM, YUD, NAK, SAH, SHK, AMB, DUR, DRO, PS]; const hideAll = () => ALL.forEach(M => { M.root.visible = false; });
    const chA = KU.chariot({ flag: 'monkey', rail: 'gold', canopy: 0xe8b830, base: '#1a3a8a', acc: '#f2c24a', cloth: 0x2a5ac0 }), chB = KU.chariot({ flag: 'white', canopy: 0xf2eee0, base: '#e8e0c8', acc: '#d8a020', cloth: 0xf2eee0 });
    const TENT = KU.btent.position.clone(); const IN = TENT.clone();   // tent interior centre
    // interior: cot, lamp on a stand, rugs
    const cot = new THREE.Group(); { const b = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.12, 2.0), mat(0x6a4a2a)); b.position.y = 0.42; cot.add(b); const pad = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.1, 1.9), mat(0xe8dcc0, { roughness: 0.9 })); pad.position.y = 0.52; cot.add(pad);
      for (const [x, z] of [[0.45, 0.9], [-0.45, 0.9], [0.45, -0.9], [-0.45, -0.9]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.42, 6), mat(0x4a2a10)); l.position.set(x, 0.21, z); cot.add(l); } cot.position.set(IN.x - 1.0, 0, IN.z - 0.6); cot.rotation.y = PI / 2; S.add(cot); }
    const rug = new THREE.Mesh(new THREE.CircleGeometry(3.3, 40), mat(0x7a2a1a, { roughness: 1 })); rug.rotation.x = -PI / 2; rug.position.set(IN.x, 0.02, IN.z); S.add(rug);
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.08, 1.0, 8), GOLD2); stand.position.set(IN.x - 0.5, 0.5, IN.z - 1.7); S.add(stand); const lamp = KU.lamp(null, 1.8); lamp.position.set(IN.x - 0.5, 1.0, IN.z - 1.7);
    // the arrow bed: a field of shafts under a lying Bhishma, a strip of light between him and the earth, the three-arrow pillow
    const BED = V3(-2, 0, -3); const bedArrows = new THREE.Group(); S.add(bedArrows); C.hideable(bedArrows);
    { const r = rng(5); for (let i = 0; i < 70; i++) { const a = KU.arrow(0.85); const x = (r() - 0.5) * 0.55, z = -0.85 + r() * 1.8; a.position.set(BED.x + x, 0.32, BED.z + z); a.rotation.set((r() - 0.5) * 0.5, r() * TAU, (r() - 0.5) * 0.5); bedArrows.add(a); }
      for (let i = 0; i < 16; i++) { const a = KU.arrow(0.9); a.position.set(BED.x + (r() - 0.5) * 0.4, 0.85, BED.z - 0.7 + r() * 1.5); a.rotation.set((r() - 0.5) * 0.6, r() * TAU, (r() - 0.5) * 0.6); bedArrows.add(a); } }
    const pillow = new THREE.Group(); for (let i = 0; i < 3; i++) { const a = KU.arrow(1.2); a.rotation.set(0.6 * (i - 1), 0, 0.15); a.position.set(0, 0, (i - 1) * 0.05); pillow.add(a); } S.add(pillow); C.hideable(pillow);
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 1.9), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.9, 1.3), transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false })); strip.rotation.x = -PI / 2; strip.position.set(BED.x, 0.05, BED.z); S.add(strip); C.hideable(strip);
    const cloth = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.4, 8, 10), mat(0xf6f2ea, { side: THREE.DoubleSide, roughness: 0.85 })); S.add(cloth); C.hideable(cloth); const cbase = cloth.geometry.attributes.position.array.slice();
    const waveCloth = (t, amp) => { const p = cloth.geometry.attributes.position; for (let k = 0; k < p.count; k++) { const x0 = cbase[k * 3], y0 = cbase[k * 3 + 1]; p.setZ(k, Math.sin(x0 * 5 + y0 * 3 - t * 4) * amp * (0.7 - y0) ); } p.needsUpdate = true; };
    const bowOf = () => { const g = new THREE.Group(); const P2 = []; for (let i = 0; i <= 20; i++) { const a = -0.62 + 1.24 * i / 20; P2.push(V3(0, Math.sin(a) * 0.95, -(1 - Math.cos(a)) * 0.45)); } g.add(new THREE.Mesh(tube(P2, u => 0.022 * (1.2 - Math.abs(u - 0.5)), 8, 40), mat(0x6a3a1a))); S.add(g); C.hideable(g); return g; };
    const bowA = bowOf(), bowB = bowOf();
    const holdBow = (M, b, down = 0) => { M.root.updateMatrixWorld(true); const hp = M.B.hand_l.getWorldPosition(V3(0, 0, 0)); b.visible = true; b.position.copy(hp); b.rotation.set(down * 1.2, M.root.rotation.y + PI, down * 0.3); };
    const aimPose = { shL: [-1.5, 0.15, 0.1], elL: [0, 0, 0], curlL: 1.2, shR: [-1.45, -0.35, -0.2], elR: [-2.1, 0, 0], curlR: 0.9, chest: [0, 0.25, 0], neck: [0, -0.25, 0] };
    const volley = []; { const r = rng(77); for (let i = 0; i < 50; i++) { const a = KU.arrow(1.4); S.add(a); C.hideable(a); volley.push({ a, x: (r() - 0.5) * 1.5, ph: r(), h: 1 + r() * 2 }); } }
    const updVolley = (t, from, to, on) => volley.forEach(v => { if (!on) { v.a.visible = false; return; } v.a.visible = true; const u = (t * 0.9 + v.ph) % 1; const p = from.clone().lerp(to, u); p.x += v.x; p.y += v.h * 4 * u * (1 - u);
      const d = to.clone().sub(from); d.y = v.h * 4 * (1 - 2 * u) / 1; v.a.position.copy(p); v.a.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); });
    const lie = (M, t, face = {}, tilt = 0) => { place(M, BED.x, BED.z - 0.85, 0, 0); M.apply(life(M, t, ov(POSE.stand, { face, neck: [0, 0, -tilt * 0.6], head: [0, 0, -tilt * 0.3], shL: [0.1, 0, 0.3], shR: [0.1, 0, -0.3] }), { energy: 0.08 }), t);
      M.root.rotation.set(-PI / 2, 0, 0); M.root.position.set(BED.x, 0.7, BED.z + 0.95); };
    const PART = KU.partHUD(3); const HUD = () => { C.HUD = x => PART(x); };
    const camIn = (p, l, o = {}) => C.cam(p, l, Object.assign({ fov: 36, aper: 0.006 }, o));
    const tentLight = (k = 1) => { KU.lights[0].intensity = 7 * k; KU.lights[0].position.copy(lamp.position).add(V3(0, 0.3, 0)); KU.lights[0].color.set(0xffa050); KU.lights[1].intensity = 2; KU.lights[1].position.copy(IN).add(V3(1.5, 2.5, 1.5)); KU.lights[1].color.set(0xffc890); };

    const SH = {
      // 01 — recap: Bhishma's lit tent in the distance; the brothers' hands enter frame, empty
      l01(t, u) { hideAll(); look('night', { c: TENT }); KU.lights[1].intensity = 12; KU.lights[1].position.copy(TENT).add(V3(0, 2, 4)); place(YUD, TENT.x + 0.4, TENT.z + 16, PI, 0); place(BHM, TENT.x - 0.7, TENT.z + 16.4, PI, 0);
        act(YUD, t, ov(POSE.stand, { shR: [-0.5 * sm(0.3, 0.8, u), 0, -0.2], elR: [-0.6, 0, 0], curlR: 0.1 }), { sad: 0.3 }); act(BHM, t, ov(POSE.stand, { shL: [-0.5 * sm(0.4, 0.9, u), 0, 0.2], elL: [-0.6, 0, 0], curlL: 0.1 }), { sad: 0.3 });
        C.cam(TENT.clone().add(V3(0.0, 1.55, 17.6)), TENT.clone().add(V3(0, 1.4, 0)), { fov: 32, aper: 0.006 }); HUD(); },
      // 02 — the unarmed group follows Krishna into the tent; the flap settles and shuts out the wind
      l02(t, u, s) { hideAll(); look('night', { c: TENT }); KU.lights[1].intensity = 12; KU.lights[1].position.copy(TENT).add(V3(0, 2, 4)); const D = s.t1 - s.t0;
        [[KRS, 0], [YUD, 0.5], [ARJ, 1.0], [BHM, 1.4], [NAK, 1.8], [SAH, 2.1]].forEach(([M, d], i) => { walk(M, t, V3(TENT.x + (i % 2 ? 0.4 : -0.4), 0, TENT.z + 12), V3(TENT.x, 0, TENT.z + 3.2), s.t0 + d * 0.6, s.t0 + d * 0.6 + D * 0.6, 'q_walk_formal_loop', POSE.stand, { sad: 0.2 });
          if (M.root.position.z < TENT.z + 3.4) M.root.visible = false; });
        const flap = KU.btent.userData.flap; flap.rotation.y = -0.9 * (1 - sm(0.8, 1.0, u)) + Math.sin(t * 7) * 0.05 * (1 - sm(0.9, 1, u));
        C.cam(TENT.clone().add(V3(2.6, 1.5, 9.5)), TENT.clone().add(V3(0, 1.3, 2.5)), { fov: 36 }); HUD(); },
      // 03 — inside: Yudhishthira kneels to bring his eyes level with his grandfather; the effort of the question
      l03(t, u) { hideAll(); look('tent', { c: IN }); tentLight(); KU.btent.userData.flap.rotation.y = 0; cot.updateMatrixWorld(true); place(BHS, IN.x - 1.0, IN.z - 0.6, PI / 2, 0); act(BHS, t, ov(POSE.sit, { drop: -0.35 }), { brow: 0.2 });
        place(YUD, IN.x + 0.35, IN.z - 0.6, -PI / 2, 0); const k = sm(0.05, 0.5, u); act(YUD, t, mixP(POSE.stand, ov(POSE.stand, { hipL: [-1.6, 0, 0.12], hipR: [-0.2, 0, -0.12], knL: [1.9, 0, 0], knR: [2.4, 0, 0], drop: -0.62, spine: [0.15, 0, 0], shL: [-0.5, 0, 0.12], shR: [-0.5, 0, -0.12], elL: [-0.7, 0, -1.43], elR: [-0.7, 0, 1.43], wrL: [0, -1.35, 0], wrR: [0, 1.35, 0], curlL: 0.05, curlR: 0.05 }), k), { sad: 0.4, brow: 0.5 * sm(0.5, 0.9, u) });
        [[KRS, 2.0, -2.0], [ARJ, 2.4, -1.2], [BHM, 2.2, 0.4]].forEach(([M, x, z]) => { place(M, IN.x + x, IN.z + z, -PI / 2 + 0.2, 0); act(M, t, POSE.stand, { sad: 0.2 }); });
        if (u < 0.5) camIn(IN.clone().add(V3(0.6, 1.35, 2.3)), IN.clone().add(V3(-0.35, 0.95, -0.6)), { fov: 40 }); else { const h = headPos(YUD); camIn(h.clone().add(V3(-0.25, 0.0, 1.1)), h.clone().add(V3(0, -0.04, 0)), { fov: 30, aper: 0.01 }); } HUD(); },
      // 04 — Bhishma turns the wick up and looks straight at him; his willingness changes the mood
      l04(t, u) { hideAll(); look('tent', { c: IN }); const up = sm(0.15, 0.45, u); tentLight(0.6 + up * 0.9); lamp.userData.f.scale.setScalar(1 + up * 0.8); lamp.userData.gl.scale.setScalar(0.9 + up * 0.8);
        place(BHS, IN.x - 1.0, IN.z - 0.6, PI / 2, 0); act(BHS, t, ov(POSE.sit, { drop: -0.35, shR: [-0.9 * (1 - sm(0.45, 0.7, u)), 0.3, -0.3], elR: [-0.9, 0, 0] }), { brow: 0.3 * sm(0.5, 0.8, u), smile: 0.1 * sm(0.6, 1, u), look: [0.2, 0] });
        place(YUD, IN.x + 0.35, IN.z - 0.6, -PI / 2, 0); act(YUD, t, ov(POSE.stand, { hipL: [-1.6, 0, 0.12], hipR: [-0.2, 0, -0.12], knL: [1.9, 0, 0], knR: [2.4, 0, 0], drop: -0.62 }), { sad: 0.3 });
        if (u < 0.45) camIn(lamp.position.clone().add(V3(0.55, 0.15, 0.45)), lamp.position.clone().add(V3(0, 0.05, 0)), { fov: 32, aper: 0.03 }); else { const h = headPos(BHS); camIn(h.clone().add(V3(1.1, 0.02, 0.55)), h.clone().add(V3(0, -0.04, 0)), { fov: 30, aper: 0.01 }); } HUD(); },
      // 05 — BHISHMA (Sadaltager): the vow, in a steady profile
      l05(t, u) { hideAll(); look('tent', { c: IN }); tentLight(1.4); lamp.userData.f.scale.setScalar(1.8); place(BHS, IN.x - 1.0, IN.z - 0.6, PI / 2, 0); act(BHS, t, ov(POSE.sit, { drop: -0.35 }), { brow: 0.2, look: [0.1, 0] }, { talk: K.voice('bhishma', t), energy: 0.2 });
        const h = headPos(BHS); camIn(h.clone().add(V3(0.1, 0.0, 1.2)), h.clone().add(V3(0.12, -0.04, 0)), { fov: 30, aper: 0.01 }); HUD(); },
      // 06 — Shikhandi, a composed warrior; a brief match to Amba's eyes; back to Shikhandi
      l06(t, u) { hideAll(); look('dawn', { c: V3(0, 0, 10) }); const amba = u > 0.42 && u < 0.62;
        if (!amba) { place(SHK, 0, 10, PI, 0); act(SHK, t, ov(POSE.stand, { shL: [-0.35, 0, 0.18], elL: [-0.9, 0, 0], curlL: 1.2 }), { brow: 0.1 }); holdBow(SHK, bowA); const h = headPos(SHK); C.cam(h.clone().add(V3(0.2, -0.05, -1.25)), h.clone().add(V3(0, -0.06, 0)), { fov: 30, aper: 0.01 }); C.grade({ sat: 1 }); }
        else { bowA.visible = false; place(AMB, 0, 10, PI, 0); act(AMB, t, POSE.stand, { sad: 0.5, angry: 0.3 }); const h = headPos(AMB); C.cam(h.clone().add(V3(0.04, 0.03, -0.42)), h.clone().add(V3(0, 0.03, 0)), { fov: 26, aper: 0.02 }); C.grade({ sat: 0.6, gain: [1.05, 0.98, 0.95] }); } HUD(); },
      // 07 — Day 10: along the rail: Shikhandi in front, Arjuna behind; both faces in one shot
      l07(t, u) { hideAll(); look('day'); chA.position.set(-1, 0, 7); chA.rotation.y = PI / 2; chA.anim(t, 0.5); chA.stand(SHK, 0.25, 0.2, PI); chA.stand(ARJ, -0.6, -0.1, PI); chA.stand(KRS, 0.85, -0.25, PI);
        act(SHK, t, ov(POSE.stand, aimPose), { angry: 0.3 }); holdBow(SHK, bowA); act(ARJ, t, ov(POSE.stand, aimPose), { angry: 0.4, sad: 0.2 }); holdBow(ARJ, bowB); act(KRS, t, ov(POSE.stand, { shL: [-0.9, 0, 0.15], shR: [-0.9, 0, -0.15], elL: [-0.5, 0, 0], elR: [-0.5, 0, 0], curlL: 1.3, curlR: 1.3 }), {});
        const k = ease(u); KU.two(headPos(SHK), headPos(ARJ), { side: -1, fov: 34, up: 0.1, dy: -0.2, yaw: lerp(0.35, 0.05, k) }); C.HUD = x => { PART(x); label(x, 'DAY 10', 540, 260, 30, '#f2d79a', sm(0.02, 0.15, u) * (1 - sm(0.7, 0.85, u)), 'EB Garamond', '600', 6); }; },
      // 08 — Bhishma's eyeline: he sees Shikhandi and lowers his bow; Arjuna's arrows fall like rain; positions stay consistent
      l08(t, u) { hideAll(); look('haze'); chA.position.set(-1, 0, 7); chA.rotation.y = PI / 2; chA.anim(t, 0); chA.stand(SHK, 0.25, 0.2, PI); chA.stand(ARJ, -0.6, -0.1, PI); act(SHK, t, ov(POSE.stand, aimPose), {}); holdBow(SHK, bowA); act(ARJ, t, ov(POSE.stand, aimPose), { angry: 0.3 }); holdBow(ARJ, bowB);
        chB.position.set(1, 0, -7); chB.rotation.y = -PI / 2; chB.anim(t + 1, 0); chB.stand(BHS, -0.45, 0, 0); const k = sm(0.15, 0.45, u); act(BHS, t, mixP(ov(POSE.stand, aimPose), POSE.stand, k), { brow: 0.4 * k, sad: 0.3 * k }); KU.dust(0.4, V3(0, 0, 0), 0.8);
        const on = u > 0.45; updVolley(t, headPos(ARJ).add(V3(0, 0.2, -0.5)), headPos(BHS).add(V3(0, -0.4, 0)), on);
        if (u < 0.45) { const h = headPos(BHS); C.cam(h.clone().add(V3(0.5, -0.05, 1.3)), h.clone().add(V3(0, -0.15, 0)), { fov: 32, aper: 0.008 }); } else KU.two(headPos(ARJ), headPos(BHS), { side: 1, fov: 44, up: 0.6, dy: -0.6, shake: 0.01 }); HUD(); },
      // 09 — BHISHMA (Sadaltager): "these are not Shikhandi's arrows — these are my Arjuna's"; a small breath before the name
      l09(t, u) { hideAll(); look('haze'); chB.position.set(1, 0, -7); chB.rotation.y = -PI / 2; chB.anim(t, 0); chB.stand(BHS, -0.45, 0, 0); act(BHS, t, ov(POSE.stand, { spine: [0.1, 0, 0] }), { sad: 0.4, smile: 0.25 * sm(0.5, 0.8, u), brow: 0.3 }, { talk: K.voice('bhishma', t), energy: 0.2 });
        updVolley(t, V3(-1, 3, 6), headPos(BHS).add(V3(0, -0.4, 0)), true); const h = headPos(BHS); C.cam(h.clone().add(V3(-0.3, -0.05, 1.2)), h.clone().add(V3(0, -0.05, 0)), { fov: 30, aper: 0.01 }); HUD(); },
      // 10 — sunset: his hand leaves the rail; the white cloth descends in slow motion
      l10(t, u) { hideAll(); look('gold', { sunR: 3 }); updVolley(t, 0, 0, false); chB.position.set(1, 0, -7); chB.rotation.y = -PI / 2; chB.anim(t, 0); chB.stand(BHS, -0.45, 0, 0); const k = sm(0.1, 0.4, u);
        act(BHS, t, ov(POSE.stand, { shR: [-0.6 * (1 - k), 0, -0.3], elR: [-0.6, 0, 0], curlR: 1 - k, spine: [-0.2 * k, 0, 0] }), { close: 0.4 * k, sad: 0.4 });
        if (u < 0.45) { const h = headPos(BHS); C.cam(h.clone().add(V3(0.7, -0.55, 1.6)), h.clone().add(V3(0, -0.6, 0)), { fov: 34, aper: 0.01 }); }
        else { cloth.visible = true; cloth.scale.setScalar(1); const kc = sm(0.45, 1, u); cloth.position.set(1.5, lerp(2.6, 0.4, kc), -5.6 + kc * 0.4); cloth.rotation.set(-0.3 - kc * 1.0, 0.4 + kc * 0.6, Math.sin(t * 2) * 0.3); waveCloth(t, 0.12); C.cam(V3(3.2, 1.6, -3.2), cloth.position.clone(), { fov: 36, aper: 0.01 }); } HUD(); },
      // 11 — the miracle at ground level: a strip of light between his body and the earth; the arrows became his bed
      l11(t, u) { hideAll(); chB.position.set(40, 0, -40); chA.position.set(-40, 0, 40); look('gold', { sunR: 3, exp: 0.95 }); cloth.visible = false; bedArrows.visible = true; lie(BHS, t, { close: 0.3, sad: 0.2 }); strip.visible = true; strip.material.opacity = 0.35 + 0.15 * Math.sin(t * 2);
        [PS].forEach(M => { place(M, BED.x + 2.5, BED.z + 1.5, -PI / 2 - 0.4, 0); act(M, t, POSE.stand, { wide: 0.5, brow: 0.6 }); });
        const k = ease(u); C.cam(V3(BED.x + lerp(2.8, 2.3, k), 0.3, BED.z + 0.4), V3(BED.x, 0.45, BED.z), { fov: 36, aper: 0.006 }); C.grade({ bloom: 0.45, bloomT: 1.2 }); HUD(); },
      // 12 — his head tilts; Arjuna notices; three arrows become a pillow; the head comes to rest
      l12(t, u) { hideAll(); chB.position.set(40, 0, -40); chA.position.set(-40, 0, 40); look('gold', { sunR: 3 }); bedArrows.visible = true; strip.visible = true; const tilt = sm(0.0, 0.35, u) * (1 - sm(0.7, 0.95, u)); lie(BHS, t, { close: 0.4, sad: 0.3 }, tilt);
        place(ARJ, BED.x + 1.0, BED.z - 2.4, -0.35, 0); act(ARJ, t, ov(POSE.stand, { shR: [-1.5 * sm(0.35, 0.55, u), 0.2, -0.3], elR: [-0.6, 0, 0] }), { sad: 0.6, brow: 0.6 }); holdBow(ARJ, bowB);
        pillow.visible = u > 0.55; pillow.position.set(BED.x, 0.55 + 0.25 * (1 - sm(0.55, 0.7, u)), BED.z - 0.75); pillow.rotation.set(0, 0, 0);
        if (u < 0.35) { const h = headPos(BHS); C.cam(h.clone().add(V3(1.2, 0.45, -0.3)), h, { fov: 32, aper: 0.01 }); } else if (u < 0.55) { const h = headPos(ARJ); C.cam(h.clone().add(V3(-0.6, -0.1, 1.2)), h.clone().add(V3(0, -0.06, 0)), { fov: 30, aper: 0.01 }); }
        else { const h = headPos(BHS); C.cam(h.clone().add(V3(1.3, 0.35, -0.45)), h.clone().add(V3(0, -0.1, 0)), { fov: 34, aper: 0.008 }); } HUD(); },
      // 13 — a reflection of the sky moves across his open eye; the watchers wait; his breathing stays perceptible
      l13(t, u) { hideAll(); chB.position.set(40, 0, -40); chA.position.set(-40, 0, 40); look('gold', { sunR: 3 }); bedArrows.visible = pillow.visible = strip.visible = true; pillow.position.set(BED.x, 0.55, BED.z - 0.75); lie(BHS, t, { close: 0, sad: 0.2, look: [Math.sin(t * 0.4) * 0.2, 0.3] });
        BHS.root.position.y += Math.sin(t * 1.6) * 0.004; [[YUD, 1.3, -1.2], [KRS, -1.3, -1.6], [DUR, 1.6, 0.8], [DRO, -1.5, 0.6]].forEach(([M, x, z]) => { place(M, BED.x + x, BED.z + z, Math.atan2(-x, -z), 0); act(M, t, POSE.stand, { sad: 0.5 }); });
        if (u < 0.55) { const h = headPos(BHS); C.cam(h.clone().add(V3(0.08, 0.5, -0.12)), h.clone().add(V3(0, 0.12, -0.05)), { fov: 24, aper: 0.02 }); } else C.cam(V3(BED.x + 3.6, 2.2, BED.z + 3.2), V3(BED.x, 0.7, BED.z - 0.4), { fov: 38 }); HUD(); },
      // 14 — fifty-eight nights in one locked view: light phases and changing watchers around the same still figure
      l14(t, u) { hideAll(); chB.position.set(40, 0, -40); chA.position.set(-40, 0, 40); const n = Math.floor(u * 10), ph = (u * 10) % 1; look(['night', 'dawn', 'day', 'gold', 'dusk'][n % 5], { exp: 0.95 }); bedArrows.visible = pillow.visible = strip.visible = true; pillow.position.set(BED.x, 0.55, BED.z - 0.75); lie(BHS, t, { close: n % 2 ? 0.8 : 0.2 });
        const W = [[YUD, KRS], [DUR, DRO], [ARJ, BHM], [NAK, SAH], [YUD, ARJ]][n % 5]; W.forEach((M, i) => { const x = i ? -1.4 : 1.4; place(M, BED.x + x, BED.z + (i ? -0.8 : 0.6), Math.atan2(-x, 0), 0); act(M, t, POSE.stand, { sad: 0.5 }); });
        KU.lights[0].intensity = n % 5 === 0 || n % 5 === 4 ? 4 : 0; KU.lights[0].position.set(BED.x + 0.8, 0.6, BED.z + 1.2);
        C.cam(V3(BED.x + 5, 3.4, BED.z + 4.5), V3(BED.x, 0.6, BED.z - 0.3), { fov: 40 }); C.HUD = x => { PART(x); label(x, String(Math.min(58, Math.floor(u * 58) + 1)) + ' / 58', 540, 260, 34, '#f2d79a', 0.85, 'EB Garamond', '600', 4); }; },
      // 15 — the white cloth flutters at the edge of the arrow bed under the CTA
      l15(t, u) { hideAll(); chB.position.set(40, 0, -40); chA.position.set(-40, 0, 40); look('dusk', { exp: 0.95 }); bedArrows.visible = pillow.visible = strip.visible = true; pillow.position.set(BED.x, 0.55, BED.z - 0.75); lie(BHS, t, { close: 0.6 }); cloth.visible = true; cloth.scale.setScalar(0.55); cloth.position.set(BED.x + 0.42, 0.45, BED.z + 0.4); cloth.rotation.set(-0.4, 0.3, 0.2); waveCloth(t, 0.2);
        C.cam(V3(BED.x + 2.9, 0.75, BED.z + 2.6), V3(BED.x + 0.1, 0.5, BED.z), { fov: 36, aper: 0.006 }); const a = eo(clamp(u * 3));
        C.HUD = x => { PART(x); label(x, 'Mahabharata · Bhishma & Anushasana Parvas', 540, 300, 28, '#f2e2c0', a * 0.85, 'EB Garamond', '500', 1, true); label(x, '#kurukshetra18days', 540, 1640, 26, '#f2e2c0', a * 0.6, 'EB Garamond', '600', 2); }; },
    };
    const SRC = { l07: 'BHISHMA PARVA' };
    const SFX = [['owl', 0.4, 0.3], ['wind', Bt('l02'), 0.4], ['rustle', Bt('l02') + 3.0, 0.5], ['fire', Bt('l03'), 0.2], ['swell', Bt('l05'), 0.4], ['chime', Bt('l06') + 1.5, 0.4], ['hooves', Bt('l07'), 0.6], ['bowshot', Bt('l08') + 2.0, 0.7],
      ['arrowpass', Bt('l08') + 2.2, 0.6], ['arrowhit', Bt('l08') + 2.6, 0.6], ['arrowhit', Bt('l09') + 0.8, 0.4], ['thud', Bt('l10') + 1.4, 0.6], ['wind', Bt('l10') + 1.6, 0.5], ['chime', Bt('l11') + 0.5, 0.6], ['swell', Bt('l11') + 0.5, 0.5],
      ['wind', Bt('l13'), 0.4], ['crow', Bt('l14') + 1, 0.3], ['owl', Bt('l14') + 3, 0.3], ['wind', Bt('l15'), 0.4]];
    const R = C.finish({ SH, SRC, SFX, onFrame: t => { KU.update(t); } });
    return Object.assign(R, KU.caps);
  },
};
