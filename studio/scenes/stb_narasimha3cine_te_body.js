// Narasimha Part 3/3 — CINEMATIC demo (CINEMA_KIT, 28 Nov 2026). Same Telugu voice lines as stb_narasimha3_te (Maddy's cloned voice).
// Look: Pixar-style sculpted characters; Hiranyakashipu's jade-black + gold palace at dusk, crimson drapes, braziers, light shafts
// through a tall arched doorway with a half-sunk sun. VFX: glowing cracks racing up the pillar, explosion with debris + smoke + shockwave,
// Narasimha rising out of the smoke with glowing eyes, embers, dust motes, petals, colour-graded film look with depth of field.
// The killing stays off-screen (silhouette + white flash, the fallen crown rolls on the floor).
window.SCENE = {
  assets: [], setup: { bg: 0x000000, fog: null, fov: 35, bloom: null }, lines: window.STB_LINES,
  build(K, T) {
    const C = window.CINEMA(K, T);
    const { THREE, S, PI, TAU, clamp, lerp, ease, eo, ei, prog, sst, rng, hash, V3, Bt, Et, F, D, mat, GOLD, GOLD2, RUBY, EMER, silk, canvasTex, softTex, smokeTex, shadowAll, tube, lathe, hero, POSE, mixP, add, track, place, headPos, pts, flame, shaft, smokeM, ring, label } = C;
    const VO = t => K.voice('narrator', t);

    // ================================================================ cast
    const HK = hero({ shape: 'hero', skin: 0x7a4632, hair: 0x0c0806, iris: 0x8a2a10, seed: 1.3, stache: 0.04, stubble: true, crown: 'tall', crownScale: 0.92, necklace: true, armlets: true, anklets: true, earrings: true, browW: 0.05, lash: 0.06,
      hairCap: { front: 0.52, back: -0.6, frontCurve: 0.2, thick: 0.08, clumps: 14 }, dhoti: 0x2a1238, dhotiAccent: '#c8a040', dhotiBorder: '#8a1020', shawl: 0x8a1424, shawlBorder: '#e8b040', muscle: 1.4, mace: true,
      dims: { thigh: 0.62, shin: 0.56, torso: 0.9, headR: 0.25, shW: 0.52, chestW: 0.48, chestD: 0.3, armR: 0.1, ua: 0.46, fa: 0.42, hand: 0.2, waist: 0.66 } });
    const PR = hero({ shape: 'child', skin: 0xc98d62, hair: 0x120c08, iris: 0x5a3214, seed: 4.1, blush: 0.7, lash: 0.08, lashFlick: true, thread: true,
      hairCap: { front: 0.42, back: -0.4, frontCurve: 0.25, thick: 0.09, clumps: 10 }, dhoti: 0xf2b630, dhotiBorder: '#b0201a', shawl: 0x2a6ac0, shawlBorder: '#f2c24a', necklace: true,
      dims: { thigh: 0.26, shin: 0.25, ankle: 0.05, torso: 0.34, neck: 0.04, headR: 0.2, shW: 0.17, hipW: 0.065, ua: 0.19, fa: 0.17, hand: 0.09, armR: 0.042, legR: 0.055, chestW: 0.16, chestD: 0.12, waist: 0.9, belly: 0.4 }, pecs: 0, muscle: 0 });
    // Prahlada's hair knot (shikha) with a jasmine ring
    { const P = PR.head.userData.P; const kn = new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 18), C.hairMat(0x120c08)); kn.position.set(0, 0.92, -0.25); kn.scale.set(1, 0.85, 1); PR.head.add(kn);
      for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; const j = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), C.PEARL); j.position.set(Math.cos(a) * 0.24, 0.82, -0.25 + Math.sin(a) * 0.24); PR.head.add(j); } }
    const furTex = canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#808080'; x.fillRect(0, 0, w, h); const r = rng(3); for (let i = 0; i < 2600; i++) { x.strokeStyle = `rgba(${r() < 0.5 ? 0 : 255},${r() < 0.5 ? 0 : 255},${r() < 0.5 ? 0 : 255},0.2)`; x.lineWidth = 1; const px = r() * w, py = r() * h; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (r() - 0.5) * 3, py + 6 + r() * 6); x.stroke(); } }, false);
    furTex.repeat.set(4, 4);
    const furM = C.skinMat(0xd0943e, { bumpMap: furTex, bumpScale: 1.5, sheen: 0.8, sheenColor: new THREE.Color(0xffd080), roughness: 0.65 });
    const NS = hero({ shape: 'lion', lion: true, skin: 0xd8984a, hair: 0x8a3a12, muzzle: 0xf6e2b8, iris: 0xffb020, glowEyes: true, seed: 2.2, crown: 'tall', crownScale: 0.7, necklace: true, armlets: true, anklets: true, claws: true, browW: 0.05,
      mane: 0xc8641e, maneRoot: 0xeaa858, maneTip: 0x5a1e0a, dhoti: 0x6a0e22, dhotiAccent: '#e8b040', dhotiBorder: '#e8b040', shawl: 0xe8a020, shawlBorder: '#6a0e22', muscle: 1.6, torsoMat: furM,
      dims: { thigh: 0.72, shin: 0.64, torso: 1.02, headR: 0.31, shW: 0.62, chestW: 0.57, chestD: 0.35, armR: 0.12, ua: 0.52, fa: 0.48, hand: 0.25, waist: 0.66 } });
    NS.root.traverse(q => { if (q.isMesh && q.material && q.material.isMeshPhysicalMaterial && q.material.color && q.material.color.getHex() === new THREE.Color(0xd8984a).getHex() && !q.material.vertexColors) q.material = furM; });
    const nsAura = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: new THREE.Color(2.2, 1.2, 0.4), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); nsAura.scale.set(4.5, 4.5, 1); nsAura.position.set(0, 0.2, -0.6); NS.head.add(nsAura);

    // ================================================================ palace hall (jade-black stone + gold), door at z=-18 facing the setting sun
    const hall = new THREE.Group(); S.add(hall);
    const marbleTex = canvasTex(1024, 1024, (x, w, h) => { x.fillStyle = '#0c1a16'; x.fillRect(0, 0, w, h); const r = rng(11);
      for (let i = 0; i < 70; i++) { x.strokeStyle = `rgba(${90 + r() * 60},${150 + r() * 60},${120 + r() * 40},${0.05 + r() * 0.12})`; x.lineWidth = 1 + r() * 3; x.beginPath(); let px = r() * w, py = r() * h; x.moveTo(px, py); for (let k = 0; k < 9; k++) { px += (r() - 0.5) * 160; py += (r() - 0.5) * 160; x.lineTo(px, py); } x.stroke(); }
      x.strokeStyle = '#b8862a'; x.lineWidth = 6; for (let k = 0; k <= 4; k++) { x.beginPath(); x.moveTo(k * w / 4, 0); x.lineTo(k * w / 4, h); x.stroke(); x.beginPath(); x.moveTo(0, k * h / 4); x.lineTo(w, k * h / 4); x.stroke(); }
      x.fillStyle = '#d8a63a'; for (let i = 0; i <= 4; i++) for (let j = 0; j <= 4; j++) { x.save(); x.translate(i * w / 4, j * h / 4); x.rotate(PI / 4); x.fillRect(-10, -10, 20, 20); x.restore(); } });
    marbleTex.repeat.set(8, 12);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 90), new THREE.MeshStandardMaterial({ map: marbleTex, roughness: 0.16, metalness: 0.1, envMapIntensity: 1.4 })); floor.rotation.x = -PI / 2; floor.position.z = -10; floor.receiveShadow = true; hall.add(floor);
    const stone = new THREE.MeshStandardMaterial({ color: 0x18302a, roughness: 0.45, metalness: 0.05 }), stoneD = new THREE.MeshStandardMaterial({ color: 0x0e1c18, roughness: 0.6 });
    // back wall with the arched door + two tall arched windows
    const archShape = (cx, w, h, y0 = 0) => { const p = new THREE.Path(); p.moveTo(cx - w / 2, y0); p.lineTo(cx - w / 2, y0 + h - w / 2); p.absarc(cx, y0 + h - w / 2, w / 2, PI, 0, true); p.lineTo(cx + w / 2, y0); p.lineTo(cx - w / 2, y0); return p; };
    const DZ = -18, DW = 5.2, DH = 8.6;
    { const sh = new THREE.Shape(); sh.moveTo(-20, -1); sh.lineTo(20, -1); sh.lineTo(20, 16); sh.lineTo(-20, 16); sh.lineTo(-20, -1);
      sh.holes.push(archShape(0, DW, DH, 0)); for (const wx of [-7.5, 7.5]) sh.holes.push(archShape(wx, 1.6, 4.6, 7.2));
      const wall = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 1.4, bevelEnabled: false }), stone); wall.position.z = DZ - 0.7; hall.add(wall); wall.castShadow = true; wall.receiveShadow = true;
      const arcPts = (cx, w, h, y0, z) => { const a = []; a.push(V3(cx - w / 2, y0, z)); for (let k = 0; k <= 24; k++) { const an = PI - k / 24 * PI; a.push(V3(cx + Math.cos(an) * w / 2, y0 + h - w / 2 + Math.sin(an) * w / 2, z)); } a.push(V3(cx + w / 2, y0, z)); return a; };
      for (const [cx, w, h, y0] of [[0, DW, DH, 0], [-7.5, 1.6, 4.6, 7.2], [7.5, 1.6, 4.6, 7.2]]) { hall.add(new THREE.Mesh(tube(arcPts(cx, w + 0.3, h + 0.15, y0, DZ + 0.75), 0.14, 10, 90), GOLD)); hall.add(new THREE.Mesh(tube(arcPts(cx, w + 0.75, h + 0.4, y0, DZ + 0.72), 0.07, 8, 90), GOLD2)); }
      // carved frieze band
      const fr = new THREE.Mesh(new THREE.BoxGeometry(40, 0.5, 0.3), GOLD2); fr.position.set(0, 12.4, DZ + 0.85); hall.add(fr);
      // threshold dais (the "gummam")
      for (const [hh, dd, ww] of [[0.36, 2.6, 7.4], [0.7, 1.5, 6.2]]) { const st = new THREE.Mesh(new THREE.BoxGeometry(ww, hh, dd), stone); st.position.set(0, hh / 2, DZ); hall.add(st); const tr = new THREE.Mesh(new THREE.BoxGeometry(ww + 0.04, 0.06, dd + 0.04), GOLD); tr.position.set(0, hh, DZ); hall.add(tr); }
      // side walls
      for (const sx of [-1, 1]) { const sw = new THREE.Mesh(new THREE.BoxGeometry(1, 16, 40), stone); sw.position.set(sx * 11, 8, 1); sw.receiveShadow = true; hall.add(sw);
        for (const z of [-12, -4, 4, 12]) { const n = new THREE.Mesh(new THREE.BoxGeometry(0.3, 5, 2.2), stoneD); n.position.set(sx * 10.4, 4, z); hall.add(n); const ng = new THREE.Mesh(tube(arcPts(0, 2.2, 5, 1.5, 0).map(p => V3(sx * 10.25, p.y, z + p.x)), 0.06, 6, 60), GOLD2); hall.add(ng); } }
      const ceil = new THREE.Mesh(new THREE.PlaneGeometry(24, 40), new THREE.MeshStandardMaterial({ color: 0x0a1210, roughness: 0.7 })); ceil.rotation.x = PI / 2; ceil.position.set(0, 15, 1); hall.add(ceil);
      for (let z = -16; z <= 18; z += 4) { const bm = new THREE.Mesh(new THREE.BoxGeometry(22, 0.5, 0.5), GOLD2); bm.position.set(0, 14.7, z); hall.add(bm); }
      // back wall behind the throne
      const bw = new THREE.Mesh(new THREE.BoxGeometry(24, 16, 1), stone); bw.position.set(0, 8, 21); hall.add(bw); }
    // pillars: fluted jade with gold capitals / bases / bands
    const flutedGeo = (r, h, flutes = 16) => { const g = new THREE.CylinderGeometry(r, r * 1.04, h, 96, 24, true), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x), k = 1 + 0.045 * Math.cos(a * flutes); p.setX(i, x * k); p.setZ(i, z * k); } g.computeVertexNormals(); g.translate(0, h / 2, 0); return g; };
    const jade = new THREE.MeshPhysicalMaterial({ color: 0x1e5a48, roughness: 0.25, clearcoat: 0.6, clearcoatRoughness: 0.2, sheen: 0.3, sheenColor: new THREE.Color(0x60c0a0) });
    const pillar = (x, z, r = 0.55, h = 12) => { const g = new THREE.Group(); g.position.set(x, 0, z); hall.add(g); g.add(new THREE.Mesh(flutedGeo(r, h), jade));
      g.add(new THREE.Mesh(lathe([[r * 1.6, 0], [r * 1.6, 0.35], [r * 1.35, 0.45], [r * 1.35, 0.7], [r * 1.15, 0.85], [0, 0.85]]), GOLD));
      const cap = new THREE.Mesh(lathe([[0, 0], [r * 1.05, 0], [r * 1.2, 0.2], [r * 1.5, 0.55], [r * 1.85, 0.8], [r * 1.85, 1.05], [0, 1.05]]), GOLD); cap.position.y = h - 1.05; g.add(cap);
      for (const yy of [h * 0.33, h * 0.66]) { const b = new THREE.Mesh(new THREE.TorusGeometry(r * 1.06, 0.06, 10, 48), GOLD); b.rotation.x = PI / 2; b.position.y = yy; g.add(b); }
      shadowAll(g); return g; };
    for (const sx of [-1, 1]) for (const z of [-13, -7, -1, 5, 11, 17]) pillar(sx * 6, z);
    // drapes either side of the door
    const drapeM = new THREE.MeshPhysicalMaterial({ color: 0x7a0a1c, roughness: 0.55, sheen: 1, sheenColor: new THREE.Color(0xff5a6a), sheenRoughness: 0.4, side: THREE.DoubleSide });
    for (const sx of [-1, 1]) { const g = new THREE.PlaneGeometry(2.4, 10, 40, 20), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, Math.sin(x * 9) * 0.12 * (0.6 + 0.4 * (y + 5) / 10)); p.setX(i, x * (0.55 + 0.45 * (y + 5) / 10) - sx * (1 - (y + 5) / 10) * 0.6); } g.computeVertexNormals();
      const dm = new THREE.Mesh(g, drapeM); dm.position.set(sx * (DW / 2 + 1.0), 5.2, DZ + 0.9); dm.castShadow = true; hall.add(dm); const tie = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.06, 8, 20), GOLD); tie.position.set(sx * (DW / 2 + 1.3), 2.4, DZ + 1.0); hall.add(tie); }
    // throne on a dais
    const throne = new THREE.Group(); throne.position.set(0, 0, 15.5); hall.add(throne);
    for (let k = 0; k < 3; k++) { const st = new THREE.Mesh(new THREE.BoxGeometry(7 - k * 1.4, 0.3, 4 - k * 0.8), stone); st.position.set(0, 0.15 + k * 0.3, 0.5); throne.add(st); const tr = new THREE.Mesh(new THREE.BoxGeometry(7.05 - k * 1.4, 0.05, 4.05 - k * 0.8), GOLD); tr.position.set(0, 0.3 + k * 0.3, 0.5); throne.add(tr); }
    { const seat = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.6, 1.4), GOLD); seat.position.set(0, 1.25, 0.4); throne.add(seat); const cush = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.25, 1.2), drapeM); cush.position.set(0, 1.65, 0.35); throne.add(cush);
      const back = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 0.25, 48, 1, false, -PI / 2, PI), GOLD); back.rotation.x = PI / 2; back.position.set(0, 2.6, 1.05); back.scale.set(1, 1, 1.5); throne.add(back);
      for (let i = 0; i < 17; i++) { const a = -PI / 2 + i / 16 * PI; const ray = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.9, 6), GOLD2); ray.position.set(Math.sin(a) * 1.9, 2.6 + Math.cos(a) * 2.6 * 0.95, 1.1); ray.rotation.z = -a; throne.add(ray); }
      const gem = new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 14), RUBY); gem.position.set(0, 3.4, 0.9); throne.add(gem); shadowAll(throne); }
    // braziers
    const brazier = (x, z) => { const g = new THREE.Group(); g.position.set(x, 0, z); hall.add(g);
      g.add(new THREE.Mesh(lathe([[0.45, 0], [0.45, 0.1], [0.12, 0.25], [0.09, 1.6], [0.16, 1.7], [0.55, 1.9], [0.62, 2.15], [0, 2.1]]), GOLD)); flame(g, 0, 1.95, 0, 1.0, 1.9); flame(g, 0.1, 1.95, 0.05, 0.7, 1.4, 0xfff0a0, 0xff6a10);
      const pl = new THREE.PointLight(0xff8a3a, 30, 16, 2); pl.position.y = 2.8; g.add(pl); g.userData.pl = pl; shadowAll(g); return g; };
    const braz = [brazier(-3.4, -9.5), brazier(3.4, -9.5), brazier(-3.4, 7), brazier(3.4, 7)];
    // terrace + balustrade outside the door
    { const ter = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), new THREE.MeshStandardMaterial({ color: 0x2a1a20, roughness: 0.3 })); ter.rotation.x = -PI / 2; ter.position.set(0, 0, -34); ter.receiveShadow = true; hall.add(ter);
      for (let x = -14; x <= 14; x += 0.7) { const b = new THREE.Mesh(lathe([[0.12, 0], [0.16, 0.15], [0.08, 0.4], [0.16, 0.7], [0.1, 0.95], [0, 0.95]], 16), stone); b.position.set(x, 0, -34); hall.add(b); }
      const rail = new THREE.Mesh(new THREE.BoxGeometry(28.5, 0.15, 0.4), stone); rail.position.set(0, 1.0, -34); hall.add(rail); }
    // sky: dusk gradient, half-sunk sun, cloud bands, hills, crescent moon, first stars
    const SUN = V3(0, 0.012, -1).normalize();
    const skyM = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { sun: { value: SUN }, t: { value: 0 }, calm: { value: 0 }, sunI: { value: 1 }, moon: { value: V3(-0.45, 0.42, -0.78).normalize() } },
      vertexShader: `varying vec3 vD; void main(){ vD=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `uniform vec3 sun, moon; uniform float t, calm, sunI; varying vec3 vD;
        float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);} float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
        float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n2(p);p*=2.1;a*=.5;}return v;}
        void main(){ vec3 d=normalize(vD); float h=d.y; float az=atan(d.x,-d.z);
          vec3 zen=mix(vec3(0.015,0.012,0.06),vec3(0.04,0.03,0.09),calm), mid=mix(vec3(0.26,0.04,0.2),vec3(0.36,0.14,0.2),calm), hor=mix(vec3(1.3,0.38,0.12),vec3(1.5,0.7,0.25),calm);
          vec3 c=mix(hor,mid,smoothstep(0.0,0.16,h)); c=mix(c,zen,smoothstep(0.14,0.55,h));
          float sd=max(dot(d,sun),0.); c+=vec3(1.3,0.5,0.15)*pow(sd,60.)+vec3(0.45,0.15,0.08)*pow(sd,8.);
          c+=vec3(4.5,2.6,1.1)*sunI*smoothstep(0.99955,0.99975,sd);
          float cl=fbm(vec2(az*2.2+t*0.01,h*22.)); float band=smoothstep(0.02,0.07,h)*smoothstep(0.32,0.12,h); float cm=smoothstep(0.5,0.75,cl)*band;
          vec3 ccol=mix(vec3(0.22,0.05,0.12),vec3(1.3,0.5,0.2),pow(sd,3.)*0.8+0.25*smoothstep(0.2,0.05,h)); c=mix(c,ccol,cm*0.85);
          float st=step(0.9975,h1(floor(d.xz*420.+d.y*300.)))*smoothstep(0.25,0.55,h); c+=vec3(1.2)*st;
          float md=dot(d,moon); float m1=smoothstep(0.99935,0.9995,md); vec3 mo=normalize(moon+vec3(0.012,0.008,0.)); float m2=smoothstep(0.99935,0.9995,dot(d,mo)); c+=vec3(2.2,2.1,1.8)*max(m1-m2,0.)+vec3(0.15,0.12,0.2)*pow(max(md,0.),300.);
          float hill=0.018+0.02*fbm(vec2(az*3.,1.))+0.012*fbm(vec2(az*9.,4.)); if(h<hill){ c=mix(vec3(0.10,0.03,0.08),vec3(0.35,0.1,0.12),pow(sd,6.)*0.7); }
          if(h<0.){ c=vec3(0.06,0.02,0.04); }
          gl_FragColor=vec4(c,1.); }` });
    const sky = new THREE.Mesh(new THREE.SphereGeometry(300, 64, 32), skyM); sky.frustumCulled = false; S.add(sky);
    C.setEnv(d => { const sd = Math.max(0, d.dot(SUN)); const up = Math.max(0, d.y); return [0.04 + 1.2 * Math.pow(sd, 30) + 0.15 * Math.pow(sd, 4) + up * 0.08, 0.035 + 0.5 * Math.pow(sd, 30) + 0.05 * Math.pow(sd, 4) + up * 0.05, 0.04 + 0.15 * Math.pow(sd, 30) + up * 0.1]; });

    // ================================================================ the pillar (sthambha) with racing cracks
    const PX = 1.0, PZ = -7.5, PR_ = 0.78, PH = 12;
    const crackTex = canvasTex(1024, 2048, (x, w, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'darken'; const r = rng(21);
      const maxD = 1500; const walk = (px, py, ang, d0, len, wd) => { let d = d0; for (let s = 0; s < len; s++) { const nx = px + Math.cos(ang) * 16, ny = py + Math.sin(ang) * 16; const g = Math.min(255, Math.floor(d / maxD * 255)); x.strokeStyle = `rgb(${g},${g},${g})`; x.lineWidth = wd * (1 - s / len * 0.6); x.beginPath(); x.moveTo(px, py); x.lineTo(nx, ny); x.stroke();
          d += 16; px = nx; py = ny; ang += (r() - 0.5) * 0.7; if (r() < 0.09 && wd > 2) walk(px, py, ang + (r() < 0.5 ? 0.9 : -0.9), d, Math.floor(len * 0.5), wd * 0.65); } };
      const cx = w / 2, cy = h * 0.52; for (let k = 0; k < 9; k++) walk(cx, cy, k / 9 * TAU + r() * 0.3, 0, 40 + Math.floor(r() * 40), 9); }, false);
    crackTex.wrapS = crackTex.wrapT = THREE.ClampToEdgeWrapping; crackTex.minFilter = THREE.LinearFilter;
    const sthM = new THREE.MeshPhysicalMaterial({ color: 0x1e5a48, roughness: 0.25, clearcoat: 0.6, clearcoatRoughness: 0.2 }); const crackU = { cT: { value: 0 }, cI: { value: 0 } };
    sthM.onBeforeCompile = sh => { sh.uniforms.cMap = { value: crackTex }; sh.uniforms.cT = crackU.cT; sh.uniforms.cI = crackU.cI;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vCuv;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvCuv=uv;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D cMap; uniform float cT, cI; varying vec2 vCuv;')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{ float a=texture2D(cMap,vCuv).r; float lit=step(a,cT)*step(a,0.995); float edge=smoothstep(cT-0.08,cT,a)*lit; totalEmissiveRadiance+=vec3(4.0,1.6,0.45)*cI*(lit*0.9+edge*3.0); diffuseColor.rgb*=1.0-lit*0.85; }'); };
    const sth = new THREE.Group(); sth.position.set(PX, 0, PZ); hall.add(sth);
    const sthBody = new THREE.Group(); sth.add(sthBody);
    { const sg = flutedGeo(PR_, PH, 20); sg.rotateY(PI); const m = new THREE.Mesh(sg, sthM); m.castShadow = m.receiveShadow = true; sthBody.add(m);
      sthBody.add(new THREE.Mesh(lathe([[PR_ * 1.6, 0], [PR_ * 1.6, 0.45], [PR_ * 1.35, 0.55], [PR_ * 1.35, 0.85], [PR_ * 1.12, 1.0], [0, 1.0]]), GOLD));
      const cap = new THREE.Mesh(lathe([[0, 0], [PR_ * 1.05, 0], [PR_ * 1.2, 0.2], [PR_ * 1.5, 0.55], [PR_ * 1.8, 0.8], [PR_ * 1.8, 1.05], [0, 1.05]]), GOLD); cap.position.y = PH - 1.05; sthBody.add(cap);
      for (const yy of [2.6, 4.2, 8.6]) { const b = new THREE.Mesh(new THREE.TorusGeometry(PR_ * 1.07, 0.08, 10, 56), GOLD); b.rotation.x = PI / 2; b.position.y = yy; sthBody.add(b); }
      for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; const lotus = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), GOLD2); lotus.scale.set(1, 1.3, 0.45); lotus.position.set(Math.sin(a) * PR_ * 1.05, 3.4, Math.cos(a) * PR_ * 1.05); lotus.lookAt(PX + Math.sin(a) * 9, 3.4, PZ + Math.cos(a) * 9); sthBody.add(lotus); }
      shadowAll(sthBody); }
    // stump left after the burst (jagged top)
    const stump = new THREE.Group(); sth.add(stump); { const g = new THREE.CylinderGeometry(PR_, PR_ * 1.04, 2.2, 64, 6, false), p = g.attributes.position; const r = rng(5); for (let i = 0; i < p.count; i++) if (p.getY(i) > 1.0) p.setY(i, p.getY(i) + (r() - 0.3) * 0.9); g.computeVertexNormals(); g.translate(0, 1.1, 0);
      stump.add(new THREE.Mesh(g, jade)); stump.add(new THREE.Mesh(lathe([[PR_ * 1.6, 0], [PR_ * 1.6, 0.45], [PR_ * 1.35, 0.55], [PR_ * 1.35, 0.85], [PR_ * 1.12, 1.0], [0, 1.0]]), GOLD)); shadowAll(stump); }
    const glowCore = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: new THREE.Color(3, 1.6, 0.6), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); glowCore.position.set(PX, 4, PZ + 0.5); S.add(glowCore);
    const crackLight = new THREE.PointLight(0xffa040, 0, 18, 2); crackLight.position.set(PX, 4, PZ + 1.5); S.add(crackLight);
    // debris
    const debris = []; { const r = rng(33), dm = [jade, stone, GOLD];
      for (let i = 0; i < 90; i++) { const s = 0.12 + r() * 0.42; const m = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), dm[i % 9 === 0 ? 2 : i % 3 === 0 ? 1 : 0]); m.castShadow = true; S.add(m);
        const a = r() * TAU, y0 = 0.8 + r() * (PH - 1.5); const sp = 3 + r() * 9; debris.push({ m, p0: V3(PX + Math.sin(a) * PR_ * 0.7, y0, PZ + Math.cos(a) * PR_ * 0.7), v: V3(Math.sin(a) * sp + (Math.cos(a) > 0 ? 0 : 0), 2 + r() * 6, Math.cos(a) * sp + 4 + r() * 3), w: V3(r() * 8, r() * 8, r() * 8), s }); } }
    const updDebris = te => { debris.forEach(d => { const m = d.m; if (te < 0) { m.visible = false; return; } m.visible = true; const tt = te; let y = d.p0.y + d.v.y * tt - 4.9 * tt * tt; let x = d.p0.x + d.v.x * tt * Math.exp(-tt * 0.4), z = d.p0.z + d.v.z * tt * Math.exp(-tt * 0.4);
      if (y < d.s * 0.6) { y = d.s * 0.6 + Math.abs(Math.sin(tt * 6)) * 0.3 * Math.exp(-tt * 2); } m.position.set(x, y, z); m.rotation.set(d.w.x * Math.min(tt, 1.5), d.w.y * Math.min(tt, 1.5), d.w.z * Math.min(tt, 1.5)); }); };
    // smoke cloud
    const smokes = []; { const r = rng(44); for (let i = 0; i < 46; i++) { const sp = new THREE.Sprite(smokeM(new THREE.Color(0.35, 0.24, 0.22), 0.0)); S.add(sp); smokes.push({ sp, a: r() * TAU, y: 0.5 + r() * 9, sp0: 1 + r() * 3, s0: 1.5 + r() * 2.5, rot: (r() - 0.5) }); } }
    const updSmoke = (te, op = 1) => { smokes.forEach(s => { if (te < 0 || op <= 0) { s.sp.visible = false; return; } s.sp.visible = true; const g = 1 - Math.exp(-te * 1.4); const rr = PR_ + s.sp0 * g * 1.1;
      s.sp.position.set(PX + Math.sin(s.a) * rr * 1.3, s.y + te * 0.35, PZ + Math.cos(s.a) * rr * 0.5 - 0.8); const sc = s.s0 * (1 + g * 2.2); s.sp.scale.set(sc, sc, 1); s.sp.material.rotation = s.rot * te;
      s.sp.material.opacity = 0.55 * op * clamp(te * 4) * Math.exp(-te * 0.25); const hot = Math.exp(-te * 2.5); s.sp.material.color.setRGB(0.16 + 1.0 * hot, 0.1 + 0.45 * hot, 0.1 + 0.12 * hot); }); };
    const shock = ring(new THREE.Color(3, 1.8, 0.8)); shock.rotation.x = -PI / 2;
    // sparks at the mace impact
    const IMP = V3(PX, 4.2, PZ + PR_ + 0.05);
    let sparkT = -1; const sparks = pts(140, new THREE.Color(4, 2.2, 0.8), (i, t) => { const te = t - sparkT; if (sparkT < 0 || te < 0 || te > 1.4) return [0, -99, 0, 0, 0]; const a = hash(i) * TAU, b = hash(i + 7) * 1.2 - 0.2, sp = 3 + hash(i + 3) * 7;
      return [IMP.x + Math.cos(a) * Math.cos(b) * sp * te, IMP.y + Math.sin(b) * sp * te - 4.9 * te * te, IMP.z + Math.abs(Math.sin(a)) * sp * te * 0.8, 0.05 + hash(i + 11) * 0.06, clamp(1 - te / (0.5 + hash(i + 5) * 0.9))]; });
    // embers (rising, everywhere near a centre), dust motes (in the door light)
    let emberC = V3(0, 0, 0), emberOn = 0; const embers = pts(220, new THREE.Color(3.5, 1.4, 0.4), (i, t) => { if (!emberOn) return [0, -99, 0, 0, 0]; const life = 3 + hash(i) * 3, ph = ((t + hash(i + 1) * life) % life) / life;
      return [emberC.x + (hash(i + 2) - 0.5) * 9 + Math.sin(t * 1.3 + i) * 0.4 * ph, emberC.y + ph * 7, emberC.z + (hash(i + 3) - 0.5) * 7 + Math.cos(t * 1.1 + i) * 0.4 * ph, 0.03 + hash(i + 4) * 0.05, emberOn * Math.sin(ph * PI) * (0.5 + 0.5 * Math.sin(t * 9 + i))]; });
    const motes = pts(320, new THREE.Color(1.4, 1.0, 0.7), (i, t) => { const x = (hash(i) - 0.5) * 9, z = DZ + 2 + hash(i + 1) * 24, y = (hash(i + 2) * 9 + t * (0.06 + hash(i + 5) * 0.08)) % 9;
      return [x + Math.sin(t * 0.3 + i) * 0.3, y, z + Math.cos(t * 0.27 + i) * 0.3, 0.012 + hash(i + 3) * 0.02, 0.35 + 0.35 * Math.sin(t * 2 + i)]; });
    // petals (calm ending)
    let petalOn = 0, petalC = V3(0, 0, DZ + 2); const petals = []; { const g = new THREE.SphereGeometry(0.06, 10, 6); g.scale(1, 0.25, 1.6); const cols = [0xf28a1a, 0xf2c21a, 0xf26a8a, 0xffffff];
      for (let i = 0; i < 160; i++) { const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: cols[i % 4], roughness: 0.6, side: THREE.DoubleSide, emissive: new THREE.Color(cols[i % 4]).multiplyScalar(0.15) })); S.add(m); petals.push(m); } }
    const updPetals = t => petals.forEach((m, i) => { if (!petalOn) { m.visible = false; return; } m.visible = true; const fall = 4 + hash(i) * 3, ph = ((t * 0.6 + hash(i + 9) * fall) % fall);
      m.position.set(petalC.x + (hash(i + 1) - 0.5) * 8 + Math.sin(t * 0.9 + i) * 0.5, 7 - ph * 1.8, petalC.z + (hash(i + 2) - 0.5) * 7 + Math.cos(t * 0.7 + i) * 0.5); m.rotation.set(t * (1 + hash(i + 3) * 2), t * hash(i + 4) * 2, t * 0.7 + i); m.visible = m.position.y > 0; });
    // devas: glowing orbs in the dusk sky beyond the door
    const devas = []; for (let i = 0; i < 7; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: new THREE.Color(3, 2.4, 1.4), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); sp.scale.set(2.2, 2.2, 1); S.add(sp); devas.push(sp); }
    // light: low sun through the door, braziers, sky fill, a movable rim + key for faces
    const sun = new THREE.DirectionalLight(0xff8a50, 5); sun.position.set(-1.5, 3.2, -60); sun.target.position.set(0, 0, 0); S.add(sun); S.add(sun.target); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 12, bottom: -12, near: 30, far: 100 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
    const hemi = new THREE.HemisphereLight(0x5a6ab0, 0x1a0c08, 0.6); S.add(hemi);
    const key = new THREE.SpotLight(0xffd0a0, 0, 30, 0.5, 0.8, 1.5); S.add(key); S.add(key.target);
    const rim = new THREE.SpotLight(0xff7a40, 0, 30, 0.5, 0.8, 1.5); S.add(rim); S.add(rim.target);
    const doorShaft = shaft(2.6, 4.5, 26, new THREE.Color(1.0, 0.5, 0.25), 0.22); doorShaft.position.set(0, 4.6, DZ - 0.5); doorShaft.rotation.x = -PI / 2 - 0.12;
    const winShafts = [-7.5, 7.5].map(wx => { const s = shaft(0.8, 2.4, 22, new THREE.Color(1.0, 0.5, 0.3), 0.16); s.position.set(wx, 9.5, DZ); s.rotation.set(-PI / 2 - 0.45, 0, -Math.sign(wx) * 0.18); return s; });
    const floorGlow = new THREE.Mesh(new THREE.PlaneGeometry(6, 22), new THREE.MeshBasicMaterial({ map: canvasTex(64, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,140,70,0.28)'); g.addColorStop(1, 'rgba(255,90,60,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); const g2 = x.createLinearGradient(0, 0, w, 0); g2.addColorStop(0, 'rgba(0,0,0,1)'); g2.addColorStop(0.3, 'rgba(0,0,0,0)'); g2.addColorStop(0.7, 'rgba(0,0,0,0)'); g2.addColorStop(1, 'rgba(0,0,0,1)'); x.globalCompositeOperation = 'destination-out'; x.fillStyle = g2; x.fillRect(0, 0, w, h); }), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    floorGlow.rotation.x = -PI / 2; floorGlow.position.set(0, 0.02, DZ + 11); S.add(floorGlow);
    const lights = (o = {}) => { sun.intensity = (o.sun ?? 5) * 0.7; sun.color.set(o.sunCol ?? 0xff8a50); hemi.intensity = o.hemi ?? 0.6; hemi.color.set(o.hemiCol ?? 0x5a6ab0);
      braz.forEach(b => { b.userData.pl.intensity = (o.braz ?? 30) * 0.45; }); key.intensity = 0; rim.intensity = 0; crackLight.intensity = 0; glowCore.visible = false; shock.visible = false;
      doorShaft.material.uniforms.a.value = (o.shaft ?? 0.22) * 0.5; winShafts.forEach(s => { s.material.uniforms.a.value = (o.shaft ?? 0.22) * 0.35; }); skyM.uniforms.calm.value = o.calm ?? 0; skyM.uniforms.sunI.value = 1; flares.forEach(f => { f.visible = false; });
      emberOn = 0; petalOn = 0; devas.forEach(d => { d.visible = false; }); motes.visible = o.motes ?? true; nsAura.material.opacity = o.aura ?? 0.5;
      sthBody.visible = true; stump.visible = false; crackU.cT.value = 0; crackU.cI.value = 0; updDebris(-1); updSmoke(-1); HK.J.mace.visible = false; HK.head.visible = true; };
    const keyOn = (pos, tgt, i = 40, col = 0xffd0a0) => { key.position.copy(pos); key.target.position.copy(tgt); key.intensity = i * 0.5; key.color.set(col); };
    const rimOn = (pos, tgt, i = 60, col = 0xff7a40) => { rim.position.copy(pos); rim.target.position.copy(tgt); rim.intensity = i * 0.6; rim.color.set(col); };
    const flick = t => 0.85 + 0.15 * Math.sin(t * 17.3) * Math.sin(t * 7.1 + 1.3);

    // ================================================================ shared timing
    const tStrike = F('strike', 0.62), tCrack0 = Bt('burst') - 0.1, tBlow = F('burst', 0.42);
    const crackAt = t => clamp(t < tStrike ? 0 : t < tCrack0 ? (t - tStrike) * 0.08 : 0.06 + ei(prog(t, tCrack0, tBlow)) * 0.94);
    const seatY = () => 0.7 + NS.d.legR * 1.25 - NS.hipsY;
    // HUD helpers
    const titleHUD = (title, sub, a) => x => { label(x, title, 540, 300, 84, '#ffffff', a, 'EB Garamond', '600', 6); label(x, sub, 540, 378, 30, '#f2d79a', a, 'EB Garamond', '500', 5); x.save(); x.globalAlpha = a * 0.8; x.fillStyle = '#e8c46a'; x.fillRect(470, 336, 140, 2); x.restore(); };
    const chapter = (s1, s2, a) => x => { label(x, s1, 540, 236, 30, '#f2d79a', a, 'EB Garamond', '600', 6); label(x, s2, 540, 278, 26, '#ffffff', a * 0.85, 'EB Garamond', '400', 1, true); };

    const flares = []; { const ft = canvasTex(128, 128, (x, w, h) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.15, 'rgba(255,230,180,0.6)'); g.addColorStop(1, 'rgba(255,200,120,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
        x.strokeStyle = 'rgba(255,240,210,0.9)'; x.lineWidth = 2; x.beginPath(); x.moveTo(0, 64); x.lineTo(128, 64); x.moveTo(64, 0); x.lineTo(64, 128); x.stroke(); });
      for (let i = 0; i < 4; i++) { const f = new THREE.Sprite(new THREE.SpriteMaterial({ map: ft, color: new THREE.Color(3, 2.6, 2), blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, transparent: true })); S.add(f); flares.push(f); } }
    const lapHK = t => { NS.root.updateMatrixWorld(true); const kn = NS.J.knL.getWorldPosition(V3(0, 0, 0)), kn2 = NS.J.knR.getWorldPosition(V3(0, 0, 0));
      place(HK, (kn.x + kn2.x) / 2 + 0.9, (kn.z + kn2.z) / 2 - 0.35, 0, kn.y + 0.42); HK.root.rotation.set(-PI / 2, 0, PI / 2);
      HK.apply({ shL: [0.2, 0, 1.2], shR: [0.2, 0, -1.2], neck: [-0.5, 0, 0], spine: [-0.3, 0, 0], hipL: [-0.2, 0, 0], hipR: [-0.1, 0, 0], knL: [1.2, 0, 0], knR: [1.0, 0, 0], face: { close: 0.4, open: 0.4 } }, t); };
    // Prahlada sits on the lower step at the lion's right foot; the lion leans and rests his palm on the child's head (IK)
    const bless = (t, k) => { place(NS, 0, DZ + 0.1, 0, 0); NS.root.position.y = seatY();
      const base = add(POSE.sit, { chest: [0.3 * k + 0.12, -0.12 * k, 0], neck: [0.3 * k, -0.1 * k, 0], wrR: [0.5 * k, 0, -0.6 * k], curlR: lerp(1.2, 0.15, k), shL: [-0.5, 0, 0.3], elL: [-1.1, 0, 0], curlL: 0.6,
        face: { glow: lerp(1.2, 0.0, k), angry: lerp(1, 0, k), snarl: lerp(0.5, 0, k), smile: 0.5 * k, close: 0.4 * k, look: [0.3 * k, -0.6 * k] } });
      place(PR, -0.5, DZ + 1.15, PI - 0.2, 0); PR.apply(add(POSE.crossleg, { face: { look: [0, 0.6], smile: 0.3 + 0.4 * k, close: 0.35 * k }, neck: [-0.35, 0, 0] }), t); PR.root.position.y = -PR.hipsY + 0.36 + PR.d.legR * 0.8;
      const hp = headPos(PR); NS.apply(base, t); const top = hp.clone().add(V3(0, PR.d.headR * 1.25, 0));
      const up = mixP({ shR: [-0.5, 0, -0.3], elR: [-1.1, 0, 0] }, {}, 0); const ik = C.reach(NS, 'R', top.clone().add(V3(0, (1 - k) * 0.7, 0.1 * (1 - k))), { sh: [-0.9, 0.2, -0.1], el: [-0.5, 0, 0] });
      NS.apply(Object.assign({}, base, { shR: ik.shR, elR: ik.elR }), t); return hp; };
    // ================================================================ shots (one per voice line)
    const SH = {
      // 1. establishing: crane down the hall toward Prahlada standing alone in the door light
      recap(t, u) { lights({ shaft: 0.3 }); const lt = t;
        place(PR, -1.4, -3.5, 0.25); PR.apply(mixP(POSE.stand, { face: { look: [0.2, 0.1], smile: 0.15 }, neck: [-0.1, 0.1, 0] }, 1), t); PR.apply(add(POSE.namaste, { face: { smile: 0.25 * VO(t) + 0.2, open: VO(t) * 0.0, look: [0.1, 0.2] } }), t);
        place(HK, 0.6, 9, PI); HK.apply(POSE.proud, t);
        rimOn(V3(-2, 5, -12), V3(-1.4, 1, -3.5), 80);
        const k = ease(u); C.cam(V3(lerp(-1.0, -1.2, k), lerp(9.5, 1.6, k), lerp(16, 1.2, k)), V3(lerp(-0.5, -1.4, k), lerp(2.5, 0.9, k), lerp(-8, -3.5, k)), { fov: lerp(40, 30, k), aper: 0.006 });
        C.HUD = titleHUD('NARASIMHA', 'PART 3/3  ·  THE PILLAR', clamp(prog(t, 0.6, 1.2)) * (1 - prog(t, 2.6, 3.2))); C.grade({ exposure: 1.05 }); },
      // 2. Hiranyakashipu roars — low angle, brazier flame out of focus in front, push-in, shake on the roar
      roar(t, u, s) { lights({ braz: 22 }); const lt = t - s.t0, roar = sst(0.1, 0.4, lt) * (1 - sst(1.3, 1.7, lt));
        place(HK, 0.4, 3.0, PI - 0.15); HK.J.mace.visible = true;
        HK.apply(add(mixP(POSE.proud, POSE.roar, roar), { face: { open: Math.max(roar * 0.95, lt > 1.5 ? VO(t) * 0.7 : 0), angry: 1, snarl: roar * 0.6, look: [0, -0.1] }, neck: [-0.15 * roar, 0, 0] }), t);
        const h = headPos(HK); keyOn(V3(h.x + 1.5, h.y + 0.6, h.z - 3), h, 45, 0xffe2c8); rimOn(V3(h.x - 2, h.y + 2, h.z + 3), h, 70, 0xff5020);
        const k = ease(u); C.cam(V3(h.x - 0.6, lerp(0.9, 1.2, k), h.z - lerp(4.6, 2.6, k)), V3(h.x, h.y - lerp(0.6, 0.15, k), h.z), { fov: 34, aper: 0.012, focus: lerp(4.6, 2.7, k), shake: roar * 0.04 });
        C.grade({ gain: [1.04, 0.98, 0.96], sat: 1.0, exposure: 0.85 }); },
      // 3. Prahlada, calm and glowing: "Narayana is everywhere"
      every(t, u, s) { lights({ shaft: 0.35 }); emberOn = 0;
        place(PR, -1.4, -3.5, 0.3); PR.apply(add(POSE.namaste, { face: { open: VO(t) * 0.75, smile: 0.45, wide: 0.3, look: [-0.1, 0.25] }, neck: [-0.15, 0.1, 0] }), t);
        const h = headPos(PR); keyOn(V3(h.x + 2.6, h.y + 1.2, h.z + 1.2), h, 28, 0xffe6c8); rimOn(V3(h.x - 1.2, h.y + 1.4, h.z - 3), h, 90, 0xffa050);
        const a = lerp(-0.45, 0.25, ease(u)); C.cam(V3(h.x + Math.sin(a) * 1.7, h.y - 0.12, h.z + Math.cos(a) * 1.7), V3(h.x, h.y - 0.2, h.z), { fov: 30, aper: 0.016 });
        C.grade({ gain: [1.04, 1.0, 0.94], exposure: 0.82 }); },
      // 4. "Then... is He in THIS pillar?" — over the shoulder, dolly zoom on the pillar
      pillar(t, u, s) { lights({ braz: 34 }); place(HK, 0.2, 0.6, PI + 0.25); HK.J.mace.visible = true;
        HK.apply(add(POSE.point, { face: { open: VO(t) * 0.7, angry: 0.8, smile: -0.1, look: [0.2, 0] } }), t);
        place(PR, -1.4, -3.5, 0.3); PR.apply(add(POSE.namaste, { face: { look: [0.4, 0.2] } }), t);
        const k = ease(u), d = lerp(3.2, 9.5, k), fov = 2 * Math.atan(Math.tan(36 / 2 * PI / 180) * 3.2 / d) * 180 / PI;   // keep the pillar the same size while the hall stretches
        const tgt = V3(PX, 4.0, PZ); const dir = V3(-0.25, -0.05, 1).normalize(); C.cam(tgt.clone().addScaledVector(dir, d + 7.8), tgt, { fov, aper: 0.0 });
        rimOn(V3(PX - 2, 9, PZ - 4), V3(PX, 3, PZ), 50, 0xff8040); C.grade({ vig: 0.5, sat: 1.0 }); },
      // 5. "Yes, father!" — extreme close-up, eyes shining
      yes(t, u) { lights({ shaft: 0.35 }); place(PR, -1.4, -3.5, 0.45); PR.apply(add(POSE.namaste, { face: { open: VO(t) * 0.8, smile: 0.55, wide: 0.6, look: [0.25, 0.15], brow: 0.5 } }), t);
        const h = headPos(PR); keyOn(V3(h.x + 2.4, h.y + 1.0, h.z + 1.4), h, 28, 0xffe6c8); rimOn(V3(h.x - 1.2, h.y + 1.4, h.z - 3), h, 90, 0xffa050);
        const k = eo(u); C.cam(V3(h.x + 0.5, h.y + 0.0, h.z + lerp(1.6, 1.1, k)), V3(h.x + 0.04, h.y - 0.04, h.z), { fov: 28, aper: 0.018 }); C.grade({ exposure: 0.82 }); },
      // 6. he smashes the mace into the pillar — sparks, shockwave, first cracks
      strike(t, u, s) { lights({ braz: 34 }); const lt = t - s.t0, imp = tStrike - s.t0;
        place(HK, PX - 0.15, PZ + 2.15, PI + 0.05); HK.J.mace.visible = true;
        const sw = clamp((lt - (imp - 0.55)) / 0.55); HK.apply(add(track(lt, [[0, POSE.proud], [imp - 0.8, POSE.raise], [imp - 0.55, POSE.raise], [imp, POSE.strike], [imp + 1.5, POSE.strike]]), { face: { open: lt > imp - 0.6 && lt < imp + 0.3 ? 0.8 : 0.2, angry: 1, snarl: 0.6 } }), t);
        sparkT = tStrike; crackU.cT.value = crackAt(t); crackU.cI.value = 1.2;
        const te = t - tStrike; shock.visible = te > 0 && te < 0.7; if (shock.visible) { shock.position.set(IMP.x + 0.3, IMP.y, IMP.z + 0.1); shock.lookAt(PX + 5, 1.5, PZ + 1.7); const sc = 0.3 + eo(te / 0.7) * 5; shock.scale.set(sc, sc, sc); shock.material.opacity = 1 - te / 0.7; }
        crackLight.intensity = te > 0 ? 40 * Math.exp(-te * 3) + 8 : 0; glowCore.visible = te > 0; glowCore.position.copy(IMP); const gsz = te > 0 ? 3 * Math.exp(-te * 4) + 0.4 : 0; glowCore.scale.set(gsz, gsz, 1);
        const k = ease(u); C.cam(V3(PX + lerp(5.4, 4.8, k), lerp(1.3, 1.6, k), PZ + lerp(1.9, 1.5, k)), V3(PX - 0.2, lerp(2.5, 3.1, k), PZ + 1.2), { fov: 40, aper: 0.006, shake: te > 0 ? 0.12 * Math.exp(-te * 4) : 0 });
        C.grade({ flash: te > 0 ? 0.5 * Math.exp(-te * 12) : 0, ca: 0.0012 + (te > 0 ? 0.006 * Math.exp(-te * 5) : 0) }); },
      // 7. cracks race up, light leaks, the pillar BURSTS — Narasimha rises out of the smoke
      burst(t, u, s) { lights({ braz: 26, shaft: 0.15 }); const te = t - tBlow;
        crackU.cT.value = crackAt(t); crackU.cI.value = 0.9 + prog(t, tCrack0, tBlow) * 1.4;
        sth.position.set(PX + (te < 0 ? Math.sin(t * 61) * 0.02 * prog(t, tCrack0, tBlow) : 0), 0, PZ);
        sthBody.visible = te < 0; stump.visible = te >= 0; updDebris(te); updSmoke(te);
        crackLight.intensity = te < 0 ? 12 + 35 * prog(t, tCrack0, tBlow) : 60 * Math.exp(-te * 1.5) + 10; crackLight.position.set(PX, 4, te < 0 ? PZ + 1.5 : PZ - 1.2); glowCore.visible = true; glowCore.position.set(PX, 4, PZ + 0.6); const gc = te < 0 ? 1.5 + 3 * prog(t, tCrack0, tBlow) : 9 * Math.exp(-te * 3.5); glowCore.scale.set(gc, gc * 1.4, 1);
        shock.visible = te > 0 && te < 1.0; if (shock.visible) { shock.position.set(PX, 0.15, PZ); shock.rotation.set(-PI / 2, 0, 0); const sc = 0.5 + eo(te) * 14; shock.scale.set(sc, sc, sc); shock.material.opacity = 1 - te; }
        emberOn = te > 0 ? 1 : 0; emberC = V3(PX, 0, PZ + 1);
        // Narasimha steps out of the smoke
        if (te > 0.35) { const k = eo(clamp((te - 0.35) / 1.4)); place(NS, PX, PZ + lerp(0.2, 1.6, k), PI * 0 + 0); NS.apply(add(POSE.roar, { face: { open: 1, snarl: 1, angry: 1, glow: 0.6 }, neck: [-0.25, 0, 0] }), t); NS.root.scale.setScalar(lerp(0.9, 1, k)); }
        rimOn(V3(PX, 6, PZ - 5), V3(PX, 3, PZ), te > 0 ? 70 : 0, 0xffa040); nsAura.material.opacity = 0.15;
        const k = ease(u), push = te > 0 ? eo(clamp(te / 2.2)) : 0;
        C.cam(V3(PX + lerp(-0.6, -0.3, k), lerp(4.6, 2.6, push) - (te > 0 ? 0 : 0), PZ + lerp(7.5, 6.8, k) + (te > 0 ? lerp(4, 0, push) : 0)), V3(PX, lerp(4.4, 3.4, push), PZ), { fov: 38, aper: 0.004, shake: te > 0 ? 0.22 * Math.exp(-te * 1.6) : 0.02 * prog(t, tCrack0, tBlow) });
        C.grade({ flash: te > 0 ? Math.exp(-te * 7) : 0, exposure: te < 0 ? 0.85 : 0.85 + 0.2 * Math.exp(-te * 2), ca: te > 0 ? 0.008 * Math.exp(-te * 2) + 0.0015 : 0.0015, bloom: 0.6, bloomT: 1.3 }); },
      // 8. "Neither man nor animal" — hero orbit; then he carries the demon toward the bright doorway
      door(t, u, s) { lights({ braz: 26, shaft: 0.3 }); stump.visible = true; sthBody.visible = false; emberOn = 0.6; emberC = V3(PX, 0, PZ + 2);
        const lt = t - s.t0, half = (s.t1 - s.t0) * 0.5;
        if (lt < half) { place(NS, PX, PZ + 1.8, 0.15); NS.apply(add(POSE.roar, { face: { open: 0.15 + VO(t) * 0.0, snarl: 0.5, angry: 0.9, glow: 0.8, look: [0, 0] }, neck: [-0.05, 0, 0], shL: [0.5, 0, -0.35], shR: [0.5, 0, 0.35] }), t);
          const h = headPos(NS); const a = lerp(-0.55, 0.45, ease(lt / half)); keyOn(V3(h.x + 2, h.y + 2, h.z + 3), h, 40, 0xffc080); rimOn(V3(h.x - 1.5, h.y + 2, h.z - 3), h, 140, 0xff8030);
          C.cam(V3(h.x + Math.sin(a) * 3.2, h.y - 1.0, h.z + Math.cos(a) * 3.2), V3(h.x, h.y - 0.35, h.z), { fov: 34, aper: 0.008 }); }
        else { const k = clamp((lt - half) / half); const z = lerp(PZ + 1, DZ + 3.5, k); place(NS, 0.3 * (1 - k) + 0, z, PI); NS.apply(add(POSE.walk(lt * 5.5), { shL: [-1.4, 0, 0.5], elL: [-1.0, 0, 0], shR: [-1.2, 0, -0.5], elR: [-1.1, 0, 0], face: { glow: 0.8, angry: 0.8 } }), t);
          NS.root.updateMatrixWorld(true); const cp = NS.J.chest.getWorldPosition(V3(0, 0, 0)); place(HK, cp.x, cp.z + 0.1, 0, cp.y + 0.55); HK.root.rotation.set(0, PI / 2, PI / 2 + 0.1);
          HK.apply({ shL: [1.3, 0, 0.2], shR: [1.3, 0, -0.2], neck: [0.4, 0, 0], hipL: [0.3, 0, 0], hipR: [0.4, 0, 0], knL: [0.6, 0, 0], knR: [0.4, 0, 0], face: { close: 0.6, open: 0.3 } }, t);
          C.cam(V3(0.8, 1.6, lerp(PZ + 9, PZ + 6, k)), V3(0, 2.8, DZ), { fov: 36, aper: 0.003, focus: lerp(12, 10, k) }); }
        C.grade({ gain: [1.1, 0.98, 0.9] }); },
      // 9. the threshold at dusk: the sun half-sunk — "neither day nor night"
      dusk(t, u, s) { lights({ shaft: 0.32, sun: 6 }); stump.visible = true; sthBody.visible = false;
        place(NS, 0, DZ + 0.2, PI); NS.apply(add(POSE.stand, { face: { glow: 0.6 } }), t); NS.root.position.y = 0.7;
        const k = ease(u); C.cam(V3(0.2, lerp(1.2, 2.2, k), DZ + lerp(9, 6, k)), V3(0, lerp(3.2, 6.5, ease(prog(u, 0.45, 1))), lerp(DZ, DZ - 40, ease(prog(u, 0.45, 1)))), { fov: 36 });
        C.HUD = chapter('SANDHYA', 'neither day, nor night', clamp(prog(u, 0.15, 0.3)) * (1 - prog(u, 0.85, 0.98))); C.grade({ bloom: 0.55, bloomT: 1.4 }); },
      // 10. on his lap, on the threshold — silhouette against the sun
      lap(t, u) { lights({ shaft: 0.3, sun: 6 }); stump.visible = true; sthBody.visible = false;
        place(NS, 0, DZ + 0.1, 0.0, 0.7 + 0.12 - NS.hipsY * 0 ); NS.apply(add(POSE.sit, { face: { glow: 1, angry: 1, snarl: 0.4, look: [0, -0.5] }, neck: [0.35, 0, 0], shL: [-0.35, 0, 0.25], elL: [-0.8, 0, 0], shR: [-0.35, 0, -0.25], elR: [-0.8, 0, 0], curlL: 1.0, curlR: 1.0 }), t); NS.root.position.y = seatY();
        lapHK(t);
        const k = ease(u); C.cam(V3(lerp(-4.2, -3.2, k), 1.5, DZ + lerp(7.5, 5.8, k)), V3(0, 1.9, DZ), { fov: 33 }); C.grade({ vig: 0.45, exposure: 0.85 }); },
      // 11. the claws glint against the sun — white flash — the fallen crown rolls on the marble
      nails(t, u, s) { lights({ shaft: 0.3, sun: 6 }); stump.visible = true; sthBody.visible = false; const lt = t - s.t0, cutAt = (s.t1 - s.t0) * 0.5;
        if (lt < cutAt) { place(NS, 0, DZ + 0.1, 0, 0); NS.apply(add(POSE.sit, { shR: [-2.6, 0.2, -0.3], elR: [-0.6, 0, 0], wrR: [0.4, 0, 0], curlR: 0.7 - 0.3 * prog(lt, 0.5, cutAt), shL: [-0.9, 0, 0.3], elL: [-0.6, 0, 0], face: { glow: 1.4, angry: 1, snarl: 1, open: 0.5 } }), t);
          NS.root.position.y = seatY();
          NS.root.updateMatrixWorld(true); const hp = NS.hands.R.wr.getWorldPosition(V3(0, 0, 0)); rimOn(V3(hp.x, hp.y + 1, hp.z - 4), hp, 200, 0xffa060); lapHK(t);
          NS.hands.R.fingers.claws.forEach((cw, i) => { const f = flares[i]; f.visible = true; cw.getWorldPosition(f.position); const tw = 0.5 + 0.5 * Math.sin(t * 13 + i * 2); f.scale.setScalar(0.25 + 0.35 * tw * sst(0.3, 1.2, lt)); });
          C.cam(V3(1.1, 0.9, DZ + lerp(6.6, 5.6, ease(lt / cutAt))), V3(-0.3, 2.4, DZ), { fov: 36, aper: 0.0 });
          const fl = sst(cutAt - 0.35, cutAt - 0.05, lt); C.grade({ flash: fl, exposure: 1 + fl * 0.5, bloom: 0.7 }); }
        else { const k = clamp((lt - cutAt) / (s.t1 - s.t0 - cutAt + 0.4)); const cr = HK.head.children.find(q => q.isGroup && q !== HK.head.userData.eyes[0]) ;
          crown.visible = true; const roll = eo(k); crown.position.set(lerp(-1.4, 0.6, roll), 0.2, DZ + 4.2 + lerp(0, 1.6, roll)); crown.rotation.set(0, 0.4, PI / 2 - roll * 5.0);
          C.cam(crown.position.clone().add(V3(1.0, 0.25, 1.9)), crown.position.clone().add(V3(0, 0.05, 0)), { fov: 30, aper: 0.025, focus: 2.15 }); C.grade({ flash: (1 - sst(0, 0.12, k)) * 0.9, sat: 0.85, gain: [1.05, 0.95, 0.95] }); } },
      // 12. nobody can calm him; little Prahlada walks up and sits at his feet
      calm(t, u, s) { lights({ shaft: 0.3, sun: 5.5 }); stump.visible = true; sthBody.visible = false; const lt = t - s.t0, dur = s.t1 - s.t0;
        place(NS, 0, DZ + 0.1, 0, 0); NS.apply(add(POSE.sit, { face: { glow: 1.2, angry: 1, snarl: 0.5 + 0.3 * Math.sin(t * 3), open: 0.25 }, shL: [-0.5, 0, 0.3], elL: [-1.1, 0, 0], shR: [-0.5, 0, -0.3], elR: [-1.1, 0, 0], curlL: 1.2, curlR: 1.2 }), t);
        NS.root.position.y = seatY();
        emberOn = 1; emberC = V3(0, 0, DZ + 1.5); devas.forEach((d, i) => { d.visible = true; d.position.set((i - 3) * 6, 14 + Math.sin(t * 0.8 + i) * 0.8 + (i % 2) * 4, DZ - 60); });
        if (lt < dur * 0.42) { const h = headPos(NS); keyOn(V3(h.x + 2, h.y + 1, h.z + 4), h, 30, 0xff6040); C.cam(V3(lerp(0.6, -0.4, ease(lt / (dur * 0.42))), 1.4, DZ + 7.5), V3(0, 3.0, DZ - 2), { fov: 40, aper: 0.003, focus: 7.5 }); }
        else { const k = clamp((lt - dur * 0.42) / (dur * 0.5)); const walkK = clamp(k / 0.65);
          place(PR, 0.15, lerp(DZ + 6.5, DZ + 2.25, eo(walkK)), PI);
          if (walkK < 1) PR.apply(add(POSE.walk(lt * 7), { face: { look: [0, 0.4] } }), t); else { PR.apply(add(POSE.crossleg, { face: { look: [0, 0.5], smile: 0.3 }, neck: [-0.35, 0, 0] }), t); PR.root.position.y = -PR.hipsY + 0.12 + PR.d.legR; }
          C.cam(V3(0.9, 0.55, DZ + lerp(8.4, 6.0, ease(k))), V3(0, 2.0, DZ), { fov: 36, aper: 0.004, focus: lerp(5, 4, k) }); }
        C.grade({ gain: [1.15, 0.92, 0.88], sat: 1.1 }); },
      // 13. his hand on the child's head — anger melts into compassion (red -> gold, petals)
      soft(t, u, s) { const k = ease(prog(u, 0.12, 0.75)); lights({ shaft: 0.3 + k * 0.2, sun: 5.5, calm: k, hemiCol: 0x8a6a9a }); stump.visible = true; sthBody.visible = false; petalOn = k > 0.05 ? 1 : 0; petalC = V3(0, 0, DZ + 2.5);
        const hp = bless(t, k); const h = headPos(NS); keyOn(V3(h.x + 2.5, h.y + 2, h.z + 4), h, lerp(25, 45, k), k > 0.5 ? 0xffd090 : 0xff8060); rimOn(V3(0, 4, DZ - 4), V3(0, 1.5, DZ + 0.5), 120, k > 0.5 ? 0xffc070 : 0xff7040);
        const mid = h.clone().lerp(hp, 0.45); C.cam(V3(mid.x + lerp(2.4, 1.9, ease(u)), mid.y - 0.1, mid.z + lerp(3.4, 2.7, ease(u))), mid, { fov: 34, aper: 0.008 });
        C.grade({ gain: [lerp(1.12, 1.06, k), lerp(0.92, 1.02, k), lerp(0.88, 0.88, k)], bloom: 0.3 + 0.15 * k }); },
      // 14. pull out through the hall: the broken pillar, two figures in the golden doorway
      end(t, u) { lights({ shaft: 0.2, sun: 5.5, calm: 1, hemiCol: 0x8a6a9a }); skyM.uniforms.sunI.value = 0.35; stump.visible = true; sthBody.visible = false; petalOn = 1; petalC = V3(0, 0, DZ + 3);
        bless(t, 1); nsAura.material.opacity = 0.9; const k = ease(u); C.cam(V3(lerp(2.6, 3.0, k), lerp(1.4, 6.0, k), lerp(DZ + 5.0, PZ + 9, k)), V3(lerp(-0.2, 0, k), lerp(1.7, 2.8, k), DZ), { fov: lerp(34, 40, k), aper: 0.0 });
        C.grade({ gain: [1.08, 1.02, 0.9], bloom: 0.4 }); },
      // 15. end card over the wide shot
      cta(t, u, s) { SH.end(t, 1); C.cam(V3(2.2, 5.5 + u * 0.6, PZ + 9 + u * 1.5), V3(0, 3.0, DZ), { fov: 40 });
        const a = eo(clamp(u * 2.5)); C.HUD = x => { let g = x.createLinearGradient(0, 0, 0, 800); g.addColorStop(0, `rgba(10,8,26,${0.92 * a})`); g.addColorStop(1, 'rgba(10,8,26,0)'); x.fillStyle = g; x.fillRect(0, 0, 1080, 800);
          label(x, 'BHAGAVATA PURANA', 540, 290, 32, '#f2d79a', a, 'EB Garamond', '500', 6); label(x, 'Narasimha', 540, 380, 96, '#ffffff', a, 'EB Garamond', '500', 0, true); label(x, 'నరసింహ అవతారం', 540, 470, 46, '#f2d79a', a, 'Noto Sans Telugu', '600');
          label(x, 'FOLLOW FOR MORE STORIES', 540, 1620, 32, '#ffffff', eo(clamp((u - 0.3) * 3)), 'EB Garamond', '600', 5); }; },
    };
    // fallen crown prop (a copy of Hiranyakashipu's crown)
    const crown = C.makeCrown({ crown: 'tall' }, HK.head.userData.P); crown.scale.setScalar(0.25 * 1.06 * 0.92); S.add(crown); C.hideable(crown);
    const SRC = { recap: 'BHAGAVATA PURANA · 7.8', roar: 'BHAGAVATA PURANA · 7.8', every: 'BHAGAVATA PURANA · 7.8', pillar: 'BHAGAVATA PURANA · 7.8', yes: 'BHAGAVATA PURANA · 7.8', strike: 'BHAGAVATA PURANA · 7.8', burst: 'BHAGAVATA PURANA · 7.8',
      door: 'BHAGAVATA PURANA · 7.8', dusk: 'BHAGAVATA PURANA · 7.8', lap: 'BHAGAVATA PURANA · 7.8', nails: 'BHAGAVATA PURANA · 7.8', calm: 'BHAGAVATA PURANA · 7.9', soft: 'BHAGAVATA PURANA · 7.9', end: 'BHAGAVATA PURANA · 7.9' };
    const onFrame = t => { sparks.upd(t); embers.upd(t); motes.upd(t); updPetals(t); skyM.uniforms.t.value = t; doorShaft.material.uniforms.t.value = t; winShafts.forEach(w => { w.material.uniforms.t.value = t; });
      braz.forEach((b, i) => { b.userData.pl.intensity *= flick(t + i * 1.7); }); };
    const SFX = [['whoosh', 0.2, 0.5], ['bass', Bt('roar') + 0.1, 0.8], ['whoosh', Bt('pillar') - 0.3, 0.5], ['riser', tStrike - 2.4, 0.6], ['thud', tStrike, 1.0], ['bass', tStrike, 0.9], ['riser', tBlow - 2.5, 0.8],
      ['bass', tBlow, 1.0], ['thud', tBlow, 1.0], ['whoosh', tBlow + 0.05, 0.9], ['rustle', tBlow + 0.2, 0.6], ['whoosh', Bt('dusk') - 0.3, 0.4], ['riser', F('nails', 0.5) - 2.0, 0.5], ['bass', F('nails', 0.5), 0.8], ['chime', F('soft', 0.3), 0.6], ['chime', Bt('cta'), 0.5]];
    return C.finish({ SH, SRC, SFX, onFrame });
  },
};
