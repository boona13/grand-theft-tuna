'use strict';
// Small helpers shared by every file: maths, a geometry builder that merges many
// coloured shapes into one mesh, neon sign textures, and particles.
const G = { t: 0, dt: 0, scale: 1, stats: { damage: 0, slaps: 0, poops: 0, bathed: 0, boxes: 0, cars: 0 } };
const TAU = Math.PI * 2, V3 = THREE.Vector3;
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const pick = a => a[Math.random() * a.length | 0];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
const dampAng = (a, b, k, dt) => a + angDiff(a, b) * (1 - Math.exp(-k * dt));
const dist2 = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const money = n => '$' + Math.round(n).toLocaleString('en-US');
// Each list deals every line once before repeating, so jokes don't come twice in a row.
const decks = new Map();
const deal = list => { let d = decks.get(list); if (!d || !d.length) { d = [...list].sort(() => Math.random() - .5); decks.set(list, d); } return d.pop(); };

const GEO = {
  box: new THREE.BoxGeometry(1, 1, 1).toNonIndexed(),
  _c: {},
  cyl(seg, top = 1) { return this._c['c' + seg + '_' + top] ||= new THREE.CylinderGeometry(top, 1, 1, seg).toNonIndexed(); },
  sph(seg) { return this._c['s' + seg] ||= new THREE.SphereGeometry(1, seg, Math.max(6, seg * .7 | 0)).toNonIndexed(); },
  tor(t) { return this._c['t' + t] ||= new THREE.TorusGeometry(1, t, 8, 22).toNonIndexed(); }
};
const _m = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(),
  _v = new V3(), _v2 = new V3(), _s = new V3(), _c = new THREE.Color(), _nm = new THREE.Matrix3();

class Build {
  constructor() { this.p = []; this.n = []; this.c = []; this.m = new THREE.Matrix4(); }
  at(x = 0, y = 0, z = 0, ry = 0, s = 1) { this.m.compose(_v.set(x, y, z), _q.setFromEuler(_e.set(0, ry, 0)), _s.set(s, s, s)); return this; }
  // grad darkens the lower vertices, which reads as soft ground shadow
  add(geo, col, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0, grad = 0) {
    _m.compose(_v.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(sx, sy, sz));
    _m2.multiplyMatrices(this.m, _m); _nm.getNormalMatrix(_m2); _c.set(col);
    const P = geo.attributes.position, N = geo.attributes.normal;
    for (let i = 0; i < P.count; i++) {
      _v.fromBufferAttribute(P, i); const k = 1 - grad * clamp(.5 - _v.y, 0, 1); _v.applyMatrix4(_m2);
      _v2.fromBufferAttribute(N, i).applyMatrix3(_nm).normalize();
      this.p.push(_v.x, _v.y, _v.z); this.n.push(_v2.x, _v2.y, _v2.z); this.c.push(_c.r * k, _c.g * k, _c.b * k);
    }
    return this;
  }
  box(w, h, d, col, x, y, z, o = {}) { return this.add(GEO.box, col, x, y, z, w, h, d, o.rx, o.ry, o.rz, o.grad); }
  cyl(r, h, col, x, y, z, o = {}) { return this.add(GEO.cyl(o.seg || 12, o.top ?? 1), col, x, y, z, r, h, o.rz2 || r, o.rx, o.ry, o.rz, o.grad); }
  sph(r, col, x, y, z, o = {}) { return this.add(GEO.sph(o.seg || 14), col, x, y, z, r * (o.sx || 1), r * (o.sy || 1), r * (o.sz || 1), o.rx, o.ry, o.rz, o.grad); }
  tor(r, t, col, x, y, z, o = {}) { return this.add(GEO.tor(t), col, x, y, z, r, r, r, o.rx, o.ry, o.rz); }
  geo() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.computeBoundingSphere(); return g;
  }
  mesh(mat = MAT.vc, cast = true, recv = true) { const m = new THREE.Mesh(this.geo(), mat); m.castShadow = cast; m.receiveShadow = recv; return m; }
}
const MAT = {
  vc: new THREE.MeshLambertMaterial({ vertexColors: true }),
  shiny: new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 90, specular: 0x886677 }),
  glow: new THREE.MeshBasicMaterial({ vertexColors: true })
};

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function neon(text, o = {}) {
  const { font = 'Bowlby One', color = '#fff', glow = '#ff3ea5', w = 8, h = 2, bg, sub, basic = true } = o;
  const H = 256, W = Math.round(H * w / h);
  const tex = canvasTex(W, H, c => {
    if (bg) { c.fillStyle = bg; c.beginPath(); c.roundRect(6, 6, W - 12, H - 12, 26); c.fill(); c.strokeStyle = color; c.lineWidth = 8; c.beginPath(); c.roundRect(18, 18, W - 36, H - 36, 20); c.stroke(); }
    c.textAlign = 'center'; c.textBaseline = 'middle';
    const lines = text.split('\n'), room = H * (sub ? .62 : .82); let size = room / lines.length;
    c.font = `${size}px "${font}", Impact, sans-serif`;
    const widest = Math.max(...lines.map(l => c.measureText(l).width)); if (widest > W * .88) size *= W * .88 / widest;
    c.font = `${size}px "${font}", Impact, sans-serif`;
    const top = (sub ? H * .4 : H / 2) - (lines.length - 1) * size * .5;
    for (let pass = 0; pass < 3; pass++) {
      c.shadowColor = glow; c.shadowBlur = bg ? 14 : [46, 22, 6][pass]; c.fillStyle = pass < 2 && !bg ? glow : color;
      lines.forEach((l, i) => c.fillText(l, W / 2, top + i * size));
    }
    if (sub) { let s = 46; c.font = `700 ${s}px "Barlow Condensed", sans-serif`; const m = c.measureText(sub).width; if (m > W * .86) s *= W * .86 / m; c.font = `700 ${s}px "Barlow Condensed", sans-serif`; c.shadowBlur = 8; c.fillStyle = color; c.fillText(sub, W / 2, H * .8); }
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: bg ? THREE.FrontSide : THREE.DoubleSide, depthWrite: !!bg, alphaTest: bg ? .5 : 0 }));
  if (!bg && !glow.startsWith('rgba') && Post.on) m.material.color.setScalar(1.75);
  if (bg) { const back = m.clone(); back.rotation.y = Math.PI; back.position.z = -.01; m.add(back); } // readable from behind too
  return m;
}
const softDot = canvasTex(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.35, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
function halo(color, size, op = .6) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: softDot, color, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); s.scale.set(size, size, 1); return s; }

// One pool of little cubes/puffs for every explosion, splash, feather and cloud.
const FX = {
  max: 700, list: [], i: 0,
  init(scene) {
    this.mesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshLambertMaterial({ emissive: 0xffffff, emissiveIntensity: .12 }), this.max);
    this.mesh.frustumCulled = false; this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(this.mesh);
    for (let i = 0; i < this.max; i++) { this.list.push({ life: 0, p: new V3(), v: new V3(), r: 0 }); _m.makeScale(0, 0, 0); this.mesh.setMatrixAt(i, _m); this.mesh.setColorAt(i, _c.set(0xffffff)); }
  },
  one(x, y, z, vx, vy, vz, col, size, life, grav = 18, grow = 0) {
    const i = this.i = (this.i + 1) % this.max, o = this.list[i];
    o.p.set(x, y, z); o.v.set(vx, vy, vz); o.size = size; o.life = o.full = life; o.g = grav; o.grow = grow; o.r = rnd(TAU);
    this.mesh.setColorAt(i, _c.set(col)); this.mesh.instanceColor.needsUpdate = true;
  },
  burst(p, n, cols, o = {}) {
    const { sp = 8, up = 7, size = .16, life = .8, g = 18, grow = 0, y = 0 } = o;
    for (let k = 0; k < n; k++) { const a = rnd(TAU), s = rnd(sp); this.one(p.x, p.y + y, p.z, Math.cos(a) * s, rnd(up * .3, up), Math.sin(a) * s, pick(cols), size * rnd(.5, 1.4), life * rnd(.6, 1.3), g, grow); }
  },
  update(dt) {
    let any = false;
    for (let i = 0; i < this.max; i++) {
      const o = this.list[i]; if (o.life <= 0) continue; any = true; o.life -= dt; o.v.y -= o.g * dt; o.p.addScaledVector(o.v, dt);
      if (o.p.y < .05 && o.g > 0) { o.p.y = .05; o.v.y *= -.35; o.v.x *= .7; o.v.z *= .7; }
      const k = clamp(o.life / o.full, 0, 1); let s = o.life <= 0 ? 0 : o.size * (o.grow ? (1 + (1 - k) * o.grow) * Math.min(1, k * 3) : Math.min(1, k * 2.5)); o.r += dt * 5;
      if (G.cam) s *= clamp((o.p.distanceTo(G.cam.position) - 1.2) / 5, 0, 1); // never fill the whole screen with one puff
      _m.compose(o.p, _q.setFromEuler(_e.set(o.r, o.r * .7, 0)), _s.set(s, s, s)); this.mesh.setMatrixAt(i, _m);
    }
    if (any) this.mesh.instanceMatrix.needsUpdate = true;
  }
};
