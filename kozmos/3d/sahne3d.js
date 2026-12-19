/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Kozmos — 3D gök cisimleri katmanı (1. aşama).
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

  function ciz(liste, W, H, t, kal, DPR) {
    if (kayip) throw new Error('webgl kayboldu');
    kare++; const tk = ((t % 3600) + 3600) % 3600; /* gölgelendiriciye küçük sayı gitsin (float hassasiyeti) */
    const K = KAL[kal] || KAL.tasarruf, pr = Math.max(0.5, Math.min(DPR, K.pr * (DPR >= 1 ? 1 : DPR)));
    if (R.getPixelRatio() !== pr) R.setPixelRatio(pr);
    const sz = R.getSize(new THREE.Vector2()); if (sz.x !== W || sz.y !== H) R.setSize(W, H, false);
    /* kamera: en büyük cismin derinliği kameraya çarpmasın diye uzaklık ayarlanır */
    let maxZ = 1, x0 = W, y0 = H, x1 = 0, y1 = 0;
    const kutu = (X, Y, r) => { r = r * 1.08 + 4; if (X + r < 0 || X - r > W || Y + r < 0 || Y - r > H) return; x0 = Math.min(x0, X - r); y0 = Math.min(y0, Y - r); x1 = Math.max(x1, X + r); y1 = Math.max(y1, Y + r); };
    for (const o of liste) {
      if (o.k === 'gez') { maxZ = Math.max(maxZ, o.sr * 1.2, o.halka ? o.sr * o.halka.dis * Math.sqrt(1 - o.halka.tilt * o.halka.tilt) : 0); kutu(o.X, o.Y, o.sr * Math.max(1.2, o.halka ? o.halka.dis + 0.25 : 0)); for (const a of o.ay) kutu(a.X, a.Y, a.r); }
      else if (o.k === 'yil') { maxZ = Math.max(maxZ, o.R); kutu(o.X, o.Y, o.R); }
      else { maxZ = Math.max(maxZ, o.R, o.dis * Math.sqrt(1 - o.tilt * o.tilt)); kutu(o.X, o.Y, Math.max(o.dis, o.R * 1.2)); }
    }
    if (x1 <= x0 || y1 <= y0) return null;
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(W, Math.ceil(x1)); y1 = Math.min(H, Math.ceil(y1));
    /* dik izdüşüm: ekrandaki her piksel 2D çizimle birebir aynı yere düşer (halka, uydu ve etiketler kaymaz) */
    const D = maxZ * 2 + 100;
    kam.left = -W / 2; kam.right = W / 2; kam.top = H / 2; kam.bottom = -H / 2; kam.near = 1; kam.far = D * 2; kam.position.set(W / 2, -H / 2, D); kam.lookAt(W / 2, -H / 2, 0); kam.updateProjectionMatrix();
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
      } else {
        const n = karaDelik(o), r3 = kr(o.R), k = r3 / o.R; n.kare = kare; n.grp.visible = true; n.disk.visible = true;
        n.grp.position.set(o.X, -o.Y, 0); n.govde.scale.setScalar(r3);
        n.disk.position.set(o.X, -o.Y, 0); n.disk.rotation.set(-Math.acos(Math.min(0.999, o.tilt)), 0, -o.rot); n.dm.scale.setScalar(o.dis * k);
        const U = n.dm.material.uniforms; U.uIc.value = o.ic / o.dis; U.uDis.value = 1; U.uT.value = tk;
      }
    }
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
  return { tuval, ciz, cihaz, _sahne: sahne, bilgi: () => ({ nesne: NES.size, ...R.info.render }) };
}
