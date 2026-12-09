// Kurukshetra 18 Days · PART 06 — The borrowed sunset (Day 14 and night: Jayadratha-vadha, Ghatotkacha-vadha). CINEMA_KIT + KURU_SERIES + Rhubarb lips (Krishna).
// FILM: Arjuna races the sun to reach Jayadratha; Krishna's yogamaya hides the sun, the Kauravas celebrate, and the light returns.
// CHANGE: the rule of sunset breaks — that night they fight in the dark, and Karna spends Indra's Shakti on Ghatotkacha.
window.SCENE = {
  assets: ['assets/myth/arjuna.glb', 'assets/myth/krishna.glb', 'assets/myth/jayadratha.glb', 'assets/myth/drona.glb', 'assets/myth/karna.glb', 'assets/myth/hermit.glb', 'assets/myth/ghatotkacha.glb',
    'assets/myth/ksoldier.glb', 'assets/myth/bhima.glb'],
  images: ['assets/paint/kv_day.jpg', 'assets/paint/kv_gold.jpg', 'assets/paint/as_night.jpg', 'assets/paint/pk_dusk.jpg', 'assets/paint/as_dawn.jpg'], setup: { bg: 0x000000, fog: null, fov: 35, bloom: null }, lines: window.STB_LINES,
  build(K, T) {
    const C = window.CINEMA(K, T); const KU = window.KURU(C, K);
    const { THREE, S, PI, TAU, clamp, lerp, ease, eo, hash, rng, V3, Bt, Et, mat, GOLD, GOLD2, RUBY, gltfChar, life, POSE, place, headPos, label, tube, softTex } = C;
    const { sm, ov, act, look } = KU;
    const ch = (n, s) => gltfChar('assets/myth/' + n + '.glb', { seed: s });
    const ARJ = ch('arjuna', 3.3), KRS = ch('krishna', 6.6), JAY = ch('jayadratha', 5.9), DRO = ch('drona', 8.8), KAR = ch('karna', 1.7), VRD = ch('hermit', 4.4), GHT = ch('ghatotkacha', 7.2), BHM = ch('bhima', 2.2);
    const KS = [1.1, 2.7, 4.3, 5.9, 7.5].map(s => ch('ksoldier', s));
    C.adorn(ARJ, C.ADORN.warrior); C.adorn(KRS, C.ADORN.krishna); C.adorn(JAY, C.ADORN.king); C.adorn(DRO, C.ADORN.sage); C.adorn(KAR, Object.assign({}, C.ADORN.warrior, { haar: 3, pendant: 'emerald' })); C.adorn(VRD, C.ADORN.sage);
    C.adorn(GHT, { haar: 1, keyura: true, belt: true }); C.adorn(BHM, C.ADORN.warrior);
    const ALL = [ARJ, KRS, JAY, DRO, KAR, VRD, GHT, BHM, ...KS]; const hideAll = () => { ALL.forEach(M => { M.root.visible = false; }); };
    const chA = KU.chariot({ flag: 'monkey', rail: 'gold', canopy: 0xe8b830, base: '#1a3a8a', acc: '#f2c24a', cloth: 0x2a5ac0 });
    const chJ = KU.chariot({ flag: 0x2a7a3a, canopy: 0x2a5a2a, base: '#2a4a1a' }), chK = KU.chariot({ flag: 'red', hub: 0xb8162a, canopy: 0x8a1a1a, base: '#6a1010' }), chD = KU.chariot({ flag: 0xf0e0a0, canopy: 0xe8dcc0, base: '#e8d8b0', acc: '#8a2a1a' });
    const RING = [0, 1, 2, 3].map(i => KU.chariot({ flag: [0xd8a020, 0x8a2a8a, 0xb8162a, 0xc87a20][i], canopy: 0x6a1a1a, base: '#5a1010' }));
    const far = (...cs) => cs.forEach(c => { c.position.set(90, 0, 90); }); const farAll = () => far(chA, chJ, chK, chD, ...RING);
    // ---------------------------------------------------------------- places: Arjuna's lane (+z → -z across the gap), the pool, Jayadratha behind the last rank
    const LANE = V3(-4, 0, 6), POOL = V3(-6, 0, -2), JZ = V3(10, 0, -62), SUND = V3(-10, 14, -60).normalize();
    const setJay = (t) => { chJ.position.copy(JZ); chJ.rotation.y = -PI / 2; chJ.anim(t, 0); chJ.stand(JAY, -0.45, 0, 0); [[chK, -9, -1], [chD, 9, -1], [RING[0], -3, -5], [RING[1], 4, -6], [RING[2], -9, -3], [RING[3], 9, -2]].forEach(([c, x, z], i) => { c.position.set(JZ.x + x, 0, JZ.z + z); c.rotation.y = -PI / 2; c.anim(t + i, 0); }); };
    // standards: successive rows between Arjuna and Jayadratha (rack-focus targets)
    const flagRow = []; for (let r = 0; r < 6; r++) for (let k = -3; k <= 3; k++) { const g = new THREE.Group(); const p = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 5, 6), mat(0x6a4a2a)); p.position.y = 2.5; g.add(p);
      const f = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.65, 6, 1), mat([0xd8a020, 0xb8162a, 0x8a2a8a][(r + k + 9) % 3], { side: THREE.DoubleSide })); f.position.set(0.58, 4.6, 0); g.add(f); g.userData.f = f; g.position.set(JZ.x + k * 4.5 + (r % 2) * 2, 0, -8 - r * 8.5); S.add(g); C.hideable(g); flagRow.push(g); }
    const jFlag = flagRow[0].clone(); jFlag.children[1].material = mat(0x2a7a3a, { side: THREE.DoubleSide }); jFlag.scale.set(1.6, 2.2, 1.6); S.add(jFlag);
    const showFlags = (v) => { flagRow.forEach(f => { f.visible = v; }); jFlag.visible = v; };
    const waveFlags = t => flagRow.concat([jFlag]).forEach((g, i) => { const f = g.children[1], p = f.geometry.attributes.position; for (let k = 0; k < p.count; k++) { const x = (k % 7) / 6; p.setZ(k, Math.sin(t * 5 + x * 4 + i) * 0.1 * x); } p.needsUpdate = true; });
    // ---------------------------------------------------------------- the pool Arjuna makes with an arrow (grows out of the dust), arrows ringed into the ground
    const poolM = new THREE.MeshStandardMaterial({ color: 0x2a5a88, roughness: 0.18, metalness: 0.0, envMapIntensity: 0.12, transparent: true, opacity: 0.92 }); const pool = new THREE.Mesh(new THREE.CircleGeometry(1, 48), poolM); pool.rotation.x = -PI / 2; S.add(pool); C.hideable(pool);
    const rim = new THREE.Mesh(new THREE.RingGeometry(0.96, 1.12, 48), mat(0x8a6a40, { roughness: 1 })); rim.rotation.x = -PI / 2; S.add(rim); C.hideable(rim);
    const rimArrows = Array.from({ length: 10 }, (_, i) => { const a = KU.arrow(1); S.add(a); C.hideable(a); a.userData.a = i / 10 * TAU; return a; });
    const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 8, 0, TAU, PI / 2, PI / 2), GOLD2); S.add(bowl); C.hideable(bowl);
    const setPool = (k, t) => { const r = 3.2 * ease(k); pool.visible = rim.visible = r > 0.02; pool.position.set(POOL.x, 0.025, POOL.z); rim.position.set(POOL.x, 0.022, POOL.z); pool.scale.setScalar(Math.max(0.01, r)); rim.scale.setScalar(Math.max(0.01, r));
      poolM.color.setHSL(0.58, 0.5, 0.3 + 0.03 * Math.sin(t * 3)); rimArrows.forEach(a => { a.visible = k > 0.2; const R = 3.45; a.position.set(POOL.x + Math.cos(a.userData.a) * R, 0.3, POOL.z + Math.sin(a.userData.a) * R); a.rotation.set(0.25 * Math.cos(a.userData.a), 0, -0.25 * Math.sin(a.userData.a)); }); };
    // ---------------------------------------------------------------- yogamaya: a dark disc over the sun with a faint golden rim + a travelling shadow across the field
    const disc = new THREE.Group(); { const d = new THREE.Mesh(new THREE.CircleGeometry(7.5, 48), new THREE.MeshBasicMaterial({ color: 0x050308, fog: false, depthWrite: false, transparent: true })); disc.add(d);
      const r2 = new THREE.Mesh(new THREE.RingGeometry(7.5, 8.6, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.6, 0.5), fog: false, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false })); disc.add(r2); disc.userData.r = r2; disc.renderOrder = 0; disc.children.forEach(c => { c.renderOrder = 0; }); S.add(disc); C.hideable(disc); }
    const shTex = (() => { const c = document.createElement('canvas'); c.width = 4; c.height = 256; const x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.35, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,1)'); x.fillStyle = g; x.fillRect(0, 0, 4, 256); const t = new THREE.CanvasTexture(c); return t; })();
    const wave = new THREE.Mesh(new THREE.PlaneGeometry(400, 260), new THREE.MeshBasicMaterial({ map: shTex, transparent: true, opacity: 0.55, depthWrite: false, color: 0x0a0814 })); wave.rotation.x = -PI / 2; S.add(wave); C.hideable(wave);
    const sunS = KU.glow([4, 3.0, 1.5]); sunS.material.fog = false; sunS.renderOrder = -1; const sunCore = KU.glow([6, 5, 3.2]); sunCore.material.fog = false; sunCore.renderOrder = -1;
    const setSun = (cam, k = 1, dir = SUND) => { sunS.visible = sunCore.visible = k > 0.01; sunS.position.copy(cam).addScaledVector(dir, 240); sunCore.position.copy(sunS.position); sunS.scale.setScalar(70 * k); sunCore.scale.setScalar(16 * k); };
    const setDisc = (cam, cover) => { setSun(cam, 1 - 0.6 * ease(cover)); disc.visible = cover > 0.001; disc.position.copy(cam).addScaledVector(SUND, 232).add(V3(lerp(26, 0, ease(cover)), 0, 0)); disc.lookAt(cam); disc.userData.r.material.opacity = 0.7 * cover; };
    // ---------------------------------------------------------------- the boon: Vriddhakshatra under the banyan; the falling object is a small dark silhouette
    const VSEAT = V3(KU.LAKE.x - 15, 0, KU.LAKE.z + 27); const SIT = -0.5;
    const kam = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 8), mat(0x8a5a2a)); S.add(kam); C.hideable(kam); const drop = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), mat(0x1a120c)); S.add(drop); C.hideable(drop);
    const leaves = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.12, 0.08), mat(0x4a6a2a, { side: THREE.DoubleSide }), 60); S.add(leaves); C.hideable(leaves); const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion();
    const setLeaves = (t, c) => { leaves.visible = true; for (let i = 0; i < 60; i++) { const h = hash(i * 3.1), y = 6 - ((t * (0.5 + h * 0.4) + h * 7) % 6.2); m4.compose(V3(c.x + (hash(i) - 0.5) * 8 + Math.sin(t + i) * 0.6, y, c.z + (hash(i + 9) - 0.5) * 6), q4.setFromEuler(new THREE.Euler(t * 2 + i, t + i * 0.3, 0)), V3(1, 1, 1)); leaves.setMatrixAt(i, m4); } leaves.instanceMatrix.needsUpdate = true; };
    // ---------------------------------------------------------------- night: torches + fires in the field; Karna's Shakti case
    const NF = V3(4, 0, -6); const fires = [[-6, -4], [8, -9], [2, 3], [-12, -12], [14, -2]].map(([x, z]) => { const f = KU.fire(null, 0.8); f.position.set(NF.x + x, 0, NF.z + z); S.add(f); C.hideable(f); return f; });
    const torches = Array.from({ length: 14 }, (_, i) => { const g = new THREE.Group(); const p = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.2, 6), mat(0x4a3020)); p.position.y = 1.1; g.add(p); const f = KU.fire(null, 0.25); f.position.y = 2.25; g.add(f); g.position.set(NF.x + (hash(i) - 0.5) * 34, 0, NF.z - 6 + (hash(i + 4) - 0.5) * 20); S.add(g); C.hideable(g); return g; });
    const nightProps = v => { fires.forEach(f => { f.visible = v; }); torches.forEach(f => { f.visible = v; }); };
    const ELE = KU.elephant({ cloth: 0xb8162a }); C.hideable(ELE);
    const box = new THREE.Group(); { const b = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.22, 0.32), mat(0x3a1a10, { roughness: 0.5 })); b.position.y = 0.11; box.add(b); const inner = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.05, 0.26), mat(0x8a1a1a)); inner.position.y = 0.2; box.add(inner);
      const lid = new THREE.Group(); lid.position.set(0, 0.22, -0.16); const lm = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.05, 0.32), mat(0x3a1a10)); lm.position.z = 0.16; lid.add(lm); const bnd = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.055, 0.04), GOLD); bnd.position.z = 0.16; lid.add(bnd); box.add(lid); box.userData.lid = lid;
      const sp = new THREE.Group(); const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.74, 6), GOLD); sh.rotation.z = PI / 2; sp.add(sh); const tip = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 2.6, 1.6) })); tip.rotation.z = -PI / 2; tip.position.x = 0.42; sp.add(tip);
      const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: new THREE.Color(2.5, 2, 1.0), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); gl.scale.setScalar(0.5); gl.position.x = 0.42; sp.add(gl); sp.position.y = 0.25; box.add(sp); box.userData.sp = sp; S.add(box); C.hideable(box); }
    const BOXP = V3(NF.x - 3, 0.75, NF.z + 8); const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.36, 0.75, 10), mat(0x4a3020, { roughness: 0.8 })); stool.position.set(BOXP.x, 0.375, BOXP.z); S.add(stool); C.hideable(stool);
    const streak = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 3.2, 1.6), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); S.add(streak); C.hideable(streak);
    const sGlow = KU.glow([4, 3, 1.4]);
    const PART = KU.partHUD(6); const HUD = (x2) => { C.HUD = x => { PART(x); if (x2) x2(x); }; };
    const aimPose = { shL: [-1.5, 0.15, 0.1], elL: [0, 0, 0], curlL: 1.2, shR: [-1.45, -0.35, -0.2], elR: [-2.1, 0, 0], curlR: 0.9, chest: [0, 0.25, 0], neck: [0, -0.25, 0] };
    const reinPose = ov(POSE.stand, { shL: [-0.9, 0, 0.15], shR: [-0.9, 0, -0.15], elL: [-0.5, 0, 0], elR: [-0.5, 0, 0], curlL: 1.3, curlR: 1.3 });
    const cheer = (k) => ov(POSE.stand, { shL: [-2.7 * k, 0, 0.3], shR: [-2.7 * k, 0, -0.3], elL: [-0.3, 0, 0], elR: [-0.3, 0, 0], curlL: 1.2, curlR: 1.2 });
    const onChA = (t, sp, tired = 0) => { chA.anim(t, sp, tired); chA.stand(KRS, 0.7, 0, PI); chA.stand(ARJ, -0.45, 0, PI); };
    const goldLook = (o = {}) => look('gold', Object.assign({ c: LANE, sunR: 3 }, o));

    const SH = {
      // 01 — the previous ember becomes the morning sun; the deadline restated
      l01(t, u) { hideAll(); farAll(); showFlags(false); look('dawn', { c: LANE, sunR: 4 + 10 * (1 - sm(0, 0.5, u)), sp: [-10, 6, -60] }); chA.position.copy(LANE); chA.rotation.y = PI / 2; onChA(t, 0); act(KRS, t, reinPose, {}); act(ARJ, t, POSE.stand, { brow: 0.4 });
        const k = ease(sm(0.05, 0.8, u)); const sunP = LANE.clone().add(V3(-10, 6, -60).normalize().multiplyScalar(200)); const cp = LANE.clone().add(V3(lerp(-1, 3.5, k), lerp(1.4, 2.2, k), lerp(-10, 9, k))); setSun(cp, 1, V3(-10, 6, -60).normalize()); C.cam(cp, cp.clone().lerp(sunP, lerp(1, 0.0, k)).lerp(LANE.clone().add(V3(0, 1.8, 0)), k), { fov: lerp(22, 40, k) });
        HUD(x => label(x, 'DAY 14', 540, 300, 34, '#f2d79a', sm(0.3, 0.45, u) * (1 - sm(0.85, 1, u)), 'EB Garamond', '600', 6)); },
      // 02 — Jayadratha placed beyond successive rows of standards; from Arjuna's rail to the farthest flag
      l02(t, u) { hideAll(); farAll(); showFlags(true); goldLook({ exp: 1.05 }); setJay(t); jFlag.position.set(JZ.x - 1, 2.0, JZ.z - 1.5); chA.position.copy(LANE); chA.rotation.y = PI / 2; onChA(t, 0); act(KRS, t, reinPose, {}); act(ARJ, t, ov(POSE.stand, aimPose), { angry: 0.3 });
        const k = sm(0.3, 0.75, u); chA.updateMatrixWorld(true); const rail = chA.localToWorld(V3(-0.9, 1.55, 0.6)); const tgt = jFlag.position.clone().add(V3(0, 7, 0)); const cp = LANE.clone().add(V3(2.0, 3.4, 5.5)); C.cam(cp, rail.clone().lerp(tgt, ease(k)), { fov: lerp(34, 8, ease(k)), focus: k < 0.5 ? rail : tgt, aper: 0.012 });
        HUD(); },
      // 03 — follow the chariot advancing until the rhythm falters; the horses' faces, heavy breath, trembling harness
      l03(t, u) { hideAll(); farAll(); showFlags(false); goldLook({ c: V3(-22, 0, -8) }); const tired = sm(0.35, 0.7, u); const P0 = V3(-30, 0, 20), P1 = V3(-22, 0, -14); const k = Math.min(u / 0.7, 1); chA.position.copy(P0.clone().lerp(P1, k * (1 - 0.25 * k)));
        chA.rotation.y = PI / 2 + 0.25; onChA(t, lerp(1.2, 0.25, tired), tired); act(KRS, t, reinPose, { brow: 0.3 * tired }); act(ARJ, t, ov(POSE.stand, aimPose), { angry: 0.4 }); KU.dust(1 - tired, chA.position, 1);
        if (u < 0.55) C.cam(chA.position.clone().add(V3(6.5, 2.4, 6)), chA.position.clone().add(V3(0, 1.7, -1)), { fov: 36, shake: 0.006 * (1 - tired) });
        else { const hs = chA.userData.horses, h = hs[hs.length - 1]; chA.updateMatrixWorld(true); const n = h.userData.nose.getWorldPosition(V3(0, 0, 0)); const zd = chA.localToWorld(V3(0, 0, 1)).sub(chA.localToWorld(V3(0, 0, 0))), xd = chA.localToWorld(V3(1, 0, 0)).sub(chA.localToWorld(V3(0, 0, 0)));
          const side = Math.sign(chA.worldToLocal(n.clone()).z) || 1; C.cam(n.clone().addScaledVector(zd, 1.9 * side).addScaledVector(xd, 1.1).add(V3(0, 0.15, 0)), n.clone().add(V3(0, -0.08, 0)), { fov: 30, aper: 0.01, shake: 0.004 }); } HUD(); },
      // 04 — low for the pool appearing in the dust; Krishna waters the horses; behind him the sun keeps sinking
      l04(t, u) { hideAll(); farAll(); showFlags(false); goldLook({ c: POOL, sp: [-10, lerp(14, 11, u), -60], sunR: 3 }); chA.position.set(POOL.x + 4.4, 0, POOL.z + 1.6); chA.rotation.y = PI; chA.anim(t, 0, 0.4); chA.stand(ARJ, -0.45, 0, PI / 2 + 0.6);
        act(ARJ, t, ov(POSE.stand, aimPose), { brow: 0.3 }); const kp = sm(0.0, 0.3, u); setPool(kp, t);
        const kn = sm(0.4, 0.6, u); place(KRS, POOL.x + 2.0, POOL.z + 3.4, PI * 0.8, 0); act(KRS, t, ov(POSE.stand, { spine: [0.45 * kn, 0, 0], chest: [0.25 * kn, 0, 0], shL: [-1.1 * kn, 0, 0.2], shR: [-1.1 * kn, 0, -0.2], elL: [-0.6, 0, 0], elR: [-0.6, 0, 0], curlL: 0.8, curlR: 0.8, drop: -0.25 * kn }), { smile: 0.3 });
        KRS.root.updateMatrixWorld(true); const hp = KRS.B.hand_l.getWorldPosition(V3(0, 0, 0)).add(KRS.B.hand_r.getWorldPosition(V3(0, 0, 0))).multiplyScalar(0.5); bowl.visible = u > 0.35; bowl.position.copy(hp).add(V3(0, -0.04, 0));
        if (u < 0.36) C.cam(V3(POOL.x - 4.5, 1.1, POOL.z + 5.2), V3(POOL.x + 0.3, 0.0, POOL.z - 0.3), { fov: 40 }); else C.cam(V3(POOL.x + 5.6, 1.6, POOL.z + 6.4), V3(POOL.x + 2.0, 1.5, POOL.z + 1.8).add(V3(-1, 0.6, -2)), { fov: 34, aper: 0.004 }); HUD(); },
      // 05 — back to the farthest flag: its shadow has lengthened; Jayadratha still out of reach among the maharathas
      l05(t, u) { hideAll(); farAll(); showFlags(true); look('gold', { c: JZ, sp: [-10, 7, -60], sunR: 4, exp: 0.92 }); setJay(t); jFlag.position.set(JZ.x - 1, 2.0, JZ.z - 1.5); flagRow.forEach(f => { if (f.position.z < -36) f.visible = false; }); act(JAY, t, POSE.stand, { smile: 0.2, brow: 0.2 });
        place(DRO, JZ.x - 4, JZ.z + 4, PI, 0); act(DRO, t, POSE.stand, { brow: 0.3 }); place(KAR, JZ.x + 3.5, JZ.z + 4.5, PI + 0.3, 0); act(KAR, t, ov(POSE.stand, aimPose), { angry: 0.3 });
        C.cam(JZ.clone().add(V3(lerp(4, 2, u), 2.9, 17)), JZ.clone().add(V3(0, 2.6, 0)), { fov: 24, aper: 0.003 }); HUD(); },
      // 06 — yogamaya: the field darkens in a travelling wave; the sun's screen position is kept for its return
      l06(t, u) { hideAll(); farAll(); showFlags(true); const k = sm(0.25, 0.85, u); look('gold', { c: LANE, sp: [-10, 8, -60], sunR: 3, exp: lerp(1, 0.32, k), sat: lerp(1, 0.6, k), top: k > 0.6 ? 0x1a1430 : 0x3a4fa8, stars: 0.6 * sm(0.7, 1, u) }); KU.sun.intensity *= 1 - 0.85 * k; KU.hemi.intensity *= 1 - 0.6 * k;
        setJay(t); jFlag.position.set(JZ.x - 1, 2.0, JZ.z - 1.5); chA.position.copy(LANE); chA.rotation.y = PI / 2; onChA(t, 0); act(KRS, t, ov(POSE.stand, { shR: [-2.6 * sm(0.05, 0.25, u), 0, -0.3], elR: [-0.2, 0, 0], curlR: 0.1 }), { brow: 0.2, smile: 0.1 }); act(ARJ, t, POSE.stand, { wide: 0.4 * k, look: [0, 0.3] });
        wave.visible = true; wave.position.set(LANE.x, 0.06, lerp(-200, 40, k)); const cp = LANE.clone().add(V3(4.5, 2.0, 7)); setDisc(cp, k); C.cam(cp, LANE.clone().add(V3(-2, 7, -24)), { fov: 44 }); HUD(); },
      // 07 — Kaurava soldiers lower their guard and celebrate; Jayadratha lifts his face to the sky
      l07(t, u) { hideAll(); farAll(); showFlags(true); look('gold', { c: JZ, sp: [-10, 8, -60], sunR: 3, exp: 0.34, sat: 0.6, top: 0x1a1430, stars: 0.6 }); KU.sun.intensity *= 0.15; KU.hemi.intensity *= 0.45; setJay(t); jFlag.position.set(JZ.x - 1, 2.0, JZ.z - 1.5);
        KS.forEach((M, i) => { place(M, JZ.x - 5 + i * 2.4, JZ.z + 6 + (i % 2) * 1.2, PI + (i - 2) * 0.15, 0); const c = sm(0.05 + i * 0.04, 0.25 + i * 0.04, u); act(M, t + i, cheer(c * (0.7 + 0.3 * Math.sin(t * 6 + i))), { smile: 0.8 * c }); });
        const up = sm(0.6, 0.85, u); act(JAY, t, POSE.stand, { smile: 0.3, look: [0, -0.5 * up] }); JAY.B && JAY.B.head && (JAY.B.head.rotation.x -= 0.4 * up);
        if (u < 0.55) C.cam(JZ.clone().add(V3(1.5, 2.2, 14)), JZ.clone().add(V3(0, 1.8, 3)), { fov: 34 }); else { const h = headPos(JAY); C.cam(h.clone().add(V3(0.7, -0.5, -2.0)), h.clone().add(V3(0, 0.1, 0)), { fov: 32, aper: 0.006 }); } HUD(); },
      // 08 — KRISHNA (Charon): intimate and urgent; from the hidden sun to Arjuna; room for the last word
      l08(t, u) { hideAll(); farAll(); showFlags(false); look('gold', { c: LANE, sp: [-10, 8, -60], sunR: 3, exp: 0.4, sat: 0.65, top: 0x1a1430, stars: 0.5 }); KU.sun.intensity *= 0.2; KU.hemi.intensity *= 0.55; KU.lights[0].intensity = 3; KU.lights[0].color.set(0xffd8a0);
        chA.position.copy(LANE); chA.rotation.y = PI / 2; onChA(t, 0); const turn = sm(0.15, 0.4, u); chA.stand(KRS, 0.7, 0, PI + turn * PI * 0.75); KU.lights[0].position.copy(headPos(KRS)).add(V3(0.6, 0.6, 1.2));
        act(KRS, t, ov(POSE.stand, { shR: [-1.3 * sm(0.6, 0.8, u), 0, -0.2], elR: [-0.2, 0, 0], curlR: 0.4 }), { brow: 0.3, look: [0.2 * turn, 0] }, { talk: K.voice('krishna', t), energy: 0.25 }); act(ARJ, t, ov(POSE.stand, aimPose), { brow: 0.4 });
        const cp = LANE.clone().add(V3(1.6, 2.2, 2.6)); setDisc(cp, 1); KU.two(headPos(KRS), headPos(ARJ), { side: -1, fov: 34, dy: -0.2, margin: 0.45 }); HUD(); },
      // 09 — the sun restored from its established direction; the outcome in silhouette; the suddenly silent ranks
      l09(t, u) { hideAll(); farAll(); showFlags(true); const k = sm(0, 0.25, u); look('gold', { c: JZ, sp: [-10, 7, -60], sunR: 4 + 6 * (1 - k), exp: lerp(0.34, 1.0, k), sat: lerp(0.6, 1, k) }); setJay(t); jFlag.position.set(JZ.x - 1, 2.0, JZ.z - 1.5);
        KS.forEach((M, i) => { place(M, JZ.x - 5 + i * 2.4, JZ.z + 6 + (i % 2) * 1.2, PI + (i - 2) * 0.15, 0); act(M, t + i, cheer(0.8 * (1 - sm(0.3, 0.45, u))), { wide: 0.6 * sm(0.5, 0.6, u) }); });
        act(JAY, t, POSE.stand, { look: [0, -0.3] }); const shot = sm(0.35, 0.48, u); streak.visible = shot > 0 && shot < 1; if (streak.visible) { const h = headPos(JAY), a = h.clone().add(V3(-6, 0.3, 30)); KU.segment(streak, a.clone().lerp(h, Math.max(0, shot - 0.25)), a.clone().lerp(h, shot)); }
        if (u > 0.48) JAY.root.visible = false;   // restraint: the figure is gone from the deck; we stay on the ranks
        if (u < 0.5) { const cp = JZ.clone().add(V3(0.5, 1.2, 9)); setSun(cp, 0.4 + 0.6 * k, V3(-10, 7, -60).normalize()); C.cam(cp, JZ.clone().add(V3(-0.6, 2.9, -2)), { fov: 34 }); } else C.cam(JZ.clone().add(V3(2, 2.0, 15)), JZ.clone().add(V3(0, 1.6, 4)), { fov: 36 }); HUD(); },
      // 10 — the boon: wind in trees; the father meditating in a separate place
      l10(t, u) { hideAll(); farAll(); showFlags(false); look('gold', { c: VSEAT, sp: [-30, 10, -40], sunR: 3, exp: 0.95 }); place(VRD, VSEAT.x, VSEAT.z, -0.5, SIT); act(VRD, t, ov(POSE.crossleg, {}), { close: 0.9 }); kam.visible = true; kam.position.set(VSEAT.x + 0.6, 0.12, VSEAT.z + 0.3); setLeaves(t, VSEAT);
        const k = ease(u); C.cam(VSEAT.clone().add(V3(lerp(5.5, 3.2, k), lerp(2.6, 1.4, k), lerp(9, 4.8, k))), VSEAT.clone().add(V3(0, 0.8, 0)), { fov: 34, aper: 0.004 });
        HUD(x => label(x, 'VRIDDHAKSHATRA · his father', 540, 1180, 38, '#f2e2c0', sm(0.1, 0.2, u) * (1 - sm(0.85, 0.95, u)), 'EB Garamond', '600', 4)); },
      // 11 — distant silhouette: something reaches his lap, he rises, and the curse takes effect — told by reaction and distance
      l11(t, u) { hideAll(); farAll(); showFlags(false); look('gold', { c: VSEAT, sp: [-30, 6, -40], sunR: 4, exp: 0.9 }); setLeaves(t, VSEAT); kam.visible = true;
        const fall = sm(0.12, 0.3, u), rise = sm(0.42, 0.55, u), down = sm(0.62, 0.72, u);
        drop.visible = fall > 0 && down < 1; const lap = VSEAT.clone().add(V3(0, 0.45, 0.2)); if (fall < 1) drop.position.copy(lap).add(V3(-8 * (1 - fall), 9 * Math.sin(PI * (1 - fall) * 0.5), 0)); else if (rise < 1) drop.position.copy(lap).add(V3(0, 0.4 * rise, 0.1 * rise)); else drop.position.copy(lap).add(V3(0.3, lerp(0.85, -0.3, down), 0.4));
        place(VRD, VSEAT.x, VSEAT.z, -0.5, lerp(SIT, 0, rise)); act(VRD, t, rise < 0.5 ? ov(POSE.crossleg, {}) : POSE.stand, { close: 0.9 * (1 - sm(0.3, 0.42, u)), wide: 0.6 * sm(0.3, 0.42, u) });
        if (down > 0.5) { VRD.root.rotation.x = -PI / 2 * sm(0.72, 0.85, u); VRD.root.position.y = 0.15 * sm(0.72, 0.85, u); }
        if (u < 0.78) C.cam(VSEAT.clone().add(V3(14, 3.5, 22)), VSEAT.clone().add(V3(0, 1.2, 0)), { fov: 22 }); else { VRD.root.visible = false; drop.visible = false; kam.position.set(VSEAT.x + 0.6, 0.12, VSEAT.z + 0.3); C.cam(kam.position.clone().add(V3(1.3, 0.5, 1.8)), kam.position.clone().add(V3(0, 0.15, 0)), { fov: 30, aper: 0.02 }); } HUD(); },
      // 12 — true night: stars, small fires and silhouettes; the sunset rule recalled as it breaks
      l12(t, u) { hideAll(); farAll(); showFlags(false); look('night', { c: NF, exp: 1.25 }); nightProps(true); fires.forEach((f, i) => { const l = KU.lights[i % 4]; if (i < 4) { l.intensity = 6; l.color.set(0xff8a3a); l.position.copy(f.position).add(V3(0, 1.2, 0)); } });
        KS.forEach((M, i) => { place(M, NF.x - 6 + i * 3, NF.z - 2 - (i % 2) * 2, PI * (i % 2), 0); act(M, t + i, ov(POSE.stand, aimPose), { angry: 0.5 }); });
        C.cam(NF.clone().add(V3(lerp(-3, 3, u), 2.4, 14)), NF.clone().add(V3(0, 2.4, -6)), { fov: 40 });
        HUD(x => label(x, 'Sunset rule · broken', 540, 300, 30, '#f2d79a', sm(0.45, 0.6, u) * (1 - sm(0.9, 1, u)), 'EB Garamond', '600', 5)); },
      // 13 — Ghatotkacha by scale: an elephant's shadow vanishes inside his larger one; soldiers look up in waves
      l13(t, u) { hideAll(); farAll(); showFlags(false); look('night', { c: NF, exp: 1.3 }); nightProps(true); KU.lights[0].intensity = 8; KU.lights[0].color.set(0xff7a2a); KU.lights[0].position.copy(NF).add(V3(2, 1.5, 6)); KU.lights[1].intensity = 5; KU.lights[1].color.set(0xff8a3a); KU.lights[1].position.copy(NF).add(V3(-4, 2, 2));
        ELE.visible = true; ELE.position.set(NF.x + 4, 0, NF.z + 1); ELE.rotation.y = PI / 2; ELE.walk(t, 0.4); const k = sm(0.1, 0.6, u); place(GHT, NF.x - 4, NF.z - 4 + 2 * k, 0.3, 0); GHT.root.scale.setScalar(2.6); act(GHT, t, ov(POSE.stand, { shL: [-0.4, 0, 0.6], shR: [-0.4, 0, -0.6], elL: [-0.8, 0, 0], elR: [-0.8, 0, 0], curlL: 1.4, curlR: 1.4 }), { angry: 0.8 }, { energy: 0.6 });
        KS.forEach((M, i) => { place(M, NF.x + 4 - i * 1.6, NF.z + 6 + (i % 2), PI, 0); const w = sm(0.3 + i * 0.06, 0.45 + i * 0.06, u); act(M, t + i, POSE.stand, { wide: 0.7 * w, look: [0, -0.6 * w] }); M.B && M.B.head && (M.B.head.rotation.x -= 0.5 * w); });
        if (u < 0.5) C.cam(NF.clone().add(V3(6, 1.2, 13)), NF.clone().add(V3(0, 2.5, 0)), { fov: 38 }); else C.cam(NF.clone().add(V3(1, 1.1, 12)), NF.clone().add(V3(-3.5, 4.6, -2)), { fov: 44 }); HUD(); },
      // 14 — Karna opens the case; one light crosses the dark and goes out with Ghatotkacha; the empty case; Krishna's relieved glance at Arjuna
      l14(t, u) { hideAll(); farAll(); showFlags(false); look('night', { c: NF, exp: 1.3 }); nightProps(true); KU.lights[0].intensity = 6; KU.lights[0].color.set(0xff8a3a); KU.lights[0].position.copy(BOXP).add(V3(0.6, 1.2, 0.8)); GHT.root.scale.setScalar(2.6);
        box.visible = true; stool.visible = true; box.position.copy(BOXP); box.rotation.y = 0; const open = sm(0.03, 0.14, u); box.userData.lid.rotation.x = -1.9 * open; const taken = u > 0.2; box.userData.sp.visible = !taken;
        place(KAR, BOXP.x - 0.2, BOXP.z - 0.7, 0, 0); act(KAR, t, ov(POSE.stand, { shR: [-0.9 + (taken ? -1.4 : 0), 0, -0.2], elR: [-0.5, 0, 0], curlR: 1.2 }), { angry: 0.5, sad: 0.3 });
        const fly = sm(0.22, 0.36, u), gp = V3(NF.x - 1, 4.2, NF.z - 6);
        if (u < 0.2) { const p = BOXP.clone().add(V3(0, 0.3, 0)); C.cam(p.clone().add(V3(1.6, 1.3, 2.2)), p.clone().add(V3(-0.3, 0.3, 0)), { fov: 34, aper: 0.01 }); }
        else if (u < 0.42) { place(GHT, gp.x, gp.z, 0, 0); act(GHT, t, POSE.stand, { angry: 0.6 }); const a = BOXP.clone().add(V3(0, 1.5, 0)); streak.visible = fly > 0 && fly < 1; if (streak.visible) KU.segment(streak, a.clone().lerp(gp, Math.max(0, fly - 0.3)), a.clone().lerp(gp, fly));
          sGlow.visible = fly > 0.9 && u < 0.4; sGlow.position.copy(gp); sGlow.scale.setScalar(6 * (1 - sm(0.36, 0.4, u))); GHT.root.visible = u < 0.37; C.cam(NF.clone().add(V3(8, 2, 14)), NF.clone().add(V3(-1, 3.5, -3)), { fov: 44 }); }
        else if (u < 0.68) { const p = BOXP.clone().add(V3(0, 0.2, 0)); C.cam(p.clone().add(V3(1.1, 1.0, 1.4)), p, { fov: 30, aper: 0.015 }); KAR.root.visible = false; }
        else { KAR.root.visible = false; place(KRS, NF.x + 6, NF.z + 9, -PI / 2, 0); place(ARJ, NF.x + 4.8, NF.z + 9.4, PI / 2, 0); const g = sm(0.72, 0.85, u); act(KRS, t, POSE.stand, { smile: 0.5 * g, look: [0.3 * g, 0] }); act(ARJ, t, POSE.stand, { brow: 0.3 });
          KU.lights[1].intensity = 5; KU.lights[1].color.set(0xff8a3a); KU.lights[1].position.copy(NF).add(V3(5.4, 1.6, 10.6)); const h = headPos(KRS); C.cam(h.clone().add(V3(-0.2, -0.05, 1.5)), h.clone().add(V3(-0.15, -0.06, 0)), { fov: 30, aper: 0.006 }); } HUD(); },
      // 15 — the empty case under the CTA
      l15(t, u) { hideAll(); farAll(); look('night', { c: NF, exp: 1.2 }); nightProps(true); KU.lights[0].intensity = 5; KU.lights[0].color.set(0xff8a3a); KU.lights[0].position.copy(BOXP).add(V3(0.6, 1.2, 0.8)); box.visible = true; stool.visible = true; box.position.copy(BOXP); box.userData.lid.rotation.x = -1.9; box.userData.sp.visible = false;
        const p = BOXP.clone().add(V3(0, 0.2, 0)); C.cam(p.clone().add(V3(0.8, 1.5, 1.9)), p, { fov: 32, aper: 0.012 }); const a = eo(clamp(u * 3));
        C.HUD = x => { PART(x); label(x, 'Mahabharata · Drona Parva · Jayadratha-vadha, Ghatotkacha-vadha', 540, 300, 26, '#f2e2c0', a * 0.85, 'EB Garamond', '500', 1, true); label(x, '#kurukshetra18days', 540, 1640, 26, '#f2e2c0', a * 0.6, 'EB Garamond', '600', 2); }; },
    };
    const SRC = { l02: 'DRONA PARVA' };
    const SFX = [['wind', 0.2, 0.3], ['crowd', Bt('l02'), 0.3], ['hooves', Bt('l03'), 0.7], ['horse', Bt('l03') + 3, 0.5], ['water', Bt('l04') + 0.5, 0.4], ['wind', Bt('l05'), 0.3], ['bass', Bt('l06') + 1.5, 0.6], ['crowd', Bt('l07'), 0.6],
      ['bowshot', Bt('l09') + 1.8, 0.7], ['wind', Bt('l10'), 0.6], ['thud', Bt('l11') + 6.5, 0.4], ['fire', Bt('l12'), 0.5], ['rumble', Bt('l13'), 0.7], ['creak', Bt('l14') + 0.3, 0.5], ['bass', Bt('l14') + 2.5, 0.7], ['fire', Bt('l15'), 0.3]];
    const R = C.finish({ SH, SRC, SFX, onFrame: t => { KU.update(t); waveFlags(t); } });
    return Object.assign(R, KU.caps);
  },
};
