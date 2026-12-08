// Narasimha Part 3/3 — "The Pillar" (rebuild 8 Dec 2026 from Maddy's shot script). CINEMA_KIT + MakeHuman GLB cast (hiranyakashipu, prahlada, narasimha).
// One stone-pillared hall at dusk: warm light through the arched doorway (+z), cool shadow inside; the hero pillar stays on screen-LEFT in every
// confrontation shot; Prahlada's shots sit at his eye level. Six beats, hard cuts only:
//  q  the finger enters (OTS behind the king) -> cut to the king on "stambhamlo" (from the boy's eye level)
//  a  Prahlada looks up, nods, answers, holds -> the strike (locked side wide: turn, shoulder leads, contact, recoil, hand drops)
//     -> the second knock from inside begins -> cut to the king's face looking at his hand, dust on his knuckles
//  s  over the king's shoulder: a crack crosses the pillar, a fragment drops, one amber eye opens -> growl -> Prahlada, corner of his mouth lifts
//  r  same wide angle as the opening: the pillar splits, Narasimha steps out (foot takes weight, torso settles, mane follows); the king backs away
//  e  dusk threshold in silhouette -> Prahlada looks up (his opening framing) -> Narasimha lowers his gaze to meet him; hold + source credit
// Narasimha = narasimha.glb (MakeHuman body) with the code lion head from stb_narasimha3rh_te (human head collapsed).
window.SCENE = {
  assets: ['assets/myth/hiranyakashipu.glb', 'assets/myth/prahlada.glb', 'assets/myth/narasimha.glb'], images: [], setup: { bg: 0x000000, fog: null, fov: 35, bloom: null }, lines: window.STB_LINES,
  build(K, T) {
    const C = window.CINEMA(K, T);   // CINEMA_KIT
    const { THREE, S, PI, TAU, clamp, lerp, ease, eo, ei, prog, rng, hash, V3, Bt, Et, F, D, mat, GOLD, GOLD2, RUBY, canvasTex, softTex, smokeTex, shadowAll, gltfChar, life, POSE, mixP, track, place, headPos, pts, label, flame } = C;
    const ov = (a, b) => Object.assign({}, a, b, { face: Object.assign({}, a.face || {}, b.face || {}) });

    // ================================================================ timeline anchors (from the real voice lengths)
    const TK = Bt('q') + 1.2 + 2.05;               // "stambhamlo" begins -> cut to the king
    const K0 = Et('a') + 1.0;                      // eye contact held; the king turns to the pillar
    const WALK = 0.9, HIT = K0 + WALK + 0.72, KNOCK2 = HIT + 0.85, CUTK = KNOCK2 + 0.12;
    const CRACK = Bt('s') - 0.25, FRAG = Bt('s') + 1.0, EYE = Bt('s') + 1.7, GROWL = Bt('s') + 2.35, CUTP = GROWL + 0.08;
    const SPLIT = Bt('r') + 0.5, STEP = SPLIT + 0.75;
    const SIL1 = Bt('e') + 1.75, GAZE = Bt('e') + 3.2;

    // ================================================================ sky beyond the doorway + light
    const dome = new THREE.Mesh(new THREE.SphereGeometry(200, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: new THREE.Color(0x2a2a6a) }, mid: { value: new THREE.Color(0xd8708a) }, hor: { value: new THREE.Color(0xffb070) } },
      vertexShader: `varying vec3 vD; void main(){ vD=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `uniform vec3 top, mid, hor; varying vec3 vD; void main(){ float h=clamp(vD.y,0.,1.); vec3 c=mix(hor,mid,smoothstep(0.0,0.18,h)); c=mix(c,top,smoothstep(0.15,0.7,h)); float sun=pow(max(0.,dot(vD,normalize(vec3(0.15,0.06,1.)))),60.)*3.; gl_FragColor=vec4(c+vec3(1.,0.6,0.3)*sun,1.); }` }));
    dome.renderOrder = -3; S.add(dome);
    const ground = new THREE.Mesh(new THREE.CircleGeometry(180, 64), mat(0x7a5a48, { roughness: 1 })); ground.rotation.x = -PI / 2; ground.position.y = -0.03; S.add(ground);
    // distant palace roofs + palms outside the door (silhouettes against the dusk)
    { const sil = mat(0x24141c, { roughness: 1 }); const r = rng(9);
      for (let i = 0; i < 14; i++) { const x = (i - 7) * 7 + r() * 3, z = 30 + r() * 25, h = 3 + r() * 6; const b = new THREE.Mesh(new THREE.BoxGeometry(4 + r() * 4, h, 4), sil); b.position.set(x, h / 2, z); S.add(b);
        const dm = new THREE.Mesh(new THREE.SphereGeometry(1.4 + r(), 16, 10, 0, TAU, 0, PI / 2), sil); dm.position.set(x, h, z); S.add(dm); }
      for (let i = 0; i < 8; i++) { const x = (i - 4) * 5 + r() * 2, z = 16 + r() * 8; const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 6, 6), sil); tr.position.set(x, 3, z); tr.rotation.z = (r() - 0.5) * 0.2; S.add(tr);
        for (let k = 0; k < 7; k++) { const lf = new THREE.Mesh(new THREE.ConeGeometry(0.25, 2.6, 4), sil); lf.position.set(x, 6, z); lf.rotation.set(1.1, k / 7 * TAU, 0); lf.translateY(1.2); S.add(lf); } } }

    // ================================================================ the stone hall
    const hall = new THREE.Group(); S.add(hall);
    const stoneTex = canvasTex(512, 512, (x, w, h) => { x.fillStyle = '#8a7660'; x.fillRect(0, 0, w, h); const r = rng(31); for (let i = 0; i < 2600; i++) { const v = 90 + r() * 90; x.fillStyle = `rgba(${v},${v * 0.88},${v * 0.72},0.25)`; x.fillRect(r() * w, r() * h, 1 + r() * 4, 1 + r() * 4); }
      x.strokeStyle = 'rgba(40,28,20,0.35)'; x.lineWidth = 2; for (let i = 0; i < 8; i++) { x.beginPath(); x.moveTo(0, i * h / 8 + r() * 6); x.lineTo(w, i * h / 8 + r() * 6); x.stroke(); } });
    const stone = new THREE.MeshStandardMaterial({ map: stoneTex, color: 0xd8c4a8, roughness: 0.92 }), stoneDark = new THREE.MeshStandardMaterial({ map: stoneTex, color: 0x9a8670, roughness: 0.95 });
    const bronze = new THREE.MeshStandardMaterial({ color: 0x8a5a2a, metalness: 0.75, roughness: 0.38 });
    const floorTex = canvasTex(512, 512, (x, w, h) => { x.fillStyle = '#4a3a2e'; x.fillRect(0, 0, w, h); const r = rng(4); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const v = 60 + r() * 25; x.fillStyle = `rgb(${v + 14},${v + 4},${v - 6})`; x.fillRect(i * w / 4 + 2, j * h / 4 + 2, w / 4 - 4, h / 4 - 4); } });
    floorTex.repeat.set(4, 5); { const fl = new THREE.Mesh(new THREE.PlaneGeometry(16, 20), new THREE.MeshPhysicalMaterial({ map: floorTex, roughness: 0.35, clearcoat: 0.4 })); fl.rotation.x = -PI / 2; fl.position.set(0, 0, -3); fl.receiveShadow = true; hall.add(fl); }
    const pillarG = (r0 = 0.42, r1 = 0.48) => { const g = new THREE.CylinderGeometry(r0, r1, 6, 32, 24); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), y = p.getY(i); const band = Math.abs(((y + 3) % 1.5) - 0.75) < 0.06 ? 1.05 : 1; const k = (1 + 0.045 * Math.cos(a * 16)) * band; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } g.computeVertexNormals(); return g; };
    const PG = pillarG();
    for (let i = 0; i < 8; i++) { const side = i < 4 ? -1 : 1, k = i % 4; const z = 4.2 - k * 3.6; const p = new THREE.Mesh(PG, stone); p.position.set(side * 3.6, 3, z); hall.add(p);
      for (const y of [0.18, 5.85]) { const c = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.32, 1.25), stoneDark); c.position.set(side * 3.6, y, z); hall.add(c); } }
    { const rear = new THREE.Mesh(new THREE.PlaneGeometry(16, 7), stoneDark); rear.position.set(0, 3.5, -12); hall.add(rear);
      for (const sx of [-1, 1]) { const sw = new THREE.Mesh(new THREE.PlaneGeometry(20, 7), stoneDark); sw.rotation.y = -sx * PI / 2; sw.position.set(sx * 5.2, 3.5, -2); hall.add(sw); }
      const ceil = new THREE.Mesh(new THREE.PlaneGeometry(16, 20), stoneDark); ceil.rotation.x = PI / 2; ceil.position.set(0, 6, -2); hall.add(ceil);
      // lamps in niches on the rear wall (cool interior, a few warm points)
      for (const x of [-3, -1, 1, 3]) flame(hall, x, 1.6, -11.8, 0.22, 0.42, 0xfff0b0, 0xff7a20);
      const sh = new THREE.Shape(); sh.moveTo(-8, 0); sh.lineTo(8, 0); sh.lineTo(8, 7); sh.lineTo(-8, 7); sh.lineTo(-8, 0); const hole = new THREE.Path(); hole.moveTo(-1.6, 0.05); hole.lineTo(1.6, 0.05); hole.lineTo(1.6, 3.5); hole.absarc(0, 3.5, 1.6, 0, PI, false); hole.lineTo(-1.6, 0.05); sh.holes.push(hole);
      const front = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.7, bevelEnabled: false }), stoneDark); front.position.z = 6.4; hall.add(front);
      const arch = new THREE.Mesh(new THREE.TorusGeometry(1.66, 0.11, 10, 48, PI), bronze); arch.position.set(0, 3.5, 7.12); hall.add(arch);
      const step = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.42, 1.7), stone); step.position.set(0, 0.21, 7.7); hall.add(step); shadowAll(hall); }
    const THRESH = V3(0, 0.42, 7.55);

    // ================================================================ the hero pillar (stone), its crack, the amber eye, the split halves
    const PIL = V3(-1.0, 0, -2.6), PR = 0.55;
    const heroPil = new THREE.Mesh(pillarG(0.5, 0.56), stone); heroPil.position.set(PIL.x, 3, PIL.z); hall.add(heroPil); heroPil.castShadow = heroPil.receiveShadow = true;
    for (const y of [0.2, 5.82]) { const c = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.36, 1.45), stoneDark); c.position.set(PIL.x, y, PIL.z); hall.add(c); }
    // crack: a jagged glowing line wrapped on the pillar face that grows (drawRange)
    const FACE = Math.atan2(2.3, 0.8);   // pillar face turned toward the camera side (+x,+z)
    const crackPts = []; { const r = rng(17); let a = FACE - 0.55, y = 2.9; for (let i = 0; i <= 26; i++) { const k = i / 26; a = FACE - 0.55 + k * 1.1 + (r() - 0.5) * 0.05; y = 2.95 - k * 0.55 + Math.sin(k * 9) * 0.06 + (r() - 0.5) * 0.05; crackPts.push(V3(PIL.x + Math.cos(a) * (PR + 0.012), y, PIL.z + Math.sin(a) * (PR + 0.012))); } }
    const crackGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(crackPts), 120, 0.006, 6, false);
    const crackM = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 1.9, 0.7) }); const crack = new THREE.Mesh(crackGeo, crackM); S.add(crack); C.hideable(crack);
    const crackN = crackGeo.index.count;
    // the gap where the eye looks out (dark hollow + amber eye + lids)
    const EYEP = crackPts[13].clone(); const eyeOut = V3(Math.cos(FACE), 0, Math.sin(FACE));
    const gap = new THREE.Mesh(new THREE.SphereGeometry(0.075, 20, 12), new THREE.MeshBasicMaterial({ color: 0x050302 })); gap.scale.set(1.0, 0.42, 0.2); gap.position.copy(EYEP); gap.lookAt(EYEP.clone().add(eyeOut)); S.add(gap); C.hideable(gap);
    const eyeG = new THREE.Group(); eyeG.position.copy(EYEP).addScaledVector(eyeOut, 0.004); eyeG.lookAt(EYEP.clone().add(eyeOut.clone().multiplyScalar(2))); S.add(eyeG); C.hideable(eyeG);
    { const ball = new THREE.Mesh(new THREE.SphereGeometry(0.024, 24, 16), new THREE.MeshStandardMaterial({ color: 0xffa020, emissive: new THREE.Color(1.6, 0.75, 0.1), roughness: 0.25 })); ball.scale.z = 0.6; eyeG.add(ball);
      const pup = new THREE.Mesh(new THREE.SphereGeometry(0.009, 12, 10), new THREE.MeshBasicMaterial({ color: 0x0a0402 })); pup.scale.set(1, 1.2, 0.4); pup.position.z = 0.019; eyeG.add(pup);
      const hl = new THREE.Mesh(new THREE.CircleGeometry(0.005, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.5, 2.3, 2) })); hl.position.set(0.008, 0.009, 0.0215); eyeG.add(hl); }
    const lidU = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.05, 0.02), new THREE.MeshBasicMaterial({ color: 0x060403 })), lidD = lidU.clone(); eyeG.add(lidU); eyeG.add(lidD);
    lidU.visible = lidD.visible = false; const eyeOpen = k => { eyeG.scale.set(1, 0.06 + 0.94 * k, 1); };
    const eyeLight = new THREE.PointLight(0xffa040, 0, 3, 1.6); S.add(eyeLight);
    // split halves (shown from the split on)
    const halfG = s => new THREE.CylinderGeometry(0.5, 0.56, 6, 24, 12, false, s > 0 ? -FACE - PI / 2 : -FACE + PI / 2, PI);   // three: point = (sin th, cos th); split plane holds the face normal
    const halves = [-1, 1].map(s => { const m = new THREE.Mesh(halfG(s), stone); m.castShadow = m.receiveShadow = true; const g = new THREE.Group(); g.position.set(PIL.x, 0, PIL.z); m.position.y = 3; g.add(m); S.add(g); C.hideable(g); return g; });
    const debris = []; { const r = rng(5); for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.05 + r() * 0.12, 0), stone); m.castShadow = true; S.add(m); C.hideable(m); debris.push({ m, v: V3((r() - 0.3) * 3.5, 1.5 + r() * 3, (r() - 0.3) * 3.5), h: 1 + r() * 4, s: V3(r(), r(), r()) }); } }
    const frag = new THREE.Mesh(new THREE.DodecahedronGeometry(0.07, 0), stone); frag.castShadow = true; S.add(frag); C.hideable(frag);
    const burst = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: new THREE.Color(3.5, 2.4, 1.1), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); S.add(burst); C.hideable(burst);
    const coreLight = new THREE.PointLight(0xffc070, 0, 14, 1.3); S.add(coreLight);
    // sparse dust: a few soft puffs + falling grit
    const puffs = []; { const r = rng(8); for (let i = 0; i < 9; i++) { const sp = new THREE.Sprite(C.smokeM(0xc8b8a0, 0)); S.add(sp); C.hideable(sp); puffs.push({ sp, a: r() * TAU, s: 0.6 + r() * 0.8, y: 0.3 + r() * 2.5 }); } }
    let gritOn = 0, gritC = V3(0, 0, 0), gritR = 0.05, gritH = 0.5;
    const grit = pts(70, new THREE.Color(0.9, 0.82, 0.68), (i, t) => { if (!gritOn) return [0, -99, 0, 0, 0]; const ph = (t * 0.55 + hash(i)) % 1; return [gritC.x + (hash(i + 1) - 0.5) * gritR, gritC.y + gritH * (1 - ph), gritC.z + (hash(i + 2) - 0.5) * gritR, 0.006 + hash(i + 3) * 0.006, gritOn * Math.min(1, (1 - ph) * 3)]; }, false);

    // ================================================================ cast
    const HIR = gltfChar('assets/myth/hiranyakashipu.glb', { seed: 1.4 }), PRH = gltfChar('assets/myth/prahlada.glb', { seed: 3.9, blinkEvery: 4.1 }), NRS = gltfChar('assets/myth/narasimha.glb', { seed: 9.1, blinkEvery: 9 });
    const IDXR = {}; for (const j of [1, 2, 3]) { const n = `index_0${j}_l`; if (HIR.B[n]) IDXR[n] = HIR.B[n].quaternion.clone(); }   // the pointing finger (rest = straight)
    const pointIndex = () => { for (const n in IDXR) HIR.B[n].quaternion.copy(IDXR[n]); };
    NRS.B.head.scale.setScalar(0.01); NRS.g.traverse(q => { if (q.isMesh && /^hair/.test(q.name)) q.visible = false; });
    // ---- the lion head (from stb_narasimha3rh_te), amber eyes (not glowing), a mane that lags behind the head
    const lion = new THREE.Group(); S.add(lion); C.hideable(lion); const maneG = new THREE.Group(); lion.add(maneG);
    const furM = new THREE.MeshPhysicalMaterial({ color: 0xc8883a, roughness: 0.62, sheen: 0.8, sheenColor: new THREE.Color(0xffd890), sheenRoughness: 0.4 }), maneM = new THREE.MeshPhysicalMaterial({ color: 0x6e3412, roughness: 0.7, sheen: 0.6, sheenColor: new THREE.Color(0xe89050) });
    let jaw; const lionEyes = []; { const skull = new THREE.Mesh(new THREE.SphereGeometry(0.15, 32, 24), furM); skull.scale.set(1, 1.05, 1.05); skull.position.set(0, 0.06, 0); lion.add(skull);
      const muz = new THREE.Mesh(new THREE.SphereGeometry(0.09, 24, 16), furM); muz.scale.set(1.3, 0.78, 1.05); muz.position.set(0, 0.0, 0.12); lion.add(muz);
      
      const nose = new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 12), mat(0x3a1a14, { roughness: 0.3 })); nose.scale.set(1.5, 0.6, 0.7); nose.position.set(0, 0.035, 0.2); lion.add(nose);
      const bridge = new THREE.Mesh(new THREE.CapsuleGeometry(0.03, 0.09, 6, 12), furM); bridge.rotation.x = 1.25; bridge.position.set(0, 0.075, 0.16); lion.add(bridge);
      jaw = new THREE.Group(); jaw.position.set(0, -0.04, 0.06); lion.add(jaw); const jw = new THREE.Mesh(new THREE.SphereGeometry(0.075, 20, 12, 0, TAU, PI / 2, PI / 2), furM); jw.scale.set(1.1, 0.7, 1.3); jw.position.set(0, 0, 0.06); jaw.add(jw);
      const mouthIn = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 10, 0, TAU, PI / 2, PI / 2), mat(0x6a1a1a)); mouthIn.scale.set(0.9, 0.5, 1.1); mouthIn.position.set(0, 0.005, 0.07); jaw.add(mouthIn);
      for (const sx of [-1, 1]) { for (const [jy, par, rot] of [[-0.035, lion, 0], [0.0, jaw, PI]]) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.009, 0.04, 8), mat(0xfff8e8)); f.position.set(sx * 0.035, jy, 0.17); f.rotation.x = rot; par.add(f); }
        const eg = new THREE.Group(); eg.position.set(sx * 0.06, 0.09, 0.13); lion.add(eg); lionEyes.push(eg);
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.024, 20, 14), new THREE.MeshPhysicalMaterial({ color: 0xd08a18, emissive: new THREE.Color(0.35, 0.18, 0.02), roughness: 0.15, clearcoat: 1 })); eg.add(eye);
        const pu = new THREE.Mesh(new THREE.SphereGeometry(0.011, 10, 8), mat(0x0a0604)); pu.position.set(0, 0, 0.019); eg.add(pu);
        const gl = new THREE.Mesh(new THREE.CircleGeometry(0.004, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.1, 1.9) })); gl.position.set(0.007, 0.008, 0.0235); eg.add(gl);
        const lid = new THREE.Mesh(new THREE.SphereGeometry(0.026, 16, 10, 0, TAU, 0, PI * 0.42), furM); lid.rotation.x = -0.3; eg.add(lid);
        const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 0.06, 4, 8), furM); brow.rotation.z = PI / 2 + sx * 0.35; brow.position.set(sx * 0.06, 0.125, 0.14); lion.add(brow);
        }
      for (let ring = 0; ring < 3; ring++) for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + ring * 0.12; const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.06 - ring * 0.01, 0.26 + ring * 0.08, 8), maneM); const r = 0.17 + ring * 0.05;
        tuft.position.set(Math.cos(a) * r, 0.05 + Math.sin(a) * r * 1.05 - 0.02, -0.03 - ring * 0.05); tuft.rotation.set(0, 0, a - PI / 2); tuft.rotateX(-0.35 - ring * 0.15); maneG.add(tuft); }
      for (let i = 0; i < 14; i++) { const a = PI * 0.15 + i / 13 * PI * 0.7; const b = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.3, 8), maneM); b.position.set(Math.cos(a) * 0.14, -0.12 - Math.sin(a) * 0.05, -0.02 + Math.sin(a) * 0.04); b.rotation.set(PI, 0, 0); maneG.add(b); }
      const crown = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.26, 24), GOLD); crown.position.set(0, 0.3, -0.02); lion.add(crown); for (const [y, r] of [[0.19, 0.12], [0.25, 0.1]]) { const t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.012, 8, 24), GOLD); t.rotation.x = PI / 2; t.position.set(0, y, -0.02); lion.add(t); }
      const gem = new THREE.Mesh(new THREE.SphereGeometry(0.02, 12, 8), RUBY); gem.position.set(0, 0.22, 0.1); lion.add(gem); shadowAll(lion); }
    // place the lion head on Narasimha's neck; pitch = head tilt (down > 0); mane = lag angle; look = eye pitch
    const lionOn = (o = {}) => { lion.visible = true; NRS.root.updateMatrixWorld(true); const n = NRS.B.neck_01.getWorldPosition(V3(0, 0, 0)); const q = NRS.B.neck_01.getWorldQuaternion(new THREE.Quaternion());
      lion.position.copy(n).add(V3(0, 0.13, 0).applyQuaternion(q)); lion.rotation.set(0, NRS.root.rotation.y + (o.yaw || 0), 0); lion.rotateX(o.pitch || 0); lion.scale.setScalar(1.25); jaw.rotation.x = 0.5 * (o.roar || 0);
      maneG.rotation.set(o.mane || 0, 0, o.maneZ || 0); lionEyes.forEach(e => e.rotation.set(o.look || 0, 0, 0)); };

    // ================================================================ blocking (world): pillar screen-left; the boy right of it; the king nearer the camera
    const P0 = V3(0.3, 0, -2.5), H0 = V3(-0.2, 0, -0.3), K1 = PIL.clone().add(H0.clone().sub(PIL).normalize().multiplyScalar(1.28));
    const camOpenX = () => V3(-1.6, 2.15, 1.3), LOOK0 = V3(-0.3, 1.0, -2.6);
    const face = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
    const RY_BOY = face(H0, P0); let RY_PIL = face(K1, PIL); while (RY_PIL - RY_BOY > PI) RY_PIL -= TAU; while (RY_PIL - RY_BOY < -PI) RY_PIL += TAU;
    const fwd = ry => V3(Math.sin(ry), 0, Math.cos(ry)), left = ry => V3(Math.cos(ry), 0, -Math.sin(ry));
    const camOpen = camOpenX;
    const TALK = { q: HIR, a: PRH };
    const talkOf = (M, t) => { for (const id in TALK) if (TALK[id] === M && t >= Bt(id) + (id === 'q' ? 1.2 : 0) && t < Et(id)) return K.voice(id === 'q' ? 'hiranyakashipu' : 'prahlada', t); return 0; };
    const L1 = (M, t, p, o = {}) => M.apply(life(M, t, p, Object.assign({ talk: talkOf(M, t), gesture: 0, energy: 0.6 }, o)), t);
    // poses (kit convention: x<0 swings forward; shoulder z>0 lifts the L arm sideways)
    const STAND = { shL: [0.05, 0, 0.1], shR: [0.05, 0, -0.1], elL: [-0.25, 0, 0], elR: [-0.25, 0, 0], curlL: 0.5, curlR: 0.5 };
    const pointL = k => ({ shL: [lerp(0.05, -1.2, k), 0, lerp(0.1, 0.55, k)], elL: [lerp(-0.25, -0.05, k), 0, 0], wrL: [0, 0, lerp(0, -0.15, k)], curlL: lerp(0.5, 1.5, k), chest: [0, lerp(0, 0.22, k), 0], shR: [0.05, 0, -0.12], elR: [-0.3, 0, 0], curlR: 1.2 });
    // the strike: wind-up, shoulder leads, contact at HIT, recoil, the hand drops
    const STRIKE = [[0, { ...STAND, chest: [0, 0, 0] }], [0.35, { shR: [-0.2, 0, -0.55], elR: [-1.9, 0, 0], curlR: 1.6, chest: [0.05, -0.42, 0], spine: [0, -0.15, 0], shL: [-0.3, 0, 0.35], elL: [-0.7, 0, 0], curlL: 1.2 }],
      [0.62, { shR: [-1.05, 0.15, -0.25], elR: [-1.0, 0, 0], curlR: 1.6, chest: [0.12, 0.05, 0], spine: [0.05, 0.05, 0], shL: [0.1, 0, 0.3], elL: [-0.5, 0, 0], curlL: 1.2 }],
      [0.72, { shR: [-1.45, 0.12, -0.12], elR: [-0.08, 0, 0], curlR: 1.65, chest: [0.16, 0.32, 0], spine: [0.08, 0.15, 0], shL: [0.25, 0, 0.32], elL: [-0.4, 0, 0], curlL: 1.2 }],
      [0.84, { shR: [-1.15, 0.1, -0.2], elR: [-0.75, 0, 0], curlR: 1.4, chest: [0.06, 0.12, 0], spine: [0.03, 0.05, 0], shL: [0.15, 0, 0.3], elL: [-0.45, 0, 0], curlL: 1.0 }],
      [1.3, { shR: [-0.15, 0, -0.18], elR: [-0.4, 0, 0], curlR: 0.9, chest: [0.04, 0.05, 0], shL: [0.05, 0, 0.12], elL: [-0.3, 0, 0], curlL: 0.6 }]];
    const LOOKHAND = { shR: [-1.05, 0.25, -0.15], elR: [-1.55, 0, 0], wrR: [0.25, 0, 0], curlR: 0.6, shL: [0.05, 0, 0.12], elL: [-0.3, 0, 0], neck: [0.32, 0.12, 0], head: [0.18, 0.05, 0], face: { brow: 0.6, open: 0.08 } };
    const BOY = { shL: [-0.1, 0, 0.06], shR: [-0.1, 0, -0.06], elL: [-0.55, 0, 0], elR: [-0.55, 0, 0], curlL: 0.4, curlR: 0.4 };
    const boyUp = (k, nod = 0) => ov(BOY, { neck: [-0.22 * k + nod * 0.2, 0, 0], head: [-0.2 * k + nod * 0.14, 0, 0] });

    // ================================================================ lights: warm dusk from the doorway, cool inside
    const sun = new THREE.DirectionalLight(0xff9a62, 2.6); sun.position.set(1.5, 6, 40); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 20, far: 70 }); sun.shadow.bias = -0.0006; S.add(sun); S.add(sun.target); sun.target.position.set(0, 0, -2);
    const hemi = new THREE.HemisphereLight(0x6a80b8, 0x2a1a14, 0.55); S.add(hemi);
    const key = new THREE.PointLight(0xffb880, 0, 6, 1.5); S.add(key); const cool = new THREE.PointLight(0x7a90d0, 0, 7, 1.4); S.add(cool);
    const _env0 = 0; C.setEnv(d => [0.18 + Math.max(0, d.z) * 0.5 + d.y * 0.1, 0.14 + Math.max(0, d.z) * 0.28 + d.y * 0.1, 0.2 + d.y * 0.2]);
    const keyOn = (M, i = 1.6, col = 0xffb880, side = 0.6) => { const h = headPos(M), ry = M.root.rotation.y; key.color.set(col); key.position.copy(h).addScaledVector(fwd(ry), 1.0).addScaledVector(left(ry), side).add(V3(0, 0.35, 0)); key.intensity = i; };
    const ENV = S.environment; const reset = () => { S.environment = ENV; lion.visible = false; key.intensity = 0; cool.intensity = 0; coreLight.intensity = 0; eyeLight.intensity = 0; gritOn = 0; heroPil.visible = true; halves.forEach(g => { g.visible = false; });
      debris.forEach(d => { d.m.visible = false; }); frag.visible = false; burst.visible = false; puffs.forEach(p => { p.sp.visible = false; }); crack.visible = false; gap.visible = false; eyeG.visible = false;
      sun.intensity = 2.6; hemi.intensity = 0.55; C.grade({ exposure: 1.0, gain: [1.04, 0.98, 1.0], lift: [0.0, 0.005, 0.03], vig: 0.32 }); };
    const crackOn = (t) => { const k = clamp((t - CRACK) / 1.1); crack.visible = k > 0; crackGeo.setDrawRange(0, Math.floor(crackN * ease(k) / 6) * 6); crackM.color.setRGB(3.2 * (0.6 + 0.4 * k), 1.9 * (0.6 + 0.4 * k), 0.7);
      gap.visible = t > EYE - 0.3; eyeG.visible = t > EYE - 0.3; eyeOpen(ease(clamp((t - EYE) / 0.5))); eyeLight.position.copy(EYEP).addScaledVector(eyeOut, 0.25); eyeLight.intensity = gap.visible ? 1.2 : k * 0.6;
      coreLight.position.copy(EYEP).addScaledVector(eyeOut, 0.6); coreLight.intensity = k * 1.5; };
    const dust = (t, t0, c, n = 9, spread = 1.4) => { const a = t - t0; if (a < 0) return; puffs.forEach((p, i) => { if (i >= n) return; const k = clamp(a / 2.5); p.sp.visible = true; p.sp.position.set(c.x + Math.cos(p.a) * spread * (0.4 + k), p.y * (0.5 + 0.5 * k), c.z + Math.sin(p.a) * spread * (0.4 + k) * 0.6);
        p.sp.scale.setScalar(p.s * (0.8 + k * 1.6)); p.sp.material.opacity = 0.22 * (1 - prog(a, 1.5, 4.0)) * clamp(a * 4); }); };
    // the boy's eye-level close-up (used in 'a', 's' and 'e' so the framing matches)
    const boyCU = (dist = 0.92, side = 0.18) => { const h = headPos(PRH), ry = PRH.root.rotation.y; C.cam(h.clone().addScaledVector(fwd(ry), dist).addScaledVector(left(ry), side).add(V3(0, -0.02, 0)), h.clone().add(V3(0, -0.06, 0)), { fov: 30, aper: 0.014 }); };

    const placeBoy = (t, p, pos = P0, ry = face(P0, H0)) => { place(PRH, pos.x, pos.z, ry, 0); L1(PRH, t, p); };
    const placeKing = (t, p, pos = H0, ry = RY_BOY, o = {}) => { place(HIR, pos.x, pos.z, ry, 0); L1(HIR, t, p, o); };

    // ================================================================ shots
    const SH = {
      // 0:00 the question — finger first (OTS, locked), then the king from the boy's eye level on "stambhamlo"
      q(t, u) { reset(); const k = ease(clamp((t - 0.25) / 0.85)); placeKing(t, ov(pointL(k), { face: { angry: 0.35, smile: 0.12 } }), H0, RY_BOY); pointIndex();
        placeBoy(t, boyUp(0.7)); keyOn(PRH, 1.2, 0xffb880, -0.4);
        if (t < TK) { const cp = camOpen(); C.cam(cp, LOOK0, { fov: 40, aper: 0.005, focus: cp.distanceTo(P0) }); }
        else { keyOn(HIR, 3.2, 0xffa070, 0.5); cool.position.copy(headPos(HIR)).add(V3(-1, 0.5, -1)); cool.intensity = 1.2; const h = headPos(HIR), eye = headPos(PRH);
          const cp = eye.clone().lerp(h, 0.42); cp.y = eye.y - 0.02; C.cam(cp, h.clone().add(V3(0, -0.04, 0)), { fov: 32, aper: 0.012 }); } },
      // 0:04 the answer -> 0:07 the strike -> the second knock -> the king's hand
      a(t, u) { reset();
        if (t < K0) { const nod = Math.sin(clamp((t - Bt('a') + 0.15) / 0.55) * PI); placeBoy(t, ov(boyUp(1, nod), { face: { smile: 0.08 } }));
          placeKing(t, ov(pointL(1 - ease(clamp((t - Bt('a')) / 1.2))), { face: { angry: 0.4 } }), H0, RY_BOY); keyOn(PRH, 1.6, 0xffb880, -0.5); boyCU(); return; }
        // the strike (locked side wide: pillar screen-left, king right)
        const wk = clamp((t - K0) / WALK), RYW = (() => { let b = face(H0, PIL); while (b - RY_BOY > PI) b -= TAU; while (b - RY_BOY < -PI) b += TAU; return b; })();
        const pos = H0.clone().lerp(K1, ease(wk)), ry = t < K0 + WALK ? lerp(RY_BOY, RYW, ease(clamp(wk * 2))) : RY_PIL + 0.18;
        const kp = t < K0 + WALK ? mixP(POSE.walk((t - K0) * 7.5), STAND, wk > 0.85 ? (wk - 0.85) / 0.15 : 0) : (t < CUTK ? track(t - K0 - WALK, STRIKE) : LOOKHAND);
        placeKing(t, ov(kp, { face: { angry: t < HIT + 0.3 ? 0.9 : 0.3, brow: t > KNOCK2 ? 0.7 : 0 } }), pos, t < CUTK ? ry : RY_PIL + 0.4, { energy: 0.4 });
        placeBoy(t, boyUp(0.6), P0, face(P0, PIL.clone().lerp(K1, 0.5)));
        if (t < CUTK) { const m = PIL.clone().lerp(K1, 0.5); const n = V3(-(K1.z - PIL.z), 0, K1.x - PIL.x).normalize(); const cp = m.clone().addScaledVector(n, 4.3).add(V3(0, 1.3, 0));
          keyOn(HIR, 1.2, 0xffa070, 0.0); C.cam(cp, m.clone().add(V3(0.1, 1.15, 0)), { fov: 40, aper: 0.003, shake: t > HIT ? 0.012 * Math.exp(-(t - HIT) * 9) : 0 });
          C.grade({ flash: t > HIT ? 0.08 * Math.exp(-(t - HIT) * 20) : 0 }); }
        else { // the king's face; he looks at his own hand; grit settles on the knuckles
          HIR.root.updateMatrixWorld(true); const hd = headPos(HIR), hand = HIR.B.hand_r.getWorldPosition(V3(0, 0, 0));
          gritOn = clamp((t - CUTK) * 2) ; gritC = hand.clone().add(V3(0, 0.03, 0)); gritR = 0.07; gritH = 0.55;
          keyOn(HIR, 1.4, 0xffa070, 0.4); const ryk = HIR.root.rotation.y; const cp = hd.clone().addScaledVector(fwd(ryk), 0.9).addScaledVector(left(ryk), -0.3); cp.y = hand.y - 0.12;
          C.cam(cp, hd.clone().lerp(hand, 0.22), { fov: 36, aper: 0.012 }); } },
      // 0:12 something is inside — over the king's shoulder: crack, fragment, the amber eye; growl -> the boy's mouth lifts
      s(t, u) { reset(); crackOn(t);
        const back = ease(clamp((t - EYE - 0.2) / 0.6)) * 0.12;
        const kpos = K1.clone().addScaledVector(fwd(RY_PIL), -back);
        placeKing(t, ov(STAND, { neck: [-0.05, 0, 0], face: { brow: 0.8, open: 0.15 * back * 8 } }), kpos, RY_PIL + 0.18, { energy: 0.3 });
        if (t > FRAG - 0.05) { frag.visible = true; const a = Math.max(0, t - FRAG); const y = Math.max(0.07, 2.75 - 4.9 * a * a); frag.position.copy(EYEP).addScaledVector(eyeOut, 0.06 + a * 0.25); frag.position.y = y; frag.rotation.set(a * 7, a * 5, 0); }
        if (t < CUTP) { placeBoy(t, boyUp(0.6)); const ry = RY_PIL + 0.18; HIR.root.updateMatrixWorld(true);
          const sh = HIR.B.upperarm_r.getWorldPosition(V3(0, 0, 0)); const cp = sh.clone().addScaledVector(fwd(ry), -0.95).addScaledVector(left(ry), -0.3).add(V3(0, 0.08, 0));
          C.cam(cp, EYEP.clone().add(V3(0, -0.25, 0)), { fov: 34, aper: 0.008, focus: cp.distanceTo(EYEP) }); C.grade({ exposure: 0.95 }); }
        else { const sm = ease(clamp((t - CUTP - 0.35) / 0.8)); placeBoy(t, ov(boyUp(0.85), { face: { smile: 0.45 * sm } })); keyOn(PRH, 1.6, 0xffb880, -0.5);
          coreLight.position.copy(PIL).add(V3(0.6, 2, 0.6)); coreLight.intensity = 1.2; boyCU(); } },
      // 0:18 Narasimha — the opening's wide angle; the pillar splits; he steps through the dust; the king backs away
      r(t, u) { reset(); const cp = camOpen();
        const a = t - SPLIT; heroPil.visible = a < 0; crack.visible = a < 0; if (a < 0) crackOn(t);
        if (a >= 0) { const k = eo(clamp(a / 0.9)); halves.forEach((g, i) => { g.visible = true; const s = i ? 1 : -1; const side = V3(-Math.sin(FACE), 0, Math.cos(FACE)).multiplyScalar(-s); g.position.set(PIL.x + side.x * 0.45 * k, 0, PIL.z + side.z * 0.45 * k); g.rotation.set(0, 0, 0); g.rotateOnWorldAxis(V3(side.z, 0, -side.x), 0.12 * k * s); });
          debris.forEach(d => { d.m.visible = a < 3; const tt = a; d.m.position.set(PIL.x + d.v.x * tt * 0.35, Math.max(0.05, d.h * 0.5 + d.v.y * tt * 0.5 - 4.9 * tt * tt), PIL.z + d.v.z * tt * 0.35); d.m.rotation.set(d.s.x * tt * 6, d.s.y * tt * 6, 0); });
          burst.visible = true; burst.position.copy(PIL).add(V3(0.2, 2.2, 0.3)); burst.scale.setScalar(lerp(1.2, 4.5, eo(clamp(a / 0.4))) * (1 - 0.7 * prog(a, 0.5, 2.0))); burst.material.opacity = 0.5;
          coreLight.position.copy(PIL).add(V3(0.5, 2.2, 0.6)); coreLight.intensity = 4 * (1 - 0.6 * prog(a, 0.6, 3)); dust(t, SPLIT, PIL.clone().add(V3(0.6, 0, 0.6)), 7, 1.0);
          // the step: start inside the pillar, one stride out toward the king
          const NRY = face(PIL, camOpen()), dir = fwd(NRY), st = clamp((t - (SPLIT + 0.25)) / 0.6), w = ease(st);
          const root = PIL.clone().addScaledVector(dir, 0.1 + 0.55 * w); const settle = Math.sin(clamp((t - STEP) / 0.5) * PI) * (t > STEP ? 1 : 0);
          place(NRS, root.x, root.z, NRY, 0);
          const lift = Math.sin(st * PI);
          L1(NRS, t, { hipR: [-0.55 * lift - 0.15 * w, 0, -0.03], knR: [0.9 * lift, 0, 0], hipL: [0.18 * w, 0, 0.03], knL: [0.1 * w, 0, 0], drop: -0.06 * settle - 0.02 * lift,
            spine: [0.1 * settle, 0, 0], chest: [0.06 * settle - 0.05, 0, 0], shL: [-0.25, 0, 0.35], shR: [-0.25, 0, -0.35], elL: [-0.9, 0, 0], elR: [-0.9, 0, 0], curlL: 0.8, curlR: 0.8 }, { energy: 0.5 });
          const mlag = t > STEP ? Math.sin(clamp((t - STEP - 0.15) / 0.9) * PI) * Math.exp(-(t - STEP) * 1.2) : 0;
          lionOn({ pitch: 0.05 + 0.06 * settle, mane: 0.22 * mlag, maneZ: 0.06 * mlag, roar: t > STEP + 0.8 && t < STEP + 1.8 ? 0.35 : 0.08 });
          // the king steps back into the place where the boy stood in the opening
          const kb = ease(clamp((t - Bt('r') + 0.1) / 1.0)); const kpos = K1.clone().lerp(P0.clone().add(V3(0.25, 0, 0.2)), kb);
          placeKing(t, ov(STAND, { shL: [-0.5, 0, 0.35], shR: [-0.5, 0, -0.35], elL: [-0.9, 0, 0], elR: [-0.9, 0, 0], curlL: 1.2, curlR: 1.2, chest: [-0.12, 0, 0], face: { brow: 1, open: 0.3 } }), kpos, face(kpos, PIL) , { energy: 0.6 });
          placeBoy(t, boyUp(0.5), V3(1.05, 0, -1.6), face(V3(1.05, 0, -1.6), PIL)); }
        else { const kb = ease(clamp((t - Bt('r') + 0.1) / 1.0)); const kpos = K1.clone().lerp(P0.clone().add(V3(0.25, 0, 0.2)), kb); placeKing(t, ov(STAND, { shL: [-0.5, 0, 0.35], shR: [-0.5, 0, -0.35], elL: [-0.9, 0, 0], elR: [-0.9, 0, 0], face: { brow: 1, open: 0.2 } }), kpos, face(kpos, PIL)); placeBoy(t, boyUp(0.6), V3(1.05, 0, -1.6), face(V3(1.05, 0, -1.6), PIL)); }
        C.cam(cp, LOOK0.clone().add(V3(0, 0.45, 0)), { fov: 47, aper: 0.003, focus: cp.distanceTo(PIL), shake: a > 0 && a < 0.6 ? 0.02 * (1 - a / 0.6) : 0 });
        C.grade({ bloom: 0.35, bloomT: 1.4, flash: a > 0 ? 0.25 * Math.exp(-a * 8) : 0 }); },
      // 0:24 the payoff — dusk threshold silhouette, then the boy looks up and Narasimha lowers his gaze to meet him
      e(t, u) { reset();
        if (t < SIL1) { // silhouette at the arched doorway (no detail, no gore)
          place(NRS, THRESH.x, THRESH.z - 0.05, PI, THRESH.y - 0.5); L1(NRS, t, POSE.sit, { energy: 0.3 }); lionOn({ pitch: 0.25 });
          NRS.root.updateMatrixWorld(true); const kn = NRS.B.calf_l.getWorldPosition(V3(0, 0, 0)).lerp(NRS.B.calf_r.getWorldPosition(V3(0, 0, 0)), 0.5); place(HIR, kn.x + 0.95, kn.z, 0, kn.y + 0.16); HIR.root.rotation.z = PI / 2; L1(HIR, t, STAND, { energy: 0 });
          S.environment = null; sun.intensity = 0.6; hemi.intensity = 0.0; C.cam(V3(0.25, 1.35, -1.5), V3(0, 1.5, 8), { fov: 38 }); C.grade({ exposure: 0.6, sat: 1.2, gain: [1.1, 0.94, 0.98], lift: [0, 0, 0] }); return; }
        // Narasimha stands in the hall facing the boy; the boy looks up at him
        const NP = V3(0.25, 0, 4.35), BP = V3(0.05, 0, 2.7); place(NRS, NP.x, NP.z, face(NP, BP), 0); L1(NRS, t, ov(STAND, { curlL: 0.4, curlR: 0.4, shL: [-0.1, 0, 0.15], shR: [-0.1, 0, -0.15] }), { energy: 0.4 });
        placeBoy(t, ov(boyUp(t < GAZE ? ease(clamp((t - SIL1 - 0.2) / 0.6)) : 1), { face: { smile: 0.15 } }), BP, face(BP, NP));
        if (t < GAZE) { lionOn({ pitch: 0.0, look: 0 }); keyOn(PRH, 1.7, 0xffb880, -0.5); boyCU(0.92, 0.18); }
        else { const g = ease(clamp((t - GAZE - 0.15) / 0.9)); lionOn({ pitch: 0.42 * g, look: 0.18 * g }); NRS.root.updateMatrixWorld(true);
          key.position.copy(lion.position).add(V3(0.4, 0.2, -0.8)); key.color.set(0xffb880); key.intensity = 2.2; cool.position.copy(lion.position).add(V3(-0.8, 0.5, -0.5)); cool.intensity = 0.8;
          const eye = headPos(PRH); const cp = eye.clone().add(V3(0.12, -0.06, 0)).addScaledVector(fwd(face(BP, NP)), 0.3);
          C.cam(cp, lion.position.clone().add(V3(0, 0.08, 0)), { fov: 32, aper: 0.01 });
          const ca = clamp((t - (GAZE + 1.1)) / 0.5);
          C.HUD = x => { label(x, 'Śrīmad Bhāgavatam · Skandha 7, Chapter 8', 540, 236, 28, '#f4e2c0', ca * 0.92, 'EB Garamond', '500', 2, true); }; } },
    };
    // kit note: a shot that returns no HUD falls back to the previous shot's picture during a cut window, which delays hard cuts by 0.3 s.
    // Every shot returns an (empty) HUD so the cut lands exactly on the line start.
    for (const k in SH) { const f = SH[k]; SH[k] = (t, u, sp) => { f(t, u, sp); if (!C.HUD) C.HUD = () => {}; }; }
    const onFrame = t => { grit.upd(t); };
    // sound: real recorded-style earshot SFX; silence around the second knock (the final mix is done in studio/render/mix_n3p.py)
    const SFX = [['thud', HIT, 1.0], ['boom', KNOCK2, 0.9], ['rumble', CRACK, 0.5], ['drop', FRAG + 0.7, 0.6], ['lionroar', GROWL, 0.45], ['boom', SPLIT, 1.0], ['rumble', SPLIT + 0.1, 0.8], ['thud', STEP, 0.8]];
    const res = C.finish({ SH, SRC: null, SFX, onFrame });
    return res;
  },
};
