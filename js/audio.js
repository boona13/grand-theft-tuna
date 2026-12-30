'use strict';
// Sounds made in code. They are the understudies: samples.js plays real recordings and
// only falls back to these when a recording can't load.
const SFX = {
  ctx: null, vol: .8, boost: 1, voices: true, mode: 'title', station: 0,
  start() {
    if (this.ctx) { this.ctx.resume(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    const c = this.ctx = new A(); this.wire(c); this.nextNote = c.currentTime + .1; this.step = 0; Music.start();
  },
  wire(c) {
    this.master = c.createGain(); this.master.gain.value = this.vol;
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 5;
    this.master.connect(comp).connect(c.destination);
    this.fx = c.createGain(); this.fx.gain.value = .9; this.fx.connect(this.master);
    this.music = c.createGain(); this.music.gain.value = .3; this.music.connect(this.master);
    const n = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.noiseBuf = n;
  },
  setVol(v) { this.vol = v; if (this.master) this.master.gain.setTargetAtTime(v, this.ctx.currentTime, .05); },
  env(g, t, a, peak, d) { peak *= this.boost; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); },
  tone(f, d, o = {}) {
    if (!this.ctx) return; const c = this.ctx, t = o.t ?? c.currentTime + (o.delay || 0), os = c.createOscillator(), g = c.createGain();
    os.type = o.type || 'sine'; os.frequency.setValueAtTime(f, t); if (o.to) os.frequency.exponentialRampToValueAtTime(Math.max(20, o.to), t + d); if (o.det) os.detune.value = o.det;
    this.env(g, t, o.a || .005, o.v || .3, d); let out = os; if (o.lp) { const l = c.createBiquadFilter(); l.type = 'lowpass'; l.frequency.setValueAtTime(o.lp, t); if (o.lpTo) l.frequency.exponentialRampToValueAtTime(o.lpTo, t + d); l.Q.value = o.q || 1; os.connect(l); out = l; }
    out.connect(g).connect(o.out || this.fx); os.start(t); os.stop(t + d + .1);
  },
  noise(d, o = {}) {
    if (!this.ctx) return; const c = this.ctx, t = o.t ?? c.currentTime + (o.delay || 0), s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noiseBuf; s.loop = true; f.type = o.type || 'bandpass'; f.frequency.setValueAtTime(o.f || 1000, t); if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + d); f.Q.value = o.q || .8;
    this.env(g, t, o.a || .003, o.v || .3, d); s.connect(f).connect(g).connect(o.out || this.fx); s.start(t, rnd(1)); s.stop(t + d + .1);
  },
  // A buzzy source pushed through two moving mouth shapes: "m-ee-ow"
  mouth(d, pitch, f1, f2, v = .5, o = {}) {
    if (!this.ctx) return; const c = this.ctx, t = c.currentTime + (o.delay || 0), os = c.createOscillator(), g = c.createGain(); os.type = 'sawtooth';
    const curve = (p, arr) => { p.setValueAtTime(arr[0], t); for (let i = 1; i < arr.length; i++) p.linearRampToValueAtTime(arr[i], t + d * i / (arr.length - 1)); };
    curve(os.frequency, pitch); const vib = c.createOscillator(), vg = c.createGain(); vib.frequency.value = o.vib || 7; vg.gain.value = pitch[0] * (o.vibAmt ?? .025); vib.connect(vg).connect(os.frequency); vib.start(t); vib.stop(t + d + .1);
    [[f1, 5, 1], [f2, 8, .7]].forEach(([arr, q, lv]) => { const b = c.createBiquadFilter(), bg = c.createGain(); b.type = 'bandpass'; b.Q.value = q; bg.gain.value = lv * 1.6; curve(b.frequency, arr); os.connect(b).connect(bg).connect(g); });
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + d * .18); g.gain.setValueAtTime(v, t + d * .55); g.gain.exponentialRampToValueAtTime(.0001, t + d); g.connect(this.fx); os.start(t); os.stop(t + d + .05);
  },
  meow(kind = 'normal') {
    const k = rnd(.92, 1.1);
    if (kind === 'long') this.mouth(1.9, [420, 760, 820, 780, 700, 380].map(x => x * k), [350, 800, 1000, 1000, 900, 420], [2300, 1900, 1600, 1500, 1200, 800], .6, { vib: 9, vibAmt: .05 });
    else if (kind === 'sad') this.mouth(1.3, [520, 640, 560, 330].map(x => x * k), [330, 600, 620, 360], [2100, 1700, 1100, 700], .5);
    else if (kind === 'angry') { this.mouth(.5, [300, 420, 380, 260].map(x => x * k), [500, 1000, 900, 500], [1700, 1500, 1200, 900], .55, { vib: 34, vibAmt: .12 }); this.noise(.45, { f: 5200, q: .6, v: .22, a: .04 }); }
    else if (kind === 'short') this.mouth(.28, [560, 760, 520].map(x => x * k), [350, 850, 500], [2200, 1700, 1000], .5);
    else this.mouth(.7, [440, 700, 660, 400].map(x => x * k), [320, 850, 900, 400], [2300, 1900, 1300, 750], .55);
  },
  hiss() { this.noise(.7, { f: 6000, to: 4200, q: .5, v: .4, a: .05 }); },
  coo(n = 1) { for (let i = 0; i < n; i++) { const p = rnd(.93, 1.08); [[0, .2, 400, 450], [.24, .42, 470, 400], [.72, .22, 410, 380]].forEach(([d, l, a, b]) => { this.mouth(l, [a * p, b * p * 1.08, b * p], [430, 520, 430], [900, 880, 860], .55, { delay: d + i * 1.05, vib: 26, vibAmt: .06 }); }); } },
  // What people sound like to a cat
  human(len = 4, hi = false) { const base = hi ? 230 : 130; for (let i = 0; i < len; i++) { const p = base * rnd(.85, 1.25); this.mouth(rnd(.13, .2), [p, p * 1.15, p * .9], [350, rnd(600, 950), 380], [800, rnd(1200, 1700), 850], .4, { delay: i * .17 }); } },
  scream(hi) { const b = hi ? 620 : 380; this.mouth(1, [b, b * 1.5, b * 1.35, b * .8], [700, 1000, 950, 600], [1500, 1700, 1500, 1100], .45, { vib: 11, vibAmt: .09 }); },
  slap() { this.noise(.09, { f: 2600, to: 900, v: .9, q: .6 }); this.tone(170, .16, { to: 60, v: .7, type: 'triangle' }); this.noise(.03, { f: 6000, v: .5, type: 'highpass' }); },
  whoosh() { this.noise(.2, { f: 600, to: 2600, v: .22, q: 1.4, a: .06 }); },
  nudge() { this.noise(.13, { f: 500, to: 900, v: .4, q: 3, a: .03 }); this.tone(140, .07, { v: .18 }); },
  bonk() { this.tone(520, .2, { to: 260, v: .4, type: 'triangle' }); this.tone(900, .08, { v: .15 }); },
  glass() { this.noise(.28, { f: 5200, v: .45, type: 'highpass' }); for (let i = 0; i < 9; i++) this.tone(rnd(1800, 5200), rnd(.12, .4), { delay: rnd(.24), v: .07 }); },
  crash() { this.noise(.45, { f: 900, to: 200, v: .8, q: .5 }); this.noise(.2, { f: 4200, v: .3 }); this.tone(90, .3, { to: 38, v: .7 }); },
  boom() { this.noise(1.5, { f: 700, to: 60, v: 1, q: .4, type: 'lowpass' }); this.tone(110, 1, { to: 26, v: 1 }); this.noise(.25, { f: 3000, v: .4 }); },
  splat() { this.noise(.14, { f: 900, to: 260, v: .6, q: 2 }); this.tone(300, .12, { to: 90, v: .4 }); this.noise(.2, { f: 1700, to: 400, v: .2, q: 4, delay: .05 }); },
  pfft() { this.tone(150, .16, { to: 95, type: 'sawtooth', lp: 700, v: .22 }); },
  spray() { this.noise(.2, { f: 5200, to: 7600, v: .28, q: 1.2, a: .02 }); },
  splash() { this.noise(.8, { f: 1400, to: 380, v: .7, q: .5, a: .02 }); },
  flap() { this.noise(.1, { f: 460, to: 240, v: .32, q: 1.3, a: .02 }); },
  jump() { this.tone(210, .16, { to: 460, v: .16, type: 'triangle' }); },
  coin() { this.tone(988, .08, { v: .14, type: 'square', lp: 4000 }); this.tone(1319, .22, { v: .14, delay: .07, type: 'square', lp: 4000 }); },
  phone() { [0, .13].forEach(d => { this.tone(1180, .09, { delay: d, v: .12, type: 'triangle' }); this.tone(1480, .09, { delay: d + .05, v: .12, type: 'triangle' }); }); },
  star() { [523, 698, 880].forEach((f, i) => this.tone(f, .25, { delay: i * .07, type: 'sawtooth', lp: 2200, v: .16 })); },
  horn() { this.mouth(.55, [330, 420, 420, 330], [400, 900, 900, 500], [1900, 1700, 1500, 900], .5); this.tone(392, .5, { type: 'square', lp: 1300, v: .14 }); this.tone(494, .5, { type: 'square', lp: 1300, v: .14 }); },
  thunder() { this.noise(2.4, { f: 380, to: 60, type: 'lowpass', v: .9, a: .02 }); this.noise(.12, { f: 3400, v: .5 }); },
  organ() { [[147, 175, 220], [139, 175, 233], [147, 175, 220, 294]].forEach((ch, i) => ch.forEach(f => { for (const h of [.5, 1, 2]) this.tone(f * h, i === 2 ? 1.8 : .55, { delay: i * .55, a: .03, type: 'square', lp: 1500, v: .07 }); })); },
  passed() { [[0, 392], [.14, 523], [.28, 659], [.42, 784], [.7, 698], [.84, 784]].forEach(([d, f], i) => { [1, 1.5].forEach(h => this.tone(f * h, i === 5 ? 1.3 : .2, { delay: d, type: 'sawtooth', lp: 2600, v: .13 })); this.tone(f / 2, .3, { delay: d, type: 'triangle', v: .22 }); }); },
  sad() { [[0, 311], [.45, 294], [.9, 277], [1.35, 262]].forEach(([d, f], i) => { this.mouth(i === 3 ? 1.5 : .4, [f, f, f * .97], [500, 700, 420], [1100, 1300, 900], .5, { delay: d, vib: 6, vibAmt: i === 3 ? .05 : .01 }); }); },
  engine(on, sp = 0, vac) {
    if (!this.ctx) return; const c = this.ctx;
    if (on && !this.eng) { const o = c.createOscillator(), o2 = c.createOscillator(), l = c.createBiquadFilter(), g = c.createGain(); o.type = 'sawtooth'; o2.type = 'square'; l.type = 'lowpass'; l.frequency.value = 420; g.gain.value = 0; o.connect(l); o2.connect(l); l.connect(g).connect(this.fx); o.start(); o2.start(); this.eng = { o, o2, l, g }; }
    if (!this.eng) return; const t = c.currentTime, f = vac ? 150 + sp * 13 : 42 + sp * 3.1; this.eng.o.frequency.setTargetAtTime(f, t, .08); this.eng.o2.frequency.setTargetAtTime(f * .5, t, .08); this.eng.l.frequency.setTargetAtTime(vac ? 900 + sp * 60 : 280 + sp * 22, t, .1); this.eng.g.gain.setTargetAtTime(on ? vac ? .045 : .13 : 0, t, .12);
  },
  siren(level) {
    if (!this.ctx) return; const c = this.ctx;
    if (level > 0 && !this.sir) { const o = c.createOscillator(), lfo = c.createOscillator(), lg = c.createGain(), g = c.createGain(), l = c.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = 720; lfo.type = 'triangle'; lfo.frequency.value = .8; lg.gain.value = 260; lfo.connect(lg).connect(o.frequency); l.type = 'bandpass'; l.frequency.value = 1100; l.Q.value = 1.5; g.gain.value = 0; o.connect(l).connect(g).connect(this.fx); o.start(); lfo.start(); this.sir = { g }; }
    if (this.sir) this.sir.g.gain.setTargetAtTime(level * .05, c.currentTime, .3);
  },

  // ---- music: a small step sequencer with one arrangement per mood ----
  songs: {
    title: { bpm: 104, chords: [[57, 60, 64, 67], [53, 57, 60, 64], [48, 55, 60, 64], [55, 59, 62, 67]], lead: [76, 0, 0, 74, 0, 72, 0, 0, 69, 0, 0, 0, 72, 0, 74, 0, 72, 0, 0, 0, 69, 0, 67, 0, 0, 0, 69, 0, 0, 0, 0, 0, 67, 0, 0, 72, 0, 76, 0, 0, 79, 0, 0, 76, 0, 0, 74, 0, 74, 0, 0, 0, 71, 0, 0, 0, 67, 0, 71, 0, 74, 0, 0, 0], style: 'wave' },
    street: { bpm: 110, chords: [[57, 60, 64, 67], [50, 57, 60, 65], [53, 57, 60, 64], [52, 56, 59, 62]], style: 'wave' },
    chase: { bpm: 150, chords: [[45, 57, 60, 64], [45, 57, 60, 65], [43, 55, 59, 62], [44, 56, 59, 62]], style: 'chase' },
    box: { bpm: 122, chords: [[60, 64, 67, 71], [57, 60, 64, 67], [62, 65, 69, 72], [55, 59, 62, 65]], lead: [79, 0, 0, 76, 0, 0, 74, 0, 76, 0, 0, 0, 0, 0, 0, 0, 72, 0, 0, 76, 0, 0, 79, 0, 76, 0, 0, 0, 0, 0, 0, 0, 77, 0, 0, 74, 0, 0, 72, 0, 74, 0, 0, 0, 0, 0, 0, 0, 71, 0, 74, 0, 77, 0, 0, 0, 74, 0, 0, 0, 0, 0, 0, 0], style: 'bossa' },
    vet: { bpm: 76, chords: [[38, 50, 53, 57], [38, 50, 53, 58], [37, 49, 52, 58], [38, 50, 53, 57]], style: 'doom' },
    coo: { bpm: 112, chords: [[57, 60, 64, 67], [53, 57, 60, 65], [55, 59, 62, 67], [52, 55, 59, 64]], style: 'coo' },
    none: { bpm: 100, chords: [[60]], style: 'none' }
  },
  play(mode) { if (this.mode !== mode) { this.mode = mode; this.step = 0; } Music.play(mode); },
  tick() {
    if (!this.ctx || this.ctx.state !== 'running' || !Music.broken) return; const c = this.ctx, S = this.songs[this.mode] || this.songs.none, len = 60 / S.bpm / 4;
    if (this.nextNote < c.currentTime - .3) this.nextNote = c.currentTime + .03;
    while (this.nextNote < c.currentTime + .14) { this.note(S, this.step, this.nextNote, len); this.nextNote += len; this.step = (this.step + 1) % 256; }
  },
  note(S, st, t, len) {
    const f = m => 440 * 2 ** ((m - 69) / 12), s = st % 16, ch = S.chords[(st >> 4) % S.chords.length], out = this.music;
    const kick = v => { this.tone(140, .22, { to: 42, v, t, out }); }, snare = v => { this.noise(.16, { f: 1900, v, t, out, q: .5 }); this.tone(190, .1, { to: 120, v: v * .6, t, out }); }, hat = v => this.noise(.035, { f: 8500, type: 'highpass', v, t, out });
    if (S.style === 'wave' || S.style === 'coo') {
      if (s % 4 === 0) kick(.9); if (s % 8 === 4) snare(.5); if (s % 2 === 0) hat(s % 4 === 2 ? .22 : .1);
      const b = f(ch[0] - 12); if (s % 2 === 0) this.tone(s % 4 === 2 ? b * 2 : b, len * 1.7, { type: 'sawtooth', lp: 720, lpTo: 180, v: .34, t, out });
      if (s === 0) ch.forEach((n, i) => [-6, 7].forEach(d => this.tone(f(n), len * 15, { type: 'sawtooth', lp: 900, v: .045, a: .15, det: d + i, t, out })));
      const arp = [0, 1, 2, 3, 2, 1]; if (S.style === 'wave') this.tone(f(ch[arp[st % 6] % ch.length] + 12), len * 1.2, { type: 'square', lp: 1700, v: .07, t, out });
      if (S.style === 'coo' && [0, 3, 8, 11, 14].includes(s)) { const p = f(ch[(s + (st >> 4)) % 4]); this.mouth(len * 2, [p, p * 1.06, p], [430, 520, 430], [900, 880, 860], .32, { delay: t - this.ctx.currentTime, vib: 24 }); }
    } else if (S.style === 'chase') {
      if (s % 4 === 0) kick(1); if (s % 8 === 4) snare(.6); hat(s % 2 ? .1 : .2);
      this.tone(f(ch[0] - (s % 8 === 7 ? 0 : 12)), len * .9, { type: 'sawtooth', lp: 1100, lpTo: 260, v: .34, t, out }); if ([0, 3, 6, 10, 12].includes(s)) ch.slice(1).forEach(n => this.tone(f(n + 12), len * 1.1, { type: 'sawtooth', lp: 2400, v: .09, t, out }));
    } else if (S.style === 'bossa') {
      if ([0, 6, 8, 14].includes(s)) this.tone(f(ch[s % 8 === 6 ? 2 : 0] - 24), len * 2.4, { type: 'triangle', v: .5, t, out });
      if ([0, 3, 6, 10, 12].includes(s)) ch.forEach(n => this.tone(f(n), .22, { type: 'triangle', v: .09, t, out })); this.noise(.04, { f: 7000, type: 'highpass', v: s % 2 ? .04 : .08, t, out }); if ([3, 6, 12].includes(s)) this.tone(1900, .03, { v: .12, t, out });
    } else if (S.style === 'doom') {
      if (s === 0 || s === 3) this.tone(f(ch[0]), len * 3, { type: 'sawtooth', lp: 420, v: .5, t, out }); if (s === 0) ch.forEach(n => [1, 2].forEach(h => this.tone(f(n) * h, len * 15, { type: 'square', lp: 900, v: .06, a: .1, t, out }))); if (s % 4 === 0) kick(.8); if (s === 12) this.tone(f(ch[3] + 24), len * 4, { v: .12, t, out });
    }
    if (S.lead) { const n = S.lead[st % S.lead.length]; if (n) this.tone(f(n), len * 3, { type: S.style === 'bossa' ? 'sine' : 'sawtooth', lp: 2300, v: S.style === 'bossa' ? .26 : .11, a: .02, t, out }); }
  },

  hush() { Voice.hush(); }
};

// Slapstick has to be LOUD: these were measured against the meow and turned up to match.
Object.entries({ slap: 2.6, bonk: 3, splat: 3.4, pfft: 5, nudge: 4, flap: 4, jump: 4, whoosh: 3.4, glass: 2.4, crash: 2.4, splash: 2, spray: 2.8, hiss: 1.7, coin: 2, phone: 2, star: 1.8, thunder: 2.6, boom: 1.6, passed: 1.3 }).forEach(([n, k]) => { const f = SFX[n]; SFX[n] = (...a) => { SFX.boost = k; try { return f.apply(SFX, a); } finally { SFX.boost = 1; } }; });
