'use strict';
// What the city does when nobody is looking: the things every GTA has, done by animals.

// ------------------------------------------------------------------ a gator walks his human
class Walkies {
  constructor(m) {
    this.m = m; this.h = new Human({ role: 'walker', voice: 'gator', kind: 'gator', x: m.pos.x - 3, z: m.pos.z, shirt: '#ff8a3d', flower: true, shorts: true, pants: '#fff3e6', shades: true, size: 1.12, belly: true, pose: 'idle' }); this.h.lines = { slap: "Sir, I have a HUMAN with me!", poop: 'Real nice. In front of my human.' };
    const g = new THREE.CylinderGeometry(.035, .035, 1, 6); g.translate(0, .5, 0); this.rope = Array.from({ length: 7 }, () => { const r = new THREE.Mesh(g, lam('#e2264c')); r.castShadow = true; G.scene.add(r); return r; }); this.a = new V3(); this.b = new V3(); this.t = 5;
  }
  update(dt) {
    const h = this.h, m = this.m, p = h.pos, d = dist2(p, m.pos), free = h.state === 'idle'; if (d > 30) { p.set(m.pos.x - 3, 0, m.pos.z); h.state = 'idle'; h.r.rotation.set(0, 0, 0); h.r.position.y = 1.7; }
    // the human decides where they go. He always decides where they go.
    h.side = 0; if (free && d > 3.4) { const a = Math.atan2(m.pos.x - p.x, m.pos.z - p.z), s = Math.min(15, (d - 3.2) * 7); h.yaw = dampAng(h.yaw, a, 9, dt); p.x += Math.sin(a) * s * dt; p.z += Math.cos(a) * s * dt; p.y = damp(p.y, World.resolve(p, .5), 12, dt); h.side = s; if (s > 5 && Math.random() < dt * 14) FX.one(p.x, p.y + .15, p.z, rnd(-1, 1), rnd(.6, 1.6), rnd(-1, 1), '#f7dcc8', .2, .5, 1, 1.4); } h.pose = h.side > 2 ? 'leash' : 'idle';
    if (d < 12) { h.fore[1].localToWorld(this.a.set(0, -.62, .06)); m.head.localToWorld(this.b.set(0, -.12, .3)); const sag = clamp((5 - this.a.distanceTo(this.b)) * .32, .02, 1.1); let q = _v.copy(this.a); this.rope.forEach((r, i) => { const k = (i + 1) / 7, e = _v2.lerpVectors(this.a, this.b, k); e.y -= Math.sin(k * Math.PI) * sag; r.visible = h.g.visible && m.g.visible; r.position.copy(q); r.quaternion.setFromUnitVectors(_up, _c3.copy(e).sub(q).normalize()); r.scale.y = e.distanceTo(q) + .01; q = _v.copy(e); }); }
    if (G.on && !G.lock && (this.t -= dt) < 0) { this.t = rnd(8, 14); if (dist2(p, G.focus) < 20) h.say(deal(J.walkies), 2.6); }
  }
}
const _up = new V3(0, 1, 0), _c3 = new V3();

// ------------------------------------------------------------------ everybody screams in their own language
const CRY = {}, CRY_R = { gator: .68, hippo: .75, walrus: .62, panda: 1.2, giraffe: 1.25, llama: .8, penguin: 1.35, flamingo: 1.15, tortoise: .6, koala: .8, shorn: 1.15, hamster: 1.3, bulldog: .8, chihuahua: 1.2 };
Object.entries({ angry: 'tabby black persian siamese calico', bark: 'golden shepherd bulldog dalmatian beagle husky', yap: 'pug corgi poodle chihuahua', yelp: 'fox', yip: 'meerkat hamster rabbit', roar: 'bear lion hippo walrus gator panda', ape: 'gorilla', squeal: 'pig', moo: 'cow giraffe', baa: 'sheep shorn llama', goat: 'goat', neigh: 'horse', trumpet: 'elephant', quack: 'duck mallard', honk: 'goose penguin flamingo', cluck: 'chicken', hoot: 'owl', ribbit: 'frog tortoise', oink: 'koala' }).forEach(([s, l]) => l.split(' ').forEach(k => CRY[k] = s));
SFX.beast = (h, v = .62) => { const s = CRY[h.kind]; if (!s || !Snd.play(s, { v, r: CRY_R[h.kind] || 1, wob: .1 })) SFX.scream(h.hi); };
const after = (sec, f, id = Story.runId) => { let t = sec; G.timers.push(dt => { if (id !== Story.runId) return true; if ((t -= dt) < 0) { f(); return true; } return false; }); };

// ------------------------------------------------------------------ the police are dogs. Good dogs, bad police.
const K9 = {
  sq: 16,
  list() { return Humans.list.filter(h => (h.foe === 'officer' || h.war) && !h.dead && h.g.visible); },
  update(dt) {
    const L = this.list(); if (!L.length) return; const up = h => !['fly', 'down', 'up'].includes(h.state);
    // a ball is moving. The law can wait.
    for (const o of Props.list) if (o.T.fetch && o.awake && !o.wet && !(o.dull > G.t) && Math.hypot(o.v.x, o.v.z) > 5) { let n = 0; L.forEach(h => { if (up(h) && !h.fetch && dist2(h.pos, o.p) < 26) { h.fetch = { o, t: rnd(6.5, 8.5) + (Foes.soft ? 2.5 : 0) }; h.look = null; if (n++ < 2) after(n * .35 - .3, () => h.say(deal(J.ball), 1.8, true)); } }); if (n) { o.dull = G.t + 1; Snd.play('bark', { v: .5 }); if (L.some(h => h.fetch?.o === o && h.foe)) Crime.badge('fetch'); if (!G.seen.ball && L.some(h => h.fetch?.o === o && h.foe)) { G.seen.ball = 1; UI.pop(o.p, 'The police are busy now.'); } } }
    if (Crime.stars >= 2 && !Crime.pin && !G.hidden() && L.filter(h => up(h) && !h.fetch && dist2(h.pos, G.focus) < 24).length > 1 && (this.sq -= dt) < 0) { this.sq = rnd(26, 44); this.squirrel(L.filter(up)); }
    L.forEach(h => { if ((h.barkT = (h.barkT ?? rnd(2)) - dt) < 0) { h.barkT = rnd(1.4, 4); const d = dist2(h.pos, G.focus); if (d < 32 && up(h) && !Stache.on) { Snd.play(CRY[h.kind] === 'yap' ? 'yap' : 'bark', { v: clamp(.5 - d / 70, .06, .42), r: CRY_R[h.kind] || 1, wob: .12 }); h.gabT = G.t + .25; } } });
  },
  squirrel(L) { const y = rnd(TAU); L.forEach((h, i) => { h.fetch = null; h.look = { yaw: y + rnd(-.3, .3), t: rnd(3, 3.8), d: i * .18 }; }); L[0].say('SQUIRREL!', 2, true); after(.5, () => L[1]?.say('WHERE?! WHERE?!', 2, true)); after(4.2, () => !L[0].dead && L[0].say(deal(J.leaf), 2.4, true)); UI.pop(G.focus, 'Saved by a squirrel.'); },
  // what a dog does before it does its job. Returns his speed, or null when he is working.
  think(h, dt) {
    const p = h.pos, F = h.fetch; if (F) {
      const o = F.o; if ((F.t -= dt) < 0 || o.wet || Stache.on) { h.fetch = null; h.cool = 1.6; h.happy = 0; if (!(this.wT > G.t)) { this.wT = G.t + 5; h.say(deal(J.wait), 2.4); } return null; }
      const d = dist2(p, o.p); h.happy = G.t + .4; h.pose = 'idle'; h.yaw = dampAng(h.yaw, Math.atan2(o.p.x - p.x, o.p.z - p.z), 9, dt); if (d < 1.7 && o.p.y < 2.4 && Math.hypot(o.v.x, o.v.z) < 7) { o.hits ||= 1; const a = h.yaw + rnd(-.9, .9); Props.hit(o, Math.sin(a), Math.cos(a), rnd(8, 12), rnd(4, 8)); Snd.play('yip', { v: .4, wob: .2 }); if (rnd() < .4) h.say(deal(J.gotit), 1.6); } return d > 1 ? 10.5 : 0;
    }
    if (h.look) { const l = h.look; if ((l.d -= dt) > 0) return 0; if ((l.t -= dt) < 0) { h.look = null; h.cool = 1; return null; } h.happy = G.t + .3; h.yaw = dampAng(h.yaw, l.yaw, 9, dt); return 10; }
    if (Stache.on) {
      const t = G.focus, d = dist2(p, t); h.happy = G.t + .3; h.yaw = dampAng(h.yaw, Math.atan2(t.x - p.x, t.z - p.z), 6, dt); if (d > 5.4 + (h.ph0 ||= rnd(1.6))) { h.pose = 'idle'; return 5; } h.pose = 'salute';
      if (!(this.chat > G.t) && d < 9) { this.chat = G.t + 5.4; const [a, b] = deal(J.mustache), o = this.list().find(x => x !== h && dist2(x.pos, t) < 11); h.say(a, 2.6, true); after(2.7, () => { if (!Stache.on) return; if (b[0] === '*') Story.bark('don', b.slice(1), null, true); else (o && !o.dead ? o : h).say(b, 2.4, true); }); } return 0;
    }
    return null;
  }
};

// ------------------------------------------------------------------ the best disguise in police history
const Stache = {
  t: 0, was: 0, open: false, list: [], spots: [[30.2, -28.6], [29.4, -6.8], [-30, -15.6], [-29.6, 29.6], [8.6, 12.4], [-9.6, -13.6], [51.6, 22.4], [52, -20], [10, 65.6], [-12, -65.8]],
  get on() { return this.t > 0; },
  // a big one, with curls. The curls do most of the work.
  mesh(s = 1) { const b = new Build(); [-1, 1].forEach(k => { [[.05, 0, .085], [.13, -.012, .1], [.22, -.03, .09], [.3, -.035, .072], [.37, -.012, .056], [.42, .035, .043], [.435, .09, .033], [.41, .13, .024]].forEach(([x, y, r]) => b.sph(r, '#3a2015', k * x, y, -Math.abs(x) * .22, { sz: .72, seg: 9 })); }); const m = b.mesh(MAT.vc, true, false); m.scale.setScalar(s); return m; },
  build() {
    const B = new Build(), s0 = neon('FAKE\nMUSTACHES', { w: 1.5, h: .8, bg: '#ffd23f', color: '#4b1d3f', glow: 'rgba(0,0,0,0)' }), far = Town.spas.slice(1).map(q => [q.x + Math.sin(q.yaw) * 1.2 - Math.cos(q.yaw) * 4.6, q.z + Math.cos(q.yaw) * 1.2 + Math.sin(q.yaw) * 4.6]).filter(([x, z]) => World.free(x, z, .6)); this.spots.concat(far).forEach(([x, z]) => {
      B.cyl(.4, .1, '#8a5a30', x, .06, z, { seg: 16 }); B.cyl(.09, 1.5, '#a8643f', x, .8, z, { seg: 8 }); B.cyl(.5, .1, '#e2574c', x, 1.55, z, { seg: 18 }); const g = Grp(x, 2.15, z), m = this.mesh(1.5); g.add(m, halo(0xffd9a0, 2.4, .55)); G.scene.add(g); const s = s0.clone(); s.position.set(x, .98, z + .52); G.scene.add(s); const s2 = s.clone(); s2.position.z = z - .52; s2.rotation.y = Math.PI; G.scene.add(s2); this.list.push({ g, m, x, z, t: 0 });
    }); G.scene.add(B.mesh()); this.worn = [this.mesh(1), this.mesh(.62)]; this.worn[0].position.set(0, -.13, .76); G.don.cat.head.add(this.worn[0]); this.worn[1].position.set(0, -.1, .33); G.coo.bird.head.add(this.worn[1]); this.wear(false);
  },
  wear(on) { this.worn.forEach(m => m.visible = on); },
  take(o) {
    o.t = 14; o.g.visible = false; if (Mom.on) { Mom.say('Donald. Take that OFF your face.', 2.4); return; } this.was = Math.max(this.was * (this.on ? 1 : 0), Crime.stars); if (!Crime.pin) Crime.heat = 0; const first = !G.seen.stache; this.t = first ? 34 : 26; this.wear(true); Foes.t = 0; Foes.endDot(); K9.chat = G.t + 1.4; Snd.play('tada', { v: .4, max: 1.6 }) || SFX.coin(); Crime.badge('stache'); FX.burst(_v.copy(G.focus).setY(G.focus.y + 1.6), 14, ['#3a2015', '#ffd23f'], { sp: 5, up: 5, size: .12, g: 4 });
    if (this.was) { G.seen.stache = 1; UI.card('DISGUISED', first ? 'A mustache. Nobody will ever know.' : deal(J.stached), '', '', 2.6); } else UI.pop(G.focus, 'Handsome.'); Foes.list().forEach(h => { if (h.foe !== 'officer') { h.say(deal(['Where did he GO?!', 'He vanished!', 'Excuse me, sir. Have you seen a cat?']), 2.2); h.bye = true; } }); this.onTake?.();
  },
  off(quiet) { if (!this.on) return; this.t = 0; this.wear(false); if (quiet) return; UI.pop(G.focus, 'The mustache fell off!', true); FX.burst(_v.copy(G.focus).setY(G.focus.y + 1.6), 12, ['#3a2015'], { sp: 5, up: 6, size: .13 }); Snd.play('scratch', { v: .4, i: 1 }); K9.list().forEach((h, i) => { if (i < 2 && dist2(h.pos, G.focus) < 26) after(i * .8 + .2, () => h.say(['Wait. WAIT A MINUTE.', 'It was a CAT the whole time!'][i], 2.2)); }); },
  // a crime with a mustache on is still a crime
  crime(h) { if (!this.on || h < .2 || this.t > (G.seen.stache ? 25.4 : 33.4)) return; const w = this.was; this.off(); if (w >= 1) Crime.set(Math.min(w, Crime.cap)); },
  update(dt) {
    this.list.forEach(o => { if (o.t > 0) { if ((o.t -= dt) <= 0) o.g.visible = true; return; } o.g.visible = this.open; if (!this.open) return; o.m.rotation.y = Math.sin(G.t * 1.6) * .8; o.g.position.y = 2.15 + Math.sin(G.t * 2.4) * .1; if (G.on && !G.lock && G.don.mode !== 'car' && G.don.mode !== 'box' && Math.hypot(G.focus.x - o.x, G.focus.z - o.z) < 1.5 && G.focus.y < 2.6) this.take(o); });
    if (this.on && !G.lock && (this.t -= dt) <= 0) { this.t = .01; const near = K9.list().some(h => dist2(h.pos, G.focus) < 16); this.off(); if (near && !Crime.pin) Crime.set(Math.min(2, Crime.cap)); }
  }
};

// ------------------------------------------------------------------ the police drew you. They tried.
const Poster = {
  next: 0,
  art: [
    ['He was moving.', (c, L) => { c.fillStyle = '#f08a2c'; c.beginPath(); c.ellipse(110, 100, 66, 40, .2, 0, TAU); c.fill(); for (let i = 0; i < 9; i++) L([[20 + i * 4, 60 + i * 11], [70 + i * 3, 58 + i * 11]], 3); }],
    ['He is a potato with ears.', (c, L) => { c.fillStyle = '#c98d52'; c.beginPath(); c.ellipse(110, 112, 54, 68, .15, 0, TAU); c.fill(); L([[72, 62], [64, 22], [98, 48]], 5); L([[122, 46], [156, 20], [150, 62]], 5); L([[92, 96], [92, 98]], 13); L([[128, 94], [128, 96]], 9); L([[88, 134], [104, 128], [122, 138], [136, 126]], 4); }],
    ['Nine feet tall. Possibly a lion.', (c, L) => { for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; L([[110 + Math.cos(a) * 44, 84 + Math.sin(a) * 44], [110 + Math.cos(a) * 82, 84 + Math.sin(a) * 76]], 7, '#d9641a'); } c.fillStyle = '#f0a040'; c.beginPath(); c.arc(110, 84, 48, 0, TAU); c.fill(); L([[84, 70], [98, 78]], 5); L([[136, 70], [122, 78]], 5); L([[86, 104], [92, 118], [100, 104], [108, 120], [116, 104], [124, 118], [134, 104]], 4); for (let i = 0; i < 6; i++) L([[70 + i * 16, 160], [66 + i * 17, 196]], 6); }],
    ['Suspect may be a box.', (c, L) => { c.fillStyle = '#d9a066'; c.fillRect(52, 78, 116, 84); L([[52, 78], [168, 78], [168, 162], [52, 162], [52, 78]], 5); L([[52, 78], [30, 54]], 5); L([[168, 78], [192, 56]], 5); L([[168, 130], [196, 118], [190, 92], [206, 84]], 9, '#f08a2c'); L([[88, 112], [100, 112]], 6); L([[122, 112], [134, 112]], 6); }],
    ['Drawn by a witness. The witness was the cat.', (c, L) => { c.fillStyle = '#f08a2c'; c.beginPath(); c.moveTo(48, 196); c.lineTo(36, 110); c.lineTo(76, 88); c.lineTo(144, 88); c.lineTo(184, 110); c.lineTo(172, 196); c.fill(); L([[70, 122], [104, 128], [110, 116], [116, 128], [150, 122]], 4); for (let i = 0; i < 3; i++) { L([[92, 146 + i * 15], [108, 146 + i * 15]], 4); L([[112, 146 + i * 15], [128, 146 + i * 15]], 4); } c.beginPath(); c.arc(110, 56, 32, 0, TAU); c.fill(); L([[84, 36], [84, 10], [102, 26]], 5); L([[136, 36], [136, 10], [118, 26]], 5); L([[88, 52], [132, 52]], 12); L([[96, 70], [116, 74], [128, 64]], 4); L([[180, 20], [186, 34], [200, 36], [188, 44]], 3, '#e2264c'); }],
    ['This is the pigeon. We think.', (c, L) => { c.fillStyle = '#8f97b5'; c.beginPath(); c.ellipse(112, 120, 60, 36, 0, 0, TAU); c.fill(); c.beginPath(); c.arc(64, 78, 24, 0, TAU); c.fill(); L([[42, 80], [20, 86], [42, 90]], 5); L([[62, 72], [62, 74]], 9); L([[100, 154], [100, 188], [86, 196]], 4); L([[126, 154], [126, 188], [112, 196]], 4); L([[88, 60], [96, 40], [150, 40], [158, 60], [82, 60]], 5); L([[150, 112], [196, 96]], 6); }]
  ],
  show(force) {
    if (!force && (Chaos.hush || Jobs.on || this.next > G.t || Tok.t > 0 || G.lock || document.body.classList.contains('getaway'))) return; if (innerHeight < 640 && !$('#help').classList.contains('off')) { after(3, () => this.show()); return; } this.next = G.t + (Story.i === 6 ? 200 : 55); const [t, f] = deal(this.art), cv = $('#poster canvas'), c = cv.getContext('2d'); c.clearRect(0, 0, 220, 200); c.lineCap = c.lineJoin = 'round';
    f(c, (P, w, col = '#1c1420') => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); P.forEach(([x, y], i) => { x += rnd(-2.5, 2.5); y += rnd(-2.5, 2.5); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke(); }); $('#poster span').textContent = t; UI.restart('#poster'); UI.hold('#poster', 6.5); Snd.play('slide', { v: .3, r: 1.4 });
  }
};

// ------------------------------------------------------------------ LickTok. Nobody helps. Everybody films.
const Tok = {
  t: 0, next: 12, views: 0,
  go(kind = 'any', force) {
    if (!G.on || G.lock || Life.busy || this.t > 0 || (!force && (Chaos.hush || Jobs.on || this.next > G.t)) || G.hidden() || (!force && UI.timers['#poster'] > 0) || document.body.classList.contains('getaway')) return false; const f = G.focus;
    const L = Humans.list.filter(h => h.g.visible && h.role === 'civ' && ['walk', 'idle', 'flee'].includes(h.state) && !h.on && !h.o.voice); let h = L.filter(h => { const d = dist2(h.pos, f); return d > 5 && d < 26; }).sort((a, b) => dist2(a.pos, f) - dist2(b.pos, f))[0]; if (!h) return false;
    this.h = h; this.was = h.state === 'flee' ? 'walk' : h.state; this.wasPose = h.pose; h.state = 'film'; h.pose = 'film'; h.happy = G.t + 7; this.t = 7; this.next = G.t + (Story.i === 6 ? rnd(100, 150) : rnd(38, 60)); this.views = rnd(2, 30); this.goal = rnd(4e5, 9e6); this.cT = .5; this.ph ||= (() => { const b = new Build(); b.box(.24, .42, .06, '#1d1a26', 0, 0, 0); b.box(.2, .36, .01, '#8fe6ff', 0, 0, -.035); return b.mesh(); })(); this.ph.position.set(0, -.72, .1); this.ph.rotation.x = -1.5; h.fore[1].add(this.ph);
    $('#tok-u').textContent = '@' + deal(J.tok.users); $('#tok-t').textContent = deal(J.tok[kind] || J.tok.any); $('#tok-c').innerHTML = ''; UI.restart('#tok'); show('#tok'); h.say(deal(J.tok.say), 2); Snd.play('ding', { v: .25 }); return true;
  },
  end(cut) { const h = this.h; if (h && h.wasState === 'film') { h.wasState = this.was; h.pose = this.wasPose; } this.t = 0; show('#tok', false); this.ph.removeFromParent(); if (h && h.state === 'film') { h.state = this.was; h.pose = this.wasPose; if (!cut) h.say(deal(J.tok.done), 2); } this.h = null; G.stats.views = (G.stats.views || 0) + this.views; if (this.views > 3e6) Crime.badge('viral'); },
  update(dt) {
    if (this.t <= 0) return; const h = this.h, f = G.focus; this.t -= G.rdt; if (!h || h.dead || h.state !== 'film') { Story.i === 6 && this.lost > G.t ? 0 : UI.card('CONNECTION LOST', 'The camera is fine. The camera person is not.', '', 'bad', 2); this.lost = G.t + 400; this.end(true); return; } if (this.t <= 0 || G.lock) { this.end(G.lock); return; }
    h.yaw = dampAng(h.yaw, Math.atan2(f.x - h.pos.x, f.z - h.pos.z), 8, dt); this.views = lerp(this.views, this.goal, 1 - Math.exp(-G.rdt * .55)); const v = this.views; $('#tok-v').textContent = v > 1e6 ? (v / 1e6).toFixed(1) + 'M' : v > 1e3 ? Math.round(v / 1e3) + 'K' : Math.round(v); if ((this.cT -= G.rdt) < 0) { this.cT = rnd(.7, 1.15); const e = document.createElement('p'), [u, t] = deal(J.tok.chat); e.innerHTML = '<b></b> '; e.firstChild.textContent = u; e.append(t); $('#tok-c').append(e); while ($('#tok-c').children.length > 3) $('#tok-c').firstChild.remove(); const k = document.createElement('i'); k.textContent = '\u2665'; k.style.left = rnd(62, 86) + '%'; k.style.color = pick(['#ff3e8a', '#ffd23f', '#6ff3ee', '#ff7b54']); $('#tok').append(k); setTimeout(() => k.remove(), 1500); }
  },
  // the picture that the bystander sees. The bystander shakes a lot.
  draw() { if (this.t <= 0 || !this.h || G.lock) return; const h = this.h, f = G.focus, c = this.cam ||= new THREE.PerspectiveCamera(40, .6, .3, G.cam.far), a = Math.atan2(f.x - h.pos.x, f.z - h.pos.z), d = Math.max(3, dist2(f, h.pos)), T = G.t, y = 2.7 * h.o.size; c.position.set(h.pos.x + Math.sin(a) * 1.4, h.pos.y + y, h.pos.z + Math.cos(a) * 1.4); c.lookAt(f.x + Math.sin(T * 3.1) * .25, f.y + 1.3 + Math.sin(T * 4.3) * .2, f.z + Math.cos(T * 2.7) * .25); c.rotateZ(Math.sin(T * 2.2) * .07); c.fov = clamp(Math.atan(3.1 / d) * 115, 20, 74); Main.inset($('#tok'), c, 6, []); }
};

// ------------------------------------------------------------------ the sixth star. She raised him better than this.
const Mom = {
  on: false, pos: new V3(), eye: 0,
  slipper(s = 1) { const b = new Build(); b.sph(.2, '#ff5f9e', 0, 0, 0, { sx: 1, sy: .24, sz: 2.2, seg: 14 }); b.sph(.21, '#ff8fc0', 0, .1, .2, { sx: 1, sy: .7, sz: 1.2, seg: 14 }); b.sph(.1, '#ffffff', 0, .25, .34, { seg: 9 }); [0, 1, 2, 3, 4].forEach(i => b.sph(.05, '#fff', Math.sin(i * 1.26) * .08, .27 + Math.cos(i * 1.26) * .06, .36, { seg: 6 })); const m = b.mesh(); m.scale.setScalar(s); return m; },
  make() {
    const c = this.cat = new Cat(), h = new Build(); c.vc = 'mom'; c.shirtMat.map = null; c.shirtMat.color.set('#b58be0'); c.shirtMat.needsUpdate = true; c.base[4].set('#b58be0'); c.gold.color.set('#fff6ee'); c.gold.emissive.set('#665a55'); c.medal.visible = false;
    // curlers, reading glasses, lipstick, and an opinion
    [[-.3, .52, .12], [0, .6, .16], [.3, .52, .12], [-.2, .62, -.14], [.2, .62, -.14], [0, .55, -.36], [-.36, .4, -.26], [.36, .4, -.26]].forEach(([x, y, z], i) => { h.cyl(.12, .3, i % 2 ? '#ff8fc0' : '#8fe0e8', x, y, z, { rz: Math.PI / 2, seg: 12 }); h.cyl(.07, .33, '#fff3e6', x, y, z, { rz: Math.PI / 2, seg: 10 }); }); [-1, 1].forEach(s => { h.tor(.19, .1, '#e2264c', s * .22, .06, .64); h.box(.03, .03, .6, '#e2264c', s * .44, .1, .36, { ry: s * -.16 }); }); h.box(.1, .035, .03, '#e2264c', 0, .08, .69); h.sph(.09, '#e2264c', 0, -.245, .72, { sx: 1.3, sy: .45, sz: .5, seg: 10 }); [-1, 1].forEach(s => h.sph(.05, '#fffdf5', s * .44, .24, .08, { seg: 9 })); c.head.add(h.mesh()); c.hold.add(this.held = this.slipper(1.5)); this.held.position.set(0, 0, .1); c.g.scale.setScalar(this.S = 2.3); G.scene.add(c.g); this.r = { isGroup: true }; this.air = []; this.o = { size: 1.9, neck: 1.6 };
  },
  say(t, d) { Voice.say('mom', t, { ch: 'mom' }); UI.bubble(this, t, d || 1.6 + t.length * .05); },
  come() {
    if (!this.cat) this.make(); this.on = true; this.dead = false; this.eye = 0; this.pos.copy(Foes.spot(24, 30, true)); this.yaw = 0; this.t = 3.4; this.th = 4.6; this.cat.g.visible = true; Stache.off(true); Foes.endDot(); Snd.play('scratch', { v: .6 }); G.slow(.35, 1); SFX.thunder();
    // the police know when they are not needed
    const L = Foes.list(); L.forEach((h, i) => { h.o.brave = false; h.bye = true; if (h.foe === 'vet') { FX.burst(h.pos, 24, ['#3a3545', '#fff'], { sp: 5, up: 7, size: .5, g: 0, life: .8 }); h.remove(); Foes.vet = null; } else { h.state = 'flee'; h.from = this.pos; h.t = 5; if (i < 3) h.say(['It is his MOM! RUN!', 'I am not paid enough for this!', 'Good luck, kid.'][i], 2.6); } });
    after(1.1, () => this.on && this.say('DONALD FITZGERALD WHISKERS!', 3)); Tok.go('mom', true);
  },
  go() { if (!this.on) return; this.on = false; this.dead = true; this.cat.g.visible = false; this.air.forEach(a => G.scene.remove(a.m)); this.air = []; },
  // the only thing that works on her
  eyes() {
    if (!this.on || G.lock) return false; if ((this.eT || 0) > G.t || dist2(this.pos, G.focus) > 34) { SFX.meow('short'); return true; } this.eT = G.t + 1.7; SFX.meow('sad'); G.don.cat.squash = 1.15; this.th = Math.max(this.th, 2.6); this.t = Math.max(this.t, 1.8); const n = ++this.eye; for (let i = 0; i < 9; i++) FX.one(G.focus.x, G.focus.y + 2, G.focus.z, rnd(-3, 3), rnd(3, 6), rnd(-3, 3), pick(['#ff5f9e', '#ff9ccc']), .2, 1, 3);
    if (n < 4) { this.say(['Do NOT give me that face.', '...I said do not give me that FACE.', '...Have you EATEN?'][n - 1], 2.4); return true; }
    this.say('Look how THIN you are. Come here.', 3); this.t = this.th = 9; Crime.badge('mom'); after(2.4, () => { if (!this.on) return; Crime.heat = 0; Life.dignity = 100; this.go(); FX.burst(this.pos, 30, ['#ff5f9e', '#ffd23f', '#fff'], { sp: 6, up: 9, size: .24, y: 2 }); Snd.play('aww', { v: .5 }); UI.card('MOM FORGIVES YOU', 'She made him a sandwich. She cut the crusts off.', 'All stars gone. He has to call her on Sunday.', '', 4.4); }); return true;
  },
  // she came to the bath herself. She does not trust Brenda with the ears.
  tub() { this.pos.set(World.spa.x + 3.4, 0, World.spa.z - 1.6); this.yaw = -Math.PI / 2; Tub.lady.g.visible = false; this.say(deal(['Behind the EARS, Donald.', 'Look at this NECK. Look at it!', 'And who is this BIRD?']), 3.2); },
  shot() { if (this.sT > G.t) return; this.sT = G.t + 6; this.say('Did you just SHOOT your MOTHER?!', 2.6); this.th = .6; },
  update(dt) {
    const p = this.pos, f = G.focus; if (!this.on) { if (Crime.stars >= 6 && !G.lock && !Life.busy) this.come(); return; } if (Crime.stars < 6 && !G.lock && !Life.busy) Crime.heat = 6.3; const d = dist2(p, f), a = Math.atan2(f.x - p.x, f.z - p.z), c = this.cat; this.t -= dt; this.th -= dt; this.yaw = dampAng(this.yaw, a, 5, dt);
    let sp = 0; if (!G.lock) { if (this.t < 0 && d > 3.2) sp = 6.4; if (d > 42) { this.far = (this.far || 0) + dt; if (this.far > 3.5) { this.far = 0; p.copy(Foes.spot(13, 18, true)); this.say(deal(J.momfar), 2.6); SFX.thunder(); FX.burst(p, 24, ['#ff8fc0', '#fff'], { sp: 6, up: 8, size: .5, g: 0, life: .8 }); this.t = 1; } } else this.far = 0; }
    p.x += Math.sin(this.yaw) * sp * dt; p.z += Math.cos(this.yaw) * sp * dt; const fl = World.resolve(p, .9); p.y = damp(p.y, fl, 10, dt); if (sp) { this.stp = (this.stp || 0) + dt; if (this.stp > .46) { this.stp = 0; Snd.play('thud', { v: clamp(.8 - d / 45, .08, .6), r: .5 }); G.shake = Math.max(G.shake, clamp(.5 - d / 60, 0, .3)); FX.burst(p, 4, ['#f7dcc8'], { sp: 3, up: 2, size: .3, g: 1, life: .4 }); } }
    this.kick = Math.max(0, (this.kick || 0) - dt * 4); c.g.position.copy(p); c.g.rotation.set(0, this.yaw, 0); c.update(dt, { speed: sp * .5, gun: 1, kick: this.kick, lid: .25 });
    if (G.lock || Life.busy) return; if ((this.gab = (this.gab ?? 5) - dt) < 0) { this.gab = rnd(5, 8); this.say(deal(J.mom), 2.8); }
    if (this.th < 0 && d < 34 && !G.hidden()) { this.th = rnd(2.4, 3.6); this.kick = 1; const m = this.slipper(1.7), v = new V3(f.x - p.x, 0, f.z - p.z).normalize().multiplyScalar(17); v.y = 4; m.position.set(p.x + Math.sin(a) * 1.6, p.y + 4, p.z + Math.cos(a) * 1.6); G.scene.add(m); this.air.push({ m, v, t: 0 }); SFX.whoosh(); Snd.play('whoosh', { v: .5, r: .6 }); }
    this.air = this.air.filter(o => { o.t += dt; const q = o.m.position, tx = f.x - q.x, ty = f.y + 1.1 - q.y, tz = f.z - q.z, l = Math.hypot(tx, ty, tz) || 1, k = o.t < 1.7 ? 5.5 : 0; o.v.x = damp(o.v.x, tx / l * 19, k, dt); o.v.y = damp(o.v.y, ty / l * 19, k, dt); o.v.z = damp(o.v.z, tz / l * 19, k, dt); if (!k) o.v.y -= 20 * dt; q.addScaledVector(o.v, dt); o.m.rotation.x += 15 * dt; o.m.rotation.y += 4 * dt; if (l < 1.5) { Life.hurt(18, q, 15, 9); SFX.slap(); UI.pop(f, 'SLIPPER!', true); G.freeze = .06; G.scene.remove(o.m); return false; } if (q.y < .1 || o.t > 4) { Snd.play('thud', { v: .3 }); G.scene.remove(o.m); return false; } return true; });
    // no box in the world is good enough
    if (d < 3.3 && this.t < 0) { if (G.hidden()) this.say('I can see your TAIL, Donald.', 2.6); Life.bathe('mom'); }
  }
};

// ------------------------------------------------------------------ who gave dogs a helicopter?
const Chopper = {
  on: false, pos: new V3(0, 30, 0), vel: new V3(), cd: 0, hp: 6, yaw: 0, spot: new V3(), a: 0,
  build() {
    const g = this.g = Grp(), b = new Build(), n = '#24407a'; b.sph(1.25, n, 0, 0, 0, { sz: 1.55, sy: .95, seg: 20 }); b.sph(1.12, '#a9e4f2', 0, .12, .78, { sz: 1.1, sy: .84, seg: 18 }); b.cyl(.34, 3.4, n, 0, .3, -3.1, { rx: -Math.PI / 2, top: .45 }); b.box(.12, 1.3, .8, '#ffd23f', 0, .85, -4.7, { rx: -.4 }); b.box(1.6, .1, .5, n, 0, .35, -4.4); b.box(2.56, .34, 1.5, '#ffffff', 0, -.1, -.5); b.cyl(.16, .7, '#5b5670', 0, 1.35, -.1); [-1, 1].forEach(s => { b.cyl(.07, 3, '#e6e2ee', s * .95, -1.55, .1, { rx: Math.PI / 2 }); [-.7, .8].forEach(z => b.cyl(.05, .7, '#e6e2ee', s * .85, -1.2, z, { rz: s * .3 })); b.box(.3, .2, .3, s > 0 ? '#ff2a3a' : '#2a6bff', s * .5, -1.05, 1.1); }); g.add(b.mesh(MAT.shiny));
    this.rotor = Grp(0, 1.72, -.1); const r = new Build(); [0, 1].forEach(i => r.box(7.6, .06, .26, '#3a3348', 0, 0, 0, { ry: i * Math.PI / 2 })); this.rotor.add(r.mesh()); const disc = new THREE.Mesh(new THREE.CircleGeometry(3.8, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#cfd6e8', transparent: true, opacity: .16, depthWrite: false, side: THREE.DoubleSide })); this.rotor.add(disc); g.add(this.rotor); [-1, 1].forEach(s => { const t = neon('K-9 AIR UNIT', { w: 2.3, h: .42, color: '#24407a', glow: 'rgba(0,0,0,0)' }); t.position.set(s * 1.3, -.1, -.5); t.rotation.y = s * Math.PI / 2; g.add(t); });
    const d = this.pilot = new Human({ role: 'pilot', kind: 'beagle', shirt: '#3a5a94', pants: '#22335e', glasses: true, police: false, size: .74, pose: 'drive' }); Humans.list.pop(); g.add(d.g); d.g.position.set(.1, -1.1, .35); d.g.rotation.set(0, .2, -.78);
    const cg = new THREE.CylinderGeometry(.1, 1, 1, 26, 1, true).translate(0, -.5, 0); this.beam = new THREE.Mesh(cg, new THREE.MeshBasicMaterial({ color: '#fff3c4', transparent: true, opacity: .075, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); this.pool = new THREE.Mesh(new THREE.CircleGeometry(3.1, 30).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#fff0b0', transparent: true, opacity: .3, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -6 })); G.scene.add(g, this.beam, this.pool); this.show(false); this.o = { size: 1, neck: -1.6 }; this.r = { isGroup: true };
  },
  show(v) { this.g.visible = this.beam.visible = this.pool.visible = v; },
  say(t, d) { Voice.say('pilot', t, { ch: 'pilot', far: true, v: .9 }); UI.bubble(this, t, d); },
  come() { this.on = true; this.down = 0; this.hp = 6; this.dead = false; const a = rnd(TAU); this.pos.set(G.focus.x + Math.sin(a) * 60, 26, G.focus.z + Math.cos(a) * 60); this.vel.set(0, 0, 0); this.spot.copy(G.focus); this.show(true); this.t = 3; after(1.6, () => this.on && this.say('THIS IS THE POLICE! SIT! STAY!', 3)); },
  go() { this.on = false; this.dead = true; this.show(false); if (SFX.ctx) Snd.loop('heli', 0); },
  hit(n = 1) { if (!this.on || this.down) return; this.hp -= n; FX.burst(this.pos, 6, ['#fff', '#ffd23f'], { sp: 6, up: 4, size: .2, life: .4 }); Snd.play('clang', { v: .3, r: 1.2, wob: .2 }); this.vel.x += rnd(-4, 4); this.vel.z += rnd(-4, 4); if (this.hp <= 0) this.crash('MAYDAY! MAYDAY! WHO IS A BAD PILOT? ME!'); else if (!(this.oT > G.t)) { this.oT = G.t + 4; this.say(deal(J.pilothit), 2.2); } },
  splat() { if (!this.on || this.down) return; for (let i = 0; i < 4; i++) { const s = M(SPH, MAT.poop ||= new THREE.MeshPhongMaterial({ color: '#fbfff4', shininess: 60 }), rnd(-.6, .6), rnd(.3, .9), rnd(1.2, 1.8), rnd(.25, .45), .14, rnd(.25, .45)); this.g.add(s); setTimeout(() => s.removeFromParent(), 9000); } SFX.splat(); this.crash('WIPERS! WHERE ARE THE WIPERS?!'); },
  crash(t) { this.down = .01; this.say(t, 3.4); Crime.badge('air'); G.slow(.35, .7); G.stats.damage += 2400000; UI.pop(this.pos, '-$2,400,000  Police helicopter'); Tok.go('air', true); Snd.play('fall', { v: .5, delay: .4 }); },
  // Poop.update and Guns.test ask this
  near(p, r = 2.5) { return this.on && !this.down && Math.abs(p.x - this.pos.x) < r && Math.abs(p.z - this.pos.z) < r && Math.abs(p.y - this.pos.y) < 1.9; },
  update(dt) {
    const want = (Crime.stars >= 4 && Crime.stars < 6 && !Mom.on && !Foes.vet) || this.force; this.cd -= dt; if (!this.on) { if (want && G.on && !G.lock && !Life.busy && this.cd < 0) this.come(); return; } const p = this.pos, f = G.focus, g = this.g; this.rotor.rotation.y += dt * 26;
    if (this.down) { this.down += dt; this.vel.y = this.down < 1.2 ? 2 : this.vel.y - 7 * dt; this.vel.x += Math.sin(this.down * 5) * 40 * dt; this.vel.z += (p.z > 0 ? 9 : -9) * dt; this.vel.x += 9 * dt; p.addScaledVector(this.vel, dt); this.yaw += dt * 9; if (Math.random() < dt * 40) FX.one(p.x, p.y, p.z, rnd(-2, 2), rnd(1, 3), rnd(-2, 2), pick(['#3a3545', '#ff8a1f', '#6b6478']), .5, .9, -1, 1.4); this.beam.visible = this.pool.visible = false; if (p.y < 1.4 || this.down > 5) { FX.burst(p, 40, ['#ff8a1f', '#ffd23f', '#3a3545', '#fff'], { sp: 14, up: 14, size: .5, life: 1.1 }); SFX.boom(); G.shake = 1; after(1.3, () => { UI.bubble({ pos: p.clone(), r: { isGroup: true }, o: { size: 1 } }, 'I am okay! I landed on a hot dog stand!', 3); }); this.go(); this.cd = 40; } }
    else {
      this.a += dt * .28; const tx = f.x + Math.sin(this.a) * 10, tz = f.z + Math.cos(this.a) * 10, ty = 12.5 + Math.sin(G.t * 1.3) * .5; this.vel.x = damp(this.vel.x, clamp((tx - p.x) * 1.4, -22, 22), 1.6, dt); this.vel.z = damp(this.vel.z, clamp((tz - p.z) * 1.4, -22, 22), 1.6, dt); this.vel.y = damp(this.vel.y, clamp((ty - p.y) * 1.2, -8, 8), 2, dt); p.addScaledVector(this.vel, dt); this.yaw = dampAng(this.yaw, Math.atan2(f.x - p.x, f.z - p.z) - .5, 2, dt); if (!want && !G.lock) { this.vel.y += 26 * dt; if ((this.bye = (this.bye || 0) + dt) > 1.6) { p.y += dt * 30; if (this.bye > 4) { this.bye = 0; this.go(); this.cd = 6; return; } } } else this.bye = 0;
      const s = this.spot, sx = f.x - s.x, sz = f.z - s.z, sl = Math.hypot(sx, sz) || 1, v = Math.min(9.6, sl * 3); if (!G.hidden() || this.lost) { s.x += sx / sl * v * dt; s.z += sz / sl * v * dt; } else { s.x += Math.cos(G.t * 1.9) * 7 * dt; s.z += Math.sin(G.t * 1.4) * 7 * dt; } s.y = .14; this.lit = !G.hidden() && sl < 3 && !Stache.on; if (this.lit) Crime.calm = 0;
      const show = !Stache.on && want; this.beam.visible = this.pool.visible = !!show; this.pool.position.set(s.x, .16, s.z); this.pool.material.opacity = this.lit ? .34 : .24; this.beam.position.set(p.x, p.y - .9, p.z); _v.set(s.x - p.x, s.y - p.y + .9, s.z - p.z); const l = _v.length(); this.beam.scale.set(3.1, l, 3.1); this.beam.quaternion.setFromUnitVectors(_down, _v.divideScalar(l)); if ((this.t -= dt) < 0) { this.t = rnd(6, 10); this.say(deal(G.hidden() ? J.pilotlost : J.pilot), 2.8); }
    }
    g.position.copy(p); g.rotation.set(clamp(Math.hypot(this.vel.x, this.vel.z) * .016, 0, .3), this.yaw, clamp(-this.vel.x * .012, -.25, .25), 'YXZ'); const d = this.pilot; d.pos.copy(p); d.happy = G.t + 1; d.anim(dt, 9); d.open = 0; if (SFX.ctx) Snd.loop('heli', G.lock && !this.force ? .05 : clamp(.42 - p.distanceTo(G.cam.position) / 130, 0, .3), this.down ? .8 : 1);
  }
};
const _down = new V3(0, -1, 0);

// ------------------------------------------------------------------ things that just happen here
const Street = {
  t: 12, ev: null, extra: [],
  // where the nearest road is, and how to cross it
  road() { const f = G.focus, x = Town.X[Town.nx(f.x)], z = Town.Z[Town.nz(f.z)], L = [[Math.abs(f.x - x), 1, x], [Math.abs(f.z - z), 0, z]].sort((a, b) => a[0] - b[0])[0]; return L[0] < 24 ? L : null; },
  add(o) { const h = new Human({ role: 'civ', state: 'idle', ...o }); this.extra.push(h); return h; },
  acts: {
    // why did she? She has a new reason every time.
    chicken() {
      const R = this.road(); if (!R) return false; const f = G.focus, fw = [Math.sin(Cam.yaw), Math.cos(Cam.yaw)], x = R[1] === 1, B = Town.at(f), o = x ? clamp(f.z + fw[1] * 11, B.j * 116 - 46, B.j * 116 + 46) : clamp(f.x + fw[0] * 11, B.i * 76 - 27, B.i * 76 + 27), s = (x ? f.x : f.z) < R[2] ? 1 : -1, P = k => x ? [R[2] + s * k, o] : [o, R[2] + s * k], a = P(-6.4), h = this.add({ kind: 'chicken', hi: true, dress: null, shirt: '#ff5f9e', pants: '#fff3e6', x: a[0], z: a[1], voice: 'chicken', size: .92 }); h.lines = { slap: 'I was CROSSING!', poop: 'WHY?! ...Good question.' }; h.path = [P(6.6), P(6.6)]; h.lat = 0; h.speed = 2.6; let k = 0, t = 0; const L = deal(J.why);
      h.yaw = Math.atan2(P(6.6)[0] - a[0], P(6.6)[1] - a[1]); return dt => { t += dt; if (h.dead) return true; if (k === 0 && t > .3) { k = 1; h.say(L[0], 3, true); } if (k === 1 && t > 2.2) { k = 2; h.state = 'walk'; } if (k === 2 && Math.hypot(h.pos.x - P(6.6)[0], h.pos.z - P(6.6)[1]) < 1.6) { k = 3; t = 0; h.state = 'idle'; h.say(L[1], 3.2, true); Snd.play('cluck', { v: .35 }); } if (k === 3 && t > 3.4) { h.path = Crowd.loop(h.pos); h.state = 'walk'; h.lines = null; return true; } return t > 30; };
    },
    // four ounces of pure crime
    hamster() {
      const p = Foes.spot(13, 17, true), h = this.add({ kind: 'hamster', x: p.x, z: p.z, size: .4, voice: 'hamster', shirt: '#1d1a26', pants: '#33415e', mask2: true, belly: true, shades: false }); const b = new Build(); b.cyl(.05, 1.3, '#dfe4ee', 0, -1.2, .75, { rx: 1.57 }); b.box(.42, .05, .1, '#dfe4ee', 0, -1.2, 1.42); [-1, 0, 1].forEach(i => b.cyl(.025, .42, '#dfe4ee', i * .17, -1.2, 1.64, { rx: 1.57 })); const fk = b.mesh(); fk.position.y = .5; h.fore[1].add(fk); h.o.tool = 'fork'; h.o.brave = true; h.lines = { slap: 'WORTH IT!', poop: 'You will PAY for that!' }; let t = 0, n = 0, gone = false; Snd.play('yip', { v: .4 });
      h.onSlap = () => { h.vel.multiplyScalar(1.7); h.vel.y = 19; UI.pop(h.pos, 'He dropped 35 cents'); SFX.coin(); Crime.badge('hamster'); gone = true; }; return dt => { t += dt; if (h.dead) return true; if (gone) { if (h.state === 'idle') { h.state = 'flee'; h.from = G.focus; h.t = 6; } if (dist2(h.pos, G.focus) > 34 || t > 60) { h.remove(); return true; } return false; }
        if (h.state !== 'idle') return false; const d = dist2(h.pos, G.focus), y = Math.atan2(G.focus.x - h.pos.x, G.focus.z - h.pos.z); h.yaw = dampAng(h.yaw, y, 8, dt); h.pose = 'mug'; h.side = 0; if (d > 3) { const s = Math.min(7.5, d * 1.6); h.pos.x += Math.sin(y) * s * dt; h.pos.z += Math.cos(y) * s * dt; h.pos.y = damp(h.pos.y, World.resolve(h.pos, .4), 12, dt); h.side = s * 1.7; } if (d < 12 && t > n * 3.6 + .6) { if (n < 4) h.say(J.mug[n], 3, true); n++; } if (n > 5 || d > 45) { h.say('You got LUCKY today!', 2.4); h.o.brave = false; gone = true; t = 0; } return false; };
    },
    // two dogs meet. This is how dogs meet.
    hello() {
      const p = Foes.spot(12, 18, true), K = [...Zoo.cops].sort(() => Math.random() - .5), a = this.add({ kind: K[0], x: p.x - 1.2, z: p.z, yaw: Math.PI / 2, tool: null }), b = this.add({ kind: K[1], x: p.x + 1.2, z: p.z, yaw: -Math.PI / 2 }); let t = 0, k = 0; return dt => { t += dt; if (a.dead || b.dead || a.state !== 'idle' || b.state !== 'idle') { [a, b].forEach(h => { h.path = Crowd.loop(h.pos); h.wasState = 'walk'; }); return true; } const c = (a.pos.x + b.pos.x) / 2, z = p.z, w = clamp(t - 2, 0, 1), an = clamp(t - 2.4, 0, 6) * 2.4; a.happy = b.happy = G.t + .3; if (k === 0) { k = 1; a.say('Hello! Nice to meet you.', 2.2, true); } if (k === 1 && t > 2.4) { k = 2; } if (k === 2) { a.pos.set(c + Math.cos(an) * 1.1, 0, z + Math.sin(an) * 1.1); b.pos.set(c - Math.cos(an) * 1.1, 0, z - Math.sin(an) * 1.1); a.yaw = -an + Math.PI; b.yaw = -an; a.side = b.side = 2.4; if (t > 4.6 && !a.sn) { a.sn = 1; b.say('*sniff* ...Chicken. Rice. Divorce?', 3, true); } if (t > 8.3) { k = 3; a.side = b.side = 0; a.say('...How did you KNOW?', 2.6, true); t = 8.3; } } if (k === 3 && t > 11.5) { [a, b].forEach(h => { h.path = Crowd.loop(h.pos); h.state = 'walk'; }); return true; } return false; };
    }
  },
  build() { this.goat = new Human({ role: 'goat', kind: 'goat', voice: 'goat', x: 43, z: -14, shirt: '#fff3e6', stripe: '#e2574c', pants: '#33415e', size: .9, pose: 'cross', brave: true }); this.goat.lines = { slap: 'I was on TOP!', poop: 'Even pigeons look up to me.' }; this.goat.on = null; },
  // he stands on cars. Nobody has asked him to stop.
  ride(dt) {
    const h = this.goat, k = h.on; h.rest = (h.rest || 0) - dt; if (!k) { if (h.state === 'idle' && h.rest < 0 && dist2(h.pos, G.cam.position) > 26 || h.rest < -40) { const c = Cars.list.filter(c => !c.dead && !c.ai && c.kind === 'sedan' && c !== G.don.car && !c.sunk).sort((a, b) => dist2(a.pos, G.focus) - dist2(b.pos, G.focus)).find(c => dist2(c.pos, G.cam.position) > 24); if (c) { h.on = c; h.state = 'idle'; h.r.rotation.set(0, 0, 0); h.r.position.y = 1.7; } h.rest = 3; } return; }
    if (h.state !== 'idle' || k.dead || k.sunk) { h.on = null; h.rest = 14; if (h.state === 'idle') h.pos.y = 0; return; } const mine = G.don.car === k && G.don.mode === 'car', s = Math.sin(k.yaw), c = Math.cos(k.yaw), sp = Math.hypot(k.vel.x, k.vel.z); if (k.tr || k.wreckT > 0 || (this.gs || 0) - sp > 9) { h.on = null; h.rest = 14; h.hit(s, c, sp * .8 + 4, 13); h.say(deal(J.goatfall), 2.6); SFX.beast(h); this.gs = 0; return; } this.gs = sp; h.pos.set(k.pos.x - s * .5, k.pos.y + 2.32, k.pos.z - c * .5); h.yaw = mine ? k.yaw : dampAng(h.yaw, k.yaw + Math.PI / 2 + Math.sin(G.t * .5) * .5, 3, dt); h.pose = mine && sp > 9 ? 'surf' : 'cross'; h.side = 0;
    if ((this.gt = (this.gt ?? 4) - dt) < 0) { this.gt = mine ? rnd(5, 8) : rnd(9, 15); if (dist2(h.pos, G.focus) < 22 && !G.lock) h.say(deal(mine ? J.goatride : J.goat), 2.8); if (mine) Crime.badge('goat'); }
  },
  update(dt) {
    this.ride(dt); this.extra = this.extra.filter(h => !h.dead); if (this.ev) { if (G.lock || this.ev(dt)) { this.ev = null; } return; } if (!G.on || G.lock || Life.busy || Crime.stars > 2 || this.quiet || Coons.up || War.on || Chaos.hush || Jobs.on || Story.i < 1 || Tok.t > 0 || document.body.classList.contains('getaway') || G.who !== 'don' || G.don.mode === 'car' || (this.t -= dt) > 0) return;
    this.t = Story.i === 6 ? rnd(50, 80) : rnd(20, 32); if (this.extra.length > 5) { const o = this.extra.find(h => dist2(h.pos, G.focus) > 40); if (!o) return; o.remove(); } const n = deal(this.deck ||= Object.keys(this.acts)); this.ev = this.acts[n].call(this) || null; if (!this.ev) this.t = 4;
  }
};

// ------------------------------------------------------------------ the criminal record, so there is something to be proud of
const Record = {
  load() { try { (JSON.parse(localStorage.getItem('tuna.crimes')) || []).forEach(k => { if (J.crimes[k]) Crime.got[k] = 1; }); } catch { } },
  save() { try { localStorage.setItem('tuna.crimes', JSON.stringify(Object.keys(Crime.got))); } catch { } },
  draw() { const K = Object.keys(J.crimes), n = K.filter(k => Crime.got[k]).length; $('#rec-n').textContent = `${n} of ${K.length}`; const L = $('#rec'); L.innerHTML = ''; K.sort((a, b) => (Crime.got[b] || 0) - (Crime.got[a] || 0)).forEach(k => { const e = document.createElement('li'); e.className = Crime.got[k] ? 'got' : ''; e.textContent = Crime.got[k] ? J.crimes[k][0] : J.hints[k] || '???'; L.append(e); }); }
};

const City = {
  build() { Record.load(); Stache.build(); Chopper.build(); Street.build(); },
  reset() { Stache.off(true); Stache.onTake = null; if (Store.man === null || !Store.man) Store.till(true); Mom.go(); Chopper.force = false; if (Chopper.on) Chopper.go(); Chopper.cd = 0; if (Tok.t > 0) Tok.end(true); Street.extra.forEach(h => h.remove()); Street.extra = []; Street.ev = null; Street.quiet = false; Street.t = 12; show('#poster', false); },
  update(dt) { const go = G.on; Main.walk.update(dt); Street.update(dt); if (!go) return; K9.update(dt); Stache.update(dt); Mom.update(dt); Chopper.update(dt); Tok.update(dt); }
};
