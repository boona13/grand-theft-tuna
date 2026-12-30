'use strict';
// Flips. Nobody in a crime movie needs them, and everybody does them.
const Tricks = {
  // p: points, d: seconds, f(k): how the body turns (x = head over tail, y = spin, z = roll) while k goes from 0 to 1
  T: {
    front: { n: 'Front flip', p: 100, d: .5, f: k => [TAU * k, 0, 0] }, back: { n: 'Backflip', p: 120, d: .5, f: k => [-TAU * k, 0, 0] }, left: { n: 'Barrel roll', p: 120, d: .5, f: k => [0, 0, -TAU * k] }, right: { n: 'Barrel roll', p: 120, d: .5, f: k => [0, 0, TAU * k] },
    nap: { n: 'Mid-air nap', p: 260, d: 1.05, up: 7, g: .42, f: k => [0, 0, Math.PI * (k < .22 ? k / .22 : k > .8 ? 1 + (k - .8) / .2 : 1)], o: { lid: 1.4, sit: 0, speed: 0, gun: 0, trick: 'nap' }, go: a => { Snd.play('purr', { v: .5, max: .9 }); UI.pop(a.pos, 'Zzz'); } },
    loaf: { n: 'The Flying Loaf', p: 200, d: .72, f: k => [0, TAU * 2 * k, 0], o: { sit: 0, lid: .3, gun: 0, speed: 0, trick: 'loaf' } },
    heli: { n: 'Tail-icopter', p: 220, d: .85, up: 12, f: k => [.35 * Math.sin(k * Math.PI), TAU * 4 * k, 0], o: { gun: 0, scared: 1, trick: 'heli' }, go: () => { for (let i = 0; i < 5; i++) Snd.play('whoosh', { v: .3, r: 1.5, delay: i * .13 }); } },
    kung: { n: 'Kung Paw', p: 260, d: .75, up: 8, f: k => [-.25 * Math.sin(k * Math.PI), TAU * (k < .3 ? k * .8 : k > .7 ? .24 + (k - .7) * 2.533 : .24), .5 * Math.sin(k * Math.PI)], o: { scared: 1, gun: 0, trick: 'kung' }, go: () => { G.slow(.35, .4); SFX.meow('angry'); } },
    loop: { n: 'Loop-de-coo', p: 180, d: .75, f: k => [-TAU * k, 0, 0], go: a => { a.vel.y = 9; } }, cork: { n: 'Corkscrew', p: 150, d: .55, f: k => [0, 0, TAU * k] }, cork2: { n: 'Corkscrew', p: 150, d: .55, f: k => [0, 0, -TAU * k] },
    forgot: { n: 'Forgot how to fly', p: 300, d: 1, f: k => [Math.sin(k * Math.PI) * 1.2, TAU * 2 * k, Math.sin(k * 20) * .3], still: true, go: a => { a.vel.y = -5; Snd.play('fall', { v: .35, max: .9 }); UI.pop(a.pos, '...how do wings work?'); }, end: a => { a.vel.y = 9; SFX.flap(); } },
    walk: { n: 'Sky moonwalk', p: 220, d: .9, f: k => [0, Math.PI * Math.min(1, Math.min(k, 1 - k) * 5), 0], still: true }
  },
  C: { front: ['Car front flip', k => [TAU * k, 0, 0]], back: ['Car backflip', k => [-TAU * k, 0, 0]], left: ['Car barrel roll', k => [0, 0, -TAU * k]], right: ['Car barrel roll', k => [0, 0, TAU * k]], none: ['Pirouette (in a car)', k => [0, TAU * k, 0]] },
  run: null, last: null, count: 0, best: 0, bestName: '', wowT: 0,

  go(who, id) {
    if (who === 'don' && G.don.mode === 'car') return this.car(G.don.car); const a = who === 'don' ? G.don : G.coo; if (G.lock || a.tr || a.stun > 0 || G.dot || (who === 'don' ? !(a.mode === 'foot' || a.glue) || !a.air : !a.fly)) return false; const m = In.move();
    id ||= who === 'don' ? In.k.KeyT || m.l < .3 ? deal(this.spec) : Math.abs(m.x) > .6 ? m.x < 0 ? 'left' : 'right' : m.y < -.3 ? 'back' : 'front' : Math.abs(m.x) > .6 ? m.x < 0 ? 'cork2' : 'cork' : m.l < .3 ? deal(this.bird) : 'loop'; const T = this.T[id], n = this.run?.list.length || 0;
    a.tr = { id, T, k: 0 }; if (who === 'don') a.vel.y = Math.max(a.vel.y, (T.up || 9) - Math.min(n, 5) * 1.5); T.go?.(a); this.add(T.n, T.p, id); this.count++; Snd.play('whoosh', { v: .4, r: rnd(.8, 1.1) }); if (who === 'don' && rnd() < .3) Snd.play('mew', { v: .3 }); if (n === 2) G.slow(.45, .3); return true;
  },
  spec: ['nap', 'loaf', 'heli', 'kung'], bird: ['loop', 'forgot', 'walk'],
  // a car can do this. Once.
  car(k) { if (k.tr || k.pos.y < .5) return false; const m = In.move(), id = Math.abs(m.x) > .5 ? m.x < 0 ? 'left' : 'right' : m.y < -.3 ? 'back' : m.y > .3 ? 'front' : 'none', [n, f] = this.C[id]; k.tr = { id, T: { f, d: .58, n }, k: 0 }; if (k.vy < 5) k.vy += 5; this.add(n, 400, 'car' + id); this.count++; G.slow(.45, .4); SFX.meow('long'); Snd.play('whoosh', { v: .5, r: .6 }); return true; },
  add(n, p, id) { const R = this.run ||= { list: [], pts: 0, ids: {}, t: 0 }; R.t = 0; const again = R.ids[id] = (R.ids[id] || 0) + 1; if (again > 1) { const w = ['', 'Double', 'Triple', 'Quadruple', 'Illegal'][Math.min(4, again - 1)], i = R.list.findIndex(x => x.id === id); R.list[i].n = `${w} ${n.replace(/^The /, '')}`; } else R.list.push({ n, id }); R.pts += again > 1 ? p * .7 : p; this.draw(); },
  // extra points for doing something else at the same time
  bonus(n, p) { const a = G.who === 'don' ? G.don : G.coo; if (!this.run && !a.air && !a.fly) return; this.add(n, p, n); },
  get mult() { return this.run ? Math.max(1, Object.keys(this.run.ids).length) : 1; },
  draw(end) { const R = this.run, e = $('#trick'); e.children[0].textContent = R.list.slice(-4).map(x => x.n).join(' + '); e.children[1].textContent = end || `${Math.round(R.pts)} x ${this.mult}`; e.children[2].textContent = ''; e.className = ''; UI.restart('#trick b'); UI.timers['#trick'] = 2.4; },
  land(a, hard) {
    const t = a.tr, R = this.run; a.tr = null; this.run = null; if (!R) return; const e = $('#trick'); if (t && t.k < .62 && hard) { this.flop(a); e.children[1].textContent = deal(J.flop); e.children[2].textContent = ''; e.className = 'bad'; UI.timers['#trick'] = 3; return; }
    this.last = R; const s = Math.round(R.pts) * Math.max(1, Object.keys(R.ids).length); this.score(s, R.list.map(x => x.n).join(' + ')); this.draw.call({ run: R, mult: 1 }, s.toLocaleString('en-US') + ' points'); if (s >= 600 || rnd() < .25) this.judges(s); this.wow(s); if (s >= 1500) { G.don.coolT = 2.2; if (a === G.don) Story.bark('don', deal(J.landed)); }
  },
  score(s, n) { G.stats.tricks = (G.stats.tricks || 0) + 1; if (s > this.best) { this.best = s; this.bestName = n; } Life.dignity = Math.min(100, Life.dignity + s * .03); if (s >= 1500) Crime.badge('combo'); else Crime.badge('flip'); },
  judges(s) { const v = clamp(s / 220 + rnd(1, 2.5), 2, 10).toFixed(1), e = $('#trick').children[2]; e.innerHTML = ''; [['Kevin', v], ['Grandma', deal(J.nana)], ['Bruno (dog)', '10!']].forEach(([n, x], i) => { const d = document.createElement('div'); d.innerHTML = '<b></b><small></small>'; d.children[0].textContent = x; d.children[1].textContent = n; d.style.animationDelay = i * .16 + 's'; e.append(d); }); UI.timers['#trick'] = 3.2; for (let i = 0; i < 3; i++) Snd.play('ding', { v: .22, delay: .1 + i * .16, wob: 0, r: 1 + i * .12 }); },
  // people forget the crime when the trick is good
  wow(s) { if (s >= 800) Tok.go('trick'); if (s < 500 || this.wowT > G.t) return; this.wowT = G.t + 7; let n = 0; Humans.list.forEach(h => { if (h.g.visible && h.foe !== 'vet' && ['walk', 'idle', 'chase', 'flee'].includes(h.state) && dist2(h.pos, G.focus) < 17) { h.cool = Math.max(h.cool, 2.5); if (n++ < 2) h.say(deal(J.wow), 2.2); } }); if (n) { Snd.play('clap', { v: .4, max: 3 }) || Snd.play('cheer', { v: .25, max: 2.5 }); if (s >= 1500 && Crime.heat >= 1 && Crime.stars < 5 && !Crime.pin) { Crime.heat = Math.max(0, Crime.heat - 1); UI.pop(G.focus, 'Too cool to arrest. One star forgiven.'); } } },
  // cats always land on their feet. Most cats.
  flop(a) { a.stun = 1.05; a.flop = 1.05; a.vel.x *= 1.3; a.vel.z *= 1.3; a.vel.y = 0; a.scare = .8; SFX.slap(); SFX.meow('short'); G.shake = Math.max(G.shake, .5); FX.burst(a.pos, 12, ['#f7dcc8', '#fff'], { sp: 5, up: 3, size: .2, g: 2, life: .6 }); Snd.play('trombone', { v: .3, delay: .3, max: 2 }); if (rnd() < .6) Story.bark('don', deal(J.flopped)); },
  // turns the model around its own middle, not around its feet
  pose(g, a, h, x = 0) { let r = null; if (a.flop > 0) r = [1.35 * Math.min(1, a.flop * 5), 0, 0]; else if (a.tr) { const k = a.tr.k; r = a.tr.T.f(k * k * (3 - 2 * k)); } if (!r) return; g.rotation.set((a.flop > 0 ? 0 : x) + r[0], a.yaw + r[1], r[2], 'YXZ'); _v.set(0, h, 0).applyEuler(g.rotation); g.position.set(a.pos.x - _v.x, a.pos.y + (a.flop > 0 ? h * .55 : h) - _v.y, a.pos.z - _v.z); },
  opts(a) { return a.flop > 0 ? { scared: 1, speed: 0, gun: 0, sit: 0, trick: 'flop' } : a.tr ? a.tr.T.o || { trick: 'spin' } : null; },
  step(a, dt) { if (a.flop > 0) a.flop -= dt; const t = a.tr; if (!t) return; let q = 1; if (a === G.don && a.vel.y < -4 && a.pos.y < 2.2 && t.k > .38) q = 1.7; t.k += dt / t.T.d * q; if (t.T.g && a === G.don) a.vel.y += 28 * dt * (1 - t.T.g); if (t.k >= 1) { a.tr = null; t.T.end?.(a); } },
  // runs after the cars have moved, so the two criminals stay in their seats while it spins
  late(dt) {
    const k = G.don.car, d = G.don; if (d.mode === 'car' && k?.tr) { const t = k.tr; t.k += dt / t.T.d; const r = t.T.f(Math.min(1, t.k)), g = k.g; g.rotation.set(k.pitch + r[0], k.yaw + r[1], k.roll + r[2], 'YXZ'); _v.set(0, 1.1, 0).applyEuler(g.rotation); g.position.set(k.pos.x - _v.x, k.pos.y + 1.1 - _v.y, k.pos.z - _v.z); g.updateMatrixWorld(); const [q0, q1] = seats(k.kind); [[d.cat.g, ...q0], [G.coo.bird.g, q1[0], q1[1] + .5, q1[2]]].forEach(([m, x, y, z]) => { m.position.set(x, y, z); g.localToWorld(m.position); m.rotation.copy(g.rotation); }); if (t.k >= 1) k.tr = null; }
    if (d.mode === 'car' && this.run && k.pos.y < .05 && !k.tr) this.land(k); else if (this.run && G.who === 'coo' && !G.coo.tr && (this.run.t += dt) > .8) this.land(G.coo); else if (this.run && G.who === 'don' && d.mode === 'foot' && !d.air && !d.tr && (this.run.t += dt) > .5) this.land(d);
  },
  reset() { [G.don, G.coo].forEach(a => { a.tr = null; a.flop = 0; }); this.run = null; show('#trick', false); }
};

// ------------------------------------------------------------------ trampolines
const Tramps = {
  list: [], build() { [[-5.5, -25.5], [-6.5, 14], [62.5, 21]].forEach(([x, z]) => { const b = new Build(); b.tor(2, .07, '#ff5f9e', 0, .8, 0, { rx: Math.PI / 2 }); b.cyl(1.95, .05, '#2a3a8f', 0, .78, 0, { seg: 26 }); b.cyl(1.2, .06, '#3f57c9', 0, .785, 0, { seg: 26 }); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; b.cyl(.07, .8, '#c0c4d0', Math.cos(a) * 1.95, .4, Math.sin(a) * 1.95, { seg: 6 }); } const m = b.mesh(); m.position.set(x, 0, z); G.scene.add(m); const s = neon('DO A FLIP', { w: 2.6, h: .8, sub: 'Landlord not responsible', bg: '#ffd23f', color: '#4b1d3f', glow: 'rgba(0,0,0,0)' }); s.position.set(x, 2.5, z - 2.4); G.scene.add(s); const p = new Build(); p.cyl(.06, 2.2, '#8a7a90', 0, 1.1, 0); const q = p.mesh(); q.position.set(x, 0, z - 2.45); G.scene.add(q); this.list.push({ x, z, m, t: 0 }); }); },
  at(p) { return this.list.find(t => Math.hypot(p.x - t.x, p.z - t.z) < 1.95) || null; },
  bounce(a) { if (a.vel.y > 0 || a.pos.y > .95) return false; const t = this.at(a.pos); if (!t) return false; const v = clamp(-a.vel.y * .85 + 7, 14.5, 21); a.pos.y = .95; a.vel.y = v; a.air = true; t.t = 1; Snd.play('boing', { v: .5, wob: .1 }) || SFX.bonk(); return true; },
  update(dt) { this.list.forEach(t => { if (t.t > 0) { t.t -= dt * 2; t.m.scale.y = 1 - Math.sin(Math.max(0, t.t) * 14) * .22 * Math.max(0, t.t); } }); }
};

// ------------------------------------------------------------------ doves, for the slow-motion parts
const Doves = {
  list: [], build() { for (let i = 0; i < 6; i++) { const g = Grp(), b = new Build(); b.sph(.2, '#fff', 0, 0, 0, { sz: 1.6, seg: 8 }); b.sph(.12, '#fff', 0, .14, .28, { seg: 7 }); b.cyl(.04, .1, '#ff9a3a', 0, .13, .43, { rx: 1.57, top: 0, seg: 5 }); b.box(.2, .03, .34, '#f0f0ff', 0, .02, -.4); g.add(b.mesh()); g.w = [-1, 1].map(s => { const w = Grp(s * .1, .06, 0), k = new Build(); k.box(.6, .03, .34, '#ffffff', s * .32, 0, 0); k.box(.36, .025, .24, '#e8ecff', s * .74, 0, -.05); w.add(k.mesh()); g.add(w); return w; }); g.visible = false; G.scene.add(g); this.list.push({ g, t: 0, v: new V3(), ph: rnd(9) }); } },
  go(p) { this.list.forEach((o, i) => { const a = Cam.yaw + (i - 2.5) * .5 + (i % 2 ? Math.PI * .5 : -Math.PI * .5); o.t = 1.7; o.g.visible = true; o.g.position.set(p.x + Math.sin(a) * 1.6, p.y + rnd(.2, 1.6), p.z + Math.cos(a) * 1.6); o.v.set(Math.sin(a) * rnd(5, 9), rnd(3, 7), Math.cos(a) * rnd(5, 9)); }); Snd.play('flock', { v: .35, max: 1.8 }) || SFX.flap(); },
  update(dt) { this.list.forEach(o => { if (o.t <= 0) return; o.t -= dt; o.ph += dt * 26; o.g.position.addScaledVector(o.v, dt); o.g.rotation.y = Math.atan2(o.v.x, o.v.z); o.g.w.forEach((w, i) => { w.rotation.z = (i ? 1 : -1) * Math.sin(o.ph) * .9; }); if (o.t <= 0) o.g.visible = false; }); }
};
