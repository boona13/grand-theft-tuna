'use strict';
// Real recordings, music and spoken lines. Every recording is public domain (CC0):
// sound/CREDITS.md says who made each one. If a file can't load, the sounds that
// audio.js makes in code play instead, so the game is never silent.
//
// effects.mp3 and voices-*.mp3 are many small MP3s glued together. The maps in
// soundmap.js say where each one starts and how long it is: [start, bytes, seconds].
const Snd = {
  buf: {}, last: {}, loops: {}, ready: false,
  async load() {
    try {
      const raw = await (await fetch('sound/effects.mp3')).arrayBuffer(), dec = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, 44100);
      const jobs = Object.entries(SOUND_MAP).flatMap(([n, l]) => l.map((c, i) => [n, i, c])); this.ready = true;
      for (let k = 0; k < jobs.length; k += 8) await Promise.all(jobs.slice(k, k + 8).map(async ([n, i, [at, len]]) => { try { (this.buf[n] ||= [])[i] = await dec.decodeAudioData(raw.slice(at, at + len)); } catch { } }));
    } catch { this.ready = false; }
  },
  pick(n, i) { const l = (this.buf[n] || []).filter(Boolean); if (!l.length) return null; if (i !== undefined) return l[i % l.length]; let k = Math.random() * l.length | 0; if (l.length > 1 && k === this.last[n]) k = (k + 1) % l.length; this.last[n] = k; return l[k]; },
  // o: v loudness, r speed (lower = bigger animal), wob random speed, delay, i which take, max seconds
  play(n, o = {}) {
    const c = SFX.ctx; if (!c) return null; const b = this.pick(n, o.i); if (!b) return null;
    const s = c.createBufferSource(), g = c.createGain(), t = c.currentTime + (o.delay || 0), w = o.wob ?? .06; s.buffer = b; s.playbackRate.value = (o.r || 1) * rnd(1 - w, 1 + w); g.gain.setValueAtTime(o.v ?? .6, t); if (o.max) { g.gain.setValueAtTime(o.v ?? .6, t + o.max); g.gain.linearRampToValueAtTime(0, t + o.max + .12); }
    s.connect(g).connect(o.out || SFX.fx); s.start(t); if (o.max) s.stop(t + o.max + .15); return { s, g, d: b.duration / s.playbackRate.value };
  },
  // engine, siren, waves: one looping voice each, faded in and out
  loop(n, v, r = 1) {
    const c = SFX.ctx; if (!c) return false; let L = this.loops[n]; if (!L) { if (v <= 0) return true; const b = this.pick(n, 0); if (!b) return false; const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.loop = true; s.loopStart = .05; s.loopEnd = b.duration - .07; g.gain.value = 0; s.connect(g).connect(SFX.fx); s.start(); L = this.loops[n] = { s, g }; }
    L.g.gain.setTargetAtTime(v, c.currentTime, .15); L.s.playbackRate.setTargetAtTime(r, c.currentTime, .08); return true;
  }
};

// The band. One player, one track at a time; each track goes on where it stopped.
const Music = {
  files: { title: 'street', street: 'street', table: 'table', chase: 'chase', box: 'box', vet: 'vet', coo: 'coo', wakka: 'wakka' }, urls: {}, at: {}, want: null, on: null, broken: false, duckT: 0,
  get(f) { return this.urls[f] ||= fetch(`sound/music-${f}.mp3`).then(r => { if (!r.ok) throw 0; return r.blob(); }).then(b => URL.createObjectURL(b)); },
  start() {
    if (this.el || !SFX.ctx) return; const e = this.el = new Audio(); e.loop = true; e.preload = 'auto'; this.g = SFX.ctx.createGain(); this.g.gain.value = 0;
    try { SFX.ctx.createMediaElementSource(e).connect(this.g).connect(SFX.music); } catch { this.broken = true; }
    // phones only let a player make noise if it first plays during a tap
    e.src = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA='; e.play().catch(() => { });
  },
  play(mode) {
    if (this.want === mode || !this.el || this.broken) return; this.want = mode; const f = this.files[mode] || null, c = SFX.ctx; if (f === this.on) { this.level(); return; }
    this.g.gain.setTargetAtTime(0, c.currentTime, .09); const id = this.id = (this.id || 0) + 1;
    Promise.all([f ? this.get(f) : null, new Promise(r => setTimeout(r, 260))]).then(([url]) => {
      if (id !== this.id) return; const e = this.el; if (this.on) this.at[this.on] = e.currentTime; this.on = f; if (!f) { e.pause(); return; }
      e.src = url; e.currentTime = ['street', 'coo'].includes(f) ? this.at[f] || 0 : 0; if (!this.held) e.play().catch(() => { }); this.level();
    }).catch(() => { this.broken = true; });
  },
  level() { if (this.g) this.g.gain.setTargetAtTime(this.on ? (this.duckT > 0 ? .7 : 1.75) * ({ title: 1.1, street: .8, box: .9, vet: 1.2, coo: .85, table: 1.15, chase: .95 }[this.want] || 1) : 0, SFX.ctx.currentTime, .12); },
  duck(sec) { const was = this.duckT > 0; this.duckT = Math.max(this.duckT, sec); if (!was) this.level(); },
  update(r) { if (this.duckT > 0 && (this.duckT -= r) <= 0) this.level(); },
  hold(on) { this.held = on; if (!this.el || !this.on) return; on ? this.el.pause() : this.el.play().catch(() => { }); }
};

// Spoken lines. Coo-lio is not here: he only ever says "coo".
const Voice = {
  raw: {}, cache: new Map(), live: {}, miss: new Set(),
  key: t => t.toLowerCase().replace(/<[^>]*>/g, '').replace(/[^a-z0-9]+/g, ' ').trim(),
  async load() { for (const f of new Set(Object.values(VOICE_MAP).map(v => v[0]))) { try { const r = await fetch(`sound/voices-${f}.mp3`); if (r.ok) this.raw[f] = await r.arrayBuffer(); } catch { } } },
  // (a policeman who gets slapped says the same things as everybody else)
  alt: { officer: 'm', spray: 'm', rookie: 'm', gator: 'm', goat: 'm', pilot: 'm', hamster: 'm', brad: 'm', sal: 'm', bob: 'm', groom: 'm', florida: 'm', grandma: 'w', karen: 'w', linda: 'w', chicken: 'w', brenda: 'w', bride: 'w' },
  find(who, text) { const k = this.key(text), m = VOICE_MAP[who + '|' + k] || VOICE_MAP[(this.alt[who] || 'm') + '|' + k]; if (!m && k) this.miss.add(who + '|' + text); return m && this.raw[m[0]] ? m : null; },
  // says the line and returns how long it takes, or 0 if there is no recording of it
  say(who, text, o = {}) {
    const c = SFX.ctx; if (!c || !SFX.voices) return 0; const m = this.find(who, text); if (!m) return 0; const id = who + '|' + m[1], ch = o.ch || who; this.stop(ch); const L = this.live[ch] = { on: true }, r = o.r || 1;
    const go = b => { if (!L.on) return; const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.playbackRate.value = r; g.gain.value = o.v ?? 1; let out = s; if (o.far) { const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1500; f.Q.value = .8; s.connect(f); out = f; g.gain.value *= 1.7; } out.connect(g).connect(SFX.fx); s.start(); L.s = s; L.g = g; L.t0 = c.currentTime; L.r = r; L.env = b.env ||= this.loud(b); };
    const b = this.cache.get(id); if (b) go(b); else c.decodeAudioData(this.raw[m[0]].slice(m[1], m[1] + m[2])).then(x => { this.cache.set(id, x); if (this.cache.size > 90) this.cache.delete(this.cache.keys().next().value); go(x); }).catch(() => { });
    Music.duck(m[3] / r + .2); return m[3] / r;
  },
  // how loud a recording is, 30 times a second, so mouths can follow it
  loud(b) { const d = b.getChannelData(0), n = b.sampleRate / 30 | 0, E = new Float32Array(Math.ceil(d.length / n)); let top = .02; for (let i = 0; i < E.length; i++) { let q = 0; for (let j = i * n, e = Math.min(d.length, j + n); j < e; j += 6) q += d[j] * d[j]; E[i] = Math.sqrt(q / (n / 6)); top = Math.max(top, E[i]); } for (let i = 0; i < E.length; i++) E[i] = Math.min(1, E[i] / top * 1.35); return E; },
  // how far this person's mouth is open right now, 0 to 1
  open(ch) { const L = this.live[ch]; if (!L || !L.env) return 0; return L.env[((SFX.ctx.currentTime - L.t0) * L.r * 30) | 0] || 0; },
  stop(ch) { const L = this.live[ch]; if (!L) return; L.on = false; if (L.s) { try { L.g.gain.setTargetAtTime(0, SFX.ctx.currentTime, .02); L.s.stop(SFX.ctx.currentTime + .1); } catch { } } delete this.live[ch]; },
  hush() { Object.keys(this.live).forEach(k => this.stop(k)); }
};

// Which recording belongs to which moment. Each returns false when it isn't loaded,
// and then the code-made sound with the same name plays.
const REAL = {
  meow(k = 'normal') { return Snd.play(...({ long: ['yowl', { v: .62, r: .9 }], sad: ['sadmeow', { v: .6, r: .86 }], angry: ['angry', { v: .62, r: .9 }], short: ['mew', { v: .5, r: .8, wob: .1 }] }[k] || ['meow', { v: .62, r: .86, wob: .08 }])); },
  hiss: () => Snd.play('hiss', { v: .5 }),
  coo: (n = 1) => n > 1 ? Snd.play('coo', { v: .7 }) : Snd.play('cooshort', { v: .55, wob: .1 }),
  scream: hi => Snd.play(hi ? 'shriek' : 'yell', { v: .5, wob: .1 }),
  slap: () => Snd.play('slap', { v: 1 }),
  whoosh: () => Snd.play('whoosh', { v: .32 }),
  nudge: () => Snd.play('slide', { v: .55, r: 1.1 }),
  bonk: () => Snd.play('bonk', { v: .6, wob: .12 }),
  glass: () => Snd.play('glass', { v: .75 }),
  crash: () => { if (rnd() < .4) Snd.play('glass', { v: .3, delay: .08 }); return Snd.play('crash', { v: .8, wob: .12 }); },
  boom: () => { Snd.play('bigcrash', { v: .5, delay: .12 }); return Snd.play('boom', { v: 1 }); },
  splat: () => Snd.play('splat', { v: .8, wob: .12 }),
  pfft: () => Snd.play('pfft', { v: .5, wob: .15 }),
  spray: () => Snd.play('spray', { v: .6 }),
  splash: () => Snd.play('splash', { v: .75 }),
  flap: () => Snd.play('flap', { v: .5 }),
  jump: () => { if (rnd() < .3) Snd.play('mew', { v: .22, r: .95, i: 3 }); return Snd.play('whoosh', { v: .16, r: 1.2 }); },
  coin: () => Snd.play('coin', { v: .4 }),
  phone: () => { Snd.play('ding', { v: .35, wob: 0, delay: .25 }); return Snd.play('buzz', { v: .4, wob: 0 }); },
  star: () => Snd.play(Crime.stars === 1 ? 'sting' : 'whoop', Crime.stars === 1 ? { v: .4, i: 1 } : { v: .4, max: 1.8 }),
  horn: () => { Snd.play('mew', { v: .35, r: .7, delay: .1 }); return Snd.play('horn', { v: .55 }); },
  thunder: () => Snd.play('thunder', { v: .8 }),
  organ: () => Snd.play('organ', { v: .6, max: 4.5, wob: 0 }),
  sad: () => Snd.play('trombone', { v: .6, wob: 0 }),
  passed: () => { Snd.play('cheer', { v: .3, delay: .5, max: 3 }); return Snd.play('passed', { v: .75, wob: 0 }); },
  human: () => !!Snd.ready, // people have words now: no more mumbling
  engine(on, sp = 0) { return Snd.loop('engine', on ? .3 : 0, .75 + sp * .045); },
  siren(level) { return Snd.loop('siren', level ? .13 : 0); }
};
Object.entries(REAL).forEach(([n, f]) => { const synth = SFX[n]; SFX[n] = (...a) => { try { if (SFX.ctx && (Snd.ready || n === 'human') && f(...a)) return; synth.apply(SFX, a); } catch (e) { console.warn('sound', n, e); } }; });

// The sea and the seagulls, louder near the beach
const Ambient = { t: 6, update(r) { if (!SFX.ctx || !Snd.ready) return; const x = G.focus?.x ?? 0, near = clamp((x - 20) / 40, .12, 1); Snd.loop('beach', G.on ? .13 * near : .1); if (G.on && (this.t -= r) < 0) { this.t = rnd(9, 22); Snd.play('gull', { v: .13 * near, wob: .15 }); } } };
Snd.load(); Voice.load(); Music.get('street').catch(() => { });
