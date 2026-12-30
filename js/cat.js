'use strict';
// Don Whiskers. His body is one skin around a spine that really bends, his legs have knees and
// elbows that reach for the ground, and his belly hangs on a spring. It has its own opinions.

// a soft bright edge, so fur looks like fur
const fuzz = (m, k = .5) => { m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `outgoingLight += (outgoingLight * 1.5 + diffuseColor.rgb * .12 + vec3(.03, .015, .025)) * pow(1. - saturate(dot(normalize(vViewPosition), normal)), 2.6) * ${k.toFixed(2)};\n#include <opaque_fragment>`); }; m.customProgramCacheKey = () => 'fuzz' + k.toFixed(2); return m; };
const ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const table = (T, t) => { const x = clamp(t, 0, 1) * (T.length - 1), i = Math.min(T.length - 2, x | 0); return lerp(T[i], T[i + 1], x - i); };

// A tube of n rings with m corners. Somebody else says where the points go, every frame.
class Skin {
  constructor(n, m, mat, uv) {
    const c = this.c = m + 1, g = this.geo = new THREE.BufferGeometry(), ix = []; this.n = n; this.m = m; this.loop = true;
    this.P = new Float32Array(n * c * 3); this.N = new Float32Array(n * c * 3); const U = new Float32Array(n * c * 2);
    for (let i = 0; i < n; i++) for (let j = 0; j < c; j++) { const [u, v] = uv ? uv(i / (n - 1), j / m) : [j / m, i / (n - 1)]; U[(i * c + j) * 2] = u; U[(i * c + j) * 2 + 1] = v; if (i < n - 1 && j < m) { const a = i * c + j; ix.push(a, a + c, a + 1, a + 1, a + c, a + c + 1); } }
    g.setAttribute('position', new THREE.BufferAttribute(this.P, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('normal', new THREE.BufferAttribute(this.N, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.setIndex(ix);
    this.mesh = new THREE.Mesh(g, mat); this.mesh.castShadow = this.mesh.receiveShadow = true; this.mesh.frustumCulled = false;
  }
  put(i, j, v) { const k = (i * this.c + j) * 3; this.P[k] = v.x; this.P[k + 1] = v.y; this.P[k + 2] = v.z; }
  done() {
    const { P, N, n, m, c } = this;
    for (let i = 0; i < n; i++) for (let j = 0; j < c; j++) {
      const a = (Math.min(n - 1, i + 1) * c + j) * 3, b = (Math.max(0, i - 1) * c + j) * 3, l = this.loop, d = (i * c + (j < m ? j + 1 : l ? 1 : m)) * 3, e = (i * c + (j > 0 ? j - 1 : l ? m - 1 : 0)) * 3, k = (i * c + j) * 3;
      const ax = P[a] - P[b], ay = P[a + 1] - P[b + 1], az = P[a + 2] - P[b + 2], bx = P[d] - P[e], by = P[d + 1] - P[e + 1], bz = P[d + 2] - P[e + 2];
      const x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx, q = 1 / (Math.hypot(x, y, z) || 1); N[k] = x * q; N[k + 1] = y * q; N[k + 2] = z * q;
    }
    this.geo.attributes.position.needsUpdate = this.geo.attributes.normal.needsUpdate = true;
  }
}

// An arm or a leg: shoulder, elbow, wrist, and a smooth skin around all three.
const _a = new V3(), _b = new V3(), _k = new V3(), _t = new V3(), _r = new V3(), _u = new V3(), _o = new V3(), _mx = new THREE.Matrix4();
class Limb {
  constructor(rad, mat, sleeve) { this.rad = rad; this.skin = new Skin(15, 14, mat); this.S = new V3(); this.E = new V3(); this.W = new V3(); this.fat = 1; if (sleeve) this.sl = new Skin(12, 16, sleeve, (v, u) => [u * .55 + .1, v * .3 + .4]); }
  // bends the elbow towards the pole; if the paw is too far away the arm gets longer. He is a cartoon.
  bend(S, W, a, b, pole) {
    this.S.copy(S); this.W.copy(W); _a.copy(W).sub(S); const l = Math.max(.05, _a.length()); _a.divideScalar(l); if (l >= (a + b) * .995) { this.E.copy(S).addScaledVector(_a, l * a / (a + b)); return; }
    const x = clamp((a * a - b * b + l * l) / (2 * l), -a, a), h = Math.sqrt(Math.max(0, a * a - x * x)); _b.copy(pole).addScaledVector(_a, -_a.dot(pole)).normalize(); this.E.copy(S).addScaledVector(_a, x).addScaledVector(_b, h);
  }
  at(t, p, T) { const { S, E, W } = this, k = 1 - t; _k.copy(E).multiplyScalar(2).addScaledVector(S, -.5).addScaledVector(W, -.5); p.set(0, 0, 0).addScaledVector(S, k * k).addScaledVector(_k, 2 * t * k).addScaledVector(W, t * t); T.set(0, 0, 0).addScaledVector(S, -2 * k).addScaledVector(_k, 2 - 4 * t).addScaledVector(W, 2 * t).normalize(); }
  ring(sk, i, t, r, back = 0) { this.at(t, _o, _t); _o.addScaledVector(_t, -back); _u.set(0, 0, 1); if (Math.abs(_t.z) > .8) _u.set(0, 1, 0); _r.crossVectors(_u, _t).normalize(); _u.crossVectors(_t, _r); for (let j = 0; j <= sk.m; j++) { const a = j / sk.m * TAU, s = Math.sin(a) * r, c = Math.cos(a) * r; sk.put(i, j, _a.set(_o.x + _r.x * s + _u.x * c, _o.y + _r.y * s + _u.y * c, _o.z + _r.z * s + _u.z * c)); } }
  draw(flare = 0) {
    const f = this.fat, sk = this.skin, r0 = this.rad[0] * f; for (let i = 0; i < 4; i++) { const a = (i + .15) / 4 * Math.PI / 2; this.ring(sk, i, 0, Math.sin(a) * r0, Math.cos(a) * r0); } for (let i = 4; i < 15; i++) { const t = (i - 4) / 10; this.ring(sk, i, t, table(this.rad, t) * f); } sk.done();
    if (this.sl?.mesh.visible) { for (let i = 0; i < 4; i++) { const a = (i + .1) / 4 * Math.PI / 2, r = r0 + .05; this.ring(this.sl, i, 0, Math.sin(a) * r, Math.cos(a) * r); } for (let i = 4; i < 12; i++) { const k = i - 4, t = Math.min(k, 6) / 6 * .5, r = table(this.rad, t) * f; this.ring(this.sl, i, t, k === 7 ? r * .85 : r + .05 + (k / 6) ** 2 * (.05 + flare)); } this.sl.done(); }
  }
}

class Cat {
  constructor() {
    const orange = '#f08a2c', dark = '#b9500e', cream = '#fff0da', pink = '#ff8fa3';
    // short strokes of lighter and darker hair, all combed the same way
    const hair = (c, w, h, n, dir) => { c.lineWidth = 2; for (let i = 0; i < n; i++) { const x = rnd(w), y = rnd(h), l = rnd(8, 20), a = dir(x, y) + rnd(-.3, .3); c.strokeStyle = pick(['rgba(255,205,130,.26)', 'rgba(150,60,8,.16)', 'rgba(255,240,215,.16)', 'rgba(120,45,5,.12)']); c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); } };
    // a patch with a furry edge
    const patch = (c, col, cx, cy, rx, ry, n = 46, j = .1) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i <= n * 2; i++) { const a = i / n * Math.PI, r = i % 2 ? 1 + j * rnd(.5, 1.2) : 1 - j * .4; c.lineTo(cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r); } c.fill(); };
    // a stripe that ends in a point
    const stripe = (c, x0, y0, x1, y1, w, sag = 0) => { const nx = -(y1 - y0), ny = x1 - x0, l = Math.hypot(nx, ny) || 1, ux = nx / l, uy = ny / l, mx = (x0 + x1) / 2 + ux * sag, my = (y0 + y1) / 2 + uy * sag; c.fillStyle = dark; c.beginPath(); c.moveTo(x0 - ux * w, y0 - uy * w); c.quadraticCurveTo(mx - ux * w * .9, my - uy * w * .9, x1, y1); c.quadraticCurveTo(mx + ux * w * .9, my + uy * w * .9, x0 + ux * w, y0 + uy * w); c.fill(); };
    const furT = canvasTex(1024, 1024, (c, w, h) => { c.fillStyle = orange; c.fillRect(0, 0, w, h); const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, 'rgba(190,80,10,.32)'); g.addColorStop(.3, 'rgba(190,80,10,0)'); g.addColorStop(.7, 'rgba(190,80,10,0)'); g.addColorStop(1, 'rgba(190,80,10,.32)'); c.fillStyle = g; c.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++) { const y = 90 + i * 104, k = i % 2 ? .27 : .34; stripe(c, -4, y, w * k, y + 34, 21, 12); stripe(c, w + 4, y, w * (1 - k), y + 34, 21, -12); } patch(c, cream, w * .5, h * .46, w * .15, h * .47, 60, .09); hair(c, w, h, 5200, () => Math.PI / 2); });
    const limbT = canvasTex(256, 512, (c, w, h) => { c.fillStyle = orange; c.fillRect(0, 0, w, h); [.56, .41, .27].forEach((v, i) => { for (let s = 0; s < 2; s++) { const x = w * (s * .5 + .25), y = h * v; stripe(c, x, y, x - w * .2, y + 7, 13); stripe(c, x, y, x + w * .2, y + 7, 13); } }); c.fillStyle = cream; c.beginPath(); c.moveTo(0, 0); c.lineTo(w, 0); for (let i = 24; i >= 0; i--) c.lineTo(w * i / 24, h * .13 + (i % 2 ? 16 : 0)); c.fill(); hair(c, w, h, 900, () => Math.PI / 2); });
    const tailT = canvasTex(128, 512, (c, w, h) => { c.fillStyle = orange; c.fillRect(0, 0, w, h); c.fillStyle = dark; for (let i = 0; i < 7; i++) { const y = h * (.93 - i * .125); c.beginPath(); c.moveTo(0, y - 16); for (let k = 0; k <= 8; k++) c.lineTo(w * k / 8, y - 15 + (k % 2 ? 9 : 0)); for (let k = 8; k >= 0; k--) c.lineTo(w * k / 8, y + 15 + (k % 2 ? 9 : 0)); c.fill(); } c.fillRect(0, 0, w, h * .1); hair(c, w, h, 700, () => -Math.PI / 2); });
    const headT = canvasTex(1024, 512, (c, w, h) => {
      const m = w * .25; c.fillStyle = orange; c.fillRect(0, 0, w, h); const g = c.createRadialGradient(m, 250, 30, m, 250, 260); g.addColorStop(0, 'rgba(255,190,110,.55)'); g.addColorStop(1, 'rgba(255,190,110,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
      [-1, 1].forEach(s => { patch(c, '#ffc27a', m + s * 66, 196, 42, 40, 20, .1); patch(c, cream, m + s * 76, 338, 78, 48, 26, .14); }); patch(c, cream, m, 372, 98, 92, 40, .09);
      stripe(c, m, 20, m, 186, 17); [-1, 1].forEach(s => { stripe(c, m + s * 62, 26, m + s * 34, 172, 15, s * 9); stripe(c, m + s * 128, 60, m + s * 76, 160, 12, s * 8); stripe(c, m + s * 226, 262, m + s * 142, 280, 13); stripe(c, m + s * 226, 316, m + s * 156, 318, 12); }); for (let i = 0; i < 4; i++) { const y = 130 + i * 66, x = w * .75; stripe(c, x, y, x - 120, y + 20, 14, 8); stripe(c, x, y, x + 120, y + 20, 14, -8); }
      hair(c, w, h, 3600, (x, y) => { const q = Math.atan2(y - 260, ((x - m + w * 1.5) % w) - w * .5); return q; });
    });
    const aloha = canvasTex(1024, 512, (c, w, h) => { c.fillStyle = '#12a5a8'; c.fillRect(0, 0, w, h); for (let i = 0; i < 46; i++) { c.save(); c.translate(rnd(w), rnd(h)); c.rotate(rnd(TAU)); c.fillStyle = pick(['#0b7f86', '#36c9b8', '#0a6d78']); for (let k = 0; k < 5; k++) { c.save(); c.rotate((k - 2) * .42); c.beginPath(); c.ellipse(0, -34, 8, 36, 0, 0, TAU); c.fill(); c.restore(); } c.restore(); } for (let i = 0; i < 34; i++) { c.save(); c.translate((i % 9) * w / 9 + rnd(-18, 18) + 50, (i / 9 | 0) * h / 4 + rnd(-14, 14) + 60); c.rotate(rnd(TAU)); const s = rnd(24, 34); c.fillStyle = pick(['#ff4f8b', '#ffd23f', '#fff3e6', '#ff7b54']); for (let k = 0; k < 5; k++) { c.rotate(TAU / 5); c.beginPath(); c.ellipse(0, -s * .72, s * .46, s * .7, 0, 0, TAU); c.fill(); } c.fillStyle = '#ffef9a'; c.beginPath(); c.arc(0, 0, s * .26, 0, TAU); c.fill(); c.restore(); } });
    [furT, limbT, tailT, aloha].forEach(t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; });
    const mp = (map, o = {}) => fuzz(new THREE.MeshLambertMaterial({ map, ...o })); this.furMat = mp(furT); this.limbMat = mp(limbT); this.tailMat = mp(tailT); this.headMat = mp(headT); this.shirtMat = fuzz(new THREE.MeshLambertMaterial({ map: aloha, side: THREE.DoubleSide }), .25); this.vMat = fuzz(new THREE.MeshLambertMaterial({ vertexColors: true })); this.lidMat = fuzz(lam('#e07a20'));
    this.tint = [this.furMat, this.limbMat, this.tailMat, this.headMat, this.shirtMat, this.vMat, this.lidMat]; this.base = this.tint.map(m => m.color.clone());
    const gold = this.gold = new THREE.MeshPhongMaterial({ color: '#ffcf3a', shininess: 90, specular: 0x8a7038, emissive: '#6b4400' }), black = new THREE.MeshPhongMaterial({ color: '#15111c', shininess: 200, specular: 0x4a3a58 }), V = f => { const b = new Build(); f(b); return b.mesh(this.vMat); };

    const g = this.g = Grp(), b = this.body = Grp(); g.add(b); const add = s => { b.add(s.mesh); return s; };
    this.K = [0, .3, .72, 1]; this.sp = Array.from({ length: 4 }, () => new V3()); this.tn = Array.from({ length: 4 }, () => new V3()); this.rH = new V3(1, 0, 0); this.rC = new V3(1, 0, 0); this.F = { p: new V3(), T: new V3(), R: new V3(), U: new V3() };
    this.torso = add(new Skin(28, 34, this.furMat, (v, u) => [u, this.ringAt(v)])); this.shirtS = add(new Skin(26, 34, this.shirtMat, (v, u) => [u * 1.5, v * 1.02])); this.shirtS.loop = false;
    this.limbs = [0, 1, 2, 3].map(i => { const l = new Limb(i < 2 ? [.2, .195, .175, .155, .15, .15] : [.37, .37, .3, .21, .165, .15], this.limbMat, i < 2 ? this.shirtMat : null); add(l.skin); if (l.sl) add(l.sl); return l; });
    this.paws = [0, 1, 2, 3].map(i => {
      const p = Grp(); p.add(V(k => { k.sph(.2, cream, 0, -.035, .06, { sy: .6, sz: 1.2, seg: 16 }); [-1, 0, 1].forEach(x => { k.sph(.085, cream, x * .105, -.06, .27 - Math.abs(x) * .035, { sy: .92, sz: 1.15, seg: 10 }); k.sph(.035, pink, x * .105, -.125, .28 - Math.abs(x) * .035, { sy: .6, seg: 7 }); }); [-.5, .5].forEach(x => k.box(.012, .06, .1, '#d9b897', x * .105, -.03, .315)); k.sph(.09, pink, 0, -.115, .07, { sy: .4, seg: 9 }); }));
      const cl = V(k => [-1, 0, 1].forEach(x => k.cyl(.022, .13, '#ffffff', x * .105, -.06, .4, { rx: 1.75, top: 0, seg: 6 }))); cl.visible = false; p.add(cl); p.claws = cl; b.add(p); return p;
    });
    this.tail = add(new Skin(17, 12, this.tailMat)); this.foot = Array.from({ length: 4 }, () => new V3()); this.lift = [0, 0, 0, 0]; this.hold = Grp(0, 1.7, .95); b.add(this.hold); this.grip = [new V3(.04, -.12, .22), new V3(-.02, -.1, .08)];
    // the legally required mosaic
    const cv = document.createElement('canvas'); cv.width = cv.height = 5; this.mz = cv.getContext('2d'); this.mzTex = new THREE.CanvasTexture(cv); this.mzTex.magFilter = THREE.NearestFilter; this.mzTex.colorSpace = THREE.SRGBColorSpace;
    this.mosaic = new THREE.Mesh(new THREE.PlaneGeometry(.36, .36), new THREE.MeshBasicMaterial({ map: this.mzTex, side: THREE.DoubleSide })); b.add(this.mosaic); this.mzT = 0;
    this.buildHead(b, V, gold, black, { orange, dark, cream, pink });
    // a gold chain that lies on his chest, and a fish that hangs from it
    this.chain = new THREE.InstancedMesh(new THREE.TorusGeometry(.05, .019, 6, 12).scale(1.35, 1, 1), gold, 36); this.chain.frustumCulled = false; this.chain.castShadow = true; b.add(this.chain); this.medal = Grp(); { const k = new Build(), y = '#ffcf3a'; k.sph(.2, y, 0, -.13, 0, { sy: .58, sz: .22 }); k.cyl(.12, .16, y, -.24, -.13, 0, { rz: -Math.PI / 2, top: 0, rz2: .035, seg: 4 }); k.sph(.03, '#6b4400', .1, -.1, .04, { seg: 7 }); k.tor(.045, .3, y, 0, 0, 0); this.medal.add(k.mesh(gold)); } b.add(this.medal);

    Object.assign(this, { ph: 0, lid: .1, form: 'normal', fat: 1, look: 0, lookY: 0, sit: 0, squash: 1, sqV: 0, q: 0, air: 0, mv: 0, run: 0, gw: 0, loaf: 0, open: 0, scaredT: 0, yawV: 0, lean: 0, first: true }); this.bo = new V3(); this.bw = new V3(); this.bv = new V3(); this.last = new V3(); this.hp = new V3(0, 1.5, 1); this.setForm('normal'); this.update(1 / 60, {}); this.update(1 / 60, {});
  }

  buildHead(b, V, gold, black, { orange, dark, cream, pink }) {
    const h = this.head = Grp(0, 1.5, 1), geo = new THREE.SphereGeometry(1, 60, 42), P = geo.attributes.position, ch = [-1, 1].map(s => new V3(s * .66, -.36, .56).normalize());
    for (let i = 0; i < P.count; i++) { _v.fromBufferAttribute(P, i); let w = 0; ch.forEach(c => { w += Math.exp(-c.distanceToSquared(_v) / .17); }); const top = _v.y > 0 ? 1 - .05 * _v.y : 1; P.setXYZ(i, _v.x * (.65 + w * .13), .08 + _v.y * (.58 * top + w * .06), _v.z * (.57 + w * .1)); }
    geo.computeVertexNormals(); const N = geo.attributes.normal; for (let r = 0; r <= 42; r++) { const i = r * 61, j = i + 60; _v.fromBufferAttribute(N, i).add(_v2.fromBufferAttribute(N, j)).normalize(); N.setXYZ(i, _v.x, _v.y, _v.z); N.setXYZ(j, _v.x, _v.y, _v.z); }
    const skull = new THREE.Mesh(geo, this.headMat); skull.castShadow = true; skull.receiveShadow = true; h.add(skull); b.add(h);
    this.ears = [-1, 1].map(s => { const e = Grp(s * .39, .5, -.04); e.add(V(k => { k.cyl(.27, .3, orange, 0, .06, 0, { top: .7, rz2: .13, seg: 20 }); k.cyl(.189, .3, orange, 0, .36, 0, { top: .13, rz2: .091, seg: 20 }); k.sph(.027, orange, 0, .51, 0, { sz: .55 }); k.cyl(.2, .26, pink, 0, .07, .05, { top: .68, rz2: .11, seg: 18 }); k.cyl(.136, .24, pink, 0, .32, .032, { top: .1, rz2: .085, seg: 18 }); [-1, 0, 1].forEach(x => k.cyl(.035, .24, cream, x * .06, .13, .12, { top: 0, seg: 6, rz: -x * .4 })); })); e.rotation.z = -s * .3; h.add(e); return e; });
    // muzzle, nose and fangs on top; the jaw moves on its own when he talks
    h.add(V(k => { [-1, 1].forEach(s => { k.sph(.2, cream, s * .135, -.13, .53, { sy: .78, sz: .92, seg: 18 }); for (let i = 0; i < 4; i++) k.sph(.014, '#c99b6a', s * (.15 + (i % 2) * .07), -.1 - (i >> 1) * .06, .705 - (i % 2) * .025, { seg: 5 }); k.cyl(.03, .12, '#ffffff', s * .1, -.29, .6, { top: 1.3, seg: 7, rx: Math.PI }); }); k.sph(.1, pink, 0, -.02, .69, { sx: 1, sy: .62, sz: .62, seg: 14 }); k.sph(.03, '#ffd6dd', -.03, .01, .74, { seg: 6, sy: .6 }); k.box(.016, .1, .03, '#8a4a3a', 0, -.1, .72); k.sph(.17, '#5a1420', 0, -.2, .45, { sy: .62, sz: .95 }); }));
    const j = this.jaw = Grp(0, -.2, .3); j.add(V(k => { k.sph(.18, cream, 0, -.075, .19, { sy: .5, sz: 1.05, seg: 16 }); k.sph(.13, '#7a1a2a', 0, -.03, .2, { sy: .32, sz: 1.02 }); k.sph(.085, '#ff7f93', 0, -.005, .24, { sy: .3, sz: 1.3 }); })); h.add(j); this.mouth = Grp(0, -.24, .72); h.add(this.mouth);
    this.whisk = [-1, 1].map(s => { const w = Grp(s * .24, -.12, .58), k = new Build(); [-1, 0, 1].forEach(a => { k.cyl(.0085, .34, '#ffffff', s * .16, a * .055, 0, { rz: Math.PI / 2 + s * a * .2, seg: 4 }); k.cyl(.0085, .3, '#ffffff', s * .46, a * .115 - .02, -.03, { rz: Math.PI / 2 + s * (a * .2 - .14), top: s > 0 ? .3 : 1, seg: 4, ry: s * .1 }); }); const m = k.mesh(MAT.glow, false, false); w.add(m); w.rotation.y = s * .32; h.add(w); return w; });
    const iris = new THREE.MeshPhongMaterial({ color: '#f1ff8a', shininess: 100, emissive: '#7d7a22' }), lidG = new THREE.SphereGeometry(1, 20, 10, 0, TAU, 0, Math.PI / 2);
    this.eyes = [-1, 1].map(s => { const e = Grp(s * .235, .135, .455); e.rotation.y = s * .24; e.add(M(SPH, iris, 0, 0, 0, .195, .2, .13)); const p = M(SPH, black, 0, 0, .1, .055, .13, .05); e.add(p); e.p = p; const sh = M(SPH, MAT.white ||= new THREE.MeshBasicMaterial({ color: '#fff' }), s * -.0 + .05, -.035, .142, .024); sh.castShadow = false; e.add(sh); const lid = M(lidG, this.lidMat, 0, 0, 0, .215, .22, .16); e.add(lid); e.lid = lid; const br = V(k => { k.sph(.13, dark, 0, 0, 0, { sy: .26, sz: .34, seg: 12 }); k.sph(.09, dark, s * .1, .012, -.02, { sy: .25, sz: .34, seg: 10 }); }); br.position.set(s * .245, .4, .53); h.add(br); e.brow = br; h.add(e); return e; });
    const sg = this.glasses = Grp(0, .5, .42), lens = new THREE.Shape(); lens.moveTo(-.2, .12); lens.lineTo(.2, .12); lens.quadraticCurveTo(.23, -.06, .1, -.15); lens.quadraticCurveTo(0, -.18, -.1, -.15); lens.quadraticCurveTo(-.23, -.06, -.2, .12); const lg = new THREE.ExtrudeGeometry(lens, { depth: .035, bevelEnabled: true, bevelSize: .014, bevelThickness: .014, bevelSegments: 2, curveSegments: 10 });
    [-1, 1].forEach(s => { sg.add(M(lg, black, s * .25, 0, .06), M(lg, gold, s * .25, -.004, .043, 1.1, 1.11, .8), M(GEO.box, gold, s * .25, .15, .085, .47, .045, .07)); const t = M(GEO.box, gold, s * .52, .1, -.22, .035, .04, .6); t.rotation.y = -s * .06; sg.add(t); }); sg.add(M(GEO.box, gold, 0, .1, .08, .12, .05, .05)); h.add(sg); this.gl = 0;
    this.cone = M(new THREE.CylinderGeometry(1.15, .46, .95, 22, 1, true), new THREE.MeshLambertMaterial({ color: '#eef6ff', side: THREE.DoubleSide, transparent: true, opacity: .62 }), 0, .02, .35); this.cone.rotation.x = Math.PI / 2; this.cone.visible = false; h.add(this.cone);
  }

  setForm(f) { this.form = f; const c = { normal: 0xffffff, poof: 0xffffff, wet: 0x9a8f98, soot: 0x2c2730 }[f]; this.tint.forEach((m, i) => m.color.copy(this.base[i]).multiply(_c.set(c))); const s = this.shirt = this.shirtS.mesh; s.visible = f === 'normal' || f === 'soot'; this.limbs.forEach(l => { if (l.sl) l.sl.mesh.visible = s.visible; }); }

  // rings are closer together at the round end
  ringAt(v) { return v < .4 ? .3 * (1 - Math.cos(v / .4 * Math.PI / 2)) : .3 + (v - .4) / .6 * .7; }
  // one slice through the body: s = 0 is his bottom, s = 1 is his neck
  slice(s) {
    const { K, sp, tn, F, q } = this, f = this.fat > 1 ? 1 + (this.fat - 1) * lerp(1, .72, q) * Math.exp(-(((s - lerp(.36, .42, q)) / lerp(.34, .42, q)) ** 2)) : this.fat, i = s < K[1] ? 0 : s < K[2] ? 1 : 2, h = K[i + 1] - K[i], t = (s - K[i]) / h, t2 = t * t, t3 = t2 * t, A = sp[i], B = sp[i + 1], Ta = tn[i], Tb = tn[i + 1];
    F.p.set(0, 0, 0).addScaledVector(A, 2 * t3 - 3 * t2 + 1).addScaledVector(Ta, (t3 - 2 * t2 + t) * h).addScaledVector(B, 3 * t2 - 2 * t3).addScaledVector(Tb, (t3 - t2) * h);
    F.T.set(0, 0, 0).addScaledVector(A, (6 * t2 - 6 * t) / h).addScaledVector(Ta, 3 * t2 - 4 * t + 1).addScaledVector(B, (6 * t - 6 * t2) / h).addScaledVector(Tb, 3 * t2 - 2 * t).normalize();
    F.R.copy(this.rH).lerp(this.rC, ease((s - .3) / .42)); F.U.crossVectors(F.T, F.R).normalize(); F.R.crossVectors(F.U, F.T);
    const e = s < .3 ? Math.sqrt(Math.max(.0006, 1 - ((.3 - s) / .3) ** 2)) : s < .72 ? 1 : 1 - .42 * ((s - .72) / .28) ** 1.5, bl = Math.exp(-(((s - .47 + q * .1) / .21) ** 2)), pear = q * (.09 * bl - .1 * ease((s - .45) / .4));
    F.rx = (.645 + .07 * bl + pear) * e * f; F.ru = (.57 + pear * .4) * e * f; F.rb = (.54 * e + (.15 + .13 * q) * bl + this.br * .5) * f; F.wb = bl; return F;
  }
  // a point on that slice. a = 0 is his back, a = half a turn is his belly
  pt(F, a, off, out) { const s = Math.sin(a), c = Math.cos(a), x = (F.rx + off) * s, y = ((c > 0 ? F.ru : F.rb) + off) * c, w = c < 0 ? F.wb * -c : 0; return out.set(F.p.x + F.R.x * x + F.U.x * y + this.bo.x * w, F.p.y + F.R.y * x + F.U.y * y + this.bo.y * w, F.p.z + F.R.z * x + F.U.z * y + this.bo.z * w); }

  chainS(a) { return lerp(.99, lerp(.83, .77, this.q), ease((-Math.cos(a) - .1) / .9)); }

  // where a paw is during a step (p from 0 to 1): on the ground first, then through the air
  step(p, duty, A, lift, out) { p = ((p % 1) + 1) % 1; if (p < duty) { const k = p / duty; out.z = A * (1 - 2 * k); out.y = 0; return Math.max(0, k - .72) * 1.7; } const k = (p - duty) / (1 - duty), s = Math.sin(k * Math.PI); out.z = A * (-1 + 2 * ease(k)); out.y = lift * s ** .85; return s * (1 - k) * 1.25 - s * k * .75 + (1 - k) * .47 * (1 - k); }

  update(dt, o = {}) {
    const { speed = 0, air = false, sit = 0, lid = .1, slap = 0, glasses = 0, look = 0, lookY = 0, scared = 0, stand = 0, gun = 0, kick = 0, hack = 0, load = 0, idle = 0, vy = 0, trick = '' } = o, sin = Math.sin, cos = Math.cos, T = G.t;
    // ---- how he moves right now, all of it blended
    const kung = trick === 'kung', heli = trick === 'heli', nap = trick === 'nap', flop = trick === 'flop', B = (k, v, r) => this[k] = damp(this[k], v, r, dt);
    B('mv', clamp(speed / 3, 0, 1), 12); B('run', clamp((speed - 9.6) / 4, 0, 1), 8); const q = B('q', Math.max(gun, stand, kung ? 1 : 0), 12), gw = B('gw', gun, 14), st = B('sit', sit * (1 - Math.max(gun, stand)), 9), a = B('air', air ? 1 : 0, 13), lf = B('loaf', trick === 'loaf' ? 1 : 0, 16), { mv, run } = this, two = q;
    const freq = Math.min(3.9, 1.2 + .22 * speed); this.ph += dt * TAU * (speed < .3 ? .55 : freq); const ph = this.ph, p = ph / TAU, duty = lerp(.5, .35, run), A = Math.min(.6, speed * duty / (2 * freq)) * mv, s1 = sin(ph), c1 = cos(ph), c2 = cos(ph * 2), up = 1 - q, walk = mv * (1 - a), gal = run * walk * up, trot = walk * (1 - run) * up, rear = sin(clamp(slap, 0, 1) * Math.PI) * (1 - q), want = { normal: 1, poof: 1.5, wet: .6, soot: 1 }[this.form], f = B('fat', want, 6), fh = Math.max(0, f - 1) * .42;
    this.br = sin(T * 2.3) * .025 * (1 - mv) + (nap ? sin(T * 5) * .04 : 0); const sd = this.slapSide ? -1 : 1, sk = ease(slap) * 2 - 1, rise = clamp(vy / 9, -1, 1) * a;
    // turning: he leans into it, his tail and belly come a bit later
    const gr = this.g.rotation.y, gp = this.g.position; if (dt > 0) { const yr = this.first ? 0 : clamp(angDiff(this.lastYaw ?? gr, gr) / Math.max(dt, .004), -9, 9); this.yawV = damp(this.yawV, trick ? 0 : yr, 9, dt); this.lastYaw = gr; } this.lean = damp(this.lean, clamp(-this.yawV * speed * .0045, -.3, .3), 7, dt); const lean = .06 + run * .16 + mv * .05;

    // ---- the spine: bottom, hips, chest, neck
    const [P0, H, C, N] = this.sp, E = _k, X = (v, ax, ay, az, w) => { v.x = lerp(v.x, ax, w); v.y = lerp(v.y, ay, w); v.z = lerp(v.z, az, w); }, hd = this.hd ||= new V3();
    const hy = 1.0 + trot * .04 * cos(ph * 2 - .7) - gal * .13 * cos(ph - 4), cy = 1.05 + trot * .04 * c2 - gal * .14 * cos(ph - 1), stre = gal * .13 * sin(ph - .5), wx = trot * .055 * s1;
    H.set(wx, hy, -.5 - stre); C.set(-wx * .8, cy, .42 + stre); hd.set(-wx * .4, 1.5 + (cy - 1.05) * .55, 1.0 + stre * .8); N.set(-wx * .7, cy + .22, .78 + stre); P0.set(H.x, hy - .05, H.z - .6);
    if (st > .001) { X(H, 0, .6, -.3, st); X(C, 0, 1.2, .16, st); X(N, 0, 1.52, .34, st); X(hd, 0, 1.94, .4, st); X(P0, 0, .22, -.72, st); }
    if (lf > .001) { X(H, 0, .72, -.45, lf); X(C, 0, .74, .38, lf); X(N, 0, .88, .7, lf); X(hd, 0, 1.2, .86, lf); X(P0, 0, .68, -1.02, lf); }
    if (a * up > .001) { const w = a * up * (1 - lf) * (1 - st); H.y -= rise * .1 * w; P0.y -= rise * .2 * w; C.y += rise * .13 * w; N.y += rise * .2 * w; hd.y += rise * .2 * w; H.z -= .07 * w; P0.z -= .1 * w; C.z += .07 * w; N.z += .1 * w; hd.z += .1 * w; }
    if (trick === 'spin' && a > .01) { const w = a * up; C.z -= .14 * w; C.y -= .05 * w; N.z -= .2 * w; N.y -= .1 * w; hd.y -= .3 * w; hd.z -= .16 * w; H.z += .1 * w; H.y -= .05 * w; }
    if (rear) { C.y += rear * .2; N.y += rear * .28; hd.y += rear * .3; C.z -= rear * .08; N.x -= sd * sk * rear * .12; hd.x -= sd * sk * rear * .16; }
    if (q > .001) { const y = walk * (.045 + run * .03) * c2, x = walk * s1, rc = kick * .1; X(H, x * .075, .92 + y, -.1 - lean * .25, q); X(P0, x * .06, .42 + y, -.17 - lean * .35, q); X(C, x * .02, 1.55 + y * 1.1, .02 + lean * .55 - rc, q); X(N, x * .01, 2.0 + y, .08 + lean * .8 - rc, q); X(hd, -x * .015, 2.33 + y * .8, .14 + lean * 1.25 - rc * .5, q); }
    if (fh) { H.y += fh; C.y += fh; N.y += fh; hd.y += fh; P0.y += fh * .5; }
    const tw = walk * two; this.rH.set(1, -s1 * .09 * walk, c1 * (.2 * tw + .1 * trot)); this.rC.set(1, s1 * .05 * walk + (rear ? sd * rear * .15 : 0), -c1 * (.13 * tw + .08 * trot) + (rear ? sd * sk * rear * .55 : 0)); this.rH.normalize(); this.rC.normalize();
    const tn = this.tn, kn = this.K; for (let i = 0; i < 4; i++) { const m = Math.max(0, i - 1), n = Math.min(3, i + 1); tn[i].copy(this.sp[n]).sub(this.sp[m]).divideScalar(kn[n] - kn[m]); }

    // ---- the belly: a heavy bag of tuna on a spring
    { const by = gp.y + (H.y + C.y) / 2, bx = (H.x + C.x) * .9 - this.yawV * .03, w = this.bw, v = this.bv; if (this.first || Math.abs(by - w.y) > .9 || Math.abs(bx - w.x) > .9) { w.set(bx, by, 0); v.set(0, 0, 0); } const n = dt > .02 ? 2 : 1, d = dt / n; for (let i = 0; i < n; i++) { v.y += ((by - w.y) * 330 - v.y * 7.5) * d; v.x += ((bx - w.x) * 260 - v.x * 7) * d; w.y += v.y * d; w.x += v.x * d; } this.bo.set(clamp(w.x - bx, -.16, .16) * f, clamp(w.y - by, -.19, .17) * f + (this.itch || 0) * sin(T * 34) * .05, 0); }

    // ---- where every paw wants to be
    const t0 = [0, lerp(.5, .14, run), lerp(lerp(-.25, -.5, clamp((speed - 3) / 3, 0, 1)), -.52, run), lerp(lerp(.25, 0, clamp((speed - 3) / 3, 0, 1)), -.4, run)], pit = this.lift, idler = 1 - mv, act = idle > 3 && !air && slap <= 0 ? (T % 7.5) / 2.6 : 9, groom = act < 1 && st > .8 ? sin(act * Math.PI) ** .5 : 0; this.itch = act < 1 && q > .9 && gw > .5 ? sin(act * Math.PI) ** .4 : 0;
    this.foot.forEach((F, i) => {
      const s = i % 2 ? -1 : 1, fr = i < 2; let pt = this.step(p + t0[i], duty, A, .2 + run * .16, F) * walk; F.y *= walk; F.x = s * (fr ? .29 : .35) * (1 - gal * .25); F.z = F.z * (1 - a) + (fr ? .58 : -.56); let yw = 0;
      if (fr) { X(F, s * .19, 0, .56, st); if (groom && !i) { X(F, .1, 1.62 + sin(T * 13) * .07, .98, groom); pt = lerp(pt, -1.5, groom); } } else { X(F, s * .44, 0, .16, st); yw = s * .5 * st; }
      const w = a * (1 - lf); if (w > .001 && !(st > .5)) { const spl = heli ? 1 : 0; fr ? X(F, s * (.27 + spl * .55), lerp(.35, .95, clamp(.5 + rise * .7, 0, 1)) + spl * .2, lerp(.9, 1.45, clamp(.5 + rise * .6, 0, 1)) - spl * .4, w * up) : X(F, s * (.33 + spl * .5), lerp(.12, .55, clamp(.5 + rise * .7, 0, 1)) + spl * .3, lerp(-.6, -1.3, clamp(.5 + rise * .6, 0, 1)) + spl * .4, w * up); pt = lerp(pt, fr ? -.35 - rise * .5 : 1.1 + rise * .5, w * up); }
      if (nap) { X(F, s * .28, fr ? .62 : .5, fr ? .72 : -.35, a); pt = 1.2; } if (trick === 'spin') { X(F, s * .26, fr ? .62 : .42, fr ? .5 : .12, a * up); pt = fr ? .9 : -.4; } if (lf > .001) { X(F, s * .2, .5, fr ? .4 : -.4, lf); }
      if (flop) { F.x = s * .8; F.y = .75 + sin(T * 23 + i * 1.9) * .3; F.z = (fr ? 1.05 : -.95) + cos(T * 19 + i) * .25; }
      if (!fr && q > .001) { const g2 = _u; g2.z = g2.y = 0; const pp = this.step(p + (i === 2 ? 0 : .5), duty, A * 1.05, .24 + run * .2, g2) * walk; let ux = s * (.27 + .05 * idler), uy = g2.y * walk, uz = g2.z * (1 - a) + .02 + lean * .1, up2 = pp; if (a > .01) { const tuck = trick || o.spin ? 1 : 0; ux = lerp(ux, s * .32, a); uy = lerp(uy, tuck ? .5 : .16 + Math.max(0, rise) * .3 + (i === 2 ? .12 : 0), a); uz = lerp(uz, tuck ? .38 : i === 2 ? .3 : -.28, a); up2 = lerp(up2, tuck ? .4 : .7, a); } if (kung) { i === 2 ? (ux = .1, uy = 1.45, uz = 1.5, up2 = -1.35) : (ux = -.24, uy = .3, uz = .05, up2 = .8); } X(F, ux, uy, uz, q); pt = lerp(pt, up2, q); yw = lerp(yw, s * (.14 + .2 * idler), q); }
      pit[i] = pt; const paw = this.paws[i]; paw.rotation.set(pt, yw, 0, 'YXZ');
    });

    // ---- arms: two of them hold the gun, one of them slaps, all of them have elbows
    const hold = this.hold; hold.position.set(H.x * .3 + (o.hx || 0), 1.6 + (hd.y - 2.33) * .8 + (o.hy || 0), .93 + lean * .9 - kick * .27 + (o.hz || 0)); hold.rotation.set(-kick * .32 + (load > 0 ? .4 : 0) + s1 * .02 * mv, 0, load > 0 ? .25 : 0);
    const F1 = this.slice(lerp(.75, .8, q)), sh = this.shs ||= [new V3(), new V3()], ax = lerp(.33, .42, q) * lerp(1, f, .6), uy = lerp(-.26, .0, q); sh.forEach((v, i) => v.copy(F1.p).addScaledVector(F1.R, i ? -ax : ax).addScaledVector(F1.U, uy));
    const F2 = this.slice(lerp(.25, .2, q)), hp = this.hps ||= [new V3(), new V3()], hx = .34 * lerp(1, f, .6), hu = lerp(-.2, -.04, q); hp.forEach((v, i) => v.copy(F2.p).addScaledVector(F2.R, i ? -hx : hx).addScaledVector(F2.U, hu));
    this.limbs.forEach((l, i) => {
      const s = i % 2 ? -1 : 1, fr = i < 2, paw = this.paws[i], F = this.foot[i], W = _o; l.fat = lerp(1, f, .45); let big = 1, claw = false; W.set(0, .15, -.05).applyEuler(paw.rotation); W.y = Math.max(W.y, .13); W.add(F); const pole = _r; fr ? pole.set(s * .25, 0, -1) : pole.set(s * lerp(.3, .55, Math.max(q, st)), .25 + st * .4, 1);
      if (fr) {
        const hand = Math.max(q, 0); let hw = hand; if (hand > .001) {
          const Q = _t; if (gw > .02 && !kung) { Q.copy(this.grip[i]).applyEuler(hold.rotation).add(hold.position); if (!i && load > 0) { const k = sin(clamp(load, 0, 1) * Math.PI); X(Q, .62, 1.05, .42, k); } if (!i && this.itch) X(Q, .2 + sin(T * 34) * .03, 1.16 + cos(T * 17) * .1, .82, this.itch); } else Q.set(s * .66, 1.12 + Math.abs(c1) * .05 * mv, .12 - s * c1 * .42 * walk); if (kung) Q.set(s * 1.2, 2.02 + sin(T * 9 + i) * .05, .1); if (stand && a > .2) Q.set(s * .9, 2.2, .1); W.lerp(Q, hw); pole.lerp(_u.set(s * .75, -.75, -.35), hw);
        }
        if (slap > 0 && (i === 1) === !!this.slapSide && !kung) { const al = sd * (1.45 - 2.7 * ease(slap)); _u.set(sin(al) * 1.3, C.y + .1 + rear * .3, .3 + cos(al) * 1.35); W.lerp(_u, clamp(slap * 6, 0, 1) * clamp((1 - slap) * 5, 0, 1)); big = 1 + sin(clamp(slap, 0, 1) * Math.PI) * 1.35; claw = true; hw = 1; pole.set(s, .3, -.4); }
        if (groom && !i) hw = groom;
        l.bend(sh[i], W, lerp(.4, .47, q), lerp(.4, .47, q), pole); paw.position.copy(W);
        if (hw > .01) { _a.copy(W).sub(l.E).normalize(); if (kung) _a.set(s * .3, -.8, .5).normalize(); _b.set(0, 1, 0); if (Math.abs(_a.y) > .9) _b.set(0, 0, 1); _r.crossVectors(_b, _a).normalize(); _b.crossVectors(_a, _r); _mx.makeBasis(_r, _b, _a); _q.setFromRotationMatrix(_mx); if (gw > .3 && !slap && !(!i && (this.itch || load > 0))) { _q.multiply(this.gq ||= new THREE.Quaternion().setFromEuler(new THREE.Euler(.35, 0, 0))); big = .92; } paw.quaternion.slerp(_q, hw); }
      } else { l.bend(hp[i - 2], W, .43, .42, pole); paw.position.copy(W); }
      const cur = paw.scale.x, sc = lf > .4 ? .55 : big * lerp(1, f, .25); paw.scale.setScalar(slap > 0 ? sc : damp(cur, sc, 14, dt)); paw.claws.visible = claw || kung && !fr; l.draw(fr ? walk * run * .05 : 0);
    });

    // ---- the skin
    const t = this.torso; for (let i = 0; i < t.n; i++) { const F = this.slice(this.ringAt(i / (t.n - 1))); const fz = Math.max(0, f - 1) * .16; for (let j = 0; j <= t.m; j++) t.put(i, j, this.pt(F, j / t.m * TAU, fz ? fz * (((i * 7 + (j % t.m) * 5) % 4) / 3 - .4) : 0, _a)); } t.done();
    if (this.shirt.visible) {
      const S = this.shirtS, r = 21, lo = lerp(.33, .3, q); this.fl = damp(this.fl || 0, clamp(speed * .004 + a * .07, 0, .11), 8, dt);
      for (let i = 0; i < S.n; i++) {
        let s, off; if (i < r) { const k = Math.max(0, i - 1) / (r - 2); s = lerp(lo, .93, k); off = i ? .05 : -.02; } else { const k = i - r; s = [.965, .95, .91, .87, .87][k]; off = [.07, .12, .135, .125, .06][k]; }
        const F = this.slice(s), k = clamp((s - lo) / (.93 - lo), 0, 1), gap = lerp(lerp(.62, .82, q), .36, ease(k * 1.15)) - (i >= r ? .1 : 0), hem = (1 - k) ** 2;
        for (let j = 0; j <= S.m; j++) { const e = Math.min(j, S.m - j), u = clamp((j - 1) / (S.m - 2), 0, 1), an = Math.PI + gap + u * (TAU - gap * 2), w = this.fl * hem * (1.1 + sin(T * 21 + an * 3 + s * 9)) + .035 * hem; S.put(i, j, this.pt(F, an, e ? off + (i ? w : 0) + (e < 3 && i < r ? .012 : 0) : -.02, _a)); }
      } S.done();
    }

    // ---- tail: up when he is proud, puffed when he is not
    const tl = this.tail, sc = this.scaredT = damp(this.scaredT, scared ? 1 : 0, 10, dt), th = (this.form === 'poof' ? 1.7 : this.form === 'wet' ? .5 : 1) * (1 + sc * 1.1), z = tl.n - 1, D = Math.PI / 180; _k.set(H.x, lerp(lerp(H.y + .16, .3, st), H.y - .14, q), lerp(lerp(H.z - .5, -.76, st), H.z - .5, q) * (1 + (f - 1) * .25)); this.tY = damp(this.tY || 0, -this.yawV * .1, 6, dt);
    for (let i = 0; i <= z; i++) {
      const u = i / z, r = .135 * th * (i === z ? .02 : i === z - 1 ? .62 : 1 - u * .2) * (1 + sc * .25 * sin(i * 4.1));
      let an = lerp(18, 112, ease(u * 1.7)) - 85 * ease((u - .62) / .38); an = lerp(an, 18 + 34 * sin(u * 3 - ph * .5), run * mv * .75); an = lerp(an, lerp(-14, 104, ease((u - .08) * 1.55)) - 95 * ease((u - .66) / .34), q); an = lerp(an, 4, st * (1 - sc)); an = lerp(an, 82, sc * .85); if (heli) an = u < .3 ? 90 : 8;
      const sway = (sin(T * 1.9 - u * 3.4 + ph * .25) * .5 + s1 * .22 * mv) * (.25 + u * .8) + this.tY * u * 1.4; _t.set(heli && u >= .3 ? sin(T * 42) : sway, sin(an * D), heli && u >= .3 ? cos(T * 42) : -cos(an * D)).normalize(); if (st > .01 && sc < .5) { const w = 2.75 * ease(u * 1.15) + sin(T * 1.9 - u * 3) * .12; _t.lerp(_a.set(sin(w), u > .85 ? .25 + sin(T * 2.6) * .2 : 0, -cos(w)), st * (1 - sc)).normalize(); } if (i) _k.addScaledVector(_t, 2.05 / z); _k.y = Math.max(_k.y, r + .015 - gp.y * 0);
      _u.set(0, 1, 0); if (Math.abs(_t.y) > .92) _u.set(0, 0, 1); _u.set(1, 0, 0); _r.copy(_u).addScaledVector(_t, -_t.dot(_u)).normalize(); _u.crossVectors(_t, _r); for (let j = 0; j <= tl.m; j++) { const b = j / tl.m * TAU, x = sin(b) * r, y = cos(b) * r; tl.put(i, j, _a.set(_k.x + _r.x * x + _u.x * y, _k.y + _r.y * x + _u.y * y, _k.z + _r.z * x + _u.z * y)); }
    } tl.done();

    // ---- jewellery
    for (let i = 0; i < 36; i++) { const an = i / 36 * TAU, c = cos(an), s = this.chainS(an), F = this.slice(s), off = this.shirt.visible ? lerp(.15, .035, ease((-c - .72) / .2)) : .04; this.pt(F, an, off, _o); this.pt(this.slice(this.chainS(an + .05)), an + .05, off, _a); _t.copy(_a).sub(_o).normalize(); _b.copy(_o).sub(F.p).normalize(); if (i % 2) _b.cross(_t); _r.crossVectors(_t, _b).normalize(); _b.crossVectors(_r, _t); _mx.makeBasis(_t, _r, _b).setPosition(_o); this.chain.setMatrixAt(i, _mx); if (i === 18) { this.medal.position.copy(_o); _u.copy(F.U).negate(); } } this.chain.instanceMatrix.needsUpdate = true;
    { const dn = -_u.y, slide = _u.y < .1; _t.set(0, -1, 0); if (slide) _t.addScaledVector(_u, dn).normalize(); this.medal.position.addScaledVector(_u, .04); _b.set(0, 0, 1); if (slide) _b.copy(_u); _r.crossVectors(_a.copy(_t).negate(), _b).normalize(); _b.crossVectors(_r, _a); _mx.makeBasis(_r, _a, _b); this.medal.quaternion.setFromRotationMatrix(_mx); this.medal.rotateX(clamp(-this.bo.y * 1.5, 0, .7) + (slide ? .05 : sin(ph * 2) * .2 * mv)); this.medal.rotateZ(clamp(this.bo.x * 3, -.5, .5) + s1 * .14 * mv); }
    this.mosaic.position.set(H.x, lerp(lerp(H.y - .02, .3, st), H.y - .38, q), lerp(lerp(H.z - .68, -.85, st), H.z - .5, q) - Math.max(0, f - 1) * .3); this.mosaic.rotation.set(0, Math.PI, 0); this.mosaic.visible = lf < .5 && st < .6;

    // ---- head: a bit late for everything
    const h = this.head; this.first ? this.hp.copy(hd) : this.hp.lerp(hd, 1 - Math.exp(-26 * dt)); this.hp.x = damp(this.hp.x, hd.x, 30, dt); h.position.copy(this.hp); B('look', look, 9); B('lookY', lookY, 9); const nod = groom ? sin(T * 13) * .12 * groom + .25 * groom : 0;
    h.rotation.set(-this.lookY + hack + nod + (nap ? -.25 : 0) + (sin(ph * 2 + .8) * .035 + run * .06) * mv - rear * .12 + (kung ? -.1 : 0) + (flop ? -.6 : 0), this.look + (idle > 1 && !look ? sin(T * .7) * .28 * ease(idle - 1) : 0) - clamp(this.yawV * -.035, -.3, .3), sin(ph * .5) * .02 + this.lean * -.6 + (groom ? -.25 * groom : 0), 'YXZ');
    const L = scared ? -.9 : lid + groom * .8, blink = !nap && (T % 4.3) < .1 ? .8 : 0; B('lid', L, 12); const mad = gw * .32 + (slap > 0 ? .4 : 0) - sc * .5 - (this.form === 'wet' ? .55 : 0); this.eyes.forEach((e, i) => { const s = i ? 1 : -1; e.lid.rotation.x = this.lid + blink; const pw = scared ? .13 : gw > .5 ? .042 : .06; e.p.scale.x = damp(e.p.scale.x, pw, 10, dt); e.p.position.x = clamp(-this.yawV * -.012 + this.look * .05, -.06, .06); e.brow.rotation.z = damp(e.brow.rotation.z, s * (mad - .05), 12, dt); e.brow.position.y = damp(e.brow.position.y, .39 + sc * .09 - Math.max(0, mad) * .05, 12, dt); });
    const flp = clamp(-this.bo.y * 2.2, -.5, .5); this.ears.forEach((e, i) => { const s = i ? 1 : -1, tk = !scared && sin(T * .9 + i * 2.3) > .985 ? .4 : 0; e.rotation.x = damp(e.rotation.x, (scared || this.form === 'wet' ? -.75 : -.12 * run * mv) + flp, 12, dt); e.rotation.z = damp(e.rotation.z, -s * (.3 + (this.form === 'wet' ? .5 : 0) + sc * .25 + tk), 14, dt); });
    const say = typeof Voice === 'object' && Voice.open ? Voice.open('don') : 0; this.open = damp(this.open, Math.max(say, scared ? .85 : 0, slap > 0 || kung ? .7 : 0, hack > .3 ? .8 : 0, groom ? .25 : 0), 22, dt); this.jaw.rotation.x = this.open * .62; this.jaw.position.y = -.2 - this.open * .025; this.whisk.forEach((w, i) => { w.rotation.z = (i ? 1 : -1) * (sin(T * 3 + i) * .03 + sc * .3 - flp * .3 + this.open * .1); });
    B('gl', glasses, 7); this.glasses.position.set(0, lerp(.54, .15, this.gl), lerp(.34, .6, this.gl)); this.glasses.rotation.x = lerp(-.8, 0, this.gl);

    // ---- squash and stretch, with a little too much spring
    this.sqV += ((1 - this.squash) * 260 - this.sqV * 15) * Math.min(dt, .03); this.squash = clamp(this.squash + this.sqV * Math.min(dt, .03), .55, 1.45); const sq = this.squash, wd = 1 / Math.sqrt(sq); b3(this.body.scale, wd, sq, wd); this.body.rotation.z = this.lean;
    if ((this.mzT -= dt) < 0) { this.mzT = .16; for (let i = 0; i < 25; i++) { this.mz.fillStyle = pick(['#f08a2c', '#ffb3a8', '#c25a12', '#fff0da', '#ff8fa3']); this.mz.fillRect(i % 5, i / 5 | 0, 1, 1); } this.mzTex.needsUpdate = true; } this.first = false;
  }
}
const b3 = (v, x, y, z) => v.set(x, y, z);
