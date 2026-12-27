/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık 17.39 · Daha gerçekçi dünya haritası (oyun kuralları değişmez, yalnız görünüm)
   · Kabartma ışığı, su derinliği, orman örtüsü: harita.js wTerColor içinde.
   · Sık ormanlar: orman çekirdeğine ek ağaçlar (hgOrmanEk).
   · Nehirler denize doğru genişler (hgNehir); yollar kenarlı ve teker izli (hgYol);
     tarlalar düzensiz parseller, çit ve çalı sınırlarıyla, köylerin çevresinde de (hgTarla).
   · Kıyıya vuran dalga köpüğü (hgKiyi), yumuşak bulut gölgeleri ve uzaktan bakınca bulutlar (hgBulut).
   · Atmosfer: kenarlarda hafif pus, saate göre ışık (şafak, akşam, gece; gece kalede ışık).
   · Resim yuvaları: HG_RESIM listesine eklenen resimler (kucuk-krallik/harita/<ad>.webp) kendiliğinden kullanılır:
     ağaç, dağ, kaya resimleri; zemin dokuları (yalnız aydınlık bilgisi alınır, renk ve mevsim korunur);
     kaynak noktası ve köy resimleri. Liste boşken her şey kodla çizilir.
   Yalnızca tanımlar ve harita işlevlerini sarmalama içerir. */

/* Var olan resimler: ad → sürüm. Örnek: 'agac-cam-1': 1. Mevsim eki: -kis, -bahar, -sonbahar (yoksa ana resim). */
const HG_RESIM = { 'koy-1': 1, 'koy-2': 1, 'koy-3': 1, 'koy-4': 1, 'doku-cimen': 1, 'doku-toprak': 1, 'doku-kaya': 1, 'doku-kum': 1, 'doku-kar': 1, 'cam-1': 1, 'cam-2': 1, 'cam-1-kis': 1, 'cam-2-kis': 1, 'agac-1': 1, 'agac-2': 1, 'agac-1-bahar': 1, 'agac-2-bahar': 1, 'agac-1-sonbahar': 1, 'agac-2-sonbahar': 1, 'agac-1-kis': 1, 'agac-2-kis': 1, 'dag-1': 1, 'dag-2': 1, 'dag-3': 1, 'dag-1-kis': 1, 'dag-2-kis': 1, 'dag-3-kis': 1, 'kaya-1': 1, 'kaya-2': 1, 'kaynak-odun': 1, 'kaynak-tas': 1, 'kaynak-demir': 1, 'kaynak-altin': 1, 'kaynak-tarla': 1 };
const HG_IM = {};
let hgYenidenCiz = false;
function hgIm(ad) {
  if (!HG_RESIM[ad]) return null;
  let im = HG_IM[ad];
  if (!im) {
    im = HG_IM[ad] = new Image(); im.decoding = 'async';
    im.onload = function () { if (typeof WTERC !== 'undefined' && WTERC) hgYenidenCiz = true; };
    im.src = 'kucuk-krallik/harita/' + ad + '.webp?v=' + HG_RESIM[ad];
  }
  return im.complete && im.naturalWidth ? im : null;
}
function hgMevIm(ad) { const e = ['-kis', '-bahar', '', '-sonbahar'][typeof WMEV === 'number' ? WMEV : 2]; return (e && hgIm(ad + e)) || hgIm(ad); }
/* bir türün var olan çeşitlerinden birini seç (ad-1, ad-2, …) */
function hgCesit(tur, h) {
  const e = ['-kis', '-bahar', '', '-sonbahar'][typeof WMEV === 'number' ? WMEV : 2], L = [];
  for (let i = 1; i <= 4; i++) { const ad = tur + '-' + i; if ((e && HG_RESIM[ad + e]) || HG_RESIM[ad]) L.push(ad); }
  if (!L.length) return null; return hgMevIm(L[Math.floor(h * 97) % L.length]);
}
/* ağaç gibi çok küçük çizilen resimleri önce küçült (daha temiz görünüm, daha hızlı çizim) */
const HG_KUCUK = new Map();
function hgKucuk(im, H) {
  const k = im.src + '|' + H; let cv = HG_KUCUK.get(k); if (cv) return cv;
  let src = im, w = im.naturalWidth, h = im.naturalHeight;
  while (h / 2 >= H) { const t = document.createElement('canvas'); t.width = Math.round(w / 2); t.height = Math.round(h / 2); t.getContext('2d').drawImage(src, 0, 0, t.width, t.height); src = t; w = t.width; h = t.height; }
  cv = document.createElement('canvas'); cv.height = H; cv.width = Math.max(1, Math.round(w * H / h)); cv.getContext('2d').drawImage(src, 0, 0, cv.width, cv.height);
  HG_KUCUK.set(k, cv); return cv;
}
function hgCizH(c, im, x, y, hh, ters) { // yüksekliğe göre çiz
  const cv = hgKucuk(im, 48), w = hh * cv.width / cv.height;
  if (ters) { c.save(); c.translate(x, 0); c.scale(-1, 1); c.drawImage(cv, -w / 2, y - hh, w, hh); c.restore(); }
  else c.drawImage(cv, x - w / 2, y - hh, w, hh);
}
function hgCiz(c, im, x, y, w, ters) {
  const h = w * im.naturalHeight / im.naturalWidth;
  if (ters) { c.save(); c.translate(x, 0); c.scale(-1, 1); c.drawImage(im, -w / 2, y - h, w, h); c.restore(); }
  else c.drawImage(im, x - w / 2, y - h, w, h);
}

/* ---------- 1: resimli ağaç, dağ, kaya (resim yoksa false → kodla çizilir) ---------- */
function hgDeco(c, it) {
  const x = it.x, y = it.y, h = it.h;
  if (it.t === 'm') {
    const im = hgCesit('dag', h); if (!im) return false;
    const s = 14 + (it.e - .6) * 90 + h * 8, w = s * 2.3;
    c.fillStyle = 'rgba(50,60,50,.2)'; c.beginPath(); c.ellipse(x + s * .3, y + 2, s * 1.05, s * .3, 0, 0, 6.3); c.fill();
    hgCiz(c, im, x, y + s * .12, w, h > .5); return true;
  }
  if (it.t === 'r') { const im = hgCesit('kaya', h); if (!im) return false; hgCizH(c, im, x, y + 1, 8 + h * 3, h > .99); return true; }
  const im = hgCesit(it.t === 'c' ? 'cam' : 'agac', h); if (!im) return false;
  const s = 4.6 + h * 3.4;
  c.fillStyle = 'rgba(40,70,40,.22)'; c.beginPath(); c.ellipse(x + s * .6, y + 1, s * .95, s * .35, 0, 0, 6.3); c.fill();
  hgCizH(c, im, x, y + 1, s * (it.t === 'c' ? 2.9 : 2.6), (h * 13 % 1) > .5); return true;
}

/* ---------- 5: orman çekirdeğinde sık ağaç ---------- */
function hgOrmanEk(items, near, roadNear) {
  for (let gu = -1; gu < WN + 1; gu += .24) for (let gv = -1; gv < WN + 1; gv += .24) {
    const u = gu + (wHash(gu * 41 | 0, gv * 23 | 0) - .5) * .22, v = gv + (wHash(gv * 37 | 0, gu * 19 | 0) - .5) * .22;
    const e = wField(WEL, u, v); if (e < .16 || e > .58) continue;
    const m = wField(WMO, u, v), fo = wSm(.54, .62, m) * wSm(.58, .48, e); if (fo < .05) continue;
    if (wHash(u * 113 | 0, v * 71 | 0) > fo * (.4 + .45 * wSeyrek(u, v))) continue;
    const p = wIso(u, v); if (near(u, v, 1.15) || roadNear(p[0], p[1])) continue;
    items.push({ y: p[1], t: e > .42 || wHash(u * 17 | 0, v * 29 | 0) < .4 ? 'c' : 'd', x: p[0], h: wHash(u * 59 | 0, v * 67 | 0) });
  }
}

/* ---------- 4: nehir, denize doğru genişler ---------- */
function hgNehir(c, P) {
  const n = P.length; if (n < 3) return false; const kis = typeof WMEV === 'number' && WMEV === 0;
  const pas = [[7.5, 'rgb(128,152,138)'], [5.2, kis ? '#B9D6E2' : '#8FC0D8'], [1.6, 'rgba(232,246,250,.55)']];
  c.lineCap = 'round'; c.lineJoin = 'round';
  pas.forEach(function (ps) {
    for (let a = 0; a < n - 1; a += 10) {
      const b = Math.min(n - 1, a + 11), k = (a + b) / 2 / n, w = ps[0] * (.5 + 1.25 * k * k);
      c.beginPath(); c.moveTo(P[a][0], P[a][1]);
      for (let q = a + 1; q < b; q++) { const mx = (P[q][0] + P[q + 1][0]) / 2, my = (P[q][1] + P[q + 1][1]) / 2; c.quadraticCurveTo(P[q][0], P[q][1], mx, my); }
      c.lineTo(P[b][0], P[b][1]); c.lineWidth = w; c.strokeStyle = ps[1]; c.stroke();
    }
  });
  return true;
}

/* ---------- 6: yol (kenar gölgesi, toprak, teker izi) ---------- */
function hgYol(c, r, p) {
  const kis = WMEV === 0, w = r.w, ofs = function (d) {
    const dx = p[2][0] - p[0][0], dy = p[2][1] - p[0][1], L = Math.hypot(dx, dy) || 1, nx = -dy / L * d, ny = dx / L * d * .5;
    return [[p[0][0] + nx, p[0][1] + ny], [p[1][0] + nx, p[1][1] + ny], [p[2][0] + nx, p[2][1] + ny]];
  }, ciz = function (q, lw, col, dash) { c.beginPath(); c.moveTo(q[0][0], q[0][1]); c.quadraticCurveTo(q[1][0], q[1][1], q[2][0], q[2][1]); c.lineWidth = lw; c.strokeStyle = col; c.lineCap = 'round'; c.setLineDash(dash || []); c.stroke(); c.setLineDash([]); };
  ciz(p, w * 8.5, 'rgba(96,80,50,.22)');
  ciz(p, w * 6, kis ? '#D9D2C2' : '#C9B488');
  ciz(p, w * 4.6, kis ? '#E9E5DC' : '#DCCAA0');
  ciz(ofs(w * 1.25), .8, kis ? 'rgba(150,140,120,.45)' : 'rgba(140,110,70,.5)', [7, 2]);
  ciz(ofs(-w * 1.25), .8, kis ? 'rgba(150,140,120,.45)' : 'rgba(140,110,70,.5)', [5, 3]);
  return true;
}

/* ---------- 6: tarla parselleri, çit ve çalı ---------- */
const HG_TARLA = [
  ['#EEF1F2', '#E4E8EA', '#F2F2EE', '#DFE5E6'], // kış
  ['#9CC07A', '#B7A57C', '#A8C985', '#C4B184'], // bahar (taze ekin, sürülmüş toprak)
  ['#CDBF80', '#B4C886', '#D6C58C', '#A6BD7C'], // yaz
  ['#C9A060', '#AE8A60', '#C2B070', '#A27E58']  // sonbahar
];
function hgParsel(c, u, v, a, b, sd, col, cit, cali) {
  const J = function (k) { return (wHash(sd * 7 + k, sd * 3 - k) - .5) * .28; };
  const K = [[u - a + J(1), v - b + J(2)], [u + a + J(3), v - b + J(4)], [u + a + J(5), v + b + J(6)], [u - a + J(7), v + b + J(8)]].map(function (q) { return wIso(q[0], q[1]); });
  c.beginPath(); c.moveTo(K[0][0], K[0][1]); for (let i = 1; i < 4; i++) c.lineTo(K[i][0], K[i][1]); c.closePath(); c.fillStyle = col; c.fill();
  // sürüm izleri (parselin uzun kenarına paralel)
  c.save(); c.clip(); c.strokeStyle = 'rgba(110,90,50,.2)'; c.lineWidth = .7; c.beginPath();
  const yon = a > b, N = 7;
  for (let k = 1; k < N; k++) { const t = k / N, A = yon ? [K[0][0] + (K[3][0] - K[0][0]) * t, K[0][1] + (K[3][1] - K[0][1]) * t] : [K[0][0] + (K[1][0] - K[0][0]) * t, K[0][1] + (K[1][1] - K[0][1]) * t], B = yon ? [K[1][0] + (K[2][0] - K[1][0]) * t, K[1][1] + (K[2][1] - K[1][1]) * t] : [K[3][0] + (K[2][0] - K[3][0]) * t, K[3][1] + (K[2][1] - K[3][1]) * t]; c.moveTo(A[0], A[1]); c.lineTo(B[0], B[1]); }
  c.stroke(); c.restore();
  c.strokeStyle = 'rgba(110,96,60,.3)'; c.lineWidth = .6; c.beginPath(); c.moveTo(K[0][0], K[0][1]); for (let i = 1; i < 4; i++) c.lineTo(K[i][0], K[i][1]); c.closePath(); c.stroke();
  if (cit) { // ahşap çit: iki kenar, direkli
    c.strokeStyle = '#8A6A44'; c.lineWidth = .9; c.beginPath(); c.moveTo(K[3][0], K[3][1] - 1.5); c.lineTo(K[2][0], K[2][1] - 1.5); c.lineTo(K[1][0], K[1][1] - 1.5); c.stroke();
    c.fillStyle = '#6E5234'; [[3, 2], [2, 1]].forEach(function (e) { for (let t = 0; t <= 1.001; t += .25) { const x = K[e[0]][0] + (K[e[1]][0] - K[e[0]][0]) * t, y = K[e[0]][1] + (K[e[1]][1] - K[e[0]][1]) * t; c.fillRect(x - .5, y - 3, 1, 3); } });
  }
  if (cali) { // çalı sınırı
    c.fillStyle = WMEV === 0 ? '#C9D3CF' : WMEV === 3 ? '#9A7A44' : '#5E8C56';
    for (let t = 0; t <= 1.001; t += .12) { const x = K[0][0] + (K[1][0] - K[0][0]) * t, y = K[0][1] + (K[1][1] - K[0][1]) * t; c.beginPath(); c.arc(x, y - 1, 1.6 + wHash(sd, t * 50 | 0) * .8, 0, 6.3); c.fill(); }
  }
}
function hgTarla(c) {
  const P = HG_TARLA[typeof WMEV === 'number' ? WMEV : 2];
  const grup = function (mrk, adet, r0, r1, sd0) {
    for (let n = 0; n < adet; n++) {
      const sd = sd0 + n, a0 = n * 2.39996 + sd0, r = r0 + wHash(n, sd0 + 7) * (r1 - r0), u = mrk[0] + r * Math.cos(a0), v = mrk[1] + r * Math.sin(a0);
      const e = wField(WEL, u, v); if (e < .16 || e > .5) continue;
      if (wField(WMO, u, v) > .6) continue;
      const a = .22 + wHash(sd, 3) * .22, b = .16 + wHash(3, sd) * .2;
      hgParsel(c, u, v, a, b, sd, P[(n + sd0) % 4], wHash(sd, 9) > .55, wHash(9, sd) > .6);
    }
  };
  grup(WFIX.me, 26, 1.7, 3.6, 0);
  WFIX.npc.forEach(function (q, qi) { grup(q, 8, 1.5, 2.9, 100 + qi * 20); });
  WFIX.lords.forEach(function (q, qi) { grup(q, 7, 1.5, 2.8, 300 + qi * 20); });
  if (typeof WTERP !== 'undefined' && WTERP) WTERP.forEach(function (q, qi) { grup(q, 3, .8, 1.5, 500 + qi * 7); });
}

/* ---------- 4: kıyı dalgaları (her karede, yalnız görünen kısım) ---------- */
let HG_KIYI = [];
function hgKiyiHazirla() {
  HG_KIYI = [];
  for (let u = -3; u < WN + 3; u += .3) for (let v = -3; v < WN + 3; v += .3) {
    const uu = u + (wHash(u * 31 | 0, v * 17 | 0) - .5) * .2, vv = v + (wHash(v * 29 | 0, u * 13 | 0) - .5) * .2, e = wField(WEL, uu, vv);
    if (e < .07 || e >= .095) continue;
    const gx = wField(WEL, uu + .15, vv) - wField(WEL, uu - .15, vv), gy = wField(WEL, uu, vv + .15) - wField(WEL, uu, vv - .15);
    let dx = (gx - gy) * WTW / 2, dy = (gx + gy) * WTH / 2; const L = Math.hypot(dx, dy); if (L < 1e-4) continue; dx /= L; dy /= L;
    const p = wIso(uu, vv); HG_KIYI.push([p[0], p[1], dx, dy, wHash(u * 7 | 0, v * 11 | 0)]);
  }
}
function hgKiyi(c, now, z, cw, ch) {
  if (!HG_KIYI.length || z < .28) return;
  const x0 = wcam.x - cw / 2 / z - 20, x1 = wcam.x + cw / 2 / z + 20, y0 = wcam.y - ch / 2 / z - 20, y1 = wcam.y + ch / 2 / z + 20, adim = z < .5 ? 2 : 1;
  const kova = [[], [], []];
  for (let i = 0; i < HG_KIYI.length; i += adim) {
    const k = HG_KIYI[i]; if (k[0] < x0 || k[0] > x1 || k[1] < y0 || k[1] > y1) continue;
    const ph = (now / 3400 + k[4]) % 1, a = Math.sin(ph * Math.PI); if (a < .2) continue;
    const d = (1 - ph) * 9, x = k[0] - k[2] * d, y = k[1] - k[3] * d, tx = -k[3] * 5, ty = k[2] * 2.6;
    kova[a > .75 ? 2 : a > .45 ? 1 : 0].push(x - tx, y - ty, x + tx * .2 + k[2] * 1.2, y + ty * .2 + k[3] * 1.2, x + tx, y + ty);
  }
  c.save(); c.lineCap = 'round'; c.lineWidth = 1.3;
  kova.forEach(function (K, j) {
    if (!K.length) return; c.strokeStyle = 'rgba(250,253,255,' + [.28, .5, .72][j] + ')'; c.beginPath();
    for (let q = 0; q < K.length; q += 6) { c.moveTo(K[q], K[q + 1]); c.quadraticCurveTo(K[q + 2], K[q + 3], K[q + 4], K[q + 5]); }
    c.stroke();
  });
  c.restore();
}

/* ---------- 8: bulut gölgeleri ve uzaktan bulutlar ---------- */
function hgBulut(c, B, now, z, cw, ch) {
  const t = now / 1000, vx0 = wcam.x - cw / 2 / z, vx1 = wcam.x + cw / 2 / z, vy0 = wcam.y - ch / 2 / z, vy1 = wcam.y + ch / 2 / z;
  const bulutA = Math.max(0, Math.min(.3, (.58 - z) * 1.1));
  for (let k = 0; k < 8; k++) {
    const r = 150 + wHash(k, 3) * 130, sp = 5 + wHash(k, 5) * 4, span = B.w + 1000;
    const cx = B.x0 - 500 + ((t * sp + wHash(k, 1) * span) % span), cy = B.y0 + B.h * (.08 + .84 * wHash(k, 2)) + Math.sin(t / 40 + k) * 30;
    if (cx + r * 1.6 < vx0 || cx - r * 1.6 > vx1 || cy + r < vy0 || cy - r * 2.2 > vy1) continue;
    c.save(); c.translate(cx, cy); c.scale(1, .5);
    let g = c.createRadialGradient(0, 0, r * .15, 0, 0, r); g.addColorStop(0, 'rgba(28,42,52,.14)'); g.addColorStop(.6, 'rgba(28,42,52,.08)'); g.addColorStop(1, 'rgba(28,42,52,0)');
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, 6.3); c.arc(r * .55, r * .25, r * .7, 0, 6.3); c.fill(); c.restore();
    if (bulutA > .01) { // bulutun kendisi: gölgenin sol üstünde, yüksekte
      c.save(); c.globalAlpha = bulutA; c.translate(cx - r * .35, cy - r * 1.1);
      for (let q = 0; q < 5; q++) {
        const ox = (q - 2) * r * .32 + (wHash(k, q) - .5) * r * .2, oy = -Math.abs(2 - q) * -r * .06 - wHash(q, k) * r * .12, rr = r * (.34 + wHash(q + 9, k) * .16);
        g = c.createRadialGradient(ox, oy, rr * .2, ox, oy, rr); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(.7, 'rgba(250,251,253,.6)'); g.addColorStop(1, 'rgba(250,251,253,0)');
        c.fillStyle = g; c.beginPath(); c.arc(ox, oy, rr, 0, 6.3); c.fill();
      }
      c.restore();
    }
  }
}

/* ---------- 8: pus ve saate göre ışık (ekran koordinatlarında) ---------- */
function hgSaat() { const d = new Date(); return d.getHours() + d.getMinutes() / 60; }
function hgIsik(c, cw, ch, dpr) {
  c.save(); c.setTransform(dpr, 0, 0, dpr, 0, 0);
  // kenarlarda hafif pus (uzaklık hissi)
  const R = Math.hypot(cw, ch) / 2; let g = c.createRadialGradient(cw / 2, ch / 2, R * .5, cw / 2, ch / 2, R * 1.05);
  g.addColorStop(0, 'rgba(226,234,238,0)'); g.addColorStop(1, 'rgba(226,234,238,.26)'); c.fillStyle = g; c.fillRect(0, 0, cw, ch);
  g = c.createLinearGradient(0, 0, 0, ch * .22); g.addColorStop(0, 'rgba(232,238,242,.2)'); g.addColorStop(1, 'rgba(232,238,242,0)'); c.fillStyle = g; c.fillRect(0, 0, cw, ch * .22);
  // saate göre ton
  const h = hgSaat(), gece = h >= (typeof GECE_BAS === 'number' ? GECE_BAS : 21) || h < (typeof GECE_BIT === 'number' ? GECE_BIT : 6);
  const yum = function (a, b, x) { return wSm(a, b, x); };
  const safak = gece ? 0 : yum(6, 6.6, h) * yum(8.5, 7.5, h), aksam = gece ? 0 : yum(16.5, 18, h) * yum(21, 20, h);
  if (safak > .01) { c.globalCompositeOperation = 'soft-light'; c.globalAlpha = .3 * safak; c.fillStyle = '#ffb48c'; c.fillRect(0, 0, cw, ch); }
  if (aksam > .01) { c.globalCompositeOperation = 'soft-light'; c.globalAlpha = .28 * aksam; c.fillStyle = '#ff9a4a'; c.fillRect(0, 0, cw, ch); c.globalCompositeOperation = 'multiply'; c.globalAlpha = .08 * aksam; c.fillStyle = '#e0a070'; c.fillRect(0, 0, cw, ch); }
  if (gece) {
    c.globalCompositeOperation = 'multiply'; c.globalAlpha = .42; c.fillStyle = '#4a5a8c'; c.fillRect(0, 0, cw, ch);
    // kalende ve köylerde yanan ışıklar
    c.globalCompositeOperation = 'lighter'; c.globalAlpha = 1; const z = wcam.z;
    const isik = function (i, j, r, a) { const p = wIso(i, j), x = (p[0] - wcam.x) * z + cw / 2, y = (p[1] - 18 - wcam.y) * z + ch / 2; if (x < -r || y < -r || x > cw + r || y > ch + r) return; const q = c.createRadialGradient(x, y, 2, x, y, r); q.addColorStop(0, 'rgba(255,190,100,' + a + ')'); q.addColorStop(1, 'rgba(255,170,80,0)'); c.fillStyle = q; c.fillRect(x - r, y - r, r * 2, r * 2); };
    const k = typeof KXY === 'function' ? KXY() : WFIX.me; isik(k[0], k[1], 70 * z, .32);
    WFIX.lords.concat(WFIX.npc).forEach(function (q) { isik(q[0], q[1], 46 * z, .2); });
    if (typeof S !== 'undefined' && S && S.ter && typeof WTERP !== 'undefined') WTERP.forEach(function (q, n) { if (S.ter[n]) isik(q[0], q[1], 32 * z, .18); });
  }
  c.restore();
}

/* ---------- 3: zemin dokuları (yalnız aydınlık; renk ve mevsim korunur) ---------- */
const HG_DOKU = ['cimen', 'toprak', 'kaya', 'kum', 'kar'];
let HG_DL = null;
function hgBitti() { for (const k in HG_RESIM) if (!HG_IM[k] || !HG_IM[k].complete) return false; return true; }
function hgDokuHazir() {
  if (HG_DL) return HG_DL;
  const L = {}; let var_ = false;
  for (const ad of HG_DOKU) {
    const im = hgIm('doku-' + ad); if (!HG_RESIM['doku-' + ad]) continue; if (!im) return null; // biri yükleniyor: bekle
    const cv = document.createElement('canvas'); cv.width = cv.height = 256; const x = cv.getContext('2d'); x.drawImage(im, 0, 0, 256, 256);
    const d = x.getImageData(0, 0, 256, 256).data, A = new Float32Array(65536); let top = 0;
    for (let i = 0; i < 65536; i++) { A[i] = d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11; top += A[i]; }
    const ort = top / 65536 || 1; for (let i = 0; i < 65536; i++) A[i] = A[i] / ort - 1; L[ad] = A; var_ = true;
  }
  if (!var_) return null; HG_DL = L; return L;
}
function hgDetay(c, u, v, px, row) {
  const L = HG_DL; const e = wField(WEL, u, v); if (e < .1) return c;
  const m = wField(WMO, u, v), i = ((row * 2) & 255) * 256 + (px & 255);
  const w = { kum: wSm(.15, .11, e), kaya: wSm(.5, .64, e), kar: WMEV === 0 ? .8 : wSm(.78, .9, e) }, kalan = Math.max(0, 1 - w.kum - w.kaya);
  w.toprak = kalan * wSm(.42, .3, m) * .8; w.cimen = Math.max(0, kalan - w.toprak);
  let f = 0, top = 0; for (const k in w) if (L[k] && w[k] > 0) { f += L[k][i] * w[k]; top += w[k]; }
  if (!top) return c; const s = 1 + f / top * .6; return [c[0] * s, c[1] * s, c[2] * s];
}

/* ---------- 7: harita için kaynak ve köy resimleri ---------- */
function hgYapiResim() {
  if (typeof HB_KAYNAK === 'object') { const M = { w: 'odun', s: 'tas', i: 'demir', g: 'altin', f: 'tarla' }; for (const k in M) if (HG_RESIM['kaynak-' + M[k]]) HB_KAYNAK[k] = 'harita/kaynak-' + M[k]; }
  if (typeof HB_KOY === 'object') { const K = []; for (let i = 1; i <= 4; i++) if (HG_RESIM['koy-' + i]) K.push('harita/koy-' + i); for (let i = 0; i < HB_KOY.length && K.length; i++) HB_KOY[i] = K[i % K.length]; }
}

/* ---------- kurulum: harita işlevlerini sarmala ---------- */
(function hgKur() {
  if (typeof wTerDeco !== 'function') return;
  const hepsi = function () { for (const k in HG_RESIM) hgIm(k); }; kkSonra(hepsi); // açılışı bekletmesin; harita daha önce açılırsa mapAc yükler
  hgYapiResim();
  const eskiDeco = wTerDeco;
  wTerDeco = function () { const r = eskiDeco.apply(this, arguments); try { hgKiyiHazirla(); } catch (e) { } return r; };
  const eskiBas = wTerStart;
  wTerStart = function () {
    // harita, resimler inmeden açıldıysa: hepsi gelince arazi bir kez resimli çizilir
    if (hgYenidenCiz && WTERC && wTerRow < 0 && hgBitti()) { WTERC = null; hgYenidenCiz = false; }
    const yeni = !WTERC; if (yeni) { try { wTerDetay = hgDokuHazir() ? hgDetay : null; } catch (e) { wTerDetay = null; } }
    return eskiBas.apply(this, arguments);
  };
  if (typeof mapAc === 'function') { // harita çizildikten sonra yüklenen resim varsa, bir sonraki açılışta yeniden çiz
    const eskiAc = mapAc;
    mapAc = function () { try { hepsi(); if (hgYenidenCiz && WTERC && wTerRow < 0) { WTERC = null; hgYenidenCiz = false; } } catch (e) { } return eskiAc.apply(this, arguments); };
  }
  if (typeof kkHaritaHava === 'function') {
    const eskiHava = kkHaritaHava;
    kkHaritaHava = function (c, cw, ch, dpr) { try { hgIsik(c, cw, ch, dpr); } catch (e) { } return eskiHava.apply(this, arguments); };
  }
})();
