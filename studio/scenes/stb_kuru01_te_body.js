// Kurukshetra 18 Days · PART 01 — The unarmed walk (before the war + Day 1). CINEMA_KIT + KURU_SERIES + MOCAP walks + Rhubarb lips (Bhishma).
// FILM: Yudhishthira lays down his armour and walks unarmed into the enemy ranks, so the elders bless him — and the same gap later carries Yuyutsu
// the other way. CHANGE: by evening Bhishma's white pennant stands over a frightened Pandava camp.
window.SCENE = {
  assets: ['assets/myth/yudhishthira.glb', 'assets/myth/bhima.glb', 'assets/myth/arjuna.glb', 'assets/myth/nakula.glb', 'assets/myth/sahadeva.glb', 'assets/myth/krishna.glb', 'assets/myth/bhishma.glb', 'assets/myth/drona.glb',
    'assets/myth/kripa.glb', 'assets/myth/shalya.glb', 'assets/myth/yuyutsu.glb', 'assets/myth/pprince.glb', 'assets/myth/psoldier.glb', 'assets/myth/ksoldier.glb'],
  images: ['assets/paint/kv_day.jpg', 'assets/paint/kv_gold.jpg', 'assets/paint/as_night.jpg', 'assets/paint/pk_dusk.jpg', 'assets/paint/as_dawn.jpg'], setup: { bg: 0x000000, fog: null, fov: 35, bloom: null }, lines: window.STB_LINES,
  build(K, T) {
    const C = window.CINEMA(K, T); const KU = window.KURU(C, K);
    const { THREE, S, PI, TAU, clamp, lerp, ease, eo, rng, hash, V3, Bt, Et, mat, GOLD, GOLD2, RUBY, PEARL, gltfChar, life, POSE, mixP, place, headPos, label, lathe } = C;
    const { sm, ov, act, walk, look } = KU;
    const ch = (n, s) => gltfChar('assets/myth/' + n + '.glb', { seed: s });
    const YUD = ch('yudhishthira', 1.1), BHM = ch('bhima', 2.2), ARJ = ch('arjuna', 3.3), NAK = ch('nakula', 4.4), SAH = ch('sahadeva', 5.5), KRS = ch('krishna', 6.6), BHS = ch('bhishma', 7.7), DRO = ch('drona', 8.8),
      KRP = ch('kripa', 9.9), SHL = ch('shalya', 1.7), YUY = ch('yuyutsu', 2.9), UTT = ch('pprince', 3.9), SHW = ch('pprince', 6.2), PS = ch('psoldier', 4.1), KS = ch('ksoldier', 5.3), KS2 = ch('ksoldier', 7.4);
    C.adorn(YUD, C.ADORN.king); C.adorn(BHM, C.ADORN.warrior); C.adorn(ARJ, C.ADORN.warrior); C.adorn(NAK, { haar: 1, keyura: true, kankana: true }); C.adorn(SAH, { haar: 1, keyura: true, kankana: true }); C.adorn(KRS, C.ADORN.krishna);
    C.adorn(BHS, { haar: 1, pearls: true, keyura: true, kankana: true, belt: true }); C.adorn(DRO, C.ADORN.sage); C.adorn(KRP, C.ADORN.sage); C.adorn(SHL, { haar: 2, keyura: true, kankana: true }); C.adorn(YUY, C.ADORN.warrior); C.adorn(UTT, C.ADORN.warrior); C.adorn(SHW, C.ADORN.warrior);
    const ALL = [YUD, BHM, ARJ, NAK, SAH, KRS, BHS, DRO, KRP, SHL, YUY, UTT, SHW, PS, KS, KS2];
    const hideAll = () => ALL.forEach(M => { M.root.visible = false; });
    // ---------------------------------------------------------------- props: hero chariots, the armour, conch, spear shadows, cloak, fallen standards, reins, weapon rest
    const chA = KU.chariot({ flag: 'monkey', rail: 'gold', canopy: 0xe8b830, base: '#1a3a8a', acc: '#f2c24a', cloth: 0x2a5ac0 }), chB = KU.chariot({ flag: 'white', canopy: 0xf2eee0, base: '#e8e0c8', acc: '#d8a020', cloth: 0xf2eee0 });
    const chK = KU.chariot({ flag: 0xd8a020, canopy: 0xb8162a });
    const armour = new THREE.Group(); { const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.17, 0.42, 20, 1, true, -1.2, 2.4), mat(0xc8a040, { metalness: 0.85, roughness: 0.3, side: THREE.DoubleSide })); armour.add(pl);
      const helm = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 10, 0, TAU, 0, PI / 2), GOLD); helm.position.set(0.32, -0.15, 0.1); armour.add(helm); const sp = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.12, 8), GOLD); sp.position.set(0.32, -0.02, 0.1); armour.add(sp); S.add(armour); C.hideable(armour); }
    const conch = new THREE.Mesh(lathe([[0.0, 0], [0.05, 0.02], [0.08, 0.08], [0.07, 0.16], [0.04, 0.22], [0.0, 0.26]], 18), PEARL); S.add(conch); C.hideable(conch);
    const shadows = Array.from({ length: 7 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 4.5), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.38, depthWrite: false })); m.rotation.x = -PI / 2; S.add(m); C.hideable(m); return m; });
    const cloak = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.7, 6, 6), mat(0x8a2a1a, { side: THREE.DoubleSide, roughness: 0.9 })); S.add(cloak); C.hideable(cloak);
    const standard = (col) => { const g = new THREE.Group(); const p = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 3.2, 6), mat(0x6a4a2a)); p.position.y = 1.6; g.add(p); const f = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.55, 6, 2), mat(col, { side: THREE.DoubleSide })); f.position.set(0.46, 2.9, 0); g.add(f); S.add(g); C.hideable(g); return g; };
    const stdU = standard(0x2e8b57), stdS = standard(0xf0e0a0);
    const rest = new THREE.Group(); { for (const x of [-0.12, 0.12]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.6, 6), GOLD2); p.position.set(x, 0.3, 0); rest.add(p); const hk = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.012, 6, 12, PI), GOLD2); hk.position.set(x, 0.6, 0); rest.add(hk); } S.add(rest); C.hideable(rest); }
    const reinM = new THREE.MeshBasicMaterial({ color: 0x5a3a1a }); const reins = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1, 4), reinM); S.add(m); C.hideable(m); return m; });
    const bowA = new THREE.Group(); { const P2 = []; for (let i = 0; i <= 20; i++) { const a = -0.62 + 1.24 * i / 20; P2.push(V3(0, Math.sin(a) * 0.95, -(1 - Math.cos(a)) * 0.45)); } bowA.add(new THREE.Mesh(C.tube(P2, u => 0.022 * (1.2 - Math.abs(u - 0.5)), 8, 40), mat(0x6a3a1a))); S.add(bowA); C.hideable(bowA); }
    // ---------------------------------------------------------------- blocking
    const ELE = KU.elephant({ cloth: 0xb8162a }); C.hideable(ELE);
    const PFRONT = 12.6, KFRONT = -12.4;
    const setChariots = (t, o = {}) => { chA.position.set(-6.5, 0, 12.2); chA.rotation.y = PI / 2; chB.position.set(5.2, 0, -14.2); chB.rotation.y = -PI / 2; chK.position.set(-4.5, 0, -14.5); chK.rotation.y = -PI / 2;
      if (o.chA) { chA.position.copy(o.chA[0]); chA.rotation.y = o.chA[1]; } if (o.chB) { chB.position.copy(o.chB[0]); chB.rotation.y = o.chB[1]; } chA.anim(t, o.spA || 0); chB.anim(t + 1, o.spB || 0); chK.anim(t + 2, 0); };
    const brothers = (t, worry = 0) => { [[BHM, -1.6, 0.1], [ARJ, -3.0, 0.3], [NAK, 1.6, -0.1], [SAH, 3.0, -0.3]].forEach(([M, x, ry]) => { place(M, x, PFRONT + 0.3, PI + ry * (1 - worry), 0); act(M, t, worry > 0.5 ? ov(POSE.stand, { neck: [0.1, 0, 0] }) : POSE.stand, { sad: 0.4 * worry, brow: 0.5 * worry, look: [-ry * 1.5 * worry, 0] }); }); };
    const elders = (t, o = {}) => { [[BHS, 1.3], [DRO, -1.2], [KRP, -3.2], [SHL, 3.4]].forEach(([M, x]) => { place(M, x, KFRONT - 0.3, 0, 0); act(M, t, POSE.stand, { angry: 0.05 }); }); };
    const bowPose = k => ov(POSE.namaste || POSE.stand, { spine: [0.45 * k, 0, 0], neck: [0.25 * k, 0, 0], shL: [-0.5, 0, 0.12], shR: [-0.5, 0, -0.12], elL: [-0.7, 0, -1.43], elR: [-0.7, 0, 1.43], wrL: [0, -1.35, 0], wrR: [0, 1.35, 0], curlL: 0.05, curlR: 0.05 });
    const reinsTo = (M, ch2) => { M.root.updateMatrixWorld(true); ch2.updateMatrixWorld(true); const hs = [M.B.hand_l, M.B.hand_r].map(b => b.getWorldPosition(V3(0, 0, 0))); const hp = ch2.userData.horses.map(h => h.userData.nose.getWorldPosition(V3(0, 0, 0)));
      KU.segment(reins[0], hs[0], hp[1]); KU.segment(reins[1], hs[1], hp[2]); reins.forEach(r => { r.visible = true; }); };
    const reinPose = ov(POSE.stand, { shL: [-0.9, 0, 0.15], shR: [-0.9, 0, -0.15], elL: [-0.5, 0, 0], elR: [-0.5, 0, 0], curlL: 1.3, curlR: 1.3 });
    const PART = KU.partHUD(1);
    const HUD = (extra) => { C.HUD = x => { PART(x); if (extra) extra(x); }; };
    const camFollow = (M, off, lookOff, o = {}) => { const h = M.root.position.clone(); C.cam(h.clone().add(off), h.clone().add(lookOff), Object.assign({ fov: 36 }, o)); };

    const SH = {
      // 01 — sandal height beside Yudhishthira; his empty hand swings into sunlight; enemy spear shadows cross his path; cut before we see whom he approaches
      l01(t, u, s) { const lt = t - s.t0; look('day', { sp: [40, 26, -10] }); hideAll(); setChariots(t); const a = V3(0, 0, 8.5), b = V3(0, 0, 2.5); walk(YUD, t, a, b, s.t0 - 0.5, s.t1 + 0.6, 'q_walk_formal_loop', POSE.stand, { brow: 0.1 });
        const p = YUD.root.position; shadows.forEach((m, i) => { m.visible = true; m.position.set(p.x + (i - 3) * 0.55 + Math.sin(i) * 0.2, 0.012, p.z - 1.6 - i * 0.7 + ((lt * 0.9 + i * 0.3) % 3)); m.rotation.z = 0.9 + i * 0.05; });
        const k = ease(u); C.cam(V3(p.x + 0.42, 0.24, p.z + lerp(1.3, 1.0, k)), V3(p.x + 0.05, 0.62, p.z - 1.4), { fov: 42, aper: 0.006 }); HUD(); },
      // 02 — rise above the same path: the gap between the armies; the series title sits in the sky
      l02(t, u, s) { look('day'); hideAll(); setChariots(t); walk(YUD, t, V3(0, 0, 8.5), V3(0, 0, 2.5), Bt('l01') - 0.5, Bt('l02') + 0.6, 'q_walk_formal_loop'); brothers(t, 0.6); elders(t);
        const k = ease(u); C.cam(V3(lerp(0.8, 3, k), lerp(0.4, 26, k), lerp(5.5, 34, k)), V3(0, lerp(0.8, 0, k), lerp(0, -6, k)), { fov: lerp(40, 46, k) });
        const a = sm(0.25, 0.45, u) * (1 - sm(0.92, 1, u)); C.HUD = x => { label(x, 'KURUKSHETRA', 540, 330, 96, '#ffffff', a, 'EB Garamond', '600', 8); label(x, '18 DAYS  ·  PART 1', 540, 410, 38, '#f2d79a', a, 'EB Garamond', '600', 6); label(x, 'కురుక్షేత్ర 18 రోజులు', 540, 470, 34, '#f2d79a', a * 0.9, 'Noto Sans Telugu', '600'); }; },
      // 03 — Pandavas screen-left (+z), Kauravas screen-right (-z, larger, beyond frame)
      l03(t, u) { look('day'); hideAll(); setChariots(t); const k = ease(u); C.cam(V3(lerp(46, 40, k), lerp(110, 100, k), 0.5), V3(0, 0, -5), { fov: 54 }); HUD(); },
      // 04 — one unit at human height: a chariot wheel passes, an elephant's shadow covers the lens, infantry fill the depth
      l04(t, u, s) { const lt = t - s.t0, D = s.t1 - s.t0; look('day', { sp: [30, 30, 10] }); hideAll(); setChariots(t); const k = clamp(lt / (D * 0.55));
        chK.position.set(lerp(-9, 9, k), 0, -12.2); chK.rotation.y = 0; chK.anim(t, 1.0); const E = ELE; E.visible = true; const ke = clamp((lt - D * 0.35) / (D * 0.6)); E.position.set(lerp(10, -6, ke), 0, -10.6); E.rotation.y = PI; E.walk(t, 0.6);
        place(KS, 2.2, -11.2, PI * 0.9, 0); act(KS, t, POSE.stand, { angry: 0.2 }); place(KS2, -1.6, -11.8, PI * 1.1, 0); act(KS2, t, POSE.stand, {});
        C.cam(V3(0.4, 1.55, -6.8), V3(0, 1.5, -20), { fov: 44, aper: 0.003 }); KU.dust(0.6, V3(chK.position.x, 0, -12), 0.4); HUD(); },
      // 05 — an empty weapon rest beside Krishna; his fingers gather the reins; Arjuna climbs onto the chariot (the one we will know: gold rail, white horses, monkey banner)
      l05(t, u, s) { const lt = t - s.t0; look('day'); hideAll(); setChariots(t); KU.dust(0); chA.stand(KRS, 0.7, 0.0, PI); act(KRS, t, mixP(POSE.stand, reinPose, sm(0.05, 0.3, u)), { smile: 0.25 }); reinsTo(KRS, chA);
        chA.updateMatrixWorld(true); rest.position.copy(chA.localToWorld(V3(0.55, 1.08, 0.55))); rest.visible = true;
        const cl = sm(0.45, 0.85, u); chA.updateMatrixWorld(true); const g0 = chA.localToWorld(V3(-0.7, 0, 1.35)), g1 = chA.localToWorld(V3(-0.45, 1.08, 0.05)); const p = g0.clone().lerp(g1, ease(cl)); p.y = g1.y * ease(clamp(cl * 1.3));
        place(ARJ, p.x, p.z, PI, p.y); act(ARJ, t, cl > 0 && cl < 1 ? ov(POSE.stand, { hipL: [-1.1 * Math.sin(cl * PI), 0, 0], knL: [1.5 * Math.sin(cl * PI), 0, 0], shR: [-1.6 * Math.sin(cl * PI), 0, -0.2] }) : POSE.stand, { brow: 0.1 });
        if (u < 0.42) { const h = KRS.B.hand_r.getWorldPosition(V3(0, 0, 0)); C.cam(h.clone().add(V3(0.8, 0.25, 0.6)), h.clone().add(V3(0.0, -0.05, 0.25)), { fov: 34, aper: 0.02 }); }
        else C.cam(chA.localToWorld(V3(-1.2, 1.5, 4.6)), chA.localToWorld(V3(-0.2, 1.7, 0)), { fov: 38, aper: 0.003 }); HUD(); },
      // 06 — the rules, in three images: sunset over resting standards; a retreating man allowed to pass; a raised arm lowered before an unarmed man
      l06(t, u, s) { const lt = t - s.t0; hideAll(); reins.forEach(r => { r.visible = false; }); rest.visible = false; setChariots(t);
        if (u < 0.36) { look('gold', { sunR: 3 }); C.cam(V3(-2, 1.2, 9.5), V3(-6, 4.5, -60), { fov: 40 }); }
        else if (u < 0.68) { look('day'); const k = sm(0.36, 0.68, u); walk(PS, t, V3(1.2, 0, -1), V3(1.8, 0, 6), s.t0 + (s.t1 - s.t0) * 0.36, s.t0 + (s.t1 - s.t0) * 0.68, 'q_walk_loop', POSE.stand, { sad: 0.5 });
          place(KS, -0.6, -2.6, PI * 0.15, 0); act(KS, t, mixP(ov(POSE.stand, { shR: [-1.6, 0, -0.3], elR: [-0.6, 0, 0], curlR: 1.4 }), POSE.stand, sm(0.4, 0.55, u)), { angry: 0.3 * (1 - k) });
          C.cam(V3(-2.6, 1.55, -4.6), V3(0.8, 1.2, 2.5), { fov: 36, aper: 0.004 }); }
        else { look('day'); const k = sm(0.74, 0.92, u); place(PS, 0.6, 0.6, PI, 0); act(PS, t, ov(POSE.stand, { shL: [-0.5, 0, 0.6], shR: [-0.5, 0, -0.6], elL: [-0.4, 0, 0], elR: [-0.4, 0, 0], curlL: 0, curlR: 0 }), { brow: 0.6, wide: 0.4 });
          place(KS, 0.5, -0.8, 0, 0); act(KS, t, mixP(ov(POSE.stand, { shR: [-2.7, 0, -0.2], elR: [-0.3, 0, 0], curlR: 1.4 }), POSE.stand, k), { angry: 0.5 * (1 - k), brow: 0.3 * k });
          const h = headPos(KS); C.cam(h.clone().add(V3(1.5, -0.3, 1.0)), h.clone().add(V3(-0.2, -0.2, 0.6)), { fov: 34, aper: 0.006 }); } HUD(); },
      // 07 — between the armies: Arjuna's bow settles against the rail; Krishna turns toward him (their talk under the narration)
      l07(t, u) { look('day', { sp: [20, 30, 40] }); hideAll(); setChariots(t, { chA: [V3(0, 0, 0), PI / 2] }); chA.stand(ARJ, -0.45, 0.1, PI + 0.6); chA.stand(KRS, 0.7, 0, PI + 0.6 * sm(0.3, 0.7, u) * 2.4);
        act(ARJ, t, ov(POSE.stand, { neck: [0.25, 0, 0], shL: [-0.25, 0, 0.12], elL: [-0.6, 0, 0], curlL: 1.2 }), { sad: 0.6, brow: 0.5 }); act(KRS, t, ov(POSE.stand, { shR: [-0.6, 0.2, -0.3], elR: [-1.2, 0, 0] }), { smile: 0.3, look: [0.3, 0] });
        chA.updateMatrixWorld(true); bowA.visible = true; bowA.position.copy(chA.localToWorld(V3(-0.55, 1.45 - 0.3 * sm(0.0, 0.4, u), 0.72))); bowA.rotation.set(0.25, chA.rotation.y + PI / 2, 0.2);
        KU.two(headPos(ARJ), headPos(KRS), { side: -1, fov: 34, up: 0.05, dy: -0.25, aper: 0.006, yaw: 0.25 * ease(u) }); HUD(); },
      // 08 — the opening angle again: he sets down his armour, passes his anxious brothers, keeps walking across the gap
      l08(t, u, s) { const lt = t - s.t0, D = s.t1 - s.t0; look('day', { sp: [40, 26, -10] }); hideAll(); bowA.visible = false; setChariots(t); brothers(t, 1);
        const dn = sm(0.0, 0.28, u); armour.visible = true;
        if (u < 0.3) { place(YUD, 0, PFRONT - 0.2, PI, 0); act(YUD, t, ov(POSE.stand, { spine: [0.6 * dn, 0, 0], neck: [0.3 * dn, 0, 0], shL: [-0.9, 0, 0.2], shR: [-0.9, 0, -0.2], elL: [-0.8, 0, 0], elR: [-0.8, 0, 0], hipL: [-0.5 * dn, 0, 0], hipR: [-0.5 * dn, 0, 0], knL: [0.9 * dn, 0, 0], knR: [0.9 * dn, 0, 0], drop: -0.25 * dn }), { brow: 0.2 });
          YUD.root.updateMatrixWorld(true); const hp = YUD.B.hand_l.getWorldPosition(V3(0, 0, 0)).add(YUD.B.hand_r.getWorldPosition(V3(0, 0, 0))).multiplyScalar(0.5); armour.position.set(hp.x, Math.max(0.2, hp.y - 0.05), hp.z - 0.1); armour.rotation.set(0, 0, 0); }
        else { armour.position.set(0, 0.2, PFRONT - 0.5); walk(YUD, t, V3(0, 0, PFRONT - 0.4), V3(0, 0, PFRONT - 0.4 - (u - 0.3) / 0.7 * 8), s.t0 + D * 0.3, s.t1, 'q_walk_formal_loop', POSE.stand, { brow: 0.1 }); }
        const p = YUD.root.position; if (u < 0.3) C.cam(V3(1.6, 1.4, PFRONT - 3.2), V3(0, 1.0, PFRONT), { fov: 36, aper: 0.004 }); else C.cam(V3(p.x + 0.42, 0.24, p.z + 1.2), V3(p.x + 0.05, 0.62, p.z - 1.4), { fov: 42, aper: 0.004 }); HUD(); },
      // 09 — his bow of respect, across cuts: Bhishma (white pennant behind), Drona, Kripa, Shalya
      l09(t, u, s) { look('day'); hideAll(); armour.visible = false; setChariots(t); elders(t); const order = [[BHS, 1.3], [DRO, -1.2], [KRP, -3.2], [SHL, 3.4]]; const i = Math.min(3, Math.floor(u * 4)), lk = (u * 4) % 1;
        const [E, x] = order[i]; place(YUD, x, KFRONT + 1.5, PI, 0); act(YUD, t, bowPose(Math.sin(clamp(lk * 1.4) * PI) * 0.9 + 0.1), { brow: 0.1 }); act(E, t, POSE.stand, { smile: 0.15 * lk, brow: 0.2 });
        const h = headPos(E); C.cam(h.clone().add(V3(i % 2 ? -1.4 : 1.4, -0.35, 2.3)), h.clone().add(V3(0, -0.5, 0.6)), { fov: 38, aper: 0.006 }); HUD(); },
      // 10 — BHISHMA (Sadaltager): close on his stern mouth softening; cut to Yudhishthira receiving the last word in silence
      l10(t, u, s) { const lt = t - Bt('l10'), D = Et('l10') - Bt('l10'); look('day'); hideAll(); setChariots(t); elders(t); place(YUD, 1.3, KFRONT + 1.3, PI, 0); act(YUD, t, bowPose(0.2), { brow: 0.2 });
        act(BHS, t, POSE.stand, { angry: 0.35 * (1 - sm(D * 0.45, D * 0.7, lt)), smile: 0.3 * sm(D * 0.55, D * 0.85, lt), brow: 0.2 }, { talk: K.voice('bhishma', t), energy: 0.25 });
        if (lt < D - 0.35) { const h = headPos(BHS); C.cam(h.clone().add(V3(0.35, -0.05, 1.15)), h.clone().add(V3(0, -0.05, 0)), { fov: 30, aper: 0.008 }); }
        else { const h = headPos(YUD); C.cam(h.clone().add(V3(-0.35, -0.05, -1.2)), h.clone().add(V3(0, -0.05, 0)), { fov: 30, aper: 0.008 }); } HUD(); },
      // 11 — the reverse crossing: Yuyutsu leaves the larger ranks and walks into the space Yudhishthira left
      l11(t, u, s) { look('day', { sp: [40, 26, -10] }); hideAll(); setChariots(t); brothers(t, 0.3); walk(YUY, t, V3(0.5, 0, KFRONT - 1.5), V3(0.2, 0, -1.5), s.t0, s.t1 + 1.0, 'q_walk_loop', POSE.stand, { brow: 0.3 });
        const p = YUY.root.position; const k = ease(u); C.cam(V3(p.x - 0.6, lerp(0.3, 1.2, k), p.z + 3.2), V3(p.x, 1.0, p.z - 3), { fov: 40, aper: 0.003 }); HUD(); },
      // 12 — a conch over a still close-up; then the wide: formations breaking, Bhishma's white standard through the dust
      l12(t, u, s) { hideAll(); KU.thin('p', 1);
        if (u < 0.38) { look('day'); setChariots(t); chB.stand(BHS, -0.45, 0, PI / 2 - PI / 2 + 0); place(BHS, 0, KFRONT + 1.2, 0, 0); act(BHS, t, ov(POSE.stand, { shL: [-1.6, 0.4, 0.3], shR: [-1.5, -0.4, -0.3], elL: [-1.6, 0, 0], elR: [-1.6, 0, 0], neck: [-0.15, 0, 0] }), { close: 0.3 }, { energy: 0.1 });
          const hm = headPos(BHS); conch.visible = true; conch.position.copy(hm).add(V3(0.06, -0.1, 0.2)); conch.rotation.set(PI / 2 - 0.5, 0, 0.9); conch.scale.setScalar(0.9);
          const h = headPos(BHS); C.cam(h.clone().add(V3(0.9, -0.08, 1.15)), h.clone().add(V3(0.05, -0.1, 0.05)), { fov: 32, aper: 0.006 }); }
        else { look('haze', { sp: [30, 28, 40] }); const k = sm(0.38, 1, u); setChariots(t, { chB: [V3(lerp(4, 2, k), 0, lerp(-12, -4, k)), -PI / 2], spB: 0.8 }); KU.dust(1, V3(0, 0, 9), 1.4);
          const shake = ARMY_SHAKE(t); C.cam(V3(15, 3.6, 20), V3(1, 2.0, 4), { fov: 46, shake }); } HUD(); },
      // 13 — Shalya opposite Uttara, then Bhishma opposite Shweta; end on the two princes' fallen standards
      l13(t, u, s) { look('haze'); hideAll(); conch.visible = false; setChariots(t); KU.dust(0.6, V3(0, 0, 0), 0.8);
        if (u < 0.36) { place(SHL, 0.8, -0.6, PI * 0.75, 0); place(UTT, -0.7, 0.8, -PI * 0.25, 0); act(SHL, t, ov(POSE.stand, { shR: [-1.3, 0.2, -0.3], elR: [-0.4, 0, 0], curlR: 1.4 }), { angry: 0.7 }); act(UTT, t, POSE.stand, { angry: 0.4, brow: 0.3 });
          stdU.visible = true; stdU.position.set(-2.2, 0, 2.4); stdU.rotation.set(0, 0, 0); KU.two(headPos(SHL), headPos(UTT), { side: 1, fov: 38, up: 0.1, dy: -0.35 }); }
        else if (u < 0.72) { place(BHS, 0.8, -0.6, PI * 0.75, 0); place(SHW, -0.7, 0.8, -PI * 0.25, 0); act(BHS, t, ov(POSE.stand, { shR: [-1.3, 0.2, -0.3], elR: [-0.4, 0, 0], curlR: 1.4 }), { angry: 0.5 }); act(SHW, t, POSE.stand, { angry: 0.4, brow: 0.3 });
          stdS.visible = true; stdS.position.set(-2.2, 0, 2.4); stdS.rotation.set(0, 0, 0); KU.two(headPos(BHS), headPos(SHW), { side: -1, fov: 38, up: 0.1, dy: -0.35 }); }
        else { const k = sm(0.72, 0.9, u); stdU.visible = stdS.visible = true; stdU.position.set(-0.6, 0, 0); stdU.rotation.set(0, 0.4, lerp(0, 1.5, k)); stdS.position.set(0.7, 0, -0.5); stdS.rotation.set(0, -0.3, lerp(0, -1.45, sm(0.78, 0.96, u)));
          C.cam(V3(0.2, 0.6, 3.2), V3(0, 0.4, 0), { fov: 40, aper: 0.006 }); } HUD(); },
      // 14 — the Pandava camp at evening: a soldier folds an empty cloak by the fire; across the field the white pennant still stands
      l14(t, u, s) { look('dusk', { c: KU.PCAMP, sp: [-10, 6, -70] }); hideAll(); stdU.visible = stdS.visible = false; KU.dust(0); setChariots(t, { chB: [V3(2, 0, -9), -PI / 2] });
        const fp = KU.PCAMP; KU.lights[0].intensity = 9; KU.lights[0].position.copy(fp).add(V3(0, 1.2, 0)); KU.lights[0].color.set(0xff8a3a);
        place(PS, fp.x + 1.3, fp.z - 0.6, -PI / 2 - 0.4, 0); const fold = Math.sin(clamp(u * 1.6) * PI); act(PS, t, ov(POSE.stand, { spine: [0.35, 0, 0], shL: [-0.9, 0, 0.1], shR: [-0.9, 0, -0.1], elL: [-0.9, 0, 0], elR: [-0.9, 0, 0], hipL: [-0.6, 0, 0], hipR: [-0.6, 0, 0], knL: [1.1, 0, 0], knR: [1.1, 0, 0], drop: -0.3 }), { sad: 0.7 });
        PS.root.updateMatrixWorld(true); const hp = PS.B.hand_l.getWorldPosition(V3(0, 0, 0)).add(PS.B.hand_r.getWorldPosition(V3(0, 0, 0))).multiplyScalar(0.5); cloak.visible = true; cloak.position.copy(hp).add(V3(0, -0.15, 0)); cloak.rotation.set(-PI / 2 + 0.3, 0, 0); cloak.scale.set(1 - 0.5 * clamp(u * 1.4), 1 - 0.45 * clamp(u * 1.4), 1);
        if (u < 0.6) KU.two(headPos(PS), fp.clone().add(V3(0, 0.6, 0)), { side: 1, fov: 40, up: 0.2, dy: -0.4, margin: 0.9 });
        else C.cam(V3(2, 7.6, 52), V3(2.0, 6.1, -8.7), { fov: 8, aper: 0.0 }); HUD(); },
      // 15 — hold the distant pennant (this framing opens Part 2)
      l15(t, u, s) { SH.l14(t, 1, s); C.cam(V3(2, 7.6, 52), V3(2.0, 6.1, -8.7), { fov: 8 }); cloak.visible = false; const a = eo(clamp(u * 3));
        C.HUD = x => { PART(x); label(x, 'Mahabharata · Udyoga, Adi & Bhishma Parvas', 540, 300, 28, '#f2e2c0', a * 0.85, 'EB Garamond', '500', 1, true); label(x, '#kurukshetra18days', 540, 1640, 26, '#f2e2c0', a * 0.6, 'EB Garamond', '600', 2); }; },
    };
    const ARMY_SHAKE = t => 0.01 + 0.006 * Math.sin(t * 7);
    // the Pandava front staggers on Day 1 (beat 12): bob instanced soldiers back a little (cheap: shift the whole group)
    const SRC = { l02: 'BHISHMA PARVA' };
    const SFX = [['wind', 0.1, 0.4], ['whoosh', Bt('l02') + 0.3, 0.4], ['crowd', Bt('l03'), 0.4], ['hooves', Bt('l04') + 0.2, 0.7], ['elephant', Bt('l04') + 1.6, 0.6], ['rumble', Bt('l04') + 1.8, 0.5],
      ['horse', Bt('l05') + 0.4, 0.4], ['chime', Bt('l06') + 0.1, 0.35], ['clang', Bt('l06') + (Et('l06') - Bt('l06')) * 0.9, 0.4], ['wind', Bt('l07'), 0.35], ['clang', Bt('l08') + 0.6, 0.6], ['crowd', Bt('l09'), 0.3],
      ['swell', Bt('l10') + 0.2, 0.4], ['gong', Bt('l12') + 0.1, 0.9], ['swell', Bt('l12') + 0.1, 0.8], ['rumble', Bt('l12') + 1.4, 0.8], ['crowd', Bt('l12') + 1.4, 0.6], ['hooves', Bt('l12') + 1.5, 0.6],
      ['sword', Bt('l13') + 0.2, 0.5], ['thud', Bt('l13') + (Et('l13') - Bt('l13')) * 0.85, 0.7], ['fire', Bt('l14'), 0.5], ['wind', Bt('l15'), 0.4]];
    const R = C.finish({ SH, SRC, SFX, onFrame: t => { KU.update(t); } });
    return Object.assign(R, KU.caps);
  },
};
