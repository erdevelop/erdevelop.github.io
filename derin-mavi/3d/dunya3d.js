/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Derin Mavi 3D — keşif bölgeleri: batık gemi ve kelp ormanı.
   Yan görünümde uzak arka planda silüet olarak görünürler; asıl olarak serbest dalışta yanlarına gidilir.
   Geometriler kodla (yordamsal) üretilir, köşe renkleri taşır; sahne bunları kendi malzeme yamasıyla
   (kostik ışık, sis, salınım) çizer. Birimler dünya birimidir. */
import * as THREE from './three.module.min.js';
import { mergeGeometries } from './addons/utils/BufferGeometryUtils.js';

const rnd = (r, a, b) => a + r() * (b - a);
function tohum(s) { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 1e6) / 1e6; }; }
const renkle = (g, fn) => { g = g.index ? g.toNonIndexed() : g; const p = g.attributes.position, c = new Float32Array(p.count * 3), v = new THREE.Vector3(), k = new THREE.Color(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); fn(v, k); c[i * 3] = k.r; c[i * 3 + 1] = k.g; c[i * 3 + 2] = k.b; } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.deleteAttribute('uv'); return g; };
const silindir = (p0, p1, r0, r1, seg = 8) => { const d = new THREE.Vector3().subVectors(p1, p0), g = new THREE.CylinderGeometry(r1, r0, d.length(), seg, 1, false); g.translate(0, d.length() / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); g.translate(p0.x, p0.y, p0.z); return g; };

/* ---------------- BATIK GEMİ ----------------
   Ahşap bir yelkenli: kesitleri boyunca yükseltilmiş gövde (pruva sivri, kıç geniş), kırık güverte tahtaları,
   kırılmış ana direk ve kuma düşmüş direk parçası, lumbuz halkaları, iki top, çapa ve güvertede bir hazine sandığı.
   Gövde yosun ve midye tutmuş: üst kenarlar yeşil, altı koyu. Uzunluk ~14 birim. */
export function batikGemi(yama) {
  const r = tohum('batik'), G = new THREE.Group(), L = 17, W = 3.0, D = 3.3;
  const tahta = (v, k, koyu = 0) => { const s = Math.sin(v.y * 9.0) * 0.5 + 0.5, n = Math.sin(v.x * 3.1 + v.z * 5.7) * 0.5 + 0.5; k.setRGB(0.26 + 0.1 * s + 0.05 * n - koyu, 0.19 + 0.07 * s + 0.04 * n - koyu, 0.13 + 0.04 * s - koyu * 0.8); const yos = THREE.MathUtils.smoothstep(v.y, D * 0.45, D * 1.05) * (0.5 + 0.5 * n); k.lerp(new THREE.Color(0.24, 0.42, 0.2), yos * 0.7); };
  /* gövde: x boyunca kesitler, her kesit U biçimli; üst kenar açık */
  { const NX = 40, NR = 14, pos = [], idx = [];
    for (let i = 0; i <= NX; i++) { const u = i / NX, x = (u - 0.5) * L, on = u > 0.5 ? (u - 0.5) * 2 : 0, w = W * (u > 0.5 ? Math.sqrt(Math.max(0, 1 - on ** 2.2)) : 0.82 + 0.18 * Math.sin(u * Math.PI)), dz = D * (1 - 0.25 * on) + (u > 0.85 ? (u - 0.85) * 4 : 0) + (u < 0.1 ? (0.1 - u) * 6 : 0);
      for (let j = 0; j <= NR; j++) { const a = Math.PI * (j / NR), y = -Math.sin(a) * D * 0.9 + dz * 0.55, z = Math.cos(a) * w; pos.push(x, y + D * 0.45, z); } }
    for (let i = 0; i < NX; i++) for (let j = 0; j < NR; j++) { const a = i * (NR + 1) + j, b = a + NR + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    /* kırık delik: gövdenin bir yanında içe çökmüş yer */
    const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const d = Math.hypot(x + 1.5, y - D * 0.5); if (z > 0 && d < 1.6) p.setZ(i, z - (1.6 - d) * 0.9); }
    g.computeVertexNormals(); G.add(new THREE.Mesh(renkle(g, (v, k) => tahta(v, k)), yama(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: THREE.DoubleSide })))); }
  const par = [];
  /* güverte tahtaları (bir kısmı eksik) */
  for (let i = 0; i < 26; i++) { if (r() < 0.3) continue; const x = -L * 0.45 + i * L * 0.034, w = W * 0.85 * (x > 0 ? Math.sqrt(Math.max(0.05, 1 - (x / (L / 2)) ** 2.2)) : 1); const b = new THREE.BoxGeometry(0.42, 0.08, w * 2 * rnd(r, 0.55, 1)); b.rotateY(rnd(r, -0.05, 0.05)); b.translate(x, D * 1.02 + rnd(r, -0.06, 0.04), rnd(r, -0.3, 0.3)); par.push(renkle(b, (v, k) => tahta(v, k, 0.02))); }
  /* ana direk (kırık) ve kuma düşmüş parçası; ikinci direğin kütüğü */
  par.push(renkle(silindir(new THREE.Vector3(0.5, D, 0), new THREE.Vector3(1.1, D + 5.5, 0.4), 0.22, 0.16), (v, k) => tahta(v, k, 0.03)));
  par.push(renkle(silindir(new THREE.Vector3(-2.5, D, 0), new THREE.Vector3(-2.4, D + 1.6, 0), 0.2, 0.18), (v, k) => tahta(v, k, 0.03)));
  par.push(renkle(silindir(new THREE.Vector3(3, -0.1, 3.4), new THREE.Vector3(9, 0.3, 5.2), 0.17, 0.12), (v, k) => tahta(v, k, 0.04)));
  par.push(renkle(silindir(new THREE.Vector3(1.0, D + 4.2, 0.35), new THREE.Vector3(1.0, D + 4.0, -1.8), 0.08, 0.07), (v, k) => tahta(v, k, 0.04))); /* serenin kalıntısı */
  /* kıç kasarası: arkada yükselen kamara, pencereleri kırık */
  { const k = new THREE.BoxGeometry(L * 0.22, D * 0.55, W * 1.55); k.translate(-L * 0.38, D * 1.25, 0); par.push(renkle(k, (v, kk) => tahta(v, kk, 0.01)));
    for (let i = 0; i < 3; i++) { const p = new THREE.BoxGeometry(0.05, 0.35, 0.4); p.translate(-L * 0.49 - 0.01, D * 1.3, -0.7 + i * 0.7); par.push(renkle(p, (v, kk) => kk.setRGB(0.05, 0.08, 0.1))); } }
  par.push(renkle(silindir(new THREE.Vector3(L * 0.48, D * 1.05, 0), new THREE.Vector3(L * 0.48 + 3.2, D * 1.05 + 1.4, 0), 0.14, 0.08), (v, k) => tahta(v, k, 0.03))); /* cıvadra */
  /* lumbuz halkaları (bronz) */
  for (let i = 0; i < 5; i++) { const x = -L * 0.32 + i * 1.6, t = new THREE.TorusGeometry(0.22, 0.05, 6, 14); t.translate(x, D * 0.78, W * (x > 0 ? Math.sqrt(Math.max(0.1, 1 - (x / (L / 2)) ** 2.2)) : 1) + 0.02); par.push(renkle(t, (v, k) => k.setRGB(0.42, 0.36, 0.18))); }
  /* toplar */
  for (const [x, z, a] of [[-1.2, 0.9, 0.2], [2.2, -1.0, -0.4]]) { const t = new THREE.CylinderGeometry(0.17, 0.22, 1.5, 10); t.rotateZ(Math.PI / 2 - 0.08); t.rotateY(a); t.translate(x, D * 1.18, z); par.push(renkle(t, (v, k) => k.setRGB(0.12, 0.13, 0.12))); }
  /* çapa: kumda, zincirle gövdeye bağlı */
  { const ax = L * 0.62, az = 3.6, cz = (v, k) => k.setRGB(0.2, 0.17, 0.14);
    par.push(renkle(silindir(new THREE.Vector3(ax, 0.1, az), new THREE.Vector3(ax - 0.4, 2.2, az + 0.2), 0.1, 0.1, 6), cz));
    const k1 = new THREE.TorusGeometry(0.8, 0.09, 6, 16, Math.PI); k1.rotateZ(Math.PI); k1.translate(ax, 0.75, az); par.push(renkle(k1, cz));
    const hal = new THREE.TorusGeometry(0.22, 0.05, 6, 12); hal.translate(ax - 0.42, 2.35, az + 0.2); par.push(renkle(hal, cz));
    for (let i = 0; i < 12; i++) { const u = i / 12, p = new THREE.Vector3(ax - 0.4 + (L * 0.46 - ax + 0.4) * u, 2.3 * (1 - u) + D * 0.9 * u - Math.sin(u * Math.PI) * 1.2, az * (1 - u) + W * 0.8 * u); const t = new THREE.TorusGeometry(0.09, 0.025, 4, 8); t.rotateY(i % 2 ? Math.PI / 2 : 0); t.translate(p.x, Math.max(0.05, p.y), p.z); par.push(renkle(t, cz)); } }
  G.add(new THREE.Mesh(mergeGeometries(par), yama(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }))));
  /* hazine sandığı: güvertenin kıç tarafında; kapak ayrı (açılır) */
  const sandik = new THREE.Group(); sandik.position.set(-4.4, D * 1.06, -0.3); sandik.rotation.y = 0.25;
  const altin = new THREE.MeshStandardMaterial({ color: '#d8a83a', metalness: 0.8, roughness: 0.35 });
  { const kutu = new THREE.BoxGeometry(1.1, 0.6, 0.7); kutu.translate(0, 0.3, 0); sandik.add(new THREE.Mesh(renkle(kutu, (v, k) => tahta(v, k, 0.05)), yama(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }))));
    for (const x of [-0.42, 0.42]) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.62, 0.72), yama(altin)); s.position.set(x, 0.3, 0); sandik.add(s); }
    /* içindekiler: altın paralar ve inciler (kapak açılınca görünür) */
    const ic = new THREE.Group(); for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.02, 10), yama(altin)); m.position.set(rnd(r, -0.4, 0.4), 0.58 + rnd(r, 0, 0.06), rnd(r, -0.22, 0.22)); m.rotation.set(rnd(r, -0.5, 0.5), 0, rnd(r, -0.5, 0.5)); ic.add(m); }
    for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), yama(new THREE.MeshStandardMaterial({ color: '#fff6ee', roughness: 0.15, metalness: 0.1 }))); m.position.set(rnd(r, -0.3, 0.3), 0.64, rnd(r, -0.15, 0.15)); ic.add(m); }
    sandik.add(ic);
    const kapak = new THREE.Group(); kapak.position.set(0, 0.6, -0.35); const kg = new THREE.CylinderGeometry(0.35, 0.35, 1.1, 12, 1, false, 0, Math.PI); kg.rotateZ(Math.PI / 2); kg.rotateX(-Math.PI / 2); kg.translate(0, 0, 0.35);
    kapak.add(new THREE.Mesh(renkle(kg, (v, k) => tahta(v, k, 0.05)), yama(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide }))));
    sandik.add(kapak); sandik.userData.kapak = kapak; }
  G.add(sandik);
  /* gemi hafifçe yana yatmış ve kuma gömülü */
  G.rotation.set(0, 0, 0.0); G.userData = { sandik, L, D };
  return G;
}

/* ---------------- KELP ORMANI ----------------
   Dipten yüzeye uzanan, akıntıda dalgalanan dev su yosunları: ince sap, sap boyunca yaprak bıçakları ve
   yaprak diplerinde küçük hava kesecikleri. Tek geometri (birleştirilmiş); salınım için aBoy (0 dip, 1 uç) ve
   aFaz (her yosuna ayrı) öznitelikleri taşır. zeminY(x, z) dibi verir. */
export function kelpOrmani(cx, cz, R, n, boy, zeminY, tohumAd = 'kelp') {
  const r = tohum(tohumAd), par = [];
  for (let i = 0; i < n; i++) {
    const a = r() * 6.283, u = Math.sqrt(r()) * R, x = cx + Math.cos(a) * u, z = cz + Math.sin(a) * u, y0 = zeminY(x, z) - 0.1, h = boy * rnd(r, 0.6, 1.05), faz = r() * 6.28;
    const ton = rnd(r, 0, 1), kok = new THREE.Color().setRGB(0.28 + 0.1 * ton, 0.25 + 0.06 * ton, 0.08), uc = new THREE.Color().setRGB(0.62 + 0.15 * ton, 0.55 + 0.1 * ton, 0.18);
    const tek = [];
    /* sap: hafif kıvrımlı, birkaç parçadan */
    const NS = 8; let p = new THREE.Vector3(x, y0, z); const yon = new THREE.Vector3(rnd(r, -0.08, 0.08), 1, rnd(r, -0.08, 0.08)).normalize();
    for (let s = 0; s < NS; s++) { const q = p.clone().addScaledVector(yon, h / NS); tek.push(silindir(p, q, 0.05, 0.04, 5)); yon.x += rnd(r, -0.06, 0.06); yon.z += rnd(r, -0.06, 0.06); yon.normalize();
      /* yaprak bıçakları: sapın iki yanına, dalgalı uzun şeritler */
      for (let k = 0; k < 2; k++) { const yan = k ? 1 : -1, b = new THREE.PlaneGeometry(rnd(r, 0.9, 1.6), rnd(r, 0.25, 0.4), 6, 1); const pp = b.attributes.position; for (let j = 0; j < pp.count; j++) { const bx = pp.getX(j); pp.setY(j, pp.getY(j) + Math.sin(bx * 5 + s) * 0.06); pp.setZ(j, Math.sin(bx * 4 + k) * 0.08); }
        b.translate(0.55 + 0.25, 0, 0); b.rotateZ(0.5 + rnd(r, -0.2, 0.3)); b.rotateY(yan > 0 ? rnd(r, -0.4, 0.4) : Math.PI + rnd(r, -0.4, 0.4)); b.translate(q.x, q.y - 0.1, q.z); tek.push(b);
        const kes = new THREE.SphereGeometry(0.07, 6, 5); kes.translate(q.x + yan * 0.05, q.y - 0.08, q.z); tek.push(kes); } p = q; }
    for (const g0 of tek) { const g = g0.index ? g0.toNonIndexed() : g0; g.deleteAttribute('uv'); const pp = g.attributes.position, n0 = pp.count, c = new Float32Array(n0 * 3), ab = new Float32Array(n0), af = new Float32Array(n0), k = new THREE.Color();
      for (let j = 0; j < n0; j++) { const t = THREE.MathUtils.clamp((pp.getY(j) - y0) / h, 0, 1); k.copy(kok).lerp(uc, t); c[j * 3] = k.r; c[j * 3 + 1] = k.g; c[j * 3 + 2] = k.b; ab[j] = t * h * 0.15; af[j] = faz; }
      g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setAttribute('aBoy', new THREE.BufferAttribute(ab, 1)); g.setAttribute('aFaz', new THREE.BufferAttribute(af, 1)); par.push(g); }
  }
  const g = mergeGeometries(par); g.computeVertexNormals(); return g;
}
