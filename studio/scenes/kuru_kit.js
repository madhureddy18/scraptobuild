// KURUKSHETRA 18 DAYS — series kit (8 Dec 2026). Prepended by setup.sh to any body that contains "KURU_SERIES" (after cine_kit).
// One geography for all ten parts:
//   FIELD  : the gap between the armies at the origin. Pandavas on +z (facing -z), Kauravas on -z (facing +z), larger.
//            Camera east of the field looking west → Pandavas screen-LEFT, Kauravas screen-RIGHT (the series rule).
//   PCAMP  : Pandava camp behind their army (0, 0, 78): tents, a campfire, lamps.
//   KCAMP  : Kaurava camp (0, 0, -88): Bhishma's white tent (lamp inside) and the command tent with the marker table.
//   LAKE   : Dvaipayana lake (150, 0, 0) with reeds, the bank and a banyan tree (Parts 9-10).
// Series look: Krishna dark blue + peacock feather; Arjuna's chariot with white horses, the monkey banner and a GOLD RAIL with lotus
// medallions; Bhishma silver hair + WHITE PENNANT; Karna a RED STANDARD + RED WHEEL HUB.
window.KURU = (C, K) => {
  const { THREE, S, PI, TAU, clamp, lerp, ease, eo, prog, rng, hash, V3, Bt, Et, mat, GOLD, GOLD2, RUBY, EMER, PEARL, canvasTex, softTex, shadowAll, tube, lathe, gltfChar, life, POSE, mixP, place, headPos, pts, label, flame } = C;
  const KU = {}; const sm = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); }; KU.sm = sm;
  KU.ov = (a, b) => Object.assign({}, a, b, { face: Object.assign({}, a.face || {}, b.face || {}) });

  // ================================================================ SKIES: painted panoramas (Karna Vadha set) + gradient dome + stars
  const img = u => { const im = window.IMAGES && window.IMAGES[u]; if (!im) return null; const t = new THREE.Texture(im); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.MirroredRepeatWrapping; t.repeat.set(2, 1); t.needsUpdate = true; return t; };
  const PAINT = { day: img('assets/paint/kv_day.jpg'), gold: img('assets/paint/kv_gold.jpg'), night: img('assets/paint/as_night.jpg'), dusk: img('assets/paint/pk_dusk.jpg'), dawn: img('assets/paint/as_dawn.jpg') };
  const RB = 260, HB = RB * PI * 1536 / 4096, HOR = 0.69;
  const backM = new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, depthWrite: false, transparent: true });
  const back = new THREE.Mesh(new THREE.CylinderGeometry(RB, RB, HB, 128, 1, true), backM); back.position.y = 1.2 + (HOR - 0.5) * HB; back.renderOrder = -2; S.add(back);
  const domeU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, stars: { value: 0 }, sun: { value: V3(0, 0.2, -1).normalize() }, sunC: { value: new THREE.Color(0, 0, 0) }, sunR: { value: 1 } };
  const dome = new THREE.Mesh(new THREE.SphereGeometry(330, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: domeU,
    vertexShader: `varying vec3 vD; void main(){ vD=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform vec3 top,hor,sunC,sun; uniform float stars,sunR; varying vec3 vD; float h21(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
      void main(){ float h=clamp(vD.y,0.,1.); vec3 c=mix(hor,top,pow(h,0.45)); float sd=max(dot(vD,sun),0.); c+=sunC*(smoothstep(1.-0.0009*sunR,1.-0.0006*sunR,sd)*5.+pow(sd,14.)*0.5);
        vec2 g=floor(vD.xz/(vD.y+0.25)*200.); float s=step(0.9968,h21(g))*smoothstep(0.04,0.35,vD.y)*stars; gl_FragColor=vec4(c+vec3(s),1.); }` }));
  dome.renderOrder = -3; S.add(dome);
  S.fog = new THREE.Fog(0xf0d8a8, 40, 220);
  const sun = new THREE.DirectionalLight(0xfff0d8, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; S.add(sun); S.add(sun.target);
  const hemi = new THREE.HemisphereLight(0xdfeaff, 0xb08a50, 1); S.add(hemi);
  const ENV = {}; const mkEnv = (k, f) => { C.setEnv(f); ENV[k] = S.environment; };
  mkEnv('day', d => [0.5 + d.y * 0.2, 0.5 + d.y * 0.25, 0.55 + d.y * 0.4]); mkEnv('gold', d => [0.55 + d.y * 0.15, 0.42 + d.y * 0.15, 0.35 + d.y * 0.3]);
  mkEnv('dusk', d => [0.22 + d.y * 0.06, 0.15 + d.y * 0.06, 0.2 + d.y * 0.12]); mkEnv('night', d => [0.06, 0.05, 0.09 + d.y * 0.05]); mkEnv('tent', d => [0.14, 0.09, 0.06]);
  const LOOKS = {
    day: { p: 'day', top: 0x2f6fd0, hor: 0xf1dcc4, fog: 0xf0d8a8, fn: 45, ff: 230, sun: 0xfff0d8, si: 3.2, sp: [40, 34, 30], hc: 0xdfeaff, hg: 0xb08a50, hi: 1.0, sunC: 0xfff4d0, stars: 0, env: 'day' },
    haze: { p: 'day', top: 0x6a8ab8, hor: 0xe8d0a8, fog: 0xd8b888, fn: 12, ff: 110, sun: 0xffe0b0, si: 2.6, sp: [30, 28, 40], hc: 0xe8e0d0, hg: 0xa08050, hi: 1.0, sunC: 0xffe0a0, stars: 0, env: 'day' },
    gold: { p: 'gold', top: 0x3a4fa8, hor: 0xffe3b4, fog: 0xf0c8a0, fn: 40, ff: 220, sun: 0xffc080, si: 2.9, sp: [-10, 14, -60], hc: 0xd8b8e8, hg: 0x8a6a40, hi: 0.9, sunC: 0xffc070, stars: 0, env: 'gold' },
    dusk: { p: 'dusk', top: 0x241a48, hor: 0xd8784a, fog: 0x6a4050, fn: 30, ff: 200, sun: 0xff9a60, si: 1.2, sp: [-10, 6, -70], hc: 0x7a6aa0, hg: 0x2a1a10, hi: 0.45, sunC: 0xff8a40, stars: 0.25, env: 'dusk' },
    night: { p: 'night', top: 0x080a1c, hor: 0x1c2038, fog: 0x10121e, fn: 25, ff: 180, sun: 0x8a9ad8, si: 0.5, sp: [30, 50, 40], hc: 0x3a4070, hg: 0x1a1208, hi: 0.25, sunC: 0x000000, stars: 1.0, env: 'night' },
    dawn: { p: 'dawn', top: 0x4a3a7a, hor: 0xf6c9a0, fog: 0xe8bfa8, fn: 25, ff: 200, sun: 0xffd2a8, si: 2.4, sp: [-30, 16, 40], hc: 0xf0d8ff, hg: 0x8a6a50, hi: 0.9, sunC: 0xffd0a0, stars: 0, env: 'day' },
    tent: { p: 'night', top: 0x080a1c, hor: 0x1c2038, fog: 0x1a120c, fn: 10, ff: 60, sun: 0xffa060, si: 0.0, sp: [0, 40, 0], hc: 0x3a2a20, hg: 0x1a1008, hi: 0.3, sunC: 0x000000, stars: 1.0, env: 'tent' },
  };
  KU.looks = LOOKS;
  KU.look = (k, o = {}) => { const L = Object.assign({}, LOOKS[k], o); S.environment = ENV[L.env]; backM.map = PAINT[L.p] || PAINT.day; backM.needsUpdate = true; backM.opacity = L.pOp ?? 1; backM.color.set(L.pTint || 0xffffff);
    domeU.top.value.set(L.top); domeU.hor.value.set(L.hor); domeU.stars.value = L.stars; domeU.sunC.value.set(L.sunC); domeU.sun.value.copy(V3(...L.sp).normalize()); domeU.sunR.value = L.sunR ?? 1;
    S.fog.color.set(L.fog); S.fog.near = L.fn; S.fog.far = L.ff; sun.color.set(L.sun); sun.intensity = L.si; hemi.color.set(L.hc); hemi.groundColor.set(L.hg); hemi.intensity = L.hi;
    const c = L.c || V3(0, 0, 0); sun.position.set(c.x + L.sp[0], L.sp[1], c.z + L.sp[2]); sun.target.position.copy(c); Object.assign(sun.shadow.camera, { left: -18, right: 18, top: 18, bottom: -18, near: 5, far: 220 }); sun.shadow.camera.updateProjectionMatrix();
    for (const o2 of [back, dome]) { o2.position.x = c.x; o2.position.z = c.z; } C.grade({ exposure: L.exp ?? 1, sat: L.sat ?? 1, flash: 0, bloom: L.bloom ?? 0.25, bloomT: L.bloomT ?? 1.4 }); KU.lights.forEach(l => { l.intensity = 0; }); return L; };
  KU.lights = [0, 1, 2, 3].map(() => { const l = new THREE.PointLight(0xff9a4a, 0, 20, 1.6); S.add(l); return l; });
  KU.sun = sun; KU.hemi = hemi; KU.domeU = domeU;

  // ================================================================ GROUND: dusty grass plain + tufts + (optional) battle litter
  const groundTex = canvasTex(1024, 1024, (x, w, h) => { x.fillStyle = '#c9a868'; x.fillRect(0, 0, w, h); const r = rng(5);
    for (let i = 0; i < 160; i++) { const cx = r() * w, cy = r() * h, rr = 40 + r() * 140; const g = x.createRadialGradient(cx, cy, 0, cx, cy, rr); const c = r() < 0.5 ? '150,130,70' : '226,196,120'; g.addColorStop(0, `rgba(${c},0.35)`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.fillRect(0, 0, w, h); }
    for (let i = 0; i < 9000; i++) { const px = r() * w, py = r() * h; x.strokeStyle = `rgba(${110 + r() * 60},${110 + r() * 50},${50 + r() * 30},${0.25 + r() * 0.3})`; x.lineWidth = 1 + r() * 1.5; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (r() - 0.5) * 6, py - 6 - r() * 10); x.stroke(); } });
  groundTex.repeat.set(60, 60);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(700, 700), new THREE.MeshStandardMaterial({ map: groundTex, roughness: 1 })); ground.rotation.x = -PI / 2; ground.receiveShadow = true; S.add(ground); KU.ground = ground;
  { const n = 5000, bg = new THREE.ConeGeometry(0.035, 0.42, 4); bg.translate(0, 0.21, 0); const im = new THREE.InstancedMesh(bg, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 }), n); const r = rng(9), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
    for (let i = 0; i < n; i++) { const cx = (r() - 0.5) * 120, cz = (r() - 0.5) * 220; q.setFromEuler(new THREE.Euler((r() - 0.5) * 0.6, r() * TAU, (r() - 0.5) * 0.6)); const s = 0.6 + r() * 0.9; m4.compose(V3(cx, 0, cz), q, V3(s, s, s)); im.setMatrixAt(i, m4); im.setColorAt(i, c.setHSL(0.13 + r() * 0.07, 0.45, 0.36 + r() * 0.15)); }
    S.add(im); }
  const woodM = mat(0x7a4a22), featherM = mat(0xf4efe4, { side: THREE.DoubleSide }), tipM = mat(0x9aa0a8, { metalness: 0.7, roughness: 0.3 });
  KU.arrow = (s = 1) => { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.9, 6), woodM)); const tp = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.12, 6), tipM); tp.position.y = 0.5; g.add(tp);
    for (let k = 0; k < 3; k++) { const f = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.16), featherM); f.position.y = -0.38; f.rotation.y = k / 3 * PI; g.add(f); } g.scale.setScalar(s); return g; };
  const litter = new THREE.Group(); S.add(litter); { const r = rng(21); for (let i = 0; i < 140; i++) { const a = KU.arrow(); a.position.set((r() - 0.5) * 50, 0.25, (r() - 0.5) * 26); a.rotation.set((r() - 0.5) * 0.9, r() * TAU, (r() - 0.5) * 0.9); litter.add(a); } }
  KU.litter = litter; litter.visible = false;

  // ================================================================ ARMIES: instanced soldiers (tunic, turban/helmet, shield, spear), elephants, chariots, standards
  const soldierGeo = (tunic, turb, sh) => { const parts = []; const add = (g, col) => { C.paint(g, () => new THREE.Color(col)); parts.push(g); };
    const b = new THREE.CapsuleGeometry(0.2, 0.75, 4, 8); b.translate(0, 0.9, 0); add(b, tunic); const lg = new THREE.CylinderGeometry(0.17, 0.12, 0.6, 8); lg.translate(0, 0.3, 0); add(lg, 0xe8dcc0);
    const hd = new THREE.SphereGeometry(0.13, 10, 8); hd.translate(0, 1.6, 0); add(hd, 0x8a5a3a); const tb = new THREE.SphereGeometry(0.15, 10, 6, 0, TAU, 0, PI / 2); tb.translate(0, 1.66, 0); add(tb, turb);
    const s2 = new THREE.CylinderGeometry(0.28, 0.28, 0.04, 12); s2.rotateX(PI / 2); s2.translate(-0.24, 1.0, 0.16); add(s2, sh); const sp = new THREE.CylinderGeometry(0.015, 0.015, 2.4, 4); sp.translate(0.28, 1.6, 0); add(sp, 0x6a4a2a);
    const tip = new THREE.ConeGeometry(0.04, 0.18, 6); tip.translate(0.28, 2.85, 0); add(tip, 0xc8c8d0); return C.merge(parts); };
  const elephGeo = (() => { const parts = []; const add = (g, col) => { C.paint(g, () => new THREE.Color(col)); parts.push(g); };
    const b = new THREE.SphereGeometry(1, 16, 12); b.scale(1.5, 1.1, 1.0); b.translate(0, 2.2, 0); add(b, 0x6a6466); for (const [x, z] of [[0.9, 0.5], [0.9, -0.5], [-0.9, 0.5], [-0.9, -0.5]]) { const l = new THREE.CylinderGeometry(0.3, 0.28, 1.6, 10); l.translate(x, 0.8, z); add(l, 0x5a5456); }
    const hd = new THREE.SphereGeometry(0.7, 14, 10); hd.translate(1.75, 2.6, 0); add(hd, 0x6a6466); const tr = new THREE.CylinderGeometry(0.16, 0.08, 1.8, 8); tr.rotateZ(0.25); tr.translate(2.35, 1.6, 0); add(tr, 0x625c5e);
    for (const z of [0.55, -0.55]) { const e = new THREE.SphereGeometry(0.55, 10, 8); e.scale(0.25, 1, 0.9); e.translate(1.55, 2.7, z); add(e, 0x5e585a); const tk = new THREE.ConeGeometry(0.06, 0.8, 8); tk.rotateZ(-1.9); tk.translate(2.3, 2.0, z * 0.45); add(tk, 0xf2ead8); }
    const cl = new THREE.BoxGeometry(1.8, 0.1, 1.9); cl.translate(-0.1, 3.25, 0); add(cl, 0xb8162a); const how = new THREE.BoxGeometry(1.0, 0.6, 0.9); how.translate(-0.2, 3.6, 0); add(how, 0xd8a030); return C.merge(parts); })();
  const smallChGeo = (col) => { const parts = []; const add = (g, c) => { C.paint(g, () => new THREE.Color(c)); parts.push(g); };
    const d = new THREE.BoxGeometry(1.8, 0.6, 1.3); d.translate(0, 1.2, 0); add(d, col); for (const z of [0.7, -0.7]) { const w = new THREE.TorusGeometry(0.75, 0.07, 6, 16); w.translate(0, 0.78, z); add(w, 0xc8962e); }
    const p = new THREE.CylinderGeometry(0.03, 0.03, 4, 5); p.translate(-0.6, 3, 0); add(p, 0x6a4a2a); const fl = new THREE.BoxGeometry(0.02, 0.6, 1.0); fl.translate(-0.6, 4.6, 0.5); add(fl, col);
    for (const z of [0.3, -0.3]) { const h = new THREE.CapsuleGeometry(0.28, 0.8, 4, 8); h.rotateZ(PI / 2); h.translate(2.0, 1.25, z); add(h, 0xe8e0d0); } return C.merge(parts); };
  const ARMY = {};
  const mkArmy = (side) => { const P = side === 'p', dir = P ? PI : 0, z0 = P ? 15 : -15, sg = Math.sign(z0), W = P ? 46 : 70, rows = P ? 16 : 22;
    const sol = new THREE.InstancedMesh(soldierGeo(P ? 0xe0d8c0 : 0xa82020, P ? 0x2a5ac0 : 0xd8a020, P ? 0x2a4a8a : 0x8a2a1a), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }), 9000);
    const ele = new THREE.InstancedMesh(elephGeo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }), 60); const chs = new THREE.InstancedMesh(smallChGeo(P ? 0x2a5ab0 : 0xb02020), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 }), 90);
    const r = rng(P ? 7 : 13), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(); const S0 = [], E0 = [], C0 = [];
    let i = 0, e = 0, c = 0; for (let blk = -Math.floor(W / 11); blk <= Math.floor(W / 11); blk++) for (let row = 0; row < rows; row++) for (let col = 0; col < 26; col++) {
      const x = blk * 11 + (col - 13) * 0.38 + (r() - 0.5) * 0.1, z = z0 + sg * (row * 0.9 + Math.abs(blk) * 0.6) + (r() - 0.5) * 0.2;
      if (row % 6 === 2 && col % 9 === 4 && e < 60) { E0.push([x, z + sg * 0.5, dir - PI / 2 * sg]); e++; continue; } if (row % 5 === 0 && col % 7 === 3 && c < 90) { C0.push([x, z, dir - PI / 2 * sg]); c++; continue; }
      if (i < 9000) { S0.push([x, z, dir + (r() - 0.5) * 0.2, 0.95 + r() * 0.12]); i++; } }
    sol.count = S0.length; ele.count = E0.length; chs.count = C0.length;
    S0.forEach(([x, z, ry, s], k) => { m4.compose(V3(x, 0, z), q.setFromEuler(new THREE.Euler(0, ry, 0)), V3(1, s, 1)); sol.setMatrixAt(k, m4); }); E0.forEach(([x, z, ry], k) => { m4.compose(V3(x, 0, z), q.setFromEuler(new THREE.Euler(0, ry, 0)), V3(0.8, 0.8, 0.8)); ele.setMatrixAt(k, m4); });
    C0.forEach(([x, z, ry], k) => { m4.compose(V3(x, 0, z), q.setFromEuler(new THREE.Euler(0, ry, 0)), V3(1, 1, 1)); chs.setMatrixAt(k, m4); });
    const g = new THREE.Group(); g.add(sol); g.add(ele); g.add(chs); S.add(g);
    // standards along the front
    const flags = []; for (let k = -Math.floor(W / 11); k <= Math.floor(W / 11); k++) { const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 5, 6), mat(0x6a4a2a)); pole.position.set(k * 11 + 3, 2.5, z0 + sg * 1.5); g.add(pole);
      const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.8, 8, 2), mat(P ? 0x3a6ad0 : 0xd8a020, { side: THREE.DoubleSide })); fl.position.set(k * 11 + 3.7, 4.6, z0 + sg * 1.5); g.add(fl); flags.push(fl); }
    return { g, sol, ele, chs, flags, S0, z0, sg }; };
  ARMY.p = mkArmy('p'); ARMY.k = mkArmy('k'); KU.army = ARMY;
  // thin an army (losses across the days): keep fraction f of soldiers visible
  KU.thin = (side, f) => { const A = ARMY[side]; A.sol.count = Math.floor(A.S0.length * f); };
  // a "breaking" army: soldiers in the front rows stagger back (Day 1 Bhishma), k = 0..1
  const flagW = (t) => { for (const A of [ARMY.p, ARMY.k]) A.flags.forEach((f, i) => { const p = f.geometry.attributes.position; for (let k = 0; k < p.count; k++) { const x = (k % 9) / 8; p.setZ(k, Math.sin(t * 5 + x * 4 + i) * 0.12 * x); } p.needsUpdate = true; }); };

  // ================================================================ HERO CHARIOTS (golden canopy, panels, spoked wheels, four horses, standard)
  const panelTex = (base, acc) => canvasTex(256, 256, (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); x.strokeStyle = '#f2c24a'; x.lineWidth = 10; x.strokeRect(10, 10, w - 20, h - 20);
    x.fillStyle = '#f2b830'; for (let i = 0; i < 8; i++) { x.save(); x.translate(w / 2, h / 2); x.rotate(i / 8 * TAU); x.beginPath(); x.ellipse(0, -36, 16, 34, 0, 0, TAU); x.fill(); x.restore(); } x.fillStyle = acc; x.beginPath(); x.arc(w / 2, h / 2, 18, 0, TAU); x.fill(); });
  function wheel(r = 0.95, hubM = RUBY, rimCol = 0xb8162a) { const g = new THREE.Group(); const rim = new THREE.Mesh(new THREE.TorusGeometry(r, 0.07, 12, 48), GOLD); g.add(rim); const rim2 = new THREE.Mesh(new THREE.TorusGeometry(r * 0.9, 0.03, 8, 48), mat(rimCol)); g.add(rim2);
    for (let i = 0; i < 16; i++) { const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, r * 1.8, 6), GOLD2); sp.rotation.z = i / 16 * PI; g.add(sp); }
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.24, 20), hubM); hub.rotation.x = PI / 2; g.add(hub); const gm = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), hubM === RUBY ? GOLD : RUBY); gm.position.z = 0.13; g.add(gm); g.userData.hub = hub; return g; }
  function horse(col = 0xf6f2ea, cloth = 0xb8162a) { const g = new THREE.Group(), m = mat(col, { roughness: 0.55 }), cm = mat(cloth, { roughness: 0.5 });
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.9, 8, 16), m); body.rotation.z = PI / 2; body.position.y = 1.15; g.add(body);
    const neckG = new THREE.Group(); neckG.position.set(0.5, 1.35, 0); g.add(neckG); const neck = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.5, 6, 12), m); neck.position.set(0.12, 0.2, 0); neck.rotation.z = -0.7; neckG.add(neck);
    const head = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.36, 6, 12), m); head.position.set(0.42, 0.43, 0); head.rotation.z = -1.9; neckG.add(head);
    const mane = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.55, 4, 8), mat(0xe8e0d0)); mane.position.set(0.02, 0.37, 0); mane.rotation.z = -0.7; neckG.add(mane);
    const plume = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.35, 8), cm); plume.position.set(0.32, 0.7, 0); neckG.add(plume);
    for (const sz of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), mat(0x1a1410)); e.position.set(0.48, 0.49, sz * 0.1); neckG.add(e); const ear = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.12, 6), m); ear.position.set(0.36, 0.63, sz * 0.07); neckG.add(ear); }
    const nos = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 4), mat(0x2a1a14)); nos.position.set(0.6, 0.28, 0.05); neckG.add(nos); g.userData.nose = nos;
    const clothM = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.45, 0.68), cm); clothM.position.set(-0.05, 1.22, 0); g.add(clothM); const tr = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.05, 0.7), GOLD); tr.position.set(-0.05, 1.0, 0); g.add(tr);
    const legs = []; for (const [lx, lz] of [[0.42, 0.16], [0.42, -0.16], [-0.42, 0.16], [-0.42, -0.16]]) { const lg = new THREE.Group(); lg.position.set(lx, 1.0, lz); g.add(lg); const l = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 1.0, 8), m); l.position.y = -0.5; lg.add(l); const hf = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.08, 8), mat(0x6a5a4a)); hf.position.y = -1.0; lg.add(hf); legs.push(lg); }
    const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.5, 4, 8), mat(0xe8e0d0)); tail.position.set(-0.85, 1.05, 0); tail.rotation.z = -0.4; g.add(tail);
    g.gallop = (t, sp = 1, tired = 0) => { legs.forEach((lg, i) => { lg.rotation.z = Math.sin(t * 9 * sp + (i < 2 ? 0 : PI) + (i % 2) * 0.6) * 0.55 * sp; }); body.position.y = 1.15 + Math.abs(Math.sin(t * 9 * sp)) * 0.06 * sp;
      neckG.rotation.z = -tired * 0.45 + Math.sin(t * (sp > 0.1 ? 9 * sp : 1.3) + 1) * (0.05 + tired * 0.08); body.scale.y = 1 + tired * 0.05 * Math.sin(t * 3.2); tail.rotation.z = -0.4 + Math.sin(t * 2.1) * 0.15; };
    shadowAll(g); return g; }
  KU.horse = horse;
  // o: { base: panel colour, flag: 'white' | 'red' | 'monkey' | <hex>, hub: material, horses: colour, cloth: colour, canopy: colour, rail: 'gold' (Arjuna's lotus rail) }
  KU.chariot = (o = {}) => { const g = new THREE.Group(); S.add(g); const pT = panelTex(o.base || '#b8162a', o.acc || '#0e8a4a'), panelM = new THREE.MeshStandardMaterial({ map: pT, roughness: 0.5 });
    const deck = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.16, 1.5), GOLD2); deck.position.y = 1.0; g.add(deck);
    for (const [px, pz, w, rot] of [[0, 0.75, 2.0, 0], [0, -0.75, 2.0, 0], [1.0, 0, 1.5, PI / 2]]) { const p = new THREE.Mesh(new THREE.BoxGeometry(w, 0.7, 0.06), panelM); p.position.set(px, 1.43, pz); p.rotation.y = rot; g.add(p);
      const tr = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, 0.08, 0.1), GOLD); tr.position.set(px, 1.8, pz); tr.rotation.y = rot; g.add(tr); }
    if (o.rail === 'gold') for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.022, 8, 16), GOLD); m.position.set(-0.85 + i * 0.28, 1.86, 0.78); g.add(m); const c = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), RUBY); c.position.copy(m.position); g.add(c); }
    const wheels = [-1, 1].map(sz => { const w = wheel(0.95, o.hub || GOLD, o.rim || 0xb8162a); w.position.set(-0.1, 0.95, sz * 0.95); g.add(w); return w; });
    for (const [px, pz] of [[-0.9, 0.65], [-0.9, -0.65], [0.85, 0.65], [0.85, -0.65]]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 2.2, 10), GOLD); p.position.set(px, 2.15, pz); g.add(p); }
    const domeC = new THREE.Mesh(lathe([[1.25, 0], [1.2, 0.12], [1.0, 0.45], [0.6, 0.75], [0.2, 0.9], [0, 0.95]], 32), mat(o.canopy || 0xd63a2a, { roughness: 0.5, side: THREE.DoubleSide })); domeC.position.y = 3.2; domeC.scale.set(1, 1, 0.85); g.add(domeC);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.07, 10, 40), GOLD); rim.rotation.x = PI / 2; rim.scale.set(1, 0.85, 1); rim.position.y = 3.2; g.add(rim);
    for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; const b = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), PEARL); b.position.set(Math.cos(a) * 1.28, 3.12, Math.sin(a) * 1.28 * 0.85); g.add(b); }
    const fin = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), GOLD); fin.position.y = 4.2; g.add(fin);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 3.4, 8), woodM); pole.position.set(-0.95, 4.8, 0); g.add(pole);
    const fcol = o.flag === 'white' ? 0xf6f2ea : o.flag === 'red' ? 0xc8141e : o.flag === 'monkey' ? 0x3a6ad0 : (o.flag || 0xd8a020);
    const fg = new THREE.PlaneGeometry(1.3, o.flag === 'white' ? 0.5 : 0.75, 12, 2); if (o.flag === 'white') { const pa = fg.attributes.position; for (let k = 0; k < pa.count; k++) { const x = pa.getX(k) + 0.65; pa.setY(k, pa.getY(k) * (1 - x / 1.3 * 0.75)); } }
    const flag = new THREE.Mesh(fg, mat(fcol, { side: THREE.DoubleSide, roughness: 0.7 })); flag.position.set(-0.3, 6.1, 0); g.add(flag); const fbase = fg.attributes.position.array.slice();
    if (o.flag === 'monkey') { const em = new THREE.Mesh(new THREE.CircleGeometry(0.2, 20), new THREE.MeshBasicMaterial({ color: 0xffd060, side: THREE.DoubleSide })); em.position.set(0, 0, 0.01); flag.add(em); }
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.6, 8), woodM); shaft.rotation.z = PI / 2; shaft.position.set(2.2, 0.95, 0); g.add(shaft);
    const horses = [-0.62, -0.2, 0.2, 0.62].map((hz, i) => { const h = horse(o.horses || 0xf6f2ea, o.cloth || 0xb8162a); h.position.set(3.2 + (i % 2) * 0.15, 0, hz * 1.3); h.scale.setScalar(0.92); g.add(h); return h; });
    g.userData = { wheels, horses, flag, fbase, deck }; shadowAll(g);
    g.anim = (t, speed = 0, tired = 0) => { horses.forEach((h, i) => h.gallop(t + i * 0.13, speed, tired)); wheels.forEach(w => { w.rotation.z = -t * speed * 2.5; });
      const p = fg.attributes.position; for (let k = 0; k < p.count; k++) { const x0 = fbase[k * 3]; p.setZ(k, Math.sin(x0 * 6 - t * 6) * 0.09 * (x0 + 0.65)); } p.needsUpdate = true; };
    // stand a character on the deck: local x along the chariot (+x = horses), z across
    g.stand = (M, x, z, ry) => { g.updateMatrixWorld(true); const p = g.localToWorld(V3(x, 1.08, z)); place(M, p.x, p.z, ry, p.y); };
    g.face = () => g.rotation.y;    // horses point along local +x → world heading
    return g; };
  KU.wheel = wheel;

  // ================================================================ ELEPHANT (hero): Supratika / the elephant named Ashwatthama — walks, trunk sways, bell
  KU.elephant = (o = {}) => { const g = new THREE.Group(); S.add(g); const sk = mat(o.skin || 0x6e6668, { roughness: 0.9 });
    const body = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 20), sk); body.scale.set(1.6, 1.15, 1.05); body.position.y = 2.3; g.add(body);
    const hd = new THREE.Group(); hd.position.set(1.65, 2.75, 0); g.add(hd); const head = new THREE.Mesh(new THREE.SphereGeometry(0.78, 24, 16), sk); hd.add(head);
    const trunkPts = () => Array.from({ length: 9 }, (_, i) => V3(0.55 + i * 0.05, -0.2 - i * 0.22, 0));
    const trunk = new THREE.Mesh(tube(trunkPts(), u => 0.17 * (1 - u * 0.6), 10, 24), sk); hd.add(trunk);
    for (const z of [0.62, -0.62]) { const ear = new THREE.Mesh(new THREE.SphereGeometry(0.62, 16, 10), mat(o.skin || 0x6a6264, { roughness: 0.9, side: THREE.DoubleSide })); ear.scale.set(0.18, 1, 0.9); ear.position.set(-0.15, 0.05, z); hd.add(ear);
      const tk = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.95, 10), mat(0xf2ead8, { roughness: 0.4 })); tk.rotation.z = -2.0; tk.position.set(0.7, -0.55, z * 0.42); hd.add(tk);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), mat(0x1a1410)); eye.position.set(0.55, 0.2, z * 0.5); hd.add(eye); }
    const legs = []; for (const [x, z] of [[1.0, 0.55], [1.0, -0.55], [-1.0, 0.55], [-1.0, -0.55]]) { const lg = new THREE.Group(); lg.position.set(x, 1.8, z); g.add(lg); const l = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.32, 1.85, 12), sk); l.position.y = -0.9; lg.add(l); legs.push(lg); }
    const cloth = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.08, 2.25), mat(o.cloth || 0xb8162a)); cloth.position.set(-0.1, 3.45, 0); g.add(cloth); for (const z of [1.12, -1.12]) { const sd = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.0, 0.04), mat(o.cloth || 0xb8162a, { side: THREE.DoubleSide })); sd.position.set(-0.1, 2.95, z); g.add(sd); }
    const how = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.12, 1.1), GOLD2); how.position.set(-0.2, 3.55, 0); g.add(how); const plate = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 10), GOLD); plate.scale.set(0.3, 1, 1); plate.position.set(0.7, 0.35, 0); hd.add(plate);
    const bell = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.24, 14, 1, true), mat(0xd8a43a, { metalness: 0.8, roughness: 0.3, side: THREE.DoubleSide })); bell.position.set(1.3, 1.85, 0); g.add(bell);
    const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 1.1, 6), sk); tail.position.set(-1.6, 1.9, 0); tail.rotation.z = -0.3; g.add(tail);
    g.walk = (t, sp = 0.5, fall = 0) => { legs.forEach((lg, i) => { lg.rotation.z = Math.sin(t * 2.4 * sp * 2 + (i < 2 ? 0 : PI) + (i % 2) * PI) * 0.22 * sp; }); body.position.y = 2.3 + Math.abs(Math.sin(t * 4.8 * sp)) * 0.04;
      trunk.geometry.dispose(); trunk.geometry = tube(trunkPts().map((p, i) => p.add(V3(Math.sin(t * 1.4 + i * 0.4) * 0.03 * i, 0, Math.sin(t * 1.1 + i * 0.5) * 0.05 * i))), u => 0.17 * (1 - u * 0.6), 10, 24);
      hd.rotation.z = Math.sin(t * 0.9) * 0.04; bell.rotation.z = Math.sin(t * 6) * 0.3 * sp; tail.rotation.x = Math.sin(t * 2) * 0.3; g.rotation.x = 0; if (fall) { g.rotation.x = fall * 1.35; g.position.y = -fall * 0.4; } };
    g.userData = { bell, hd, head }; shadowAll(g); return g; };

  // ================================================================ CAMP: tents, campfire, lamp (Pandava camp +z; Bhishma's white tent + the command tent on -z)
  const tentM = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, side: THREE.DoubleSide });
  KU.tent = (o = {}) => { const g = new THREE.Group(); S.add(g); const r = o.r || 3, h = o.h || 3.4; const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h * 0.55, 8, 1, true), tentM(o.col || 0xe8dcc0)); cone.position.y = h * 0.72; g.add(cone);
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h * 0.45, 8, 1, true, 0.35, TAU - 0.7), tentM(o.col || 0xe8dcc0)); wall.position.y = h * 0.225; wall.rotation.y = -PI / 2 + 0.0; g.add(wall);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.01, r * 1.01, 0.18, 8, 1, true), tentM(o.band || 0xb8162a)); band.position.y = h * 0.45; g.add(band);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, h * 1.4, 6), mat(0x6a4a2a)); pole.position.y = h * 0.7; g.add(pole);
    if (o.pennant) { const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.45, 8, 1), mat(o.pennant, { side: THREE.DoubleSide })); fl.position.set(0.62, h * 1.35, 0); g.add(fl); g.userData.flag = fl; }
    const flap = new THREE.Group(); flap.position.set(0, 0, r * 0.94); g.add(flap); const fm = new THREE.Mesh(new THREE.PlaneGeometry(r * 0.66, h * 0.45, 4, 4), tentM(o.col || 0xe8dcc0)); fm.position.set(r * 0.33, h * 0.225, 0); flap.add(fm); g.userData.flap = flap;
    if (o.lit) { const gl = new THREE.Mesh(new THREE.PlaneGeometry(r * 0.64, h * 0.44), new THREE.MeshBasicMaterial({ color: 0xffb060, transparent: true, opacity: 0.85 })); gl.position.set(0, h * 0.22, r * 0.9); g.add(gl); g.userData.glow = gl; }
    shadowAll(g); return g; };
  KU.fire = (parent, s = 1) => { const g = new THREE.Group(); for (let k = 0; k < 4; k++) { const f = flame(g, 0, 0.05, 0, 0.5 * s, 1.0 * s, 0xffd070, 0xff3a08); f.rotation.y = k * PI / 4; }
    for (let k = 0; k < 6; k++) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.05 * s, 0.06 * s, 0.8 * s, 6), mat(0x3a2414)); l.rotation.set(PI / 2 - 0.3, k / 6 * TAU, 0); l.position.y = 0.1 * s; g.add(l); }
    const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: new THREE.Color(1.6, 0.7, 0.25), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); gl.scale.set(2.6 * s, 2.0 * s, 1); gl.position.y = 0.6 * s; g.add(gl); (parent || S).add(g); return g; };
  KU.lamp = (parent, s = 1) => { const g = new THREE.Group(); const b = new THREE.Mesh(lathe([[0, 0], [0.09, 0.0], [0.11, 0.04], [0.06, 0.05]], 16), GOLD2); b.scale.setScalar(s); g.add(b); const f = flame(g, 0, 0.04 * s, 0.0, 0.06 * s, 0.14 * s, 0xffe8a0, 0xff7a20);
    const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: new THREE.Color(1.4, 0.8, 0.35), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); gl.scale.setScalar(0.5 * s); gl.position.y = 0.1 * s; g.add(gl); g.userData = { f, gl }; (parent || S).add(g); return g; };
  KU.PCAMP = V3(0, 0, 78); KU.KCAMP = V3(0, 0, -88);
  { const r = rng(31); for (let i = 0; i < 24; i++) { const a = r() * TAU, rr = 7 + r() * 16; const t2 = KU.tent({ col: [0xe8dcc0, 0xd8c8a0, 0xc8d0e0][i % 3], band: 0x2a5ac0, pennant: 0x3a6ad0, r: 2.4 + r(), h: 3 + r() }); t2.position.set(KU.PCAMP.x + Math.cos(a) * rr, 0, KU.PCAMP.z + Math.sin(a) * rr); t2.rotation.y = -a + PI / 2; }
    for (let i = 0; i < 20; i++) { const a = r() * TAU, rr = 10 + r() * 16; const t2 = KU.tent({ col: [0xc8a070, 0xb89060][i % 2], band: 0xb8162a, pennant: 0xd8a020, r: 2.4 + r(), h: 3 + r() }); t2.position.set(KU.KCAMP.x + Math.cos(a) * rr, 0, KU.KCAMP.z + Math.sin(a) * rr); t2.rotation.y = -a + PI / 2; } }
  KU.pfire = KU.fire(null, 1.2); KU.pfire.position.copy(KU.PCAMP);
  KU.btent = KU.tent({ col: 0xf6f2ea, band: 0xd8b04a, pennant: 0xf6f2ea, r: 3.6, h: 4.2, lit: true }); KU.btent.position.set(KU.KCAMP.x + 4, 0, KU.KCAMP.z + 2); KU.btent.rotation.y = 0;

  // ================================================================ LAKE (Dvaipayana): still water, reeds, a bank, a banyan
  KU.LAKE = V3(150, 0, 0);
  const waterU = { t: { value: 0 }, ripple: { value: 0 }, rc: { value: V3(0, 0, 0) }, deep: { value: new THREE.Color(0x1a3a48) }, sky: { value: new THREE.Color(0x8ab0d0) } };
  KU.water = new THREE.Mesh(new THREE.CircleGeometry(26, 96), new THREE.ShaderMaterial({ uniforms: waterU, transparent: true,
    vertexShader: `varying vec3 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `uniform float t,ripple; uniform vec3 rc,deep,sky; varying vec3 vW; void main(){ vec3 v=normalize(cameraPosition-vW); float fr=pow(1.-max(v.y,0.),3.); float d=length(vW.xz-rc.xz);
      float rp=ripple*sin(d*9.-t*6.)*exp(-d*0.25)*smoothstep(0.,2.,t*3.-d*0.6+3.); vec3 c=mix(deep,sky,clamp(fr*0.9+0.1+rp*0.3,0.,1.)); gl_FragColor=vec4(c,0.94); }` }));
  KU.water.rotation.x = -PI / 2; KU.water.position.set(KU.LAKE.x, 0.03, KU.LAKE.z); S.add(KU.water); KU.waterU = waterU;
  { const r = rng(41), n = 900, rg = new THREE.CylinderGeometry(0.012, 0.02, 1.6, 4); rg.translate(0, 0.8, 0); const im = new THREE.InstancedMesh(rg, mat(0x6a8a3a, { roughness: 1 }), n); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
    for (let i = 0; i < n; i++) { const a = r() * TAU, rr = 25 + r() * 4; m4.compose(V3(KU.LAKE.x + Math.cos(a) * rr, 0, KU.LAKE.z + Math.sin(a) * rr), q.setFromEuler(new THREE.Euler((r() - 0.5) * 0.3, 0, (r() - 0.5) * 0.3)), V3(1, 0.7 + r() * 0.8, 1)); im.setMatrixAt(i, m4); } S.add(im); KU.reeds = im; }
  KU.banyan = (() => { const g = new THREE.Group(); g.position.set(KU.LAKE.x - 18, 0, KU.LAKE.z + 30); S.add(g); const bark = mat(0x5a4030, { roughness: 1 }); const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.4, 6, 12), bark); tr.position.y = 3; g.add(tr);
    for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; const b = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.3, 7, 7), bark); b.position.set(Math.cos(a) * 3.5, 6.5, Math.sin(a) * 3.5); b.rotation.set(Math.sin(a) * 1.1, 0, -Math.cos(a) * 1.1); g.add(b);
      const ar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 7, 5), bark); ar.position.set(Math.cos(a) * 6, 3.5, Math.sin(a) * 6); g.add(ar); }
    for (let i = 0; i < 26; i++) { const a = hash(i) * TAU, rr = hash(i + 3) * 8; const bl = new THREE.Mesh(new THREE.IcosahedronGeometry(2 + hash(i + 5) * 1.5, 1), mat(0x2a4a24, { roughness: 0.9, flatShading: true })); bl.position.set(Math.cos(a) * rr, 9 + hash(i + 7) * 2.5, Math.sin(a) * rr); bl.scale.y = 0.6; g.add(bl); }
    shadowAll(g); return g; })();

  // ================================================================ COMMAND TABLE (markers) inside the Kaurava command tent
  KU.TABLE = V3(KU.KCAMP.x - 10, 0, KU.KCAMP.z - 6);
  KU.table = (() => { const g = new THREE.Group(); g.position.copy(KU.TABLE); S.add(g); const top = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.08, 1.6), mat(0x5a3a1a, { roughness: 0.6 })); top.position.y = 0.9; g.add(top);
    const cloth = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.4), new THREE.MeshStandardMaterial({ map: canvasTex(512, 320, (x, w, h) => { x.fillStyle = '#d8c090'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(90,60,20,0.5)'; x.lineWidth = 2; for (let i = 0; i < 6; i++) { x.beginPath(); x.arc(w / 2, h * 0.55, 30 + i * 22, 0, TAU); x.stroke(); } }) }));
    cloth.rotation.x = -PI / 2; cloth.position.y = 0.945; g.add(cloth); for (const [x, z] of [[1.1, 0.7], [-1.1, 0.7], [1.1, -0.7], [-1.1, -0.7]]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.9, 0.08), mat(0x4a2a10)); l.position.set(x, 0.45, z); g.add(l); }
    const markers = []; const mk = (col, crown) => { const m = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.12, 12), mat(col, { roughness: 0.4 })); b.position.y = 0.06; m.add(b); const tp = new THREE.Mesh(crown ? new THREE.ConeGeometry(0.03, 0.06, 8) : new THREE.SphereGeometry(0.03, 10, 8), crown ? GOLD : mat(col)); tp.position.y = 0.15; m.add(tp); m.position.y = 0.95; g.add(m); markers.push(m); return m; };
    g.userData = { mk, markers }; const lampA = KU.lamp(g, 1.4); lampA.position.set(-0.9, 0.95, -0.5); shadowAll(g); return g; })();

  // ================================================================ HUD: small part label from frame one; captions config
  KU.partHUD = (part, a = 1) => x => { label(x, 'KURUKSHETRA · 18 DAYS', 540, 150, 24, '#f2e2c0', a * 0.85, 'EB Garamond', '600', 6); label(x, 'PART ' + String(part).padStart(2, '0'), 540, 186, 22, '#e8b84a', a * 0.85, 'EB Garamond', '600', 5); };
  KU.caps = { capFont: 'EB Garamond', capSize: 60, capMarginV: 470, capPrim: '&H00D8ECF8', capHi: '&H0040C8FF', capOut: '&H70100A06', capBack: '&H00000000', capBorder: 3, capOutline: 16, capShadow: 0, capPhrase: true };
  // ================================================================ shared FX: dust, volley arrows, glow sprites
  let dustOn = 0, dustC = V3(0, 0, 0), dustS = 1; KU.dust = (on, c, s = 1) => { dustOn = on; if (c) dustC = c; dustS = s; };
  const dust = pts(260, new THREE.Color(0.85, 0.72, 0.5), (i, t) => { if (!dustOn) return [0, -999, 0, 0, 0]; const ph = ((t * 0.35 + hash(i)) % 1);
    return [dustC.x + (hash(i + 1) - 0.5) * 14 * dustS * (0.5 + ph), dustC.y + ph * 3 * dustS, dustC.z + (hash(i + 2) - 0.5) * 14 * dustS * (0.5 + ph), (0.6 + hash(i + 3) * 1.4) * dustS, dustOn * 0.4 * Math.sin(ph * PI)]; }, false);
  KU.glow = (col = [3, 2.2, 0.9]) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: new THREE.Color(...col), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); S.add(s); C.hideable(s); return s; };
  KU.segment = (m, a, b) => { const d = b.clone().sub(a); m.position.copy(a).addScaledVector(d, 0.5); m.scale.set(1, d.length(), 1); m.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); };
  KU.update = t => { flagW(t); dust.upd(t); waterU.t.value = t; };
  // walking helper: mocap walk + travel along a path a→b over [t0, t1]
  KU.walk = (M, t, a, b, t0, t1, clip = 'q_walk_loop', pose = POSE.stand, face = {}, o = {}) => { const k = clamp((t - t0) / (t1 - t0)); const p = a.clone().lerp(b, k); const ry = Math.atan2(b.x - a.x, b.z - a.z);
    place(M, p.x, p.z, o.ry ?? ry, p.y || 0); M.apply(life(M, t, KU.ov(pose, { face }), { energy: 0.4 }), t); if (k > 0 && k < 1) C.mocap(M, clip, t - t0, { loop: 'wrap', speed: o.speed || 1 }); return k; };
  // frame two points (e.g. two heads) in the narrow 9:16 frame: camera on the side `side` (+1/-1) of the line a→b, far enough for both
  KU.two = (a, b, o = {}) => { const fov = o.fov ?? 36, hf = 2 * Math.atan(Math.tan(fov * PI / 360) * 9 / 16); const mid = a.clone().lerp(b, o.bias ?? 0.5), d = b.clone().sub(a).setY(0); const w = d.length() / 2 + (o.margin ?? 0.55);
    const pp = V3(-d.z, 0, d.x).normalize().multiplyScalar(o.side ?? 1); const dist = w / Math.tan(hf / 2); const yaw = o.yaw ?? 0; pp.applyAxisAngle(V3(0, 1, 0), yaw);
    C.cam(mid.clone().addScaledVector(pp, dist).add(V3(0, o.up ?? 0.1, 0)), mid.clone().add(V3(0, o.dy ?? -0.15, 0)), { fov, aper: o.aper ?? 0.004, shake: o.shake || 0 }); };
  KU.act = (M, t, pose, face = {}, o = {}) => { M.apply(life(M, t, KU.ov(pose, { face }), Object.assign({ energy: 0.45 }, o)), t); };
  return KU;
};
