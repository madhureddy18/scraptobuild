// Kurukshetra 18 Days · PART 02 — The two charges (Days 2-9). CINEMA_KIT + KURU_SERIES + MOCAP (jog/walk) + Rhubarb lips (Bhishma).
// FILM: Arjuna won't strike his grandfather, so Krishna breaks his vow and charges Bhishma twice — and Bhishma welcomes death from his hands.
// CHANGE: the brothers understand there is no victory while Bhishma stands, and decide to ask him how.
window.SCENE = {
  assets: ['assets/myth/bhishma.glb', 'assets/myth/arjuna.glb', 'assets/myth/krishna.glb', 'assets/myth/bhima.glb', 'assets/myth/duryodhana.glb', 'assets/myth/yudhishthira.glb', 'assets/myth/nakula.glb', 'assets/myth/sahadeva.glb',
    'assets/myth/pprince.glb', 'assets/myth/rakshasa.glb', 'assets/myth/psoldier.glb', 'assets/myth/ksoldier.glb'],
  images: ['assets/paint/kv_day.jpg', 'assets/paint/kv_gold.jpg', 'assets/paint/as_night.jpg', 'assets/paint/pk_dusk.jpg', 'assets/paint/as_dawn.jpg'], setup: { bg: 0x000000, fog: null, fov: 35, bloom: null }, lines: window.STB_LINES,
  build(K, T) {
    const C = window.CINEMA(K, T); const KU = window.KURU(C, K);
    const { THREE, S, PI, TAU, clamp, lerp, ease, eo, hash, V3, Bt, Et, mat, GOLD, GOLD2, gltfChar, life, POSE, mixP, place, headPos, label, tube, softTex } = C;
    const { sm, ov, act, walk, look } = KU;
    const ch = (n, s) => gltfChar('assets/myth/' + n + '.glb', { seed: s });
    const BHS = ch('bhishma', 7.7), ARJ = ch('arjuna', 3.3), KRS = ch('krishna', 6.6), BHM = ch('bhima', 2.2), DUR = ch('duryodhana', 8.1), YUD = ch('yudhishthira', 1.1), NAK = ch('nakula', 4.4), SAH = ch('sahadeva', 5.5),
      IRA = ch('pprince', 9.2), ALA = ch('rakshasa', 3.6), PS = ch('psoldier', 4.1), PS2 = ch('psoldier', 6.3), PS3 = ch('psoldier', 8.8), KS = ch('ksoldier', 5.3);
    C.adorn(BHS, { haar: 1, pearls: true, keyura: true, kankana: true, belt: true }); C.adorn(ARJ, C.ADORN.warrior); C.adorn(KRS, C.ADORN.krishna); C.adorn(BHM, C.ADORN.warrior); C.adorn(DUR, C.ADORN.king); C.adorn(YUD, C.ADORN.king);
    C.adorn(NAK, { haar: 1, keyura: true, kankana: true }); C.adorn(SAH, { haar: 1, keyura: true, kankana: true }); C.adorn(IRA, C.ADORN.warrior); C.adorn(ALA, { keyura: true, belt: true });
    const ALL = [BHS, ARJ, KRS, BHM, DUR, YUD, NAK, SAH, IRA, ALA, PS, PS2, PS3, KS]; const hideAll = () => ALL.forEach(M => { M.root.visible = false; });
    const chA = KU.chariot({ flag: 'monkey', rail: 'gold', canopy: 0xe8b830, base: '#1a3a8a', acc: '#f2c24a', cloth: 0x2a5ac0 }), chB = KU.chariot({ flag: 'white', canopy: 0xf2eee0, base: '#e8e0c8', acc: '#d8a020', cloth: 0xf2eee0 });
    // bows, the Sudarshana, the whip, reins, family pennants, the lamp, Bhishma's tent glow
    const bowOf = () => { const g = new THREE.Group(); const P2 = []; for (let i = 0; i <= 20; i++) { const a = -0.62 + 1.24 * i / 20; P2.push(V3(0, Math.sin(a) * 0.95, -(1 - Math.cos(a)) * 0.45)); } g.add(new THREE.Mesh(tube(P2, u => 0.022 * (1.2 - Math.abs(u - 0.5)), 8, 40), mat(0x6a3a1a))); S.add(g); C.hideable(g); return g; };
    const bowA = bowOf(), bowB = bowOf();
    const holdBow = (M, b, down = 0) => { M.root.updateMatrixWorld(true); const hp = M.B.hand_l.getWorldPosition(V3(0, 0, 0)); const ry = M.root.rotation.y; b.visible = true; b.position.copy(hp); b.rotation.set(down * 1.2, ry + PI, down * 0.3); };
    const chakra = new THREE.Group(); { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.025, 10, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 2.6, 1.2) })); chakra.add(ring);
      for (let i = 0; i < 16; i++) { const sp = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.07, 4), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 2.2, 0.8) })); const a = i / 16 * TAU; sp.position.set(Math.cos(a) * 0.2, Math.sin(a) * 0.2, 0); sp.rotation.z = a - PI / 2; chakra.add(sp); }
      const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: new THREE.Color(2.6, 2.0, 0.8), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); gl.scale.setScalar(0.9); chakra.add(gl); S.add(chakra); C.hideable(chakra); }
    const band = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.18), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 2.0, 0.9), transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); S.add(band); C.hideable(band);
    const whip = new THREE.Mesh(new THREE.BufferGeometry(), mat(0x3a2414, { roughness: 0.7 })); S.add(whip); C.hideable(whip);
    const pennants = Array.from({ length: 8 }, (_, i) => { const g = new THREE.Group(); const p = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 3.4, 6), mat(0x6a4a2a)); p.position.y = 1.7; g.add(p); const f = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.5), mat(i % 2 ? 0xd8a020 : 0xb8162a, { side: THREE.DoubleSide })); f.position.set(0.42, 3.1, 0); g.add(f); S.add(g); C.hideable(g); return g; });
    const iraPen = (() => { const g = new THREE.Group(); const p = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 3.4, 6), mat(0x6a4a2a)); p.position.y = 1.7; g.add(p); const f = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.5), mat(0x3a8a5a, { side: THREE.DoubleSide })); f.position.set(0.42, 3.1, 0); g.add(f); S.add(g); C.hideable(g); return g; })();
    const lamp = KU.lamp(null, 1.6); C.hideable(lamp);
    const reinM = new THREE.MeshBasicMaterial({ color: 0x5a3a1a }); const reins = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1, 4), reinM); S.add(m); C.hideable(m); return m; });
    const reinsTo = (M, c, slack = 0) => { M.root.updateMatrixWorld(true); c.updateMatrixWorld(true); const hs = [M.B.hand_l, M.B.hand_r].map(b => b.getWorldPosition(V3(0, 0, 0)).add(V3(0, -0.12 * slack, 0))); const hp = c.userData.horses.map(h => h.userData.nose.getWorldPosition(V3(0, 0, 0)));
      KU.segment(reins[0], hs[0], hp[1]); KU.segment(reins[1], hs[1], hp[2]); reins.forEach(r => { r.visible = true; }); };
    const reinPose = ov(POSE.stand, { shL: [-0.9, 0, 0.15], shR: [-0.9, 0, -0.15], elL: [-0.5, 0, 0], elR: [-0.5, 0, 0], curlL: 1.3, curlR: 1.3 });
    const aimPose = { shL: [-1.5, 0.15, 0.1], elL: [0, 0, 0], curlL: 1.2, shR: [-1.45, -0.35, -0.2], elR: [-2.1, 0, 0], curlR: 0.9, chest: [0, 0.25, 0], neck: [0, -0.25, 0] };
    const slackAim = k => mixP(ov(POSE.stand, aimPose), ov(POSE.stand, { shL: [-0.6, 0.1, 0.15], elL: [-0.4, 0, 0], curlL: 1.2, shR: [-0.2, 0, -0.15], elR: [-0.5, 0, 0], neck: [0.2, 0, 0] }), k);
    const joined = k => ov(POSE.stand, { shL: [-0.5 * k, 0, 0.12], shR: [-0.5 * k, 0, -0.12], elL: [-0.7 * k, 0, -1.43 * k], elR: [-0.7 * k, 0, 1.43 * k], wrL: [0, -1.35 * k, 0], wrR: [0, 1.35 * k, 0], curlL: 0.05, curlR: 0.05, neck: [0.1 * k, 0, 0] });
    const PART = KU.partHUD(2); const HUD = () => { C.HUD = x => PART(x); };
    // geography for the charges: Arjuna's chariot at A facing Bhishma's at B across open ground
    const A = V3(-1, 0, 9), B = V3(1, 0, -9);
    const setCh = (t, o = {}) => { chA.position.copy(o.a || A); chA.rotation.y = PI / 2; chB.position.copy(o.b || B); chB.rotation.y = -PI / 2; chA.anim(t, o.sa || 0, o.tired || 0); chB.anim(t + 1, o.sb || 0); };
    // Krishna's charge: jump from the rail (t0), land, run toward Bhishma; returns his ground position
    const charge = (t, t0, o = {}) => { chA.updateMatrixWorld(true); const deck = chA.localToWorld(V3(0.7, 1.08, 0)), land = chA.localToWorld(V3(1.1, 0, -1.9)); const lt = t - t0;
      const target = V3(B.x - 2.6, 0, B.z + 2.6); let p, pose = POSE.stand;
      if (lt < 0) { p = deck; pose = ov(reinPose, { spine: [0.2 * clamp((lt + 0.4) / 0.4), 0, 0] }); }
      else if (lt < 0.55) { const s = lt / 0.55; p = deck.clone().lerp(land, s); p.y = lerp(deck.y, 0, s) + 0.9 * 4 * s * (1 - s); pose = ov(POSE.stand, { hipL: [-1.2, 0, 0.1], hipR: [-0.6, 0, -0.1], knL: [1.4, 0, 0], knR: [1.0, 0, 0], shL: [-1.4, 0, 0.4], shR: [-2.4, 0, -0.3], elR: [-0.4, 0, 0] }); }
      else { const s = clamp((lt - 0.55) / (o.run || 3.0)); p = land.clone().lerp(target, s * (o.reach ?? 1)); }
      place(KRS, p.x, p.z, Math.atan2(target.x - land.x, target.z - land.z), p.y); KRS.apply(life(KRS, t, ov(pose, { face: { angry: 0.7, squint: 0.4 } }), { energy: 0.4 }), t);
      if (lt > 0.55 && !o.stopped) C.mocap(KRS, 'q_jog_fwd_loop', lt, { loop: 'wrap', upper: false, speed: 0.75 }); return p; };

    const SH = {
      // 01 — recap: the white pennant beyond the Pandava campfire; morning cuts in
      l01(t, u) { hideAll(); if (u < 0.62) { look('dusk', { c: KU.PCAMP }); KU.lights[0].intensity = 8; KU.lights[0].position.copy(KU.PCAMP).add(V3(0, 1.2, 0)); setCh(t, { b: V3(2, 0, -9) }); C.cam(V3(2, 7.6, 52), V3(2.0, 6.1, -8.7), { fov: 8 }); }
        else { look('dawn', { sp: [-30, 10, 40] }); setCh(t); chB.stand(BHS, -0.45, 0, 0); act(BHS, t, POSE.stand, { angry: 0.2 }); const h = headPos(BHS); C.cam(h.clone().add(V3(1.6, -0.3, 3.6)), h.clone().add(V3(0, -0.2, 0)), { fov: 34 }); } HUD(); },
      // 02 — Days 2-9: Bhishma in the same frame across changing light, dust and ranks; the wear accumulates
      l02(t, u) { hideAll(); const d = Math.min(7, Math.floor(u * 8)); const L = ['dawn', 'day', 'haze', 'gold', 'day', 'haze', 'gold', 'dusk'][d]; look(L); setCh(t); KU.litter.visible = d > 1; KU.dust(0.3 + d * 0.08, V3(B.x, 0, B.z + 2), 0.6);
        chB.stand(BHS, -0.45, 0, 0); act(BHS, t, ov(POSE.stand, aimPose), { angry: 0.4 + d * 0.04, sad: d * 0.05 }); holdBow(BHS, bowB); const h = headPos(BHS); C.cam(h.clone().add(V3(1.3, -0.25, 2.8)), h.clone().add(V3(0, -0.25, 0)), { fov: 34, aper: 0.004 });
        C.grade({ sat: 1 - d * 0.04 }); HUD(); },
      // 03 — Arjuna's bow arm loses its tension when he sees his grandfather; Krishna sees it in the rail's shadow
      l03(t, u) { hideAll(); look('day', { sp: [20, 30, 40] }); setCh(t); bowB.visible = false; KU.litter.visible = true; chA.stand(ARJ, -0.45, 0, PI); chA.stand(KRS, 0.7, 0, PI); const k = sm(0.2, 0.6, u);
        act(ARJ, t, slackAim(k), { sad: 0.6 * k, brow: 0.5 * k, angry: 0.3 * (1 - k) }); holdBow(ARJ, bowA, k * 0.4); act(KRS, t, reinPose, { look: [0.8 * sm(0.55, 0.8, u), 0], angry: 0.2 * sm(0.6, 0.9, u) }); reinsTo(KRS, chA);
        if (u < 0.6) { const h = headPos(ARJ); C.cam(h.clone().add(V3(-0.7, -0.1, -1.5)), h.clone().add(V3(0, -0.12, 0)), { fov: 32, aper: 0.008 }); }
        else { const h = headPos(KRS); C.cam(h.clone().add(V3(0.9, -0.25, -0.9)), h.clone().add(V3(-0.2, -0.2, 0)), { fov: 32, aper: 0.008 }); } HUD(); },
      // 04 — Day 3: the reins slip slack; Krishna's jaw sets before he moves
      l04(t, u) { hideAll(); look('haze'); setCh(t); chA.stand(KRS, 0.7, 0, PI); chA.stand(ARJ, -0.45, 0, PI); act(ARJ, t, slackAim(1), { sad: 0.6 }); holdBow(ARJ, bowA, 0.4); const k = sm(0.1, 0.45, u);
        act(KRS, t, mixP(reinPose, ov(POSE.stand, { shL: [-0.3, 0, 0.15], shR: [-0.3, 0, -0.15], elL: [-0.6, 0, 0], elR: [-0.6, 0, 0], curlL: 0.3, curlR: 0.3 }), k), { angry: 0.8 * sm(0.45, 0.8, u), squint: 0.4 * sm(0.5, 0.9, u) }); reinsTo(KRS, chA, k);
        if (u < 0.45) { KRS.root.updateMatrixWorld(true); const hd = KRS.B.hand_r.getWorldPosition(V3(0, 0, 0)); C.cam(hd.clone().add(V3(0.5, 0.15, -0.5)), hd.clone().add(V3(0.3, -0.1, -0.3)), { fov: 34, aper: 0.02 }); }
        else { const h = headPos(KRS); C.cam(h.clone().add(V3(0.15, -0.05, -0.95)), h.clone().add(V3(0, -0.04, 0)), { fov: 28, aper: 0.01 }); } C.HUD = x => { PART(x); label(x, 'DAY 3', 540, 260, 30, '#f2d79a', sm(0.05, 0.2, u) * (1 - sm(0.8, 1, u)), 'EB Garamond', '600', 6); }; },
      // 05 — side-on track: Krishna leaps from the rail and runs; the Sudarshana throws one moving band of light across the waiting ranks
      l05(t, u, s) { hideAll(); look('haze'); setCh(t); reins.forEach(r => { r.visible = false; }); chA.stand(ARJ, -0.45, 0, PI); act(ARJ, t, POSE.stand, { wide: 0.6, brow: 0.6 }); const p = charge(t, s.t0 + 0.35, { run: 3.6, reach: 0.75 });
        chB.stand(BHS, -0.45, 0, 0); act(BHS, t, POSE.stand, { brow: 0.3 }); KRS.root.updateMatrixWorld(true); const hp = KRS.B.hand_r.getWorldPosition(V3(0, 0, 0)); chakra.visible = t > s.t0 + 0.8; chakra.position.copy(hp).add(V3(0, 0.25, 0)); chakra.rotation.set(0, KRS.root.rotation.y, t * 18);
        band.visible = chakra.visible; band.position.copy(chakra.position).add(V3(3.5, 0, 0)); band.scale.set(7, 1, 1); band.lookAt(band.position.clone().add(V3(0, 0, 1)));
        KU.dust(0.5, V3(p.x, 0, p.z), 0.4); C.cam(V3(p.x + 6.2, 1.25, p.z + 0.4), V3(p.x, 1.1, p.z), { fov: 40 }); C.grade({ bloom: 0.45, bloomT: 1.2 }); HUD(); },
      // 06 — the battle hushes: Bhishma lowers his bow and joins his hands; Krishna enters the edge of the still frame
      l06(t, u, s) { hideAll(); look('haze'); setCh(t, { a: V3(-1, 0, 40) }); chakra.visible = band.visible = false; KU.dust(0.25, V3(B.x, 0, B.z + 3), 0.6); const k = sm(0.25, 0.6, u);
        chB.stand(BHS, -0.45, 0, 0); act(BHS, t, mixP(ov(POSE.stand, aimPose), joined(1), k), { smile: 0.25 * k, brow: 0.2 }); if (k < 0.5) holdBow(BHS, bowB, k * 2); else { bowB.visible = true; bowB.position.copy(chB.localToWorld(V3(-0.6, 1.3, 0.6))); bowB.rotation.set(0.6, 0, 0.3); }
        const kp = V3(B.x - 2.6, 0, B.z + lerp(3.6, 2.6, sm(0.6, 1, u))); place(KRS, kp.x, kp.z, PI, 0); act(KRS, t, ov(POSE.stand, { shR: [-1.6, 0, -0.3], elR: [-0.5, 0, 0], curlR: 0.2 }), { angry: 0.5 }); KRS.root.updateMatrixWorld(true);
        chakra.visible = true; chakra.position.copy(KRS.B.hand_r.getWorldPosition(V3(0, 0, 0))).add(V3(0, 0.25, 0)); chakra.rotation.set(0, PI, t * 10);
        const h = headPos(BHS); C.cam(h.clone().add(V3(0.8, -0.5, 3.2)), h.clone().add(V3(0, -0.5, 0)), { fov: 36, aper: 0.004 }); HUD(); },
      // 07 — BHISHMA (Sadaltager): face open, gaze on Krishna; the last syllable hangs between them
      l07(t, u) { hideAll(); look('haze'); setCh(t, { a: V3(-1, 0, 40) }); chB.stand(BHS, -0.45, 0, 0); act(BHS, t, joined(1), { smile: 0.35, brow: 0.3, look: [0.1, -0.3] }, { talk: K.voice('bhishma', t), energy: 0.25 });
        bowB.visible = true; place(KRS, B.x - 2.6, B.z + 2.6, PI, 0); act(KRS, t, ov(POSE.stand, { shR: [-1.6, 0, -0.3], elR: [-0.5, 0, 0], curlR: 0.2 }), { angry: 0.3 * (1 - u), brow: 0.3 * u }); KRS.root.updateMatrixWorld(true);
        chakra.visible = true; chakra.position.copy(KRS.B.hand_r.getWorldPosition(V3(0, 0, 0))).add(V3(0, 0.25, 0)); chakra.rotation.set(0, PI, t * 10);
        if (u < 0.82) { const h = headPos(BHS); C.cam(h.clone().add(V3(0.3, -0.1, 1.2)), h.clone().add(V3(0, -0.06, 0)), { fov: 30, aper: 0.008 }); } else KU.two(headPos(BHS), headPos(KRS), { side: 1, fov: 34, up: 0.1, dy: -0.3 }); HUD(); },
      // 08 — Arjuna runs, catches Krishna's legs; momentum carries them half a step; they stop; their exchange under the narration
      l08(t, u, s) { hideAll(); look('haze'); setCh(t, { a: V3(-1, 0, 40) }); chakra.visible = false; const k = sm(0.05, 0.4, u); const kp = V3(B.x - 2.6, 0, B.z + 2.6 + 0.5 * sm(0.4, 0.55, u));
        place(KRS, kp.x, kp.z, PI + 0.2 * sm(0.55, 0.8, u), 0); act(KRS, t, ov(POSE.stand, { shR: [-0.6, 0, -0.2], elR: [-0.4, 0, 0] }), { angry: 0.2 * (1 - u), sad: 0.2 * u, look: [-0.3 * sm(0.55, 0.8, u), -0.4 * sm(0.55, 0.8, u)] });
        const ap = V3(kp.x + 0.1, 0, kp.z + lerp(5, 0.45, k)); place(ARJ, ap.x, ap.z, PI, 0);
        if (k < 1) { act(ARJ, t, POSE.stand, { brow: 0.7 }); C.mocap(ARJ, 'q_jog_fwd_loop', t, { loop: 'wrap', speed: 0.8 }); }
        else act(ARJ, t, ov(POSE.stand, { hipL: [-1.6, 0, 0.12], hipR: [-0.3, 0, -0.12], knL: [1.9, 0, 0], knR: [2.3, 0, 0], drop: -0.82, spine: [0.3, 0, 0], shL: [-1.2, 0, 0.1], shR: [-1.2, 0, -0.1], elL: [-1.2, 0, 0], elR: [-1.2, 0, 0], curlL: 1, curlR: 1 }), { sad: 0.6, brow: 0.6, look: [0, 0.5] });
        KU.two(headPos(KRS), headPos(ARJ).add(V3(0, -0.4, 0)), { side: -1, fov: 38, up: 0.0, dy: -0.4 }); HUD(); },
      // 09 — Day 4: Bhima at a distance; eight family pennants lower in staggered groups; Duryodhana's reaction
      l09(t, u) { hideAll(); look('day'); setCh(t, { b: V3(30, 0, -30), a: V3(-30, 0, 30) }); KU.dust(0.6, V3(0, 0, -3), 1); pennants.forEach((p, i) => { p.visible = true; const grp = Math.floor(i / 3); const k = sm(0.18 + grp * 0.15, 0.3 + grp * 0.15, u); p.position.set(-3.5 + i * 1.0, 0, -4 - (i % 2) * 0.8); p.rotation.set(0, 0, k * 1.45); });
        place(BHM, 0, 2.5, PI, 0); act(BHM, t, ov(POSE.stand, { shR: [-0.4, 0, -0.3], elR: [-0.8, 0, 0], curlR: 1.4 }), { angry: 0.7 });
        if (u < 0.72) C.cam(V3(1.5, 1.4, 9.5), V3(0, 1.2, -3), { fov: 36 }); else { place(DUR, 0, -14, 0, 0); act(DUR, t, POSE.stand, { angry: 0.7, sad: 0.3, brow: 0.5 }); const h = headPos(DUR); C.cam(h.clone().add(V3(0.3, -0.05, 1.1)), h.clone().add(V3(0, -0.05, 0)), { fov: 30, aper: 0.01 }); }
        C.HUD = x => { PART(x); label(x, 'DAY 4', 540, 260, 30, '#f2d79a', sm(0.02, 0.12, u) * (1 - sm(0.6, 0.7, u)), 'EB Garamond', '600', 6); }; },
      // 10 — Day 8: Iravan and Alambusha on opposite sides of the frame; Iravan's pennant disappears; survivors look back
      l10(t, u) { hideAll(); look('gold'); pennants.forEach(p => { p.visible = false; }); KU.dust(0.5, V3(0, 0, 0), 0.8); place(IRA, -0.9, 0.4, PI / 2, 0); place(ALA, 0.9, -0.4, -PI / 2, 0);
        act(IRA, t, ov(POSE.stand, { shR: [-1.2, 0, -0.3], elR: [-0.4, 0, 0], curlR: 1.4 }), { angry: 0.6 }); act(ALA, t, ov(POSE.stand, { shR: [-1.4, 0, -0.3], elR: [-0.4, 0, 0], curlR: 1.4 }), { angry: 0.9 });
        iraPen.visible = true; iraPen.position.set(-2.4, 0, 1.2); const k = sm(0.45, 0.62, u); iraPen.scale.set(1, 1 - k, 1); iraPen.visible = k < 0.99;
        if (u < 0.7) KU.two(headPos(IRA), headPos(ALA), { side: 1, fov: 38, dy: -0.4 }); else { place(IRA, 9, 9, 0, 0); IRA.root.visible = false; place(ALA, 9, 9, 0, 0); ALA.root.visible = false;
          [PS, PS2, PS3].forEach((M, i) => { place(M, -1 + i * 1.1, 3 + i * 0.4, PI + 0.2, 0); act(M, t, ov(POSE.stand, { neck: [0, 0.6, 0], chest: [0, 0.3, 0] }), { sad: 0.6, look: [0.6, 0] }); }); C.cam(V3(0.6, 1.5, 7.5), V3(0, 1.3, 3), { fov: 36, aper: 0.004 }); }
        C.HUD = x => { PART(x); label(x, 'DAY 8', 540, 260, 30, '#f2d79a', sm(0.02, 0.12, u) * (1 - sm(0.6, 0.7, u)), 'EB Garamond', '600', 6); }; },
      // 11 — Day 9: fleeing soldiers toward the camera around the stationary chariot; dust reveals Bhishma advancing behind them
      l11(t, u, s) { hideAll(); look('haze'); iraPen.visible = false; setCh(t, { a: V3(-1.5, 0, 4), b: V3(1, 0, lerp(-14, -8, u)), sb: 0.6 }); KU.dust(1, V3(0, 0, -4), 1.4);
        [PS, PS2, PS3].forEach((M, i) => { walk(M, t, V3(-3 + i * 2.4, 0, -5 - i * 1.2), V3(-2 + i * 2.6, 0, 9), s.t0 + i * 0.25, s.t1 + 1.5, 'q_jog_fwd_loop', POSE.stand, { brow: 0.7, wide: 0.5 }, { speed: 0.8 }); });
        chB.stand(BHS, -0.45, 0, 0); act(BHS, t, ov(POSE.stand, aimPose), { angry: 0.6 }); holdBow(BHS, bowB);
        C.cam(V3(0.5, 1.4, 10.5), V3(0.6, 2.2, -6), { fov: 40, shake: 0.008 }); C.HUD = x => { PART(x); label(x, 'DAY 9', 540, 260, 30, '#f2d79a', sm(0.02, 0.12, u) * (1 - sm(0.6, 0.7, u)), 'EB Garamond', '600', 6); }; },
      // 12 — the same side view: Krishna leaps again, this time a leather whip behind his hand
      l12(t, u, s) { hideAll(); look('haze'); setCh(t); bowB.visible = false; chA.stand(ARJ, -0.45, 0, PI); act(ARJ, t, POSE.stand, { wide: 0.6, brow: 0.6 }); const p = charge(t, s.t0 + 0.3, { run: 3.4, reach: 0.7 });
        chB.stand(BHS, -0.45, 0, 0); act(BHS, t, POSE.stand, { brow: 0.3 }); KRS.root.updateMatrixWorld(true); const hp = KRS.B.hand_r.getWorldPosition(V3(0, 0, 0)); const ry = KRS.root.rotation.y, bk = V3(-Math.sin(ry), 0, -Math.cos(ry));
        const W = Array.from({ length: 12 }, (_, i) => { const s2 = i / 11; return hp.clone().addScaledVector(bk, s2 * 1.6).add(V3(0, Math.sin(t * 8 - s2 * 5) * 0.25 * s2 - s2 * 0.4, Math.cos(t * 6 - s2 * 4) * 0.15 * s2)); });
        whip.visible = t > s.t0 + 0.8; whip.geometry.dispose(); whip.geometry = tube(W, v => 0.012 * (1 - v * 0.7), 6, 24);
        KU.dust(0.5, V3(p.x, 0, p.z), 0.4); C.cam(V3(p.x + 6.2, 1.25, p.z + 0.4), V3(p.x, 1.1, p.z), { fov: 40 }); HUD(); },
      // 13 — Arjuna stops him again; hold on the watching brothers as hope gives way to understanding
      l13(t, u) { hideAll(); look('haze'); setCh(t, { a: V3(-1, 0, 40) }); whip.visible = false; const kp = V3(B.x - 2.6, 0, B.z + 2.6); place(KRS, kp.x, kp.z, PI, 0); act(KRS, t, POSE.stand, { sad: 0.2 });
        place(ARJ, kp.x + 0.1, kp.z + 0.45, PI, 0); act(ARJ, t, ov(POSE.stand, { hipL: [-1.6, 0, 0.12], hipR: [-0.3, 0, -0.12], knL: [1.9, 0, 0], knR: [2.3, 0, 0], drop: -0.82, spine: [0.3, 0, 0], shL: [-1.2, 0, 0.1], shR: [-1.2, 0, -0.1], elL: [-1.2, 0, 0], elR: [-1.2, 0, 0] }), { sad: 0.6 });
        if (u < 0.35) KU.two(headPos(KRS), headPos(ARJ).add(V3(0, -0.4, 0)), { side: -1, fov: 38, dy: -0.4 });
        else { [[YUD, -1.4], [BHM, -0.3], [NAK, 0.8], [SAH, 1.8]].forEach(([M, x]) => { place(M, x, 12.5, PI, 0); act(M, t, POSE.stand, { brow: 0.4 * (1 - sm(0.5, 0.9, u)), sad: 0.6 * sm(0.5, 0.9, u), smile: 0.15 * (1 - sm(0.4, 0.6, u)) }); });
          const k = ease(sm(0.35, 1, u)); C.cam(V3(lerp(1.5, 0.6, k), 1.55, lerp(8.8, 9.6, k)), V3(0.2, 1.5, 12.5), { fov: 34, aper: 0.004 }); } HUD(); },
      // 14 — night: a lamp passes between the brothers; Yudhishthira looks toward the lit opening of Bhishma's tent; the decision lands in silence
      l14(t, u) { hideAll(); look('night', { c: V3(0, 0, -60) }); setCh(t); bowB.visible = false; const c0 = V3(KU.btent.position.x, 0, KU.btent.position.z + 22);
        [[YUD, 0], [BHM, -1.1], [ARJ, 1.1], [NAK, -2.1], [SAH, 2.1]].forEach(([M, x], i) => { place(M, c0.x + x, c0.z + (i ? 0.6 : 0), PI + x * 0.05, 0); act(M, t, POSE.stand, { sad: 0.3, brow: 0.3, look: M === YUD ? [0, 0.1] : [-x * 0.3, 0] }); });
        lamp.visible = true; lamp.position.set(c0.x + lerp(-2.4, 2.4, u), 1.1, c0.z + 0.35); KU.lights[0].intensity = 5; KU.lights[0].position.copy(lamp.position).add(V3(0, 0.3, 0.2)); KU.lights[0].color.set(0xffa050);
        KU.lights[1].intensity = 12; KU.lights[1].position.set(KU.btent.position.x, 2, KU.btent.position.z + 4); KU.lights[1].color.set(0xffb060);
        if (u < 0.55) { const h = headPos(YUD); C.cam(h.clone().add(V3(0.6, -0.15, -1.6)), h.clone().add(V3(0, -0.2, 0)), { fov: 34, aper: 0.008 }); }
        else { const h = headPos(YUD); C.cam(h.clone().add(V3(0.45, 0.1, 1.3)), KU.btent.position.clone().add(V3(0, 1.4, 3.5)), { fov: 30, aper: 0.004 }); } HUD(); },
      // 15 — end on the tent opening as the CTA plays; the lamp carries into Part 3
      l15(t, u) { hideAll(); look('night', { c: V3(0, 0, -60) }); setCh(t); lamp.visible = true; lamp.position.copy(KU.btent.position).add(V3(0.3, 1.0, 3.6)); KU.lights[1].intensity = 12; KU.lights[1].position.set(KU.btent.position.x, 2, KU.btent.position.z + 4);
        C.cam(KU.btent.position.clone().add(V3(1.2, 1.6, 12)), KU.btent.position.clone().add(V3(0, 1.4, 2)), { fov: 30 }); const a = eo(clamp(u * 3));
        C.HUD = x => { PART(x); label(x, 'Mahabharata · Bhishma Parva', 540, 300, 28, '#f2e2c0', a * 0.85, 'EB Garamond', '500', 1, true); label(x, '#kurukshetra18days', 540, 1640, 26, '#f2e2c0', a * 0.6, 'EB Garamond', '600', 2); }; },
    };
    const SRC = { l02: 'BHISHMA PARVA' };
    const SFX = [['fire', 0.2, 0.4], ['wind', Bt('l02'), 0.3], ['bowshot', Bt('l02') + 1.0, 0.5], ['arrowpass', Bt('l02') + 2.5, 0.5], ['crowd', Bt('l02') + 0.5, 0.35], ['horse', Bt('l03') + 0.5, 0.3],
      ['whoosh', Bt('l05') + 0.35, 0.7], ['thud', Bt('l05') + 0.9, 0.7], ['zap', Bt('l05') + 1.0, 0.6], ['riser', Bt('l05') + 1.0, 0.5], ['swell', Bt('l06') + 0.3, 0.6], ['wind', Bt('l06') + 0.3, 0.4],
      ['thud', Bt('l08') + 1.2, 0.6], ['crowd', Bt('l09'), 0.5], ['thud', Bt('l09') + 1.6, 0.5], ['thud', Bt('l09') + 2.3, 0.5], ['thud', Bt('l09') + 3.0, 0.5], ['crow', Bt('l10') + 2.5, 0.4],
      ['rumble', Bt('l11'), 0.7], ['hooves', Bt('l11') + 0.3, 0.6], ['whoosh', Bt('l12') + 0.3, 0.7], ['thud', Bt('l12') + 0.85, 0.7], ['sword', Bt('l12') + 1.3, 0.4], ['owl', Bt('l14') + 0.5, 0.4], ['wind', Bt('l15'), 0.4]];
    const R = C.finish({ SH, SRC, SFX, onFrame: t => { KU.update(t); } });
    return Object.assign(R, KU.caps);
  },
};
