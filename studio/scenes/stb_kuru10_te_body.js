// Kurukshetra 18 Days · PART 10 — What was left (Night 18 and after: Sauptika). CINEMA_KIT + KURU_SERIES + Rhubarb lips (Ashwatthama, Krishna).
// FILM: Ashwatthama, made commander by the dying king, sees an owl kill sleeping crows and takes the camp by night.
// CHANGE: the Brahmashira, Krishna's curse — and of eighteen akshauhinis, seven and three are left. That is Kurukshetra.
window.SCENE = {
  assets: ['assets/myth/duryodhana.glb', 'assets/myth/ashwatthama.glb', 'assets/myth/kripa.glb', 'assets/myth/ksoldier.glb', 'assets/myth/dhrishtadyumna.glb', 'assets/myth/psoldier.glb', 'assets/myth/krishna.glb', 'assets/myth/arjuna.glb',
    'assets/myth/yudhishthira.glb', 'assets/myth/bhima.glb', 'assets/myth/nakula.glb', 'assets/myth/sahadeva.glb', 'assets/myth/pprince.glb', 'assets/myth/vyasa.glb', 'assets/myth/uttara.glb'],
  images: ['assets/paint/kv_day.jpg', 'assets/paint/kv_gold.jpg', 'assets/paint/as_night.jpg', 'assets/paint/pk_dusk.jpg', 'assets/paint/as_dawn.jpg'], setup: { bg: 0x000000, fog: null, fov: 35, bloom: null }, lines: window.STB_LINES,
  build(K, T) {
    const C = window.CINEMA(K, T); const KU = window.KURU(C, K);
    const { THREE, S, PI, TAU, clamp, lerp, ease, eo, hash, V3, Bt, Et, mat, GOLD, GOLD2, RUBY, gltfChar, POSE, place, headPos, label, softTex } = C;
    const { sm, ov, act, look } = KU;
    const ch = (n, s) => gltfChar('assets/myth/' + n + '.glb', { seed: s });
    const DUR = ch('duryodhana', 4.4), ASH = ch('ashwatthama', 7.7), KRP = ch('kripa', 3.1), KRT = ch('ksoldier', 5.5), DHR = ch('dhrishtadyumna', 4.9), WIT = ch('psoldier', 2.9), KRS = ch('krishna', 6.6), ARJ = ch('arjuna', 3.3),
      YUD = ch('yudhishthira', 1.1), BHM = ch('bhima', 2.2), NAK = ch('nakula', 7.1), SAH = ch('sahadeva', 5.2), SAT = ch('pprince', 6.1), VYA = ch('vyasa', 2.0), UTT = ch('uttara', 4.0);
    C.adorn(DUR, C.ADORN.king); C.adorn(ASH, C.ADORN.warrior); C.adorn(KRP, C.ADORN.sage); C.adorn(DHR, C.ADORN.warrior); C.adorn(KRS, C.ADORN.krishna); C.adorn(ARJ, C.ADORN.warrior); C.adorn(YUD, C.ADORN.king); C.adorn(BHM, C.ADORN.warrior);
    C.adorn(NAK, C.ADORN.warrior); C.adorn(SAH, C.ADORN.warrior); C.adorn(SAT, C.ADORN.warrior); C.adorn(VYA, C.ADORN.sage); C.adorn(UTT, C.ADORN.king || {});
    const ALL = [DUR, ASH, KRP, KRT, DHR, WIT, KRS, ARJ, YUD, BHM, NAK, SAH, SAT, VYA, UTT]; const hideAll = () => { ALL.forEach(M => { M.root.visible = false; M.root.rotation.x = 0; }); KU.waterU.ripple.value = 0; KU.army.k.g.visible = false; KU.army.p.g.visible = false; };
    const L = KU.LAKE, BANK = V3(L.x, 0, L.z + 31.5), C0 = BANK.clone().add(V3(0, 0, 0.8)), MACE_P = V3(L.x - 1.8, 0.05, L.z + 24.5);
    const lie = (M, x, z, ry = 0, y = 0.18) => { place(M, x, z, ry, y); M.root.rotation.x = -PI / 2; };
    const SIT = -0.5;
    // props
    const maceD = (() => { const g = new THREE.Group(); const h = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.0, 8), GOLD2); h.position.y = 0.4; g.add(h); const hd = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), GOLD); hd.position.y = 0.95; g.add(hd); S.add(g); C.hideable(g); return g; })();
    const moon = KU.glow([2.2, 2.3, 2.6]); moon.material.fog = false; const moonC = KU.glow([3, 3, 3.2]); moonC.material.fog = false;
    const setMoon = (cam, dir = V3(-0.3, 0.42, -1).normalize()) => { moon.visible = moonC.visible = true; moon.position.copy(cam).addScaledVector(dir, 240); moonC.position.copy(moon.position); moon.scale.setScalar(40); moonC.scale.setScalar(9); };
    // the banyan sleepers' place
    const BY = KU.banyan.position.clone().add(V3(4.5, 0, -2));
    const leaf = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.09), mat(0x3a5a24, { side: THREE.DoubleSide })); S.add(leaf); C.hideable(leaf);
    const bird = (col, s = 1, owl = false) => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.SphereGeometry(0.16 * s, 12, 8), mat(col, { roughness: 0.8 })); b.scale.set(1.5, 1, 1); g.add(b); const hd = new THREE.Mesh(new THREE.SphereGeometry(0.1 * s, 10, 8), mat(col)); hd.position.set(0.2 * s, 0.08 * s, 0); g.add(hd);
      if (owl) for (const z of [-0.04, 0.04]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.025 * s, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.5, 2.0, 0.4) })); e.position.set(0.28 * s, 0.1 * s, z * s); g.add(e); }
      const wings = []; for (const z of [-1, 1]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.35 * s, 0.18 * s), mat(col, { side: THREE.DoubleSide })); w.position.set(0, 0.03, z * 0.1 * s); w.geometry.translate(0, 0, z * 0.18 * s); w.rotation.x = PI / 2; g.add(w); wings.push(w); } g.userData.flap = (t, a) => wings.forEach((w, i) => { w.rotation.x = PI / 2 + (i ? 1 : -1) * Math.sin(t * 14) * a; }); S.add(g); C.hideable(g); return g; };
    const owl = bird(0x8a7a6a, 2.2, true); const crows = Array.from({ length: 7 }, () => bird(0x141414, 1.1)); const feather = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.2), mat(0x101010, { side: THREE.DoubleSide })); S.add(feather); C.hideable(feather);
    // the Pandava camp at night: slack pennant, an interior lamp, shadows; the sleeping mats with five belongings, Shikhandi's standard
    const PC = KU.PCAMP; const ptent = KU.tent({ col: 0xe8dcc0, band: 0x2a5ac0, pennant: 0x2a5ac0, r: 4.4, h: 4.2, lit: true }); ptent.position.set(PC.x + 9, 0, PC.z - 4); ptent.rotation.y = -0.4;
    const lamp = KU.lamp(null, 1.4); S.add(lamp); C.hideable(lamp);
    const shadowM = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.7, depthWrite: false }); const shades = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 2.2), shadowM); S.add(m); C.hideable(m); return m; });
    const token = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.015, 8, 20), GOLD); S.add(token); C.hideable(token);
    const MATS = V3(PC.x - 8, 0, PC.z - 6); const mats = [], items = [];
    for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.06, 2.0), mat([0x8a2a2a, 0x2a4a8a, 0x6a5a2a, 0x2a6a4a, 0x5a2a6a][i], { roughness: 0.9 })); m.position.set(MATS.x + i * 1.3, 0.03, MATS.z); S.add(m); C.hideable(m); mats.push(m);
      const it = [() => { const g = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.3, 6), mat(0x5a3a1a)); g.rotation.z = PI / 2; return g; }, () => new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.02, 8, 20), GOLD), () => new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.03, 0.8), mat(0xd8d8e0, { metalness: 0.9, roughness: 0.2 })),
        () => new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.22, 10), GOLD2), () => new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), RUBY)][i](); it.position.set(MATS.x + i * 1.3, 0.12, MATS.z + 0.7); S.add(it); C.hideable(it); items.push(it); }
    const shStd = new THREE.Group(); { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 4.5, 8), mat(0x4a3020)); p.position.y = 2.25; shStd.add(p); const f = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.7), mat(0x2a7a7a, { side: THREE.DoubleSide })); f.position.set(0.62, 4.0, 0); f.rotation.y = 0.2; shStd.add(f); shStd.position.set(MATS.x + 7.4, 0, MATS.z - 1.0); S.add(shStd); C.hideable(shStd); }
    // the other resting place (same night sky): a small fire by the river path
    const OR = V3(-60, 0, 60); const ofire = KU.fire(null, 0.9); ofire.position.copy(OR); S.add(ofire); C.hideable(ofire);
    // Brahmashira lights
    const showL = g => { g.visible = true; g.children.forEach(c => { c.visible = true; }); };
    const lightOf = (col) => { const g = new THREE.Group(); const c = KU.glow(col); c.scale.setScalar(6); c.material.fog = false; g.add(c); const h = KU.glow(col.map(x => x * 0.5)); h.scale.setScalar(22); h.material.fog = false; g.add(h); S.add(g); C.hideable(g); return g; };
    const bsA = lightOf([3, 2.2, 1.0]), bsW = lightOf([1.4, 2.0, 3.2]);
    const PART = KU.partHUD(10); const HUD = (x2) => { C.HUD = x => { PART(x); if (x2) x2(x); }; };
    const nightL = (c, o = {}) => look('night', Object.assign({ c, exp: 1.35 }, o));
    const tag = (s2, u, a0, a1) => x => label(x, s2, 540, 1180, 38, '#f2e2c0', sm(a0, a0 + 0.05, u) * (1 - sm(a1 - 0.05, a1, u)), 'EB Garamond', '600', 4);
    const durLie = (t, breath = 1) => { lie(DUR, C0.x - 1.6, C0.z, PI / 2); act(DUR, t, ov(POSE.stand, { chest: [0.04 * Math.sin(t * 1.6) * breath, 0, 0] }), { close: 0.6, sad: 0.6 }); maceD.visible = true; maceD.position.copy(MACE_P); maceD.rotation.set(PI / 2, 0, 0.5); };
    const durCam = (o = V3(0.9, 2.0, 2.2)) => { const h = headPos(DUR); const mid = h.clone().lerp(DUR.root.position, 0.5); return [mid.clone().add(o), mid]; };

    const SH = {
      // 01 — the same bank, height and fallen mace; night has replaced dusk; the king alive through the recap
      l01(t, u) { hideAll(); nightL(C0); KU.lights[0].intensity = 3; KU.lights[0].color.set(0x8aa0d8); KU.lights[0].position.copy(C0).add(V3(0, 4, 3)); durLie(t); const [cp, tg] = durCam(); setMoon(cp); C.cam(cp, tg, { fov: 36, aper: 0.008 }); HUD(); },
      // 02 — Ashwatthama kneels beside him: the command handed over at ground level
      l02(t, u) { hideAll(); nightL(C0); KU.lights[0].intensity = 4; KU.lights[0].color.set(0xffa060); KU.lights[0].position.copy(C0).add(V3(0.5, 1.2, 1.5)); durLie(t); const hp = headPos(DUR);
        place(ASH, hp.x + 0.3, hp.z + 1.0, PI, 0); act(ASH, t, ov(POSE.stand, { spine: [0.55, 0, 0], chest: [0.2, 0, 0], drop: -0.12, shR: [-1.0, 0, -0.2], elR: [-0.6, 0, 0], curlR: 1.0 }), { angry: 0.5, sad: 0.3 });
        act(DUR, t, ov(POSE.stand, { shL: [-0.6 * sm(0.3, 0.6, u), 0, 0.3], elL: [-0.6, 0, 0] }), { close: 0.3, sad: 0.4 }); C.cam(hp.clone().add(V3(2.2, 1.3, -1.6)), hp.clone().add(V3(0.2, 0.8, 0.6)), { fov: 38, aper: 0.006 }); HUD(); },
      // 03 — under the banyan the others sleep; Ashwatthama stays awake; a falling leaf draws his eyes up
      l03(t, u) { hideAll(); nightL(BY, { exp: 1.45 }); KU.lights[0].intensity = 2.5; KU.lights[0].color.set(0x8aa0d8); KU.lights[0].position.copy(BY).add(V3(1, 3, 3)); lie(KRP, BY.x - 1.6, BY.z + 0.4, 0.3, 0.15); act(KRP, t, POSE.stand, { close: 1 }); lie(KRT, BY.x - 0.4, BY.z + 1.6, -0.4, 0.15); act(KRT, t, POSE.stand, { close: 1 });
        place(ASH, BY.x + 1.0, BY.z + 0.6, 0.4, SIT); const up = sm(0.55, 0.85, u); act(ASH, t, ov(POSE.crossleg, {}), { brow: 0.4, look: [0, -0.6 * up] }); if (ASH.B.head) ASH.B.head.rotation.x -= 0.4 * up;
        leaf.visible = true; const h = headPos(ASH); leaf.position.set(h.x + 0.3 + Math.sin(t * 2) * 0.2, h.y + 2.2 - 2.0 * sm(0.3, 0.9, u), h.z + 0.4); leaf.rotation.set(t * 3, t * 2, 0);
        if (u < 0.45) C.cam(BY.clone().add(V3(3.5, 1.6, 6)), BY.clone().add(V3(0, 0.6, 0.6)), { fov: 38 }); else C.cam(h.clone().add(V3(0.6, -0.2, 1.4)), h.clone().add(V3(0, 0.15, 0)), { fov: 32, aper: 0.006 }); HUD(); },
      // 04 — the owl crosses the moon; roosting crows scatter; a feather drifts past his face
      l04(t, u) { hideAll(); nightL(BY, { exp: 1.45 }); const cp = BY.clone().add(V3(1.4, 1.2, 1.6)); const md = V3(-0.25, 0.45, -1).normalize(); setMoon(cp, md);
        const k = sm(0, 0.5, u); owl.visible = true; const mp = cp.clone().addScaledVector(md, 22); owl.position.copy(mp).add(V3(lerp(-6, 6, k), lerp(-0.5, 0.5, k), 0)); owl.rotation.y = 0; owl.userData.flap(t, 0.5);
        crows.forEach((c, i) => { c.visible = true; const sc = sm(0.35 + i * 0.03, 0.6 + i * 0.03, u); c.position.copy(mp).add(V3(-3 + i * 1.2, -5 + (i % 3) * 0.6 + sc * 4, 2 + (i % 2))); c.rotation.y = i; c.userData.flap(t + i, sc > 0 ? 0.8 : 0); });
        if (u < 0.65) C.cam(cp, mp, { fov: 40 }); else { place(ASH, BY.x + 1.0, BY.z + 0.6, 0.4, SIT); act(ASH, t, ov(POSE.crossleg, {}), { brow: 0.6, wide: 0.3 }); const h = headPos(ASH); feather.visible = true; feather.position.set(h.x + 0.25, h.y + 0.6 - 0.8 * sm(0.65, 1, u), h.z + 0.35); feather.rotation.set(t * 2, t, 0.4);
          C.cam(h.clone().add(V3(0.5, -0.1, 1.2)), h.clone().add(V3(0, 0.05, 0)), { fov: 30, aper: 0.008 }); } HUD(); },
      // 05 — ASHWATTHAMA (Orus): the decision, almost to himself; a breath of dark silence after
      l05(t, u) { hideAll(); nightL(BY, { exp: lerp(1.45, 1.1, sm(0.8, 1, u)) }); place(ASH, BY.x + 1.0, BY.z + 0.6, 0.4, SIT); act(ASH, t, ov(POSE.crossleg, {}), { angry: 0.6, brow: 0.5 }, { talk: K.voice('ashwatthama', t), energy: 0.2 });
        KU.lights[0].intensity = 2; KU.lights[0].color.set(0x8aa0d8); const h = headPos(ASH); KU.lights[0].position.copy(h).add(V3(-0.8, 0.6, 1.0)); C.cam(h.clone().add(V3(-0.4, -0.05, 1.15)), h.clone().add(V3(0, -0.04, 0)), { fov: 28, aper: 0.008 }); HUD(); },
      // 06 — the Pandava pennant hangs slack; inside, an oil lamp; approaching shadows interrupt its glow
      l06(t, u) { hideAll(); nightL(PC); if (u < 0.45) { const p = ptent.position; C.cam(p.clone().add(V3(3, 2.2, 7)), p.clone().add(V3(0, 4.2, 0)), { fov: 36 }); }
        else { look('tent', { c: ptent.position }); lamp.visible = true; lamp.position.copy(ptent.position).add(V3(0.6, 0.02, 0.8)); KU.lights[0].intensity = 6; KU.lights[0].color.set(0xffa050); KU.lights[0].position.copy(lamp.position).add(V3(0, 0.3, 0));
          shades.forEach((m, i) => { m.visible = true; const k = sm(0.5 + i * 0.12, 0.85 + i * 0.05, u); m.position.copy(lamp.position).add(V3(lerp(2.5, -2.5, k), 1.1, -1.4)); m.lookAt(lamp.position.clone().add(V3(0, 1.1, 2))); }); KU.lights[0].intensity *= 1 - 0.5 * Math.max(0, Math.sin(u * 30)) * sm(0.5, 0.6, u);
          C.cam(lamp.position.clone().add(V3(0.5, 0.28, 0.9)), lamp.position.clone().add(V3(0, 0.18, 0)), { fov: 34, aper: 0.01 }); } HUD(); },
      // 07 — Dhrishtadyumna recognized; his hand releases a familiar token; a witness's face
      l07(t, u) { hideAll(); look('tent', { c: ptent.position }); lamp.visible = true; lamp.position.copy(ptent.position).add(V3(0.6, 0.02, 0.8)); KU.lights[0].intensity = 5; KU.lights[0].color.set(0xffa050); KU.lights[0].position.copy(lamp.position).add(V3(0, 0.4, 0));
        lie(DHR, ptent.position.x - 0.8, ptent.position.z + 0.3, PI / 2, 0.15); act(DHR, t, ov(POSE.stand, { shR: [-0.4, 0, -0.3], elR: [-0.3, 0, 0], curlR: 1.4 * (1 - sm(0.35, 0.5, u)) }), { close: sm(0.3, 0.5, u) });
        if (u < 0.6) { DHR.root.updateMatrixWorld(true); const hp = DHR.B.hand_r.getWorldPosition(V3(0, 0, 0)); token.visible = true; const d = sm(0.4, 0.55, u); token.position.copy(hp).add(V3(0, -0.15 * d, 0.05)); if (d > 0.9) token.position.y = 0.03; token.rotation.set(PI / 2 * d, 0, 0);
          C.cam(hp.clone().add(V3(0.6, 0.35, 0.6)), hp.clone().add(V3(0, -0.05, 0)), { fov: 30, aper: 0.02 }); HUD(tag('DHRISHTADYUMNA', u, 0.02, 0.3)); }
        else { place(WIT, ptent.position.x + 1.6, ptent.position.z + 1.8, -PI * 0.8, 0); act(WIT, t, POSE.stand, { wide: 0.8, sad: 0.7, brow: 0.8 }); const h = headPos(WIT); C.cam(h.clone().add(V3(-0.7, -0.05, -1.3)), h.clone().add(V3(0, -0.05, 0)), { fov: 30, aper: 0.008 }); HUD(); } },
      // 08 — five belongings at the brothers' resting place; Shikhandi's standard nearby; quiet aftermath
      l08(t, u) { hideAll(); nightL(MATS, { exp: 1.4 }); mats.forEach(m => { m.visible = true; }); items.forEach(m => { m.visible = true; }); shStd.visible = true; KU.lights[0].intensity = 3; KU.lights[0].color.set(0xff9a5a); KU.lights[0].position.copy(MATS).add(V3(2.6, 1.2, 2.2));
        const k = ease(u); C.cam(MATS.clone().add(V3(lerp(-1, 6, k), 2.6, 5.8)), MATS.clone().add(V3(lerp(1.2, 5, k), 0.3, 0)), { fov: 40, aper: 0.004 }); HUD(); },
      // 09 — the Pandavas and Krishna at another resting place under the same night sky
      l09(t, u) { hideAll(); nightL(OR); ofire.visible = true; KU.lights[0].intensity = 7; KU.lights[0].color.set(0xff8a3a); KU.lights[0].position.copy(OR).add(V3(0, 1.2, 0));
        [[KRS, 0], [YUD, 1], [BHM, 2], [ARJ, 3], [NAK, 4], [SAH, 5]].forEach(([M, i]) => { const a = i / 6 * TAU + 0.3; place(M, OR.x + Math.cos(a) * 2.2, OR.z + Math.sin(a) * 2.2, Math.atan2(-Math.cos(a), -Math.sin(a)), SIT); act(M, t + i, ov(POSE.crossleg, {}), { close: i ? 0.3 : 0, sad: 0.2 }); });
        const cp = OR.clone().add(V3(1.0, 3.0 + u, 7.5)); setMoon(cp); C.cam(cp, OR.clone().add(V3(0, 0.6 + 3 * sm(0.5, 1, u), 0)), { fov: 44 }); HUD(); },
      // 10 — back on the bank: he hears the report; the fingers release the mud; the breath leaves his chest
      l10(t, u) { hideAll(); nightL(C0); KU.lights[0].intensity = 4; KU.lights[0].color.set(0xffa060); KU.lights[0].position.copy(C0).add(V3(0.5, 1.2, 1.5)); const rel = sm(0.45, 0.65, u), out = sm(0.7, 0.9, u); durLie(t, 1 - out);
        act(DUR, t, ov(POSE.stand, { curlL: 1.4 * (1 - rel), curlR: 1.4 * (1 - rel), chest: [0.05 * Math.sin(t * 1.6) * (1 - out) - 0.04 * out, 0, 0] }), { smile: 0.25 * sm(0.2, 0.4, u), close: lerp(0.4, 1, out) });
        
        if (u < 0.42) { const h = headPos(DUR); C.cam(h.clone().add(V3(0.6, 0.6, 1.0)), h, { fov: 30, aper: 0.008 }); } else { DUR.root.updateMatrixWorld(true); const hp = DUR.B.hand_r.getWorldPosition(V3(0, 0, 0)); C.cam(hp.clone().add(V3(0.5, 0.5, 0.6)), hp, { fov: 30, aper: 0.02 }); } HUD(); },
      // 11 — dawn: the search reaches him; two Brahmashira lights in two halves of the sky, reflected in the water
      l11(t, u) { hideAll(); look('dawn', { c: L }); const AS = V3(L.x - 18, 0, L.z - 14), AR = V3(L.x + 16, 0, L.z - 12); place(ASH, AS.x, AS.z, 0.9, 0); act(ASH, t, ov(POSE.stand, { shR: [-2.6, 0, -0.3], elR: [-0.2, 0, 0], curlR: 1.2 }), { angry: 0.9 });
        place(ARJ, AR.x, AR.z, -0.9, 0); act(ARJ, t, ov(POSE.stand, { shR: [-2.6 * sm(0.55, 0.7, u), 0, -0.3], elR: [-0.2, 0, 0], curlR: 1.2 }), { angry: 0.5 });
        const a = sm(0.35, 0.55, u), b = sm(0.65, 0.85, u); if (a > 0) showL(bsA); bsA.position.set(L.x - 10, 6 + 10 * a, L.z - 8); bsA.scale.setScalar(a); if (b > 0) showL(bsW); bsW.position.set(L.x + 10, 6 + 10 * b, L.z - 8); bsW.scale.setScalar(b);
        C.cam(V3(L.x, 2.2, L.z + 22), V3(L.x, 5.5, L.z - 10), { fov: 54 }); HUD(); },
      // 12 — Vyasa between the lights; one recedes toward Arjuna, the other turns; Uttara's protective hand
      l12(t, u) { hideAll(); look('dawn', { c: L }); const AS = V3(L.x - 18, 0, L.z - 14), AR = V3(L.x + 16, 0, L.z - 12); place(ASH, AS.x, AS.z, 0.9, 0); act(ASH, t, POSE.stand, { angry: 0.7 }); place(ARJ, AR.x, AR.z, -0.9, 0); act(ARJ, t, POSE.stand, { sad: 0.3 });
        place(VYA, L.x, L.z + 18, PI, 0); act(VYA, t, ov(POSE.stand, { shL: [-1.6, 0, 0.9], shR: [-1.6, 0, -0.9], elL: [-0.1, 0, 0], elR: [-0.1, 0, 0], curlL: 0.1, curlR: 0.1 }), { brow: 0.4 });
        const r = sm(0.25, 0.5, u), turn = sm(0.4, 0.7, u); showL(bsA); bsA.position.set(lerp(L.x - 10, L.x - 40, turn), 16 - 4 * turn, lerp(L.z - 8, L.z + 30, turn)); if (r < 1) showL(bsW); bsW.position.set(lerp(L.x + 10, AR.x, r), lerp(16, 3, r), lerp(L.z - 8, AR.z, r)); bsW.scale.setScalar(1 - r);
        if (u < 0.72) C.cam(V3(L.x - 1.5, 1.6, L.z + 24.5), V3(L.x, 6, L.z - 6), { fov: 54 });
        else { look('tent', { c: V3(-140, 0, 60) }); KU.lights[0].intensity = 5; KU.lights[0].color.set(0xffb070); place(UTT, -140, 60, 0, 0); act(UTT, t, ov(POSE.stand, { shL: [-0.5, 0, 0.3], elL: [-1.5, 0, 0], shR: [-0.5, 0, -0.3], elR: [-1.5, 0, 0], curlL: 0.2, curlR: 0.2 }), { sad: 0.5, close: 0.3 }); UTT.root.updateMatrixWorld(true);
          const hp = UTT.B.hand_l.getWorldPosition(V3(0, 0, 0)); KU.lights[0].position.copy(hp).add(V3(1.2 - 2.4 * sm(0.75, 1, u), 0.8, 1.0)); C.cam(hp.clone().add(V3(0.2, 0.2, 1.3)), hp.clone().add(V3(0, 0.1, 0)), { fov: 32, aper: 0.01 }); } HUD(); },
      // 13 — KRISHNA (Charon): the curse at conversational distance; Ashwatthama isolated as the years sink in
      l13(t, u) { hideAll(); look('dawn', { c: L, exp: 0.95 }); const P = V3(L.x - 6, 0, L.z + 31); place(ASH, P.x, P.z, 0.2, 0); act(ASH, t, POSE.stand, { sad: 0.6 * u, brow: 0.6, angry: 0.4 * (1 - u) }); place(KRS, P.x + 1.1, P.z + 1.4, PI + 0.4, 0);
        act(KRS, t, ov(POSE.stand, { shR: [-1.2, 0, -0.2], elR: [-0.3, 0, 0], curlR: 0.2 }), { brow: 0.5, sad: 0.2 }, { talk: K.voice('krishna', t), energy: 0.35 });
        if (u < 0.5) KU.two(headPos(KRS), headPos(ASH), { side: 1, fov: 34, dy: -0.15 }); else { const h = headPos(ASH); const k = sm(0.5, 1, u); C.cam(h.clone().add(V3(0.4, lerp(-0.05, 2.0, k), lerp(1.4, 6.0, k))), h.clone().add(V3(0, -0.4 * k, 0)), { fov: lerp(30, 40, k) }); KRS.root.visible = k < 0.2; } HUD(); },
      // 14 — the exact wide from Part 1: seven survivors on the Pandava side, then three on the Kaurava side
      l14(t, u) { hideAll(); look('haze', { c: V3(0, 0, 0), exp: 0.95, sat: 0.75 }); KU.litter.visible = true; const P7 = [KRS, YUD, BHM, ARJ, NAK, SAH, SAT], K3 = [ASH, KRP, KRT];
        P7.forEach((M, i) => { place(M, (i - 3) * 1.3, 6, PI, 0); act(M, t + i, POSE.stand, { sad: 0.4, close: 0.2 }); }); K3.forEach((M, i) => { place(M, (i - 1) * 1.4, -14, 0, 0); act(M, t + i, POSE.stand, { sad: 0.3 }); });
        if (u < 0.45) C.cam(V3(3, 26, 34), V3(0, 0, -6), { fov: 46 }); else if (u < 0.8) C.cam(V3(2.5, 3.2, -24), V3(0, 1.2, -14), { fov: 40 }); else C.cam(V3(3, 26, 34), V3(0, 0, -6), { fov: 46 });
        HUD(x => { label(x, '7', 540, 1220, 64, '#f2d79a', sm(0.12, 0.2, u) * (1 - sm(0.4, 0.45, u)), 'EB Garamond', '600', 2); label(x, '3', 540, 1220, 64, '#f2d79a', sm(0.5, 0.58, u) * (1 - sm(0.76, 0.8, u)), 'EB Garamond', '600', 2);
          label(x, 'KURUKSHETRA', 540, 360, 64, '#f2d79a', sm(0.85, 0.95, u), 'EB Garamond', '600', 12); }); },
      // 15 — wind across the empty ground; @myth.scale and the series tag, quietly
      l15(t, u) { hideAll(); look('haze', { c: V3(0, 0, 0), exp: 0.9, sat: 0.7 }); KU.litter.visible = true; KU.dust(0.7, V3(0, 0, 0), 1.5); C.cam(V3(-4 + u, 1.1, 10), V3(2, 0.8, -6), { fov: 40 }); const a = eo(clamp(u * 3));
        C.HUD = x => { PART(x); label(x, 'Mahabharata · Gada & Sauptika Parvas', 540, 300, 28, '#f2e2c0', a * 0.85, 'EB Garamond', '500', 1, true); label(x, '@myth.scale  ·  #kurukshetra18days', 540, 1640, 26, '#f2e2c0', a * 0.7, 'EB Garamond', '600', 2); }; },
    };
    const SRC = { l02: 'SAUPTIKA PARVA' };
    const SFX = [['wind', 0.2, 0.4], ['owl', Bt('l03') + 1, 0.3], ['rustle', Bt('l03') + 2, 0.4], ['owl', Bt('l04') + 0.4, 0.6], ['crow', Bt('l04') + 1.6, 0.6], ['crow', Bt('l04') + 2.4, 0.4], ['wind', Bt('l05') + 3.6, 0.3], ['firebed', Bt('l06') + 2, 0.4],
      ['heartbeat', Bt('l07'), 0.4], ['drop', Bt('l07') + 2.6, 0.3], ['wind', Bt('l08'), 0.4], ['fire', Bt('l09'), 0.4], ['wind', Bt('l10') + 2, 0.3], ['riser', Bt('l11') + 2, 0.6], ['zap', Bt('l11') + 3, 0.5], ['zap', Bt('l11') + 5, 0.5], ['swell', Bt('l12') + 1, 0.5],
      ['wind', Bt('l13'), 0.3], ['wind', Bt('l14'), 0.5], ['gong', Bt('l14') + 7.6, 0.5], ['wind', Bt('l15'), 0.6]];
    const R = C.finish({ SH, SRC, SFX, onFrame: t => { KU.update(t); } });
    return Object.assign(R, KU.caps);
  },
};
