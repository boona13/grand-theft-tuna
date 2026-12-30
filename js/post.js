'use strict';
// The last step of every picture: bright things (neon, lamps, the sun on the sea) spill over their edges, like on a hot evening.
const Post = {
  on: false, k: .55,
  init(coarse) {
    const R = G.renderer; if (coarse || !R.capabilities.isWebGL2 || !R.extensions.has('EXT_color_buffer_float')) return; this.on = true;
    const mk = (o = {}) => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false, ...o }); this.a = mk({ depthBuffer: true, samples: 4 }); this.b = [0, 1, 2].map(() => [mk(), mk()]);
    const vs = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', v2 = () => ({ value: new THREE.Vector2() }), sm = (fs, un) => new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: 'varying vec2 u;' + fs, uniforms: un, depthTest: false, depthWrite: false });
    this.pick = sm('uniform sampler2D t;uniform vec2 p;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);vec3 s=min(max(texture2D(t,u+o*p).rgb,0.),vec3(5.));c+=s*smoothstep(1.35,2.3,max(s.r,max(s.g,s.b)));}gl_FragColor=vec4(c*.25,1.);}', { t: { value: null }, p: v2() });
    this.blur = sm('uniform sampler2D t;uniform vec2 p;void main(){vec3 c=texture2D(t,u).rgb*.227;c+=(texture2D(t,u+p*1.385).rgb+texture2D(t,u-p*1.385).rgb)*.316;c+=(texture2D(t,u+p*3.231).rgb+texture2D(t,u-p*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}', { t: { value: null }, p: v2() });
    // colours above .8 bend softly toward white instead of being cut off
    this.mix = sm(`uniform sampler2D t,b0,b1,b2;uniform float k;void main(){vec3 c=max(texture2D(t,u).rgb,0.)+(texture2D(b0,u).rgb*.6+texture2D(b1,u).rgb*.8+texture2D(b2,u).rgb)*k;
      c=mix(c,.8+.2*(1.-exp(-(c-.8)/.42)),step(.8,c));float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.09);vec2 q=u-.5;c*=1.-dot(q,q)*.38;gl_FragColor=vec4(max(c,0.),1.);
      #include <colorspace_fragment>
      }`, { t: { value: null }, b0: { value: null }, b1: { value: null }, b2: { value: null }, k: { value: this.k } });
    this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.s = new THREE.Scene(); this.s.add(this.q); this.c = new THREE.Camera(); this.sz = new THREE.Vector2(); MAT.glow.color.setScalar(1.7);
  },
  pass(m, to) { this.q.material = m; G.renderer.setRenderTarget(to); G.renderer.render(this.s, this.c); },
  draw(scene, cam) {
    const R = G.renderer; if (!this.on) { R.render(scene, cam); return; }
    const z = R.getDrawingBufferSize(this.sz); if (this.w !== z.x || this.h !== z.y) { this.w = z.x; this.h = z.y; this.a.setSize(z.x, z.y); this.b.forEach((p, i) => p.forEach(t => t.setSize(Math.max(2, z.x >> (i + 2)), Math.max(2, z.y >> (i + 2))))); }
    R.setRenderTarget(this.a); R.render(scene, cam); const auto = R.shadowMap.autoUpdate; R.shadowMap.autoUpdate = false;
    this.pick.uniforms.t.value = this.a.texture; this.pick.uniforms.p.value.set(1 / z.x, 1 / z.y); this.pass(this.pick, this.b[0][0]); const U = this.blur.uniforms;
    this.b.forEach((p, i) => { const w = p[0].width, h = p[0].height; if (i) { U.t.value = this.b[i - 1][0].texture; U.p.value.set(.5 / w, .5 / h); this.pass(this.blur, p[0]); } U.t.value = p[0].texture; U.p.value.set(1.3 / w, 0); this.pass(this.blur, p[1]); U.t.value = p[1].texture; U.p.value.set(0, 1.3 / h); this.pass(this.blur, p[0]); });
    const M = this.mix.uniforms; M.t.value = this.a.texture; this.b.forEach((p, i) => M['b' + i].value = p[0].texture); this.pass(this.mix, null); R.shadowMap.autoUpdate = auto;
  },
  // for slow computers
  off() { if (!this.on) return; this.on = false; this.a.dispose(); this.b.flat().forEach(t => t.dispose()); MAT.glow.color.setScalar(1); }
};

// ------------------------------------------------------------------ surfaces
const Wind = { value: 0 };
const NOISE = 'float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);} float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}\n';
// ground that is not just one colour: code changes diffuseColor; g is the place on the map, f fades details that are far away
function groundMat(id, code) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true }); m.customProgramCacheKey = () => 'ground' + id;
  m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;\n' + NOISE).replace('#include <color_fragment>', `#include <color_fragment>\n{vec2 g=vW.xz;float d=length(vW-cameraPosition),f=smoothstep(55.,8.,d),ff=smoothstep(130.,30.,d);${code}}`); };
  return m;
}
const GROUND = {
  sand: () => groundMat('sand', 'float a=n2(g*.16)*.6+n2(g*.5)*.4;diffuseColor.rgb*=.9+a*.2;float r=sin(g.x*3.1+n2(g*.45)*7.+g.y*.7);diffuseColor.rgb*=1.+r*.035*f;diffuseColor.rgb*=1.-step(.965,h2(floor(g*9.)))*.16*f;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.72,.62,.6),smoothstep(80.,87.,g.x+sin(g.y*.3)*1.2));'),
  // the lines on the streets are painted here too: yellow in the middle, zebras at every crossing (the old town has its own)
  road: () => { const m = groundMat('road', 'float a=n2(g*.12)*.5+n2(g*.7)*.3+n2(g*2.6)*.2;diffuseColor.rgb*=.82+a*.36;diffuseColor.rgb*=1.+(h2(floor(g*14.))-.5)*.22*f;float c=abs(n2(g*.33+7.)-.5);diffuseColor.rgb*=1.-smoothstep(.014,.0,c)*.34*ff;vec2 e=vec2(abs(mod(g.x,76.)-38.),abs(mod(g.y,116.)-58.));float t=min(abs(e.x-1.9),abs(e.y-1.9));diffuseColor.rgb*=1.-smoothstep(1.,.0,t)*.12;vec2 w=fwidth(g)+.01;if(!(abs(g.x)<44.2&&abs(g.y)<64.2)&&g.x<44.&&g.x>-500.&&abs(g.y)<528.){float l=(1.-smoothstep(.15-w.x,.15+w.x,e.x))*step(13.,e.y)*step(.5,fract(g.y/6.))+(1.-smoothstep(.15-w.y,.15+w.y,e.y))*step(13.,e.x)*step(.5,fract(g.x/6.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.8,.42),clamp(l,0.,1.)*.9);float z=step(e.x,5.6)*step(7.4,e.y)*step(e.y,11.)*mix(step(.45,fract(g.x/1.3)),.55,smoothstep(.3,.9,w.x))+step(e.y,5.6)*step(7.4,e.x)*step(e.x,11.)*mix(step(.45,fract(g.y/1.3)),.55,smoothstep(.3,.9,w.y));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.95,.88,.82),clamp(z,0.,1.)*.8);}'); m.polygonOffset = true; m.polygonOffsetFactor = 1; m.polygonOffsetUnits = 6; return m; },
  pave: () => groundMat('pave', 'vec2 q=g/2.;vec2 c=abs(fract(q)-.5);float j=smoothstep(.487,.497,max(c.x,c.y));diffuseColor.rgb*=.93+h2(floor(q))*.13;diffuseColor.rgb*=1.-j*.2*ff;diffuseColor.rgb*=.95+n2(g*.9)*.1;diffuseColor.rgb*=1.-smoothstep(.76,.86,n2(g*1.7+3.))*.1*f;'),
  grass: () => groundMat('grass', 'float a=n2(g*.35)*.5+n2(g*1.6)*.5;diffuseColor.rgb*=.74+a*.5;diffuseColor.rgb*=1.+sin(g.x*1.57)*.05;diffuseColor.rgb*=1.+(h2(floor(g*11.))-.5)*.2*f;')
};
// leaves and grass that move in the wind; the attribute w says how much
const sway = s => { s.uniforms.uW = Wind; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float w;uniform float uW;').replace('#include <begin_vertex>', '#include <begin_vertex>\n{float a=uW*1.3+position.x*.09+position.z*.07,b=uW*3.1+position.x*.9+position.z*.8;transformed+=vec3(sin(a)*.34+sin(b)*.09,sin(b*.8)*.13,cos(a*.8)*.22+cos(b)*.07)*w;}'); };
const leafMat = () => { const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }); m.onBeforeCompile = s => { sway(s); s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight+=diffuseColor.rgb*vec3(.5,.36,.12)*pow(max(dot(normalize(vViewPosition),-normal),0.)*.5+.5,2.)*.35;\n#include <opaque_fragment>'); }; m.customProgramCacheKey = () => 'leaf'; return m; };
const leafDepth = () => { const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }); m.onBeforeCompile = sway; m.customProgramCacheKey = () => 'leafd'; return m; };
class Leaves {
  constructor() { this.p = []; this.c = []; this.w = []; this.nr = []; }
  tri(a, b, c, col, wa, wb, wc, n) { [a, b, c].forEach(v => { this.p.push(v[0], v[1], v[2]); this.nr.push(n[0], n[1], n[2]); this.c.push(col.r, col.g, col.b); }); this.w.push(wa, wb, wc); }
  // one palm leaf: a bent stem with pointed leaflets on both sides
  frond(x, y, z, a, len, up, droop, col) {
    const c1 = new THREE.Color(col), c2 = c1.clone().multiplyScalar(1.35), n = 13, dx = Math.cos(a), dz = Math.sin(a), at = t => { const r = len * (t - droop * .12 * t * t), h = up * t * len - droop * t * t * len * .62; return [x + dx * r, y + h, z + dz * r]; };
    for (let i = 0; i < n; i++) {
      const t = (i + .4) / n, p = at(t), q = at(Math.min(1, t + .085)), l = len * .36 * Math.sin(Math.PI * Math.min(1, .16 + t * .9)) + .12, w = t * t * 1.2 + .05, cc = i % 2 ? c1 : c2;
      [-1, 1].forEach(s => { const ox = -dz * s, oz = dx * s, e = [p[0] + ox * l + dx * l * .62, p[1] - l * .34 - t * .1, p[2] + oz * l + dz * l * .62]; this.tri(p, q, e, cc, w, w, w + l * .35, [ox * .35 + dx * .1, .9, oz * .35 + dz * .1]); });
      const b = at((i + 1.4) / n), k = .055 * (1 - t); this.tri([p[0] - dz * k, p[1], p[2] + dx * k], [p[0] + dz * k, p[1], p[2] - dx * k], b, c2, w, w, w, [0, 1, 0]);
    }
  }
  blade(x, y, z, a, h, col) { const c = new THREE.Color(col), dx = Math.cos(a) * .035, dz = Math.sin(a) * .035, l = h * .45; this.tri([x - dx, y, z - dz], [x + dx, y, z + dz], [x - dz * l * 9, y + h, z + dx * l * 9], c, 0, 0, .32, [0, 1, 0]); }
  mesh() { const g = new THREE.BufferGeometry(), F = THREE.Float32BufferAttribute; g.setAttribute('position', new F(this.p, 3)); g.setAttribute('normal', new F(this.nr, 3)); g.setAttribute('color', new F(this.c, 3)); g.setAttribute('w', new F(this.w, 1)); const m = new THREE.Mesh(g, leafMat()); m.customDepthMaterial = leafDepth(); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; return m; }
}
// windows that show the evening sky
const glassMat = () => { const m = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 70, specular: 0xffaa88 }); m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'vec3 gv=normalize(vViewPosition),gr=inverseTransformDirection(reflect(-gv,normal),viewMatrix);float gf=pow(1.-max(dot(gv,normal),0.),3.)*.75+.16;vec3 gs=mix(vec3(1.,.42,.24),vec3(.62,.1,.42),smoothstep(.0,.35,gr.y));gs=mix(gs,vec3(.16,.06,.34),smoothstep(.3,.8,gr.y));gs=mix(gs,vec3(.22,.1,.16),smoothstep(.0,-.25,gr.y));gs+=vec3(1.4,.8,.3)*pow(max(dot(gr,normalize(vec3(1.,.17,.05))),0.),24.);outgoingLight=mix(outgoingLight,gs,gf);\n#include <opaque_fragment>'); }; m.customProgramCacheKey = () => 'glass'; return m; };
