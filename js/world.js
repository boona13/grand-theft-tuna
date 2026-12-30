'use strict';
// The old town of Vice Kitty: one block with a ring road, shops, a plaza and a beach, plus sky, ocean and walls.
// The rest of the city is in town.js.
// x grows toward the sea (east), z grows toward the south, y is up.
const World = {
  solids: [], hideout: new V3(69, 0, 50), spa: new V3(-30, 0, 16), fish: new V3(20, 0, -14.5),
  // walls are kept in squares of 16 metres, so nobody has to look at the walls of the whole city
  cells: new Map(), none: [],
  solid(x0, x1, z0, z1, top = 30, extra) { const s = { x0, x1, z0, z1, top, ...extra }; this.solids.push(s); for (let i = Math.floor((x0 - 2.4) / 16); i <= Math.floor((x1 + 2.4) / 16); i++) for (let j = Math.floor((z0 - 2.4) / 16); j <= Math.floor((z1 + 2.4) / 16); j++) { const k = i * 4096 + j, c = this.cells.get(k); c ? c.push(s) : this.cells.set(k, [s]); } return s; },
  near(x, z) { return this.cells.get(Math.floor(x / 16) * 4096 + Math.floor(z / 16)) || this.none; },
  // nothing taller than top between two places?
  open(ax, az, bx, bz, pad = .5, top = 1.2) { const l = Math.hypot(bx - ax, bz - az), n = Math.ceil(l / .9); for (let i = 1; i < n - 1; i++) { const u = lerp(ax, bx, i / n), v = lerp(az, bz, i / n); for (const s of this.near(u, v)) if (s.top > top && !s.thin && u > s.x0 - pad && u < s.x1 + pad && v > s.z0 - pad && v < s.z1 + pad) return false; } return true; },
  free(x, z, pad = 1) { return !this.near(x, z).some(s => x > s.x0 - pad && x < s.x1 + pad && z > s.z0 - pad && z < s.z1 + pad); },
  // the island: how far anybody can go, and where the water starts
  lim: { x0: -511, x1: 87, z: 539 }, wet: (x, z) => x > 86.5 || x < -513.5 || Math.abs(z) > 541.5,
  // Push a circle out of walls; returns the height of the floor under it.
  resolve(p, r, step = .7) {
    let floor = 0; p.hit = null;
    for (const s of this.near(p.x, p.z)) {
      if ((s.thin && r > 1.1) || p.x <= s.x0 - r || p.x >= s.x1 + r || p.z <= s.z0 - r || p.z >= s.z1 + r) continue;
      if (p.y >= s.top - step) { if (p.x > s.x0 - r * .5 && p.x < s.x1 + r * .5 && p.z > s.z0 - r * .5 && p.z < s.z1 + r * .5) floor = Math.max(floor, s.top); continue; }
      const a = p.x - (s.x0 - r), b = s.x1 + r - p.x, c = p.z - (s.z0 - r), d = s.z1 + r - p.z, m = Math.min(a, b, c, d);
      if (m === a) { p.x = s.x0 - r; p.hit = { x: -1, z: 0 }; } else if (m === b) { p.x = s.x1 + r; p.hit = { x: 1, z: 0 }; } else if (m === c) { p.z = s.z0 - r; p.hit = { x: 0, z: -1 }; } else { p.z = s.z1 + r; p.hit = { x: 0, z: 1 }; }
    }
    return floor;
  },
  build(scene) {
    this.scene = scene; const B = new Build(), W = new Build(), L = new Build(); this.B = B; this.W = W; this.L = L; const S = this.S = {}; for (const k in GROUND) S[k] = new Build(); this.F = new Leaves();
    this.sky(scene); this.ocean(scene); this.ground(B); this.block(B); this.outer(B); this.plaza(B); this.beach(B); this.street(B); Town.build(scene);
    B.at(); scene.add(B.mesh()); const w = W.mesh(glassMat(), false, false); scene.add(w); scene.add(L.mesh(MAT.glow, false, false)); for (const k in S) scene.add(S[k].mesh(GROUND[k](), false, true)); scene.add(this.F.mesh());
  },
  sky(scene) {
    const m = this.skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { mood: { value: 0 }, t: { value: 0 } },
      vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 d;uniform float mood,t;
      float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){vec3 v=normalize(d);float y=v.y;
      vec3 c=mix(vec3(1.,.78,.42),vec3(1.,.45,.42),smoothstep(-.02,.13,y));c=mix(c,vec3(.86,.27,.58),smoothstep(.08,.3,y));c=mix(c,vec3(.36,.16,.55),smoothstep(.26,.6,y));c=mix(c,vec3(.12,.08,.32),smoothstep(.55,1.,y));
      vec3 s=normalize(vec3(1.,.17,.05));float a=acos(clamp(dot(v,s),-1.,1.));c+=vec3(1.,.5,.2)*.5*exp(-a*3.2);
      float band=step(.0,sin((y-.17)*150.)+1.35-smoothstep(.17,.03,y)*1.9);float disc=smoothstep(.142,.138,a);c=mix(c,mix(vec3(1.,.34,.5),vec3(1.,.93,.5),smoothstep(.04,.3,y)),disc*band);
      vec2 q=v.xz/(max(y,.02)+.25);float cl=n(q*2.+t*.01)*.6+n(q*5.-t*.013)*.4;cl=smoothstep(.55,.85,cl)*smoothstep(.03,.2,y)*smoothstep(.9,.35,y);c=mix(c,vec3(1.,.66,.62),cl*.55*(1.-disc));
      c+=step(.9975,h(floor(v.xz/(abs(y)+.3)*160.)))*smoothstep(.45,.85,y)*.8;
      c=mix(c,c*vec3(.28,.3,.42),mood);gl_FragColor=vec4(pow(c,vec3(2.2)),1.);
      #include <colorspace_fragment>
      }`
    });
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(600, 32, 20), m); this.dome.renderOrder = -10; this.dome.frustumCulled = false; scene.add(this.dome);
  },
  ocean(scene) {
    const m = this.seaMat = new THREE.ShaderMaterial({
      uniforms: { t: { value: 0 }, eye: { value: new V3() } },
      vertexShader: 'varying vec3 w;uniform float t;void main(){vec4 p=modelMatrix*vec4(position,1.);float k=smoothstep(84.,100.,p.x);p.y+=mix(-3.,0.,smoothstep(-1.,3.,max(p.x-83.,max(-510.-p.x,abs(p.z)-538.))));p.y+=(sin(p.x*.22+t*1.3)+sin(p.z*.17+t))*.28*k;w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
      fragmentShader: `varying vec3 w;uniform float t;uniform vec3 eye;
      void main(){vec3 v=normalize(eye-w);float d=length(eye-w);vec2 p=w.xz;vec3 n=normalize(vec3(sin(p.x*.9+t*1.7)+sin(p.y*1.3-t)+.6*sin(p.x*2.7+p.y*1.9+t*2.),9.,sin(p.y*.8+t*1.4)+.7*sin(p.x*1.7-p.y*2.1+t*1.8)));
      vec3 r=reflect(-v,n);vec3 c=mix(vec3(.05,.42,.5),vec3(.42,.2,.5),clamp(d/220.,0.,1.));c=mix(c,vec3(1.,.55,.45),pow(1.-max(dot(n,v),0.),4.)*.75);
      c+=vec3(1.,.72,.4)*pow(max(dot(r,normalize(vec3(1.,.17,.05))),0.),60.)*1.5;
      float sh=max(p.x-85.,max(-513.-p.x,abs(p.y)-541.));float f=sin(sh*1.1-t*1.2+sin((p.x+p.y)*.35)*1.6);c=mix(c,vec3(1.,.96,.92),smoothstep(.75,.95,f)*smoothstep(12.,0.,sh)*.85);
      c=mix(c,vec3(1.,.62,.45),smoothstep(150.,520.,d));gl_FragColor=vec4(pow(c,vec3(2.2)),1.);
      #include <colorspace_fragment>
      }`
    });
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(520, 1100, 100, 60).rotateX(-Math.PI / 2), m); sea.position.set(343, .02, 0); scene.add(sea); [[-1010, 0, 1000, 2400], [90, -1040, 1300, 1000], [90, 1040, 1300, 1000]].forEach(([x, z, w, d], i) => { const s = new THREE.Mesh(new THREE.PlaneGeometry(w, d, i ? 40 : 1, 1).rotateX(-Math.PI / 2), m); s.position.set(x, -.02 - i * .005, z); scene.add(s); });
  },
  ground(B) {
    const S = this.S, flat = (x0, x1, z0, z1, col, y, k) => { const nx = Math.ceil((x1 - x0) / 40), nz = Math.ceil((z1 - z0) / 40), w = (x1 - x0) / nx, d = (z1 - z0) / nz; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) S[k].box(w, .1, d, col, x0 + w * (i + .5), y - .05, z0 + d * (j + .5)); };
    flat(-32, 32, -52, 52, '#f0cdbd', .03, 'pave'); flat(-26, 26, -48, 48, '#d9b1a9', .04, 'pave');
    // pink and teal tiles along the promenade
    for (let z = -533; z < 534; z += 4) for (let i = 0; i < 2; i++) S.pave.box(2, .02, 2, i ? '#ff9fb8' : '#8fdcd2', 46 + i * 2, .042, z + (i ? 2 : 0));
    for (let z = -50; z < 52; z += 6) { S.road.box(.3, .02, 3, '#ffe9a8', 38, .012, z); S.road.box(.3, .02, 3, '#ffe9a8', -38, .012, z); }
    for (let x = -30; x < 32; x += 6) { S.road.box(3, .02, .3, '#ffe9a8', x, .012, 58); S.road.box(3, .02, .3, '#ffe9a8', x, .012, -58); }
    const zebra = (x, z, alongX) => { for (let i = -4; i <= 4; i++) alongX ? S.road.box(.75, .02, 4, '#fff4ea', x + i * 1.3, .014, z) : S.road.box(4, .02, .75, '#fff4ea', x, .014, z + i * 1.3); };
    zebra(38, 0, true); zebra(-38, 0, true); zebra(0, 58, false); zebra(0, -58, false);
    [[36, -12], [40, 26], [-36, 30], [-40, -20], [-14, 56], [18, -60], [36, 40]].forEach(([x, z]) => { B.cyl(.62, .03, '#3a3348', x, .012, z, { seg: 18 }); B.cyl(.5, .032, '#5a5068', x, .014, z, { seg: 18 }); B.box(.7, .034, .07, '#3a3348', x, .016, z - .16); B.box(.7, .034, .07, '#3a3348', x, .016, z + .16); });
    // kerbs
    [[32, 52]].forEach(([x, z]) => { const c = '#fff0e4'; B.box(.3, .12, z * 2, c, x, .03, 0); B.box(.3, .12, z * 2, c, -x, .03, 0); B.box(x * 2, .12, .3, c, 0, .03, z); B.box(x * 2, .12, .3, c, 0, .03, -z); });
    this.solid(49.7, 50.2, -69, -50, .7); this.solid(49.7, 50.2, -44, -6, .7); this.solid(49.7, 50.2, 6, 44, .7); this.solid(49.7, 50.2, 50, 69, .7);
    [[-59.5, 19], [-25, 38], [25, 38], [59.5, 19]].forEach(([z, l]) => { B.box(.5, .7, l, '#fff3e6', 49.95, .35, z, { grad: .25 }); B.box(.7, .12, l, '#ff8fb0', 49.95, .74, z); });
  },
  // An Art Deco building. Local +z is the street side.
  deco(o) {
    const { x, z, ry = 0, w, d, h, col, trim = '#fff3e6', fin = '#ff8fb0', shop = true, sign, sub, signCol = '#fff', glow = '#ff3ea5', awning, hollow } = o, { B, W, L } = this, all = b => b.at(x, 0, z, ry);
    [B, W, L].forEach(all); const base = 5;
    if (hollow) { // a shop you can walk into
      B.box(w, h - base, d, col, 0, base + (h - base) / 2, -d / 2, { grad: .12 }); B.box(w, base, .4, col, 0, base / 2, -d + .2); [-1, 1].forEach(s => B.box(.4, base, d, col, s * (w / 2 - .2), base / 2, -d / 2)); B.box(w - .8, .05, d, '#cfe9ee', 0, .07, -d / 2);
    } else B.box(w, h, d, col, 0, h / 2, -d / 2, { grad: .3 });
    if (shop && !hollow) {
      W.box(w * .3, 3.1, .12, '#355a7d', -w * .28, 2, .04); W.box(w * .3, 3.1, .12, '#355a7d', w * .28, 2, .04); L.box(w * .28, .5, .14, '#ffae45', -w * .28, 3.1, .05); L.box(w * .28, .5, .14, '#ffae45', w * .28, 3.1, .05);
      B.box(w * .17, 3.6, .3, trim, 0, 1.8, 0); W.box(w * .12, 3.2, .34, '#243c58', 0, 1.6, .03);
    }
    if (shop) { B.box(w * .98, .35, 2.1, awning || fin, 0, 4.5, .9); B.box(w * .98, .12, 2.2, trim, 0, 4.3, .95); }
    const cols = Math.max(2, Math.floor(w / 3.4)), rows = Math.max(0, Math.floor((h - 7.6) / 3.3)), gap = w / cols;
    for (let r = 0; r < rows; r++) {
      const y = 8.6 + r * 3.3; B.box(w * .96, .16, .55, trim, 0, y + 1.15, .2);
      for (let c = 0; c < cols; c++) { const lit = Math.random() < .3, wx = -w / 2 + gap * (c + .5); if (Math.abs(wx) < .9 && w > 8) continue; (lit ? L : W).box(gap * .58, 1.75, .16, lit ? pick(['#ffc56e', '#ff9d7a', '#ffe3a0']) : pick(['#3b6a90', '#345a86', '#4a5f98']), wx, y, .03); B.box(gap * .68, .14, .3, trim, wx, y - .98, .1); }
    }
    B.box(w + .5, .5, d + .5, trim, 0, h, -d / 2);
    if (rows > 0) { B.box(1.1, h - 4.6, .7, fin, 0, 4.6 + (h - 4.6) / 2, .2); B.box(w * .5, 1, d * .7, col, 0, h + .7, -d / 2); B.box(w * .28, 1.7, d * .5, trim, 0, h + 1.4, -d * .4); B.box(1.1, 3.4, .7, fin, 0, h + 1.6, .2); }
    [B, W, L].forEach(b => b.at());
    if (sign) { const sw = Math.min(w * .96, 13), m = neon(sign, { w: sw, h: sw / 4.4, sub, color: signCol, glow }); const y = o.signY ?? (rows > 0 ? 6.3 : h - 1.4), f = .75; m.position.set(x + Math.sin(ry) * f, y, z + Math.cos(ry) * f); m.rotation.y = ry; this.scene.add(m); }
    if (!o.ghost) {
      const c = Math.cos(ry), s = Math.sin(ry), rect = (lx0, lx1, lz0, lz1, top) => { const P = [[lx0, lz0], [lx1, lz1]].map(([a, b]) => [x + a * c + b * s, z - a * s + b * c]); this.solid(Math.min(P[0][0], P[1][0]), Math.max(P[0][0], P[1][0]), Math.min(P[0][1], P[1][1]), Math.max(P[0][1], P[1][1]), top); };
      if (hollow) { rect(-w / 2, -w / 2 + .5, -d, 0, base); rect(w / 2 - .5, w / 2, -d, 0, base); rect(-w / 2, w / 2, -d, -d + .5, base); this.roof = { x0: x - d, x1: x, z0: z - w / 2, z1: z + w / 2, y: base, top: h }; } else rect(-w / 2, w / 2, -d, 0, h);
    }
  },
  block(B) {
    const E = Math.PI / 2, Wt = -Math.PI / 2, e = (z0, z1, o) => this.deco({ x: 26, z: (z0 + z1) / 2, w: z1 - z0, d: 15, ry: E, ...o }), w = (z0, z1, o) => this.deco({ x: -26, z: (z0 + z1) / 2, w: z1 - z0, d: 15, ry: Wt, ...o });
    e(-48, -35, { h: 7.5, col: '#ff7d6b', fin: '#ffd23f', sign: "CLUCKY'S", sub: "Nuggets. Please don't ask.", glow: '#ffb300', signCol: '#fff6c9' });
    e(-34.5, -21.5, { h: 14.5, col: '#9fe3cf', fin: '#ff8fb0', sign: 'CAT-PUCCINO', sub: 'Oat milk $9. Cow milk by prescription.', glow: '#ff4fa0' });
    e(-21, -9, { h: 11.5, col: '#8fd6ea', fin: '#2d6fb3', hollow: true, sign: 'FISHY BUSINESS', sub: 'Fresh fish. Fresher lies.', glow: '#1aa7ff', signY: 7.4 });
    e(9, 23, { h: 28, col: '#ffb3d1', fin: '#fff3e6', trim: '#fff', sign: 'HOTEL CATALINA', sub: 'Color TV. Black and white cats.', glow: '#ff2f92' });
    e(23.5, 36, { h: 18, col: '#6b4aa0', trim: '#ffb3f3', fin: '#22e0d0', sign: 'PURRGATORY', sub: 'Nightclub. Open 3 AM to 3:15 AM.', glow: '#c13bff' });
    e(36.5, 48, { h: 9, col: '#d9a066', trim: '#fff0d8', fin: '#a86b32', sign: 'JUST BOXES', sub: 'We sell boxes. Just boxes.', glow: '#ff8a1f' });
    w(-48, -33, { h: 16, col: '#ffe08a', fin: '#e2574c', sign: 'BETTER CALL PAW', sub: 'Attorney at claw', glow: '#ff4b2e' });
    w(-32.5, -20, { h: 12, col: '#77727f', trim: '#4d4957', fin: '#3b3745', sign: 'THE VET', sub: 'We know what you ate.', glow: '#ff1a1a', signCol: '#ffd9d9' });
    w(-19.5, -9, { h: 20, col: '#c9b1f2', fin: '#ffd23f', sign: 'FIRST BANK OF TUNA', sub: 'Not insured. Not even a little.', glow: '#8a5bff' });
    w(9, 23, { h: 10, col: '#ffc9e0', fin: '#6fd3e0', sign: 'PET SPA', sub: 'Nobody leaves dry.', glow: '#23b7ff' });
    w(23.5, 35, { h: 17, col: '#a8e0a0', fin: '#2f8f5b', sign: 'GATOR & SONS', sub: 'Used cars. Used gators.', glow: '#1fdc7a' });
    w(35.5, 48, { h: 13, col: '#ffb58f', fin: '#7c5cff', sign: 'NAP BANK', sub: 'Deposit yourself.', glow: '#ff7a3d' });
    // The fish shop: ice counter, crates, and the pedestal for The Big Tuna
    const x = 16.6, z = -15; B.box(3, 1.1, 8.4, '#e8f7fb', x - 1, .55, z); B.box(3.2, .2, 8.6, '#2d6fb3', x - 1, 1.12, z); B.box(2.6, .25, 8, '#ffffff', x - 1, 1.3, z); this.solid(14.1, 17.2, z - 4.2, z + 4.2, 1.2);
    for (let i = 0; i < 6; i++) B.sph(.42, pick(['#ff8a7a', '#8fb8d8', '#ffc27a']), x - 1 + rnd(-.8, .8), 1.5, z - 3.4 + i * 1.35, { sx: 1.8, sy: .5, sz: .7, ry: rnd(3) });
    // storm cloud that lives above the Vet
    const c = new Build(); for (let i = 0; i < 9; i++) c.sph(rnd(2, 3.6), pick(['#4a4458', '#3a3547', '#5a5468']), rnd(-5, 5), rnd(-.8, 1.2), rnd(-3, 3), { sy: .6, seg: 10 }); this.cloud = c.mesh(MAT.vc, true, false); this.cloud.position.set(-30, 19, -26); this.scene.add(this.cloud);
    this.bolt = new THREE.PointLight(0xc9d4ff, 0, 60, 1.2); this.bolt.position.set(-32, 16, -26); this.scene.add(this.bolt);
    // alley furniture
    B.box(5, 2.4, 2.4, '#3f8f7a', -8, 1.2, 30, { grad: .3 }); B.box(5.2, .25, 2.6, '#2b6b5b', -8, 2.45, 30, { rz: .05 }); this.solid(-10.5, -5.5, 28.8, 31.2, 2.4);
    B.box(5, 2.4, 2.4, '#d0567d', 8, 1.2, -28, { grad: .3 }); B.box(5.2, .25, 2.6, '#a33a5e', 8, 2.45, -28, { rz: -.05 }); this.solid(5.5, 10.5, -29.2, -26.8, 2.4);
    // drive-thru arch and menu board
    [32.8, 43.6].forEach(px => { B.box(.6, 8, .6, '#ffd23f', px, 4, -41, { grad: .2 }); this.solid(px - .3, px + .3, -41.3, -40.7, 8); }); B.box(11.6, .8, 1, '#e2574c', 38.2, 8.2, -41);
    const arch = neon('DRIVE-THRU', { w: 10, h: 2.1, bg: '#7a1230', color: '#ffe98a', glow: '#ff9a00' }); arch.position.set(38.2, 6.9, -41); this.scene.add(arch);
    B.box(.4, 2.4, .4, '#6b4a3a', 30.8, 1.2, -38.5); B.box(.35, 2.6, 3.2, '#4b2a2a', 30.8, 3.2, -38.5); this.solid(30.5, 31.1, -40.1, -36.9, 4.5);
    const menu = neon('20 NUGGETS $84\n1 NUGGET $83\nTIP: MANDATORY', { w: 3, h: 2.4, bg: '#2b1620', color: '#ffe9b0', glow: '#ff9a00' }); menu.position.set(31.02, 3.2, -38.5); menu.rotation.y = E; this.scene.add(menu);
  },
  outer(B) {
    const bb = (text, sub, x, z, ry, bg, c) => { const m = neon(text, { w: 13, h: 5.2, sub, bg, color: c, glow: 'rgba(0,0,0,.35)' }); m.position.set(x, 9.4, z); m.rotation.y = ry; this.scene.add(m); [-4, 4].forEach(o => B.cyl(.22, 7, '#7a5a78', x + Math.cos(ry) * o, 3.5, z - Math.sin(ry) * o)); B.box(13.4, 5.6, .3, '#fff3e6', x - Math.sin(ry) * .25, 9.4, z - Math.cos(ry) * .25, { ry }); return m; };
    bb('RE-ELECT\nMAYOR RICH', 'He does not wear a toupee.', 60, -62, .45, '#1f4fa3', '#ffffff'); bb("HAVE YOU SEEN\nGRANDPA?", 'He is dust. He answers to Kevin.', 60, 62, Math.PI - .45, '#ffd23f', '#4b1d3f');
  },
  palm(B, x, z, h = 8, lean = rnd(-.12, .12)) {
    let px = x, py = 0; const n = 11; for (let i = 0; i < n; i++) { const t = i / n, r = .34 - t * .15 + (i ? 0 : .1); B.cyl(r, h / n + .06, i % 2 ? '#b98261' : '#a87053', px, py + h / n / 2, z, { rz: -lean * t * 3, seg: 9, top: 1.16 }); px += Math.sin(lean * t * 3) * h / n; py += h / n; }
    B.sph(.34, '#8f9a4e', px, py + .05, z, { sy: 1.25, seg: 9 }); const m = 12, off = rnd(TAU); for (let i = 0; i < m; i++) this.F.frond(px, py + .25, z, off + i / m * TAU + rnd(-.12, .12), rnd(3.1, 3.9), i % 3 ? .42 : .8, i % 3 ? 1.15 : .85, pick(['#1f8a57', '#2a9d63', '#187a55'])); for (let i = 0; i < 4; i++) this.F.frond(px, py - .05, z, off + .4 + i * 1.6, 2.1, -.5, .9, '#b98a4a');
    for (let i = 0; i < 4; i++) B.sph(.23, '#7a4a2f', px + Math.cos(i * 1.7) * .36, py - .18, z + Math.sin(i * 1.7) * .36, { seg: 9 });
    this.solid(x - .35, x + .35, z - .35, z + .35, h);
  },
  plaza(B) {
    this.S.grass.box(46, .06, 14, '#7cc98a', 0, .06, 0); this.S.pave.box(46, .03, 3, '#f7dcc8', 0, .1, 0); this.S.pave.cyl(4.6, .08, '#f7dcc8', 0, .1, 0, { seg: 40 });
    for (let i = 0; i < 620; i++) { const x = rnd(-22.6, 22.6), z = rnd(-6.7, 6.7); if (Math.abs(z) < 1.8 || Math.hypot(x, z) < 5 || (x > 12 && x < 18 && z > 1)) continue; const c = pick(['#3fae6a', '#57c07a', '#2f9a5c']); for (let k = 0; k < 4; k++) this.F.blade(x + rnd(-.1, .1), .08, z + rnd(-.1, .1), rnd(TAU), rnd(.16, .38), c); if (i % 9 === 0) { const h = rnd(.28, .4), f = pick(['#ffffff', '#ffd23f', '#ff8fc0', '#c99bff']); B.cyl(.015, h, '#3fae6a', x, .08 + h / 2, z, { seg: 4 }); for (let k = 0; k < 5; k++) B.sph(.05, f, x + Math.cos(k * 1.257) * .06, .08 + h, z + Math.sin(k * 1.257) * .06, { sy: .5, seg: 5 }); B.sph(.035, '#ff9d2f', x, .1 + h, z, { seg: 5 }); } } this.solid(-1.6, 1.6, -1.6, 1.6, 2.2);
    B.cyl(2, .5, '#cbbccb', 0, .3, 0, { seg: 20 }); B.cyl(1.5, 1.7, '#e3d6e0', 0, 1.3, 0, { seg: 20, grad: .3 });
    // General Broom, hero of the Pigeon War
    const c = '#6fae9e'; B.box(.45, 1.5, .45, c, -.32, 2.9, 0); B.box(.45, 1.5, .45, c, .32, 2.9, 0); B.cyl(.72, 1.7, c, 0, 4.4, 0, { top: .8 }); B.sph(.52, c, 0, 5.75, 0); B.cyl(.75, .16, c, 0, 6.1, 0); B.cyl(.5, .5, c, 0, 6.35, 0); B.cyl(.16, 1.5, c, .95, 5.2, .2, { rz: -.7 }); B.cyl(.07, 4.4, '#8a6a4a', 1.5, 5.3, .35); B.cyl(.45, .9, '#d9b45a', 1.5, 7.6, .35, { top: .5 }); this.statue = new V3(0, 5.9, 0);
    const pl = neon('GENERAL BROOM', { w: 2.6, h: .8, sub: 'Hero of the Pigeon War', bg: '#5b4637', color: '#ffe9b0', glow: '#000' }); pl.position.set(1.9, 1.4, 0); pl.rotation.y = Math.PI / 2; this.scene.add(pl);
    // the mayor's little stage
    B.box(5, .7, 4, '#a8643f', 15, .4, 3.4, { grad: .3 }); B.box(5.2, .12, 4.2, '#e2574c', 15, .78, 3.4); this.solid(12.5, 17.5, 1.4, 5.4, .8); B.box(1.1, 1.7, .8, '#7a4327', 16.6, 1.6, 3.4); B.box(.1, .7, 1, '#1f4fa3', 17.2, 1.9, 3.4);
    const ban = neon('A CLEAN CITY!', { w: 6, h: 1.4, bg: '#1f4fa3', color: '#fff', glow: 'rgba(0,0,0,.3)' }); ban.position.set(12.6, 4.4, 3.4); ban.rotation.y = Math.PI / 2; this.scene.add(ban); [-2.8, 2.8].forEach(o => B.cyl(.09, 5, '#fff3e6', 12.6, 2.5, 3.4 + o));
    [[-20, -5], [-20, 5], [-8, -5.4], [-8, 5.4], [8, -5.6], [22, -5]].forEach(([x, z]) => this.palm(B, x, z, rnd(6.5, 8.5)));
    [[-14, -2.6], [-14, 2.6], [6, -2.8]].forEach(([x, z]) => { B.box(3, .2, .9, '#a8643f', x, .75, z); B.box(3, .7, .14, '#a8643f', x, 1.2, z + Math.sign(z) * .45); [-1.2, 1.2].forEach(o => B.box(.16, .7, .8, '#5b4358', x + o, .36, z)); this.solid(x - 1.5, x + 1.5, z - .5, z + .5, .85); });
  },
  beach(B) {
    for (let z = -64; z <= 64; z += 10.6) if (Math.abs(z) > 5) this.palm(B, 47.6, z, rnd(8, 10.5));
    [[56, -38], [59, 22], [62, -20], [53, 31]].forEach(([x, z]) => this.palm(B, x, z, rnd(6, 8), .3));
    // lifeguard tower
    const x = 72, z = -8; [[-1.4, -1.4], [1.4, -1.4], [-1.4, 1.4], [1.4, 1.4]].forEach(([a, b]) => B.box(.25, 3, .25, '#fff3e6', x + a, 1.5, z + b)); B.box(4.4, .3, 4.4, '#ff8fb0', x, 3, z); B.box(3.2, 2.4, 3, '#6fd3e0', x, 4.3, z, { grad: .2 }); B.box(4.2, .3, 4, '#ffd23f', x, 5.7, z, { rz: .08 }); B.box(.6, .2, 4, '#fff3e6', x - 3, 1.5, z, { rz: .75 }); this.solid(x - 2.2, x + 2.2, z - 2.2, z + 2.2, 3.1);
    const lg = neon('NO DOGS', { w: 2.6, h: .9, sub: 'Cats: we cannot stop you', bg: '#e2574c', color: '#fff', glow: '#000' }); lg.position.set(x - 1.65, 4.5, z); lg.rotation.y = -Math.PI / 2; this.scene.add(lg);
    // the hideout: a cardboard castle
    const h = this.hideout, k = ['#d9a066', '#c98d52', '#e3b27c'], t = '#a86b32'; const wall = (x, z, w, d, hh) => { B.box(w, hh, d, pick(k), h.x + x, hh / 2, h.z + z, { grad: .2 }); B.box(w + .06, .22, d + .06, t, h.x + x, hh * .5, h.z + z); this.solid(h.x + x - w / 2, h.x + x + w / 2, h.z + z - d / 2, h.z + z + d / 2, hh); };
    wall(5, -4, 3, 3, 4.2); wall(5, 4, 3, 3, 4.2); wall(5.4, 0, 1.6, 5, 2.8); wall(0, 5, 7, 1.2, 2.2); wall(0, -5, 7, 1.2, 2.2); [-4, 4].forEach(s => { B.box(2, 1.6, 2, k[2], h.x + 5, 5, h.z + s); B.cyl(1.7, 1.6, '#ff5f9e', h.x + 5, 6.6, h.z + s, { top: 0, seg: 4, ry: Math.PI / 4 }); });
    const hs = neon('NOT A HIDEOUT', { w: 6, h: 1.5, color: '#fff4c4', glow: '#ff8a1f' }); hs.position.set(h.x + 4.3, 3.7, h.z); hs.rotation.y = -Math.PI / 2; this.scene.add(hs);
    for (let i = 0; i <= 12; i++) { const a = i / 12; this.L.sph(.13, pick(['#ffe07a', '#ff9dc4', '#8ff0e0']), h.x + 4 - Math.sin(a * Math.PI) * 6, 4.4 - Math.sin(a * Math.PI) * .9, h.z - 4 + a * 8, { seg: 6 }); }
    // wedding arch
    const wx = 63, wz = 8; [-1.6, 1.6].forEach(o => B.cyl(.14, 4, '#fff', wx + 3.2, 2, wz + o)); B.box(.4, .3, 4, '#fff', wx + 3.2, 4, wz); for (let i = 0; i < 16; i++) B.sph(.3, pick(['#ff8fb0', '#fff', '#ffd1e0']), wx + 3.1 + rnd(-.2, .2), 4 + rnd(-.3, .4), wz - 2 + i * .27, { seg: 7 });
  },
  street(B) {
    const lamp = (x, z, d) => { B.cyl(.12, 6, '#fff3e6', x, 3, z, { seg: 8 }); B.box(1.6, .14, .14, '#fff3e6', x + d * .8, 6, z); this.L.sph(.34, '#ffe7ae', x + d * 1.6, 5.8, z, { seg: 10 }); this.solid(x - .15, x + .15, z - .15, z + .15, 6); const g = halo(0xffc06a, 3.4, .5); g.position.set(x + d * 1.6, 5.8, z); this.scene.add(g); };
    for (let z = -42; z <= 42; z += 21) { lamp(45, z + 3, -1); lamp(-45, z + 3, 1); } for (let x = -30; x <= 30; x += 20) { lamp(x, -65, 0); lamp(x, 65, 0); }
    // stunt ramps on the west and south road
    this.ramps = [{ x: -38, z: 22, ry: 0 }, { x: 12, z: 58, ry: Math.PI / 2 }, { x: 66, z: -30, ry: Math.PI / 2, beach: true }];
    this.rampMesh = L => { const B = new Build(); L.forEach(r => { for (let i = 0; i < 6; i++) { B.at(r.x, 0, r.z, r.ry); B.box(5, .14, 1.02, i % 2 ? '#ffd23f' : '#ff5f9e', 0, .22 + i * .32, -2.5 + i, { rx: -.31 }); B.at(); } B.at(r.x, 0, r.z, r.ry); [-2.2, 2.2].forEach(s => B.box(.3, 2, .3, '#7a5a78', s, 1, 2.6)); B.at(); }); this.scene.add(B.mesh()); }; this.rampMesh(this.ramps);
    const st = neon('BAD IDEA', { w: 4, h: 1.2, bg: '#ff5f9e', color: '#fff', glow: '#000' }); st.position.set(-34.4, 3.2, 22); st.rotation.y = Math.PI * .5; this.scene.add(st); B.cyl(.1, 3, '#fff3e6', -34.45, 1.5, 22);
  },
  update(dt, eye) {
    this.skyMat.uniforms.t.value = this.seaMat.uniforms.t.value = Wind.value = G.t; this.seaMat.uniforms.eye.value.copy(eye); this.dome.position.set(eye.x, 0, eye.z);
    this.cloud.position.y = 19 + Math.sin(G.t * .7) * .4; this.nextBolt = (this.nextBolt ?? 4) - dt; if (this.nextBolt < 0) { this.nextBolt = rnd(5, 13); this.bolt.intensity = 900; } this.bolt.intensity = this.bolt.intensity * Math.exp(-dt * 9) * (Math.random() < .1 ? 1.4 : 1); if (this.bolt.intensity < .5) this.bolt.intensity = 0;
  }
};
