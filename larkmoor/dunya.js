/* Larkmoor: adanın 3D çizimi. Bütün modeller kodla kuruluyor. */
(function () {
'use strict';
const LM = window.LM, T = window.THREE, Y = LM.YER, rad = d => d * Math.PI / 180;
let tohum = 7; const R = () => { tohum = (tohum * 16807) % 2147483647; return tohum / 2147483647; };
const ar = (a, b) => a + R() * (b - a), kis = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const C = new T.Color();

/* ---------- parça birleştirici: renkli üçgenleri tek modele toplar ---------- */
class Yapi {
  constructor() { this.p = []; this.c = []; }
  ekle(g, renk, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1, oyna = 0) {
    if (g.index) g = g.toNonIndexed(); const m = new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(sx, sy, sz));
    const a = g.attributes.position, v = new T.Vector3(); C.set(renk);
    for (let i = 0; i < a.count; i += 3) { const k = 1 + (oyna ? (R() - .5) * oyna : 0); for (let j = 0; j < 3; j++) { v.fromBufferAttribute(a, i + j).applyMatrix4(m); this.p.push(v.x, v.y, v.z); this.c.push(C.r * k, C.g * k, C.b * k); } }
    return this;
  }
  kutu(w, h, d, renk, x, y, z, rx, ry, rz, oyna) { return this.ekle(KUTU, renk, x, y, z, rx, ry, rz, w, h, d, oyna); }
  silindir(r1, r2, h, renk, x, y, z, n = 10, oyna) { return this.ekle(new T.CylinderGeometry(r1, r2, h, n), renk, x, y, z, 0, 0, 0, 1, 1, 1, oyna); }
  kure(r, renk, x, y, z, sy = 1, d = 1, oyna) { return this.ekle(new T.IcosahedronGeometry(r, d), renk, x, y, z, 0, R() * 3, 0, 1, sy, 1, oyna); }
  /* üçgen çatı */
  cati(w, d, h, renk, y, sac = .45, x = 0, z = 0) {
    const a = w / 2 + sac, b = d / 2 + sac, e = .16, al = y - sac * h / (w / 2);
    const tri = (...q) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(q, 3)); return g; };
    const n = 5; for (const s of [-1, 1]) for (let i = 0; i < n; i++) { /* kiremit sıraları */
      const t0 = i / n, t1 = Math.min(1, (i + 1) / n + (i < n - 1 ? .05 : 0)), x0 = s * a * (1 - t0), x1 = s * a * (1 - t1), y0 = lerp(al, y + h, t0) + .1, y1 = lerp(al, y + h, t1) - .02, k = [b, -b];
      const q = s > 0 ? [x0, y0, k[1], x1, y1, k[0], x0, y0, k[0], x0, y0, k[1], x1, y1, k[1], x1, y1, k[0]] : [x0, y0, k[0], x1, y1, k[1], x0, y0, k[1], x0, y0, k[0], x1, y1, k[0], x1, y1, k[1]];
      const gr = tri(...q); this.ekle(gr, C.set(renk).offsetHSL(0, 0, (i % 2 ? .02 : -.015)).getHex(), x, 0, z);
      for (const zz of [b, -b]) { const f = zz > 0 ? 1 : -1; const u = [x0, y0 - e * 2, zz, x0, y0, zz, x1, y1, zz, x0, y0 - e * 2, zz, x1, y1, zz, x1, y1 - e * 2, zz]; const ters = (s * f < 0); const o = ters ? u : [u[0], u[1], u[2], u[6], u[7], u[8], u[3], u[4], u[5], u[9], u[10], u[11], u[15], u[16], u[17], u[12], u[13], u[14]]; this.ekle(tri(...o), '#f6ead2', x, 0, z); }
      }
    return this;
  }
  ucgenDuvar(w, h, z, renk, y, x = 0) { const g = new T.BufferGeometry(), a = w / 2; g.setAttribute('position', new T.Float32BufferAttribute(z > 0 ? [-a, y, z, a, y, z, 0, y + h, z] : [a, y, z, -a, y, z, 0, y + h, z], 3)); return this.ekle(g, renk, x); }
  geo() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3)); g.computeVertexNormals(); return g; }
  ag(mat, golge = 1) { const m = new T.Mesh(this.geo(), mat || MAT); m.castShadow = !!golge; m.receiveShadow = true; return m; }
}
const KUTU = new T.BoxGeometry(1, 1, 1);
const MAT = new T.MeshLambertMaterial({ vertexColors: true }), MAT2 = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });

LM.cizim = { Yapi, MAT, MAT2, ar, kis, lerp, tabela: (...a) => tabela(...a) };

/* ---------- ada biçimi ---------- */
const aciFark = (a, b) => { let d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };
function kiyi(a) { a = (a % 360 + 360) % 360; let r = 42.5 + Math.sin(rad(a * 3 + 40)) * 1.4 + Math.sin(rad(a * 7)) * .8; r += 24 * Math.exp(-Math.pow(aciFark(a, 268) / 48, 2)); r += 4.2 * Math.exp(-Math.pow(aciFark(a, 23) / 13, 2)); r -= 4.2 * Math.exp(-Math.pow(aciFark(a, 90) / 20, 2)); return r; }
const gur = (x, z) => Math.sin(x * .31 + z * .17) * .5 + Math.sin(x * .13 - z * .29 + 2) * .5 + Math.sin(x * .71 + 1) * Math.sin(z * .63) * .35;
function yuk(x, z) {
  const r = Math.hypot(x, z), a = (Math.atan2(z, x) * 180 / Math.PI + 360) % 360, k = kiyi(a), d = k - r; let h = 0;
  const tepe = Math.exp(-Math.pow(aciFark(a, 268) / 42, 2)); if (r > 35.5) h += Math.pow(kis((r - 35.5) / 12, 0, 1), 1.5) * (10.5 + gur(x, z) * 3.4) * tepe;
  h *= kis(d / 9, 0, 1); if (d < 3.4) h += -Math.pow((3.4 - d) / 3.4, 1.4) * .95 * (d > 0 ? 1 : 1 - d * .5);
  return h;
}

/* ---------- bina kalıbı ---------- */
const PEN = [];
function pencere(y, cam, x, yy, z, w = .85, h = 1.05, kep, ry = 0) {
  const c = Math.cos(ry), s = Math.sin(ry), P = (dx, dz) => [x + dx * c + dz * s, z - dx * s + dz * c];
  let q = P(0, 0); y.kutu(w + .24, h + .24, .12, '#fff6e3', q[0], yy, q[1], 0, ry); q = P(0, .05); cam.kutu(w, h, .08, '#ffffff', q[0], yy, q[1], 0, ry);
  q = P(0, .1); y.kutu(.07, h, .05, '#fff6e3', q[0], yy, q[1], 0, ry); y.kutu(w, .07, .05, '#fff6e3', q[0], yy, q[1], 0, ry);
  if (kep) for (const t of [-1, 1]) { q = P(t * (w / 2 + .3), .06); y.kutu(.34, h + .1, .07, kep, q[0], yy, q[1], 0, ry); }
}
function saksi(y, x, yy, z, w, renk) { y.kutu(w, .22, .3, '#8a5a3c', x, yy, z); for (let i = 0; i < w * 4; i++) y.kure(.13, i % 2 ? renk : '#5f9a4c', x - w / 2 + .12 + i * .25, yy + .2 + R() * .08, z + ar(-.06, .1), 1, 0); }
function bina(o) {
  const y = new Yapi(), cam = new Yapi(), { w, d, h, duvar, cati, kep } = o, on = d / 2;
  y.kutu(w + .3, .5, d + .3, '#a39a8d', 0, .2, 0, 0, 0, 0, .1); y.kutu(w, h, d, duvar, 0, h / 2 + .3, 0, 0, 0, 0, .03);
  const H = h + .3; y.ucgenDuvar(w, o.ch, on, duvar, H); y.ucgenDuvar(w, o.ch, -on, duvar, H); y.cati(w, d, o.ch, cati, H);
  if (o.ahsap) { for (const x of [-w / 2, w / 2]) for (const z of [-on, on]) y.kutu(.26, h, .26, o.ahsap, x, h / 2 + .3, z); y.kutu(w + .1, .22, .16, o.ahsap, 0, H, on); if (h > 4) y.kutu(w + .1, .2, .16, o.ahsap, 0, 3.1, on); y.kutu(.18, o.ch * .95, .14, o.ahsap, 0, H + o.ch * .45, on); }
  /* baca */
  if (o.baca !== 0) { const bx = w * .27, bz = -d * .18; y.kutu(.75, 1.9, .75, '#a8674f', bx, H + o.ch * .55 + .3, bz, 0, 0, 0, .15); y.kutu(.95, .2, .95, '#7d4a3a', bx, H + o.ch * .55 + 1.3, bz); }
  /* kapı */
  const kx = o.kx || 0; y.kutu(1.5, 2.25, .14, '#fff6e3', kx, 1.4, on + .04); y.kutu(1.16, 2.05, .16, o.kapi || '#6b4226', kx, 1.32, on + .09); y.kure(.07, '#f2c14e', kx + .38, 1.3, on + .2); y.kutu(1.9, .2, .8, '#bdb3a3', kx, .12, on + .4);
  /* pencereler */
  const P = o.pen || [[-w * .31, 1.75], [w * .31, 1.75]]; for (const q of P) pencere(y, cam, q[0], q[1], on + .03, q[2], q[3], kep);
  for (const s of [-1, 1]) { pencere(y, cam, s * w * .25, 1.8, -on - .03, .85, 1, kep, Math.PI); if (h > 4) pencere(y, cam, s * w * .25, 4.2, -on - .03, .85, 1, kep, Math.PI); pencere(y, cam, s * (w / 2 + .03), 1.8, ar(-.4, .4), .8, 1, kep, s * Math.PI / 2); if (h > 4) pencere(y, cam, s * (w / 2 + .03), 4.3, 0, .8, 1, kep, s * Math.PI / 2); }
  if (o.cicek) for (const q of P) if (q[1] < 3) saksi(y, q[0], q[1] - .75, on + .25, .95, o.cicek);
  if (o.tente) { const n = 9, tw = w * .92; for (let i = 0; i < n; i++) y.kutu(tw / n, .09, 1.75, i % 2 ? '#fff8ec' : o.tente, -tw / 2 + tw / n * (i + .5), 2.95, on + .85, .33); for (let i = 0; i < n; i++) y.kutu(tw / n * .96, .28, .06, i % 2 ? '#fff8ec' : o.tente, -tw / 2 + tw / n * (i + .5), 2.55, on + 1.67); for (const s of [-1, 1]) y.silindir(.06, .06, 2.6, '#7b5334', s * tw * .47, 1.3, on + 1.6, 6); }
  return { y, cam, on, H };
}
function yazi(t, zem, renk, w = 512, h = 112) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.fillStyle = zem; g.fillRect(0, 0, w, h); g.strokeStyle = renk; g.lineWidth = 5; g.globalAlpha = .55; g.strokeRect(9, 9, w - 18, h - 18); g.globalAlpha = 1; g.fillStyle = renk; g.textAlign = 'center'; g.textBaseline = 'middle'; let p = 66; do { g.font = `700 ${p}px "Young Serif", Georgia, serif`; p -= 3; } while (g.measureText(t).width > w - 50); g.fillText(t, w / 2, h / 2 + 4);
  const x = new T.CanvasTexture(c); x.colorSpace = T.SRGBColorSpace; x.anisotropy = 4; return x;
}
function tabela(t, zem, renk, w = 3.4) { return new T.Mesh(new T.BoxGeometry(w, w * .22, .12), new T.MeshLambertMaterial({ map: yazi(t, zem, renk) })); }

LM.Dunya = class {
  constructor(kap) {
    const r = this.r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); this.kalite = Math.min(2, window.devicePixelRatio || 1); r.setPixelRatio(this.kalite);
    r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; kap.appendChild(r.domElement); this.kap = kap; this.el = r.domElement;
    const s = this.s = new T.Scene(); s.fog = new T.Fog('#bfe3ea', 90, 330); this.k = new T.PerspectiveCamera(38, 1, .5, 900);
    this.hem = new T.HemisphereLight('#dff3ff', '#b79f74', 2); s.add(this.hem); const g = this.gun = new T.DirectionalLight('#fff1d6', 3); g.castShadow = true; g.shadow.mapSize.set(2048, 2048); const q = g.shadow.camera; q.left = q.bottom = -52; q.right = q.top = 52; q.near = 10; q.far = 260; g.shadow.bias = -.0006; g.shadow.normalBias = .05; s.add(g, g.target);
    this.cam = { x: 0, z: 2, d: 74, a: .62, hx: 0, hz: 2, hd: 74, ha: .62, e: .72 }; this.bina = {}; this.kisi = {}; this.zaman = 0;
    this.gok(); this.ada(); this.yollar(); this.binalar(); this.doga(); this.iskele(); this.havaKur(); this.boyut(); this.girdi();
  }
  boyut() { const w = this.kap.clientWidth || 800, h = this.kap.clientHeight || 600; this.w = w; this.h = h; this.r.setSize(w, h); this.k.aspect = w / h; this.k.fov = w < h ? 50 : 38; this.k.updateProjectionMatrix(); }

  gok() {
    this.gokM = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { u: { value: new T.Color() }, a: { value: new T.Color() }, gd: { value: new T.Vector3() }, gr: { value: new T.Color() } }, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 u,a,gd,gr;varying vec3 p;void main(){vec3 n=normalize(p);float h=clamp(n.y*2.2,0.,1.);vec3 c=mix(a,u,pow(h,.6));float s=max(dot(n,gd),0.);c+=gr*(pow(s,350.)*1.6+pow(s,10.)*.22);gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}' });
    const m = this.gokAg = new T.Mesh(new T.SphereGeometry(600, 24, 16), this.gokM); m.renderOrder = -2; this.s.add(m);
    const p = []; for (let i = 0; i < 700; i++) { const a = R() * 6.28, h = Math.acos(R() * .96), r = 560; p.push(Math.cos(a) * Math.sin(h) * r, Math.cos(h) * r, Math.sin(a) * Math.sin(h) * r); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); this.yildiz = new T.Points(g, new T.PointsMaterial({ color: '#fff', size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false })); this.s.add(this.yildiz);
    /* deniz */
    const kd = []; for (let i = 0; i < 64; i++) kd.push(kiyi(i * 360 / 64)); const tx = new T.DataTexture(new Float32Array(kd.flatMap(v => [v, 0, 0, 1])), 64, 1, T.RGBAFormat, T.FloatType); tx.needsUpdate = true;
    this.denizM = new T.ShaderMaterial({ uniforms: { t: { value: 0 }, k: { value: tx }, derin: { value: new T.Color('#0f6f8c') }, sig: { value: new T.Color('#46c4bd') }, uf: { value: new T.Color() }, isik: { value: 1 }, dalga: { value: .25 }, gd: { value: new T.Vector3(0, 1, 0) }, gr: { value: new T.Color() } },
      vertexShader: 'uniform float t,dalga;varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);float r=length(q.xz);q.y+=(sin(q.x*.13+t*1.1)+sin(q.z*.17+t*.9))*dalga*smoothstep(50.,90.,r)*(1.-smoothstep(200.,320.,r));w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
      fragmentShader: `uniform float t,isik;uniform sampler2D k;uniform vec3 derin,sig,uf,gd,gr;varying vec3 w;
float kiyi(float a){float x=a/6.2831853*64.;float i=floor(x);return mix(texelFetch(k,ivec2(int(mod(i,64.)),0),0).r,texelFetch(k,ivec2(int(mod(i+1.,64.)),0),0).r,fract(x));}
float n(vec2 p){return sin(p.x*1.3+sin(p.y*.9+t*.6)*1.4)*sin(p.y*1.1+sin(p.x*.7-t*.5)*1.3);}
void main(){float r=length(w.xz),a=atan(w.z,w.x);if(a<0.)a+=6.2831853;float d=r-kiyi(a);vec3 c=mix(sig,derin,smoothstep(0.,26.,d+n(w.xz*.25)*2.5));
float s=n(w.xz*.55);c+=.035*smoothstep(.45,.5,s);c-=.02*smoothstep(-.5,-.55,s);
float f=smoothstep(.55,.0,abs(d-1.1-sin(t*.7+a*9.)*.7+n(w.xz*.8)*.45))+.55*smoothstep(.3,.0,abs(d-4.6-sin(t*.5+a*6.)*1.1+n(w.xz*.6)*.7));c=mix(c,vec3(1.),clamp(f,0.,1.)*.75*smoothstep(-3.,0.,d));
c*=isik;vec3 v=normalize(cameraPosition-w),nn=normalize(vec3(n(w.xz*.9)*.10,1.,n(w.zx*.8+3.)*.10)),hh=normalize(v+gd);c+=gr*pow(max(dot(nn,hh),0.),180.)*.9;
c=mix(c,uf,smoothstep(85.,320.,length(cameraPosition-w)));gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}` });
    const d = new T.Mesh(new T.CircleGeometry(520, 72, 0, 6.2832), this.denizM); const dg = new T.RingGeometry(20, 520, 72, 40); d.geometry = dg; d.rotation.x = -Math.PI / 2; d.position.y = -.62; this.s.add(d);
  }

  ada() {
    const N = 120, M = 46, p = [], c = [], V = (i, j) => { const a = i * 360 / N, k = kiyi(a) + 4, r = k * Math.pow(j / M, .8), x = Math.cos(rad(a)) * r, z = Math.sin(rad(a)) * r; return [x, yuk(x, z), z]; };
    const ren = (q) => { const [x, y, z] = q, r = Math.hypot(x, z), a = (Math.atan2(z, x) * 180 / Math.PI + 360) % 360, d = kiyi(a) - r, g = gur(x * 1.4, z * 1.4); if (d < 3.1 + g * .7) C.set('#f0d9a0'); else if (y > 8.6 + g) C.set('#a9a08e'); else if (y > 2.5) C.set(g > 0 ? '#6d9f4e' : '#5f9149'); else C.set(g > .25 ? '#93c05c' : g > -.3 ? '#86b755' : '#7bad50'); const o = 1 + (R() - .5) * .07; return [C.r * o, C.g * o, C.b * o]; };
    const uc = (a, b, d) => { const m = [(a[0] + b[0] + d[0]) / 3, (a[1] + b[1] + d[1]) / 3, (a[2] + b[2] + d[2]) / 3], q = ren(m); for (const v of [a, b, d]) { p.push(...v); c.push(...q); } };
    for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = V(i, j), b = V(i + 1, j), e = V(i + 1, j + 1), f = V(i, j + 1); if (j) uc(a, b, e); uc(a, e, f); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); const m = new T.Mesh(g, MAT); m.receiveShadow = true; m.castShadow = true; this.s.add(m);
  }

  yollar() {
    const p = [], c = [], tas = ['#d9c9a8', '#cfbe9d', '#e2d4b6', '#c7b594', '#d4c5ab'];
    const dort = (q, y, pl = tas) => { C.set(pl[Math.floor(R() * pl.length)]); const o = ar(.95, 1.04); for (const i of [0, 1, 2, 0, 2, 3]) { p.push(q[i][0], y, q[i][1]); c.push(C.r * o, C.g * o, C.b * o); } };
    const halka = (r0, r1, pl) => { const nb = Math.max(1, Math.round((r1 - r0) / .95)); for (let b = 0; b < nb; b++) { const a0 = r0 + (r1 - r0) * b / nb + .05, a1 = r0 + (r1 - r0) * (b + 1) / nb - .05, n = Math.round(a0 * 6.28 / 1.25) || 1, of = R(); for (let i = 0; i < n; i++) { const t0 = (i + of + .04) / n * 6.2832, t1 = (i + of + .96) / n * 6.2832; dort([[Math.cos(t0) * a0, Math.sin(t0) * a0], [Math.cos(t1) * a0, Math.sin(t1) * a0], [Math.cos(t1) * a1, Math.sin(t1) * a1], [Math.cos(t0) * a1, Math.sin(t0) * a1]].reverse(), .07, pl); } } };
    const serit = (x0, z0, x1, z1, w) => { const L = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / L, uz = (z1 - z0) / L, nb = Math.round(w / .9), n = Math.round(L / 1.15); for (let b = 0; b < nb; b++) for (let i = 0; i < n; i++) { const s0 = (b / nb - .5) * w + .05, s1 = ((b + 1) / nb - .5) * w - .05, k = b % 2 * .5, t0 = Math.min(L, (i + k + .04) / n * L), t1 = Math.min(L, (i + k + .96) / n * L), P = (t, s) => [x0 + ux * t - uz * s, z0 + uz * t + ux * s]; dort([P(t0, s0), P(t0, s1), P(t1, s1), P(t1, s0)], .06); } };
    halka(2.6, 11, ['#e9dcc0', '#dfd0b0', '#d3c19e', '#e4cfae', '#dcb99a']); halka(LM.R2 - 1.5, LM.R2 + 1.5);
    for (const a of LM.SOKAK) { const x = Math.cos(rad(a)), z = Math.sin(rad(a)); serit(x * 11, z * 11, x * 22.6, z * 22.6, a === 90 ? 3.6 : 2.7); }
    serit(0, 25.5, 0, 37, 3.6); { const x = Math.cos(rad(23)), z = Math.sin(rad(23)); serit(x * 25.5, z * 25.5, x * 35.5, z * 35.5, 2); }
    for (const k in Y) { const y = Y[k]; if (y.halka === 2 && !['iskele', 'fener'].includes(k)) { const o = y.ev !== undefined ? 2.6 : 3, x = y.x + y.dx * o, z = y.z + y.dz * o, r = LM.R2 + 1.5; serit(Math.cos(rad(y.a)) * r, Math.sin(rad(y.a)) * r, x, z, 1.8); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); const m = new T.Mesh(g, MAT2); m.receiveShadow = true; this.s.add(m);
  }

  koy(id, b, ek) {
    const y = Y[id], g = new T.Group(), m = b.y.ag(); g.add(m); const cm = new T.MeshBasicMaterial({ color: '#8fb9c9' }); if (b.cam.p.length) { const cg = new T.Mesh(b.cam.geo(), cm); g.add(cg); }
    g.position.set(y.x, 0, y.z); g.rotation.y = y.yon; this.s.add(g); if (ek) ek(g, b); this.bina[id] = { g, cm, m, H: b.H };
  }
  binalar() {
    const D = ['#f4e1c1', '#f7d6bf', '#dfe8dc', '#f6ecd8', '#cfe1e6', '#f2cdb8', '#e9dff0', '#fbe3a8'], K = ['#c8553d', '#b5483a', '#3d6b7d', '#7a4b6b', '#4f7a5b', '#d07a3c'], P = ['#3f7f86', '#b5483a', '#4f7a5b', '#6a5a8c', '#d08a3c'], F = ['#ef6f8a', '#f2b632', '#f5f0e6', '#9d7bd8'];
    const tab = (t, z, r, w, yy) => (g, b) => { const m = tabela(t, z, r, w); m.position.set(0, yy || b.H + .55, b.on + .32); g.add(m); };
    for (let i = 0; i < 12; i++) { const h = i % 4 === 1 ? 5.1 : 3.1, w = ar(4.3, 5.1); const o = { w, d: ar(3.9, 4.5), h, ch: ar(2, 2.7), duvar: D[i % 8], cati: K[(i * 5 + 1) % 6], kep: P[(i * 3) % 5], kapi: P[(i * 3 + 2) % 5], cicek: i % 2 ? F[i % 4] : 0, ahsap: i % 3 === 0 ? '#7b5334' : 0, pen: [[-w * .32, 1.75], [w * .32, 1.75]] }; if (h > 4) o.pen.push([-w * .28, 4.25], [w * .28, 4.25]); const b = bina(o);
      /* bahçe çiti ve posta kutusu */
      for (const s of [-1, 1]) { for (let j = 0; j < 5; j++) b.y.kutu(.12, .75, .12, '#fff6e3', s * (w / 2 + .9), .4, b.on + .3 + j * .75); b.y.kutu(.07, .1, 3.2, '#fff6e3', s * (w / 2 + .9), .55, b.on + 1.8); } b.y.kutu(.1, 1, .1, '#7b5334', 1.35, .5, b.on + 2.8); b.y.kutu(.42, .34, .6, K[i % 6], 1.35, 1.12, b.on + 2.8);
      for (let j = 0; j < 5; j++) b.y.kure(ar(.28, .45), j % 2 ? '#6ea24e' : '#5c9146', (j % 2 ? 1 : -1) * ar(1.2, w / 2), .3, b.on + .35, .9, 1, .1);
      this.koy('ev' + i, b); }
    let b = bina({ w: 6.4, d: 5, h: 3.5, ch: 2.6, duvar: '#f9dcb8', cati: '#c8553d', tente: '#e8795a', pen: [[-2, 1.7, 1.5, 1.2], [2, 1.7, 1.5, 1.2]], ahsap: '#7b5334' }); b.y.silindir(.55, .7, 2.6, '#a8674f', -1.9, 6, -.9, 10, .15); for (let i = 0; i < 9; i++) b.y.ekle(new T.CapsuleGeometry(.14, .3, 3, 7), i % 2 ? '#d9984f' : '#c47d38', -2.6 + (i % 5) * .32, 1.02 + (i > 4 ? .2 : 0), b.on + .75, 0, 0, 1.3); b.y.kutu(2.1, .9, .7, '#8a5a3c', -2, .5, b.on + .75); this.koy('firin', b, tab('Fırın', '#7c3f2a', '#ffe9c4'));
    b = bina({ w: 6.8, d: 5, h: 3.4, ch: 2.4, duvar: '#f3c9c4', cati: '#7a4b6b', tente: '#d9486a', pen: [[-2.2, 1.75, 1.4, 1.3], [2.2, 1.75, 1.4, 1.3]], cicek: '#ef6f8a', kapi: '#7a2f4b' }); for (const s of [-1, 1]) { const x = s * 2.6, z = b.on + 2.9; b.y.silindir(.62, .62, .08, '#fff6e3', x, .95, z, 12); b.y.silindir(.06, .1, .95, '#5a4a42', x, .47, z, 6); for (const t of [-1, 1]) { b.y.kutu(.5, .08, .5, '#3f8f8a', x + t * 1, .55, z); b.y.kutu(.08, .7, .5, '#3f8f8a', x + t * 1.24, .85, z); b.y.kutu(.07, .5, .07, '#3f8f8a', x + t * 1, .27, z); } b.y.silindir(.05, .05, 2.6, '#8a6a4c', x, 1.3, z, 6); b.y.ekle(new T.ConeGeometry(1.45, .6, 8), s > 0 ? '#f2b632' : '#d9486a', x, 2.75, z); } this.koy('kafe', b, tab('Kafe', '#4d1f35', '#ffd9df'));
    b = bina({ w: 6.2, d: 4.8, h: 3.3, ch: 2.4, duvar: '#d5e3c8', cati: '#4f7a5b', tente: '#4f7f4a', pen: [[-2, 1.7, 1.3, 1.2], [2, 1.7, 1.3, 1.2]] }); for (const [x, r] of [[-2.4, '#d94a3d'], [-1.5, '#f2a541'], [1.6, '#7fae45'], [2.5, '#f2cf4a']]) { b.y.kutu(.8, .5, .7, '#a87a4c', x, .45, b.on + .9, -.15); for (let i = 0; i < 8; i++) b.y.kure(.15, r, x - .25 + (i % 4) * .17, .78 + (i > 3 ? .05 : 0), b.on + .75 + (i > 3 ? .26 : 0), 1, 0, .2); } this.koy('bakkal', b, tab('Bakkal', '#2f4f33', '#f0f4d9'));
    b = bina({ w: 7.4, d: 5.4, h: 5.6, ch: 2.9, duvar: '#f6ead2', cati: '#3d5f80', ahsap: '#5f3f2a', kep: '#2f5d8c', pen: [[-2.5, 1.8], [2.5, 1.8], [-2.5, 4.3], [0, 4.3], [2.5, 4.3]], cicek: '#f2b632' }); b.y.silindir(.7, .7, 1.1, '#7b5334', 3, .6, b.on + .9, 12).silindir(.72, .72, .1, '#3c3c40', 3, .85, b.on + .9, 12); this.koy('han', b, tab('Han', '#25324a', '#ffe0a3', 3, 3.35));
    b = bina({ w: 5.8, d: 4.6, h: 3.2, ch: 2.6, duvar: '#fbf1e1', cati: '#5f8f6a', tente: '#8cc084', kep: '#5f8f6a', cicek: '#ef6f8a' }); for (let i = 0; i < 26; i++) { const x = (i % 2 ? 1 : -1) * ar(1.3, 3), z = b.on + ar(.5, 1.7); if (i < 8) b.y.silindir(.26, .2, .42, i % 2 ? '#c8704a' : '#6a8fa8', x, .25, z, 8); b.y.kure(ar(.14, .24), ['#ef6f8a', '#f2b632', '#9d7bd8', '#f5f0e6', '#e8504a'][i % 5], x, ar(.5, .85), z, 1, 0); } this.koy('cicekci', b, tab('Çiçekçi', '#2f5b43', '#ffe3ea'));
    b = bina({ w: 6.6, d: 5, h: 3.5, ch: 2.2, duvar: '#c9b08a', cati: '#6b5548', ahsap: '#5b3d28', kapi: '#8a5a3c', kx: -1.4, pen: [[1.8, 1.8, 1.8, 1.3]] }); for (let i = 0; i < 7; i++) b.y.kutu(.22, .22, 2.4, i % 2 ? '#c99a63' : '#b98a52', 2.9 + (i % 4) * .05, .25 + Math.floor(i / 3) * .24, b.on + 1.3 + (i % 3) * .26, 0, 1.57); b.y.kutu(1.6, .12, .8, '#a87a4c', .6, .95, b.on + 1.6); for (const q of [-.6, .6]) b.y.kutu(.12, .9, .6, '#7b5334', .6 + q, .45, b.on + 1.6); this.koy('atolye', b, tab('Atölye', '#4a3222', '#ffdca0'));
    /* belediye: saat kulesi */
    b = bina({ w: 8.6, d: 5.2, h: 5, ch: 2.3, duvar: '#f3e7d2', cati: '#3f7f86', kapi: '#274b56', baca: 0, pen: [[-3, 1.8], [-1.75, 1.8], [1.75, 1.8], [3, 1.8], [-3, 4], [-1.75, 4], [1.75, 4], [3, 4]] }); b.y.kutu(2.6, 10.4, 2.6, '#eadbc0', 0, 5.4, b.on - .6, 0, 0, 0, .03).kutu(3, .35, 3, '#fff6e3', 0, 8, b.on - .6).kutu(3, .35, 3, '#fff6e3', 0, 10.6, b.on - .6); b.y.ekle(new T.ConeGeometry(2.3, 3.4, 4), '#3f7f86', 0, 12.4, b.on - .6, 0, Math.PI / 4).silindir(.05, .05, 1.5, '#f2c14e', 0, 14.6, b.on - .6, 6).kure(.18, '#f2c14e', 0, 15.3, b.on - .6); b.y.kutu(1.9, 2.6, .18, '#fff6e3', 0, 1.6, b.on + .78).kutu(1.4, 2.3, .2, '#274b56', 0, 1.45, b.on + .82); for (let i = 0; i < 3; i++) b.y.kutu(3.4 - i * .4, .18, 1.6 - i * .4, '#cfc4b0', 0, .1 + i * .18, b.on + 1.3);
    this.koy('belediye', b, (g, q) => { const sa = new T.Group(); for (const [x, z, ry] of [[0, 1.33, 0], [1.33, 0, Math.PI / 2], [-1.33, 0, -Math.PI / 2], [0, -1.33, Math.PI]]) { const y = new Yapi(); y.ekle(new T.CylinderGeometry(.95, .95, .1, 24), '#274b56', 0, 0, 0, Math.PI / 2).ekle(new T.CylinderGeometry(.82, .82, .12, 24), '#fffaf0', 0, 0, .02, Math.PI / 2); for (let i = 0; i < 12; i++) y.kutu(.05, .14, .04, '#274b56', Math.sin(i / 12 * 6.283) * .68, Math.cos(i / 12 * 6.283) * .68, .1, 0, 0, -i / 12 * 6.283); const m = y.ag(); m.position.set(x, 9.3, q.on - .6 + z); m.rotation.y = ry; const ak = new T.Mesh(new T.BoxGeometry(.09, .5, .05).translate(0, .2, 0), new T.MeshLambertMaterial({ color: '#b5483a' })), ye = new T.Mesh(new T.BoxGeometry(.06, .68, .05).translate(0, .28, 0), new T.MeshLambertMaterial({ color: '#1f2f38' })); ak.position.z = ye.position.z = .13; m.add(ak, ye); sa.add(m); (this.ibre = this.ibre || []).push([ak, ye]); } g.add(sa); tab('Belediye', '#274b56', '#fff3d6', 3.6, 3.35)(g, { on: q.on + .55, H: 0 }); });
    b = bina({ w: 7.2, d: 5, h: 4, ch: 2, duvar: '#e6ddf0', cati: '#5c4a86', kapi: '#4a3d66', baca: 0, pen: [[-2.5, 2, .9, 1.7], [2.5, 2, .9, 1.7]] }); for (const x of [-3.2, -1.3, 1.3, 3.2]) b.y.silindir(.2, .24, 3.6, '#fff8ec', x, 2, b.on + .9, 10); b.y.kutu(7.4, .4, 1.6, '#fff8ec', 0, 3.95, b.on + .6); this.koy('kutuphane', b, tab('Kütüphane', '#3b2f5c', '#f3e6ff', 3.6, 4.65));
    b = bina({ w: 6, d: 4.8, h: 3.4, ch: 2, duvar: '#f6f8f6', cati: '#2d7d90', kapi: '#2d7d90', kep: '#2d7d90' }); b.y.kutu(1.1, .34, .12, '#3da17a', 0, 4.55, b.on + .1).kutu(.34, 1.1, .12, '#3da17a', 0, 4.55, b.on + .1); this.koy('klinik', b, tab('Klinik', '#1f5866', '#e9fbff', 2.6, 3.15));
    b = bina({ w: 5.4, d: 4.6, h: 3.5, ch: 2.2, duvar: '#efe6cf', cati: '#54483e', kapi: '#2b2622', ahsap: '#54483e', pen: [[-1.8, 1.8, 1, 1.3], [1.8, 1.8, 1, 1.3]] }); b.y.kutu(1.3, 1.5, .5, '#b5483a', 1.9, .78, b.on + .9); for (let i = 0; i < 6; i++) b.y.kutu(.34, .4, .04, '#fffaf0', 1.5 + (i % 3) * .4, .9 + (i > 2 ? .42 : 0), b.on + 1.17); this.koy('gazete', b, tab('Gazete', '#2b2622', '#fff3d6'));
    b = bina({ w: 5.4, d: 4.6, h: 3.4, ch: 2.3, duvar: '#cdbfae', cati: '#7d756c', kapi: '#6d5f52' }); this.koy('bos', b, (g, q) => { const t = new Yapi(); for (const s of [-1, 1]) for (const a of [.35, -.3]) t.kutu(1.5, .18, .08, '#8a6a4c', s * 1.68, 1.75, q.on + .22, 0, 0, a); t.kutu(1.7, .2, .08, '#8a6a4c', 0, 1.5, q.on + .25, 0, 0, .4); const th = t.ag(); g.add(th); this.tahta = th; const m = tabela('Boş', '#8a7c6c', '#f3ead8'); m.position.set(0, q.H + .5, q.on + .32); g.add(m); this.bosTab = m; });
    /* kapalı levhaları */
    for (const k in this.bina) if (Y[k].dukkan && k !== 'bos') { const m = tabela('Kapalı', '#b5483a', '#fff6e3', 2); m.position.set(0, 1.6, 3.1 + (k === 'han' ? .2 : 0)); m.rotation.z = -.12; m.visible = false; this.bina[k].g.add(m); this.bina[k].kapali = m; const h = new Yapi(); h.kutu(2.4, .1, 2, '#3b3230', -1.2, 5.6, .9, .1, 0, .75).kutu(.2, .2, 2.4, '#8a6a4c', -1.5, 5.5, .9, .5, 0, .7).kutu(1.8, .12, .3, '#8a6a4c', 1.4, .4, 4, 0, .5, .2).kutu(1.3, .12, .3, '#8a6a4c', -2, .35, 3.9, 0, -.7, -.1); const hm = h.ag(MAT2); hm.visible = false; this.bina[k].g.add(hm); this.bina[k].hasar = hm; }
    /* fener */
    { const y = new Yapi(), f = Y.fener; y.silindir(3, 3.5, 1, '#9a9488', 0, .3, 0, 12, .12); for (let i = 0; i < 6; i++) { const r0 = 1.75 - i * .13, r1 = 1.75 - (i + 1) * .13; y.silindir(r1, r0, 1.9, i % 2 ? '#d8463a' : '#fff8ec', 0, 1.7 + i * 1.9, 0, 16); } y.silindir(1.55, 1.3, .35, '#33405a', 0, 12.8, 0, 16).silindir(1.1, 1.3, 1, '#d8463a', 0, 15.3, 0, 12).kure(.25, '#f2c14e', 0, 16, 0); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; y.silindir(.05, .05, 1.9, '#33405a', Math.cos(a) * .85, 13.9, Math.sin(a) * .85, 5); y.silindir(.04, .04, .7, '#33405a', Math.cos(a) * 1.45, 13.3, Math.sin(a) * 1.45, 5); } y.kutu(1.1, 1.9, .3, '#33405a', 0, 1.7, 1.72);
      const g = new T.Group(); g.add(y.ag()); g.position.set(f.x, 0, f.z); g.rotation.y = f.yon; this.s.add(g); const lm = this.fenerL = new T.Mesh(new T.SphereGeometry(.55, 12, 10), new T.MeshBasicMaterial({ color: '#fff2b0' })); lm.position.y = 13.9; g.add(lm); const hz = this.huzme = new T.Group(); const hm = this.huzM = new T.MeshBasicMaterial({ color: '#fff0b8', transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false }); for (const s of [0, Math.PI]) { const c = new T.Mesh(new T.CylinderGeometry(3, .3, 62, 14, 1, true).translate(0, 31, 0), hm); c.rotation.set(Math.PI / 2 + .05, 0, 0); const w = new T.Group(); w.rotation.y = s; w.add(c); hz.add(w); } hz.position.y = 13.9; g.add(hz); }
  }

  agacYap(y, x, z, h, tip) {
    const b = yuk(x, z); if (tip) { y.silindir(.14, .2, 1, '#7a5638', x, b + .4, z, 5); const r = ['#3f7a4e', '#4a8a55', '#37704a'][Math.floor(R() * 3)]; for (let i = 0; i < 3; i++) y.ekle(new T.ConeGeometry(1.35 - i * .33, 1.7, 7), r, x, b + 1.5 + i * .95, z, 0, R() * 3, 0, h, h, h, .09); }
    else { y.silindir(.16, .25, 1.7 * h, '#7a5638', x, b + .8 * h, z, 6); const r = ['#6fa84a', '#82b54f', '#5d9a4d', '#9abf52', '#e0a13e'][Math.floor(R() * 4.35)]; y.kure(1.25 * h, r, x, b + 2.4 * h, z, .95, 1, .1).kure(.85 * h, r, x + .75 * h, b + 2 * h, z + .2, .9, 1, .1).kure(.8 * h, r, x - .6 * h, b + 2.1 * h, z - .35, .9, 1, .1); }
  }
  doga() {
    const y = new Yapi(), dolu = (x, z, m) => { const r = Math.hypot(x, z), a = (Math.atan2(z, x) * 180 / Math.PI + 360) % 360; if (kiyi(a) - r < 4.2) return 1; if (r < 12 || Math.abs(r - LM.R2) < 2.8) return 1; if (Math.abs(x) < 3.4 && z > 0) return 1; for (const s of LM.SOKAK) if (aciFark(a, s) < 200 / r / 3.2 && r < 24) return 1; if (aciFark(a, 23) < 7 && r > 24) return 1; for (const k in Y) if (!['meydan', 'iskele'].includes(k) && Math.hypot(Y[k].x + Y[k].dx * 1.4 - x, Y[k].z + Y[k].dz * 1.4 - z) < (k === 'park' ? 6.6 : 5.2) + m) return 1; return 0; };
    let n = 0; for (let i = 0; i < 1500 && n < 105; i++) { const a = R() * 360, r = ar(33, kiyi(a) - 4), x = Math.cos(rad(a)) * r, z = Math.sin(rad(a)) * r; if (dolu(x, z, 0) || yuk(x, z) > 8.5) continue; this.agacYap(y, x, z, ar(.8, 1.25), yuk(x, z) > 1.5 || R() < .25); n++; }
    n = 0; for (let i = 0; i < 900 && n < 20; i++) { const a = R() * 360, r = ar(13, 21), x = Math.cos(rad(a)) * r, z = Math.sin(rad(a)) * r; if (dolu(x, z, -.5)) continue; this.agacYap(y, x, z, ar(.65, .9), 0); n++; }
    for (let i = 0; i < 260; i++) { const a = R() * 360, r = ar(12, kiyi(a) - 3), x = Math.cos(rad(a)) * r, z = Math.sin(rad(a)) * r; if (dolu(x, z, -1.6)) continue; if (i % 4 === 0) y.kure(ar(.25, .5), '#9d978a', x, yuk(x, z) + .05, z, .7, 0, .12); else y.kure(ar(.1, .17), ['#ffffff', '#f2b632', '#ef6f8a', '#9d7bd8'][i % 4], x, yuk(x, z) + .14, z, 1, 0); }
    for (let i = 0; i < 34; i++) { const a = R() * 360, r = kiyi(a) + ar(-1.4, .8); if (aciFark(a, 90) < 12) continue; y.kure(ar(.4, 1.1), '#8d877c', Math.cos(rad(a)) * r, -.5, Math.sin(rad(a)) * r, .7, 0, .15); }
    /* yanık değirmen */
    { const x = -13, z = -49, b = yuk(x, z); y.silindir(1.7, 2.3, 5.5, '#8e8378', x, b + 2.4, z, 9, .25).silindir(1.75, 1.75, .5, '#2e2a29', x, b + 5.2, z, 9); for (let i = 0; i < 3; i++) y.kutu(.25, 4.2, .12, '#3a3230', x + Math.sin(i * 1.7) * 1.4, b + 5 + Math.cos(i * 1.7) * 1.4, z + 2.4, 0, 0, -i * 1.7); }
    this.s.add(y.ag());
    /* meydan: havuz */
    const h = new Yapi(); h.silindir(2.5, 2.6, .55, '#d8cbb2', 0, .3, 0, 20, .06).silindir(.35, .5, 1.7, '#d8cbb2', 0, 1, 0, 10).silindir(1.05, .4, .3, '#d8cbb2', 0, 1.85, 0, 14).kure(.25, '#3f7f86', 0, 2.3, 0); for (let i = 0; i < 4; i++) { const a = i * 1.57 + .78, x = Math.cos(a) * 7.9, z = Math.sin(a) * 7.9; h.kutu(1.9, .12, .6, '#a87a4c', x, .55, z, 0, -a + 1.57).kutu(1.9, .5, .1, '#a87a4c', x + Math.cos(a) * .28, .9, z + Math.sin(a) * .28, 0, -a + 1.57).kutu(1.6, .5, .4, '#5a4a42', x, .25, z, 0, -a + 1.57); } this.s.add(h.ag()); const su = new T.Mesh(new T.CylinderGeometry(2.25, 2.25, .1, 20), new T.MeshLambertMaterial({ color: '#63cfd6' })); su.position.y = .56; const s2 = new T.Mesh(new T.CylinderGeometry(.9, .9, .08, 14), su.material); s2.position.y = 2; this.s.add(su, s2);
    /* park */
    const pk = Y.park, q = new Yapi(); q.silindir(2.7, 2.9, .2, '#bdb3a3', 0, .05, 0, 16, .1); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + .5; q.silindir(.11, .11, 2.7, '#fff6e3', Math.cos(a) * 1.5, 1.5, Math.sin(a) * 1.5, 6); } q.silindir(1.75, 1.75, .18, '#e9dcc0', 0, .22, 0, 6).ekle(new T.ConeGeometry(2.35, 1.3, 6), '#c8553d', 0, 3.45, 0); for (let i = 0; i < 4; i++) { const a = i * 1.57 + .2; this.agacYap(q, Math.cos(a) * 5.9, Math.sin(a) * 5.9, .8, 0); } const pm = q.ag(); pm.position.set(pk.x, 0, pk.z); this.s.add(pm);
    const cb = new Yapi(); for (let i = 0; i < 190; i++) { const a = R() * 6.283, r = ar(3.1, 6.3); cb.kure(ar(.14, .26), ['#ef6f8a', '#f2b632', '#9d7bd8', '#ffffff', '#e8504a', '#6ea24e'][i % 6], Math.cos(a) * r, ar(.15, .4), Math.sin(a) * r, 1, 0); } this.bahce = cb.ag(); this.bahce.position.copy(pm.position); this.bahce.visible = false; this.s.add(this.bahce);
    /* sokak lambaları */
    const L = new Yapi(), lam = []; const kon = (x, z) => { L.silindir(.07, .12, 3, '#33405a', x, 1.5, z, 6).silindir(.3, .16, .12, '#33405a', x, 3.1, z, 6).ekle(new T.ConeGeometry(.36, .3, 6), '#33405a', x, 3.8, z); lam.push([x, 3.4, z]); };
    for (let i = 0; i < 8; i++) { const a = rad(i * 45 + 22.5); if (i !== 9) kon(Math.cos(a) * 11.4 + Math.sin(a) * 1.9, Math.sin(a) * 11.4 - Math.cos(a) * 1.9); } for (let i = 0; i < 12; i++) { const a = rad(i * 30 + 9); kon(Math.cos(a) * 21.9, Math.sin(a) * 21.9); } kon(2.2, 30); kon(-2.2, 34); kon(1.9, 41); kon(-1.9, 47); this.s.add(L.ag());
    this.lamM = new T.MeshBasicMaterial({ color: '#d8e4e6' }); const ig = new T.InstancedMesh(new T.IcosahedronGeometry(.24, 1), this.lamM, lam.length); lam.forEach((p, i) => ig.setMatrixAt(i, new T.Matrix4().makeTranslation(...p))); this.s.add(ig);
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,214,140,.9)'); gr.addColorStop(.3, 'rgba(255,190,100,.35)'); gr.addColorStop(1, 'rgba(255,170,80,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); const tx = this.parTx = new T.CanvasTexture(c); const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.Float32BufferAttribute(lam.flat(), 3)); this.parM = new T.PointsMaterial({ map: tx, size: 7, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, fog: false }); this.s.add(new T.Points(pg, this.parM));
    /* yerdeki ışık lekeleri */
    this.lekeM = new T.MeshBasicMaterial({ map: tx, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending }); const lg = new T.InstancedMesh(new T.PlaneGeometry(9, 9).rotateX(-Math.PI / 2), this.lekeM, lam.length); lam.forEach((p, i) => lg.setMatrixAt(i, new T.Matrix4().makeTranslation(p[0], .11 + i * .001, p[2]))); this.s.add(lg);
    this.nokta = [[0, 4.5, 0], [11, 4, 11], [-11, 4, -11], [12, 4, -11]].map(p => { const l = new T.PointLight('#ffb765', 0, 26, 1.6); l.position.set(...p); this.s.add(l); return l; });
    /* şenlik fenerleri */
    const sg = this.senlik = new T.Group(), sp = []; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, b = a + .785; for (let j = 0; j <= 9; j++) { const t = j / 9, x = lerp(Math.cos(a), 0, t) * 11.4, z = lerp(Math.sin(a), 0, t) * 11.4; sp.push([x, lerp(4, 6.6, t) - Math.sin(t * 3.14) * 1.1, z]); } } const rk = ['#ffcf5c', '#ff8a7a', '#8fe0c8', '#fff3c9', '#c9a2ff']; const si = new T.InstancedMesh(new T.IcosahedronGeometry(.2, 1), new T.MeshBasicMaterial({ color: '#fff' }), sp.length); sp.forEach((p, i) => { si.setMatrixAt(i, new T.Matrix4().makeTranslation(...p)); si.setColorAt(i, new T.Color(rk[i % 5])); }); sg.add(si); const dr = new Yapi(); dr.silindir(.1, .14, 6.8, '#7b5334', 0, 3.4, 0, 6); sg.add(dr.ag()); const sp2 = new T.BufferGeometry(); sp2.setAttribute('position', new T.Float32BufferAttribute(sp.flat(), 3)); sg.add(new T.Points(sp2, new T.PointsMaterial({ map: tx, size: 3.4, transparent: true, opacity: .7, depthWrite: false, blending: T.AdditiveBlending, fog: false }))); sg.visible = false; this.s.add(sg);
  }
  tekneYap(renk, yelken, b = 1) { const y = new Yapi(); const g = new T.CylinderGeometry(1, .62, .8, 10, 1).scale(1, 1, 2.2); y.ekle(g, renk, 0, .1, 0).ekle(new T.CylinderGeometry(1.03, 1.03, .12, 10).scale(1, 1, 2.2), '#fff6e3', 0, .5, 0); if (yelken) { y.silindir(.07, .09, 4.4, '#7b5334', 0, 2.5, .2, 6); const t = new T.BufferGeometry(); t.setAttribute('position', new T.Float32BufferAttribute([0, 1, .1, 0, 4.5, .15, 0, 1, -2, 0, 1.1, .4, 0, 1.1, 1.9, 0, 4.1, .35], 3)); y.ekle(t, yelken); } const m = y.ag(MAT2); m.scale.setScalar(b); return m; }
  iskele() {
    const y = new Yapi(); for (let i = 0; i < 27; i++) y.kutu(4, .16, .5, i % 2 ? '#b98a5a' : '#a87a4c', 0, .1, 36.2 + i * .55, 0, ar(-.02, .02), 0, .08); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) y.silindir(.16, .18, 2.6, '#6b4c34', s * 1.95, -.3, 36.8 + i * 2.7, 7); for (const [x, z] of [[1.4, 50], [1.5, 49.2], [-1.5, 38.5]]) y.kutu(.7, .6, .6, '#c99a63', x, .5, z, 0, ar(0, 1)); this.s.add(y.ag());
    this.tekne = [[3.6, 41, '#3f8f8a', 0], [-3.7, 45, '#d9603f', 0], [-6.5, 52, '#f2b632', '#fff3d6']].map(([x, z, r, ye], i) => { const m = this.tekneYap(r, ye, i === 2 ? 1.3 : .9); m.position.set(x, -.35, z); m.rotation.y = i * .2; this.s.add(m); return m; });
    this.ozel = ['#7a5ca8', '#2f5d8c', '#c8553d'].map((r, i) => { const m = this.tekneYap(r, ['#ffe1e6', '#d9f0ff', '#fff'][i], 1.6); m.visible = false; this.s.add(m); return m; });
    const v = new Yapi(); v.ekle(new T.CylinderGeometry(2.3, 1.6, 1.8, 12).scale(1, 1, 2.7), '#24405e', 0, .4, 0).ekle(new T.CylinderGeometry(2.33, 2.33, .25, 12).scale(1, 1, 2.7), '#d8463a', 0, 1.2, 0).kutu(2.8, 1.5, 5.4, '#fff8ec', 0, 2.1, -.4).kutu(2, 1.2, 2, '#fff8ec', 0, 3.4, .8).silindir(.45, .5, 2.1, '#d8463a', 0, 4, -1.6, 12).silindir(.47, .47, .4, '#1f2f38', 0, 4.9, -1.6, 12); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) v.kutu(.06, .5, .6, '#4f86a0', s * 1.42, 2.3, -2.4 + i); this.vapur = v.ag(); this.vapur.visible = false; this.s.add(this.vapur);
  }
  havaKur() {
    const n = 46, g = new T.IcosahedronGeometry(1, 2); this.bulM = new T.MeshLambertMaterial({ color: '#ffffff', transparent: true, opacity: .94 }); this.bul = new T.InstancedMesh(g, this.bulM, n * 1); this.bulP = []; for (let i = 0; i < n; i++) { const k = Math.floor(i / 5); if (i % 5 === 0) { const a = k * 1.1 + R(), r = ar(95, 190); this.bc = [Math.cos(a) * r, ar(34, 52), Math.sin(a) * r]; } this.bulP.push([this.bc[0] + ar(-9, 9), this.bc[1] + ar(-1.5, 2), this.bc[2] + ar(-5, 5), ar(4, 8)]); } this.s.add(this.bul);
    const p = [], N = 1500; for (let i = 0; i < N; i++) { const x = ar(-60, 60), y = ar(0, 46), z = ar(-60, 60); p.push(x, y, z, x + .12, y + 1.5, z); } const yg = new T.BufferGeometry(); yg.setAttribute('position', new T.Float32BufferAttribute(p, 3)); this.yag = new T.LineSegments(yg, new T.LineBasicMaterial({ color: '#cfe6ee', transparent: true, opacity: .45 })); this.yag.visible = false; this.yag.frustumCulled = false; this.s.add(this.yag);
    /* martılar */
    this.marti = []; for (let i = 0; i < 7; i++) { const g = new T.Group(), y = new Yapi(); y.ekle(new T.ConeGeometry(.16, .9, 5), '#fff', 0, 0, 0, Math.PI / 2); g.add(y.ag(MAT, 0)); const kn = [-1, 1].map(s => { const t = new T.BufferGeometry(); t.setAttribute('position', new T.Float32BufferAttribute([0, 0, .25, s * 1.3, .1, -.1, 0, 0, -.25], 3)); t.computeVertexNormals(); const m = new T.Mesh(t, new T.MeshLambertMaterial({ color: '#fdfdfd', side: T.DoubleSide })); g.add(m); return m; }); this.s.add(g); this.marti.push({ g, kn, r: ar(18, 52), h: ar(11, 22), v: ar(.1, .2), f: R() * 6 }); }
    /* duman */
    this.dum = new T.InstancedMesh(new T.IcosahedronGeometry(.4, 1), new T.MeshLambertMaterial({ color: '#f2efe9', transparent: true, opacity: .42, depthWrite: false }), 60); this.dum.frustumCulled = false; this.s.add(this.dum);
  }

  /* ---------- kişi modeli ---------- */
  static model(G, c) {
    const g = new T.Group(), kadin = c === 'k', yb = () => new Yapi();
    const gv = yb(); if (kadin) { gv.ekle(new T.CylinderGeometry(.27, .56, 1.0, 12), G.alt, 0, .82, 0).ekle(new T.CylinderGeometry(.25, .33, .75, 12), G.ust, 0, 1.42, 0); } else { gv.ekle(new T.CylinderGeometry(.33, .36, .95, 12), G.ust, 0, 1.33, 0).ekle(new T.CylinderGeometry(.35, .33, .3, 12), G.alt, 0, .82, 0).ekle(new T.CylinderGeometry(.365, .365, .09, 12), '#3b2a20', 0, .95, 0); }
    gv.kure(.3, G.ust, 0, 1.76, 0, .55, 2); gv.silindir(.12, .14, .22, G.ten, 0, 1.92, 0, 8); if (G.onluk) gv.ekle(new T.CylinderGeometry(.36, kadin ? .5 : .39, .95, 12, 1, true, -.75, 1.5), G.onluk, 0, 1.1, .03); g.add(gv.ag(G.onluk ? MAT2 : MAT));
    const uz = (x, y, f) => { const u = new T.Group(); u.position.set(x, y, 0); const k = yb(); f(k); u.add(k.ag()); g.add(u); return u; };
    const bacak = [-1, 1].map(s => uz(s * .17, .75, k => k.ekle(new T.CapsuleGeometry(.115, .42, 3, 8), kadin ? G.ten : G.alt, 0, -.3, 0).ekle(new T.BoxGeometry(.24, .16, .4), '#3b2a20', 0, -.66, .06)));
    const kol = [-1, 1].map(s => uz(s * .4, 1.72, k => k.ekle(new T.CapsuleGeometry(.1, .42, 3, 8), G.ust, s * .03, -.26, 0).kure(.12, G.ten, s * .04, -.6, 0, 1, 2)));
    const b = new T.Group(); b.position.y = 2.38; const k = yb(), H = G.sac; k.ekle(new T.SphereGeometry(.44, 18, 14), G.ten, 0, 0, 0, 0, 0, 0, 1, 1.05, .98); for (const s of [-1, 1]) k.ekle(new T.SphereGeometry(.09, 8, 6), G.ten, s * .43, -.02, 0);
    for (const s of [-1, 1]) { k.ekle(new T.SphereGeometry(.062, 8, 8), '#2a2224', s * .16, .02, .4, 0, 0, 0, 1, 1.35, .6).ekle(new T.SphereGeometry(.02, 5, 4), '#ffffff', s * .16 + .02, .06, .44); k.kutu(.15, .035, .04, H === '#e6e2da' || H === '#9a9a9a' ? '#8a8580' : H, s * .16, .17, .41, 0, 0, s * -.12); k.ekle(new T.SphereGeometry(.07, 8, 6), '#ef8f7f', s * .27, -.11, .33, 0, 0, 0, 1, .7, .45); }
    k.ekle(new T.SphereGeometry(.06, 8, 6), C.set(G.ten).offsetHSL(0, .05, -.06).getHex(), 0, -.06, .45); k.ekle(new T.TorusGeometry(.085, .018, 5, 10, Math.PI), '#9c3f3a', 0, -.17, .405, 0, 0, Math.PI);
    const ust = (a = .47) => k.ekle(new T.SphereGeometry(a, 18, 12, 0, 6.283, 0, 1.45), H, 0, .05, -.05, -.32, 0, 0);
    if (G.stil === 'kel') k.ekle(new T.SphereGeometry(.45, 16, 8, 0, 6.283, 1.25, .6), H, 0, .02, -.05, -.25, 0, 0); else ust();
    if (G.stil === 'topuz') k.ekle(new T.SphereGeometry(.23, 12, 10), H, 0, .46, -.24); if (G.stil === 'uzun') k.ekle(new T.CapsuleGeometry(.36, .55, 4, 12), H, 0, -.32, -.2, .08, 0, 0, 1.08, 1, .62); if (G.stil === 'kut') { k.ekle(new T.SphereGeometry(.49, 16, 12, 0, 6.283, 0, 2.05), H, 0, -.02, -.11, -.3, 0, 0); k.kutu(.56, .13, .1, H, 0, .27, .36, -.3); } if (G.stil === 'kabarik') for (let i = 0; i < 15; i++) { const a = i / 15 * 6.283 * 2, h = (i % 5) / 5; k.kure(.2, H, Math.cos(a) * .39, .12 + h * .42, Math.sin(a) * .34 - .1, 1, 1); } if (G.stil === 'dalga') for (let i = 0; i < 6; i++) k.kure(.17, H, -.32 + i * .13, .36 + Math.sin(i) * .05, .24 - Math.abs(i - 2.5) * .05, .8, 1);
    if (G.sakal) { k.ekle(new T.SphereGeometry(.4, 14, 10, 0, 6.283, 1.75, 1.2), G.sakal, 0, .02, .07).kutu(.26, .06, .08, G.sakal, 0, -.12, .44); }
    if (G.gozluk) for (const s of [-1, 1]) k.ekle(new T.TorusGeometry(.115, .02, 5, 14), '#2a2224', s * .16, .02, .45).kutu(.1, .025, .02, '#2a2224', 0, .03, .46);
    if (G.sapka === 'hasir') k.silindir(.78, .8, .05, '#e9c987', 0, .3, -.03, 18).silindir(.38, .45, .3, '#e9c987', 0, .45, -.03, 14).silindir(.455, .46, .09, '#d9486a', 0, .36, -.03, 14); if (G.sapka === 'kasket') k.ekle(new T.SphereGeometry(.52, 14, 8, 0, 6.283, 0, 1.35), '#6b5b4b', 0, .14, -.03, 0, 0, 0, 1, .7, 1).kutu(.52, .05, .3, '#54483e', 0, .25, .48, .18); if (G.sapka === 'bere') k.ekle(new T.SphereGeometry(.5, 14, 8, 0, 6.283, 0, 1.4), '#c8553d', 0, .13, -.05).silindir(.5, .5, .13, '#a8432f', 0, .19, -.05, 16).kure(.1, '#fff6e3', 0, .66, -.05); if (G.sapka === 'silindir') k.silindir(.62, .62, .05, '#1d1d22', 0, .33, -.03, 18).silindir(.42, .4, .62, '#1d1d22', 0, .64, -.03, 16).silindir(.415, .415, .1, '#d8463a', 0, .41, -.03, 16);
    b.add(k.ag(MAT2)); g.add(b); g.userData = { bacak, kol, bas: b }; return g;
  }
  static portreler(l) {
    const r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(200, 200); const s = new T.Scene(), k = new T.PerspectiveCamera(24, 1, .1, 20); k.position.set(.7, 2.55, 4.1); k.lookAt(0, 2.22, 0); s.add(new T.HemisphereLight('#ffffff', '#d9b99a', 2.3)); const d = new T.DirectionalLight('#fff0d8', 2.4); d.position.set(-2, 4, 4); s.add(d); const o = {};
    l.forEach(x => { const m = LM.Dunya.model(x.g, x.c); s.add(m); r.render(s, k); o[x.ad] = r.domElement.toDataURL('image/png'); s.remove(m); }); r.dispose(); r.forceContextLoss(); return o;
  }

  /* ---------- her kare ---------- */
  icerde(p, koyu) { if (p.yol) return false; const ev = p.yer.startsWith('ev'); return p.ey.tip === 'uyu' || ev && (koyu || ['surat', 'ye', 'evde'].includes(p.ey.tip)) && !(p.ey.tip === 'sir') || this.firt && !Y[p.yer].acik; }
  ciz(sim, dt, kesir, hiz) {
    const d = sim.d, t = (d.t % 1440 + kesir) / 60, K = this.cam; this.zaman += dt; const z = this.zaman; this.firt = d.hava === 'firtina';
    /* güneş ve renkler */
    const A = [[0, '#0d1a3a', '#24385e', .32, '#9db8ff', .9], [4.6, '#14234a', '#3b4a74', .36, '#a9bcff', .9], [5.8, '#5a78ad', '#f6b48f', .95, '#ffb98a', 1.6], [7.5, '#5fb0dc', '#fbe3c2', 1.75, '#ffe2b5', 2.7], [11, '#4aa8de', '#cfeaf0', 2.1, '#fff4dd', 3.1], [16, '#53a7d8', '#e3ecdf', 2, '#ffedc9', 3], [18.3, '#5a7fb4', '#ffbf86', 1.5, '#ffb070', 2.6], [19.6, '#3b4a86', '#f08a72', .85, '#ff8f6b', 1.4], [20.8, '#18254f', '#4d4f80', .42, '#a9b4ff', .8], [24, '#0d1a3a', '#24385e', .32, '#9db8ff', .9]];
    let i = 0; while (A[i + 1][0] < t) i++; const q = (t - A[i][0]) / (A[i + 1][0] - A[i][0]), mx = n => new T.Color(A[i][n]).lerp(new T.Color(A[i + 1][n]), q), ust = mx(1), alt = mx(2), gr = mx(4); let hi = lerp(A[i][3], A[i + 1][3], q), gi = lerp(A[i][5], A[i + 1][5], q);
    const kap = { gunes: 0, bulut: .35, sis: .5, yagmur: .7, firtina: 1 }[d.hava]; this.kap2 = lerp(this.kap2 ?? kap, kap, Math.min(1, dt * 1.3)); const k2 = this.kap2; const par = Math.max(.14, kis(hi / 2, 0, 1)); const gri = new T.Color('#8b9aa3').multiplyScalar(par), gri2 = new T.Color('#4b5965').multiplyScalar(par); ust.lerp(k2 > .8 ? gri2 : gri, k2 * .8); alt.lerp(k2 > .8 ? gri2 : gri, k2 * .7); gi *= 1 - k2 * .72; hi *= 1 - k2 * (d.hava === 'firtina' ? .5 : .22);
    const koyu = this.koyu = kis(1 - (hi - .45) / .8, 0, 1); if (this.firt && Math.random() < dt * .35) this.simsek = .22; if (this.simsek > 0) { this.simsek -= dt; if (Math.random() < .6) { hi += 1.3; alt.lerp(new T.Color('#e9f2ff'), .3); } }
    const gec = t < 5.3 || t > 20.2, aci = gec ? ((t > 12 ? t - 20.2 : t + 3.8) / 9.1) * Math.PI : ((t - 5.3) / 14.9) * Math.PI, yn = new T.Vector3(Math.cos(aci) * .9, Math.max(.16, Math.sin(aci)), .55).normalize();
    this.gun.position.copy(yn).multiplyScalar(120); this.gun.color.copy(gr); this.gun.intensity = gi; this.hem.intensity = hi; this.hem.color.copy(ust).lerp(new T.Color('#fff'), .55); this.gokM.uniforms.u.value.copy(ust); this.gokM.uniforms.a.value.copy(alt); this.gokM.uniforms.gd.value.copy(yn); this.gokM.uniforms.gr.value.copy(gr).multiplyScalar(1 - k2); this.s.fog.color.copy(alt); this.s.fog.near = lerp(95, d.hava === 'sis' ? 30 : 60, k2); this.s.fog.far = lerp(340, d.hava === 'sis' ? 160 : 230, k2); this.yildiz.material.opacity = (1 - k2) * kis((.75 - hi) * 2.2, 0, 1);
    const D = this.denizM.uniforms; D.t.value = z; D.uf.value.copy(alt); D.isik.value = kis(hi / 1.95, .17, 1.05); D.dalga.value = this.firt ? .9 : .22; D.gd.value.copy(yn); D.gr.value.copy(gr).multiplyScalar((1 - k2) * .8);
    this.lamM.color.set(koyu > .35 ? '#ffe0a0' : '#d8e4e6'); this.parM.opacity = koyu * .85; this.lekeM.opacity = koyu * .42; this.nokta.forEach((l, n) => l.intensity = koyu * (n ? 30 : 55)); this.huzM.opacity = Math.max(0, koyu - .2) * .05; this.huzme.rotation.y = z * .45; this.huzme.visible = koyu > .25;
    if (this.ibre) this.ibre.forEach(([a, b]) => { a.rotation.z = -t / 12 * 6.283; b.rotation.z = -(t % 1) * 6.283; });
    /* bina ışıkları ve durumları */
    const ic = {}; for (const p of d.kisi) if (!p.gitti && !p.yol && p.ey.tip !== 'uyu') ic[p.yer] = 1;
    for (const id in this.bina) { const b = this.bina[id], y = d.yer[id], yan = koyu > .3 && (ic[id] || id === 'han' && t > 18 && y.acik); b.cm.color.lerp(C.set(yan ? '#ffcf70' : koyu > .3 ? '#26344a' : '#8fc3d4'), .12); if (b.kapali) { b.kapali.visible = !y.acik; b.hasar.visible = y.hasar > 0; } }
    const bs = d.yer.bos; if (this.tahta.visible === bs.acik) { this.tahta.visible = !bs.acik; this.bosTab.material.map = bs.acik ? yazi(LM.ek(bs.tabela || 'Larkmoor', 'in') + ' yeri', '#24405e', '#fff3d6') : yazi('Boş', '#8a7c6c', '#f3ead8'); this.bosTab.material.needsUpdate = true; }
    this.senlik.visible = !!(d.senlik && d.t >= d.senlik.bas); this.bahce.visible = !!d.bahce; this.ozel.forEach((m, n) => { m.visible = (d.tekne || 0) > n; const a = z * .025 + n * 2, r = 60 + n * 7; m.position.set(Math.cos(a) * r, -.4 + Math.sin(z + n) * .15, Math.sin(a) * r + 10); m.rotation.y = -a; }); this.tekne.forEach((m, n) => { m.position.y = -.35 + Math.sin(z * 1.1 + n * 2) * .1; m.rotation.z = Math.sin(z * .9 + n) * .05; });
    /* vapur 8:15-10 */
    { const v = this.vapur, oz = d.vapurT != null && d.t - d.vapurT < 80, u = oz ? .9 + (d.t + kesir - d.vapurT) / 60 : t - 8.1; v.visible = u > 0 && u < 2.2; if (v.visible) { const g = u < .9 ? Math.pow(1 - u / .9, 2) * 130 : u > 1.2 ? Math.pow(u - 1.2, 2) * 130 : 0; v.position.set(6.2 + g * .5, -.1 + Math.sin(z) * .12, 47 + g); v.rotation.y = u > 1.2 ? .46 : .46 + Math.PI; if (!g) v.rotation.y = 0; } }
    /* bulut, yağmur, martı, duman */
    const M = new T.Matrix4(); this.bulP.forEach((p, n) => { let x = p[0] + z * .7; x = ((x + 220) % 440) - 220; const s = p[3] * (1 + k2 * .5); M.makeScale(s * 1.5, s * .62, s); M.setPosition(x, p[1], p[2]); this.bul.setMatrixAt(n, M); }); this.bul.instanceMatrix.needsUpdate = true; this.bulM.color.copy(new T.Color('#ffffff').lerp(alt, .35)).multiplyScalar(kis(hi / 1.7, .3, 1));
    this.yag.visible = k2 > .62 && d.yagis > 0; if (this.yag.visible) { const a = this.yag.geometry.attributes.position, v = dt * (this.firt ? 52 : 38); for (let n = 0; n < a.count; n += 2) { let y = a.getY(n) - v; if (y < 0) y += 46; a.setY(n, y); a.setY(n + 1, y + 1.5); } a.needsUpdate = true; this.yag.position.set(K.x, 0, K.z); this.yag.rotation.z = this.firt ? .22 : .04; }
    this.marti.forEach((m, n) => { const a = z * m.v + m.f; m.g.visible = koyu < .6 && !this.firt; m.g.position.set(Math.cos(a) * m.r, m.h + Math.sin(z * .4 + n), 14 + Math.sin(a) * m.r); m.g.rotation.y = -a; const k = Math.sin(z * 5 + n) * .45 * (Math.sin(z * .5 + n) > -.2 ? 1 : .15); m.kn[0].rotation.z = -k; m.kn[1].rotation.z = k; });
    { let n = 0; for (const id in this.bina) { const b = this.bina[id]; if (n >= 60 || id === 'belediye' || id === 'kutuphane') continue; const ac = id.startsWith('ev') ? (ic[id] || (t < 8 || t > 20) && d.kisi.some(p => p.ev === id && p.yer === id)) : d.yer[id].acik && (ic[id]); for (let j = 0; j < 3; j++, n++) { const u = ((z * .22 + j / 3 + n * .13) % 1), s = ac ? .25 + u * .75 : 0; M.makeScale(s, s, s); const v = new T.Vector3(1.4, b.H + 2.6 + u * 4.2, -.8).applyAxisAngle(new T.Vector3(0, 1, 0), b.g.rotation.y); M.setPosition(b.g.position.x + v.x + u * 1.3, v.y, b.g.position.z + v.z); if (n < 60) this.dum.setMatrixAt(n, M); } } for (; n < 60; n++) { M.makeScale(0, 0, 0); this.dum.setMatrixAt(n, M); } this.dum.instanceMatrix.needsUpdate = true; }
    if (d.karSon > d.t && d.t >= d.karBas) { this.lamM.color.set('#33405a'); this.parM.opacity = this.lekeM.opacity = this.huzM.opacity = 0; this.nokta.forEach(l => l.intensity = 0); for (const id in this.bina) this.bina[id].cm.color.set('#1b2740'); this.fenerL.visible = false; } else this.fenerL.visible = true;
    if (this.ic) { this.icCiz(sim, dt, t, ust, hi, koyu); return; }
    /* kişiler */
    for (const p of d.kisi) this.kisiCiz(d, p, dt, kesir, hiz, koyu);
    /* kamera */
    if (this.izle != null && this.kisi[this.izle] && this.kisi[this.izle].gor) { const m = this.kisi[this.izle].m.position; K.hx = m.x; K.hz = m.z; }
    const e = 1 - Math.exp(-dt * 7); K.x += (K.hx - K.x) * e; K.z += (K.hz - K.z) * e; K.d += (K.hd - K.d) * e; K.a += (K.ha - K.a) * e; const eg = lerp(.5, .86, kis((K.d - 16) / 75, 0, 1)), yy = 1.5 + Math.sin(eg) * K.d, rr = Math.cos(eg) * K.d; const ky = (this.kayma || 0);
    this.k.position.set(K.x + Math.sin(K.a) * rr, yy, K.z + Math.cos(K.a) * rr); this.k.lookAt(K.x, 1.5, K.z); if (this.w) this.k.setViewOffset(this.w, this.h, (this.sagBos || 0) / 2, (this.altBos || 0) / 2, this.w, this.h); this.gokAg.position.copy(this.k.position);
    this.r.render(this.s, this.k);
  }
  kisiCiz(d, p, dt, kesir, hiz, koyu) {
    let o = this.kisi[p.i]; if (!o) { const m = LM.Dunya.model(p.g, p.cins); this.s.add(m); o = this.kisi[p.i] = { m, f: Math.random() * 6, yeni: 1 }; }
    const m = o.m; o.gor = !p.gitti && !this.icerde(p, koyu > .55); m.visible = o.gor; if (p.gitti) { o.yeni = 1; return; }
    let x, z, yu = false; const s0 = LM.nokta(p.yer, p.nok);
    if (p.yol) { const y = LM.yol(p.yol.a, p.yol.b), git = kis(1 - (p.yol.kalan - kesir) / p.yol.top, 0, 1) * y.d; let k = git; x = y.p[y.p.length - 1][0]; z = y.p[y.p.length - 1][1]; for (let i = 0; i + 1 < y.p.length; i++) { const a = y.p[i], b = y.p[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (k <= l) { x = lerp(a[0], b[0], k / l); z = lerp(a[1], b[1], k / l); break; } k -= l; } const sp = ((p.i * 37) % 7 - 3) * .16; x += sp; z += sp * .7; yu = true; }
    else { [x, z] = s0; if (p.kon && p.kon.b) { const q = d.kisi[p.kon.k]; if (!q.yol && q.yer === p.yer) { const s1 = LM.nokta(q.yer, q.nok), L = Math.hypot(s1[0] - x, s1[1] - z); if (L > 1.5) { x = s1[0] + (x - s1[0]) / L * 1.35; z = s1[1] + (z - s1[1]) / L * 1.35; } } } }
    if (o.yeni || hiz > 30) { m.position.set(x, 0, z); o.yeni = 0; }
    const dx = x - m.position.x, dz = z - m.position.z, L = Math.hypot(dx, dz), v = Math.max(3.2, L * 2.2, hiz * 1.3) * dt; let git = 0; if (L > .02) { const k = Math.min(1, v / L); m.position.x += dx * k; m.position.z += dz * k; git = Math.min(L, v); }
    if (p.yer === 'iskele' && m.position.z > 36) m.position.y = .2; else m.position.y = 0;
    let yon = o.yon || 0; if (git > .01 && L > .06) yon = Math.atan2(dx, dz); else if (p.kon && this.kisi[p.kon.k]) { const q = this.kisi[p.kon.k].m.position; yon = Math.atan2(q.x - m.position.x, q.z - m.position.z); } else if (p.ey.tip === 'senlik' || p.yer === 'meydan') yon = Math.atan2(-m.position.x, -m.position.z); else if (p.yer === 'iskele' || p.yer === 'fener') yon = p.yer === 'iskele' ? .3 : 1.2; else if (!yu) yon = Y[p.yer].yon + (p.ey.tip === 'calis' ? 0 : Math.PI * .8) + (p.nok % 3 - 1) * .5;
    let f = yon - m.rotation.y; f = Math.atan2(Math.sin(f), Math.cos(f)); m.rotation.y += f * Math.min(1, dt * 9); o.yon = yon;
    const u = m.userData; o.f += dt * (git > .01 ? kis(git / dt * 2.4, 5, 13) : 2); const s = Math.sin(o.f), hr = git > .01 && L > .05 ? .65 : 0; o.h = lerp(o.h || 0, hr, Math.min(1, dt * 10)); u.bacak[0].rotation.x = s * o.h; u.bacak[1].rotation.x = -s * o.h; let k0 = -s * o.h, k1 = s * o.h, zi = 0, bas = 0;
    if (!hr) { const e = p.ey.tip, t = this.zaman + p.i; if (p.kon) { const ko = p.kon.t; if (['tartis', 'yuzles'].includes(ko)) { k0 = -1.3 + Math.sin(t * 9) * .5; k1 = -1.1 + Math.cos(t * 8) * .5; } else if (['sevgi', 'flort', 'evlen', 'ilan'].includes(ko)) { k0 = k1 = -1.1; bas = .1; } else { k1 = -.7 + Math.sin(t * 3) * .35; bas = Math.sin(t * 2.5) * .08; } } else if (e === 'senlik') { zi = Math.abs(Math.sin(t * 4.5)) * .28; k0 = -2.3 + Math.sin(t * 9) * .3; k1 = -2.3 - Math.sin(t * 9) * .3; } else if (e === 'calis') { k0 = -.9 + Math.sin(t * 4) * .35; k1 = -.9 - Math.sin(t * 4) * .35; bas = .14; } else if (e === 'ye') { k1 = -1.3 + Math.sin(t * 2.2) * .5; } else if (e === 'hayal') { k1 = -1.1 + Math.sin(t * 5) * .2; bas = .16; } if (p.nes < 30) bas += .3; }
    u.kol[0].rotation.x = lerp(u.kol[0].rotation.x, k0, Math.min(1, dt * 12)); u.kol[1].rotation.x = lerp(u.kol[1].rotation.x, k1, Math.min(1, dt * 12)); u.bas.rotation.x = lerp(u.bas.rotation.x, bas, .1); m.position.y += zi + Math.abs(s) * o.h * .09;
  }
  ekran(x, y, z) { const v = new T.Vector3(x, y, z).project(this.k); return v.z > 1 ? null : [(v.x + 1) / 2 * this.w, (1 - v.y) / 2 * this.h]; }
  kisiEkran(i, y = 3.1) { const o = (this.ic ? this.ic.kisi : this.kisi)[i]; if (this.ic && o && o.yat) y *= .5; if (!o || !o.gor) return null; const p = o.m.position; return this.ekran(p.x, p.y + y, p.z); }
  onden(id) { const y = Y[id], K = this.cam; if (!y || y.acik) return; let f = y.yon + .35 - K.ha; f = Math.atan2(Math.sin(f), Math.cos(f)); if (Math.abs(f) > 1) K.ha += f; }
  git(x, z, d) { this.cam.hx = x; this.cam.hz = z; if (d) this.cam.hd = d; }

  girdi() {
    const e = this.el, K = this.cam, pt = new Map(); let oy = 0, t0 = 0, pinch = null, sag = false; e.style.touchAction = 'none';
    const pan = (dx, dy) => { if (this.ic) { this.ic.ha = kis(this.ic.ha - dx * .005, -.75, .75); this.ic.hp = kis(this.ic.hp + dy * .004, .22, .95); return; } const s = K.d * .0016 * (700 / Math.max(420, this.h)) * (this.k.fov / 38); this.izle = null; K.hx -= (Math.cos(K.a) * dx + Math.sin(K.a) * dy * 1.25) * s; K.hz -= (-Math.sin(K.a) * dx + Math.cos(K.a) * dy * 1.25) * s; const r = Math.hypot(K.hx, K.hz); if (r > 52) { K.hx *= 52 / r; K.hz *= 52 / r; } };
    e.addEventListener('contextmenu', x => x.preventDefault());
    e.addEventListener('pointerdown', x => { e.setPointerCapture(x.pointerId); pt.set(x.pointerId, [x.clientX, x.clientY]); if (pt.size === 1) { oy = 0; t0 = performance.now(); sag = x.button === 2; } pinch = null; });
    e.addEventListener('pointermove', x => { const o = pt.get(x.pointerId); if (!o) return; const dx = x.clientX - o[0], dy = x.clientY - o[1]; pt.set(x.pointerId, [x.clientX, x.clientY]); oy += Math.abs(dx) + Math.abs(dy); if (pt.size === 1) { if (oy > 6) { if (sag && !this.ic) K.ha -= dx * .006; else pan(dx, dy); } } else if (pt.size === 2) { const [a, b] = [...pt.values()], L = Math.hypot(a[0] - b[0], a[1] - b[1]), an = Math.atan2(a[1] - b[1], a[0] - b[0]); if (pinch && this.ic) this.ic.hz = kis(this.ic.hz * pinch[0] / L, .55, 1.25); else if (pinch) { K.hd = kis(K.hd * pinch[0] / L, 14, 120); let f = an - pinch[1]; f = Math.atan2(Math.sin(f), Math.cos(f)); K.ha += f; } pinch = [L, an]; } });
    const bit = x => { if (!pt.has(x.pointerId)) return; pt.delete(x.pointerId); pinch = null; if (x.type === 'pointerup' && !pt.size && oy < 8 && performance.now() - t0 < 500 && !sag) { const r = e.getBoundingClientRect(); this.tik && this.tik(...this.bul2(x.clientX - r.left, x.clientY - r.top)); } };
    e.addEventListener('pointerup', bit); e.addEventListener('pointercancel', bit); e.addEventListener('wheel', x => { x.preventDefault(); if (this.ic) { this.ic.hz = kis(this.ic.hz * Math.exp(x.deltaY * .0011), .55, 1.25); return; } K.hd = kis(K.hd * Math.exp(x.deltaY * .0011), 14, 120); }, { passive: false });
  }
  bul2(x, y) {
    let en = 34, kim = null; for (const i in this.kisi) { const q = this.kisiEkran(i, 1.6); if (!q) continue; const d = Math.hypot(q[0] - x, (q[1] - y) * .8); if (d < en) { en = d; kim = +i; } } if (kim != null) return ['kisi', kim];
    if (this.ic) return [null]; const v = new T.Vector2((x / this.w) * 2 - 1, 1 - (y / this.h) * 2), r = new T.Raycaster(); r.setFromCamera(v, this.k); const l = []; for (const k in this.bina) { const h = r.intersectObject(this.bina[k].m, false)[0]; if (h) l.push([h.distance, k]); } if (l.length) return ['yer', l.sort((a, b) => a[0] - b[0])[0][1]];
    const p = new T.Vector3(); if (r.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), 0), p)) for (const k of ['meydan', 'park', 'iskele', 'fener']) { const q = k === 'meydan' ? { x: 0, z: 0 } : Y[k]; if (Math.hypot(q.x - p.x, q.z - p.z) < 7) return ['yer', k]; } return [null];
  }
};
})();
