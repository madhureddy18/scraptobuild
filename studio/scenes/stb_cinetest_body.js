// CINEMA_KIT human v2 test: bright sunset field like Maddy's reference
window.SCENE = {
  assets: [], setup: { bg: 0x000000, fog: null, fov: 35, bloom: null }, lines: window.STB_LINES,
  build(K, T) {
    const C = window.CINEMA(K, T); const { THREE, S, V3, PI, TAU, POSE, mixP, add, place, headPos, human, mat, canvasTex, rng } = C;
    const HK = human({ skin: 0x8a5236, hair: 0x0c0806, iris: 0x3a1a0a, seed: 1.3, stache: 0.05, stubble: true, crown: 'tall', crownScale: 0.95, necklace: true, armlets: true, earrings: true, browW: 0.04, lash: 0.06, tilak: true,
      hairCap: { front: 0.55, back: -0.6, frontCurve: 0.2, thick: 0.07, clumps: 14 }, longHair: 0.5, dhoti: 0x2a1a5a, dhotiAccent: '#c8a040', shawl: 0xc89a20, sash: 0xb01818, height: 2.0, dims: { muscle: 1.3, chestW: 0.19, shW: 0.215, armR: 0.05 } });
    const PR = human({ child: true, skin: 0xc98d62, hair: 0x120c08, iris: 0x4a2a10, seed: 4.1, blush: 0.5, lash: 0.08, thread: true, height: 1.15,
      hairCap: { front: 0.5, back: -0.45, frontCurve: 0.35, thick: 0.06, clumps: 12 }, dhoti: 0xf2b630, shawl: 0x2a6ac0, sash: 0xd02020, necklace: true });
    const NS = human({ lion: true, skin: 0xd8984a, hair: 0x8a3a12, muzzle: 0xf6e2b8, iris: 0xffb020, glowEyes: true, seed: 2.2, crown: 'tall', crownScale: 0.7, necklace: true, armlets: true, claws: true, browW: 0.05,
      mane: 0xc8641e, maneRoot: 0xeaa858, maneTip: 0x5a1e0a, dhoti: 0x8a0e22, dhotiAccent: '#e8b040', shawl: 0xe8a020, sash: 0xe8b030, height: 2.4, dims: { muscle: 1.6, chestW: 0.2, shW: 0.23, armR: 0.055, headR: 0.15 } });
    // sky
    const skyM = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { sun: { value: V3(-0.6, 0.06, -0.8).normalize() } },
      vertexShader: `varying vec3 vD; void main(){ vD=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `uniform vec3 sun; varying vec3 vD; float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);} float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
        float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n2(p);p*=2.1;a*=.5;}return v;}
        void main(){ vec3 d=normalize(vD); float h=max(d.y,0.); vec3 top=vec3(0.28,0.3,0.62), mid=vec3(0.62,0.48,0.72), hor=vec3(1.25,0.72,0.55);
          vec3 c=mix(hor,mid,smoothstep(0.0,0.18,h)); c=mix(c,top,smoothstep(0.15,0.7,h)); float sd=max(dot(d,sun),0.); c+=vec3(1.0,0.55,0.25)*pow(sd,8.)*0.8+vec3(2.,1.2,0.6)*pow(sd,200.);
          float cl=fbm(vec2(atan(d.x,d.z)*3.,h*9.)+vec2(0.,h*4.)); float cm=smoothstep(0.52,0.72,cl)*smoothstep(0.04,0.12,h)*smoothstep(0.55,0.2,h); c=mix(c,mix(vec3(0.55,0.45,0.7),vec3(1.4,0.8,0.65),pow(sd,2.)+0.3),cm*0.8);
          gl_FragColor=vec4(c,1.); }` });
    const sky = new THREE.Mesh(new THREE.SphereGeometry(400, 48, 24), skyM); S.add(sky);
    S.fog = new THREE.FogExp2(0x9a86b0, 0.012);
    // hills (layered silhouettes)
    [[90, 0x6a6a9a, 5, 1], [140, 0x8a82b0, 9, 2], [200, 0xa698c0, 14, 3]].forEach(([R, col, hgt, sd]) => { const r = rng(sd * 11); const pts = []; for (let i = 0; i <= 120; i++) { const a = i / 120 * TAU; const y = hgt * (0.4 + 0.6 * Math.abs(Math.sin(a * 3 + r() * 0.2)) * (0.6 + 0.4 * Math.sin(a * 7 + sd))); pts.push([Math.cos(a) * R, y, Math.sin(a) * R]); }
      const g = new THREE.BufferGeometry(), P = []; for (let i = 0; i < 120; i++) { const [x0, y0, z0] = pts[i], [x1, y1, z1] = pts[i + 1]; P.push(x0, -2, z0, x1, -2, z1, x1, y1, z1, x0, -2, z0, x1, y1, z1, x0, y0, z0); } g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals();
      S.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide, fog: true }))); });
    // ground + grass
    const gt = canvasTex(512, 512, (x, w, h) => { x.fillStyle = '#8a6a3a'; x.fillRect(0, 0, w, h); const r = rng(3); for (let i = 0; i < 6000; i++) { x.fillStyle = `rgba(${120 + r() * 80},${90 + r() * 60},${40 + r() * 30},0.5)`; x.fillRect(r() * w, r() * h, 2, 6); } }); gt.repeat.set(30, 30);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({ map: gt, roughness: 0.95 })); ground.rotation.x = -PI / 2; ground.receiveShadow = true; S.add(ground);
    { const n = 26000, bg = new THREE.PlaneGeometry(0.025, 0.45, 1, 4); bg.translate(0, 0.22, 0); const p = bg.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) * (1 - y / 0.75)); p.setZ(i, y * y * 0.25); }
      const gm = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8, side: THREE.DoubleSide }); const im = new THREE.InstancedMesh(bg, gm, n); const r = rng(9), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
      for (let i = 0; i < n; i++) { const a = r() * TAU, d = 1.0 + Math.sqrt(r()) * 14; if (Math.sin(a) > 0.5 && d < 4) continue; q.setFromEuler(new THREE.Euler((r() - 0.5) * 0.4, r() * TAU, (r() - 0.5) * 0.4)); const s = 0.6 + r() * 0.9; m4.compose(V3(Math.cos(a) * d, 0, Math.sin(a) * d - 2), q, V3(s, s * (0.8 + r() * 0.6), s)); im.setMatrixAt(i, m4);
        im.setColorAt(i, c.setHSL(0.1 + r() * 0.04, 0.45 + r() * 0.2, 0.35 + r() * 0.25)); } S.add(im); }
    const sun = new THREE.DirectionalLight(0xffb27a, 3.4); sun.position.set(-30, 9, -40); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 120 }); sun.shadow.bias = -0.0005; S.add(sun);
    const fill = new THREE.DirectionalLight(0x9aa0ff, 0.9); fill.position.set(20, 10, 30); S.add(fill);
    S.add(new THREE.HemisphereLight(0xb8a8e8, 0x6a4a2a, 1.1));
    C.setEnv(d => [0.45 + d.y * 0.2, 0.38 + d.y * 0.2, 0.5 + d.y * 0.3]);
    const pose = (M, p, f) => M.apply(add(p, { face: f }), 1.2);
    const med = (M, ry, f, d = 3.2, fov = 30, side = 0.6, p = POSE.stand) => { place(M, 0, 0, ry); pose(M, p, f); const h = headPos(M); C.cam(V3(h.x + side, h.y - 0.3, h.z + d), V3(h.x, h.y - 0.45, h.z), { fov, aper: 0.006 }); C.grade({ exposure: 1.05, bloom: 0.15, bloomT: 2.5, gain: [1.02, 1.0, 1.0], lift: [0.0, 0.0, 0.03], vig: 0.25 }); };
    const cu = (M, ry, f, d = 0.9, side = 0.25) => { place(M, 0, 0, ry); pose(M, POSE.stand, f); const h = headPos(M); C.cam(V3(h.x + side, h.y + 0.02, h.z + d), V3(h.x, h.y - 0.03, h.z), { fov: 30, aper: 0.012 }); C.grade({ exposure: 1.05, bloom: 0.15, bloomT: 2.5, vig: 0.25 }); };
    const SH = {
      recap: () => med(HK, -0.5, { angry: 0.3 }), roar: () => cu(HK, -0.4, { open: 0.5, angry: 0.7 }, 1.1), every: () => med(PR, -0.4, { smile: 0.5 }, 2.2, 30, 0.4, POSE.namaste),
      pillar: () => cu(PR, -0.4, { smile: 0.4, open: 0.3 }, 0.8), yes: () => med(NS, -0.4, { glow: 0.5, angry: 0.5 }, 4.2, 30, 0.8), strike: () => cu(NS, -0.4, { open: 0.7, snarl: 0.6, angry: 1, glow: 1 }, 1.6, 0.4),
      burst: () => med(HK, -0.4, {}, 4.6, 32, 0.8, POSE.raise), door: () => med(PR, 0.6, { smile: 0.6 }, 2.4, 30, -0.4, POSE.walk(1.2)), dusk: () => med(NS, -0.3, { glow: 0.6 }, 5.4, 34, 0.8, POSE.roar),
      lap: () => med(HK, 0.5, {}, 4.6, 32, 0.8, POSE.point), nails: () => cu(HK, 0.3, { smile: 0.5 }, 1.0, -0.3), calm: () => med(PR, 0, {}, 2.2, 30, 0.5, POSE.crossleg), soft: () => cu(NS, 0.3, { smile: 0.3, close: 0.4 }, 1.7, -0.5), end: () => med(PR, -2.6, {}, 2.4), cta: () => med(HK, 2.6, {}, 4.2) };
    return C.finish({ SH });
  },
};
