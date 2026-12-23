/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Kozmos — 3D katman: gök cisimleri (1. aşama), asteroit kuşağı ve gemiler (2. aşama).
   Oyunun bütün kuralları, kamera ve arayüzü 2D oyunda (kozmos.html) kalır. Oyun her karede ekranda görünen yıldız,
   kara delik, gezegen, halka ve uyduların EKRAN konumlarını bir liste olarak verir; bu modül onları three.js ile kendi
   tuvaline çizer, oyun da sonucu çizim sırasındaki yerine (yörüngelerin üstüne, gemilerin altına) tek drawImage ile koyar.
   Koordinatlar: ekrandaki (X, Y) pikseli dünyada (X, -Y, 0) noktasıdır; kamera tam tepeden dik izdüşümle bakar, böylece 2D ve 3D üst üste oturur.
   three.js, Derin Mavi ile aynı dosyadan gelir (tarayıcı önbelleği ortak). */
import * as THREE from '../../derin-mavi/3d/three.module.min.js';

export const KAL = {
  tasarruf: { pr: 1, seg: 32, bulut: false, oktav: 2 },
  dusuk: { pr: 1.25, seg: 44, bulut: true, oktav: 2 },
  orta: { pr: 1.5, seg: 64, bulut: true, oktav: 3 },
  yuksek: { pr: 2, seg: 96, bulut: true, oktav: 3 }
};
export const SIRA = ['tasarruf', 'dusuk', 'orta', 'yuksek'];
const TIPLER = ['kaya', 'col', 'buz', 'lav', 'okyanus', 'orman', 'zehir', 'gaz', 'buzdevi'];
const KAT = new URL('../gezegen/', import.meta.url).href;

/* ---------- gölgelendiriciler ---------- */
const V_GOVDE = `varying vec2 vUv; varying vec3 vN; varying vec3 vW; varying vec3 vO;
void main(){ vUv = uv; vO = normalize(position); vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const F_GEZ = `uniform sampler2D uMap; uniform float uHar, uOff, uYon, uAtmK, uSu, uLav, uKolK; uniform vec3 uTon, uRenk, uL, uAtm, uKol;
varying vec2 vUv; varying vec3 vN; varying vec3 vW;
void main(){
  vec2 uv = vec2(fract(vUv.x * uYon + uOff), vUv.y);
  vec3 col = (uHar > 0.5 ? texture2D(uMap, uv).rgb : uRenk) * uTon;
  vec3 n = normalize(vN), v = vec3(0.0, 0.0, 1.0);
  float d = dot(n, uL), dif = clamp((d + 0.1) / 1.1, 0.0, 1.0);
  vec3 c = col * (0.03 + 1.1 * dif);
  float fr = pow(1.0 - max(dot(n, v), 0.0), 3.0);
  c += uAtm * uAtmK * fr * smoothstep(-0.25, 0.35, d) * 0.85;
  c += vec3(1.0, 0.5, 0.27) * uAtmK * 0.14 * exp(-d * d * 40.0);
  float su = uSu * step(col.r * 1.15, col.b) * step(col.g, col.b * 1.06);
  vec3 h = normalize(uL + v); c += vec3(1.0, 0.97, 0.9) * pow(max(dot(n, h), 0.0), 48.0) * su * 0.6 * step(0.0, d);
  float gece = 1.0 - smoothstep(-0.15, 0.2, d);
  c += col * uLav * (0.3 + 0.7 * gece) * smoothstep(0.35, 0.8, col.r - col.b) * 1.3;
  if (uKolK > 0.0) { vec2 g = vUv * vec2(150.0, 75.0), ci = floor(g); float hh = fract(sin(dot(ci, vec2(12.9898, 78.233))) * 43758.5453), dd = length(fract(g) - 0.5), lat = abs(vUv.y - 0.5) * 2.0;
    c += uKol * step(0.87, hh) * smoothstep(0.45, 0.1, dd) * step(lat, 0.78) * (1.0 - su) * gece * uKolK; }
  gl_FragColor = vec4(c, 1.0);
}`;
const F_BULUT = `uniform sampler2D uMap; uniform vec3 uL, uRenk; uniform float uOff, uA;
varying vec2 vUv; varying vec3 vN;
void main(){ float a = texture2D(uMap, vec2(fract(vUv.x + uOff), vUv.y)).a * uA; if (a < 0.01) discard;
  float d = dot(normalize(vN), uL), dif = clamp((d + 0.08) / 1.08, 0.0, 1.0);
  gl_FragColor = vec4(uRenk * (0.04 + 1.0 * dif) * a, a); }`;
const V_HALE = `varying vec3 vNV; varying vec3 vD; uniform vec3 uMerk;
void main(){ vNV = normalize(normalMatrix * normal); vec4 w = modelMatrix * vec4(position, 1.0); vD = normalize(w.xyz - uMerk); gl_Position = projectionMatrix * viewMatrix * w; }`;
const F_HALE = `uniform vec3 uAtm, uL; uniform float uK, uIc;
varying vec3 vNV; varying vec3 vD;
void main(){ float k = smoothstep(0.0, uIc, -normalize(vNV).z); k = k * k; float lit = smoothstep(-0.45, 0.55, dot(vD, uL));
  float a = k * lit * uK; gl_FragColor = vec4(uAtm * a, a * 0.55); }`;
const V_DUZ = `varying vec2 vP; varying vec3 vW; varying vec3 vNr;
void main(){ vP = position.xy; vNr = normalize(mat3(modelMatrix) * vec3(0.0, 0.0, 1.0)); vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const F_HALKA = `uniform sampler2D uMap; uniform float uR, uR0, uR1; uniform vec3 uL, uMerk;
varying vec2 vP; varying vec3 vW; varying vec3 vNr;
void main(){ float rr = length(vP), u = (rr - uR0) / (uR1 - uR0); if (u < 0.0 || u > 1.0) discard;
  vec4 tx = texture2D(uMap, vec2(u, 0.5)); if (tx.a < 0.004) discard;
  vec3 v = vec3(0.0, 0.0, 1.0); float on = sign(dot(vNr, v)) == sign(dot(vNr, uL)) ? 1.0 : 0.55;
  vec3 oc = vW - uMerk; float b = dot(oc, uL), dd = sqrt(max(dot(oc, oc) - b * b, 0.0)); float gol = b < 0.0 ? mix(0.15, 1.0, smoothstep(uR * 0.9, uR * 1.06, dd)) : 1.0;
  float a = tx.a; gl_FragColor = vec4(tx.rgb * on * gol * a * 1.1, a); }`;
const F_DISK = `uniform float uIc, uDis, uT, uW;
varying vec2 vP;
float hs(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hs(i), hs(i + vec2(1.0, 0.0)), f.x), mix(hs(i + vec2(0.0, 1.0)), hs(i + vec2(1.0, 1.0)), f.x), f.y); }
void main(){ float r = length(vP), f = (r - uIc) / (uDis - uIc); if (f < 0.0 || f > 1.0) discard;
  float a = atan(vP.y, vP.x), sw = a - uT * uW * (1.4 - f) * 0.6;
  vec3 c = vec3(1.0, mix(0.94, 0.47, f), mix(0.78, 0.24, f));
  float st = 0.6 + 0.4 * n2(vec2(sw * 2.0, f * 22.0)) * (0.7 + 0.3 * sin(f * 60.0 + n2(vec2(sw * 3.0, 1.0)) * 3.0));
  float dop = 1.0 + 0.5 * cos(a + 0.6);
  float k = (pow(1.0 - f, 1.6) * 0.75 + 0.05) * st * dop * smoothstep(0.0, 0.04, f) * smoothstep(1.0, 0.6, f) * 1.6;
  gl_FragColor = vec4(c * k, k * 0.6); }`;
const F_YIL = `uniform vec3 uC, uK; uniform float uT, uS, uOkt;
varying vec3 vN; varying vec3 vW; varying vec3 vO;
float h3(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1.0, 0.0, 0.0)), f.x), mix(h3(i + vec3(0.0, 1.0, 0.0)), h3(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),
             mix(mix(h3(i + vec3(0.0, 0.0, 1.0)), h3(i + vec3(1.0, 0.0, 1.0)), f.x), mix(h3(i + vec3(0.0, 1.0, 1.0)), h3(i + vec3(1.0, 1.0, 1.0)), f.x), f.y), f.z); }
void main(){ vec3 n = normalize(vN), v = vec3(0.0, 0.0, 1.0), p = vO * 5.0 + uS;
  float mu = max(dot(n, v), 0.0);
  float g = n3(p * 1.6 + uT * 0.07) * 0.55 + n3(p * 3.7 - uT * 0.11) * 0.3; if (uOkt > 2.5) g += n3(p * 8.3 + uT * 0.17) * 0.15; else g += 0.075;
  float leke = smoothstep(0.74, 0.8, n3(vO * 2.2 + uS * 1.7 + uT * 0.004));
  vec3 col = mix(uK, uC, pow(mu, 0.45)); col = mix(col, vec3(1.0), pow(mu, 3.0) * 0.5);
  col *= (0.86 + 0.3 * g) * (1.0 - leke * 0.4) * (0.84 + 0.16 * mu);
  col += uK * pow(1.0 - mu, 2.5) * 0.6;
  gl_FragColor = vec4(col, 1.0); }`;

const V_KAYA = `attribute vec3 aL; attribute float aB; varying vec3 vN; varying vec3 vL; varying float vB; varying vec3 vO;
void main(){ vO = position; mat4 m = modelMatrix * instanceMatrix; vN = normalize(mat3(m) * normal); vL = aL; vB = aB; gl_Position = projectionMatrix * viewMatrix * m * vec4(position, 1.0); }`;
const F_KAYA = `varying vec3 vN; varying vec3 vL; varying float vB; varying vec3 vO;
float h3(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
void main(){ vec3 n = normalize(vN); float d = max(dot(n, normalize(vL)), 0.0), g = 0.8 + 0.4 * h3(floor(vO * 5.0));
  vec3 c = vec3(0.6, 0.56, 0.5) * vB * g * (0.1 + 1.05 * d); gl_FragColor = vec4(c, 1.0); }`;
const V_GEMI = `varying vec2 vUv; varying vec3 vN;
void main(){ vUv = uv; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0); }`;
const F_GEMI = `uniform sampler2D uMap; uniform vec3 uL, uC; uniform float uK;
varying vec2 vUv; varying vec3 vN;
void main(){ vec4 tx = texture2D(uMap, vUv); if (tx.a < 0.02) discard;
  vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n;
  float d = max(dot(n, uL), 0.0), s = pow(max(dot(n, normalize(uL + vec3(0.0, 0.0, 1.0))), 0.0), 28.0);
  vec3 c = tx.rgb * (0.5 + 0.7 * d * (0.55 + 0.45 * uK)) + uC * s * 0.35 * (0.4 + 0.6 * uK);
  gl_FragColor = vec4(c * tx.a, tx.a); }`;

/* ---------- yardımcılar ---------- */
const renk = (s, k = 1) => { const c = new THREE.Color(); try { c.setStyle(s.indexOf(',') > 0 && s.indexOf('(') < 0 ? `rgb(${s})` : s); } catch (e) { } return new THREE.Vector3(c.r * k, c.g * k, c.b * k); };
function bulutDoku(tip) { /* eşdikdörtgen, yatayda kesintisiz bulut dokusu: yumuşak beyaz lekeler (sağ-sol kenarda tekrar çizilir) */
  const S = 512, c = document.createElement('canvas'); c.width = S; c.height = S / 2; const x = c.getContext('2d');
  let sd = [...tip].reduce((a, ch) => a * 31 + ch.charCodeAt(0) | 0, 7) >>> 0; const r = () => ((sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296);
  const yog = tip === 'okyanus' ? 130 : tip === 'orman' ? 110 : tip === 'zehir' ? 150 : 80, rn = tip === 'zehir' ? '235,240,170' : tip === 'col' ? '255,232,200' : '255,255,255';
  for (let i = 0; i < yog; i++) {
    const cx = r() * S, cy = S / 4 + (r() - 0.5) * S / 2 * 0.86, rx = 10 + r() * 34, ry = rx * (0.22 + r() * 0.28), al = 0.3 + r() * 0.45;
    for (const ox of [-S, 0, S]) { const g = x.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, `rgba(${rn},${al.toFixed(2)})`); g.addColorStop(1, `rgba(${rn},0)`); x.save(); x.translate(cx + ox, cy); x.scale(1, ry / rx); x.fillStyle = g; x.beginPath(); x.arc(0, 0, rx, 0, Math.PI * 2); x.fill(); x.restore(); }
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; return t;
}
function kayaGeo() { /* yumrulu taş: ikosahedronun köşeleri tohumlu gürültüyle içeri-dışarı itilir */
  const g = new THREE.IcosahedronGeometry(1, 2), p = g.attributes.position, v = new THREE.Vector3(), H = new Map();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = v.x.toFixed(3) + v.y.toFixed(3) + v.z.toFixed(3); let f = H.get(k);
    if (f == null) { f = 0.78 + 0.22 * (Math.sin(v.x * 5.1 + v.y * 2.3) * 0.5 + Math.sin(v.y * 4.7 - v.z * 3.9) * 0.35 + Math.sin(v.z * 6.3 + v.x * 1.7) * 0.25 + 0.5); H.set(k, f); }
    v.multiplyScalar(f); p.setXYZ(i, v.x, v.y * 0.8, v.z * 0.9); }
  g.computeVertexNormals(); return g;
}
function gemiGeo(sp) { /* resmin saydam olmayan kısmı kabartılır: kenarda ince, ortada kalın gövde */
  const L = sp.c.width / sp.ss, Wd = sp.c.height / sp.ss, NX = 56, NY = Math.max(14, Math.round(NX * Wd / L));
  const t = document.createElement('canvas'); t.width = NX + 1; t.height = NY + 1; const x = t.getContext('2d', { willReadFrequently: true }); x.drawImage(sp.c, 0, 0, NX + 1, NY + 1);
  const A = x.getImageData(0, 0, NX + 1, NY + 1).data, N = (NX + 1) * (NY + 1), D = new Float32Array(N), BUY = 1e9;
  for (let i = 0; i < N; i++) D[i] = A[i * 4 + 3] > 90 ? BUY : 0;
  const W1 = NX + 1; /* iki geçişli uzaklık dönüşümü (kenara uzaklık) */
  for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { const k = j * W1 + i; if (!D[k]) continue; let m = BUY; if (i > 0) m = Math.min(m, D[k - 1] + 1); if (j > 0) m = Math.min(m, D[k - W1] + 1); if (i > 0 && j > 0) m = Math.min(m, D[k - W1 - 1] + 1.41); if (i < NX && j > 0) m = Math.min(m, D[k - W1 + 1] + 1.41); if (i === 0 || j === 0 || i === NX) m = Math.min(m, 1); D[k] = Math.min(D[k], m); }
  for (let j = NY; j >= 0; j--) for (let i = NX; i >= 0; i--) { const k = j * W1 + i; if (!D[k]) continue; let m = D[k]; if (i < NX) m = Math.min(m, D[k + 1] + 1); if (j < NY) m = Math.min(m, D[k + W1] + 1); if (i < NX && j < NY) m = Math.min(m, D[k + W1 + 1] + 1.41); if (i > 0 && j < NY) m = Math.min(m, D[k + W1 - 1] + 1.41); if (j === NY || i === NX) m = Math.min(m, 1); D[k] = m; }
  let mx = 1; for (let i = 0; i < N; i++) if (D[i] < BUY) mx = Math.max(mx, D[i]);
  const g = new THREE.PlaneGeometry(L, Wd, NX, NY), p = g.attributes.position, kal = Wd * 0.16;
  for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { const k = j * W1 + i, h = D[k] ? Math.pow(Math.min(1, D[k] / mx), 0.55) * kal : 0; p.setZ(k, h); }
  g.translate(sp.x0 + L / 2, -(sp.y0 + Wd / 2), 0); g.computeVertexNormals(); return g;
}
function halkaDoku(h) { /* 2D'deki şeritlerin aynısı, yarıçapa göre tek satırlık doku */
  const nb = h.b.length, w = (h.dis - 1.3) / nb * 1.25; let r0 = 9, r1 = 0; for (const b of h.b) { r0 = Math.min(r0, b.f - w / 2); r1 = Math.max(r1, b.f + w / 2); }
  const N = 512, c = document.createElement('canvas'); c.width = N; c.height = 1; const x = c.getContext('2d');
  for (const b of h.b) { const a = (b.f - w / 2 - r0) / (r1 - r0) * N, e = (b.f + w / 2 - r0) / (r1 - r0) * N; x.fillStyle = b.c; x.fillRect(a, 0, Math.max(1, e - a), 1); }
  const t = new THREE.CanvasTexture(c); t.minFilter = THREE.LinearMipmapLinearFilter; return { t, r0, r1 };
}

export function kur() {
  const tuval = document.createElement('canvas');
  let R;
  try { R = new THREE.WebGLRenderer({ canvas: tuval, alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'high-performance' }); }
  catch (e) { return null; }
  if (!R || !R.getContext()) return null;
  R.outputColorSpace = THREE.LinearSRGBColorSpace; R.setClearColor(0x000000, 0); R.sortObjects = true;
  const mobil = matchMedia('(pointer:coarse)').matches || Math.min(innerWidth, innerHeight) < 600 || /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
  const cihaz = (() => { /* tırmanma sınırı: ekran kartı ve cihaz sınıfına göre */
    let gpu = ''; try { const gl = R.getContext(), x = gl.getExtension('WEBGL_debug_renderer_info'); gpu = String(x ? gl.getParameter(x.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)); } catch (e) { }
    let s; const cek = navigator.hardwareConcurrency || 4, bel = navigator.deviceMemory || 4;
    if (/SwiftShader|llvmpipe|Software|Basic Render/i.test(gpu)) s = 0;
    else if (/RTX|GTX|Radeon (RX|Pro)|Apple M\d|Arc A|Quadro/i.test(gpu)) s = 3;
    else if (/Adreno.*?(\d{3})/i.test(gpu)) { const n = +gpu.match(/Adreno.*?(\d{3})/i)[1]; s = n >= 730 ? 2 : n >= 640 ? 1 : 0; }
    else if (/Mali-G(\d+)/i.test(gpu)) { const n = +gpu.match(/Mali-G(\d+)/i)[1]; s = n >= 710 ? 2 : n >= 76 ? 1 : 0; }
    else if (/Apple GPU/i.test(gpu)) s = 2;
    else s = mobil ? 1 : 2;
    if (cek <= 4 || bel <= 3) s = Math.max(0, s - 1);
    if (mobil) s = Math.min(s, 2);
    return { gpu, mobil, seviye: SIRA[s] };
  })();
  let kayip = false; tuval.addEventListener('webglcontextlost', e => { e.preventDefault(); kayip = true; });

  const sahne = new THREE.Scene(), kam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 1e5);
  const SFER = {}, sfer = n => SFER[n] || (SFER[n] = new THREE.SphereGeometry(1, n, Math.max(12, n >> 1)).rotateX(Math.PI / 2)); /* kutuplar z ekseninde */
  const HDUZ = new THREE.RingGeometry(0.2, 1, 128, 4);
  const DOK = {}, yukleyici = new THREE.TextureLoader();
  for (const tip of TIPLER) yukleyici.load(KAT + tip + '.webp?v=1', t => { t.wrapS = THREE.RepeatWrapping; t.anisotropy = 2; DOK[tip] = t; });
  const BUL = {}, bulut = tip => BUL[tip] || (BUL[tip] = bulutDoku(tip));
  const BOS = new THREE.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1); BOS.needsUpdate = true;

  const gezMat = () => new THREE.ShaderMaterial({ vertexShader: V_GOVDE, fragmentShader: F_GEZ, uniforms: { uMap: { value: BOS }, uHar: { value: 0 }, uOff: { value: 0 }, uYon: { value: 1 }, uAtmK: { value: 0 }, uSu: { value: 0 }, uLav: { value: 0 }, uKolK: { value: 0 }, uTon: { value: new THREE.Vector3(1, 1, 1) }, uRenk: { value: new THREE.Vector3(0.5, 0.5, 0.5) }, uL: { value: new THREE.Vector3(0, 0, 1) }, uAtm: { value: new THREE.Vector3() }, uKol: { value: new THREE.Vector3(1, 0.77, 0.43) } } });
  const NES = new Map(); let kare = 0;

  function gezegen(o) {
    let n = NES.get(o.id);
    if (!n) {
      const grp = new THREE.Group(), don = new THREE.Group(); grp.add(don); grp.rotation.order = 'ZYX';
      const govde = new THREE.Mesh(sfer(32), gezMat()); don.add(govde);
      n = { grp, don, govde, aylar: [] };
      const U = govde.material.uniforms; U.uTon.value.set(1 + o.ton[0] * 0.22, 1 + o.ton[1] * 0.18, 1 + o.ton[2] * 0.22); U.uRenk.value.copy(renk(o.c));
      U.uYon.value = o.yon; U.uOff.value = o.off; U.uSu.value = o.tip === 'okyanus' || o.tip === 'orman' ? 1 : 0; U.uLav.value = o.tip === 'lav' ? 1 : 0;
      if (o.atm) { U.uAtmK.value = o.tip === 'lav' ? 0.6 : 1; U.uAtm.value.copy(renk(o.atm)); }
      if (o.atm) {
        n.hale = new THREE.Mesh(sfer(32), new THREE.ShaderMaterial({ vertexShader: V_HALE, fragmentShader: F_HALE, side: THREE.BackSide, transparent: true, depthWrite: false, premultipliedAlpha: true, uniforms: { uAtm: { value: renk(o.atm) }, uL: { value: U.uL.value }, uK: { value: o.tip === 'lav' ? 0.6 : 0.95 }, uIc: { value: 0.5 }, uMerk: { value: new THREE.Vector3() } } }));
        grp.add(n.hale);
      }
      if (o.bulutTip) {
        n.bulut = new THREE.Mesh(sfer(32), new THREE.ShaderMaterial({ vertexShader: V_GOVDE, fragmentShader: F_BULUT, transparent: true, depthWrite: false, premultipliedAlpha: true, uniforms: { uMap: { value: bulut(o.bulutTip) }, uL: { value: U.uL.value }, uRenk: { value: new THREE.Vector3(1, 1, 1) }, uOff: { value: o.off * 1.7 }, uA: { value: 0.85 } } }));
        don.add(n.bulut);
      }
      if (o.halka) {
        const hd = halkaDoku(o.halka); n.halkaD = hd.t;
        n.halka = new THREE.Mesh(new THREE.RingGeometry(hd.r0, hd.r1, 160, 1), new THREE.ShaderMaterial({ vertexShader: V_DUZ, fragmentShader: F_HALKA, side: THREE.DoubleSide, transparent: true, depthWrite: false, premultipliedAlpha: true, uniforms: { uMap: { value: hd.t }, uR: { value: 1 }, uR0: { value: hd.r0 }, uR1: { value: hd.r1 }, uL: { value: U.uL.value }, uMerk: { value: new THREE.Vector3() } } }));
        grp.add(n.halka);
      }
      sahne.add(grp); NES.set(o.id, n);
    }
    return n;
  }

  function yildiz(o) {
    let n = NES.get(o.id);
    if (!n) {
      const govde = new THREE.Mesh(sfer(48), new THREE.ShaderMaterial({ vertexShader: V_GOVDE, fragmentShader: F_YIL, uniforms: { uC: { value: renk(o.c) }, uK: { value: renk(o.kc) }, uT: { value: 0 }, uS: { value: o.seed % 97 }, uOkt: { value: 2 } } }));
      const grp = new THREE.Group(); grp.add(govde); sahne.add(grp); n = { grp, govde }; NES.set(o.id, n);
    }
    return n;
  }

  function karaDelik(o) {
    let n = NES.get(o.id);
    if (!n) {
      const grp = new THREE.Group(); grp.rotation.order = 'ZYX';
      const govde = new THREE.Mesh(sfer(32), new THREE.MeshBasicMaterial({ color: 0x000000 }));
      const disk = new THREE.Mesh(HDUZ, new THREE.ShaderMaterial({ vertexShader: V_DUZ, fragmentShader: F_DISK, side: THREE.DoubleSide, transparent: true, depthWrite: false, premultipliedAlpha: true, uniforms: { uIc: { value: 0.5 }, uDis: { value: 1 }, uT: { value: 0 }, uW: { value: o.w } } }));
      const kap = new THREE.Group(); kap.add(govde); sahne.add(kap); grp.add(disk); sahne.add(grp);
      n = { grp: kap, disk: grp, govde, dm: disk }; NES.set(o.id, n);
    }
    return n;
  }

  const ayMat = () => { const m = gezMat(); m.uniforms.uSu.value = 0; return m; };

  const V2 = new THREE.Vector2();
  function boyut(W, H, DPR, K) { const pr = Math.max(0.5, Math.min(DPR, K.pr * (DPR >= 1 ? 1 : DPR))); if (R.getPixelRatio() !== pr) R.setPixelRatio(pr); R.getSize(V2); if (V2.x !== W || V2.y !== H) R.setSize(W, H, false); return pr; }
  function kamKur(W, H, maxZ) { const D = maxZ * 2 + 100; kam.left = -W / 2; kam.right = W / 2; kam.top = H / 2; kam.bottom = -H / 2; kam.near = 1; kam.far = D * 2; kam.position.set(W / 2, -H / 2, D); kam.lookAt(W / 2, -H / 2, 0); kam.updateProjectionMatrix(); }

  /* asteroit kuşağı: tek toplu çizim (InstancedMesh), her taş kendi ekseninde yavaşça döner, ışık yıldızdan gelir */
  const KMAX = 1500, kayaG = kayaGeo(), kayaL = new THREE.InstancedBufferAttribute(new Float32Array(KMAX * 3), 3), kayaB = new THREE.InstancedBufferAttribute(new Float32Array(KMAX), 1);
  kayaG.setAttribute('aL', kayaL); kayaG.setAttribute('aB', kayaB);
  const kayalar = new THREE.InstancedMesh(kayaG, new THREE.ShaderMaterial({ vertexShader: V_KAYA, fragmentShader: F_KAYA }), KMAX); kayalar.frustumCulled = false; kayalar.count = 0; sahne.add(kayalar);
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E3 = new THREE.Euler(), P3 = new THREE.Vector3(), S3 = new THREE.Vector3();
  function kayaKur(liste, tk) {
    let n = 0;
    for (const o of liste) { if (o.k !== 'kus') continue; const r = o.r;
      for (let i = 0; i < r.length && n < KMAX; i += 5) {
        const x = r[i], y = r[i + 1], sz = r[i + 2] * 1.05, sd = r[i + 4] * 1000;
        E3.set(sd % 6.28 + tk * 0.21 * ((sd % 7) / 7 + 0.3), (sd * 1.7) % 6.28 + tk * 0.13, (sd * 2.3) % 6.28); Q.setFromEuler(E3);
        S3.set(sz * (0.85 + (sd % 3) * 0.12), sz * (0.75 + (sd % 5) * 0.06), sz * 0.9); P3.set(x, -y, 0); M4.compose(P3, Q, S3); kayalar.setMatrixAt(n, M4);
        const lx = o.X - x, ly = -(o.Y - y), ld = Math.hypot(lx, ly) || 1; kayaL.setXYZ(n, lx / ld, ly / ld, 0.45); kayaB.setX(n, r[i + 3]); n++;
      } }
    kayalar.count = n; kayalar.visible = n > 0; if (n) { kayalar.instanceMatrix.needsUpdate = true; kayaL.needsUpdate = true; kayaB.needsUpdate = true; }
  }

  /* gemiler: her gemi resmi için bir kez kabartılmış gövde. Gemiler 2D çizim sırasında tek tek konduğu için ayrı, küçük bir
     WebGL tuvaline çizilir: kopyalanan alan yalnız geminin kutusu kadardır (büyük tuvali her gemide yeniden kopyalamamak için). */
  const tuvalG = document.createElement('canvas'); let RG = null, gBoy = 0;
  try { RG = new THREE.WebGLRenderer({ canvas: tuvalG, alpha: true, antialias: false, premultipliedAlpha: true }); RG.outputColorSpace = THREE.LinearSRGBColorSpace; RG.setClearColor(0x000000, 0); } catch (e) { RG = null; }
  tuvalG.addEventListener('webglcontextlost', e => { e.preventDefault(); RG = null; });
  const kamG = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 1e4);
  const sahneG = new THREE.Scene(), GEM = new Map();
  function gemi(sp, X, Y, a, sc, yat, la, k, lc, W, H, DPR, kal) {
    if (!RG) return null;
    const K = KAL[kal] || KAL.tasarruf, pr = Math.max(0.5, Math.min(DPR, K.pr * (DPR >= 1 ? 1 : DPR))), r = (sp.R * 1.15 + 3) * sc, b = Math.ceil(r * 2);
    if (X + r < 0 || X - r > W || Y + r < 0 || Y - r > H || b > 1400) return null;
    if (RG.getPixelRatio() !== pr) { RG.setPixelRatio(pr); gBoy = 0; }
    if (b > gBoy) { gBoy = Math.min(1400, Math.max(b, Math.ceil(gBoy * 1.3), 96)); RG.setSize(gBoy, gBoy, false); }
    let n = GEM.get(sp.key);
    if (!n || n.c !== sp.c) {
      if (n) { sahneG.remove(n.grp); n.mesh.geometry.dispose(); n.mesh.material.dispose(); n.tx.dispose(); }
      const tx = new THREE.CanvasTexture(sp.c); tx.anisotropy = 2;
      const mesh = new THREE.Mesh(gemiGeo(sp), new THREE.ShaderMaterial({ vertexShader: V_GEMI, fragmentShader: F_GEMI, side: THREE.DoubleSide, transparent: true, premultipliedAlpha: true, uniforms: { uMap: { value: tx }, uL: { value: new THREE.Vector3(0, 0, 1) }, uC: { value: new THREE.Vector3(1, 1, 1) }, uK: { value: 0.5 } } }));
      const grp = new THREE.Group(); grp.add(mesh); sahneG.add(grp); n = { grp, mesh, tx, c: sp.c }; GEM.set(sp.key, n);
      if (GEM.size > 40) { const [ilk, v] = GEM.entries().next().value; if (v !== n) { sahneG.remove(v.grp); v.mesh.geometry.dispose(); v.mesh.material.dispose(); v.tx.dispose(); GEM.delete(ilk); } }
    } else { GEM.delete(sp.key); GEM.set(sp.key, n); }
    for (const v of GEM.values()) v.grp.visible = v === n;
    n.grp.position.set(0, 0, 0); n.grp.rotation.set(0, 0, -a); n.grp.scale.setScalar(sc); n.mesh.rotation.x = -yat;
    const U = n.mesh.material.uniforms; U.uL.value.set(Math.cos(la), -Math.sin(la), 0.6).normalize(); U.uK.value = k; U.uC.value.copy(renk(lc));
    const D = sp.R * sc * 2 + 50; kamG.left = -b / 2; kamG.right = b / 2; kamG.top = b / 2; kamG.bottom = -b / 2; kamG.near = 1; kamG.far = D * 2; kamG.position.set(0, 0, D); kamG.lookAt(0, 0, 0); kamG.updateProjectionMatrix();
    RG.setScissorTest(true); RG.setScissor(0, gBoy - b, b, b); RG.setViewport(0, gBoy - b, b, b); RG.render(sahneG, kamG); /* tuvalin sol üst köşesi */
    return [X - b / 2, Y - b / 2, b, b, pr];
  }

  function ciz(liste, W, H, t, kal, DPR) {
    if (kayip) throw new Error('webgl kayboldu');
    kare++; const tk = ((t % 3600) + 3600) % 3600; /* gölgelendiriciye küçük sayı gitsin (float hassasiyeti) */
    const K = KAL[kal] || KAL.tasarruf, pr = boyut(W, H, DPR, K);
    /* kamera: en büyük cismin derinliği kameraya çarpmasın diye uzaklık ayarlanır */
    let maxZ = 1, x0 = W, y0 = H, x1 = 0, y1 = 0;
    const kutu = (X, Y, r) => { r = r * 1.08 + 4; if (X + r < 0 || X - r > W || Y + r < 0 || Y - r > H) return; x0 = Math.min(x0, X - r); y0 = Math.min(y0, Y - r); x1 = Math.max(x1, X + r); y1 = Math.max(y1, Y + r); };
    for (const o of liste) {
      if (o.k === 'gez') { maxZ = Math.max(maxZ, o.sr * 1.2, o.halka ? o.sr * o.halka.dis * Math.sqrt(1 - o.halka.tilt * o.halka.tilt) : 0); kutu(o.X, o.Y, o.sr * Math.max(1.2, o.halka ? o.halka.dis + 0.25 : 0)); for (const a of o.ay) kutu(a.X, a.Y, a.r); }
      else if (o.k === 'yil') { maxZ = Math.max(maxZ, o.R); kutu(o.X, o.Y, o.R); }
      else if (o.k === 'kus') { const r = o.r; for (let i = 0; i < r.length; i += 5) { kutu(r[i], r[i + 1], r[i + 2] * 1.3); maxZ = Math.max(maxZ, r[i + 2] * 1.5); } }
      else { maxZ = Math.max(maxZ, o.R, o.dis * Math.sqrt(1 - o.tilt * o.tilt)); kutu(o.X, o.Y, Math.max(o.dis, o.R * 1.2)); }
    }
    if (x1 <= x0 || y1 <= y0) return null;
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(W, Math.ceil(x1)); y1 = Math.min(H, Math.ceil(y1));
    /* dik izdüşüm: ekrandaki her piksel 2D çizimle birebir aynı yere düşer (halka, uydu ve etiketler kaymaz) */
    kamKur(W, H, maxZ);
    const kr = sr => sr;
    const seg = K.seg;
    for (const o of liste) {
      if (o.k === 'gez') {
        const n = gezegen(o), r3 = kr(o.sr), U = n.govde.material.uniforms;
        n.kare = kare; n.grp.visible = true; n.grp.position.set(o.X, -o.Y, 0); n.grp.rotation.set(-o.egim, 0, -o.rot);
        n.don.scale.setScalar(r3); n.don.rotation.z = o.don; n.govde.geometry = sfer(seg);
        const tx = DOK[o.tip]; if (tx && U.uMap.value !== tx) { U.uMap.value = tx; U.uHar.value = 1; }
        U.uL.value.set(-o.lx, o.ly, 0.32).normalize();
        if (o.kol !== n.kol) { n.kol = o.kol; U.uKolK.value = o.kol ? 1.2 : 0; if (o.kol) U.uKol.value.copy(renk(o.kol)); }
        if (n.hale) { n.hale.geometry = sfer(Math.min(seg, 48)); n.hale.scale.setScalar(r3 * 1.13); n.hale.material.uniforms.uMerk.value.set(o.X, -o.Y, 0); n.hale.material.uniforms.uIc.value = Math.sqrt(1 - 1 / (1.13 * 1.13)); }
        if (n.bulut) { n.bulut.visible = K.bulut && o.bulut; n.bulut.geometry = sfer(seg); n.bulut.scale.setScalar(1.012); n.bulut.material.uniforms.uOff.value = (o.off * 1.7 + tk * 0.0015) % 1; n.bulut.material.uniforms.uA.value = o.bulutA; }
        if (n.halka) { n.halka.scale.setScalar(r3); n.halka.material.uniforms.uR.value = r3; n.halka.material.uniforms.uMerk.value.set(o.X, -o.Y, 0); }
        let i = 0;
        for (const a of o.ay) {
          let m = n.aylar[i]; if (!m) { m = new THREE.Mesh(sfer(24), ayMat()); n.aylar.push(m); sahne.add(m); }
          const mu = m.material.uniforms; if (DOK.kaya && mu.uMap.value !== DOK.kaya) { mu.uMap.value = DOK.kaya; mu.uHar.value = 1; } mu.uTon.value.copy(renk(a.c, 1.35)); mu.uRenk.value.set(0.6, 0.6, 0.58); mu.uL.value.copy(U.uL.value); mu.uOff.value = (i * 0.37) % 1;
          m.visible = true; m.position.set(a.X, -a.Y, 0); m.scale.setScalar(kr(a.r)); m.geometry = sfer(a.r > 14 ? 32 : 20); i++;
        }
        for (; i < n.aylar.length; i++) n.aylar[i].visible = false;
      } else if (o.k === 'yil') {
        const n = yildiz(o); n.kare = kare; n.grp.visible = true; n.grp.position.set(o.X, -o.Y, 0); n.govde.scale.setScalar(kr(o.R)); n.govde.rotation.z = tk * 0.01; n.govde.geometry = sfer(Math.max(32, seg));
        const U = n.govde.material.uniforms; U.uT.value = tk; U.uOkt.value = K.oktav;
      } else if (o.k === 'kd') {
        const n = karaDelik(o), r3 = kr(o.R), k = r3 / o.R; n.kare = kare; n.grp.visible = true; n.disk.visible = true;
        n.grp.position.set(o.X, -o.Y, 0); n.govde.scale.setScalar(r3);
        n.disk.position.set(o.X, -o.Y, 0); n.disk.rotation.set(-Math.acos(Math.min(0.999, o.tilt)), 0, -o.rot); n.dm.scale.setScalar(o.dis * k);
        const U = n.dm.material.uniforms; U.uIc.value = o.ic / o.dis; U.uDis.value = 1; U.uT.value = tk;
      }
    }
    kayaKur(liste, tk);
    for (const [id, n] of NES) if (n.kare !== kare) {
      n.grp.visible = false; if (n.disk) n.disk.visible = false; if (n.aylar) for (const m of n.aylar) m.visible = false;
      if (kare - n.kare > 900) { /* uzun süre görünmeyen cismi bellekten at (paylaşılan küre ve dokular kalır) */
        const at = g => g.traverse(m => { if (m.material) m.material.dispose(); if (m.geometry && m.geometry !== HDUZ && !Object.values(SFER).includes(m.geometry)) m.geometry.dispose(); });
        at(n.grp); sahne.remove(n.grp); if (n.disk) { at(n.disk); sahne.remove(n.disk); } if (n.aylar) for (const m of n.aylar) { m.material.dispose(); sahne.remove(m); } if (n.halkaD) n.halkaD.dispose(); NES.delete(id);
      }
    }
    R.setScissorTest(true); R.setScissor(x0, H - y1, x1 - x0, y1 - y0); R.setViewport(0, 0, W, H);
    R.render(sahne, kam);
    return [x0, y0, x1 - x0, y1 - y0, pr];
  }
  return { tuval, tuvalG, ciz, gemi, cihaz, _sahne: sahne, bilgi: () => ({ nesne: NES.size, ...R.info.render }) };
}
