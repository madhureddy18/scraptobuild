// Kurukshetra 18 Days · PART 05 — The closing circle (Day 13, Abhimanyu-vadha). CINEMA_KIT + KURU_SERIES + MOCAP walks + Rhubarb lips (Abhimanyu, Arjuna).
// FILM: only four know the way into the Chakravyuha, so sixteen-year-old Abhimanyu breaks in alone — and Jayadratha closes the gap behind him.
// CHANGE: the formation that opened for him closes into six chariots around an empty centre; that night Arjuna vows to kill Jayadratha by sunset.
window.SCENE = {
  assets: ['assets/myth/abhimanyu.glb', 'assets/myth/arjuna.glb', 'assets/myth/krishna.glb', 'assets/myth/yudhishthira.glb', 'assets/myth/bhima.glb', 'assets/myth/jayadratha.glb', 'assets/myth/drona.glb', 'assets/myth/karna.glb',
    'assets/myth/kprince.glb', 'assets/myth/pprince.glb', 'assets/myth/ksoldier.glb'],
  images: ['assets/paint/kv_day.jpg', 'assets/paint/kv_gold.jpg', 'assets/paint/as_night.jpg', 'assets/paint/pk_dusk.jpg', 'assets/paint/as_dawn.jpg'], setup: { bg: 0x000000, fog: null, fov: 35, bloom: null }, lines: window.STB_LINES,
  build(K, T) {
    const C = window.CINEMA(K, T); const KU = window.KURU(C, K);
    const { THREE, S, PI, TAU, clamp, lerp, ease, eo, hash, rng, V3, Bt, Et, mat, GOLD, GOLD2, RUBY, gltfChar, life, POSE, mixP, place, headPos, label, tube, softTex, flame } = C;
    const { sm, ov, act, walk, look } = KU;
    const ch = (n, s) => gltfChar('assets/myth/' + n + '.glb', { seed: s });
    const ABH = ch('abhimanyu', 2.4), ARJ = ch('arjuna', 3.3), KRS = ch('krishna', 6.6), YUD = ch('yudhishthira', 1.1), BHM = ch('bhima', 2.2), JAY = ch('jayadratha', 5.9), DRO = ch('drona', 8.8), KAR = ch('karna', 1.7),
      LAK = ch('kprince', 3.7), DSS = ch('kprince', 8.3), PRD = ch('pprince', 6.1), KS = ch('ksoldier', 5.3);
    C.adorn(ABH, C.ADORN.warrior); C.adorn(ARJ, C.ADORN.warrior); C.adorn(KRS, C.ADORN.krishna); C.adorn(YUD, C.ADORN.king); C.adorn(BHM, C.ADORN.warrior); C.adorn(JAY, C.ADORN.king); C.adorn(DRO, C.ADORN.sage);
    C.adorn(KAR, Object.assign({}, C.ADORN.warrior, { haar: 3, pendant: 'emerald' })); C.adorn(LAK, C.ADORN.warrior); C.adorn(DSS, { haar: 1, keyura: true, belt: true }); C.adorn(PRD, C.ADORN.warrior);
    const ALL = [ABH, ARJ, KRS, YUD, BHM, JAY, DRO, KAR, LAK, DSS, PRD, KS]; const hideAll = () => { ALL.forEach(M => { M.root.visible = false; }); KU.army.k.g.visible = true; };
    const chAb = KU.chariot({ flag: 0xe8c040, canopy: 0xe8b830, base: '#2a4a9a', acc: '#f2c24a', cloth: 0x2a5ac0 }), chA = KU.chariot({ flag: 'monkey', rail: 'gold', canopy: 0xe8b830, base: '#1a3a8a', acc: '#f2c24a', cloth: 0x2a5ac0 });
    const chJ = KU.chariot({ flag: 0x2a7a3a, canopy: 0x2a5a2a, base: '#2a4a1a' }); const chP = KU.chariot({ flag: 0xf0e0a0, canopy: 0xe8dcc0, base: '#e8d8b0', acc: '#2a5ac0' });
    const SIX = [0, 1, 2, 3, 4, 5].map(i => KU.chariot({ flag: [0xd8a020, 0xc8141e, 0x8a2a8a, 0xf0e0a0, 0x2a7a3a, 0xb8162a][i], canopy: 0x6a1a1a, base: '#5a1010' }));
    const far = (...cs) => cs.forEach(c => { c.position.set(90, 0, 90); });
    const farAll = () => far(chAb, chA, chJ, chP, ...SIX);
    // ---------------------------------------------------------------- the CHAKRAVYUHA: 7 concentric rings of soldiers, alternate rings turning opposite ways, one entrance facing +z
    const V0 = V3(0, 0, -32), RINGS = 7; const vy = new THREE.InstancedMesh((() => { const parts = []; const add = (g, col) => { C.paint(g, () => new THREE.Color(col)); parts.push(g); };
      const b = new THREE.CapsuleGeometry(0.2, 0.75, 4, 8); b.translate(0, 0.9, 0); add(b, 0xa82020); const lg = new THREE.CylinderGeometry(0.17, 0.12, 0.6, 8); lg.translate(0, 0.3, 0); add(lg, 0xe8dcc0); const hd = new THREE.SphereGeometry(0.13, 10, 8); hd.translate(0, 1.6, 0); add(hd, 0x8a5a3a);
      const tb = new THREE.SphereGeometry(0.15, 10, 6, 0, TAU, 0, PI / 2); tb.translate(0, 1.66, 0); add(tb, 0xd8a020); const sh = new THREE.CylinderGeometry(0.3, 0.3, 0.04, 12); sh.rotateX(PI / 2); sh.translate(0, 1.0, 0.22); add(sh, 0x8a2a1a);
      const sp = new THREE.CylinderGeometry(0.015, 0.015, 2.4, 4); sp.translate(0.28, 1.6, 0); add(sp, 0x6a4a2a); const tip = new THREE.ConeGeometry(0.04, 0.18, 6); tip.translate(0.28, 2.85, 0); add(tip, 0xc8c8d0); return C.merge(parts); })(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }), 4000);
    S.add(vy); C.hideable(vy); const VY = []; for (let r = 0; r < RINGS; r++) { const R = 5 + r * 3.2, n = Math.floor(TAU * R / 0.62); for (let i = 0; i < n; i++) VY.push({ r, R, a0: i / n * TAU }); } vy.count = VY.length;
    const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion();
    // gap: angular half-width of the entrance (open → 0 when closed) for the outer rings; rotation speed per ring
    const updVy = (t, gap = 0.22, closeK = 0, minR = 0) => { vy.visible = true; KU.army.k.g.visible = false; VY.forEach((v, i) => { const sp = (v.r % 2 ? -1 : 1) * 0.04 * (1 + v.r * 0.1); let a = v.a0 + t * sp;
        const rel = Math.atan2(Math.sin(a - PI / 2), Math.cos(a - PI / 2)); const g = gap * (1 - closeK) * (v.r >= 2 ? 1 : 0.4); let x = V0.x + Math.cos(a) * v.R, z = V0.z + Math.sin(a) * v.R; let s = 1;
        if (Math.abs(rel) < g || v.r < minR) { s = 0.001; } m4.compose(V3(x, 0, z), q4.setFromAxisAngle(V3(0, 1, 0), -a + PI / 2 + (v.r % 2 ? PI : 0)), V3(s, s, s)); vy.setMatrixAt(i, m4); }); vy.instanceMatrix.needsUpdate = true; };
    const ENTR = V3(V0.x, 0, V0.z + 5 + (RINGS - 1) * 3.2 + 1.5);   // just outside the entrance (on +z)
    // the war table markers (from Part 4) for the opening match
    const tbl = KU.table, MK = tbl.userData.mk; const arcM = Array.from({ length: 13 }, (_, i) => MK(0xb8162a, i === 6)); arcM.forEach((m, i) => { const a = PI * (0.15 + 0.7 * i / 12); m.position.set(Math.cos(a) * 0.5, 0.95, -0.15 + Math.sin(a) * 0.3); });
    const TB = KU.TABLE; const ctent = KU.tent({ col: 0x8a5a3a, band: 0xd8a020, r: 4.6, h: 4.4 }); ctent.position.copy(TB); ctent.rotation.y = PI; ctent.children.forEach(c => { if (c.geometry && c.geometry.type === 'CylinderGeometry' && c.geometry.parameters.radiusTop < 0.1) c.visible = false; });
    // props: bows, the wheel, banners, the ember
    const bowOf = () => { const g = new THREE.Group(); const P2 = []; for (let i = 0; i <= 20; i++) { const a = -0.62 + 1.24 * i / 20; P2.push(V3(0, Math.sin(a) * 0.95, -(1 - Math.cos(a)) * 0.45)); } g.add(new THREE.Mesh(tube(P2, u => 0.022 * (1.2 - Math.abs(u - 0.5)), 8, 40), mat(0x6a3a1a))); S.add(g); C.hideable(g); return g; };
    const bowAb = bowOf(), bowAbB = bowOf(); const holdBow = (M, b, down = 0) => { M.root.updateMatrixWorld(true); const hp = M.B.hand_l.getWorldPosition(V3(0, 0, 0)); b.visible = true; b.position.copy(hp); b.rotation.set(down * 1.2, M.root.rotation.y + PI, down * 0.3); };
    const W = KU.wheel(0.95, GOLD, 0xb8162a); S.add(W); C.hideable(W);
    const banner = (col) => { const g = new THREE.Group(); const p = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 3.6, 6), mat(0x6a4a2a)); p.position.y = 1.8; g.add(p); const f = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.55), mat(col, { side: THREE.DoubleSide })); f.position.set(0.47, 3.25, 0); g.add(f); S.add(g); C.hideable(g); return g; };
    const lakB = banner(0x8a2a8a); const ember = new THREE.Group(); { const e = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 1.2, 0.3) })); ember.add(e); const g2 = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: new THREE.Color(2.5, 0.9, 0.2), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); g2.scale.setScalar(0.35); ember.add(g2); S.add(ember); C.hideable(ember); }
    const harness = new THREE.Group(); { const y = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.4, 6), mat(0x6a4a2a)); y.rotation.x = PI / 2; harness.add(y); for (const z of [-0.5, 0.5]) { const s2 = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.03, 6, 16, PI), mat(0x3a2414)); s2.position.z = z; harness.add(s2); } S.add(harness); C.hideable(harness); }
    const PART = KU.partHUD(5); const HUD = (x2) => { C.HUD = x => { PART(x); if (x2) x2(x); }; };
    const aimPose = { shL: [-1.5, 0.15, 0.1], elL: [0, 0, 0], curlL: 1.2, shR: [-1.45, -0.35, -0.2], elR: [-2.1, 0, 0], curlR: 0.9, chest: [0, 0.25, 0], neck: [0, -0.25, 0] };
    const reinPose = ov(POSE.stand, { shL: [-0.9, 0, 0.15], shR: [-0.9, 0, -0.15], elL: [-0.5, 0, 0], elR: [-0.5, 0, 0], curlL: 1.3, curlR: 1.3 });
    const nameTag = (n, u, a0, a1) => x => label(x, n, 540, 1180, 40, '#f2e2c0', sm(a0, a0 + 0.04, u) * (1 - sm(a1 - 0.04, a1, u)), 'EB Garamond', '600', 4);

    const SH = {
      // 01 — tight on Drona's markers; one curved row matches a row of soldiers turning in real space
      l01(t, u) { hideAll(); farAll(); if (u < 0.5) { look('tent', { c: TB }); KU.lights[0].intensity = 9; KU.lights[0].position.copy(TB).add(V3(-0.9, 1.4, -0.5)); tbl.updateMatrixWorld(true); const mp = tbl.localToWorld(V3(0, 0.95, 0.05)); C.cam(mp.clone().add(V3(0.0, 0.25, 0.5)), mp.clone().add(V3(0, 0.0, -0.15)), { fov: 34, aper: 0.02 }); vy.visible = false; }
        else { look('dawn', { c: V0 }); updVy(t, 0.22); C.cam(ENTR.clone().add(V3(0.4, 1.6, 2.5)), ENTR.clone().add(V3(0, 1.4, -6)), { fov: 40 }); } HUD(); },
      // 02 — Day 13: rise just enough to reveal the concentric moving ranks; the entrance at the bottom of the frame
      l02(t, u) { hideAll(); farAll(); look('day', { c: V0 }); updVy(t, 0.22); const k = ease(u); C.cam(V3(V0.x, lerp(8, 46, k), ENTR.z + lerp(6, 14, k)), V3(V0.x, 0, lerp(ENTR.z - 6, V0.z + 2, k)), { fov: 50 });
        HUD(x => label(x, 'DAY 13 · CHAKRAVYUHA', 540, 260, 30, '#f2d79a', sm(0.1, 0.25, u) * (1 - sm(0.85, 1, u)), 'EB Garamond', '600', 5)); },
      // 03 — four names: Krishna and Arjuna (far away with the Samshaptakas), Pradyumna (elsewhere), and sixteen-year-old Abhimanyu, present
      l03(t, u) { hideAll(); farAll(); vy.visible = false; const i = Math.min(3, Math.floor(u * 4));
        if (i < 2) { look('haze'); chA.position.set(-30, 0, 40); chA.rotation.y = PI * 0.8; chA.anim(t, 0.6); chA.stand(KRS, 0.7, 0, PI * 0.8 + PI / 2 - PI / 2); chA.stand(ARJ, -0.45, 0, PI * 0.8); act(KRS, t, reinPose, {}); act(ARJ, t, ov(POSE.stand, aimPose), { angry: 0.4 }); KU.dust(0.8, chA.position, 1);
          C.cam(chA.position.clone().add(V3(9, 3.5, 7)), chA.position.clone().add(V3(0, 2, 0)), { fov: 34 }); HUD(nameTag(i ? 'ARJUNA · far away' : 'KRISHNA', (u * 4) % 1, 0.05, 0.95)); }
        else if (i === 2) { look('dawn'); place(PRD, 0, 40, PI, 0); act(PRD, t, POSE.stand, { brow: 0.1 }); const h = headPos(PRD); C.cam(h.clone().add(V3(0.5, -0.4, -2.6)), h.clone().add(V3(0, -0.4, 0)), { fov: 34 }); C.grade({ sat: 0.6 }); HUD(nameTag('PRADYUMNA · not here', (u * 4) % 1, 0.05, 0.95)); }
        else { look('day', { c: ENTR }); place(ABH, ENTR.x, ENTR.z + 4, PI, 0); act(ABH, t, ov(POSE.stand, { shL: [-0.35, 0, 0.18], elL: [-0.9, 0, 0], curlL: 1.2 }), { brow: 0.2, smile: 0.1 }); holdBow(ABH, bowAb); const h = headPos(ABH); C.cam(h.clone().add(V3(0.4, -0.05, -1.3)), h.clone().add(V3(0, -0.06, 0)), { fov: 30, aper: 0.01 }); HUD(nameTag('ABHIMANYU · 16', (u * 4) % 1, 0.05, 0.95)); } },
      // 04 — ABHIMANYU (Orus, young): the first sentence facing the opening; before admitting he cannot return, he turns to meet his elders' eyes
      l04(t, u) { hideAll(); farAll(); look('day', { c: ENTR }); updVy(t, 0.22); const turn = sm(0.4, 0.6, u); place(ABH, ENTR.x, ENTR.z + 4, PI + turn * PI * 0.9, 0); act(ABH, t, ov(POSE.stand, { shL: [-0.35, 0, 0.18], elL: [-0.9, 0, 0], curlL: 1.2 }), { brow: 0.2, smile: 0.15 * (1 - turn), sad: 0.2 * turn }, { talk: K.voice('abhimanyu', t), energy: 0.25 }); holdBow(ABH, bowAb);
        [[YUD, -1.2], [BHM, 0.2], [PRD, 1.4]].forEach(([M, x]) => { if (M === PRD) return; place(M, ENTR.x + x, ENTR.z + 7.2, PI * 0.0 + PI, 0); M.root.rotation.y = 0 + PI * 0; act(M, t, POSE.stand, { brow: 0.3 }); M.root.rotation.y = PI * 1.0 - PI; });
        const h = headPos(ABH); const ry = ABH.root.rotation.y, f = V3(Math.sin(ry), 0, Math.cos(ry)); C.cam(h.clone().addScaledVector(f, 1.3).add(V3(0.3, -0.05, 0)), h.clone().add(V3(0, -0.06, 0)), { fov: 30, aper: 0.008 }); HUD(); },
      // 05 — a brother steps into place behind his chariot; over Abhimanyu's shoulder we see whom he trusts
      l05(t, u) { hideAll(); far(chA, chJ, ...SIX); look('day', { c: ENTR }); updVy(t, 0.22); chAb.position.set(ENTR.x, 0, ENTR.z + 5); chAb.rotation.y = PI / 2; chAb.anim(t, 0); chAb.stand(ABH, -0.45, 0, 0); act(ABH, t, POSE.stand, { brow: 0.1, smile: 0.1 }); holdBow(ABH, bowAb);
        const k = sm(0.1, 0.6, u); place(BHM, ENTR.x + 0.6, ENTR.z + lerp(12, 9.5, k), PI, 0); act(BHM, t, ov(POSE.stand, { shR: [-0.3, 0, -0.3], elR: [-0.6, 0, 0], curlR: 1.4 }), { smile: 0.2, brow: 0.2 }); if (k > 0 && k < 1) C.mocap(BHM, 'q_walk_loop', t, { loop: 'wrap' });
        place(YUD, ENTR.x - 1.0, ENTR.z + 10.2, PI, 0); act(YUD, t, POSE.stand, { sad: 0.1 }); const h = headPos(ABH); C.cam(h.clone().add(V3(0.45, 0.15, -0.9)), V3(ENTR.x, 1.7, ENTR.z + 10), { fov: 34, aper: 0.006 }); HUD(); },
      // 06 — track with Abhimanyu through the entrance; stay behind as Jayadratha fills the opening and the following chariots stop
      l06(t, u, s) { hideAll(); far(chA, ...SIX); look('day', { c: ENTR }); const k = ease(sm(0, 0.55, u)); const close = sm(0.55, 0.85, u); updVy(t, 0.22, close * 0.85);
        chAb.position.set(ENTR.x, 0, lerp(ENTR.z + 5, ENTR.z - 14, k)); chAb.rotation.y = PI / 2; chAb.anim(t, 1 - close); chAb.stand(ABH, -0.45, 0, PI); act(ABH, t, ov(POSE.stand, aimPose), { angry: 0.4 }); holdBow(ABH, bowAb);
        chJ.position.set(ENTR.x - lerp(6, 0, sm(0.5, 0.8, u)), 0, ENTR.z - 1.5); chJ.rotation.y = 0; chJ.anim(t, 0.5 * (1 - sm(0.8, 0.9, u))); chJ.stand(JAY, -0.45, 0, 0); act(JAY, t, ov(POSE.stand, aimPose), { angry: 0.5 });
        chP.position.set(ENTR.x, 0, ENTR.z + lerp(12, 6, sm(0.4, 0.85, u))); chP.rotation.y = PI / 2; chP.anim(t, 0.6 * (1 - sm(0.8, 0.9, u))); chP.stand(BHM, -0.45, 0, PI); act(BHM, t, POSE.stand, { brow: 0.5 });
        if (u < 0.5) C.cam(chAb.position.clone().add(V3(3.2, 2.6, 6)), chAb.position.clone().add(V3(0, 1.8, -2)), { fov: 40 }); else C.cam(V3(ENTR.x + 4, 6.5, ENTR.z + 15), V3(ENTR.x, 1.5, ENTR.z - 3), { fov: 40 }); KU.dust(0.6, ENTR, 1); HUD(); },
      // 07 — hold the threshold: Jayadratha on one side, the blocked Pandavas on the other, while the boon is explained
      l07(t, u) { hideAll(); far(chA, chAb, ...SIX); look('day', { c: ENTR }); updVy(t, 0.22, 0.85); chJ.position.set(ENTR.x, 0, ENTR.z - 1.5); chJ.rotation.y = 0; chJ.anim(t, 0); chJ.stand(JAY, -0.45, 0, 0); act(JAY, t, ov(POSE.stand, aimPose), { angry: 0.5, smile: 0.2 });
        chP.position.set(ENTR.x, 0, ENTR.z + 6); chP.rotation.y = PI / 2; chP.anim(t, 0); chP.stand(BHM, -0.45, 0, PI); act(BHM, t, POSE.stand, { angry: 0.7 }); place(YUD, ENTR.x - 1.6, ENTR.z + 7.5, PI, 0); act(YUD, t, POSE.stand, { sad: 0.5, brow: 0.4 });
        C.cam(V3(ENTR.x + 2.6, 4.0, ENTR.z + 11), V3(ENTR.x, 2.3, ENTR.z - 3), { fov: 34, aper: 0.004 }); HUD(); },
      // 08 — inside: Abhimanyu glances back toward the entrance; the gap is gone and his allies' sound has faded
      l08(t, u) { hideAll(); far(chA, chJ, chP, ...SIX); look('haze', { c: V0 }); updVy(t, 0.22, 1); chAb.position.set(V0.x, 0, V0.z + 4); chAb.rotation.y = PI / 2; chAb.anim(t, 0); chAb.stand(ABH, -0.45, 0, PI * (1 + sm(0.2, 0.5, u) * 0.9)); act(ABH, t, POSE.stand, { brow: 0.5, sad: 0.2 * u }); holdBow(ABH, bowAb);
        const h = headPos(ABH); C.cam(h.clone().add(V3(0.6, 0.0, -1.5)), h.clone().add(V3(0, -0.05, 0)), { fov: 32, aper: 0.006 }); HUD(); },
      // 09 — an effective fighter: Lakshmana's banner goes down; Abhimanyu turns, looking for his companions
      l09(t, u) { hideAll(); far(chA, chJ, chP, ...SIX); look('haze', { c: V0 }); updVy(t, 0, 1); chAb.position.set(V0.x, 0, V0.z + 4); chAb.rotation.y = PI / 2; chAb.anim(t, 0); chAb.stand(ABH, -0.45, 0, u < 0.6 ? PI : PI + sm(0.6, 0.9, u) * 1.6); act(ABH, t, u < 0.6 ? ov(POSE.stand, aimPose) : POSE.stand, { angry: 0.4 * (u < 0.6), brow: 0.5 }); holdBow(ABH, bowAb);
        place(LAK, V0.x + 1.0, V0.z - 3.5, 0, 0); act(LAK, t, POSE.stand, { angry: 0.5 }); lakB.visible = true; lakB.position.set(V0.x + 2.4, 0, V0.z - 4); lakB.rotation.set(0, 0, sm(0.35, 0.55, u) * 1.45); if (u > 0.55) LAK.root.visible = false;
        if (u < 0.6) C.cam(V3(V0.x + 3.0, 3.2, V0.z + 1.0), V3(V0.x + 1.7, 1.9, V0.z - 2.6), { fov: 44 }); else { const h = headPos(ABH); C.cam(h.clone().add(V3(1.2, -0.1, 0.4)), h.clone().add(V3(0, -0.06, 0)), { fov: 32, aper: 0.006 }); } HUD(); },
      // 10 — Drona's glance to Karna; Abhimanyu's bow breaks; his startled look behind
      l10(t, u) { hideAll(); far(chA, chJ, chP, ...SIX); lakB.visible = false; look('haze', { c: V0 }); updVy(t, 0, 1); chAb.position.set(V0.x, 0, V0.z + 4); chAb.rotation.y = PI / 2; chAb.anim(t, 0);
        if (u < 0.4) { far(chAb); place(DRO, V0.x - 4, V0.z - 2, 0.9, 0); place(KAR, V0.x - 2.6, V0.z - 3.2, 0.3, 0); act(DRO, t, POSE.stand, { look: [-0.8 * sm(0.1, 0.25, u), 0], brow: 0.2 }); act(KAR, t, ov(POSE.stand, aimPose), { angry: 0.3 }); KU.two(headPos(DRO), headPos(KAR), { side: 1, fov: 36, dy: -0.25 }); }
        else { chAb.stand(ABH, -0.45, 0, PI + sm(0.55, 0.75, u) * PI); const br = sm(0.4, 0.5, u); act(ABH, t, ov(POSE.stand, aimPose), { wide: 0.7 * br, brow: 0.7 * br, look: [0.8 * sm(0.6, 0.8, u), 0] }); holdBow(ABH, bowAb); ABH.root.updateMatrixWorld(true);
          if (br > 0.5) { bowAbB.visible = true; bowAbB.position.copy(bowAb.position).add(V3(0.1, -0.3 * br, 0)); bowAbB.rotation.copy(bowAb.rotation); bowAbB.rotation.z += 0.9 * br; bowAb.rotation.z -= 0.6 * br; bowAb.scale.y = 0.55; bowAbB.scale.y = 0.5; }
          const h = headPos(ABH); const ry = ABH.root.rotation.y; C.cam(h.clone().add(V3(Math.sin(ry) * 1.9 + Math.cos(ry) * 0.5, 0.05, Math.cos(ry) * 1.9 - Math.sin(ry) * 0.5)), h.clone().add(V3(0, -0.3, 0)), { fov: 30, aper: 0.006 }); } HUD(); },
      // 11 — six chariot silhouettes around an increasingly empty centre; the empty harness and the broken rail
      l11(t, u) { hideAll(); far(chA, chJ, chP, chAb); bowAb.scale.y = 1; bowAbB.visible = false; look('gold', { c: V0, sunR: 2 }); updVy(t, 0, 1, 3); SIX.forEach((c, i) => { const a = i / 6 * TAU + 0.3, R = lerp(14, 8, ease(u)); c.position.set(V0.x + Math.cos(a) * R, 0, V0.z + Math.sin(a) * R); c.rotation.y = -a - PI / 2 + PI; c.anim(t + i, 0.2); });
        place(ABH, V0.x, V0.z, PI * 0.2, 0); act(ABH, t, POSE.stand, { sad: 0.3, brow: 0.5 }); harness.visible = true; harness.position.set(V0.x + 1.6, 0.15, V0.z + 0.8);
        if (u < 0.65) C.cam(V3(V0.x + 2, 22, V0.z + 18), V3(V0.x, 0, V0.z), { fov: 46 }); else C.cam(harness.position.clone().add(V3(1.0, 0.6, 1.2)), harness.position, { fov: 34, aper: 0.02 }); HUD(); },
      // 12 — at ground height: the discarded wheel nearly reaches his chest; its weight as he lifts it; stay with his face
      l12(t, u) { hideAll(); far(chA, chJ, chP, chAb); look('gold', { c: V0, sunR: 2 }); updVy(t, 0, 1, 3); harness.visible = false; SIX.forEach((c, i) => { const a = i / 6 * TAU + 0.3; c.position.set(V0.x + Math.cos(a) * 8, 0, V0.z + Math.sin(a) * 8); c.rotation.y = -a + PI / 2; c.anim(t + i, 0); });
        place(ABH, V0.x, V0.z, PI * 0.2, 0); const k = sm(0.15, 0.6, u); act(ABH, t, ov(POSE.stand, { shL: [-1.4 - 1.2 * k, 0, 0.5], shR: [-1.4 - 1.2 * k, 0, -0.5], elL: [-0.5, 0, 0], elR: [-0.5, 0, 0], curlL: 1.4, curlR: 1.4, spine: [0.2 * (1 - k), 0, 0], drop: -0.1 * (1 - k) }), { angry: 0.7, brow: 0.4 });
        ABH.root.updateMatrixWorld(true); const hp = ABH.B.hand_l.getWorldPosition(V3(0, 0, 0)).add(ABH.B.hand_r.getWorldPosition(V3(0, 0, 0))).multiplyScalar(0.5); W.visible = true; W.position.copy(hp).add(V3(0, 0.55, 0)); W.rotation.set(0, ABH.root.rotation.y, 0);
        if (u < 0.45) C.cam(V3(V0.x + 1.4, 0.3, V0.z + 2.6), V3(V0.x, 1.1, V0.z), { fov: 40, aper: 0.004 }); else { const h = headPos(ABH); const ry = ABH.root.rotation.y; C.cam(h.clone().add(V3(Math.sin(ry) * 1.5, -0.1, Math.cos(ry) * 1.5)), h.clone().add(V3(0, 0.05, 0)), { fov: 32, aper: 0.006 }); } HUD(); },
      // 13 — Dushasana's son; at the decisive beat cut away to the loose wheel circling on its rim until it falls silent
      l13(t, u) { hideAll(); far(chA, chJ, chP, chAb, ...SIX); look('gold', { c: V0, sunR: 2 }); updVy(t, 0, 1, 3); if (u < 0.4) { place(DSS, V0.x + 1.6, V0.z - 1.0, -PI / 2 - 0.4, 0); act(DSS, t, ov(POSE.stand, { shR: [-2.6 * sm(0.2, 0.38, u), 0, -0.3], elR: [-0.4, 0, 0], curlR: 1.5 }), { angry: 0.8 });
          const h = headPos(DSS); C.cam(h.clone().add(V3(-1.2, -0.1, 0.9)), h.clone().add(V3(0, -0.1, 0)), { fov: 32, aper: 0.006 }); W.visible = false; HUD(nameTag("DUSHASANA'S SON", u, 0.02, 0.38)); }
        else { const k = clamp((u - 0.4) / 0.6); W.visible = true; const wob = 1 - ease(k); const ang = t * 6 * wob; W.position.set(V0.x + 0.5, 0.95 * Math.cos(lerp(0.15, 1.45, ease(k))) + 0.05, V0.z + 0.5); W.rotation.set(lerp(0.15, 1.45, ease(k)), ang, 0);
          C.cam(V3(V0.x + 2.4, 0.5, V0.z + 2.6), V3(V0.x + 0.5, 0.4, V0.z + 0.5), { fov: 34, aper: 0.01 }); HUD(); } },
      // 14 — ARJUNA (Orus, lower and slower): the vow at camp; firelight reflected in his eyes on the final clause
      l14(t, u) { hideAll(); farAll(); W.visible = false; look('night', { c: KU.PCAMP }); const fp = KU.PCAMP; KU.lights[0].intensity = 5 + 4 * sm(0.6, 0.9, u); KU.lights[0].position.copy(fp).add(V3(0, 1.0, 0)); KU.lights[0].color.set(0xff8a3a);
        place(ARJ, fp.x + 1.4, fp.z + 0.6, -PI / 2 - 0.4, 0); act(ARJ, t, POSE.stand, { angry: 0.6, sad: 0.4 }, { talk: K.voice('arjuna', t), energy: 0.2 }); const h = headPos(ARJ); const ry = ARJ.root.rotation.y;
        C.cam(h.clone().add(V3(Math.sin(ry) * 1.1, -0.05, Math.cos(ry) * 1.1)), h.clone().add(V3(0, -0.04, 0)), { fov: 30, aper: 0.008 }); HUD(); },
      // 15 — a small ember under the CTA (its round shape carries into the next sunrise)
      l15(t, u) { hideAll(); farAll(); look('night', { c: KU.PCAMP }); const fp = KU.PCAMP; KU.lights[0].intensity = 6; KU.lights[0].position.copy(fp).add(V3(0, 0.6, 0)); ember.visible = true; ember.position.copy(fp).add(V3(0.9, 0.06, 0.9));
        C.cam(ember.position.clone().add(V3(0.25, 0.12, 0.35)), ember.position, { fov: 30, aper: 0.03 }); const a = eo(clamp(u * 3));
        C.HUD = x => { PART(x); label(x, 'Mahabharata · Drona Parva · Abhimanyu-vadha', 540, 300, 28, '#f2e2c0', a * 0.85, 'EB Garamond', '500', 1, true); label(x, '#kurukshetra18days', 540, 1640, 26, '#f2e2c0', a * 0.6, 'EB Garamond', '600', 2); }; },
    };
    const SRC = { l02: 'DRONA PARVA' };
    const SFX = [['dice', 0.2, 0.3], ['crowd', Bt('l02'), 0.5], ['rumble', Bt('l02'), 0.4], ['horse', Bt('l03'), 0.3], ['wind', Bt('l04'), 0.3], ['hooves', Bt('l06'), 0.7], ['clang', Bt('l06') + 3, 0.5], ['crowd', Bt('l07'), 0.4],
      ['wind', Bt('l08'), 0.5], ['bowshot', Bt('l09') + 0.3, 0.6], ['thud', Bt('l09') + 1.6, 0.6], ['sword', Bt('l10') + 0.2, 0.4], ['creak', Bt('l10') + 1.8, 0.8], ['thud', Bt('l11') + 1, 0.5], ['clang', Bt('l12') + 1, 0.6],
      ['bass', Bt('l13') + 1.4, 0.7], ['creak', Bt('l13') + 2, 0.5], ['fire', Bt('l14'), 0.5], ['fire', Bt('l15'), 0.3]];
    const R = C.finish({ SH, SRC, SFX, onFrame: t => { KU.update(t); } });
    return Object.assign(R, KU.caps);
  },
};
