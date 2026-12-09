// Kurukshetra 18 Days · PART 09 — The still lake (Day 18: Shalya, Shakuni, Duryodhana at Dvaipayana; the mace duel). CINEMA_KIT + KURU_SERIES + Rhubarb lips (Yudhishthira).
// FILM: the last commanders fall; Duryodhana hides beneath a lake made still by maya; Yudhishthira's challenge draws him out to fight Bhima.
// CHANGE: Arjuna's sign, Bhima's old vow — the thighs are broken against the rule, Balarama's plough rises, and Krishna settles it.
window.SCENE = {
  assets: ['assets/myth/karna.glb', 'assets/myth/shalya.glb', 'assets/myth/yudhishthira.glb', 'assets/myth/shakuni.glb', 'assets/myth/sahadeva.glb', 'assets/myth/duryodhana.glb', 'assets/myth/bhima.glb', 'assets/myth/arjuna.glb',
    'assets/myth/nakula.glb', 'assets/myth/balarama.glb', 'assets/myth/krishna.glb', 'assets/myth/draupadi.glb', 'assets/myth/hunter.glb'],
  images: ['assets/paint/kv_day.jpg', 'assets/paint/kv_gold.jpg', 'assets/paint/as_night.jpg', 'assets/paint/pk_dusk.jpg', 'assets/paint/as_dawn.jpg'], setup: { bg: 0x000000, fog: null, fov: 35, bloom: null }, lines: window.STB_LINES,
  build(K, T) {
    const C = window.CINEMA(K, T); const KU = window.KURU(C, K);
    const { THREE, S, PI, TAU, clamp, lerp, ease, eo, hash, V3, Bt, Et, mat, GOLD, GOLD2, gltfChar, POSE, place, headPos, label, softTex } = C;
    const { sm, ov, act, look } = KU;
    const ch = (n, s) => gltfChar('assets/myth/' + n + '.glb', { seed: s });
    const SHL = ch('shalya', 3.9), YUD = ch('yudhishthira', 1.1), SHK = ch('shakuni', 2.6), SAH = ch('sahadeva', 5.2), DUR = ch('duryodhana', 4.4), BHM = ch('bhima', 2.2), ARJ = ch('arjuna', 3.3), NAK = ch('nakula', 7.1),
      BAL = ch('balarama', 8.1), KRS = ch('krishna', 6.6), DRA = ch('draupadi', 5.1), HN1 = ch('hunter', 1.9), HN2 = ch('hunter', 6.3);
    C.adorn(SHL, C.ADORN.king); C.adorn(YUD, C.ADORN.king); C.adorn(SHK, { haar: 1, kundala: 'gold' }); C.adorn(SAH, C.ADORN.warrior); C.adorn(DUR, C.ADORN.king); C.adorn(BHM, C.ADORN.warrior); C.adorn(ARJ, C.ADORN.warrior); C.adorn(NAK, C.ADORN.warrior);
    C.adorn(BAL, C.ADORN.king); C.adorn(KRS, C.ADORN.krishna); C.adorn(DRA, C.ADORN.king || {});
    const ALL = [SHL, YUD, SHK, SAH, DUR, BHM, ARJ, NAK, BAL, KRS, DRA, HN1, HN2]; const hideAll = () => { ALL.forEach(M => { M.root.visible = false; M.root.rotation.x = 0; }); KU.waterU.ripple.value = 0; KU.water.material.side = THREE.FrontSide; KU.thin('k', 1); KU.thin('p', 1); KU.army.k.g.visible = true; KU.army.p.g.visible = true; };
    const chK = KU.chariot({ flag: 'red', hub: 0xb8162a, canopy: 0x8a1a1a, base: '#6a1010', acc: '#f2c24a' }); const far = () => { chK.position.set(90, 0, 90); chK.rotation.set(0, 0, 0); };
    const L = KU.LAKE; const BANK = V3(L.x, 0, L.z + 31.5);    // the south bank (camera side), facing the water at -z
    // props: maces, a spear, a die, the plough, the standard
    const maceOf = () => { const g = new THREE.Group(); const h = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.0, 8), GOLD2); h.position.y = 0.4; g.add(h); const hd = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), GOLD); hd.position.y = 0.95; g.add(hd); S.add(g); C.hideable(g); return g; };
    const maceB = maceOf(), maceD = maceOf();
    const holdR = (M, o, tilt = 0, roll = 0) => { M.root.updateMatrixWorld(true); o.visible = true; o.position.copy(M.B.hand_r.getWorldPosition(V3(0, 0, 0))); o.rotation.set(tilt, M.root.rotation.y, roll); };
    const spear = new THREE.Group(); { const s2 = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 2.4, 6), mat(0x5a3a1a)); s2.position.y = 0; spear.add(s2); const tp = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.3, 8), mat(0xd8d8e0, { metalness: 0.9, roughness: 0.2 })); tp.position.y = 1.35; spear.add(tp); S.add(spear); C.hideable(spear); }
    const die = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.22), mat(0xf2ead8, { roughness: 0.4 })); S.add(die); C.hideable(die);
    const plough = new THREE.Group(); { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.6, 8), mat(0x6a4a2a)); p.position.y = 1.3; plough.add(p); const bl = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.05, 8, 20, PI * 0.8), GOLD); bl.position.set(0.1, 2.6, 0); bl.rotation.z = PI * 0.6; plough.add(bl); S.add(plough); C.hideable(plough); }
    const STD = new THREE.Group(); { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 6, 8), mat(0x4a3020)); p.position.y = 3; STD.add(p); const f = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.1), mat(0xb8162a, { side: THREE.DoubleSide })); f.position.set(0.95, 5.3, 0); STD.add(f);
      const sn = new THREE.Mesh(new THREE.CircleGeometry(0.34, 28), new THREE.MeshStandardMaterial({ color: 0xf2c24a, metalness: 0.8, roughness: 0.3, side: THREE.DoubleSide })); sn.position.set(0.95, 5.3, 0.02); STD.add(sn); S.add(STD); C.hideable(STD); }
    const bed = new THREE.Mesh(new THREE.CircleGeometry(27, 48), mat(0x3a4a30, { roughness: 1 })); bed.rotation.x = -PI / 2; bed.position.set(L.x, -3.1, L.z); S.add(bed); C.hideable(bed);
    const bubbles = new THREE.InstancedMesh(new THREE.SphereGeometry(0.03, 6, 4), new THREE.MeshBasicMaterial({ color: 0xcfe8ff, transparent: true, opacity: 0.6 }), 80); S.add(bubbles); C.hideable(bubbles); const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion();
    // dice hall memory (as Part 8)
    const HALL = V3(-160, 0, 40); const hall = new THREE.Group(); hall.position.copy(HALL); S.add(hall); C.hideable(hall);
    { const fl = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), mat(0x3a2418, { roughness: 0.4 })); fl.rotation.x = -PI / 2; fl.position.y = 0.01; hall.add(fl); const wl = new THREE.Mesh(new THREE.PlaneGeometry(16, 8), mat(0x2a1810)); wl.position.set(0, 4, -5); hall.add(wl);
      for (let i = -2; i <= 2; i++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 6, 16), mat(0x6a4a2a, { roughness: 0.5 })); p.position.set(i * 2.6, 3, -3.6); hall.add(p); const cap = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.25, 0.8), GOLD2); cap.position.set(i * 2.6, 6, -3.6); hall.add(cap); } }
    const PART = KU.partHUD(9); const HUD = (x2) => { C.HUD = x => { PART(x); if (x2) x2(x); }; };
    const macePose = k => ov(POSE.stand, { shR: [-0.6 - 2.0 * k, 0, -0.3], elR: [-0.4, 0, 0], curlR: 1.5 });
    const guard = (k, tired = 0) => ov(POSE.stand, { shR: [-1.2 - 1.2 * k, 0, -0.4], elR: [-0.9, 0, 0], curlR: 1.5, shL: [-0.8, 0, 0.5], elL: [-1.0, 0, 0], curlL: 1.2, spine: [0.15 + 0.2 * tired, 0, 0], drop: -0.08 - 0.08 * tired });
    const lie = (M, x, z, ry = 0) => { place(M, x, z, ry, 0.18); M.root.rotation.x = -PI / 2; };
    const tag = (s2, u, a0, a1) => x => label(x, s2, 540, 1180, 38, '#f2e2c0', sm(a0, a0 + 0.05, u) * (1 - sm(a1 - 0.05, a1, u)), 'EB Garamond', '600', 4);

    const SH = {
      // 01 — Karna's red wheel in the cold light of the last morning
      l01(t, u) { hideAll(); far(); look('dawn', { c: V3(4.6, 0, -2), exp: 0.85, sat: 0.6 }); chK.position.set(4.6, -0.12, -2); chK.rotation.set(0.12, PI, 0); chK.anim(t, 0); chK.updateMatrixWorld(true);
        const ws = chK.userData.wheels.map(w => w.getWorldPosition(V3(0, 0, 0))); const w = ws.reduce((a, b) => (b.z > a.z ? b : a)); C.cam(w.clone().add(V3(2.2 + u * 0.6, 0.8, 4.8)), w.clone().add(V3(-0.3, 0.5, 0)), { fov: 32, aper: 0.008 });
        HUD(x => label(x, 'DAY 18', 540, 300, 34, '#f2d79a', sm(0.2, 0.4, u), 'EB Garamond', '600', 6)); },
      // 02 — Shalya receives the command standard; conspicuous gaps in the ranks
      l02(t, u) { hideAll(); far(); look('day', { c: V3(0, 0, -12) }); KU.thin('k', 0.22); place(SHL, 1.5, -12, 0.2, 0); act(SHL, t, ov(POSE.stand, { shR: [-1.0 * sm(0.3, 0.6, u), 0, -0.3], elR: [-0.6, 0, 0], curlR: 1.5 }), { brow: 0.4, sad: 0.2 });
        STD.visible = true; STD.rotation.set(0, 0, 0); STD.position.set(0.5, 0, -12.4); C.cam(V3(lerp(3.2, 2.6, u), 1.8, -7.0), V3(1.2, 1.9, -12.5), { fov: 36 }); HUD(); },
      // 03 — composed Yudhishthira through his decision; Shalya's standard falls
      l03(t, u) { hideAll(); far(); look('day', { c: V3(0, 0, -6) }); KU.thin('k', 0.22); const th = sm(0.4, 0.55, u);
        if (u < 0.6) { place(YUD, 0, -4, PI, 0); act(YUD, t, ov(POSE.stand, { shR: [-2.6 + 1.6 * th, 0, -0.3], elR: [-1.4 * (1 - th), 0, 0], curlR: 1.5 * (1 - th) }), { angry: 0.5, brow: 0.7 }); if (th < 0.5) holdR(YUD, spear, 1.5); else { spear.visible = true; spear.position.set(0, 2.2, lerp(-5, -11, th)); spear.rotation.set(-PI / 2, 0, 0); }
          const h = headPos(YUD); C.cam(h.clone().add(V3(0.6, -0.05, -1.6)), h.clone().add(V3(0, -0.05, 0)), { fov: 30, aper: 0.006 }); }
        else { STD.visible = true; STD.position.set(0.5, 0, -12.4); STD.rotation.set(0, 0, sm(0.62, 0.95, u) * 1.45); C.cam(V3(4, 1.4, -4), V3(1.5, 3.0, -12), { fov: 40 }); } HUD(); },
      // 04 — a die tumbles near Shakuni; Sahadeva faces him; the die comes to rest
      l04(t, u) { hideAll(); far(); look('haze', { c: V3(-6, 0, -8) }); KU.thin('k', 0.2); const P = V3(-6, 0, -8); place(SHK, P.x, P.z, 0, 0); act(SHK, t, POSE.stand, { wide: 0.3, brow: 0.5, sad: 0.2 }); place(SAH, P.x, P.z + 2.6, PI, 0); act(SAH, t, ov(POSE.stand, { shR: [-0.9, 0, -0.2], elR: [-0.4, 0, 0], curlR: 1.5 }), { angry: 0.5 });
        const k = sm(0, 0.35, u) * 0.8 + sm(0.75, 0.95, u) * 0.2; die.visible = true; die.position.set(P.x + 0.6 + lerp(1.6, 0, k), 0.03 + Math.abs(Math.sin(k * 14)) * 0.12 * (1 - k), P.z + 1.4); die.rotation.set(k * 16, k * 9, 0);
        if (u < 0.35 || u > 0.72) C.cam(die.position.clone().add(V3(0.9, 0.3, 1.3)), P.clone().add(V3(0, 0.9, 0)), { fov: 34, aper: 0.006, focus: die.position }); else KU.two(headPos(SAH), headPos(SHK), { side: 1, fov: 34, dy: -0.2 });
        HUD(tag('SHAKUNI', u, 0.36, 0.55)); },
      // 05 — the wide battlefield; through the empty space Duryodhana walks away alone with his mace
      l05(t, u) { hideAll(); far(); look('haze', { c: V3(0, 0, 0), exp: 0.9, sat: 0.7 }); KU.thin('k', 0.03); KU.thin('p', 0.4); KU.litter.visible = true; const a = V3(-2, 0, -2), b = V3(14, 0, -10); KU.walk(DUR, t, a, b, Bt('l05'), Bt('l05') + 9, 'q_walk_loop', macePose(0.25), { sad: 0.3, brow: 0.4 }); holdR(DUR, maceD, 0.3);
        C.cam(V3(-8, 7, 16), V3(4, 0.5, -6), { fov: 44 }); HUD(); },
      // 06 — Dvaipayana: reeds bend, the water lies perfectly smooth; a brief underwater view reveals him
      l06(t, u) { hideAll(); far(); KU.litter.visible = false;
        if (u < 0.62) { look('dawn', { c: L, exp: 1.0 }); C.cam(BANK.clone().add(V3(-4 + u * 3, 1.3, 2)), L.clone().add(V3(0, 0.5, -4)), { fov: 40 }); }
        else { look('day', { c: L, fog: 0x1a4a55, fn: 0.5, ff: 11, exp: 1.1, sat: 0.8, hc: 0x7ab8c8, hi: 1.3, si: 1.2 }); bed.visible = true; KU.water.material.side = THREE.DoubleSide; place(DUR, L.x + 2, L.z + 2, 0.4, -2.6); act(DUR, t, ov(POSE.crossleg, {}), { close: 0.9 }); holdR(DUR, maceD, 0.2);
          bubbles.visible = true; for (let i = 0; i < 80; i++) { const h = hash(i), y = -2.4 + ((t * (0.3 + h * 0.3) + h * 5) % 2.4); m4.compose(V3(L.x + 2 + (hash(i + 1) - 0.5) * 3, y, L.z + 2 + (hash(i + 2) - 0.5) * 3), q4, V3(1, 1, 1)); bubbles.setMatrixAt(i, m4); } bubbles.instanceMatrix.needsUpdate = true;
          C.cam(V3(L.x + 2 + 2.4, -2.3, L.z + 2 + 3.2), V3(L.x + 2, -2.0, L.z + 2), { fov: 38 }); } HUD(); },
      // 07 — hunters point from the shore; the brothers arrive along the same bank
      l07(t, u) { hideAll(); far(); look('day', { c: BANK }); place(HN1, BANK.x - 2, BANK.z, PI + 0.3, 0); act(HN1, t, ov(POSE.stand, { shR: [-1.6, 0, -0.2], elR: [-0.1, 0, 0], curlR: 0.2 }), { brow: 0.3 }); place(HN2, BANK.x - 3, BANK.z + 0.8, PI + 0.5, 0); act(HN2, t, POSE.stand, {});
        if (u < 0.45) C.cam(BANK.clone().add(V3(1.0, 1.5, 4.5)), BANK.clone().add(V3(-2.2, 1.2, 0)), { fov: 36 });
        else { [YUD, BHM, ARJ, NAK, SAH].forEach((M, i) => { KU.walk(M, t, BANK.clone().add(V3(12 + i * 1.5, 0, 1 + (i % 2))), BANK.clone().add(V3(3 + i * 1.5, 0, 0.5 + (i % 2))), Bt('l07') + 0.6, Et('l07'), 'q_walk_loop', POSE.stand, { brow: 0.3 }); }); C.cam(BANK.clone().add(V3(0, 1.6, 6)), BANK.clone().add(V3(6, 1.3, 0)), { fov: 40 }); } HUD(); },
      // 08 — YUDHISHTHIRA (Sadaltager): the challenge carries over the lake; the brothers exchange a look
      l08(t, u) { hideAll(); far(); look('day', { c: BANK }); const B = BANK; place(YUD, B.x, B.z - 0.5, PI, 0); act(YUD, t, ov(POSE.stand, { shR: [-1.3, 0, -0.3], elR: [-0.2, 0, 0], curlR: 0.2 }), { brow: 0.4 }, { talk: K.voice('yudhishthira', t), energy: 0.5 });
        [[BHM, 1.4, 0.6], [ARJ, -1.4, 0.7], [NAK, 2.6, 1.4], [SAH, -2.6, 1.5]].forEach(([M, x, z], i) => { place(M, B.x + x, B.z + z, PI + (u > 0.65 ? (x > 0 ? -0.9 : 0.9) : 0), 0); act(M, t + i, POSE.stand, { wide: 0.4 * sm(0.6, 0.75, u), brow: 0.5 }); });
        if (u < 0.6) { const h = headPos(YUD); C.cam(h.clone().add(V3(0.5, -0.05, -2.0)), h.clone().add(V3(0, -0.05, 0)), { fov: 32, aper: 0.006 }); } else KU.two(headPos(BHM), headPos(ARJ), { side: -1, fov: 40, dy: -0.25 }); HUD(); },
      // 09 — a ripple breaks the surface; Bhima, Duryodhana and the arriving Balarama in one wide
      l09(t, u) { hideAll(); far(); look('day', { c: BANK }); KU.waterU.ripple.value = 1; KU.waterU.rc.value.set(L.x, 0, L.z + 22); const B = BANK, rise = sm(0.05, 0.35, u);
        place(DUR, L.x, L.z + 22 + 4 * sm(0.3, 0.6, u), PI * 0, lerp(-2.0, 0, rise)); act(DUR, t, macePose(0.3), { angry: 0.6 }); holdR(DUR, maceD, 0.3);
        place(BHM, B.x + 1.2, B.z - 1.0, PI, 0); act(BHM, t, macePose(0.4), { angry: 0.6 }); holdR(BHM, maceB, 0.3); KU.walk(BAL, t, B.clone().add(V3(-12, 0, 2)), B.clone().add(V3(-5, 0, 0.5)), Bt('l09') + 1.5, Et('l09'), 'q_walk_loop', POSE.stand, { brow: 0.3 });
        C.cam(B.clone().add(V3(1.5, 3.2, 10.5)), B.clone().add(V3(-1.5, 0.8, -3)), { fov: 56 }); HUD(tag('BALARAMA', u, 0.6, 0.98)); },
      // 10 — feet and fatigue tell who controls the contest; Balarama follows every exchange
      l10(t, u) { hideAll(); far(); look('day', { c: BANK }); const C0 = BANK.clone().add(V3(0, 0, 0.8)); const ph = t * 1.3; const dx = Math.sin(ph) * 0.6, push = u * 1.2;
        place(DUR, C0.x - 1.1 + dx * 0.3 + push * 0.3, C0.z, PI / 2, 0); act(DUR, t, guard(0.5 + 0.5 * Math.sin(ph * 2)), { angry: 0.6 }); holdR(DUR, maceD, 0.6 + 0.5 * Math.sin(ph * 2));
        place(BHM, C0.x + 1.1 + dx * 0.3 + push * 0.3, C0.z + 0.1, -PI / 2, 0); act(BHM, t, guard(0.4 + 0.4 * Math.sin(ph * 2 + 1.8), u), { angry: 0.5, sad: 0.3 * u }, { energy: 0.6 }); holdR(BHM, maceB, 0.6 + 0.5 * Math.sin(ph * 2 + 1.8));
        place(BAL, C0.x - 3.5, C0.z + 3, PI * 0.8, 0); act(BAL, t, POSE.proud, { look: [0.4 * Math.sin(ph), 0], brow: 0.3 });
        if (u < 0.5) C.cam(C0.clone().add(V3(0.3, 1.3, 4.6)), C0.clone().add(V3(0.2, 1.1, 0)), { fov: 40 }); else { const h = headPos(BAL); C.cam(h.clone().add(V3(0.6, -0.05, -1.6)), h.clone().add(V3(0, -0.05, 0)), { fov: 30, aper: 0.006 }); } HUD(); },
      // 11 — from Bhima's sightline: Arjuna's hand touches his own thigh; Bhima understands
      l11(t, u) { hideAll(); far(); look('day', { c: BANK }); const C0 = BANK.clone().add(V3(0, 0, 0.8)); place(ARJ, C0.x + 4, C0.z + 3.2, -PI * 0.75, 0); const tap = Math.max(0, Math.sin(t * 7)) * sm(0.15, 0.3, u) * (1 - sm(0.55, 0.6, u));
        act(ARJ, t, ov(POSE.stand, { shR: [-0.2 - 0.25 * tap, 0, -0.25], elR: [-0.7 - 0.4 * tap, 0, 0], curlR: 0.1 }), { brow: 0.5 });
        if (u < 0.6) { ARJ.root.updateMatrixWorld(true); const hp = ARJ.B.hand_r.getWorldPosition(V3(0, 0, 0)); C.cam(hp.clone().add(V3(-0.8, 0.3, -1.2)), hp, { fov: 30, aper: 0.02 }); }
        else { place(BHM, C0.x + 1.1, C0.z + 0.1, -PI / 2 + 0.7, 0); act(BHM, t, guard(0.5, 0.6), { brow: 0.7, angry: 0.4 * sm(0.75, 0.9, u) }); holdR(BHM, maceB, 0.6); const h = headPos(BHM); C.cam(h.clone().add(V3(-0.4, -0.05, 1.5)), h.clone().add(V3(0, -0.05, 0)), { fov: 30, aper: 0.006 }); } HUD(); },
      // 12 — the dice-hall vow: Draupadi's gaze; the clenched hand then and now
      l12(t, u) { hideAll(); far();
        if (u < 0.6) { hall.visible = true; look('tent', { c: HALL, exp: 1.1, sat: 0.55 }); KU.lights[0].intensity = 7; KU.lights[0].color.set(0xffa050); KU.lights[0].position.copy(HALL).add(V3(-1, 2.6, 2.5));
          place(DRA, HALL.x, HALL.z + 1, 0.2, 0); act(DRA, t, POSE.stand, { sad: 0.6, angry: 0.4, brow: 0.6 }); place(BHM, HALL.x + 1.6, HALL.z + 1.6, -0.6, 0); act(BHM, t, ov(POSE.stand, { curlR: 1.6, shR: [-0.2, 0, -0.2], elR: [-0.6, 0, 0] }), { angry: 0.9 });
          if (u < 0.32) { const h = headPos(DRA); C.cam(h.clone().add(V3(0.3, -0.05, 1.3)), h.clone().add(V3(0, -0.05, 0)), { fov: 30, aper: 0.01 }); } else { BHM.root.updateMatrixWorld(true); const hp = BHM.B.hand_r.getWorldPosition(V3(0, 0, 0)); C.cam(hp.clone().add(V3(0.5, 0.15, 0.6)), hp, { fov: 30, aper: 0.02 }); } }
        else { look('day', { c: BANK }); const C0 = BANK.clone().add(V3(0, 0, 0.8)); place(BHM, C0.x + 1.1, C0.z + 0.1, -PI / 2, 0); act(BHM, t, guard(0.6, 0.4), { angry: 0.8 }); holdR(BHM, maceB, 0.6); BHM.root.updateMatrixWorld(true); const hp = BHM.B.hand_r.getWorldPosition(V3(0, 0, 0)); C.cam(hp.clone().add(V3(0.5, 0.15, 0.6)), hp, { fov: 30, aper: 0.02 }); } HUD(); },
      // 13 — the blow in a distant composition; then the ripples from the fallen mace
      l13(t, u) { hideAll(); far(); look('gold', { c: BANK, sp: [-30, 14, -40] }); const C0 = BANK.clone().add(V3(0, 0, 0.8));
        if (u < 0.55) { const sw = sm(0.2, 0.35, u), fall = sm(0.35, 0.55, u); place(BHM, C0.x + 1.1, C0.z + 0.1, -PI / 2, 0); act(BHM, t, ov(guard(1 - sw * 1.4), { spine: [0.4 * sw, 0, 0] }), { angry: 0.9 }); holdR(BHM, maceB, 0.6 - 1.8 * sw);
          place(DUR, C0.x - 1.1, C0.z, PI / 2, -0.6 * fall); act(DUR, t, guard(0.5), { wide: 0.6 * sw }); DUR.root.rotation.z = 0; if (fall > 0.6) { lie(DUR, C0.x - 1.6, C0.z, PI / 2); } holdR(DUR, maceD, 0.6);
          C.cam(C0.clone().add(V3(-14, 4, 22)), C0.clone().add(V3(0, 1, 0)), { fov: 26 }); }
        else { maceD.visible = true; const mp = V3(L.x - 1.8, 0.05, L.z + 24.5); maceD.position.copy(mp); maceD.rotation.set(PI / 2, 0, 0.5); KU.waterU.ripple.value = 1; KU.waterU.rc.value.copy(mp); C.cam(mp.clone().add(V3(1.2, 0.6, 2.2)), mp.clone().add(V3(0, 0, -1)), { fov: 32, aper: 0.01 }); } HUD(); },
      // 14 — Balarama's plough rises; Krishna enters beside him; the plough settles while Bhima waits
      l14(t, u) { hideAll(); far(); look('gold', { c: BANK, sp: [-30, 14, -40] }); const C0 = BANK.clone().add(V3(0, 0, 0.8)); lie(DUR, C0.x - 1.6, C0.z, PI / 2); act(DUR, t, POSE.stand, { close: 0.6, sad: 0.6 });
        const up = sm(0.15, 0.35, u) * (1 - sm(0.7, 0.9, u)); place(BAL, C0.x - 3.5, C0.z + 2.4, PI * 0.75, 0); act(BAL, t, ov(POSE.stand, { shR: [-0.6 - 2.0 * up, 0, -0.3], elR: [-0.3, 0, 0], curlR: 1.5 }), { angry: 0.9 * (1 - sm(0.7, 0.9, u)), brow: 0.7 }); holdR(BAL, plough, -0.2, 0);
        KU.walk(KRS, t, C0.clone().add(V3(-6.5, 0, 4.5)), C0.clone().add(V3(-4.4, 0, 3.4)), Bt('l14') + 2.4, Bt('l14') + 4.2, 'q_walk_loop', ov(POSE.stand, { shL: [-0.8, 0, 0.3], elL: [-0.5, 0, 0], curlL: 0.2 }), { smile: 0.2 });
        place(BHM, C0.x + 1.4, C0.z + 0.6, -PI * 0.6, 0); act(BHM, t, POSE.stand, { sad: 0.3, brow: 0.4 }); maceB.visible = true; maceB.position.set(C0.x + 1.9, 0.2, C0.z + 0.5); maceB.rotation.set(0, 0, PI / 2);
        C.cam(C0.clone().add(V3(-1.4, 2.0, 11)), C0.clone().add(V3(-3.2, 1.4, 2.2)), { fov: 52 }); HUD(); },
      // 15 — the shore at dusk; the king still breathing under the CTA
      l15(t, u) { hideAll(); far(); look('dusk', { c: BANK }); const C0 = BANK.clone().add(V3(0, 0, 0.8)); lie(DUR, C0.x - 1.6, C0.z, PI / 2); act(DUR, t, ov(POSE.stand, { chest: [0.04 * Math.sin(t * 1.6), 0, 0] }), { close: 0.7, sad: 0.6 }); maceD.visible = true; maceD.position.set(L.x - 1.8, 0.05, L.z + 25.8); maceD.rotation.set(PI / 2, 0, 0.5);
        const h = headPos(DUR); const mid = h.clone().lerp(DUR.root.position, 0.5); C.cam(mid.clone().add(V3(0.9, 2.0, 2.2)), mid, { fov: 36, aper: 0.008 }); const a = eo(clamp(u * 3));
        C.HUD = x => { PART(x); label(x, 'Mahabharata · Shalya & Gada Parvas', 540, 300, 28, '#f2e2c0', a * 0.85, 'EB Garamond', '500', 1, true); label(x, '#kurukshetra18days', 540, 1640, 26, '#f2e2c0', a * 0.6, 'EB Garamond', '600', 2); }; },
    };
    const SRC = { l02: 'SHALYA PARVA', l06: 'GADA PARVA' };
    const SFX = [['wind', 0.2, 0.5], ['crowd', Bt('l02'), 0.2], ['whoosh', Bt('l03') + 2.4, 0.6], ['thud', Bt('l03') + 3.6, 0.5], ['dicethrow', Bt('l04'), 0.6], ['sword', Bt('l04') + 2.2, 0.3], ['wind', Bt('l05'), 0.6], ['rustle', Bt('l06'), 0.5], ['water', Bt('l06') + 4.4, 0.5],
      ['rustle', Bt('l07'), 0.4], ['splash', Bt('l09') + 0.4, 0.6], ['clang', Bt('l10') + 0.4, 0.5], ['clang', Bt('l10') + 1.8, 0.5], ['clang', Bt('l10') + 3, 0.4], ['heartbeat', Bt('l11'), 0.4], ['chime', Bt('l12'), 0.3], ['thud', Bt('l13') + 1.4, 0.7], ['splash', Bt('l13') + 3, 0.5],
      ['swell', Bt('l14'), 0.4], ['wind', Bt('l15'), 0.4]];
    const R = C.finish({ SH, SRC, SFX, onFrame: t => { KU.update(t); } });
    return Object.assign(R, KU.caps);
  },
};
