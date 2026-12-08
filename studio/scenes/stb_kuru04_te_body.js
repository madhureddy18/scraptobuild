// Kurukshetra 18 Days · PART 04 — The garland (Days 11-12). CINEMA_KIT + KURU_SERIES + MOCAP walks + Rhubarb lips (Duryodhana).
// FILM: with Bhishma down, Karna rides and Drona commands; Duryodhana wants Yudhishthira alive, so Arjuna is lured away — and on Day 12
// Bhagadatta's Vaishnavastra flies at Arjuna. CHANGE: Krishna takes it on his chest and it becomes a garland; Drona plans something worse.
window.SCENE = {
  assets: ['assets/myth/bhishma.glb', 'assets/myth/karna.glb', 'assets/myth/drona.glb', 'assets/myth/duryodhana.glb', 'assets/myth/arjuna.glb', 'assets/myth/krishna.glb', 'assets/myth/yudhishthira.glb', 'assets/myth/bhagadatta.glb',
    'assets/myth/ksoldier.glb', 'assets/myth/psoldier.glb'],
  images: ['assets/paint/kv_day.jpg', 'assets/paint/kv_gold.jpg', 'assets/paint/as_night.jpg', 'assets/paint/pk_dusk.jpg', 'assets/paint/as_dawn.jpg'], setup: { bg: 0x000000, fog: null, fov: 35, bloom: null }, lines: window.STB_LINES,
  build(K, T) {
    const C = window.CINEMA(K, T); const KU = window.KURU(C, K);
    const { THREE, S, PI, TAU, clamp, lerp, ease, eo, hash, rng, V3, Bt, Et, mat, GOLD, GOLD2, RUBY, gltfChar, life, POSE, mixP, place, headPos, label, tube, softTex, lathe } = C;
    const { sm, ov, act, walk, look } = KU;
    const ch = (n, s) => gltfChar('assets/myth/' + n + '.glb', { seed: s });
    const BHS = ch('bhishma', 7.7), KAR = ch('karna', 1.7), DRO = ch('drona', 8.8), DUR = ch('duryodhana', 8.1), ARJ = ch('arjuna', 3.3), KRS = ch('krishna', 6.6), YUD = ch('yudhishthira', 1.1), BHG = ch('bhagadatta', 4.9),
      KS = ch('ksoldier', 5.3), KS2 = ch('ksoldier', 7.4), PS = ch('psoldier', 4.1);
    C.adorn(BHS, { haar: 1, pearls: true, keyura: true, kankana: true, belt: true }); C.adorn(KAR, Object.assign({}, C.ADORN.warrior, { haar: 3, pendant: 'emerald' })); C.adorn(DRO, C.ADORN.sage); C.adorn(DUR, C.ADORN.king); C.adorn(ARJ, C.ADORN.warrior);
    C.adorn(KRS, Object.assign({}, C.ADORN.krishna, { mala: null })); C.adorn(YUD, C.ADORN.king); C.adorn(BHG, C.ADORN.king);
    const ALL = [BHS, KAR, DRO, DUR, ARJ, KRS, YUD, BHG, KS, KS2, PS]; const hideAll = () => ALL.forEach(M => { M.root.visible = false; });
    const chA = KU.chariot({ flag: 'monkey', rail: 'gold', canopy: 0xe8b830, base: '#1a3a8a', acc: '#f2c24a', cloth: 0x2a5ac0 }), chK = KU.chariot({ flag: 'red', canopy: 0xb8162a, base: '#6a0a12', acc: '#f2c24a', hub: RUBY, rim: 0xd81420 });
    const chY = KU.chariot({ flag: 0xf0e0a0, canopy: 0xe8dcc0, base: '#e8d8b0', acc: '#2a5ac0' });
    const far = (...cs) => cs.forEach(c => { c.position.set(80, 0, 80); });
    // arrow bed (from Part 3)
    const BED = V3(-2, 0, -3); const bedArrows = new THREE.Group(); S.add(bedArrows); C.hideable(bedArrows);
    { const r = rng(5); for (let i = 0; i < 70; i++) { const a = KU.arrow(0.85); a.position.set(BED.x + (r() - 0.5) * 0.55, 0.32, BED.z - 0.85 + r() * 1.8); a.rotation.set((r() - 0.5) * 0.5, r() * TAU, (r() - 0.5) * 0.5); bedArrows.add(a); }
      for (let i = 0; i < 16; i++) { const a = KU.arrow(0.9); a.position.set(BED.x + (r() - 0.5) * 0.4, 0.85, BED.z - 0.7 + r() * 1.5); a.rotation.set((r() - 0.5) * 0.6, r() * TAU, (r() - 0.5) * 0.6); bedArrows.add(a); } }
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 1.9), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.9, 1.3), transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false })); strip.rotation.x = -PI / 2; strip.position.set(BED.x, 0.05, BED.z); S.add(strip); C.hideable(strip);
    const lie = (M, t, face = {}) => { place(M, 0, 0, 0, 0); M.apply(life(M, t, ov(POSE.stand, { face, shL: [0.1, 0, 0.3], shR: [0.1, 0, -0.3] }), { energy: 0.06 }), t); M.root.rotation.set(-PI / 2, 0, 0); M.root.position.set(BED.x, 0.7, BED.z + 0.95); };
    // command tent: big tent around the marker table; the markers
    const TB = KU.TABLE.clone(); const ctent = KU.tent({ col: 0x8a5a3a, band: 0xd8a020, r: 4.6, h: 4.4 }); ctent.position.copy(TB); ctent.rotation.y = PI; ctent.children.forEach(c => { if (c.geometry && c.geometry.type === 'CylinderGeometry' && c.geometry.parameters.radiusTop < 0.1) c.visible = false; });
    const tbl = KU.table; const MK = tbl.userData.mk; const mYud = MK(0xf0e0a0, true), mArj = MK(0x3a6ad0, true), mBhm = MK(0x2a5ac0, false), mNak = MK(0x2a8a6a, false), mSah = MK(0x6a5ab0, false);
    const arc = Array.from({ length: 13 }, (_, i) => MK(0xb8162a, i === 6));
    const setMarkers = (o = {}) => { const s0 = o.split ?? 0; mYud.position.set(-0.15, 0.95, 0.25); mArj.position.set(-0.05 + s0 * 0.75, 0.95, 0.22 - s0 * 0.25); mBhm.position.set(-0.32, 0.95, 0.3); mNak.position.set(-0.45, 0.95, 0.2); mSah.position.set(-0.55, 0.95, 0.28);
      const n = Math.floor((o.arc ?? 0) * 13); arc.forEach((m, i) => { const a = PI * (0.15 + 0.7 * i / 12); m.visible = i < n; m.position.set(Math.cos(a) * 0.5, 0.95, -0.15 + Math.sin(a) * 0.3); }); };
    // standard of command: a tall pole with a gold disc, passed from hand to hand
    const cmd = new THREE.Group(); { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 3.4, 8), mat(0x6a4a2a)); p.position.y = 1.7; cmd.add(p); const d = new THREE.Mesh(new THREE.CircleGeometry(0.28, 32), mat(0xe8b830, { metalness: 0.6, roughness: 0.3, side: THREE.DoubleSide })); d.position.y = 3.45; cmd.add(d);
      const f = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.5), mat(0xb8162a, { side: THREE.DoubleSide })); f.position.set(0.46, 2.95, 0); cmd.add(f); S.add(cmd); C.hideable(cmd); }
    // Supratika (the great elephant), the water bowl, the Vaishnavastra, the garland
    const SUP = KU.elephant({ cloth: 0x7a1a2a, skin: 0x72696b }); SUP.scale.setScalar(1.35); C.hideable(SUP);
    const bowl = new THREE.Group(); { const b = new THREE.Mesh(lathe([[0, 0], [0.16, 0.01], [0.2, 0.08], [0.21, 0.11]], 24), mat(0xa0703a, { metalness: 0.5, roughness: 0.4, side: THREE.DoubleSide })); bowl.add(b);
      const w = new THREE.Mesh(new THREE.CircleGeometry(0.19, 32), new THREE.MeshStandardMaterial({ color: 0x4a7088, roughness: 0.05, metalness: 0.3 })); w.rotation.x = -PI / 2; w.position.y = 0.09; bowl.add(w); bowl.userData.w = w; S.add(bowl); C.hideable(bowl); }
    const rings = [0, 1, 2].map(() => { const r = new THREE.Mesh(new THREE.TorusGeometry(1, 0.004, 4, 32), new THREE.MeshBasicMaterial({ color: 0xd8e8f0, transparent: true, opacity: 0.6 })); r.rotation.x = PI / 2; S.add(r); C.hideable(r); return r; });
    const astra = new THREE.Group(); { const core = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.06, 1.6, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 2.4, 1.6) })); core.rotation.z = PI / 2; astra.add(core);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.4, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 2.8, 1.8) })); tip.rotation.z = -PI / 2; tip.position.x = 0.95; astra.add(tip);
      const g1 = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: new THREE.Color(2.4, 2.0, 1.2), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); g1.scale.set(2.4, 1.2, 1); astra.add(g1); S.add(astra); C.hideable(astra); }
    const NP = 90; const petals = new THREE.InstancedMesh(new THREE.SphereGeometry(0.022, 8, 6), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7 }), NP); { const c = new THREE.Color(); for (let i = 0; i < NP; i++) petals.setColorAt(i, c.setHex([0xf6f0e6, 0xff7a1a, 0xc8102e, 0xffd23a, 0x2e8b57][i % 5])); } S.add(petals); C.hideable(petals);
    const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion();
    // garland curve on Krishna's chest (world), from his body frame
    const garlandPts = M => { M.root.updateMatrixWorld(true); const n = M.B.neck_01.getWorldPosition(V3(0, 0, 0)); const ry = M.root.rotation.y, f = V3(Math.sin(ry), 0, Math.cos(ry)), sd = V3(Math.cos(ry), 0, -Math.sin(ry));
      return Array.from({ length: NP }, (_, i) => { const s = i / (NP - 1), a = (s - 0.5) * PI * 1.6; return n.clone().addScaledVector(sd, Math.sin(a) * 0.17).addScaledVector(f, 0.11 + Math.cos(a) * 0.07).add(V3(0, -0.07 - Math.cos(a) * 0.42 * Math.cos(a), 0)); }); };
    const sams = new THREE.Group(); S.add(sams); C.hideable(sams); { const r = rng(9); for (let i = 0; i < 6; i++) { const c = KU.chariot({ flag: 0xb8162a, canopy: 0x6a1a1a, base: '#5a1010' }); S.remove(c); c.scale.setScalar(1); c.position.set((r() - 0.5) * 10, 0, -i * 5); sams.add(c); } }
    const PART = KU.partHUD(4); const HUD = (x2) => { C.HUD = x => { PART(x); if (x2) x2(x); }; }; const dayTag = (d, u) => x => label(x, d, 540, 260, 30, '#f2d79a', sm(0.02, 0.12, u) * (1 - sm(0.7, 0.85, u)), 'EB Garamond', '600', 6);
    const aimPose = { shL: [-1.5, 0.15, 0.1], elL: [0, 0, 0], curlL: 1.2, shR: [-1.45, -0.35, -0.2], elR: [-2.1, 0, 0], curlR: 0.9, chest: [0, 0.25, 0], neck: [0, -0.25, 0] };
    const reinPose = ov(POSE.stand, { shL: [-0.9, 0, 0.15], shR: [-0.9, 0, -0.15], elL: [-0.5, 0, 0], elR: [-0.5, 0, 0], curlL: 1.3, curlR: 1.3 });
    const kneel = ov(POSE.stand, { hipL: [-1.6, 0, 0.12], hipR: [-0.2, 0, -0.12], knL: [1.9, 0, 0], knR: [2.3, 0, 0], drop: -0.8, spine: [0.15, 0, 0] });
    const tentL = () => { KU.lights[0].intensity = 9; KU.lights[0].position.copy(TB).add(V3(-0.9, 1.4, -0.5)); KU.lights[0].color.set(0xffa050); KU.lights[1].intensity = 3; KU.lights[1].position.copy(TB).add(V3(1.5, 3, 2)); };

    const SH = {
      // 01 — recap: the arrow bed with its strip of daylight underneath
      l01(t, u) { hideAll(); far(chA, chK, chY); look('day'); bedArrows.visible = strip.visible = true; lie(BHS, t, { close: 0.3 }); const k = ease(u); C.cam(V3(BED.x + lerp(3.2, 2.6, k), 0.32, BED.z + 0.4), V3(BED.x, 0.45, BED.z), { fov: 36, aper: 0.006 }); HUD(); },
      // 02 — Karna places one hand on his rail (red standard, red hub); match to his kneeling at Bhishma's side
      l02(t, u) { hideAll(); far(chA, chY); look('dawn'); if (u < 0.5) { chK.position.set(4, 0, -8); chK.rotation.y = -PI / 2; chK.anim(t, 0); place(KAR, 4.9, -7.0, PI, 0); act(KAR, t, ov(POSE.stand, { shR: [-0.7, 0, -0.35], elR: [-0.6, 0, 0], curlR: 1.1 }), { brow: 0.2 });
          KAR.root.updateMatrixWorld(true); const hp = KAR.B.hand_r.getWorldPosition(V3(0, 0, 0)); C.cam(hp.clone().add(V3(0.55, 0.15, 0.7)), hp.clone().add(V3(0, 0.05, 0)), { fov: 34, aper: 0.02 }); }
        else { far(chK); bedArrows.visible = strip.visible = true; lie(BHS, t, { close: 0.2 }); place(KAR, BED.x + 0.75, BED.z - 0.4, -PI / 2, 0); act(KAR, t, ov(kneel, { shR: [-0.7, 0, -0.35], elR: [-0.6, 0, 0], curlR: 1.1 }), { sad: 0.5 });
          KAR.root.updateMatrixWorld(true); const hp = KAR.B.hand_r.getWorldPosition(V3(0, 0, 0)); C.cam(hp.clone().add(V3(0.55, 0.15, 0.7)), hp.clone().add(V3(0, 0.05, 0)), { fov: 34, aper: 0.02 }); } HUD(); },
      // 03 — Bhishma past Karna's shoulder; at "Kunti" Karna's fingers slowly unclench; intimate
      l03(t, u) { hideAll(); far(chA, chK, chY); look('dawn', { exp: 0.95 }); bedArrows.visible = strip.visible = true; lie(BHS, t, { close: 0, look: [0.6, 0], smile: 0.1 }, { talk: 0 }); place(KAR, BED.x + 0.75, BED.z - 0.4, -PI / 2, 0); const k = sm(0.55, 0.9, u);
        act(KAR, t, ov(kneel, { shR: [-0.5, 0, -0.2], elR: [-0.4, 0, 0], curlR: lerp(1.5, 0.1, k) }), { sad: 0.5 + 0.3 * k, brow: 0.5 * k });
        if (u < 0.55) { const h = headPos(KAR); C.cam(h.clone().add(V3(0.45, 0.25, 0.6)), headPos(BHS), { fov: 32, aper: 0.01 }); } else { KAR.root.updateMatrixWorld(true); const hp = KAR.B.hand_r.getWorldPosition(V3(0, 0, 0)); C.cam(hp.clone().add(V3(0.4, 0.2, 0.45)), hp, { fov: 30, aper: 0.025 }); } HUD(); },
      // 04 — Day 11: the command standard passes to Drona, wide, with Bhishma's old place visible
      l04(t, u) { hideAll(); far(chA, chK, chY); look('day'); bedArrows.visible = strip.visible = true; lie(BHS, t, { close: 0.4 }); const P0 = V3(BED.x + 3.2, 0, BED.z - 2.6); place(DRO, P0.x, P0.z, -PI / 2, 0); place(DUR, P0.x + 1.3, P0.z, PI / 2, 0);
        const k = sm(0.3, 0.7, u); act(DRO, t, ov(POSE.stand, { shR: [-1.1 * k, 0, -0.2], elR: [-0.4, 0, 0], curlR: 1.4 }), { brow: 0.2 }); act(DUR, t, ov(POSE.stand, { shR: [-1.1 * (1 - k * 0.5), 0, -0.2], elR: [-0.4, 0, 0], curlR: 1.4 }), { angry: 0.2 });
        cmd.visible = true; DRO.root.updateMatrixWorld(true); DUR.root.updateMatrixWorld(true); const a = DUR.B.hand_r.getWorldPosition(V3(0, 0, 0)), b = DRO.B.hand_r.getWorldPosition(V3(0, 0, 0)); cmd.position.copy(a.lerp(b, k)).add(V3(0, -1.2, 0));
        C.cam(V3(BED.x + 4.4, 1.7, BED.z + 3.6), V3(P0.x + 0.4, 1.3, P0.z), { fov: 40, aper: 0.003 }); HUD(dayTag('DAY 11', u)); },
      // 05 — the command tent: Duryodhana singles out Yudhishthira's marker and closes his hand around it
      l05(t, u) { hideAll(); cmd.visible = false; look('tent', { c: TB }); tentL(); setMarkers(); place(DUR, TB.x, TB.z + 1.15, PI, 0); const k = sm(0.35, 0.75, u);
        act(DUR, t, ov(POSE.stand, { spine: [0.35 * k, 0, 0], shR: [-1.0 * k, 0.2, -0.1], elR: [-0.8 * k, 0, 0], curlR: lerp(0.3, 1.5, sm(0.65, 0.85, u)) }), { smile: 0.3 * k, look: [0, -0.6] }); place(DRO, TB.x - 0.2, TB.z - 1.3, 0, 0); act(DRO, t, POSE.stand, { brow: 0.2, look: [0, -0.5] });
        if (u > 0.82) { DUR.root.updateMatrixWorld(true); mYud.position.copy(tbl.worldToLocal(DUR.B.hand_r.getWorldPosition(V3(0, 0, 0)).add(V3(0, -0.05, 0)))); }
        tbl.updateMatrixWorld(true); const mp = tbl.localToWorld(V3(-0.15, 0.95, 0.25)); C.cam(mp.clone().add(V3(0.45, 0.55, 0.75)), mp.clone().add(V3(0, 0.05, 0)), { fov: 34, aper: 0.02 }); HUD(); },
      // 06 — DURYODHANA (Alnilam): privately across the table; Drona in the depth of field
      l06(t, u) { hideAll(); look('tent', { c: TB }); tentL(); setMarkers(); place(DUR, TB.x, TB.z + 1.15, PI, 0); act(DUR, t, ov(POSE.stand, { spine: [0.2, 0, 0], shR: [-0.5, 0, -0.1], elR: [-1.2, 0, 0], curlR: 1.5 }), { smile: 0.35, look: [0, -0.1] }, { talk: K.voice('duryodhana', t), energy: 0.25 });
        place(DRO, TB.x - 0.2, TB.z - 1.3, 0, 0); act(DRO, t, POSE.stand, { brow: 0.3 * sm(0.5, 0.9, u), sad: 0.1 }); const h = headPos(DUR); C.cam(h.clone().add(V3(-0.35, -0.05, -1.25)), h.clone().add(V3(0, -0.05, 0)), { fov: 32, aper: 0.004 }); HUD(); },
      // 07 — Drona separates Arjuna's marker from Yudhishthira's; hold the gap
      l07(t, u) { hideAll(); look('tent', { c: TB }); tentL(); setMarkers({ split: sm(0.2, 0.6, u) }); place(DRO, TB.x - 0.2, TB.z - 1.05, 0, 0); act(DRO, t, ov(POSE.stand, { spine: [0.35, 0, 0], shR: [-1.0, 0.2, -0.1], elR: [-0.7, 0, 0], curlR: 1.2 }), { brow: 0.3 });
        place(DUR, TB.x, TB.z + 1.15, PI, 0); act(DUR, t, POSE.stand, { smile: 0.2 }); tbl.updateMatrixWorld(true); const mp = tbl.localToWorld(V3(0.15, 0.95, 0.15)); C.cam(mp.clone().add(V3(0.1, 0.85, 0.9)), mp, { fov: 32, aper: 0.015 }); HUD(); },
      // 08 — open field: the Samshaptakas draw Arjuna's chariot toward the far horizon; Yudhishthira's banner on the opposite side
      l08(t, u) { hideAll(); far(chK); look('day'); const k = ease(u); chA.position.set(lerp(-6, -40, k), 0, lerp(2, -10, k)); chA.rotation.y = PI * 0.9; chA.anim(t, 1); sams.visible = true; sams.position.set(lerp(-14, -48, k), 0, lerp(-2, -16, k)); sams.children.forEach((c, i) => c.anim(t + i, 1));
        chY.position.set(8, 0, 4); chY.rotation.y = PI / 2; chY.anim(t, 0); KU.dust(0.8, chA.position, 1); C.cam(V3(2, 2.4, 12), chA.position.clone().add(V3(0, 1.8, 0)), { fov: 40 }); HUD(); },
      // 09 — Day 12: dust trembles in a water bowl before Supratika's foot enters; tilt up to Bhagadatta
      l09(t, u) { hideAll(); far(chY, chK); far(chA, chY, chK); sams.visible = false; look('day'); const BW = V3(4, 0, -2); bowl.visible = true; bowl.position.copy(BW); const step = Math.floor(t * 1.6);
        rings.forEach((r, i) => { r.visible = true; const ph = ((t * 1.6 + i / 3) % 1); r.position.copy(BW).add(V3(0, 0.095, 0)); r.scale.setScalar(0.02 + ph * 0.17); r.material.opacity = 0.6 * (1 - ph); });
        SUP.visible = true; const k = sm(0.2, 0.55, u); SUP.position.set(BW.x - 3.2 + k * 1.2, 0, BW.z - 0.6); SUP.rotation.y = 0; SUP.walk(t, 0.4); place(BHG, 0, 0, PI / 2, 0); SUP.updateMatrixWorld(true); const seat = SUP.localToWorld(V3(-0.2, 3.7, 0)); place(BHG, seat.x, seat.z, PI / 2, seat.y);
        act(BHG, t, ov(POSE.sit, { shR: [-0.9, 0, -0.2], elR: [-0.5, 0, 0], curlR: 1.4 }), { close: 0.55, brow: 0.3 });
        if (u < 0.5) C.cam(BW.clone().add(V3(0.6, 0.35, 0.7)), BW.clone().add(V3(-0.2, 0.12, 0)), { fov: 34, aper: 0.03 }); else { const k2 = ease(sm(0.5, 1, u)); C.cam(V3(BW.x + 2.8, lerp(0.6, 2.6, k2), BW.z + 6.5), V3(seat.x, lerp(1.0, seat.y + 0.6, k2), seat.z), { fov: 42 }); } HUD(dayTag('DAY 12', u)); },
      // 10 — close: the forehead cloth holding up the old king's heavy eyelids; a moment of human effort above the immense animal
      l10(t, u) { hideAll(); far(chY, chK); look('day'); bowl.visible = false; rings.forEach(r => { r.visible = false; }); SUP.visible = true; SUP.position.set(2, 0, -2.6); SUP.walk(t, 0.2); SUP.updateMatrixWorld(true); const seat = SUP.localToWorld(V3(-0.2, 3.7, 0)); place(BHG, seat.x, seat.z, PI / 2, seat.y);
        act(BHG, t, ov(POSE.sit, { shR: [-0.9, 0, -0.2], elR: [-0.5, 0, 0], curlR: 1.4 }), { close: 0.5 + 0.12 * Math.sin(t * 1.4), brow: 0.6, angry: 0.3 }); const h = headPos(BHG); BAND.visible = true; BAND.position.copy(h).add(V3(0, 0.1, 0)); BAND.rotation.set(0, PI / 2, 0);
        C.cam(h.clone().add(V3(1.0, 0.0, 0.25)), h.clone().add(V3(0, 0.02, 0)), { fov: 30, aper: 0.01 }); HUD(); },
      // 11 — the Vaishnavastra crosses a clear side view toward Arjuna; its light moves across the chariot first
      l11(t, u) { hideAll(); far(chY, chK); look('day'); BAND.visible = false; SUP.visible = true; SUP.position.set(10, 0, -1); SUP.rotation.y = PI; SUP.walk(t, 0); SUP.updateMatrixWorld(true); const seat = SUP.localToWorld(V3(-0.2, 3.7, 0)); place(BHG, seat.x, seat.z, -PI / 2, seat.y); act(BHG, t, ov(POSE.sit, { shR: [-1.6, 0, -0.2], elR: [-0.1, 0, 0] }), { close: 0.5, angry: 0.6 });
        chA.position.set(-6, 0, 0); chA.rotation.y = 0; chA.anim(t, 0); chA.stand(ARJ, -0.45, 0, PI / 2); chA.stand(KRS, 0.7, 0, PI / 2); act(ARJ, t, ov(POSE.stand, aimPose), { angry: 0.4 }); act(KRS, t, reinPose, {});
        const k = sm(0.15, 1, u); astra.visible = true; const a = seat.clone().add(V3(-0.6, 0.4, 0)), b = headPos(ARJ).add(V3(1.2, -0.2, 0)); astra.position.copy(a.lerp(b, k)); astra.rotation.set(0, PI, 0); KU.lights[0].intensity = 10; KU.lights[0].position.copy(astra.position); KU.lights[0].color.set(0xfff0c0);
        { const h = headPos(ARJ); C.cam(h.clone().add(V3(-3.2, -0.7, 2.4)), seat.clone().lerp(h, 0.45).add(V3(0, -0.6, 0)), { fov: 42 }); } C.grade({ bloom: 0.5, bloomT: 1.1 }); HUD(); },
      // 12 — fixed camera: Krishna moves into its path; Arjuna reaches out one beat too late
      l12(t, u) { hideAll(); far(chY, chK); look('day'); SUP.visible = false; chA.position.set(-6, 0, 0); chA.rotation.y = 0; chA.anim(t, 0); chA.stand(ARJ, -0.45, 0, PI / 2); const k = sm(0.1, 0.45, u);
        chA.updateMatrixWorld(true); const kp = chA.localToWorld(V3(lerp(0.7, 0.35, k), 1.08, 0)); place(KRS, kp.x + 0.3 * k, kp.z, PI / 2, kp.y); act(KRS, t, ov(POSE.stand, { shL: [-0.6 * k, 0, 0.6 * k], shR: [-0.6 * k, 0, -0.6 * k], chest: [-0.1 * k, 0, 0] }), { brow: 0.2, smile: 0.1 });
        act(ARJ, t, ov(POSE.stand, { shR: [-1.5 * sm(0.4, 0.7, u), 0, -0.2], elR: [-0.2, 0, 0], curlR: 0 }), { wide: 0.6 * sm(0.3, 0.6, u), brow: 0.6 });
        astra.visible = u < 0.95; const tgt = headPos(KRS).add(V3(0.25, -0.35, 0)); astra.position.copy(tgt.clone().add(V3(lerp(2.5, 0.25, sm(0.3, 0.95, u)), 0.05, 0))); astra.rotation.set(0, PI, 0); KU.lights[0].intensity = 12; KU.lights[0].position.copy(astra.position);
        KU.two(headPos(KRS), headPos(ARJ), { side: 1, fov: 34, up: 0.05, dy: -0.35, margin: 0.9 }); SH._cam = C; C.grade({ bloom: 0.5, bloomT: 1.1 }); HUD(); },
      // 13 — the same shot: the point softens into petals that settle as a garland on Krishna's chest; a last petal lands after the music drops
      l13(t, u) { hideAll(); far(chY, chK); look('day'); chA.position.set(-6, 0, 0); chA.rotation.y = 0; chA.anim(t, 0); chA.stand(ARJ, -0.45, 0, PI / 2); chA.updateMatrixWorld(true); const kp = chA.localToWorld(V3(0.35, 1.08, 0)); place(KRS, kp.x + 0.3, kp.z, PI / 2, kp.y);
        act(KRS, t, ov(POSE.stand, { shL: [-0.3, 0, 0.3], shR: [-0.3, 0, -0.3] }), { smile: 0.35 * sm(0.4, 0.8, u), brow: 0.1 }); act(ARJ, t, ov(POSE.stand, { shR: [-1.3, 0, -0.2], elR: [-0.3, 0, 0], curlR: 0 }), { wide: 0.5 * (1 - u), smile: 0.2 * u });
        astra.visible = u < 0.08; const G = garlandPts(KRS), src = headPos(KRS).add(V3(0.5, -0.35, 0)); petals.visible = true;
        for (let i = 0; i < NP; i++) { const st = 0.05 + (i / NP) * 0.4 + (i === NP - 1 ? 0.35 : 0); const k = ease(clamp((u - st) / 0.25)); const p = src.clone().add(V3(Math.sin(i * 7.3) * 0.25, Math.cos(i * 3.1) * 0.25 + 0.15 * (1 - k), Math.sin(i * 1.7) * 0.25).multiplyScalar(1 - k)).lerp(G[i], k);
          m4.compose(p, q4.identity(), V3(1, 0.7, 1).multiplyScalar(k > 0 || u > st - 0.05 ? 1 : 0.001)); petals.setMatrixAt(i, m4); } petals.instanceMatrix.needsUpdate = true;
        if (u < 0.45) KU.two(headPos(KRS), headPos(ARJ), { side: 1, fov: 34, up: 0.05, dy: -0.35, margin: 0.9 }); else { KRS.root.updateMatrixWorld(true); const n = KRS.B.spine_03.getWorldPosition(V3(0, 0, 0)); C.cam(n.clone().add(V3(1.2, 0.1, 0.25)), n.clone().add(V3(0, 0.0, 0)), { fov: 30, aper: 0.012 }); } HUD(); },
      // 14 — the elephant and its rider fall; then Drona quietly arranges the next formation
      l14(t, u) { hideAll(); far(chY, chK); petals.visible = false; if (u < 0.5) { look('haze'); SUP.visible = true; SUP.position.set(4, 0, -2); SUP.rotation.y = PI; const f = sm(0.1, 0.45, u); SUP.walk(t, 0.1, f); SUP.updateMatrixWorld(true); const seat = SUP.localToWorld(V3(-0.2, 3.7, 0)); place(BHG, seat.x, seat.z, -PI / 2, seat.y); BHG.root.rotation.z = f * 1.2; act(BHG, t, POSE.sit, { close: 0.6 + f * 0.4 });
          KU.dust(f, V3(4, 0, -2), 1.2); C.cam(V3(4, 2.0, 14), V3(4, 2.0, -2), { fov: 44 }); }
        else { SUP.visible = false; look('tent', { c: TB }); tentL(); setMarkers({ split: 1, arc: sm(0.5, 1, u) }); place(DRO, TB.x - 0.2, TB.z - 1.05, 0, 0); act(DRO, t, ov(POSE.stand, { spine: [0.35, 0, 0], shR: [-1.0, 0.2, -0.1], elR: [-0.7, 0, 0], curlR: 1.2 }), { brow: 0.2, angry: 0.2 });
          tbl.updateMatrixWorld(true); const mp = tbl.localToWorld(V3(0, 0.95, -0.05)); C.cam(mp.clone().add(V3(0.6, 1.0, 1.1)), mp, { fov: 36, aper: 0.01 }); } HUD(); },
      // 15 — hold the unfinished arc of markers (tomorrow's opening image)
      l15(t, u) { hideAll(); look('tent', { c: TB }); tentL(); setMarkers({ split: 1, arc: 0.85 }); tbl.updateMatrixWorld(true); const mp = tbl.localToWorld(V3(0, 0.95, -0.05)); C.cam(mp.clone().add(V3(0.15, 0.85, 0.55)), mp, { fov: 34, aper: 0.015 }); const a = eo(clamp(u * 3));
        C.HUD = x => { PART(x); label(x, 'Mahabharata · Bhishma & Drona Parvas', 540, 300, 28, '#f2e2c0', a * 0.85, 'EB Garamond', '500', 1, true); label(x, '#kurukshetra18days', 540, 1640, 26, '#f2e2c0', a * 0.6, 'EB Garamond', '600', 2); }; },
    };
    const BAND = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.018, 8, 24), mat(0xe8dcc0, { roughness: 0.9 })); BAND.scale.set(1, 1, 0.9); S.add(BAND); C.hideable(BAND);
    const SRC = { l04: 'DRONA PARVA' };
    const SFX = [['wind', 0.2, 0.3], ['horse', Bt('l02') + 0.3, 0.3], ['swell', Bt('l03') + 1.0, 0.4], ['gong', Bt('l04') + 0.5, 0.5], ['crowd', Bt('l04') + 0.5, 0.3], ['fire', Bt('l05'), 0.2], ['dice', Bt('l07') + 1.0, 0.4],
      ['hooves', Bt('l08'), 0.7], ['rumble', Bt('l08'), 0.5], ['drop', Bt('l09') + 0.3, 0.3], ['elephant', Bt('l09') + 1.5, 0.8], ['thud', Bt('l09') + 1.2, 0.6], ['riser', Bt('l11'), 0.6], ['zap', Bt('l11') + 0.8, 0.5],
      ['whoosh', Bt('l12') + 0.6, 0.7], ['chime', Bt('l13') + 0.5, 0.7], ['swell', Bt('l13') + 0.4, 0.6], ['chime', Bt('l13') + 2.6, 0.4], ['elephant', Bt('l14') + 0.2, 0.6], ['boom', Bt('l14') + 1.2, 0.6], ['dice', Bt('l15'), 0.3]];
    const R = C.finish({ SH, SRC, SFX, onFrame: t => { KU.update(t); } });
    return Object.assign(R, KU.caps);
  },
};
