// Kurukshetra 18 Days · PART 08 — The sun goes down with Karna (Days 16–17: Dushasana-vadha, Karna-vadha). CINEMA_KIT + KURU_SERIES + Rhubarb lips (Krishna).
// FILM: Karna commands; Shalya taunts; Bhima keeps his vow; Krishna presses the chariot down so the Nagastra takes only Arjuna's crown.
// CHANGE: Karna's wheel sinks and his mantra fails; "where was your dharma?" — and the sun's son sets with the sun.
window.SCENE = {
  assets: ['assets/myth/karna.glb', 'assets/myth/shalya.glb', 'assets/myth/arjuna.glb', 'assets/myth/krishna.glb', 'assets/myth/bhima.glb', 'assets/myth/dushasana.glb', 'assets/myth/draupadi.glb', 'assets/myth/psoldier.glb', 'assets/myth/ksoldier.glb'],
  images: ['assets/paint/kv_day.jpg', 'assets/paint/kv_gold.jpg', 'assets/paint/as_night.jpg', 'assets/paint/pk_dusk.jpg', 'assets/paint/as_dawn.jpg'], setup: { bg: 0x000000, fog: null, fov: 35, bloom: null }, lines: window.STB_LINES,
  build(K, T) {
    const C = window.CINEMA(K, T); const KU = window.KURU(C, K);
    const { THREE, S, PI, TAU, clamp, lerp, ease, eo, hash, V3, Bt, mat, GOLD, GOLD2, RUBY, gltfChar, POSE, place, headPos, label, softTex } = C;
    const { sm, ov, act, look } = KU;
    const ch = (n, s) => gltfChar('assets/myth/' + n + '.glb', { seed: s });
    const KAR = ch('karna', 1.7), SHL = ch('shalya', 3.9), ARJ = ch('arjuna', 3.3), KRS = ch('krishna', 6.6), BHM = ch('bhima', 2.2), DSH = ch('dushasana', 4.6), DRA = ch('draupadi', 5.1), WIT = ch('psoldier', 2.9);
    const KS = [1.3, 4.1, 6.8].map(s => ch('ksoldier', s));
    C.adorn(KAR, Object.assign({}, C.ADORN.warrior, { haar: 3, pendant: 'emerald' })); C.adorn(SHL, C.ADORN.king); C.adorn(ARJ, C.ADORN.warrior); C.adorn(KRS, C.ADORN.krishna); C.adorn(BHM, C.ADORN.warrior); C.adorn(DSH, { haar: 1, keyura: true, belt: true }); C.adorn(DRA, C.ADORN.king || {});
    const ALL = [KAR, SHL, ARJ, KRS, BHM, DSH, DRA, WIT, ...KS]; const hideAll = () => { ALL.forEach(M => { M.root.visible = false; }); if (typeof crownOff === 'function') crownOff(false); };
    const chK = KU.chariot({ flag: 'red', hub: 0xb8162a, canopy: 0x8a1a1a, base: '#6a1010', acc: '#f2c24a' }), chA = KU.chariot({ flag: 'monkey', rail: 'gold', canopy: 0xe8b830, base: '#1a3a8a', acc: '#f2c24a', cloth: 0x2a5ac0 });
    const canopy = (c, on) => c.children.forEach(o => { if (o.position.y >= 3.1 && o !== c.userData.flag && o !== c.userData.fbase) o.visible = on; });
    const far = (...cs) => cs.forEach(c => { c.position.set(90, 0, 90); c.rotation.set(0, 0, 0); }); const farAll = () => { far(chK, chA); canopy(chA, true); };
    // ---------------------------------------------------------------- Arjuna's crown: the GLB crown meshes (cone + rings + gem) are cloned into a free group for the Nagastra beat
    const crownOrig = [], crownCl = []; const crownG = new THREE.Group(); S.add(crownG); C.hideable(crownG); let crownFound = false;
    const findCrown = () => { if (crownFound) return; crownFound = true; ARJ.root.updateMatrixWorld(true); const hb = ARJ.B.head || ARJ.B.neck; const hp = hb.getWorldPosition(V3(0, 0, 0));
      ARJ.root.traverse(o => { if (o.isMesh && !o.isSkinnedMesh && (/^(Cone|Torus|Sphere\.002)/.test(o.name)) && o.getWorldPosition(V3(0, 0, 0)).y > hp.y + 0.05) crownOrig.push(o); });
      crownOrig.forEach(o => { const c = new THREE.Mesh(o.geometry, o.material); c.matrixAutoUpdate = false; crownG.add(c); crownCl.push(c); }); };
    const _mi = new THREE.Matrix4(); const headBone = () => ARJ.B.head || ARJ.B.neck;
    const crownOff = (on, off = V3(0, 0, 0), spin = 0) => { if (on) findCrown(); crownOrig.forEach(o => { o.visible = !on; }); crownG.visible = on; if (!on) return; ARJ.root.updateMatrixWorld(true); const hb = headBone(); _mi.copy(hb.matrixWorld).invert();
      crownOrig.forEach((o, i) => { crownCl[i].matrix.multiplyMatrices(_mi, o.matrixWorld); }); hb.getWorldPosition(crownG.position); crownG.position.add(off); crownG.quaternion.setFromRotationMatrix(hb.matrixWorld); crownG.rotateY(spin); crownG.rotateZ(spin * 0.35); crownG.scale.copy(hb.getWorldScale(V3(0, 0, 0))); };
    // ---------------------------------------------------------------- places
    const DK = V3(4.6, 0, -2), DA = V3(-4.6, 0, -2);                      // the duel: Karna screen-right, Arjuna screen-left (camera at +z)
    const setDuel = (t, o = {}) => { chK.position.set(DK.x, o.kY || 0, DK.z); chK.rotation.set(o.kTilt || 0, PI, 0); chK.anim(t, o.kSp || 0); chK.stand(SHL, 0.7, 0, -PI / 2); chK.stand(KAR, -0.45, 0, -PI / 2);
      chA.position.set(DA.x, o.aY || 0, DA.z); chA.rotation.set(0, 0, 0); chA.anim(t, o.aSp || 0); chA.stand(KRS, 0.7, 0, PI / 2); chA.stand(ARJ, -0.45, 0, PI / 2); };
    const bowOf = (col = 0x6a3a1a) => { const g = new THREE.Group(); const P2 = []; for (let i = 0; i <= 20; i++) { const a = -0.62 + 1.24 * i / 20; P2.push(V3(0, Math.sin(a) * 0.95, -(1 - Math.cos(a)) * 0.45)); } g.add(new THREE.Mesh(C.tube(P2, u => 0.022 * (1.2 - Math.abs(u - 0.5)), 8, 40), mat(col))); S.add(g); C.hideable(g); return g; };
    const bowGround = bowOf(), bowA = bowOf(0x4a2a10), bowK = bowOf(0x5a1a10);
    const holdL = (M, o) => { M.root.updateMatrixWorld(true); o.visible = true; o.position.copy(M.B.hand_l.getWorldPosition(V3(0, 0, 0))); o.rotation.set(0, M.root.rotation.y + PI, 0); };
    const mace = new THREE.Group(); { const h = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.0, 8), GOLD2); h.position.y = 0.4; mace.add(h); const hd = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), GOLD); hd.position.y = 0.95; mace.add(hd); S.add(mace); C.hideable(mace); }
    const holdR = (M, o, tilt = 0) => { M.root.updateMatrixWorld(true); o.visible = true; o.position.copy(M.B.hand_r.getWorldPosition(V3(0, 0, 0))); o.rotation.set(tilt, M.root.rotation.y, 0); };
    // commander's standard: red cloth with a gold sun disc
    const STD = new THREE.Group(); { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 7, 8), mat(0x4a3020)); p.position.y = 3.5; STD.add(p); const f = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.4, 8, 2), mat(0xb8162a, { side: THREE.DoubleSide })); f.position.set(1.15, 6.2, 0); STD.add(f); STD.userData.f = f;
      const sun = new THREE.Mesh(new THREE.CircleGeometry(0.42, 32), new THREE.MeshStandardMaterial({ color: 0xf2c24a, metalness: 0.8, roughness: 0.3, side: THREE.DoubleSide })); sun.position.set(1.15, 6.2, 0.02); STD.add(sun); S.add(STD); C.hideable(STD); }
    const waveStd = t => { const p = STD.userData.f.geometry.attributes.position; for (let k = 0; k < p.count; k++) { const x = (k % 9) / 8; p.setZ(k, Math.sin(t * 4 + x * 4) * 0.15 * x); } p.needsUpdate = true; };
    // Nagastra: a serpent of light (sine-wave tube head + trail)
    const NAG = new THREE.Group(); const nagM = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.2, 3.0, 1.6), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }); let nagMesh = null; const nagHead = KU.glow([1.5, 3.5, 2]); S.add(NAG); C.hideable(NAG);
    const setNag = (t, a, b, k) => { NAG.visible = true; if (nagMesh) { NAG.remove(nagMesh); nagMesh.geometry.dispose(); } const pts = []; for (let i = 0; i <= 30; i++) { const f = clamp(k - 0.3 + 0.3 * i / 30); const p = a.clone().lerp(b, f); p.y += Math.sin(f * 14 - t * 10) * 0.25 * (1 - f); p.z += Math.cos(f * 11 - t * 8) * 0.2; pts.push(p); }
      nagMesh = new THREE.Mesh(C.tube(pts, u => 0.06 * u + 0.01, 8, 60), nagM); NAG.add(nagMesh); nagHead.visible = true; nagHead.position.copy(pts[30]); nagHead.scale.setScalar(1.4); };
    // the sinking wheel: wet earth patch
    const mud = new THREE.Mesh(new THREE.CircleGeometry(1.6, 32), new THREE.MeshStandardMaterial({ color: 0x2a1c12, roughness: 0.15, metalness: 0.1 })); mud.rotation.x = -PI / 2; S.add(mud); C.hideable(mud);
    const echoWheel = KU.wheel(0.95, GOLD, 0xb8162a); S.add(echoWheel); C.hideable(echoWheel);
    // ---------------------------------------------------------------- the dice hall (memory): a dark pillared room, one lamp, the board
    const HALL = V3(-160, 0, 40); const hall = new THREE.Group(); hall.position.copy(HALL); S.add(hall); C.hideable(hall);
    { const fl = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), mat(0x3a2418, { roughness: 0.4 })); fl.rotation.x = -PI / 2; fl.position.y = 0.01; hall.add(fl); const wl = new THREE.Mesh(new THREE.PlaneGeometry(16, 8), mat(0x2a1810)); wl.position.set(0, 4, -5); hall.add(wl);
      for (let i = -2; i <= 2; i++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 6, 16), mat(0x6a4a2a, { roughness: 0.5 })); p.position.set(i * 2.6, 3, -3.6); hall.add(p); const cap = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.25, 0.8), GOLD2); cap.position.set(i * 2.6, 6, -3.6); hall.add(cap); }
      const brd = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.06, 1.4), mat(0x8a1a1a)); brd.position.set(1.6, 0.03, 1.2); hall.add(brd); for (let i = 0; i < 3; i++) { const d = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.2), mat(0xf2ead8)); d.position.set(1.3 + i * 0.25, 0.09, 1.0 + i * 0.1); d.rotation.y = i; hall.add(d); } }
    const blueG = KU.glow([0.6, 1.2, 3]); blueG.material.fog = false; const sunG = KU.glow([4, 2.0, 0.7]); sunG.material.fog = false;
    const PART = KU.partHUD(8); const HUD = (x2) => { C.HUD = x => { PART(x); if (x2) x2(x); }; };
    const aimPose = { shL: [-1.5, 0.15, 0.1], elL: [0, 0, 0], curlL: 1.2, shR: [-1.45, -0.35, -0.2], elR: [-2.1, 0, 0], curlR: 0.9, chest: [0, 0.25, 0], neck: [0, -0.25, 0] };
    const reinPose = ov(POSE.stand, { shL: [-0.9, 0, 0.15], shR: [-0.9, 0, -0.15], elL: [-0.5, 0, 0], elR: [-0.5, 0, 0], curlL: 1.3, curlR: 1.3 });
    const macePose = k => ov(POSE.stand, { shR: [-0.6 - 2.0 * k, 0, -0.3], elR: [-0.4, 0, 0], curlR: 1.5 });
    const memory = (t, u, part) => { hall.visible = true; look('tent', { c: HALL, exp: 1.1, sat: 0.55 }); KU.lights[0].intensity = 7; KU.lights[0].color.set(0xffa050); KU.lights[0].position.copy(HALL).add(V3(-1, 2.6, 2.5));
      place(DRA, HALL.x, HALL.z + 1, 0.2, 0); act(DRA, t, ov(POSE.stand, { spine: [0.3, 0, 0], shL: [-1.2, 0, 0.4], elL: [-1.6, 0, 0], shR: [-1.2, 0, -0.4], elR: [-1.6, 0, 0] }), { sad: 0.9, brow: 0.8, wide: 0.3 });
      place(DSH, HALL.x - 0.5, HALL.z + 0.3, 0.5, 0); act(DSH, t, ov(POSE.stand, { shR: [-1.5, 0, -0.4], elR: [-0.6, 0, 0], curlR: 1.5 }), { smile: 0.6 });
      if (part === 'hand') { DSH.root.updateMatrixWorld(true); const hp = DSH.B.hand_r.getWorldPosition(V3(0, 0, 0)); C.cam(hp.clone().add(V3(0.9, 0.1, 0.7)), hp, { fov: 30, aper: 0.02 }); }
      else { const h = headPos(DRA); C.cam(h.clone().add(V3(0.3, -0.05, 1.3)), h.clone().add(V3(0, -0.05, 0)), { fov: 30, aper: 0.01 }); } };

    const SH = {
      // 01 — the quiet field and the abandoned bow from Part 7; the last blue light overhead fades
      l01(t, u) { hideAll(); farAll(); look('dawn', { c: V3(0, 0, 4), exp: 0.95 }); bowGround.visible = true; bowGround.position.set(1.9, 0.05, 4.0); bowGround.rotation.set(PI / 2, 0, 0.4); const g = blueG; g.visible = true; g.position.set(0, 30, -20); g.scale.setScalar(80 * (1 - sm(0.1, 0.8, u)));
        C.cam(V3(2.4 + u * 0.6, 0.35 + u * 1.4, 4.9 + u * 2.5), V3(1.9, 0.05 + sm(0.5, 1, u) * 2.2, 4.0 - sm(0.5, 1, u) * 6), { fov: 34, aper: 0.01 }); HUD(); },
      // 02 — Day 16: the commander's standard rises behind Karna; responsibility settling over his face
      l02(t, u) { hideAll(); farAll(); look('day', { c: DK, exp: 1.0 }); place(KAR, DK.x, DK.z + 3, 0.3, 0); act(KAR, t, POSE.proud, { brow: 0.4, sad: 0.15 * u }); STD.visible = true; STD.position.set(DK.x - 1.2, lerp(-5, 0, ease(sm(0.05, 0.6, u))), DK.z + 1.2);
        const h = headPos(KAR); C.cam(h.clone().add(V3(0.35 + 0.3 * u, -0.4, 1.9 - 0.5 * u)), h.clone().add(V3(-0.2, 0.25, 0)), { fov: 34, aper: 0.006 });
        HUD(x => label(x, 'DAY 16 · KARNA, COMMANDER', 540, 300, 30, '#f2d79a', sm(0.15, 0.3, u) * (1 - sm(0.85, 1, u)), 'EB Garamond', '600', 5)); },
      // 03 — Day 17: between Karna and Shalya on the moving chariot; Shalya's sidelong glance, Karna's tense silence
      l03(t, u) { hideAll(); farAll(); look('day', { c: V3(0, 0, 6) }); const z = lerp(14, -6, u); chK.position.set(2, 0, z); chK.rotation.set(0, PI / 2, 0); chK.anim(t, 1.0); chK.stand(SHL, 0.7, 0, PI - 0.5 * sm(0.2, 0.35, u) * (1 - sm(0.7, 0.85, u))); chK.stand(KAR, -0.45, 0, PI);
        act(SHL, t, reinPose, { smile: 0.4, look: [0.5, 0] }, { talk: 0.25 * (0.5 + 0.5 * Math.sin(t * 9)) * sm(0.25, 0.3, u) * (1 - sm(0.65, 0.7, u)) }); act(KAR, t, ov(POSE.stand, { shL: [-0.3, 0, 0.2], elL: [-0.6, 0, 0], curlL: 1.3 }), { angry: 0.4, brow: 0.5 }); holdL(KAR, bowK);
        chK.updateMatrixWorld(true); const mid = chK.localToWorld(V3(0.35, 2.3, 1.5)); C.cam(mid, u < 0.55 ? headPos(SHL) : headPos(KAR), { fov: 34, aper: 0.006, shake: 0.004 }); HUD(x => label(x, 'DAY 17', 540, 300, 32, '#f2d79a', sm(0.0, 0.1, u) * (1 - sm(0.3, 0.4, u)), 'EB Garamond', '600', 6)); },
      // 04 — Bhima recognizes Dushasana through the moving ranks; held still while others cross the foreground
      l04(t, u) { hideAll(); farAll(); look('haze', { c: V3(0, 0, 0) }); place(BHM, -1, 6, PI, 0); act(BHM, t, macePose(0.3), { angry: 0.6 * sm(0.4, 0.7, u), brow: 0.7 }); holdR(BHM, mace, 0.2); place(DSH, 0.6, -6, 0, 0); act(DSH, t, POSE.proud, { smile: 0.3 });
        KS.forEach((M, i) => { const x = lerp(-6, 6, ((u * 1.2 + i * 0.33) % 1)); place(M, x, 3 - i * 1.6, PI / 2, 0); act(M, t + i, POSE.stand, {}); C.mocap(M, 'q_jog_fwd_loop', t + i, { loop: 'wrap' }); });
        const h = headPos(BHM); C.cam(h.clone().add(V3(0.5, 0.0, 1.6)).add(V3(0, 0, 0)), u < 0.5 ? h.clone().add(V3(0, -0.05, 0)) : headPos(DSH), { fov: u < 0.5 ? 32 : 16, focus: u < 0.5 ? h : headPos(DSH), aper: 0.01 }); HUD(); },
      // 05 — the eyeline becomes a memory of the dice hall: a hand, a braid, Draupadi's face; back on the battlefield sound
      l05(t, u) { hideAll(); farAll(); if (u < 0.82) { memory(t, u, u < 0.4 ? 'hand' : 'face'); HUD(); } else { look('haze', { c: V3(0, 0, 0) }); place(BHM, -1, 6, PI, 0); act(BHM, t, macePose(0.6), { angry: 0.9, brow: 0.8 }); holdR(BHM, mace, 0.4); const h = headPos(BHM); C.cam(h.clone().add(V3(-0.3, -0.05, -1.3)), h.clone().add(V3(0, -0.05, 0)), { fov: 30, aper: 0.008 }); HUD(); } },
      // 06 — the vow kept: a witness turns away; then the quiet after (no graphic imagery)
      l06(t, u) { hideAll(); farAll(); look('haze', { c: V3(0, 0, 0), exp: 0.9 }); if (u < 0.55) { place(WIT, 2.0, 2.5, PI + 0.3 - 2.2 * sm(0.3, 0.5, u), 0); act(WIT, t, POSE.stand, { wide: 0.6, sad: 0.5, close: 0.4 * sm(0.35, 0.5, u) }); const h = headPos(WIT); C.cam(h.clone().add(V3(0.4, -0.1, -1.6)), h.clone().add(V3(0, -0.05, 0)), { fov: 30, aper: 0.01 }); KU.dust(0.4, V3(0, 0, -2), 1); }
        else { place(BHM, 0, -1, 0.4, 0); act(BHM, t, POSE.stand, { sad: 0.3, close: 0.5 }); mace.visible = true; mace.position.set(0.8, 0.2, -0.4); mace.rotation.set(0, 0, PI / 2); C.cam(V3(4, 1.6, 7), V3(0, 1.2, -1), { fov: 30 }); } HUD(); },
      // 07 — evening: the two chariots in one profile; Karna's red standard screen-right, Arjuna's white horses screen-left
      l07(t, u) { hideAll(); farAll(); look('gold', { c: V3(0, 0, -2), sp: [-10, 10, -60], sunR: 3 }); setDuel(t); act(KRS, t, reinPose, {}); act(ARJ, t, ov(POSE.stand, aimPose), { angry: 0.4 }); holdL(ARJ, bowA); act(SHL, t, reinPose, { brow: 0.3 }); act(KAR, t, ov(POSE.stand, aimPose), { angry: 0.5 }); holdL(KAR, bowK);
        C.cam(V3(0, 3.0, lerp(14.2, 13.4, u)), V3(0, 1.8, -2), { fov: 62 }); HUD(); },
      // 08 — the Nagastra approaches; Arjuna's crown outlined against open sky
      l08(t, u) { hideAll(); farAll(); look('gold', { c: V3(0, 0, -2), sp: [-10, 10, -60], sunR: 3 }); setDuel(t); act(KRS, t, reinPose, {}); act(ARJ, t, ov(POSE.stand, aimPose), { angry: 0.4 }); holdL(ARJ, bowA); act(KAR, t, ov(POSE.stand, aimPose), { angry: 0.7 }); holdL(KAR, bowK); act(SHL, t, reinPose, {});
        canopy(chA, false); const k = sm(0.2, 1.0, u); const a = headPos(KAR).add(V3(-0.5, 0, 0)), b = headPos(ARJ).add(V3(0.2, 0.25, 0)); setNag(t, a, a.clone().lerp(b, 0.9), k); const h = headPos(ARJ); C.cam(h.clone().add(V3(1.5, -0.9, 3.6)), h.clone().add(V3(0.3, 0.3, 0)), { fov: 36 }); HUD(); },
      // 09 — Krishna presses the chariot down; the crown spins free against the horizon; end on the uncovered head
      l09(t, u) { hideAll(); farAll(); canopy(chA, false); look('gold', { c: V3(0, 0, -2), sp: [-10, 10, -60], sunR: 3 }); const press = sm(0.18, 0.32, u); setDuel(t, { aY: -0.35 * press }); chA.userData.horses.forEach(h => { h.position.y = -0.25 * press; });
        act(KRS, t, ov(reinPose, { spine: [0.2 * press, 0, 0], drop: -0.12 * press }), { brow: 0.5 }); act(ARJ, t, ov(POSE.stand, aimPose), { wide: 0.4 * sm(0.4, 0.5, u) }); holdL(ARJ, bowA); act(KAR, t, ov(POSE.stand, aimPose), { angry: 0.7 }); act(SHL, t, reinPose, {});
        const hit = sm(0.38, 0.5, u), fly = sm(0.4, 0.85, u); const a = headPos(KAR).add(V3(-0.5, 0, 0)), b = headPos(ARJ).add(V3(-3, 0.25, 0)); if (u < 0.5) setNag(t, a, b, sm(0.0, 0.5, u) * 1.1 + 0.2);
        crownOff(hit > 0, V3(-3.5 * fly, 0.2 + 2.2 * Math.sin(PI * fly * 0.8), 0.6 * fly), fly * 14);
        if (u < 0.75) { const h = headPos(ARJ); const tg = hit > 0 ? h.clone().add(V3(0, 0.3, 0)).lerp(crownG.position, 0.5) : h.clone().add(V3(0, 0.3, 0)); C.cam(h.clone().add(V3(1.0, -0.7, 5.2)), tg, { fov: 44 }); } else { const h = headPos(ARJ); C.cam(h.clone().add(V3(0.7, -0.05, 1.4)), h.clone().add(V3(0, 0.0, 0)), { fov: 30, aper: 0.006 }); } HUD(); },
      // 10 — the other chariot: Karna's wheel sinks into wet earth; red hub
      l10(t, u) { hideAll(); farAll(); look('gold', { c: DK, sp: [-10, 8, -60], sunR: 3 }); const k = sm(0.2, 0.7, u); setDuel(t, { kY: -0.12 * k, kTilt: 0.12 * k }); act(KAR, t, POSE.stand, { brow: 0.6, wide: 0.3 * k }); act(SHL, t, reinPose, { smile: 0.2 }); crownOff(true, V3(0, -50, 0));
        chK.updateMatrixWorld(true); const ws = chK.userData.wheels.map(w => w.getWorldPosition(V3(0, 0, 0))); const w = ws.reduce((a, b) => (b.z > a.z ? b : a)); mud.visible = true; mud.position.set(w.x, 0.02, w.z); w.y = 0;
        C.cam(w.clone().add(V3(2.6, 0.9, 5.6)), w.clone().add(V3(-0.3, 0.6, 0)), { fov: 32, aper: 0.008 }); HUD(); },
      // 11 — Karna tries to recall his teacher's words: lips begin, brow tightens, the voice falls silent
      l11(t, u) { hideAll(); farAll(); look('gold', { c: DK, sp: [-10, 8, -60], sunR: 3, exp: 0.95 }); setDuel(t, { kY: -0.12, kTilt: 0.12 }); crownOff(true, V3(0, -50, 0)); act(SHL, t, reinPose, {});
        const tk = (0.5 + 0.5 * Math.sin(t * 11)) * sm(0.05, 0.15, u) * (1 - sm(0.45, 0.6, u)); act(KAR, t, POSE.stand, { brow: 0.4 + 0.5 * sm(0.3, 0.7, u), close: 0.3, sad: 0.4 * sm(0.5, 0.9, u) }, { talk: 0.35 * tk });
        const h = headPos(KAR); C.cam(h.clone().add(V3(-1.2, -0.05, 0.9)), h.clone().add(V3(0, -0.04, 0)), { fov: 28, aper: 0.008 }); HUD(); },
      // 12 — Karna looks up from beside the wheel; the distance between the two men held while the narrator quotes him
      l12(t, u) { hideAll(); farAll(); look('gold', { c: V3(0, 0, -2), sp: [-10, 8, -60], sunR: 3 }); setDuel(t, { kY: -0.12, kTilt: 0.12 }); crownOff(true, V3(0, -50, 0)); act(SHL, t, reinPose, {}); act(KRS, t, reinPose, {}); act(ARJ, t, ov(POSE.stand, aimPose), { brow: 0.4 }); holdL(ARJ, bowA);
        chK.updateMatrixWorld(true); const ws = chK.userData.wheels.map(w => w.getWorldPosition(V3(0, 0, 0))); const w = ws.reduce((a, b) => (b.z > a.z ? b : a)); mud.visible = true; mud.position.set(w.x, 0.02, w.z);
        place(KAR, w.x - 0.8, w.z + 0.9, -PI / 2 + 0.2, 0); act(KAR, t, ov(POSE.stand, { spine: [0.35, 0, 0], shL: [-0.9, 0, 0.2], elL: [-0.4, 0, 0], shR: [-0.9, 0, -0.2], elR: [-0.4, 0, 0], drop: -0.2, neck: [-0.4, 0, 0] }), { sad: 0.5, brow: 0.6 });
        C.cam(V3(w.x + 1.2, 1.1, w.z + 4.8), V3(lerp(w.x - 0.8, -3, sm(0.45, 1, u)), 1.3, w.z + 0.6), { fov: 42 }); HUD(); },
      // 13 — KRISHNA (Charon): the question; echoes of the dice hall and Abhimanyu's still wheel in the pauses; back to Karna for his name
      l13(t, u) { hideAll(); farAll(); crownOff(true, V3(0, -50, 0));
        if ((u > 0.3 && u < 0.42)) { memory(t, u, 'face'); HUD(); return; }
        if (u > 0.58 && u < 0.7) { look('gold', { c: V3(40, 0, 40), exp: 0.8, sat: 0.6 }); echoWheel.visible = true; echoWheel.position.set(40, 0.1, 40); echoWheel.rotation.set(PI / 2, 0, 0.3); C.cam(V3(41.6, 1.1, 42.0), V3(40, 0.1, 40), { fov: 30, aper: 0.01 }); HUD(); return; }
        look('gold', { c: V3(0, 0, -2), sp: [-10, 8, -60], sunR: 3 }); setDuel(t, { kY: -0.12, kTilt: 0.12 }); act(ARJ, t, ov(POSE.stand, aimPose), { brow: 0.4 }); holdL(ARJ, bowA); act(SHL, t, reinPose, {});
        chK.updateMatrixWorld(true); const ws = chK.userData.wheels.map(w => w.getWorldPosition(V3(0, 0, 0))); const w = ws.reduce((a, b) => (b.z > a.z ? b : a)); place(KAR, w.x - 0.8, w.z + 0.9, -PI / 2 + 0.2, 0); act(KAR, t, ov(POSE.stand, { spine: [0.35, 0, 0], drop: -0.2, neck: [-0.4, 0, 0] }), { sad: 0.6, brow: 0.6, close: 0.3 * sm(0.85, 0.95, u) });
        act(KRS, t, ov(reinPose, { shR: [-1.2, 0, -0.2], elR: [-0.3, 0, 0], curlR: 0.2 }), { brow: 0.5 }, { talk: K.voice('krishna', t), energy: 0.35 });
        if (u < 0.85) { const h = headPos(KRS); C.cam(h.clone().add(V3(1.2, -0.05, 1.2)), h.clone().add(V3(0, -0.05, 0)), { fov: 30, aper: 0.006 }); } else { const h = headPos(KAR); C.cam(h.clone().add(V3(-1.2, -0.1, 0.9)), h.clone().add(V3(0, -0.05, 0)), { fov: 30, aper: 0.006 }); } HUD(); },
      // 14 — Arjuna's decision and the outcome in silhouette; Karna's standard descends as the sun touches the horizon
      l14(t, u) { hideAll(); farAll(); const sy = lerp(5, 0.6, ease(u)); look('dusk', { c: V3(0, 0, -2), sp: [-10, sy, -60], sunR: 5, exp: 0.9 }); setDuel(t, { kY: -0.12, kTilt: 0.12 }); crownOff(true, V3(0, -50, 0)); act(KRS, t, reinPose, {}); act(ARJ, t, ov(POSE.stand, aimPose), { angry: 0.3, sad: 0.3 }); holdL(ARJ, bowA); act(SHL, t, reinPose, {});
        if (u < 0.45) { const h = headPos(ARJ); C.cam(h.clone().add(V3(-1.6, -0.3, -1.4)), h.clone().add(V3(1.5, 0, 0)), { fov: 34 }); }
        else { chK.updateMatrixWorld(true); STD.visible = true; const sd = sm(0.55, 1, u); STD.position.set(DK.x + 2.4, 0, DK.z - 1.5); STD.rotation.set(0, 0, sd * 1.35); const cp = V3(DK.x - 3, 1.2, DK.z + 15); sunG.visible = true; sunG.position.copy(cp).addScaledVector(V3(-10, sy, -60).normalize(), 240); sunG.scale.setScalar(40); C.cam(cp, V3(DK.x + 0.5, 2.2, DK.z - 40), { fov: 44 }); } HUD(); },
      // 15 — the red wheel half in shadow under the CTA
      l15(t, u) { hideAll(); farAll(); look('dusk', { c: DK, sp: [-10, 0.6, -60], sunR: 5, exp: 0.75 }); setDuel(t, { kY: -0.12, kTilt: 0.12 }); crownOff(true, V3(0, -50, 0)); SHL.root.visible = false; KAR.root.visible = false;
        chK.updateMatrixWorld(true); const ws = chK.userData.wheels.map(w => w.getWorldPosition(V3(0, 0, 0))); const w = ws.reduce((a, b) => (b.z > a.z ? b : a)); mud.visible = true; mud.position.set(w.x, 0.02, w.z); C.cam(w.clone().add(V3(1.6, 0.25, 3.6)), w.clone().add(V3(0, 0.5, 0)), { fov: 32, aper: 0.01 });
        const a = eo(clamp(u * 3)); C.HUD = x => { PART(x); label(x, 'Mahabharata · Karna Parva', 540, 300, 28, '#f2e2c0', a * 0.85, 'EB Garamond', '500', 1, true); label(x, '#kurukshetra18days', 540, 1640, 26, '#f2e2c0', a * 0.6, 'EB Garamond', '600', 2); }; },
    };
    const SRC = { l02: 'KARNA PARVA' };
    const SFX = [['wind', 0.2, 0.4], ['crowd', Bt('l02'), 0.3], ['hooves', Bt('l03'), 0.6], ['crowd', Bt('l04'), 0.4], ['chime', Bt('l05') + 0.3, 0.3], ['dicethrow', Bt('l05') + 1, 0.4], ['crowd', Bt('l05') + 4.2, 0.4], ['wind', Bt('l06') + 2.5, 0.4],
      ['horse', Bt('l07'), 0.4], ['whoosh', Bt('l08') + 1, 0.6], ['thud', Bt('l09') + 1.7, 0.7], ['clang', Bt('l09') + 3.6, 0.6], ['creak', Bt('l10') + 1.2, 0.6], ['splash', Bt('l10') + 2, 0.3], ['wind', Bt('l11'), 0.4], ['chime', Bt('l13') + 1.6, 0.3],
      ['bowshot', Bt('l14') + 2.4, 0.7], ['bass', Bt('l14') + 3.4, 0.6], ['wind', Bt('l15'), 0.4]];
    const R = C.finish({ SH, SRC, SFX, onFrame: t => { KU.update(t); waveStd(t); } });
    return Object.assign(R, KU.caps);
  },
};
