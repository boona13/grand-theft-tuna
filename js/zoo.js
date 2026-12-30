'use strict';
// Who lives in this city: one table of animals, and the builder for their heads, wings, tails and shells.
// Everybody walks on two legs except Don. Don refuses.
const Zoo = {
  // m: kind of mouth, L W H: how long, wide and high it is, ears, tail, foot, hand; sz: size next to a normal citizen
  S: {
    tabby: { fur: ['#a59a90', '#c9a06a'], dark: '#5f554f', muz: '#fff6ea', m: 'cat', ears: 'point', tail: 'cat', mark: 'stripes', iris: '#6fae3a' },
    black: { fur: '#2f2b38', dark: '#1a1722', muz: '#3b3646', m: 'cat', ears: 'point', tail: 'cat', iris: '#e0b21f' },
    persian: { fat: 0.5, fur: '#f7f1ea', dark: '#d9cdc2', muz: '#ffffff', m: 'cat', ears: 'point', tail: 'fox', jowl: 1.22, iris: '#3f8fd8', angry: 1 },
    siamese: { fat: -.35, fur: '#efe0c8', dark: '#4a3730', muz: '#5d463c', m: 'cat', ears: 'point', tail: 'cat', mark: 'mask', earc: 1, iris: '#3fa0ff' },
    calico: { fur: '#fff8f0', dark: '#e08a3a', muz: '#ffffff', m: 'cat', ears: 'point', tail: 'cat', mark: 'patch', iris: '#6fae3a' },
    golden: { fat: 0.25, fur: '#e6a955', dark: '#b97a30', muz: '#f6d199', m: 'dog', L: .3, W: .25, H: .19, ears: 'flop', tail: 'dog', tongue: 1, iris: '#4a2f18' },
    shepherd: { fur: '#c88c4c', dark: '#2a2126', muz: '#2f252a', m: 'dog', L: .42, W: .21, H: .17, ears: 'point', earc: 1, tail: 'dog', mark: 'cap', iris: '#4a2f18' },
    bulldog: { fat: 0.75, fur: '#e9d3b4', dark: '#a9794c', muz: '#fff4e4', m: 'dog', L: .13, W: .33, H: .2, ears: 'fold', tail: 'nub', under: 1, jowl: 1.24, iris: '#4a2f18' },
    pug: { fat: 0.7, fur: '#e8c896', dark: '#2c2428', muz: '#2f262a', m: 'dog', L: .06, W: .27, H: .19, ears: 'fold', tail: 'pig', mark: 'mask', tongue: 1, es: 1.18, sz: .86, iris: '#2a1c14' },
    dalmatian: { fur: '#fbf7f2', dark: '#2a2430', muz: '#fbf7f2', m: 'dog', L: .32, W: .22, H: .17, ears: 'flop', tail: 'cat', mark: 'spots', iris: '#4a2f18' },
    beagle: { fur: '#c98a4d', dark: '#8a5528', muz: '#fff6ea', m: 'dog', L: .27, W: .22, H: .17, ears: 'flop', tail: 'dog', mark: 'blaze', iris: '#4a2f18' },
    corgi: { fat: 0.45, fur: '#eaa04f', dark: '#c47a2e', muz: '#fffaf2', m: 'dog', L: .27, W: .2, H: .15, ears: 'bat', tail: 'nub', mark: 'blaze', tongue: 1, sz: .82, iris: '#4a2f18' },
    husky: { fur: '#7f8a9c', dark: '#4b5566', muz: '#ffffff', m: 'dog', L: .32, W: .21, H: .16, ears: 'point', tail: 'fox', mark: 'face', iris: '#58c4ff' },
    poodle: { fur: ['#f6c6d8', '#f8f2ea', '#8a6a58'], m: 'dog', L: .38, W: .15, H: .13, ears: 'puff', tail: 'pom', top: 'pouf', iris: '#4a2f18' },
    chihuahua: { fat: -.35, fur: '#e8c08c', dark: '#b98a55', muz: '#fff1dc', m: 'dog', L: .2, W: .15, H: .12, ears: 'bat', big: 1.35, tail: 'cat', es: 1.28, ex: .195, iris: '#2a1c14' },
    fox: { fat: -.35, fur: '#ef7d35', dark: '#4a2a22', muz: '#fff6ec', m: 'dog', L: .4, W: .17, H: .13, ears: 'point', earc: 1, tail: 'fox', mark: 'face', iris: '#e0a51f' },
    meerkat: { fat: -.35, fur: '#d9b27c', dark: '#5b4334', muz: '#f3dcb4', m: 'dog', L: .26, W: .15, H: .12, ears: 'low', tail: 'cat', mark: 'eyes', sz: .9, slim: 1, iris: '#2a1c14' },
    bear: { fat: 0.8, fur: '#8a5a36', dark: '#5c3a22', muz: '#d2a273', m: 'dog', L: .19, W: .24, H: .17, ears: 'round', tail: 'puff', sz: 1.12, wide: 1.08, iris: '#2a1c14' },
    panda: { fat: 0.85, fur: '#fbfaf6', dark: '#26222e', muz: '#ffffff', m: 'dog', L: .13, W: .23, H: .16, ears: 'round', earc: 1, tail: 'puff', mark: 'eyes', hand: '#26222e', wide: 1.08, iris: '#2a1c14' },
    koala: { fat: 0.6, fur: '#a3a9b8', dark: '#6b7184', muz: '#c6cbd6', m: 'koala', ears: 'round', big: 1.55, inner: '#f3e9ee', tail: 'puff', sz: .88, wide: 1.08, iris: '#6b4a1c' },
    pig: { fat: 0.8, fur: ['#ffb3bd', '#f79aa8'], dark: '#e27888', m: 'pig', ears: 'pigear', tail: 'pig', foot: 'hoof', jowl: 1.16, iris: '#2a5fa8' },
    cow: { fat: 0.45, fur: '#fdf9f4', dark: '#3a2c2e', muz: '#ffb7bd', m: 'dog', L: .28, W: .28, H: .21, nose: 'holes', ears: 'side', horns: 'cow', tail: 'cow', mark: 'patch', foot: 'hoof', iris: '#2a1c14' },
    sheep: { fat: 0.6, fur: '#4a4048', dark: '#2c252c', muz: '#5a4f58', m: 'dog', L: .26, W: .19, H: .16, nose: 'holes', ears: 'side', tail: 'puff', wool: '#fffaf2', foot: 'hoof', iris: '#e0b21f' },
    shorn: { fat: .7, fur: '#f6c9ba', dark: '#d99a8c', muz: '#fbdccf', m: 'dog', L: .26, W: .19, H: .16, nose: 'holes', ears: 'side', tail: 'puff', foot: 'hoof', iris: '#e0b21f' },
    goat: { fur: ['#f4efe6', '#b98a5a'], dark: '#6b4a34', m: 'dog', L: .34, W: .17, H: .15, nose: 'holes', ears: 'side', horns: 'goat', tail: 'puff', goatee: 1, foot: 'hoof', iris: '#e0a51f' },
    rabbit: { fur: ['#efe6de', '#b9a08c', '#ffffff'], dark: '#d8c5b6', muz: '#ffffff', m: 'cat', teeth: 1, ears: 'long', tail: 'puff', iris: '#a83a4a' },
    hamster: { fat: 0.95, fur: '#eeb06a', dark: '#c98a45', muz: '#fff6ea', m: 'cat', teeth: 1, ears: 'low', tail: 'nub', jowl: 1.4, es: 1.15, iris: '#16121c' },
    lion: { fat: 0.45, fur: '#e9b45c', dark: '#a3602a', muz: '#fff0d2', m: 'cat', ears: 'round', tail: 'cow', mane: '#a85a24', sz: 1.1, iris: '#7a4a12' },
    gorilla: { fat: 0.75, fur: '#33303c', dark: '#1d1b25', muz: '#5b5666', m: 'ape', ears: 'low', tail: '', wide: 1.1, sz: 1.12, iris: '#6b3a1c' },
    horse: { fur: ['#a8683a', '#5d4030'], dark: '#3a261c', m: 'dog', L: .56, W: .2, H: .18, nose: 'holes', blaze: 1, teeth: 1, ears: 'point', small: .7, tail: 'horse', hair: 1, foot: 'hoof', iris: '#2a1c14' },
    llama: { fat: -.35, fur: ['#f4e6cf', '#caa27a'], dark: '#a98660', m: 'dog', L: .3, W: .17, H: .14, nose: 'holes', ears: 'banana', tail: 'puff', neck: .55, top: 'mop', teeth: 1, foot: 'hoof', iris: '#2a1c14' },
    giraffe: { fat: -.35, fur: '#f2c35f', dark: '#a9652a', muz: '#f7e2b0', m: 'dog', L: .36, W: .18, H: .15, nose: 'holes', ears: 'side', horns: 'giraffe', tail: 'cow', neck: 1.25, mark: 'spots', slim: 1, foot: 'hoof', iris: '#2a1c14' },
    elephant: { fat: 0.95, fur: '#9aa3b8', dark: '#6f788e', m: 'trunk', ears: 'ele', inner: '#d9a9b6', tail: 'cow', sz: 1.16, wide: 1.06, foot: 'hoof', iris: '#4a2f18' },
    hippo: { fat: 1, fur: ['#a58ba6', '#ff9d8c'], dark: '#7d667f', m: 'dog', L: .34, W: .34, H: .26, nose: 'holes', ears: 'low', tail: 'nub', tusk: 1, ey: .56, wide: 1.06, foot: 'hoof', iris: '#2a1c14' },
    walrus: { fat: 1, fur: '#a8745a', dark: '#74493a', muz: '#e0b79a', m: 'walrus', ears: '', tail: '', wide: 1.08, iris: '#2a1c14' },
    duck: { fat: 0.55, fur: ['#fff6df', '#ffe06a'], dark: '#e8c65a', m: 'duck', beak: '#ff9a1f', bird: 1, tail: 'bird', foot: 'web', iris: '#16121c' },
    mallard: { fat: 0.4, fur: '#1f8a62', dark: '#135c41', m: 'duck', beak: '#f0c12f', bird: 1, wing: '#a9a2a4', tail: 'bird', foot: 'web', iris: '#16121c' },
    goose: { fat: 0.5, fur: '#fbf9f5', dark: '#d8d4cc', m: 'duck', beak: '#ff8a1f', bird: 1, tail: 'bird', neck: .5, foot: 'web', teeth: 2, iris: '#2a5fa8' },
    chicken: { fat: 0.55, fur: ['#fffaf2', '#c46a35'], dark: '#d9b48a', m: 'chick', beak: '#ffb52f', bird: 1, comb: 1, tail: 'rooster', foot: 'web', iris: '#c4571a' },
    penguin: { fat: 0.75, fur: '#23293a', dark: '#141824', muz: '#ffffff', m: 'chick', long: 1, beak: '#ff9a2f', bird: 1, mark: 'face', tail: 'bird', foot: 'web', iris: '#16121c' },
    flamingo: { fat: -.35, fur: '#ff8fb8', dark: '#e65f92', m: 'flam', beak: '#fff0e0', bird: 1, neck: .8, tail: 'bird', foot: 'web', slim: 1, iris: '#e0b21f' },
    owl: { fat: 0.55, fur: '#a98a6a', dark: '#6b5238', muz: '#f3e6cf', m: 'chick', small: .8, beak: '#3a3240', bird: 1, mark: 'disc', ears: 'tuft', tail: 'bird', es: 1.55, ex: .2, ez: .33, foot: 'web', iris: '#ffb01f' },
    gator: { fat: 0.35, fur: '#5b9a4e', dark: '#3a6e38', muz: '#a9cf8e', m: 'croc', ears: '', ridge: 1, tail: 'gator', ey: .8, ez: .24, ex: .19, foot: 'claw', iris: '#e0b21f' },
    frog: { fat: 0.5, fur: '#6fbf4a', dark: '#4a9434', muz: '#d9efb0', m: 'frog', ears: '', tail: '', ey: .84, ez: .1, ex: .25, es: 1.1, wide: 1.14, tall: .82, foot: 'webg', iris: '#e0b21f' },
    tortoise: { fat: 0.4, fur: '#a9b86a', dark: '#6f7d3c', muz: '#c6d18f', m: 'tort', ears: '', tail: 'nub', shell: 1, neck: .22, wide: .92, foot: 'claw', iris: '#2a1c14' }
  },
  HS: 1.2, // everybody has a big cartoon head
  // the crowd, everybody once before anybody comes twice
  men: ['tabby', 'golden', 'pig', 'gorilla', 'frog', 'horse', 'cow', 'panda', 'goat', 'mallard', 'lion', 'elephant', 'dalmatian', 'koala', 'gator', 'black', 'bear', 'penguin', 'hippo', 'beagle', 'husky', 'llama'],
  women: ['siamese', 'poodle', 'flamingo', 'rabbit', 'duck', 'giraffe', 'sheep', 'persian', 'fox', 'chicken', 'cow', 'calico', 'pig', 'llama', 'koala', 'hippo'],
  cops: ['shepherd', 'bulldog', 'beagle', 'pug', 'corgi', 'dalmatian'],

  // turns "somebody" into "a cow in a summer dress"
  be(f, given) {
    if (f.kind === 'human') return; f.kind ||= deal(f.police ? this.cops : f.hi || f.dress ? this.women : this.men); const z = f.zoo = this.S[f.kind]; f.fur ||= Array.isArray(z.fur) ? pick(z.fur) : z.fur; f.skin = f.fur; f.neck = z.neck || 0; f.fat = z.fat || 0; f.hand ||= z.hand || (z.bird && z.wing) || f.fur; f.iris ||= z.iris;
    if (!given.size) f.size *= z.sz || 1; if (z.slim) f.belly = false; f.beard = false; f.stache = !!given.stache; if (!['cap', 'bucket', 'sunhat'].includes(f.style) || z.horns || z.comb || (z.ears === 'long')) f.style = given.wig ? 'wig' : 'none'; if (z.angry) f.angry = true;
  },
  // where the moving parts of a face are
  rig(f) { const z = f.zoo, H = 2.76 + (f.neck || 0), ey = z?.ey || .47, ez = z?.ez || .355, sx = z ? { flop: .37, bat: .27, point: .25, side: .42, ele: .42, long: .14, puff: .38 }[z.ears] || .32 : .3; const q = z ? this.HS : 1; return { H, q, ey: ey * q, ez: ez * q, mouth: z ? [H + .2 * q, .12 * q] : [H + .16, .4], ears: [-1, 1].map(s => [s * sx * q, H + q * ({ side: .55, ele: .6, puff: .6 }[z?.ears] || .74), -.03 * q]) }; },

  head(b, f) {
    const z = f.zoo, fur = f.skin, dk = z.dark || shade(fur, .72), mu = z.muz || shade(fur, 1.12), N = f.neck, s2 = [-1, 1], W = z.wide || 1, T = z.tall || 1, ex = z.ex || .175, ey = z.ey || .47, ez = z.ez || .355, es = z.es || 1, wool = z.wool;
    if (N) { b.at(); const R = [], n = 9; for (let i = 0; i <= n; i++) { const t = i / n, y = 2.56 + t * (N + .42), r = lerp(.2, .135, Math.min(1, t * 1.6)); R.push([y, r, r, r, z.mark === 'spots' && i % 3 === 1 ? dk : fur]); } b.by((_, y) => [HB.chest, HB.head, ease((y - 2.66) / .22)]).loft(R, 13); if (z.mark === 'spots') for (let i = 0; i < 8; i++) { const a = i * 2.4; b.sph(.07, dk, Math.sin(a) * .125, 2.86 + i * .13, Math.cos(a) * .125, { seg: 6, sx: .8, sz: .8 }); } }
    b.at(0, 2.76 + N, 0, 0, this.HS); b.to(HB.head); b.sph(.475, fur, 0, .45, 0, { sx: W, sy: 1.05 * T, sz: .97, seg: 20 }); b.sph(.4, z.mark === 'face' || z.mark === 'disc' ? mu : fur, 0, .2, .04, { sx: (z.jowl || 1.04) * W, sy: .84, seg: 16 });
    // colours of the coat
    const on = (a, y, r, c, o = {}) => { const k = Math.sqrt(Math.max(.02, 1 - ((y - .45) / .5) ** 2)); b.sph(r, c, Math.sin(a) * .455 * k * W, y, Math.cos(a) * .44 * k, { seg: 9, sx: 1, sy: 1, sz: .35, ry: a, ...o }); };
    if (z.mark === 'stripes') { [-.42, -.14, .14, .42].forEach(a => on(a, .84, .035, dk, { sy: 3.2, sz: 1.2, rz: -a * .5 })); s2.forEach(s => [.3, .42].forEach((y, i) => on(s * (1.35 + i * .1), y, .03, dk, { sx: 4, sz: 1.4 }))); }
    if (z.mark === 'mask') b.sph(.36, dk, 0, .33, .16, { sy: .95, sz: .94, seg: 15 });
    if (z.mark === 'cap') { b.sph(.45, dk, 0, .53, -.06, { sx: 1.02, sy: 1, sz: .97, seg: 16 }); s2.forEach(s => on(s * .42, .68, .05, fur, { sz: .7 })); }
    if (z.mark === 'blaze') { b.sph(.12, mu, 0, .62, .37, { sy: 2.6, sz: .7, seg: 10 }); if (f.kind === 'beagle') b.sph(.46, '#3a2a26', 0, .56, -.09, { sz: .95, seg: 14 }); }
    if (z.mark === 'face') s2.forEach(s => b.sph(.235, mu, s * .17, .43, .21, { sy: 1.12, seg: 12 }));
    if (z.mark === 'disc') s2.forEach(s => { b.sph(.27, mu, s * .19, .45, .235, { sz: .75, seg: 14 }); b.sph(.28, dk, s * .195, .45, .205, { sz: .72, seg: 14, sx: 1.06, sy: 1.06 }); });
    if (z.mark === 'eyes') s2.forEach(s => b.sph(.185, dk, s * (ex + .01), ey - .02, ez - .05, { sy: 1.25, sz: .62, rz: s * .35, seg: 11 }));
    if (z.mark === 'spots') for (let i = 0; i < 13; i++) on(.7 + i * .42, .3 + (i * 7 % 10) * .055, rnd(.05, .09), dk);
    if (z.mark === 'patch') { b.sph(.25, dk, .23, .56, .18, { sy: 1.15, sz: .9, seg: 12 }); b.sph(.3, f.kind === 'calico' ? '#3a2c2e' : dk, -.24, .72, -.16, { seg: 12 }); }
    if (z.mane) { for (let i = 0; i < 15; i++) { const a = i / 15 * TAU; b.sph(.24, i % 2 ? z.mane : shade(z.mane, .82), Math.sin(a) * .5, .42 + Math.cos(a) * .5, -.12 - (i % 2) * .06, { seg: 8, sz: .85 }); } }
    if (wool) { for (let i = 0; i < 17; i++) { const a = i * 2.4, r = Math.sqrt(i / 17) * .42; b.sph(.2, wool, Math.sin(a) * r, .86 - r * .42, Math.cos(a) * r - .12, { seg: 8 }); } }
    // eyes, the same trick for everybody: they must be able to panic
    s2.forEach(s => b.sph(.132 * es, z.mark === 'disc' ? '#fff3c9' : '#fff', s * ex, ey, ez, { sy: 1.12, sz: .78, seg: 13 })); if (f.kind === 'frog' || f.kind === 'gator') s2.forEach(s => b.sph(.17 * es, fur, s * ex, ey - .04, ez - .07, { sy: 1.05, seg: 12 }));
    const pz = ez + .1032 * es - .011; b.to(HB.pup); s2.forEach(s => { b.sph(.062 * es, f.iris, s * (ex - .007), ey - .005, pz, { sz: .38, seg: 9 }); if (f.kind === 'frog' || f.kind === 'gator' || z.nose === 'holes' && z.horns === 'goat') b.box(z.horns ? .085 : .022, z.horns ? .025 : .085, .02, '#0c0a10', s * (ex - .007), ey - .005, pz + .02); else b.sph(.037 * es, '#0c0a10', s * (ex - .007), ey - .005, pz + .014, { sz: .4, seg: 7 }); b.sph(.014, '#fff', s * (ex - .007) + .02, ey + .018, pz + .03, { seg: 5 }); });
    const lid = f.hi && !f.mask ? f.lid ||= pick(['#7fc8d8', '#c99be0', '#8fd6b0']) : z.mark === 'eyes' ? dk : shade(fur, .86); b.to(HB.lids); s2.forEach(s => { b.add(HEMI, lid, s * ex, ey, ez, .145 * es, .16 * es, .117 * es); if (f.hi && !f.foe) { b.sph(.15 * es, '#1d1a26', s * ex, ey, ez + .007, { sx: 1.02, sy: .1, sz: .82, seg: 10 }); [0, 1].forEach(k => b.box(.018, .1, .018, '#1d1a26', s * (ex + .1 * es + k * .03), ey + .045 + k * .015, ez + .06, { rz: -s * (.7 + k * .35) })); } });
    b.to(HB.brows); s2.forEach(s => { const top = f.kind === 'frog' || f.kind === 'gator', g = f.angry ? .38 : -.12, c = f.brow || (z.mark === 'mask' || z.mark === 'eyes' ? shade(dk, 1.6) : dk); b.sph(.1 * Math.sqrt(es), c, s * (ex + .01), ey + (top ? .15 : .195 * es), ez + (top ? -.01 : .045), { sy: .24, sz: .4, rz: s * g, seg: 9 }); });
    b.to(HB.head); this.mouths[z.m].call(this, b, f, z, { fur, dk, mu, s2 }); b.to(HB.head);
    if (z.ears) this.ears(b, f, z, { fur, dk, s2 }); b.to(HB.head);
    if (z.horns === 'cow') s2.forEach(s => { b.cyl(.075, .26, '#f3e6cf', s * .36, .9, -.02, { rz: -s * .95, seg: 8 }); b.cyl(.07, .24, '#cdb794', s * .5, 1.05, -.02, { rz: -s * .15, top: .1, seg: 8 }); });
    if (z.horns === 'goat') s2.forEach(s => [0, 1, 2, 3].forEach(i => b.sph(.085 - i * .012, i % 2 ? '#8d7c68' : '#a8967e', s * (.15 + i * .035), .95 + Math.sin(i * .6) * .22, -.02 - i * .13, { seg: 8, sy: 1.2 })));
    if (z.horns === 'giraffe') s2.forEach(s => { b.cyl(.045, .3, fur, s * .15, 1.03, 0, { seg: 7 }); b.sph(.075, dk, s * .15, 1.2, 0, { seg: 8 }); });
    if (z.comb) { [0, 1, 2].forEach(i => b.sph(.12 - Math.abs(i - 1) * .02, '#e2333f', 0, .98 - Math.abs(i - .7) * .06, .22 - i * .19, { sx: .45, sy: 1.25, seg: 9 })); }
    if (z.ridge) for (let i = 0; i < 4; i++) b.cyl(.08, .13, dk, 0, .93 - i * .14, -.16 - i * .1, { top: 0, seg: 4, rx: -.5 - i * .2 });
    if (z.hair) { for (let i = 0; i < 7; i++) b.sph(.13, dk, 0, .98 - i * .14, .1 - Math.sin(i * .42) * .55, { seg: 8, sx: .62, sy: 1.1 }); b.sph(.12, dk, 0, .86, .33, { sy: 1.5, sx: .8, sz: .6, seg: 8 }); }
    if (z.top === 'pouf') { [[0, 1.02, -.05, .3], [-.2, .92, .02, .2], [.2, .92, .02, .2], [0, .94, .2, .19], [0, .9, -.28, .2]].forEach(([x, y, q, r]) => b.sph(r, shade(fur, .96), x, y, q, { seg: 10 })); }
    if (z.top === 'mop') { [-.22, -.08, .08, .22].forEach((x, i) => b.sph(.14, '#e9c56a', x, .86 - Math.abs(x) * .3, .3, { sy: 1.25, sz: .7, rz: x * 1.2, seg: 8 })); b.sph(.3, '#e9c56a', 0, .92, .02, { sy: .6, seg: 10 }); }
    this.wigs(b, f, s2); this.hats(b, f, s2); b.at(0, 2.76 + N + (ey - .47) * this.HS, (ez - .355 + (z.mark === 'disc' ? .03 : 0)) * this.HS, 0, this.HS); Body.gear(b, f, s2); b.at();
  },

  mouths: {
    // dogs, bears, cows, horses: a real snout with a jaw that opens
    dog(b, f, z, { mu, dk, s2 }) {
      const L = z.L, W = z.W, H = z.H, c = .36 + L * .45, r = .12 + L * .6, F = c + r, holes = z.nose === 'holes', y = z.ey ? .3 : .29; b.sph(W, mu, 0, y, c, { sy: H / W, sz: r / W, seg: 16 }); if (L > .3) b.sph(W * .86, z.muz ? mu : f.skin, 0, y + .07, .34, { sy: 1.05, sz: 1.2, seg: 12 }); s2.forEach(s => b.sph(W * .6, mu, s * W * .42, y - H * .32, F - W * .55, { sy: .78, seg: 11 }));
      if (holes) { s2.forEach(s => b.sph(.038, shade(mu, .45), s * W * .42, y + H * .42, F - W * .16, { sy: .75, seg: 7 })); if (z.goatee) [0, 1, 2].forEach(i => b.sph(.085 - i * .018, '#fff3e0', 0, -.02 - i * .1, c + .05, { sy: 1.3, seg: 7 })); } else { b.sph(.088, '#1d1820', 0, y + H * .7, F - .06, { sx: 1.3, sy: .82, seg: 11 }); b.sph(.02, '#fff', .03, y + H * .7 + .045, F + .005, { seg: 5 }); }
      if (z.blaze) { b.sph(.09, '#fff6ea', 0, .62, .37, { sy: 2.1, sz: .5, seg: 10 }); b.sph(.085, '#fff6ea', 0, y + H * .86, c - .02, { sy: .42, sz: 3.4, seg: 12 }); b.sph(.12, '#e8b6a8', 0, y + H * .1, F - .1, { sx: 1.25, sy: .95, sz: .9, seg: 12 }); s2.forEach(s => b.sph(.034, '#6a3a34', s * .075, y + H * .42, F - .015, { seg: 7 })); }
      if (z.teeth) s2.forEach(s => b.box(.07, .1, .03, '#fffaf0', s * .04, y - H * .95, F - .06)); if (z.tusk) s2.forEach(s => b.cyl(.04, .13, '#fffaf0', s * W * .55, y - H * .8, F - .12, { rx: Math.PI, top: .5, seg: 7 }));
      b.to(HB.mouth); const j = y - H * .72; b.sph(W * .82, z.under ? mu : shade(mu, .93), 0, j, c - .02, { sy: .4, sz: (r - .03) / (W * .82), seg: 13 }); b.sph(W * .68, '#4d0f1a', 0, j + W * .17, c - .02, { sy: .3, sz: (r - .06) / (W * .68), seg: 11 }); b.sph(W * .42, '#ff7a90', 0, j + W * .25, c + .04, { sy: .3, sz: (r * .8) / (W * .42), seg: 9 });
      if (z.under) s2.forEach(s => b.cyl(.036, .15, '#fffaf0', s * W * .5, j + .13, F - .1, { top: .15, seg: 7 })); if (z.tongue) b.sph(.075, '#ff7a90', .05, j - .02, F - .06, { sy: 1.75, sz: .45, rx: -.15, seg: 9 });
    },
    cat(b, f, z, { mu, s2 }) {
      s2.forEach(s => { b.sph(.128, mu, s * .088, .235, .42, { sy: .86, seg: 12 }); [-.07, .02, .11].forEach((r, i) => b.box(.42, .012, .012, '#ffffff', s * .34, .215 + i * .035, .47, { rz: s * r * 1.6, ry: s * .5 })); }); b.sph(.058, z.dark === '#1a1722' ? '#4a4252' : '#ff8fa3', 0, .325, .505, { sx: 1.25, sy: .8, seg: 9 }); if (z.teeth) s2.forEach(s => b.box(.05, .1, .025, '#fffaf0', s * .028, .13, .5)); if (z.jowl > 1.3) s2.forEach(s => b.sph(.2, mu, s * .3, .16, .25, { seg: 11 }));
      b.to(HB.mouth); b.sph(.115, shade(mu, .95), 0, .135, .38, { sy: .62, seg: 11 }); b.sph(.1, '#4d0f1a', 0, .18, .385, { sy: .45, seg: 9 }); b.sph(.06, '#ff7a90', 0, .2, .42, { sy: .4, seg: 8 }); if (!z.teeth) s2.forEach(s => b.cyl(.016, .06, '#fff', s * .06, .22, .46, { top: 0, seg: 5 }));
    },
    koala(b, f, z, { mu, s2 }) { b.sph(.13, '#2c2730', 0, .37, .47, { sx: .95, sy: 1.6, sz: .8, seg: 13 }); s2.forEach(s => b.sph(.13, mu, s * .1, .2, .4, { sy: .8, seg: 11 })); b.to(HB.mouth); b.sph(.13, mu, 0, .12, .36, { sy: .55, seg: 11 }); b.sph(.11, '#4d0f1a', 0, .16, .37, { sy: .4, seg: 9 }); },
    pig(b, f, z, { fur, dk, s2 }) { b.cyl(.2, .26, shade(fur, .96), 0, .32, .52, { rx: Math.PI / 2, top: .92, seg: 18, rz2: .165 }); b.cyl(.19, .03, shade(fur, 1.06), 0, .32, .655, { rx: Math.PI / 2, seg: 18, rz2: .155 }); s2.forEach(s => b.sph(.036, shade(dk, .6), s * .07, .325, .668, { sy: 1.5, sz: .4, seg: 7 })); b.to(HB.mouth); b.sph(.17, shade(fur, .95), 0, .12, .37, { sy: .55, seg: 12 }); b.sph(.145, '#4d0f1a', 0, .165, .38, { sy: .4, seg: 10 }); b.sph(.08, '#ff6f86', 0, .185, .42, { sy: .4, seg: 8 }); },
    ape(b, f, z, { mu, s2 }) { b.sph(.37, mu, 0, .34, .19, { sy: 1.05, sz: .86, seg: 15 }); b.sph(.26, mu, 0, .2, .36, { sy: .72, sz: .85, seg: 14 }); s2.forEach(s => b.sph(.032, '#1d1b25', s * .055, .31, .545, { seg: 6 })); b.sph(.3, z.dark, 0, .68, .24, { sy: .3, sz: .75, seg: 12 }); b.to(HB.mouth); b.sph(.2, shade(mu, .94), 0, .09, .37, { sy: .5, sz: .85, seg: 12 }); b.sph(.17, '#4d0f1a', 0, .135, .38, { sy: .36, sz: .85, seg: 10 }); b.box(.2, .045, .03, '#fffaf0', 0, .155, .5); },
    trunk(b, f, z, { fur, s2 }) { s2.forEach(s => { b.cyl(.05, .42, '#fff6e2', s * .2, .06, .46, { rx: 1.9, top: .35, seg: 8 }); b.sph(.12, fur, s * .16, .2, .34, { seg: 10 }); }); b.to(HB.mouth); for (let i = 0; i < 9; i++) { const t = i / 8; b.sph(.155 - t * .065, i % 2 ? fur : shade(fur, .94), Math.sin(t * 2.4) * .05, .34 - t * .62 + Math.max(0, t - .7) * .3, .46 + Math.sin(t * 2.2) * .2 + Math.max(0, t - .6) * .5, { seg: 10 }); } b.sph(.035, '#e2909e', .04, -.09, .98, { seg: 6 }); },
    walrus(b, f, z, { mu, dk, s2 }) { s2.forEach(s => { b.sph(.215, mu, s * .155, .2, .42, { sy: .92, sz: .9, seg: 14 }); b.cyl(.055, .52, '#fffaf0', s * .12, -.12, .5, { rx: Math.PI - .12, top: .3, seg: 9 }); for (let i = 0; i < 6; i++) b.box(.012, .2, .012, '#6b4a34', s * (.1 + (i % 3) * .09), .1 - (i > 2 ? .03 : 0), .6 - (i % 3) * .035, { rz: s * (.1 + (i % 3) * .2), rx: -.25 }); for (let i = 0; i < 5; i++) b.sph(.013, dk, s * (.1 + (i % 3) * .06), .2 + (i > 2 ? .07 : 0), .61 - (i % 3) * .02, { seg: 5 }); }); b.sph(.075, '#2c2024', 0, .39, .5, { sx: 1.4, sy: .8, seg: 9 }); b.to(HB.mouth); b.sph(.17, shade(mu, .9), 0, .02, .36, { sy: .6, seg: 11 }); b.sph(.14, '#4d0f1a', 0, .07, .37, { sy: .4, seg: 9 }); },
    duck(b, f, z, { s2 }) { const c = z.beak, k = shade(c, .82); b.sph(.17, c, 0, .315, .55, { sx: 1.15, sy: .36, sz: 1.55, seg: 15 }); b.sph(.13, c, 0, .36, .42, { sy: .75, seg: 11 }); s2.forEach(s => b.sph(.018, shade(c, .45), s * .05, .385, .56, { sz: 1.8, seg: 6 })); if (z.teeth === 2) s2.forEach(s => [0, 1, 2, 3].forEach(i => b.cyl(.014, .05, '#fff', s * (.165 - i * .025), .275, .5 + i * .08, { rx: Math.PI, top: 0, seg: 4 }))); b.to(HB.mouth); b.sph(.155, k, 0, .245, .52, { sx: 1.12, sy: .28, sz: 1.5, seg: 13 }); b.sph(.125, '#7a1f2c', 0, .265, .52, { sx: 1.12, sy: .22, sz: 1.5, seg: 10 }); b.sph(.06, '#ff7a90', 0, .28, .55, { sy: .3, sz: 2, seg: 8 }); },
    chick(b, f, z, { s2 }) { const c = z.beak, q = z.small || 1, l = z.long ? 1.35 : 1; b.cyl(.12 * q, .34 * l * q, c, 0, .32, .47 + .12 * l * q, { rx: Math.PI / 2 + .12, top: .06, seg: 10, rz2: .1 * q }); b.to(HB.mouth); b.cyl(.1 * q, .25 * l * q, shade(c, .82), 0, .245, .45 + .1 * l * q, { rx: Math.PI / 2, top: .08, seg: 9, rz2: .06 * q }); b.sph(.07 * q, '#7a1f2c', 0, .275, .47, { sy: .3, sz: 1.5, seg: 7 }); if (z.comb) s2.forEach(s => b.sph(.075, '#e2333f', s * .055, .08, .45, { sy: 1.6, sx: .8, sz: .6, seg: 8 })); },
    flam(b, f, z, { s2 }) { b.sph(.115, z.beak, 0, .33, .52, { sy: .8, sz: 1.6, seg: 11 }); b.sph(.1, '#2a222c', 0, .24, .69, { sy: 1.35, sz: .8, rx: .6, seg: 10 }); b.to(HB.mouth); b.sph(.09, shade(z.beak, .9), 0, .245, .5, { sy: .5, sz: 1.6, seg: 9 }); b.sph(.07, '#7a1f2c', 0, .27, .5, { sy: .3, sz: 1.6, seg: 7 }); },
    croc(b, f, z, { fur, mu, dk, s2 }) { b.sph(.3, fur, 0, .33, .38, { sy: .72, sz: 1.15, seg: 14 }); b.sph(.235, fur, 0, .3, .8, { sy: .5, sz: 1.75, seg: 15 }); s2.forEach(s => { b.sph(.055, fur, s * .08, .41, 1.13, { seg: 8 }); b.sph(.02, '#1d2a1c', s * .085, .445, 1.16, { seg: 5 }); for (let i = 0; i < 6; i++) b.cyl(.028, .1, '#fffaf0', s * (.225 - Math.max(0, i - 3) * .035), .2, .5 + i * .115, { rx: Math.PI, top: 0, seg: 5 }); }); b.to(HB.mouth); b.sph(.225, mu, 0, .175, .72, { sy: .32, sz: 1.95, seg: 13 }); b.sph(.19, '#7a1f2c', 0, .21, .72, { sy: .22, sz: 1.95, seg: 10 }); b.sph(.1, '#ff7a90', 0, .235, .7, { sy: .25, sz: 2.4, seg: 8 }); s2.forEach(s => { for (let i = 0; i < 5; i++) b.cyl(.024, .08, '#fffaf0', s * (.2 - Math.max(0, i - 2) * .03), .245, .55 + i * .125, { top: 0, seg: 5 }); }); },
    frog(b, f, z, { fur, mu, s2 }) { b.sph(.45, fur, 0, .33, .08, { sx: 1.16, sy: .52, sz: .98, seg: 17 }); s2.forEach(s => b.sph(.02, '#2c4a1e', s * .05, .42, .53, { seg: 5 })); b.to(HB.mouth); b.sph(.43, mu, 0, .2, .08, { sx: 1.12, sy: .34, sz: .98, seg: 15 }); b.sph(.39, '#7a1f2c', 0, .235, .09, { sx: 1.12, sy: .24, sz: .98, seg: 12 }); b.sph(.2, '#ff7a90', 0, .29, .22, { sy: .25, sz: 1.1, seg: 9 }); },
    tort(b, f, z, { fur, mu, dk, s2 }) { b.sph(.27, mu, 0, .24, .27, { sy: .72, sz: 1.08, seg: 14 }); b.cyl(.09, .13, shade(mu, .82), 0, .24, .55, { rx: Math.PI / 2 + .5, top: .1, seg: 8 }); s2.forEach(s => { b.sph(.016, '#3a4020', s * .045, .34, .53, { seg: 5 }); [0, 1].forEach(i => b.box(.2, .014, .02, dk, s * .3, .2 - i * .08, .23, { ry: s * .9, rz: s * .2 })); }); b.to(HB.mouth); b.sph(.235, shade(mu, .93), 0, .12, .24, { sy: .42, sz: 1.08, seg: 12 }); b.sph(.2, '#7a1f2c', 0, .16, .25, { sy: .3, sz: 1.08, seg: 9 }); }
  },

  ears(b, f, z, { fur, dk, s2 }) {
    const c = z.earc ? dk : fur, inn = z.inner || '#ffb3bd', k = z.big || z.small || 1;
    s2.forEach((s, i) => {
      b.to(HB.ear[i]); const t = z.ears;
      if (t === 'point') { b.cyl(.2 * k, .44 * k, c, s * .27, .9 + .06 * k, -.04, { rz: -s * .2, top: .1, seg: 10, rz2: .1 * k }); b.cyl(.13 * k, .32 * k, inn, s * .27, .89 + .04 * k, .03, { rz: -s * .2, top: .1, seg: 9, rz2: .06 * k }); }
      if (t === 'bat') { b.cyl(.2 * k, .56 * k, c, s * .36, .98, -.04, { rz: -s * .5, top: .16, seg: 10, rz2: .08 }); b.cyl(.13 * k, .44 * k, inn, s * .36, .96, .025, { rz: -s * .5, top: .16, seg: 9, rz2: .05 }); }
      if (t === 'flop') { b.sph(.17, dk, s * .49, .46, -.01, { sx: .42, sy: 1.8, rz: s * .14, seg: 12 }); b.sph(.12, dk, s * .4, .74, -.02, { seg: 9 }); }
      if (t === 'puff') { [0, 1, 2].forEach(j => b.sph(.17 + j * .015, shade(fur, .94), s * (.46 + j * .02), .56 - j * .17, -.02, { seg: 10 })); }
      if (t === 'fold') { b.sph(.13, dk, s * .37, .84, .07, { sx: 1.05, sy: .5, sz: 1.3, rx: .55, rz: -s * .45, seg: 9 }); }
      if (t === 'round') { b.sph(.165 * k, c, s * .37, .82 + (k - 1) * .02, -.05, { sz: .5, seg: 13 }); b.sph(.105 * k, z.earc ? shade(dk, 1.7) : z.inner || shade(fur, .72), s * .375, .82, .0 + .025 * k, { sz: .4, seg: 11 }); }
      if (t === 'low') { b.sph(.11, dk, s * .43, .7, -.04, { sz: .5, seg: 10 }); b.sph(.065, inn, s * .435, .7, .01, { sz: .4, seg: 8 }); }
      if (t === 'long') { b.sph(.115, c, s * .2, 1.24, -.06, { sy: 3.7, sz: .55, rz: -s * .16, seg: 11 }); b.sph(.07, inn, s * .2, 1.24, -.005, { sy: 4.4, sz: .4, rz: -s * .16, seg: 9 }); }
      if (t === 'banana') { b.sph(.085, c, s * .22, 1.02, -.04, { sy: 2.7, sz: .7, rz: s * .22, seg: 10 }); b.sph(.05, inn, s * .21, 1.02, .02, { sy: 3, sz: .5, rz: s * .22, seg: 8 }); }
      if (t === 'side') { b.sph(.12, c, s * .6, .56, -.04, { sx: 1.9, sy: .85, sz: .5, rz: -s * .28, seg: 11 }); b.sph(.075, inn, s * .61, .55, .01, { sx: 2, sy: .8, sz: .4, rz: -s * .28, seg: 9 }); }
      if (t === 'pigear') { b.cyl(.17, .32, fur, s * .32, .9, .06, { rx: .85, rz: -s * .3, top: .12, seg: 9, rz2: .06 }); }
      if (t === 'ele') { b.sph(.43, fur, s * .74, .46, -.1, { sx: .92, sy: 1.12, sz: .13, ry: -s * .35, seg: 15 }); b.sph(.33, inn, s * .73, .45, -.055, { sx: .92, sy: 1.12, sz: .1, ry: -s * .35, seg: 12 }); }
      if (t === 'tuft') { b.cyl(.12, .3, dk, s * .33, .96, .03, { rz: -s * .5, top: .05, seg: 7, rz2: .07 }); }
    });
  },
  wigs(b, f, s2) {
    const w = f.wig, c = f.hair; if (!w) return;
    if (w === 'bob') { b.sph(.51, c, 0, .56, -.07, { sy: .9, sz: .95, seg: 16 }); s2.forEach(s => { b.sph(.2, c, s * .45, .3, -.04, { sy: 1.9, sx: .7, seg: 10 }); b.sph(.2, c, s * .2, .86, .25, { sy: .55, rz: -s * .5, seg: 9 }); }); b.sph(.36, c, 0, .22, -.3, { sy: 1.2, sz: .6, seg: 11 }); }
    if (w === 'toupee') { b.sph(.36, c, .05, .92, .04, { sy: .42, seg: 12 }); [0, 1, 2, 3].forEach(i => b.sph(.13, i % 2 ? c : shade(c, .9), -.2 + i * .15, .93, .3 - Math.abs(i - 1.5) * .04, { sy: .5, sx: 1.4, rz: -.25, seg: 8 })); }
    if (w === 'curlers') { [[-.2, .9, .16], [.02, .97, .12], [.23, .9, .16], [-.24, .86, -.14], [0, .98, -.14], [.25, .86, -.14]].forEach(([x, y, z], i) => { b.cyl(.09, .2, i % 2 ? '#ff7fb0' : '#6fd3e0', x, y, z, { rz: Math.PI / 2, seg: 9 }); b.cyl(.105, .12, c, x, y, z, { rz: Math.PI / 2, seg: 9 }); }); }
    if (w === 'bonnet') { b.add(HEMI, '#8f6fd0', 0, .52, -.09, .54, .52, .52); b.tor(.5, .1, '#fff', 0, .62, .05, { rx: 1.15 }); s2.forEach(s => b.sph(.08, '#fff', s * .16, .02, .34, { sx: 1.5, seg: 8 })); b.sph(.05, '#8f6fd0', 0, .02, .37, { seg: 7 }); }
    if (w === 'pomp') { b.sph(.3, c, 0, .98, .16, { sx: 1.1, sy: .7, sz: 1.2, seg: 12 }); b.sph(.18, c, 0, 1.03, .36, { sx: 1.25, sy: .7, seg: 10 }); }
    if (w === 'mullet') { b.sph(.5, c, 0, .54, -.08, { sy: .88, sz: .94, seg: 15 }); b.sph(.32, c, 0, .02, -.36, { sy: 1.7, sz: .55, seg: 11 }); }
  },
  hats(b, f, s2) {
    const st = f.style; if (st === 'cap') { const k = f.cap ||= pick(['#e2574c', '#2b8cff', '#1d1a26', '#2f9e6b', '#ff5f9e']); b.add(HEMI, k, 0, .62, -.02, .5, .42, .5); b.sph(.34, shade(k, .8), 0, .645, .45, { sx: 1.05, sy: .09, sz: .95, seg: 14 }); b.sph(.045, shade(k, .8), 0, 1.04, -.02, { seg: 6 }); b.cyl(.1, .02, '#fff', 0, .82, .44, { rx: 1.2, seg: 10 }); }
    if (st === 'bucket') { const k = f.cap ||= pick(['#ffd23f', '#6fd3e0', '#ff8a3d']); b.cyl(.66, .2, k, 0, .74, 0, { top: .76, seg: 18 }); b.cyl(.48, .28, k, 0, .96, 0, { top: .82, seg: 18 }); b.cyl(.495, .07, '#ff5f9e', 0, .86, 0, { seg: 18 }); }
    if (st === 'sunhat') { b.sph(.92, '#f6dfa4', 0, .82, -.03, { sy: .06, seg: 22 }); b.add(HEMI, '#f6dfa4', 0, .82, -.03, .45, .34, .45); b.cyl(.465, .1, '#ff5f9e', 0, .88, -.03, { seg: 18 }); }
  },

  // wings, tails and everything else below the neck
  body(b, f, X) {
    const z = f.zoo, fur = f.skin, dk = z.dark || shade(fur, .72), H = f.hand; b.at();
    if (z.bird) [0, 1].forEach(i => { const s = i ? 1 : -1, x = s * X; b.to(HB.fore[i]); [0, 1, 2, 3].forEach(k => b.sph(.085, k % 2 ? H : shade(H, .92), x + s * .05, 1.86 - k * .15, -.1 - k * .02, { sx: .5, sy: 1.9, sz: 1.5, rx: .35, seg: 8 })); [-.09, 0, .09].forEach((q, k) => b.sph(.06, k === 1 ? shade(H, .9) : H, x, 1.2 - (k === 1 ? .06 : 0), q, { sx: .55, sy: 3.1, sz: 1, seg: 8 })); });
    if (z.shell) { b.to(HB.chest); b.sph(.66, '#7f6a34', 0, 2.02, -.3, { sy: 1.22, sz: .72, seg: 18 }); b.sph(.69, '#c9b26a', 0, 2.02, -.24, { sy: 1.2, sz: .5, seg: 18 }); [[0, 2.02], [0, 2.5], [0, 1.54], [.38, 2.28], [-.38, 2.28], [.38, 1.78], [-.38, 1.78]].forEach(([x, y]) => { const k = Math.sqrt(Math.max(.05, 1 - (x / .66) ** 2 - ((y - 2.02) / .8) ** 2)); b.cyl(.19, .06, '#5e7a34', x, y, -.31 - .475 * k, { rx: Math.PI / 2 - (y - 2.02) * .8, rz: x * 1.1, seg: 6 }); }); }
    b.to(HB.tail); const t = z.tail, c = z.mark === 'cap' || z.mark === 'mask' ? dk : fur;
    if (t === 'dog') for (let i = 0; i < 8; i++) { const a = i / 7; b.sph(.085 - a * .035, i > 6 ? shade(c, 1.2) : c, 0, 1.52 + Math.sin(a * 1.9) * .52, -.34 - Math.sin(a * 2.7) * .34 - a * .06, { seg: 8 }); }
    if (t === 'cat') for (let i = 0; i < 13; i++) { const a = i / 12; b.sph(.07 - a * .012, (z.mark === 'stripes' && i % 3 === 2) || i > 11 || z.mark === 'mask' ? dk : z.mark === 'patch' && i % 5 > 2 ? dk : fur, Math.sin(a * 5) * .09, 1.44 + a * a * .95, -.34 - Math.sin(a * 2.2) * .5, { seg: 8 }); }
    if (t === 'fox') for (let i = 0; i < 8; i++) { const a = i / 7, r = .1 + Math.sin(a * 2.6) * .14; b.sph(r, i > 5 ? '#fffaf0' : c, 0, 1.42 + a * a * .6, -.4 - a * .75, { seg: 10 }); }
    if (t === 'pig') b.tor(.1, .3, fur, 0, 1.52, -.42, { ry: 1.2 }); if (t === 'puff') b.sph(.16, z.wool || (f.kind === 'rabbit' ? '#ffffff' : fur), 0, 1.5, -.42, { seg: 10 }); if (t === 'nub') b.sph(.09, fur, 0, 1.52, -.4, { seg: 8 }); if (t === 'pom') { b.cyl(.045, .3, fur, 0, 1.6, -.46, { rx: -.9, seg: 7 }); b.sph(.15, shade(fur, .96), 0, 1.74, -.6, { seg: 10 }); }
    if (t === 'cow') { for (let i = 0; i < 7; i++) b.sph(.035, fur, Math.sin(i) * .02, 1.5 - i * .1, -.38 - Math.sin(i * .5) * .12, { sy: 1.8, seg: 6 }); b.sph(.09, dk, 0, .8, -.42, { sy: 1.6, seg: 8 }); }
    if (t === 'horse') for (let i = 0; i < 8; i++) b.sph(.12 - i * .006, dk, 0, 1.54 - i * .13, -.4 - Math.sin(i * .42) * .16, { sy: 1.3, seg: 8 });
    if (t === 'gator') { for (let i = 0; i < 9; i++) { const a = i / 8; b.sph(.24 - a * .19, fur, Math.sin(a * 3) * .1, 1.36 - Math.sin(a * 1.7) * .95, -.36 - a * 1.05, { seg: 10 }); b.cyl(.075 * (1.1 - a), .17 * (1.1 - a), dk, Math.sin(a * 3) * .1, 1.36 - Math.sin(a * 1.7) * .95 + .24 - a * .17, -.4 - a * 1.05, { top: 0, seg: 4, rx: -.5 }); } }
    if (t === 'bird') [-1, 0, 1].forEach(k => b.sph(.1, k ? dk : fur, k * .1, 1.5, -.46, { sx: .8, sy: .4, sz: 2.4, rx: .35, ry: -k * .3, seg: 8 })); if (t === 'rooster') for (let i = 0; i < 7; i++) b.sph(.09, ['#1f6f5c', '#c4571a', '#2a3f6b', '#e2a02f'][i % 4], (i - 3) * .05, 1.78 + Math.sin(i * 1.3) * .08, -.56 - Math.abs(i - 3) * .02, { sx: .4, sy: 3, sz: 1, rx: -.7 - (i % 3) * .2, seg: 7 });
  },
  // feet without shoes. Returns false when he does wear shoes.
  foot(b, f, s, x) {
    const z = f.zoo, k = z?.foot || (f.barefoot ??= rnd() < .75 ? 1 : 0, f.barefoot ? 'paw' : ''); if (!z || !k) return false; const c = f.skin;
    if (k === 'paw') { const p = f.hand; b.sph(.155, p, x, .1, .07, { sx: .95, sy: .66, sz: 1.5, seg: 11 }); [-1, 0, 1].forEach(i => b.sph(.062, p, x + i * .085, .075, .255 - Math.abs(i) * .03, { sy: .9, seg: 8 })); [-.045, .045].forEach(i => b.box(.012, .05, .05, shade(p, .6), x + i, .1, .31)); }
    if (k === 'claw') { b.sph(.16, c, x, .1, .07, { sx: 1, sy: .62, sz: 1.5, seg: 11 }); [-1, 0, 1].forEach(i => b.cyl(.035, .12, '#fff3d6', x + i * .09, .06, .32, { rx: Math.PI / 2, top: 0, seg: 6 })); }
    if (k === 'hoof') { b.cyl(.15, .22, '#3a2c2e', x, .11, .05, { top: .84, seg: 12, rz2: .19 }); b.box(.02, .16, .06, '#1d1518', x, .09, .23); }
    if (k === 'web' || k === 'webg') { const o = k === 'web' ? '#ff9a2f' : c; b.sph(.17, o, x, .055, .13, { sx: 1.15, sy: .28, sz: 1.35, seg: 12 }); [-1, 0, 1].forEach(i => b.sph(.05, shade(o, .93), x + i * .13, .055, .31 - Math.abs(i) * .04, { sy: .8, sz: 2, ry: i * .35, seg: 7 })); b.cyl(.06, .2, o, x, .16, .02, { seg: 8 }); }
    return true;
  }
};
