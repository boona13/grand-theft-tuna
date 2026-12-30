'use strict';
// The open world comes alive here: streets full of people and cars, fires, gang wars, small jobs,
// and the first two minutes of the game, which contain no talking and one exploding taxi.

// ------------------------------------------------------------------ the city moves along with the player
Object.assign(Town, {
  nx(x) { return clamp(Math.round((38 - x) / 76), 0, 7); }, nz(z) { return clamp(Math.round((z + 522) / 116), 0, 9); },
  // the next point to drive to, using the streets
  way(p, t) {
    const X = this.X, Z = this.Z, a = this.nx(p.x), b = this.nz(p.z), V = Math.abs(p.x - X[a]) < 6.5, H = Math.abs(p.z - Z[b]) < 6.5, ta = this.nx(t.x), tb = this.nz(t.z), qv = Math.abs(t.x - X[ta]) < Math.abs(t.z - Z[tb]), q = qv ? { x: X[ta], z: t.z } : { x: t.x, z: Z[tb] }; if (dist2(p, q) < 10) return t; if (!V && !H) return Math.abs(p.x - X[a]) < Math.abs(p.z - Z[b]) ? { x: X[a], z: p.z } : { x: p.x, z: Z[b] };
    const dx = q.x - p.x, dz = q.z - p.z, nz = () => { const k = Math.abs(dz) < 20 ? b : (() => { let k = b; if (dz > 0 && Z[k] < p.z + 3) k++; if (dz < 0 && Z[k] > p.z - 3) k--; return clamp(k, 0, 9); })(); return { x: X[a], z: Z[k] }; }, nx = () => { let k = a; if (Math.abs(dx) >= 20) { if (dx > 0 && X[k] < p.x + 3) k--; if (dx < 0 && X[k] > p.x - 3) k++; } return { x: X[clamp(k, 0, 7)], z: Z[b] }; };
    let w; if (V && qv && ta === a) w = q; else if (H && !qv && tb === b) w = q; else if (V && H) w = qv ? { x: X[clamp(a - Math.sign(dx), 0, 7)], z: Z[b] } : { x: X[a], z: Z[clamp(b + Math.sign(dz), 0, 9)] }; else if (V) w = qv ? nz() : { x: X[a], z: Z[tb] }; else w = qv ? { x: X[ta], z: Z[b] } : nx();
    const ex = w.x - p.x, ez = w.z - p.z; return Math.abs(ez) > Math.abs(ex) ? { x: w.x - Math.sign(ez) * this.LANE, z: w.z } : { x: w.x, z: w.z + Math.sign(ex) * this.LANE };
  },
  // a crossing far from somebody
  away(p, t) { let best = null, bd = -1; for (let i = 0; i < 7; i++) { const q = { x: this.X[clamp(this.nx(p.x) + (rnd(7) | 0) - 3, 0, 7)], z: this.Z[clamp(this.nz(p.z) + (rnd(5) | 0) - 2, 0, 9)] }, d = dist2(q, t) + rnd(60); if (dist2(p, q) > 40 && d > bd) { bd = d; best = q; } } return best || { x: this.X[3], z: this.Z[4] }; },
  // cars against trees and lamps: the car wins
  falls: [],
  smash(k) {
    for (const s of World.near(k.pos.x, k.pos.z)) { const o = s.o; if (!o || o.down || k.pos.x < s.x0 - 1.5 || k.pos.x > s.x1 + 1.5 || k.pos.z < s.z0 - 1.5 || k.pos.z > s.z1 + 1.5) continue; const v = k.vel, l = v.length() || 1; o.down = [s.x0, s.x1]; s.x0 = s.x1 = 1e9; o.fx = v.x / l; o.fz = v.z / l; o.fv = 1.2; o.fall = .02; o.sol = s; this.falls.push(o); v.multiplyScalar(o.lamp ? .9 : .8); k.sp *= .85; if (dist2(k.pos, G.focus) < 60) { SFX.crash(); FX.burst({ x: o.x, y: 1, z: o.z }, 14, o.lamp ? ['#fff', '#ffe7ae', '#ffd23f'] : ['#2f9e6b', '#8a5a40', '#6cc873'], { sp: 7, up: 8, size: .2 }); } if (k.ai === 'player') { G.shake = Math.max(G.shake, .5); Crime.damage(o.lamp ? 1900 : 1200, o.lamp ? 'Street lamp' : o.k ? 'Tree' : 'Palm tree', k.pos); } }
  },
  lampM(o) { _q.setFromEuler(_e.set(0, o.ry, 0)); if (o.fall) _q.premultiply(_q2.setFromAxisAngle(_v2.set(o.fz, 0, -o.fx), o.fall)); _m.compose(_v.set(o.x, 0, o.z), _q, _s.set(1, 1, 1)); o.a.setMatrixAt(o.i, _m); o.b.setMatrixAt(o.i, _m); o.a.instanceMatrix.needsUpdate = o.b.instanceMatrix.needsUpdate = true; const P = this.halos.geometry.attributes.position; P.setY(o.n, o.fall ? -60 : 6.1); P.needsUpdate = true; },
  // street furniture, boxes and catnip exist only near the player
  stream() {
    const f = G.focus; for (const C of this.ch) { const near = Math.abs(C.x - f.x) < 125 && Math.abs(C.z - f.z) < 145; if (!near && !C.live) continue; C.live = near; if (!C.it) C.it = C.props.map(([id, x, z, ry]) => ({ id, x, z, ry, o: null, t: 0 }));
      for (const i of C.it) { const d = Math.hypot(i.x - f.x, i.z - f.z); if (i.o) { if (i.o.gone) { i.o = null; i.t = G.t + 50; } else if (d > 104) { Props.drop(i.o); i.o = null; } } else if (d < 88 && i.t < G.t && (d > 40 || !i.t)) { i.o = Props.add(i.id, i.x, i.z, i.ry); } }
      for (const [k, P] of [['bx', this.boxes], ['np', this.nips]]) { const q = C[k] ||= this.nook(C, k); if (!q) continue; if (near && !q.o) { const o = P.find(o => !o.at || dist2(o.at, f) > 125); if (o && dist2(q, f) > 25 && G.don.box !== o) { if (o.at) o.at.o = null; o.at = q; q.o = o; const m = o.m; m.position.set(q.x, k === 'np' ? 1 : 0, q.z); if (o.t !== undefined) { o.t = 0; m.visible = true; } } } } }
  },
  nook(C, k) { if (C.K === 'O') return { x: C.x, z: C.z, o: {} }; for (let t = 0; t < 30; t++) { const x = C.x + rnd(-28, 28), z = C.z + rnd(-46, 46), n = k === 'np'; if ((n ? Math.abs(x - C.x) < 14 : Math.abs(x - C.x) > 26) && World.free(x, z, 1.6)) return { x, z, o: null }; } return null; },
  update(dt) {
    const e = G.cam.position, f = G.focus; if ((this.gt = (this.gt || 0) - G.rdt) < 0) { this.gt = .12; this.grow(); for (const c of this.ch) { const x = Math.max(0, Math.abs(c.x - e.x) - 38), z = Math.max(0, Math.abs(c.z - e.z) - 58); c.g.visible = x * x + z * z < 430 * 430; } } if (!G.lock && (this.st = (this.st || 0) - dt) < 0) { this.st = .35; this.stream(); }
    if (this.falls.length) this.falls = this.falls.filter(o => { if (o.fall < 1.45) { o.fv += dt * 5; o.fall = Math.min(1.45, o.fall + o.fv * dt); if (o.lamp) this.lampM(o); else this.gt = 0; if (o.fall >= 1.45 && dist2(o, f) < 50) { Snd.play('thud', { v: .5, r: .7 }); G.shake = Math.max(G.shake, .25); } return true; } if (!o.lamp) { o.ly = (o.ly || 0) + dt; if (o.ly > 5 && o.sk !== 0) { o.sk = Math.max(0, (o.sk ?? 1) - dt * 1.6); this.gt = 0; } } if (dist2(o, f) < 170) return true; o.fall = o.ly = 0; o.sk = 1; [o.sol.x0, o.sol.x1] = o.down; o.down = null; if (o.lamp) this.lampM(o); return false; });
    const b = this.blimp, a = G.t * .012; b.position.set(-150 + Math.cos(a) * 190, 96, Math.sin(a) * 260); b.rotation.y = -a; if (this.bowl && Math.abs(f.z + 232) < 420) { const q = this.gold, t = G.t * .35; q.position.set(Math.cos(t) * 2.6, Math.sin(G.t * .8) * .8, Math.sin(t) * 2.6); q.rotation.y = -t; }
    // the name of the district, in curly letters, like in the big games
    if (Story.i === 6 && !G.lock && G.on) { const n = this.where(f); if (n !== this.zn) { if ((this.zt = (this.zt || 0) + dt) > 1.2) { this.zn = n; this.zt = 0; UI.zone(n); } } else this.zt = 0; }
  },
  start() { for (const c of this.ch) for (const l of c.lamps) if (l.a) { l.lamp = true; const s = World.near(l.x, l.z).find(s => s.thin && Math.abs(s.x0 + .15 - l.x) < .01 && Math.abs(s.z0 + .15 - l.z) < .01); if (s) s.o = l; } this.flora.forEach(o => o.s.o = o); this.boxes = Array.from({ length: 8 }, () => Boxes.add(0, -900)); this.nips = Array.from({ length: 5 }, () => Nip.make(0, -900)); }
});

// ------------------------------------------------------------------ people on the sidewalk
const Crowd = {
  list: [], t: 0, loop(p) { const b = Town.at(p), x = b.i * 76, z = b.j * 116; return [[x + 29.3, z - 49.3], [x + 29.3, z + 49.3], [x - 29.3, z + 49.3], [x - 29.3, z - 49.3]]; },
  // a place on a sidewalk that he can't see at the moment
  place(r0, r1, yard) { const f = G.focus; for (let k = 0; k < 18; k++) { const a = rnd(TAU), r = rnd(r0, r1); let x = f.x + Math.sin(a) * r, z = f.z + Math.cos(a) * r; if (x < -494 || x > 78 || Math.abs(z) > 520) continue; const b = Town.at({ x, z }), cx = b.i * 76, cz = b.j * 116; let lx = clamp(x - cx, -29.3, 29.3), lz = clamp(z - cz, -49.3, 49.3); if (!yard) { if (Math.abs(lx) / 29.3 > Math.abs(lz) / 49.3) lx = Math.sign(lx) * 29.3; else lz = Math.sign(lz) * 49.3; x = cx + lx; z = cz + lz; } const d = Math.hypot(x - f.x, z - f.z); if (d < r0 * .85 || d > r1 * 1.25 || !World.free(x, z, .7)) continue; if (d < 68 && Math.abs(angDiff(Cam.yaw, Math.atan2(x - f.x, z - f.z))) < .95 && World.open(f.x, f.z, x, z, 0, 3)) continue; return { x, z, lx, lz, cx, cz, i: b.i, j: b.j }; } return null; },
  send(h, r0 = 42, r1 = 82) {
    const q = this.place(r0, r1); if (!q) return; let { cx, cz, lx, lz } = q, x0 = cx - 29.3, x1 = cx + 29.3, z0 = cz - 49.3, z1 = cz + 49.3; const side = Math.abs(lx) > 29.2 ? lx > 0 ? 0 : 2 : lz > 0 ? 1 : 3; if (rnd() < .35) { if (side & 1) { const s = q.i === 0 ? -1 : q.i === -6 ? 1 : pick([-1, 1]); s < 0 ? x0 -= 76 : x1 += 76; } else { const s = q.j === 4 ? -1 : q.j === -4 ? 1 : pick([-1, 1]); s < 0 ? z0 -= 116 : z1 += 116; } }
    h.path = [[x1, z0], [x1, z1], [x0, z1], [x0, z0]]; h.wp = side + 1; if (rnd() < .5) { h.path.reverse(); h.wp = 4 - side; } if (q.i === 0 && rnd() < .3) { h.path = [[48.2, q.z - 70], [48.2, q.z + 70]].map(([x, z]) => [x, clamp(z, -515, 515)]); h.wp = rnd(2) | 0; q.x = 48.2; }
    h.pos.set(q.x, 0, q.z); h.vel.set(0, 0, 0); h.r.rotation.set(0, 0, 0); h.r.position.y = 1.7; h.state = 'walk'; h.pose = 'idle'; h.speed = rnd(1.8, 3); h.splats.forEach(s => s.removeFromParent()); h.splats = []; h.jug = 0;
  },
  start() { this.list = Humans.list.filter(h => h.role === 'civ' && h.path && h.state === 'walk'); },
  update(dt) {
    if (G.lock || (this.t -= dt) > 0) return; this.t = .2; if (this.list.some(h => h.dead)) this.list = this.list.filter(h => !h.dead); let n = 0; for (const h of this.list) { const d = dist2(h.pos, G.focus); if (d > (h.state === 'walk' ? 98 : 80) && !['fly', 'film'].includes(h.state)) { this.send(h, this.full ? 12 : 42, 84); if (++n > 3 && !this.full) break; } } this.full = false;
    // people who jumped out of cars, and dogs who go home
    for (const h of Humans.list) if (h.tmp && (dist2(h.pos, G.focus) > 75 || (h.tmp -= .2) <= 0 && dist2(h.pos, G.cam.position) > 40)) h.remove();
  }
};

// ------------------------------------------------------------------ cars, moving and parked. All of them are his, in a way.
const NAMES4 = { sedan: ['Toyota Purrius', 'Honda Civet', 'Nissan Ultimeow'], taxi: ['Yellow Tabby Cab'], open: ['Ford Meowstang', 'Catillac'], sport: ['Lamborkitty', 'Purrari', 'Corvette Stinkray'], van: ['K-9 Patrol. It smells like K-9.'], truck: ['Fish Truck. Finally.'] };
const Traffic = {
  on: false, t: 0, n: 20, cols: ['#ff5f7e', '#ffd23f', '#22b8b0', '#fff3e6', '#7c5cff', '#8fd6ea'], sc: ['#ff2f5e', '#ffb52e', '#1ec8a8', '#ffffff'],
  kind() { const r = rnd(); return r < .46 ? 'sedan' : r < .6 ? 'taxi' : r < .75 ? 'open' : r < .9 ? 'sport' : 'truck'; },
  make(o) { const kind = o.kind || this.kind(); return new Car({ x: 0, z: 0, kind, col: kind === 'taxi' ? '#ffc21f' : kind === 'truck' ? '#5aa9d8' : pick(kind === 'sport' ? this.sc : this.cols), tf: true, ...o }); },
  clear() { this.on = false; Cars.list.forEach(c => c.tf && c.ai !== 'player' && c.remove()); },
  start(near) { this.on = true; if (near) { Cars.list.forEach(c => c.tf && c.ai !== 'player' && c.remove()); Cars.list = Cars.list.filter(c => !c.dead); for (let i = 0; i < this.n; i++) this.make({ ai: 'loop' }).warp(30, 165); this.park(true); Crowd.full = true; Crowd.t = 0; } },
  park(all) {
    const f = G.focus; let n = Cars.list.filter(c => c.spot && !c.dead).length; for (const C of Town.ch) { if (Math.abs(C.x - f.x) > 130 || Math.abs(C.z - f.z) > 160) continue; for (const q of C.park) { const d = Math.hypot(q[0] - f.x, q[1] - f.z), c = q.c; if (c) { if (c.dead || c.spot !== q || Math.hypot(c.pos.x - q[0], c.pos.z - q[1]) > 6) { q.c = null; q.t = G.t + 60; if (c.spot === q) c.spot = null; } continue; } if (n >= (In.touch ? 12 : 20) || d > 118 || (!all && d < 60) || q.t > G.t || Cars.list.some(k => Math.hypot(k.pos.x - q[0], k.pos.z - q[1]) < 5.5)) continue; const k = this.make({ x: q[0], z: q[1], yaw: q[2] }); k.spot = q; q.c = k; n++; if (!all) return; } }
  },
  update(dt) {
    if (!this.on || G.lock || (this.t -= dt) > 0) return; this.t = .3; const f = G.focus; let n = 0; for (const c of Cars.list) { if (c.dead || c.wasStory) continue; const d = dist2(c.pos, f); if (c.ai === 'loop') { n++; if (d > 178) c.warp(); } else if ((c.tf || c.kind === 'van') && !c.ai && !c.chad && (d > 150 || (c.sunk && d > 30) || (c.left && G.t > c.left + 9 && d > 52) || (c.hulk && G.t > c.hulk + 14 && d > 55))) c.remove(); }
    const H = Cars.list.filter(c => c.hulk && !c.dead); if (H.length > 9) { const c = H.sort((a, b) => a.hulk - b.hulk)[0]; FX.burst(c.pos, 16, ['#8a849c', '#4a4058', '#fff'], { sp: 4, up: 5, size: .5, g: -1 }); c.remove(); } if (n < this.n && Cars.list.length < 64) this.make({ ai: 'loop' }).warp(); this.park();
  },
  // bang: everybody in a car has the same idea
  scare(p, r = 30) { for (const c of Cars.list) if (c.ai === 'loop' && !(c.panic > 1) && dist2(c.pos, p) < r) { if (rnd() < .3 && Humans.list.length < 74) { Burn.bail(c); c.ai = null; c.tf = true; c.left = G.t; } else c.panic = rnd(5, 9); } }
};

// ------------------------------------------------------------------ fire. Cartoon fire.
const Burn = {
  start(c, t = rnd(1.5, 2.4)) { if (c.burn > 0 || c.hulk || c.sunk || c.dead || c.wasStory) return; c.burn = t; c.still = false; if (c.ai === 'loop') { this.bail(c); c.ai = null; } else if (c.crew) War.bail(c); if (c.ai !== 'player') c.ai = null; if (c.ai === 'player') UI.pop(c.pos, 'IT IS ON FIRE. GET OUT.', true); if (dist2(c.pos, G.focus) < 40) Snd.play('alarm', { v: .2, max: 2 }); },
  // the driver leaves. Quickly.
  bail(c) { if (c.dr) { c.dr.g.visible = false; } const s = Math.sin(c.yaw), k = Math.cos(c.yaw), h = new Human({ x: c.pos.x + k * 2.2, z: c.pos.z - s * 2.2, hi: rnd() < .5 }); h.tmp = 14; h.path = Crowd.loop(c.pos); h.state = 'walk'; h.flee(c.pos, 6); h.say(deal(J.owner), 2.4); return h; },
  step(c, dt) { c.burn -= dt; const p = c.pos, s = Math.sin(c.yaw), k = Math.cos(c.yaw); for (let i = 0; i < 2; i++) if (rnd() < dt * 40) { const z = rnd(-1.6, 2.2), x = rnd(-.9, .9); FX.one(p.x + k * x + s * z, p.y + 1.3, p.z - s * x + k * z, rnd(-.6, .6), rnd(2.5, 5), rnd(-.6, .6), pick(['#ffd23f', '#ff8a1f', '#ff4f2e', '#4a4058']), rnd(.3, .6), .7, -3, -.4); } if (c.burn <= 0) this.pop(c); },
  pop(c) {
    c.burn = 0; if (c.ai === 'player') { Drive.explode(c); return; } const mine = c.mine > G.t; c.hulk = G.t; c.ai = null; c.dmg = 9; c.vy = rnd(8, 12); c.spinV = rnd(-5, 5); c.wreckT = 4; c.still = false; MAT.burnt ||= new THREE.MeshLambertMaterial({ color: '#2b2530' }); c.g.traverse(m => { if (m.isMesh) { if (m === c.g.bodyMesh) m.material = MAT.burnt; else m.visible = false; } }); this.blow(c.pos, 1, mine); if (mine) { Crime.damage(c.kind === 'van' ? 26000 : 12000, c.kind === 'truck' ? 'Fish truck. The horror.' : NAMES4[c.kind]?.[0].split('.')[0] || 'Car', c.pos); Score.hit(c.pos, 'boom'); }
    if (c.kind === 'truck') for (let i = 0; i < 26; i++) Guns.shoot('sard', _v.copy(c.pos).setY(2.4), new V3(rnd(-9, 9), rnd(9, 19), rnd(-9, 9)), { own: 'sky', id: 'tuna' }); after(12, () => c.dmg = 0);
  },
  blow(p, k = 1, mine) {
    const q = _c3.copy(p).clone(); Boom.at(q); if (k > 1) { Boom.star(q, 1.7); G.shake = 1.8; } Traffic.scare(q, 45); for (const c of Cars.list) { const d = dist2(c.pos, q); if (d > 7.5 * k || d < .1 || c.hulk || c.dead) continue; const x = (c.pos.x - q.x) / d, z = (c.pos.z - q.z) / d; if (c.ai === 'player') { c.dmg += 3; c.vy = 7; c.vel.x += x * 9; c.vel.z += z * 9; continue; } if (mine) c.mine = G.t + 6; c.still = false; c.vel.x += x * 8; c.vel.z += z * 8; c.vy = Math.max(c.vy, 5); c.hp -= 6; if (c.hp <= 0) this.start(c, rnd(.3, 1)); }
    Props.near(q, 7 * k, o => { if (o.T.boom && !o.lit) { o.lit = 1; this.prop(o, mine); } }); const d = G.don, l = dist2(d.pos, q); if (!G.lock && G.who === 'don' && d.mode === 'foot' && l < 6 * k && Math.abs(d.pos.y - q.y) < 5) { Life.hurt(16, q, 13, 15); d.cat.setForm('soot'); d.formT = 7; }
  },
  prop(o, mine = true) { after(rnd(.3, .8), () => { if (o.gone) return; const p = o.p.clone(), big = o.T.boom > 1; Props.drop(o); this.blow(p, o.T.boom, mine); if (big && !(this.gasT > G.t)) { this.gasT = G.t + 20; UI.card('GAS STATION: CLOSED', 'It was a good gas station.', '', 'bad', 2.6); G.slow(.3, .7); } }); }
};

// ------------------------------------------------------------------ counting. "Bowling" is a sport.
const Score = {
  n: 0, t: 0, all: 0,
  hit(p, how) { this.all++; Jobs.count?.(how); if (how === 'car' || how === 'boom') { this.n++; this.t = 2.6; if (this.n >= 3) { UI.pop(p, this.n >= 10 ? `STRIKE! ${this.n} PINS` : `BOWLING x${this.n}`); if (this.n === 10) { Snd.play('cheer', { v: .4, max: 3 }); G.slow(.35, .6); UI.card('STRIKE!', 'They are all fine. They are just very far away.', '', '', 2.6); } } } },
  update(dt) { if ((this.t -= dt) < 0) this.n = 0; }
};

// ------------------------------------------------------------------ dogs with tennis balls against raccoons with ketchup
const War = {
  on: null,
  dog(x, z) { const h = new Human({ role: 'officer', kind: deal(Zoo.cops), shirt: '#3a5a94', pants: '#22335e', vest: '#ff8a3d', police: true, style: 'short', tool: 'gun', angry: true, x, z, state: 'war' }); h.war = true; h.brv = 3; h.cd = rnd(.4, 1.6); h.sd = rnd() < .5 ? 1 : -1; return h; },
  // v: does the street run north to south? The raccoons stand on the side of the player.
  battle(x, z, v, o = {}) {
    if (this.on) return false; const s = o.side ?? (v ? Math.sign(G.focus.z - z) : Math.sign(G.focus.x - x)) ?? 1, at = (a, b) => v ? [x + b, z + a * s] : [x + a * s, z + b], W = this.on = { x, z, t: 0, dogs: [], coons: [], bar: [] }, yaw = v ? Math.PI / 2 : 0;
    Cars.list.forEach(c => { if (c.tf && c.ai !== 'player' && Math.hypot(c.pos.x - x, c.pos.z - z) < 20) c.remove(); }); const car = (a, b, k, col, q) => { const [X, Z] = at(a, b); return new Car({ kind: k, col, x: X, z: Z, yaw: yaw + q, tf: true }); }; car(-9, -2.2, 'van', '#ffffff', .35); car(-10, 3, 'van', '#ffffff', -.5); car(9, 2.4, 'open', '#7c3fd0', .3); if (o.taxi) W.taxi = car(1, 2.6, 'taxi', '#ffc21f', .8); else car(7.4, -3.4, 'sedan', '#22b8b0', -.4);
    [[-4, 5], [4, -5.2], [5, 5.4]].forEach(([a, b]) => { const [X, Z] = at(a, b); const q = Props.add('barrel', X, Z); if (q) W.bar.push(q); }); const n = o.n || 4; for (let i = 0; i < n; i++) after(i * .06, () => { const [X, Z] = at(-10 - (i % 2) * 2.5, (i - (n - 1) / 2) * 2.6), h = this.dog(X, Z); h.yaw = Math.atan2(x - X, z - Z); W.dogs.push(h); const [A, B] = at(9 + (i % 2) * 2.5, (i - (n - 1) / 2) * 2.6), c = new Coon(A, 0, B, { hp: 3 }); c.state = 'fight'; c.war = W; c.cool = rnd(.3, 1.4); W.coons.push(c); }); return true;
  },
  // he shoots, he waits, he looks at the ball. He wants the ball.
  think(h, dt) {
    if (h.fetch || h.look) { const k = K9.think(h, dt); if (k !== null) return k; } const p = h.pos; let T = h.tgt; if (!T || T.dead || T.hp <= 0) { T = h.tgt = null; let bd = 34; for (const c of Coons.list) if (c.hp > 0) { const d = dist2(c.pos, p); if (d < bd) { bd = d; T = h.tgt = c; } } } h.pose = 'idle'; h.side = 0; if (!T) { h.happy = G.t + .5; return 0; } const d = dist2(p, T.pos); h.yaw = dampAng(h.yaw, Math.atan2(T.pos.x - p.x, T.pos.z - p.z), 9, dt); h.atk = (h.atk || 0) - dt; if ((h.sT = (h.sT || 0) - dt) < 0) { h.sT = rnd(1, 2.4); h.sd = pick([-1, 0, 1]); }
    const s = Math.sin(h.yaw), c = Math.cos(h.yaw); if (h.sd && d < 24) { p.x += c * h.sd * 3 * dt; p.z -= s * h.sd * 3 * dt; h.side = 3; } if ((h.cd -= dt) < 0 && d < 28) { h.cd = rnd(.4, 1.1); this.ball(h, T.pos, T.vel, 1.1); } return d > 20 ? 6 : d < 7 ? -3 : 0;
  },
  ball(h, t, v, up = 1) { const p = h.pos, y = 2.1 * (h.o.size || 1), l = Math.hypot(t.x - p.x, t.z - p.z) || 1, sp = 27, k = l / sp, a = Math.atan2(t.x + (v?.x || 0) * k * .6 - p.x, t.z + (v?.z || 0) * k * .6 - p.z) + rnd(-.06, .06), o = new V3(p.x + Math.sin(a) * 1.3, p.y + y, p.z + Math.cos(a) * 1.3); if (!Guns.clear(o, t.x, t.y + 1.2, t.z)) return false; Guns.shoot('ten', o, new V3(Math.sin(a) * sp, (t.y + up - o.y) / k + 3 * k, Math.cos(a) * sp), { own: 'cop' }); h.atk = .3; if (dist2(p, G.focus) < 45) Snd.play('pop', { v: clamp(.4 - dist2(p, G.focus) / 130, .05, .4), r: .8, wob: .15 }); return true; },
  hurt(h) { if (!h.war || dist2(h.pos, G.focus) > 50 || (h.brv -= .8) > 0) return; h.war = false; h.tmp = 9; h.path = [[h.pos.x + rnd(-60, 60), h.pos.z + rnd(-60, 60)]]; h.speed = 7; h.wasState = 'walk'; h.say(deal(['I am playing dead. It is a trick I know.', 'Tell my ball... I love her.', 'Medic! And a snack!']), 2.6); },
  // now it is personal
  mad(h) { h.war = false; h.foe = 'officer'; h.K = Foes.kinds.officer; h.wasState = 'chase'; h.cool = 1.4; if (Crime.stars < 3) Crime.set(Math.min(3, Crime.cap)); },
  // two raccoons in a car. One of them can drive.
  crew(c) { c.crew = [0, 1].map(i => { const r = new Coon(c.pos.x, 0, c.pos.z, { hp: 2 }); r.state = 'ride'; r.car = c; r.seat = i; r.cool = rnd(.5, 1.5); return r; }); return c; },
  bail(c) { const L = c.crew; c.crew = null; L?.forEach((r, i) => { if (r.dead || r.hp <= 0) return; r.state = 'fly'; r.soft = true; r.car = null; const a = c.yaw + (i ? -1.5 : 1.5); r.vel.set(Math.sin(a) * 6 + c.vel.x * .3, 9, Math.cos(a) * 6 + c.vel.z * .3); }); },
  update(dt) {
    const W = this.on; if (!W) return; W.t += dt; if ((this.t = (this.t || 0) - dt) > 0) return; this.t = .3; const D = W.dogs.filter(h => !h.dead && h.war), C = W.coons.filter(c => !c.dead && c.hp > 0), far = Math.hypot(W.x - G.focus.x, W.z - G.focus.z); C.forEach(c => { let b = null, bd = 30; if (!c.mad) for (const h of D) if (h.state !== 'fly' && h.state !== 'down') { const d = dist2(h.pos, c.pos); if (d < bd) { bd = d; b = h; } } c.tgt = b || (!c.mad && dist2(c.pos, G.focus) > 26 ? D[0] || null : null); });
    if (W.t < 1.5) return; if (!C.length && D.length && !W.won) { W.won = 1; const h = D[0]; h.say('WHO IS A GOOD BOY? US!', 2.6); D.forEach(h => { h.war = false; h.tmp = 16; h.path = [[h.pos.x + rnd(-70, 70), h.pos.z + rnd(-70, 70)]]; h.wasState = 'walk'; h.happy = G.t + 8; if (h.state === 'war') h.state = 'walk'; h.speed = 4; }); } if (!D.length && C.length && !W.won) { W.won = 2; C[0].say(deal(J.coon), 2.4); }
    if ((!D.length && !C.length) || far > 135) { W.coons.forEach(c => far > 60 && c.remove()); W.dogs.forEach(h => { if (!h.dead && !h.foe) { h.war = false; if (h.state === 'war') h.state = 'walk'; h.wasState = 'walk'; h.path ||= Crowd.loop(h.pos); far > 60 ? h.remove() : h.tmp ||= 9; } }); C.forEach(c => { if (!c.dead) { c.state = 'leave'; c.t = 0; } }); const bar = W.bar; after(20, () => bar.forEach(o => !o.gone && Props.drop(o))); this.on = null; }
  }
};

// ------------------------------------------------------------------ every few seconds something happens
const Chaos = {
  t: 9, ev: [], hush: false,
  street(d) { const f = G.focus, v = Math.abs(f.x - Town.X[Town.nx(f.x)]) < Math.abs(f.z - Town.Z[Town.nz(f.z)]); if (v) { const s = Math.cos(Cam.yaw) >= 0 ? 1 : -1; let z = f.z + s * d; if (Math.abs(z) > 505) z = f.z - s * d; const c = Town.Z[Town.nz(z)]; if (Math.abs(z - c) < 16) z = c + (z < c ? -16 : 16); return { x: Town.X[Town.nx(f.x)], z, v }; } const s = Math.sin(Cam.yaw) >= 0 ? 1 : -1; let x = f.x + s * d; if (x > 20 || x < -470) x = f.x - s * d; const c = Town.X[Town.nx(x)]; if (Math.abs(x - c) < 15) x = c + (x < c ? -15 : 15); return { x, z: Town.Z[Town.nz(f.z)], v }; },
  acts: {
    battle() { if (War.on || Coons.list.length > 3) return false; const q = Chaos.street(74); return War.battle(q.x, q.z, q.v); },
    // the police follow the raccoons. The raccoons follow nobody.
    chase() { if (Cars.list.some(c => c.ai === 'gang')) return false; const c = War.crew(Traffic.make({ kind: 'open', col: '#7c3fd0', ai: 'loop' })); c.warp(70, 130); c.ai = 'gang'; c.tf = true; const s = Math.sin(c.yaw), k = Math.cos(c.yaw), v = new Car({ kind: 'van', col: '#ffffff', x: c.pos.x - s * 15, z: c.pos.z - k * 15, yaw: c.yaw, ai: 'van', tf: true }); v.prey = c; c.prey = v; c.flee = { x: Town.X[Town.nx(G.focus.x)], z: Town.Z[Town.nz(G.focus.z)] }; c.sp = v.sp = 18; Chaos.ev.push({ t: 40, c, v }); return true; },
    // someone looked at his phone
    panic() { const L = Cars.list.filter(c => c.ai === 'loop' && dist2(c.pos, G.focus) < 110); if (!L.length) return false; const c = pick(L); c.panic = 14; c.to = G.focus; c.hp = 2; after(14, () => c.to = null); return true; },
    // ten penguins on a school trip. They always walk like this. Nobody knows why.
    pins() { const q = Chaos.street(66), f = G.focus; if (!q.v) return false; Chaos.pins(q.x, q.z, f.z < q.z ? 0 : Math.PI); return true; },
    driveby() { if (Crime.stars > 2 || Cars.list.some(c => c.ai === 'gang')) return false; const c = War.crew(Traffic.make({ kind: 'open', col: '#7c3fd0', ai: 'loop' })); c.warp(70, 130); c.ai = 'gang'; c.sp = 16; Chaos.ev.push({ t: 22, c }); return true; }
  },
  pins(x, z, yaw) { const s = Math.sin(yaw), c = Math.cos(yaw), L = []; for (let r = 0; r < 4; r++) for (let i = 0; i <= r; i++) { const a = (i - r / 2) * 1.02, b = r * .95, h = new Human({ kind: 'penguin', role: 'civ', shirt: '#ffffff', pants: '#ffffff', x: x + c * a + s * b, z: z - s * a + c * b, yaw: yaw + Math.PI, style: 'short', belly: true, size: .9 }); h.tmp = 60; h.state = 'idle'; h.path = Crowd.loop(h.pos); L.push(h); } L[0].say('Stay in formation, kids!', 2.6); return L; },
  bag: [], next() { if (!this.bag.length) this.bag = ['battle', 'chase', 'panic', 'driveby', 'chase', 'panic', 'pins'].sort(() => rnd() - .5); return this.bag.pop(); },
  update(dt) {
    this.ev = this.ev.filter(e => { e.t -= dt; const c = e.c; if (c.dead || c.ai !== 'gang') { if (e.v && !e.v.dead && e.v.ai === 'van') { e.v.prey = null; if (Crime.stars < 2) e.v.join(); } return false; } if (e.v && dist2(c.pos, G.focus) > 175 && e.t < 30) { c.remove(); if (e.v.ai === 'van') e.v.remove(); return false; } if (e.t < 0) { c.flee ||= Town.away(c.pos, G.focus); c.prey = e.v || null; if (dist2(c.pos, G.focus) > 120) { c.remove(); if (e.v && e.v.ai === 'van') e.v.remove(); return false; } } return true; });
    if (Story.i !== 6 || !G.on || G.lock || Life.busy || this.hush || Mom.on) return; if ((this.t -= dt) > 0) return; this.t = this.acts[this.next()]() === false ? 2 : rnd(13, 24);
  },
  clear() { this.ev = []; War.on = null; this.hush = false; this.t = 8; Cars.list.forEach(c => (c.ai === 'gang' || c.prey || c.crew) && c.remove()); Humans.list.forEach(h => (h.war || h.tmp) && h.remove()); }
};

// ------------------------------------------------------------------ small jobs. One sentence each.
const Jobs = {
  on: null, icons: [], spots: [['rage', 30, 100], ['turf', -146, 63], ['hot', -34, -100], ['rage', -190, 6], ['hot', -300, -174], ['turf', -346, 180], ['rage', -414, -300], ['turf', -220, 410], ['hot', 30, 330], ['rage', 60, -300], ['hot', -450, 330], ['turf', -120, -400]],
  T: { rage: { n: 'RAMPAGE', c: '#ff3e6e', s: 'Hit 25 animals. With anything. 60 seconds.', t: 60, goal: 25 }, turf: { n: 'TURF WAR', c: '#ff8a1f', s: 'This is raccoon land. Change that.', t: 90, goal: 12 }, hot: { n: 'HOT CAR', c: '#23b7ff', s: 'Steal the marked car. Bring it to the light.', t: 100, goal: 1 } },
  build() { this.spots.forEach(([k, x, z]) => { const T = this.T[k], g = Grp(x, 1.7, z), b = new Build(), c = T.c; b.sph(.34, '#fff', 0, 0, .62, { sx: .5, seg: 10 }); b.sph(.08, '#1d1a26', .16, .06, .72, { seg: 6 }); b.sph(.08, '#1d1a26', -.16, .06, .72, { seg: 6 }); b.box(.09, .09, 1.5, '#fff', 0, 0, -.2); for (let i = 0; i < 4; i++) b.box(.07, .7 - i * .12, .08, '#fff', 0, 0, .2 - i * .3); b.cyl(.32, .4, '#fff', 0, 0, -1.05, { rx: Math.PI / 2, top: .2, rz2: .3, seg: 4 }); const m = b.mesh(); m.scale.setScalar(1.25); const y = new THREE.Mesh(this.cy ||= new THREE.CylinderGeometry(1.7, 1.7, 16, 22, 1, true), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Color(c) } }, vertexShader: 'varying float y;void main(){y=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 c;varying float y;void main(){gl_FragColor=vec4(c,pow(1.-y,1.6)*.85);}' })); y.position.y = 6.3; g.add(m, y, halo(c, 4, .5)); G.scene.add(g); this.icons.push({ k, x, z, pos: g.position, g, m, t: 0 }); }); },
  get free() { return Story.i === 6 && !this.on && !Chaos.hush && !G.lock && !Life.busy; },
  start(o) {
    const T = this.T[o.k]; this.on = { ...T, nm: T.n, k: o.k, o, left: T.t, n: 0, L: [] }; o.t = 100; const J1 = this.on; UI.card(T.n, T.s, '', '', 2.8); Snd.play('reload', { v: .5 }); SFX.star(); Guns.sel.don ||= 3; Guns.hud(true); if (o.k === 'rage') this.count = () => { J1.n++; this.hud(); if (J1.n >= J1.goal) this.end(true); };
    if (o.k === 'turf') { J1.w = 0; this.wave(); } if (o.k === 'hot') { const a = Town.away(o, o), c = J1.car = new Car({ kind: 'sport', col: '#ff2f5e', x: 0, z: 0, tf: true }); c.wasStory = false; const i = Town.nx(o.x), n = Town.nz(o.z); c.put(rnd() < .5 ? 0 : 2, i, clamp(n + pick([-1, 1]), 1, 8), .5); c.vel.set(0, 0, 0); c.hp = 60; G.mark = c.pos; J1.to = new V3(a.x, 0, a.z); } this.hud();
  },
  wave() { const J1 = this.on, o = J1.o; J1.w++; for (let i = 0; i < 4; i++) after(i * .35, () => { if (this.on !== J1) return; const p = Foes.spot(12, 20), c = new Coon(p.x, 0, p.z, { hp: 2, hop: true }); c.vel.set(0, 12, 0); c.mad = true; c.job = J1; J1.L.push(c); c.onDown = () => { J1.n++; this.hud(); if (J1.n >= J1.goal) this.end(true); else if (J1.n % 4 === 0) this.wave(); }; }); },
  hud() { const j = this.on; if (!j) return; Story.setGoal(j.k === 'hot' ? `${G.don.car === j.car ? 'Bring it to <b>the light</b>. It is a rental.' : 'Steal <b>the red car</b>.'} ${Math.ceil(j.left)}` : `<b>${j.n} / ${j.goal}</b> &nbsp; ${Math.ceil(j.left)}`); },
  end(ok) { const j = this.on; if (!j) return; this.on = null; this.count = null; G.mark = null; Story.setGoal(''); j.L.forEach(c => { if (!c.dead && c.hp > 0) { c.state = 'leave'; c.t = 0; } }); if (ok) { G.stats.jobs = (G.stats.jobs || 0) + 1; SFX.passed(); UI.card(j.nm, deal(['Reward: one (1) used sardine', 'Reward: respect. And $4.', 'Reward: he will take a nap about this', 'Reward: a coupon. It is expired.']), 'PASSED', '', 3.6); Crime.heat = Math.min(Crime.heat, 2.4); } else { SFX.sad(); UI.card(j.nm, deal(['Failed. He says he was not even trying.', 'Failed. He blames the pigeon.', 'Failed. Nobody saw it. Nobody.']), '', 'bad', 2.8); } },
  update(dt) {
    const f = G.focus, j = this.on; for (const o of this.icons) { if (o.t > 0) o.t -= dt; const d = dist2(o, f), v = this.free && o.t <= 0 && d < 260; o.g.visible = v; if (!v) continue; o.m.rotation.y = G.t * 2; o.m.position.y = Math.sin(G.t * 2.4) * .2; if (d < 3 && G.who === 'don' && G.don.pos.y < 3) this.start(o); }
    if (!j) return; if (Story.i !== 6) { this.on = null; this.count = null; return; } if (Life.busy) { this.end(false); return; } if (G.lock) return; j.left -= dt; if ((this.ht = (this.ht || 0) - dt) < 0) { this.ht = .5; this.hud(); } if (j.left <= 0) { this.end(false); return; }
    if (j.k === 'hot') { const mine = G.don.car === j.car && G.don.mode === 'car'; G.mark = mine ? j.to : j.car.pos; j.car.dmg = Math.min(j.car.dmg, 9); if (mine && !j.st) { j.st = 1; if (Crime.stars < 2) Crime.set(2); } if (j.car.dead || j.car.hulk || j.car.sunk) this.end(false); else if (mine && dist2(j.car.pos, j.to) < 6) this.end(true); }
  }
};

// ------------------------------------------------------------------ the free city, and how it begins
Object.assign(Story, {
  // in the open world people talk one at a time, and not all the time
  quiet(sec) { if (this.i !== 6 || G.lock) return false; if (this.qt > G.t) return true; this.qt = G.t + sec; return false; },
  spots: [[33, -30], [10, -52], [30, 8], [31, 27], [0, 51.5], [31, -9]],
  async free(first) {
    this.i = 6; Jobs.on = null; Traffic.start(first || !Traffic.on); if (!first) Crowd.full = true; Chaos.t = 7; Crime.cap = 6; Crime.pin = false; this.tunaUp = false; this.setGoal(''); if (first) await this.opener(); else UI.help('<b>The city is yours.</b> Steal a car: <kbd>F</kbd>. Map: <kbd>M</kbd>. Yellow light: story. Fish bone: small jobs.', 9, '<b>The city is yours.</b> Steal a car: <b>Use</b>. Tap the small map for the big one. Yellow light: story. Fish bone: small jobs.');
    // the yellow light: the next part of the story. Nobody has to go there.
    for (; ;) { const n = Main.next(); if (n > 5) return Seq.until(() => false); const [x, z] = this.spots[n], p = this.door = { x, z, n }; await Seq.until(() => { if (!Jobs.on && !Chaos.hush) G.mark = p; return this.ask && dist2(G.don.pos, p) < 5; }); this.ask = false; this.door = null; G.mark = null; Main.play(n); return; }
  },
  // two minutes of crime, no conversation
  async opener() {
    const D = G.don, C = G.coo; UI.fade(true); Chaos.hush = true; D.pos.set(38.5, 0, 148); D.yaw = Math.PI; Cam.free(Math.PI); Cam.pitch = .22; C.pos.set(40.8, 2, 149); Guns.sel.don = 3; Guns.hud(true); G.focus = D.pos; Traffic.start(true); Town.stream(); Crowd.full = true; War.battle(38, 128, true, { side: 1, n: 5, taxi: true }); const W = War.on; W.x = 38; Crime.cap = 0; UI.fade(false); G.lock = false; Life.safe = 2.5;
    for (let i = 0; i < 6; i++) { const h = Crowd.list[i]; if (h) { h.pos.set(38 + (i % 2 ? 1 : -1) * rnd(3.6, 8.5), 0, 134 + rnd(-6, 8)); h.state = 'walk'; h.flee({ x: 38, z: 120 }, 7); } } this.setGoal('<b>Shoot.</b> ' + (In.touch ? '' : '<kbd>E</kbd> or click. ') + 'Yes, everybody.'); await Seq.real(1.5); W.taxi.mine = 0; Burn.start(W.taxi, .5); await Seq.real(1.2); this.bark('don', 'I went out for MILK.'); const n0 = Score.all; let t = 0; const up = () => Coons.list.filter(c => c.hp > 0).length + Humans.list.filter(h => h.war).length; await Seq.until(() => (t += G.dt) > 13 || (t > 2.5 && (Score.all - n0 >= 5 || up() < 3)) || D.mode === 'car');
    // his ride
    let k = null; if (D.mode !== 'car') {
      // it comes over the fire. The owner drives like that every day.
      const f = D.pos, z1 = clamp(f.z - 4, 70, 158), z0 = z1 - 56, x = f.x > 38.5 ? 35 : 41.4; k = new Car({ kind: 'sport', col: '#ff4fa0', x, z: z0, yaw: 0, tf: true }); k.hp = 80; k.wasStory = true; let q = 0, air = true; Snd.play('peel', { v: .5, max: 1.6 }); G.mark = null; Cars.list.forEach(c => { if (c !== k && c.ai !== 'player' && Math.abs(c.pos.x - x) < 3.4 && c.pos.z > z1 - 15 && c.pos.z < z1 + 5) c.pos.x = x > 38 ? 33.6 : 42.6; });
      Life.safe = 3; G.slow(.45, .9); Cam.shot(x + (x > 38 ? -3.6 : 3.6), .9, z1 - 9, x, 6, z0 + 20, { fov: 62, follow: () => _c3.set(k.pos.x, k.pos.y + 1, k.pos.z) }); await new Promise(ok => G.timers.push(dt => { if (Life.busy) { ok(); return true; } q += dt; const u = Math.min(1, q / 1.25); k.vel.set(0, 0, 0); k.vy = 0; k.pos.x = x; if (u < 1) { k.pos.z = lerp(z0, z1 - 13, u); k.pos.y = 30 * u * (1 - u); k.pitch = (u - .5) * .8; k.g.rotation.x = k.pitch; return false; } if (air) { air = false; k.pos.y = 0; G.shake = 1; SFX.crash(); Snd.play('skid', { v: .6, max: 1.3 }); FX.burst(k.pos, 26, ['#ffd23f', '#fff', '#ff8a1f'], { sp: 9, up: 6, size: .2 }); } const w = Math.min(1, (q - 1.25) / .8); k.pos.y = 0; k.pitch = 0; k.pos.z = lerp(z1 - 13, z1, 1 - (1 - w) * (1 - w)); k.yaw = Math.sin(w * Math.PI) * .3; if (w < 1) return false; k.yaw = 0; k.wasStory = false; if (Cam.mode === 'shot') Cam.free(Math.atan2(k.pos.x - D.pos.x, k.pos.z - D.pos.z)); Burn.bail(k).say('I LEFT IT RUNNING! WHY DID I SAY THAT?!', 3, true); ok(); return true; })); G.mark = k.pos; this.setGoal('<b>Steal the pink car.</b> ' + (In.touch ? 'Tap <b>Use</b>.' : '<kbd>F</kbd>')); await Seq.until(() => D.mode === 'car' || k.dead || k.hulk); G.mark = null; }
    Crime.cap = 3; Crime.set(3); for (let i = 0; i < 2; i++) { const v = new Car({ kind: 'van', col: '#ffffff', x: 38 + i * 3, z: Math.min(D.pos.z + 34 + i * 9, 510), yaw: Math.PI, ai: 'van', tf: true }); v.sp = 20; } this.setGoal('<b>Lose the police.</b>'); UI.help('<kbd>W</kbd> gas. <kbd>S</kbd> brake. It has a brake! <kbd>Shift</kbd> drift. <kbd>E</kbd> shoot.<br>The sidewalk is also a road, if you believe in yourself.', 9, 'Stick up: gas. Stick down: brake. It has a brake!<br>The sidewalk is also a road, if you believe in yourself.');
    t = 0; await Seq.until(() => { if (k && t < 24) k.dmg = Math.min(k.dmg, 7); return false || (t += G.dt) > 38 || (Crime.stars === 0 && t > 6); }); Crime.cap = 6; Crime.upT = G.t + 30; Chaos.hush = false; Chaos.t = 12; Tok.next = Poster.next = G.t + 45; this.setGoal(''); Main.seen(); SFX.passed(); UI.card('Vice Kitty', 'The whole city is yours. Please do not ask how.', '', '', 4.2); await Seq.real(5); UI.help('Yellow light: the story. Fish bones: small jobs. <kbd>M</kbd>: the map.<br>Everything else: also yours.', 9, 'Yellow light: the story. Fish bones: small jobs. Tap the small map for the big one.<br>Everything else: also yours.');
  }
});
