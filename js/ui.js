'use strict';
// Everything drawn over the 3D view, plus keyboard, mouse and touch input.
const $ = s => document.querySelector(s);
const show = (s, on = true) => $(s).classList.toggle('off', !on);
const UI = {
  floats: [], timers: {},
  init() {
    $('#stars').innerHTML = '<i class="mom"></i>' + '<i></i>'.repeat(5); this.stars = [...document.querySelectorAll('#stars i')]; this.map = $('#map').getContext('2d'); this.drawMap();
  },
  hold(id, sec) { show(id); this.timers[id] = sec; }, tick(dt) { for (const id in this.timers) if ((this.timers[id] -= dt) <= 0) { show(id, false); delete this.timers[id]; } },
  restart(id) { const e = $(id); e.style.animation = 'none'; e.offsetWidth; e.style.animation = ''; },
  hush() { this.floats.forEach(f => f.el.remove()); this.floats = []; },
  bubble(ent, text, sec) { this.floats = this.floats.filter(f => { if (f.ent === ent && f.bub) { f.el.remove(); return false; } return true; }); const el = document.createElement('div'); el.className = 'bub'; el.textContent = text; $('#world-text').append(el); this.floats.push({ el, ent, bub: true, t: sec || 1.4 + text.length * .05, y: (ent.r?.isGroup || ent.head ? 4.4 : 2.6) + (ent.o?.neck || 0) * (ent.o?.size || 1) }); if (this.floats.length > 14) this.floats.shift().el.remove(); },
  pop(p, text, bad) { const el = document.createElement('div'); el.className = 'pop'; el.textContent = text; if (bad) el.style.color = '#ff7a7a'; $('#world-text').append(el); this.floats.push({ el, at: p.clone(), t: 1.3, y: 2 }); },
  float(dt) {
    const w = innerWidth, h = innerHeight; this.floats = this.floats.filter(f => {
      f.t -= dt; if (f.t <= 0 || f.ent?.dead) { f.el.remove(); return false; } if (f.at) f.at.y += dt * 1.8; _v.copy(f.at || f.ent.pos); _v.y += f.at ? 1.5 : f.ent.state === 'down' ? 2 : f.y; const d = _v.distanceTo(G.cam.position); _v.project(G.cam);
      const vis = _v.z < 1 && d < (f.bub ? f.seen > 1 ? 70 : 32 : 48) && Math.abs(_v.x) < (f.bub && f.seen ? 6 : 1.12) && Math.abs(_v.y) < 1.5; f.el.style.display = vis ? '' : 'none'; if (vis) { if (d < 24) f.seen = 2; else f.seen ||= 1; f.w ||= f.el.offsetWidth; f.h ||= f.el.offsetHeight; const s = clamp(15 / d, f.bub && f.seen > 1 ? .92 : .62, 1.12), mx = Math.min(w / 2, f.w * s / 2 + 12), x = clamp((_v.x + 1) / 2 * w, mx, w - mx), y = clamp((1 - _v.y) / 2 * h, (G.lock ? h * .09 : 0) + 10 + f.h * (1 + s) / 2, h - 60); f.el.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%) scale(${s})`; } return true;
    });
  },
  goal(html) { this.goalText = html; if (!this.talking) this.sub(html, true); }, sub(html, goal) { const e = $('#subs'); e.innerHTML = html || ''; e.className = goal ? 'goal' : ''; },
  help(html, sec = 9, touch) { $('#help').innerHTML = In.touch && touch ? touch : html; this.hold('#help', sec); },
  prompt(text, key = 'F', big) { const e = $('#prompt'); if (!text) { e.classList.add('off'); return; } e.classList.remove('off'); e.classList.toggle('big', !!big); e.children[0].textContent = key; e.children[1].textContent = text; },
  card(h, p = '', s = '', cls = '', sec = 3.4) { const e = $('#card'); e.className = cls; e.children[0].textContent = h; e.children[1].textContent = p; e.children[2].textContent = s; this.restart('#card h2'); this.hold('#card', sec); },
  phone(from, text) { $('#phone b').textContent = from; $('#phone p').textContent = text; this.restart('#phone'); this.hold('#phone', 6); SFX.phone(); },
  paper(text) { $('#paper h2').textContent = text; this.restart('#paper'); this.hold('#paper', 4.2); SFX.whoosh(); },
  badge([name, line]) { $('#badge b').textContent = name; $('#badge span').textContent = line; this.restart('#badge'); this.hold('#badge', 4.5); SFX.coin(); },
  radio(name, text, sec = 7) { $('#radio b').textContent = name; $('#radio span').textContent = text; this.hold('#radio', sec); },
  cine(on) { document.body.classList.toggle('cine', on); },
  meter(label, v) { show('#meter', !!label); if (!label) return; $('#meter span').textContent = label; const i = $('#meter i'); i.style.width = v * 100 + '%'; i.style.background = `hsl(${v * 120},75%,52%)`; this.restart('#meter'); },
  fade(on) { $('#fade').classList.toggle('on', on); },
  // the paper map of the whole city, drawn once
  drawMap() {
    const S = this.S = 1.6, X0 = this.X0 = -560, Z0 = this.Z0 = -600, c = document.createElement('canvas'); c.width = 700 * S; c.height = 1200 * S; const x = c.getContext('2d'), R = (x0, x1, z0, z1, col) => { x.fillStyle = col; x.fillRect((x0 - X0) * S, (z0 - Z0) * S, (x1 - x0) * S, (z1 - z0) * S); }, T = Town;
    R(-560, 140, -600, 600, '#46a8c4'); R(-513, 50, -541, 541, '#e9c9bd'); R(50, 90, -540, 540, '#f3d49a'); R(-500, 44, -528, 528, '#4a4160'); const K = { S: '#b9d7a0', M: '#e9c9bd', T: '#d7c3cf', D: '#f5d6c4', K: '#cbbfae', P: '#7cc584', X: '#dfcbe0', L: '#cfe0a8', O: '#e9c9bd' };
    T.ch.forEach(C => R(C.x - 32, C.x + 32, C.z - 52, C.z + 52, K[C.K] || '#e9c9bd')); R(-32, 32, -52, 52, K.O); R(-24, 24, -7, 7, '#7cc584'); const seen = new Set(); World.solids.forEach(s => { if (!s.thin && s.x1 - s.x0 > 4 && s.z1 - s.z0 > 4 && s.top > 2.4 && !seen.has(s)) { seen.add(s); R(s.x0, s.x1, s.z0, s.z1, s.top > 30 ? '#8d6fae' : '#a27fb5'); } });
    this.base = c; const m = $('#bigmap canvas'); m.addEventListener('pointerdown', e => { e.stopPropagation(); const r = m.getBoundingClientRect(), k = m.width / r.width, w = this.bm; if (!w) return; const u = ((e.clientX - r.left) * k - w.x) / w.s, v = ((e.clientY - r.top) * k - w.y) / w.s, px = X0 + (w.r ? v : u), pz = w.r ? Z0 + 1200 - u : Z0 + v; G.way = G.way && Math.hypot(G.way.x - px, G.way.z - pz) < 16 ? null : { x: clamp(px, -505, 85), z: clamp(pz, -535, 535) }; SFX.nudge(); this.drawBig(); }); $('#bigmap button').addEventListener('click', () => this.big(false)); $('#bl').addEventListener('pointerdown', e => { e.preventDefault(); if (G.on && !G.lock) this.big(true); });
  },
  // the name of the place, or of the car that he took
  zone(t, car) { const e = $('#zone'); e.textContent = t; e.className = car ? 'car' : ''; this.restart('#zone'); this.hold('#zone', car ? 3 : 4.2); },
  mapOn: false, big(on = !this.mapOn) { if (on && (!G.on || G.lock || Main.paused)) return; this.mapOn = on; show('#bigmap', on); In.k = {}; Main.last = performance.now(); if (on) this.drawBig(); },
  drawBig() {
    const m = $('#bigmap canvas'), W = innerWidth, H = innerHeight, d = Math.min(2, devicePixelRatio || 1); m.width = W * d; m.height = H * d; const x = m.getContext('2d'), r = W > H, s = r ? Math.min(m.width / 1130, m.height / 640) : Math.min(m.width / 640, m.height / 1130), w = this.bm = { s, r, x: (m.width - (r ? 1200 : 700) * s) / 2, y: (m.height - (r ? 700 : 1200) * s) / 2 }, P = (X, Z) => r ? [w.x + (this.Z0 + 1200 - Z) * s, w.y + (X - this.X0) * s] : [w.x + (X - this.X0) * s, w.y + (Z - this.Z0) * s]; x.fillStyle = '#46a8c4'; x.fillRect(0, 0, m.width, m.height); x.save(); x.translate(w.x + (r ? 1200 * s : 0), w.y); if (r) x.rotate(Math.PI / 2); x.drawImage(this.base, 0, 0, 700 * s, 1200 * s); x.restore(); x.textAlign = 'center'; x.textBaseline = 'middle';
    const text = (t, X, Z, f, col, lw = 6) => { const [a, b] = P(X, Z); x.font = f; x.lineJoin = 'round'; x.lineWidth = lw * d; x.strokeStyle = '#241433'; x.strokeText(t, a, b); x.fillStyle = col; x.fillText(t, a, b); }, q = 17 * d; const sum = {}; Town.ch.concat([{ K: 'O', x: 0, z: 0 }]).forEach(C => { const o = sum[C.K] ||= { x: 0, z: 0, n: 0 }; o.x += C.x; o.z += C.z; o.n++; }); for (const k in sum) { const o = sum[k], n = Town.names[k], at = { D: [0, -290], M: [-114, 290], S: [-430, -180], K: [-342, 400], T: [-240, -20], P: [-228, -232], O: [0, 34] }[k] || [o.x / o.n, o.z / o.n]; if (k === 'X' && !r) continue; text(n, at[0], at[1], `${q * 1.25}px Yellowtail,cursive`, '#ff9fd0', 5); }
    const dot = (p, col, r) => { const [a, b] = P(p.x, p.z); x.beginPath(); x.arc(a, b, r * d, 0, TAU); x.fillStyle = col; x.fill(); x.lineWidth = 2.5 * d; x.strokeStyle = '#241433'; x.stroke(); }; Town.spas.forEach(p => dot(p, '#8fe0ff', 4)); if (Story.i === 6) { Jobs.icons.forEach(o => { if (o.t > 0) return; dot(o, Jobs.T[o.k].c, 8); }); if (Story.door) { dot(Story.door, '#ffe23f', 11); text('S', Story.door.x, Story.door.z, `800 ${13 * d}px sans-serif`, '#fff', 3); } } if (G.mark && G.mark !== Story.door) dot(G.mark, '#ffe23f', 10); if (G.way) dot(G.way, '#c04dff', 9); Foes.list().forEach(h => dot(h.pos, '#ff3040', 4));
    const [a, b] = P(G.focus.x, G.focus.z); x.save(); x.translate(a, b); x.rotate(Math.PI - (G.who === 'don' ? G.don : G.coo).yaw + (r ? Math.PI / 2 : 0)); x.scale(d * 1.5, d * 1.5); x.beginPath(); x.moveTo(0, -13); x.lineTo(9, 10); x.lineTo(0, 5); x.lineTo(-9, 10); x.closePath(); x.fillStyle = '#fff'; x.fill(); x.lineWidth = 3; x.strokeStyle = '#241433'; x.stroke(); x.restore();
  },
  radar() {
    const c = this.map, f = G.focus, a = Cam.yaw, S = this.S * (G.don.mode === 'car' && G.who === 'don' ? .95 : 1.25); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#46a8c4'; c.fillRect(0, 0, 300, 300); c.translate(150, 165); c.rotate(a + Math.PI); c.scale(S / this.S, S / this.S); c.drawImage(this.base, -(f.x - this.X0) * this.S, -(f.z - this.Z0) * this.S);
    const dot = (p, col, r, edge) => { let dx = (p.x - f.x) * this.S, dz = (p.z - f.z) * this.S; const d = Math.hypot(dx, dz), m = 130 * this.S / S; r *= this.S / S; if (d > m) { if (!edge) return; dx *= m / d; dz *= m / d; } c.beginPath(); c.arc(dx, dz, r, 0, TAU); c.fillStyle = col; c.fill(); c.lineWidth = 2; c.strokeStyle = '#241433'; c.stroke(); };
    Boxes.list.forEach(b => dot(b.pos, '#c98d52', 6)); if (Story.i === 6) { Jobs.icons.forEach(o => o.t <= 0 && !Jobs.on && dot(o, Jobs.T[o.k].c, 9)); if (War.on) Humans.list.forEach(h => h.war && dot(h.pos, '#7fb4ff', 5)); if (G.way) { if (Math.hypot(G.way.x - f.x, G.way.z - f.z) < 9) G.way = null; else dot(G.way, '#c04dff', 10, true); } } if (Stache.open && !Stache.on) Stache.list.forEach(o => o.t <= 0 && dot(o, '#ffffff', 5)); if (Mom.on) dot(Mom.pos, '#ff5fae', 14, true); if (Chopper.on) dot(Chopper.pos, '#3a7bff', 8); Foes.list().forEach(h => dot(h.pos, '#ff3040', 6)); Coons.list.forEach(c => c.hp > 0 && c.state !== 'ride' && dot(c.pos, '#ff8a1f', c.boss ? 9 : 6, true)); Cars.list.forEach(k => { if (k.ai === 'van') dot(k.pos, '#3a7bff', 8, Crime.stars > 1); else if (k.ai === 'gang') dot(k.pos, '#ff8a1f', 9); }); G.targets.forEach(t => !t.done && dot(t.pos, '#ffe23f', 8, true)); if (G.mark) dot(G.mark, '#ffe23f', 10, true); dot(G.who === 'don' ? G.coo.pos : G.don.pos, '#8ff0e0', 5);
    c.setTransform(1, 0, 0, 1, 150, 165); c.beginPath(); c.moveTo(0, -13); c.lineTo(9, 10); c.lineTo(0, 5); c.lineTo(-9, 10); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = '#241433'; c.lineWidth = 3; c.stroke();
  }
};

const In = {
  k: {}, queue: new Set(), joy: { x: 0, y: 0 }, touch: false,
  init() {
    const map = { KeyE: 'act', Enter: 'act', KeyJ: 'act', Space: 'jump', KeyF: 'use', KeyQ: 'charm', KeyC: 'swap', Tab: 'swap', KeyR: 'radio', KeyX: 'gun', KeyT: 'trick' };
    addEventListener('keydown', e => { if (e.target.closest?.('#pause') && e.code !== 'Escape') return; if (e.code === 'KeyM' && !e.repeat || (UI.mapOn && e.code === 'Escape')) { UI.big(); return; } if (UI.mapOn) return; if (e.code === 'Escape' || e.code === 'KeyP') { Main.pause(); return; } if (/Arrow|Space|Tab/.test(e.code) && G.on) e.preventDefault(); if (!this.k[e.code] && map[e.code]) this.queue.add(map[e.code]); if (/^Digit[1-6]$/.test(e.code) && G.on) Guns.pick(e.code[5] - 1); this.k[e.code] = true; });
    addEventListener('keyup', e => { this.k[e.code] = false; }); addEventListener('blur', () => { this.k = {}; this.joy = { x: 0, y: 0 }; });
    const v = $('#view'); let drag = null; v.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') this.useTouch(); else if (e.button === 2) this.k.rm = true; else this.k.mouse = true; if (G.lock) this.k.ff = true; drag = { x: e.clientX, y: e.clientY, m: 0, id: e.pointerId }; try { v.setPointerCapture(e.pointerId); } catch { } });
    v.addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; drag.m += Math.abs(dx) + Math.abs(dy); if (drag.m > 6) { Cam.yaw -= dx * .0055; Cam.pitch = clamp(Cam.pitch + dy * .004, -.12, 1.15); Cam.manual = 2.2; } });
    addEventListener('pointerup', () => { this.k.mouse = this.k.rm = this.k.ff = false; }); v.addEventListener('wheel', e => { if (!G.on || G.lock || (this.wh || 0) > performance.now()) return; this.wh = performance.now() + 220; Guns.next(e.deltaY > 0 ? 1 : -1); }, { passive: true }); $('#gun').addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (!G.lock) Guns.next(); }); v.addEventListener('pointerup', e => { if (drag && drag.m <= 6 && e.pointerType !== 'touch' && e.button !== 2) this.queue.add('act'); drag = null; }); v.addEventListener('pointercancel', () => drag = null); v.addEventListener('contextmenu', e => e.preventDefault());
    const st = $('#stick'), nub = st.firstElementChild; let sid = null; const mv = e => { const r = st.getBoundingClientRect(); let x = (e.clientX - r.left) / r.width * 2 - 1, y = (e.clientY - r.top) / r.height * 2 - 1; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } this.joy = { x, y: -y, l: Math.min(1, l) }; nub.style.transform = `translate(${x * 38}px,${y * 38}px)`; };
    st.addEventListener('pointerdown', e => { sid = e.pointerId; st.setPointerCapture(sid); mv(e); }); st.addEventListener('pointermove', e => e.pointerId === sid && mv(e)); const end = () => { sid = null; this.joy = { x: 0, y: 0 }; nub.style.transform = ''; }; st.addEventListener('pointerup', end); st.addEventListener('pointercancel', end);
    [['act', '#b-act'], ['jump', '#b-jump'], ['use', '#b-use'], ['charm', '#b-charm'], ['swap', '#b-swap']].forEach(([a, id]) => { const b = $(id); b.addEventListener('pointerdown', e => { e.preventDefault(); this.queue.add(a); if (a === 'jump') this.k.tj = true; if (a === 'act') this.k.ta = true; }); ['pointerup', 'pointercancel', 'pointerleave'].forEach(n => b.addEventListener(n, () => { if (a === 'jump') this.k.tj = false; if (a === 'act') this.k.ta = false; })); });
    if (matchMedia('(pointer:coarse)').matches) this.useTouch();
  },
  useTouch() { if (this.touch) return; this.touch = true; document.body.classList.add('touch'); if (G.on) show('#touch'); },
  move() { const k = this.k; let x = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0) + this.joy.x, y = (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0) + this.joy.y; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } return { x, y, l: Math.min(1, l) }; },
  get run() { return this.k.ShiftLeft || this.k.ShiftRight || (this.touch && this.joy.l > .92); }, get fire() { const k = this.k; return !!(k.KeyE || k.KeyJ || k.Enter || k.mouse || k.ta); }, get up() { return this.k.Space || this.k.tj; },
  take(a) { const h = this.queue.has(a); this.queue.delete(a); return h; }
};

const Cam = {
  yaw: Math.PI, pitch: .3, dist: 8, manual: 0, mode: 'follow', p: new V3(0, 6, 20), l: new V3(), s: null, fov: 55,
  shot(px, py, pz, lx, ly, lz, o = {}) { this.mode = 'shot'; this.s = { p: new V3(px, py, pz), l: new V3(lx, ly, lz), k: o.k ?? 0, fov: o.fov || 42, drift: o.drift || null, follow: o.follow, t: 0 }; if (!o.k) { this.p.copy(this.s.p); this.l.copy(this.s.l); this.fov = this.s.fov; } },
  free(yaw) { this.mode = 'follow'; if (yaw !== undefined) this.yaw = yaw; },
  update(dt) {
    const c = G.cam; if (this.mode === 'shot') { const s = this.s; s.t += dt; if (s.drift) s.p.addScaledVector(s.drift, dt); if (s.follow) s.l.copy(s.follow()); const k = s.k || 30; this.p.lerp(s.p, 1 - Math.exp(-k * dt)); this.l.lerp(s.l, 1 - Math.exp(-k * dt)); this.fov = damp(this.fov, s.fov, k, dt); }
    else {
      const f = G.focus, d = G.don, car = d.mode === 'car' && G.who === 'don', bird = G.who === 'coo'; this.manual -= dt; const vac = d.glue && !bird; let want = bird ? 7.2 : car ? 10.5 : vac ? 8.6 : d.mode === 'box' ? 6.5 : 7.6, hgt = bird ? 1.3 : car ? 2.6 : vac ? 2.2 : 1.9, fov = vac ? 60 + Math.hypot(d.vel.x, d.vel.z) * .75 : 58;
      if (car) { const sp = d.car.vel.length(); fov = 58 + sp * .55; if (this.manual < 0) this.yaw = dampAng(this.yaw, d.car.yaw, 3.4, dt); this.pitch = damp(this.pitch, .24, this.manual < 0 ? 2 : 0, dt); } else if (this.manual < 0) { const m = In.move(), yaw = bird ? G.coo.yaw : d.yaw; if (m.l > .2 && m.y > -.5) this.yaw = dampAng(this.yaw, yaw, (vac ? 3.4 : 1.7) * Math.min(1, Math.abs(m.x) + .35), dt); this.pitch = damp(this.pitch, bird && G.coo.pos.y > 3 ? .52 : .27, 1, dt); }
      const tx = f.x, ty = f.y + hgt, tz = f.z, sy = -Math.sin(this.yaw), cy = -Math.cos(this.yaw);
      // how far back can the camera go before it hits a wall?
      let aw = 0; const tall = Cars.list.filter(k => ROOF[k.kind] && k !== d.car && Math.hypot(k.pos.x - tx, k.pos.z - tz) < 14).map(k => [k.pos.x, k.pos.z, Math.sin(k.yaw), Math.cos(k.yaw), k.pos.y + ROOF[k.kind] + .2]), free = pitch => { const cp = Math.cos(pitch), dx = sy * cp, dy = Math.sin(pitch), dz = cy * cp; for (let t = .8; t <= want; t += .35) { const x = tx + dx * t, y = ty + dy * t, z = tz + dz * t; if (y < .3) return t; if (t > 1.5 && tall.some(([a, b, s, c, h]) => y < h && Math.abs((x - a) * s + (z - b) * c) < 3.1 && Math.abs((x - a) * c - (z - b) * s) < 1.6)) return Math.max(1.6, t - .4); if (World.near(x, z).some(s => !s.see && !s.thin && s.x1 - s.x0 > .8 && (aw = s.top > 5 && y > 2.5 && y < 5 ? 2 : .25) && x > s.x0 - aw && x < s.x1 + aw && z > s.z0 - aw && z < s.z1 + aw && y < s.top) || (World.roof && x < World.roof.x1 && x > World.roof.x0 && z > World.roof.z0 && z < World.roof.z1 && y > World.roof.y - .3)) return Math.max(1.6, t - .5); } return want; };
      // a wall right behind him: look over his head and not at his back
      let D = free(this.pitch), up = 0; if (D < 4.6 && !bird) for (const u of [.25, .5, .7]) { if (this.pitch + u > 1.02) break; const q = free(this.pitch + u); if (q > D + .3) { D = q; up = u; } if (D >= 4.6) break; } if (D < 2.7) up = 0;
      this.lift = damp(this.lift || 0, up, up > (this.lift || 0) ? 9 : 2.5, dt); const pt = this.pitch + this.lift; D = Math.min(want, Math.max(1.6, free(pt))); const cp = Math.cos(pt), dx = sy * cp, dy = Math.sin(pt), dz = cy * cp, L = this.lift * 2.4;
      this.dist = D < this.dist ? damp(this.dist, D, 18, dt) : damp(this.dist, D, 3, dt); this.p.set(tx + dx * this.dist, Math.max(.4, ty + dy * this.dist), tz + dz * this.dist); this.l.set(tx - dx * 2 - sy * L, ty - dy * 2 + .2, tz - dz * 2 - cy * L); this.fov = damp(this.fov, fov, 4, dt);
      if (this.sw > 0) { this.sw -= dt; const k = Math.sin(clamp(this.sw / .9, 0, 1) * Math.PI); this.p.y += k * 38; this.p.x += k * 2; }
    }
    // his back is against a wall: hide him for a moment, or the screen is only cat
    const near = this.mode !== 'shot' && G.who === 'don' && G.don.mode !== 'car' && this.dist < 2.5; if (G.don.cat) G.don.cat.g.visible = !near;
    // the same for people who stand on the camera's toes
    Store.see(); const fol = this.mode !== 'shot'; for (const h of Humans.list) { if (!h.r) continue; const s = h.o.size || 1, y = this.p.y - h.pos.y; const X = h.pos.x - this.p.x, Z = h.pos.z - this.p.z, hd = Math.hypot(X, Z), low = y > -.8 && y < (3.4 + (h.o.neck || 0)) * s + 1.4; h.r.visible = !(fol && low && hd < 1.2 + 1.7 * s);
      // the police may not stand between the camera and the cat: they step to the side
      if (fol && low && h.foe && h.state === 'chase' && !G.lock) { const fx = G.focus.x - this.p.x, fz = G.focus.z - this.p.z, fl = Math.hypot(fx, fz) || 1, al = (X * fx + Z * fz) / fl, la = (X * fz - Z * fx) / fl; if (al > 0 && al < fl - .6 && Math.abs(la) < 1.7) { const k = (la < 0 ? -1 : 1) * 4.5 * dt / fl; h.pos.x += fz * k; h.pos.z -= fx * k; } } }
    c.position.copy(this.p); const sh = G.shake * (G.calm ? 0 : 1); if (sh > 0) { c.position.x += rnd(-1, 1) * sh * .22; c.position.y += rnd(-1, 1) * sh * .22; } c.lookAt(this.l); const asp = innerWidth / innerHeight; c.fov = asp >= 1 ? this.fov : this.mode === 'shot' ? 2 * Math.atan(Math.tan(this.fov * Math.PI / 360) * Math.min(2.2, 1.05 / asp)) * 180 / Math.PI : Math.min(88, this.fov * 1.32); c.aspect = asp; c.updateProjectionMatrix();
  }
};
