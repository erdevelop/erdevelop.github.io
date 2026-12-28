/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · savaş sahnesinin hareketli figürleri (17.394)
   Crownmarch'taki yürüme ve vuruş kareleri (kucuk-krallik/savas/*.webp): her dosyada yan yana 14 kare, ilk 8 yürüme, son 6 vuruş.
   Resimler ilk savaşta yüklenir; yüklenene kadar ya da yüklenemezse sahne.js'in çizdiği eski figürler görünür. */

// d: dosya, w/h: kare ölçüsü, b: figürün karedeki boyu, x/y: ayak noktası, s: resimde sola bakar
const SVF = {
  inf: { d: 'kilic', w: 121, h: 136, b: 118, x: 73.5, y: 136.5, s: 1 },
  spear: { d: 'mizrak', w: 114, h: 122, b: 118, x: 73.9, y: 119.9, s: 1 },
  arch: { d: 'ok', w: 92, h: 119, b: 118, x: 46.6, y: 119 },
  cav: { d: 'atli', w: 112, h: 130, b: 118, x: 53.6, y: 131.1 },
  cat: { d: 'mancinik', w: 102, h: 125, b: 118, x: 45.2, y: 129.5 },
  kurt: { d: 'kurt', w: 172, h: 126, b: 118, x: 89, y: 121.6, s: 1 },
  ayi: { d: 'ayi', w: 146, h: 135, b: 118, x: 65.6, y: 132 },
  domuz: { d: 'domuz', w: 156, h: 123, b: 118, x: 87, y: 120.2, s: 1 },
  mamut: { d: 'mamut', w: 138, h: 142, b: 118, x: 62, y: 137.4 },
  kaplan: { d: 'boss-kaplan', w: 233, h: 201, b: 190, x: 127, y: 196.1, s: 1 },
  ejder: { d: 'boss-ejder', w: 200, h: 193, b: 190, x: 99.4, y: 192.6, s: 1 },
  akkurt: { d: 'boss-kurt', w: 277, h: 203, b: 190, x: 143.6, y: 196.1, s: 1 },
  usta: { d: 'balyoz', w: 96, h: 123, b: 118, x: 43.7, y: 122.2 },
  kralice: { d: 'boudica', w: 114, h: 121, b: 118, x: 68.1, y: 119.6, s: 1 },
  lord: { d: 'sezar', w: 116, h: 133, b: 118, x: 70, y: 133.7, s: 1 },
  golge: { d: 'hannibal', w: 155, h: 135, b: 118, x: 66.5, y: 132.7 },
  // 17.395: büyücü birliği, halkların askerleri ve önderleri (fraksiyon.js); mage dışında yalnız mavi (0) sayfa vardır
  mage: { d: 'buyucu', w: 90, h: 119, b: 118, x: 44.1, y: 121 },
  sovalye: { d: 'sovalye', w: 131, h: 126, b: 118, x: 56, y: 123 },
  avci: { d: 'avci', w: 81, h: 119, b: 118, x: 39.6, y: 119 },
  geyik: { d: 'geyik', w: 134, h: 138, b: 118, x: 69, y: 133 },
  ent: { d: 'ent', w: 113, h: 126, b: 118, x: 54, y: 122 },
  akinci: { d: 'akinci', w: 133, h: 140, b: 118, x: 58, y: 136 },
  ruh: { d: 'ruh', w: 121, h: 130, b: 118, x: 54, y: 124 },
  buzcu: { d: 'buzcu', w: 159, h: 148, b: 118, x: 71, y: 145 },
  golem: { d: 'golem', w: 145, h: 125, b: 118, x: 67, y: 121 },
  'onder-insan': { d: 'richard', w: 123, h: 134, b: 118, x: 75.8, y: 134.6, s: 1 },
  'onder-elf': { d: 'elaria', w: 119, h: 133, b: 118, x: 51, y: 129 },
  'onder-ork': { d: 'gorthak', w: 138, h: 144, b: 118, x: 54, y: 141 },
  'onder-buyucu': { d: 'aldemar', w: 129, h: 151, b: 118, x: 43, y: 147 }
};
const _svfIm = {};
function svfIm(k, r) { const q = SVF[k]; if (!q) return null; const ad = q.d + '-' + r; let i = _svfIm[ad]; if (!i) { i = _svfIm[ad] = new Image(); i.src = 'kucuk-krallik/savas/' + ad + '.webp?v=1'; } return i; }
function svfHazir(k, r) { const i = svfIm(k, r); return i && i.complete && i.naturalWidth ? i : null; }
/* kendi ordunun figürü: seçilen halkın askeri */
function svfBen(k) { return typeof frkFig === 'function' ? frkFig(k) : k; }
/* sahnede geçecek resimlerin listesi: [[tür, renk], …] */
function svfListe(cap, bas) {
  const L = []; for (const k in SVF) { if (cap.A0 && cap.A0[k]) L.push([svfBen(k), 0]); if (cap.B0 && cap.B0[k]) L.push([k, 1]); }
  if (cap.hay && SVF[cap.hay.t]) L.push([cap.hay.t, 1]); if (bas && SVF[bas]) L.push([bas, 1]); const o = typeof frkOnder === 'function' && frkOnder(); if (o) L.push([o, 0]); return L;
}
function svfYukle(L) { L.forEach(function (x) { svfIm(x[0], x[1]); }); }
/* hepsi geldi mi (hata veren resim beklenmez) */
function svfBitti(L) { return L.every(function (x) { return svfIm(x[0], x[1]).complete; }); }
/* tek kare çiz: x,y ayak noktası, dir 1 sağa bakar, boy piksel, n kare, dus 0-1 devrilme */
function svfCiz(c, x, y, k, r, dir, boy, n, dus) {
  const im = svfHazir(k, r), q = SVF[k]; if (!im) return false;
  const o = boy / q.b; dus = dus || 0;
  c.save(); c.translate(x, y); if (dus) { c.rotate(-dir * 1.45 * dus); c.translate(0, -boy * .06 * dus); }
  c.scale(q.s ? -dir : dir, 1); c.drawImage(im, n * q.w, 0, q.w, q.h, -q.x * o, -q.y * o, q.w * o, q.h * o); c.restore(); return true;
}
function svfYuru(t, seed) { return Math.floor(t * 11 + seed * 8) % 8; }
/* vuruş döngüsü: per saniyede bir vurur, arada yerinde durur */
function svfVur(t, seed, per) { const p = (t / per + seed) % 1; return p < .42 ? Math.floor(p * 9) % 2 : 8 + Math.min(5, Math.floor((p - .42) / .58 * 6)); }
