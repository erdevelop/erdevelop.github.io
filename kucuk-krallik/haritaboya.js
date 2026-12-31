/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Dünya haritasını canlandırma (karolar ve oyun kuralları aynı kalır)
   · Boyalı zemin: harita bir kez çizildikten sonra renkleri yağlı boya tonlarına çekilir (daha doygun, sıcak),
     üstüne fırça dokusu ve fırça izi eklenir. Parça parça işlenir, telefonu kilitlemez.
   · Resimler: kaleler, kale kapısı (kuşatma), köyler, kaynak noktaları, kamplar, ejder ve hayvanlar artık
     oyunun yağlı boya resimleriyle çizilir (resim yüklenmezse eski çizim kullanılır).
   · Hareket: seferlerde ordu küçük asker resimleriyle yürür (toz bulutu, sancak; 17.131: zıplama yok, adım salınımı), yol çizgisi akar;
     NPC yürüyüşleri de sancaklı askerlerle görünür; kamplardan ve kalelerden duman tüter; kuş sürüleri geçer.
   Ana oyun betiğinden ÖNCE yüklenir; yalnızca tanımlar içerir. hbInit icerikInit içinden çağrılır. */

const HB_RES = {};
const HB_SURUM = { 'harita/kamp': 3, 'harita/kamp-kis': 1 }; [1, 3, 6, 10, 15, 20, 25, 30, 40, 50, 65, 80].forEach(function (v) { HB_SURUM['sahne/kale-sv' + v] = 2; ['elf', 'ork', 'buyucu'].forEach(function (h) { HB_SURUM['sahne/kale-' + h + '-sv' + v] = 2; }); }); // resim değişince sürümü artır (önbellek)
function hbIm(yol) {
  let im = HB_RES[yol];
  if (!im) { im = HB_RES[yol] = new Image(); im.decoding = 'async'; im.src = 'kucuk-krallik/' + yol + '.webp?v=' + (HB_SURUM[yol] || 1); }
  return im.complete && im.naturalWidth ? im : null;
}
/* resmi ayakları (x, y) noktasında olacak şekilde çiz; ay: resmin altından ayak payı (0–1) */
function hbCiz(c, im, x, y, w, ay, ters) {
  const h = w * im.naturalHeight / im.naturalWidth;
  if (ters) { c.save(); c.translate(x, 0); c.scale(-1, 1); c.drawImage(im, -w / 2, y - h * (1 - (ay || 0)), w, h); c.restore(); }
  else c.drawImage(im, x - w / 2, y - h * (1 - (ay || 0)), w, h);
}
function hbGolge(c, x, y, rx, ry, a) { c.fillStyle = 'rgba(30,24,12,' + (a || .28) + ')'; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 6.3); c.fill(); }
function hbDuman(c, x, y, now, sd, n) {
  for (let k = 0; k < (n || 3); k++) {
    const t = ((now / 1000 + sd + k * 1.3) % 3.9) / 3.9;
    c.fillStyle = 'rgba(232,226,214,' + (.42 * (1 - t)).toFixed(3) + ')';
    c.beginPath(); c.arc(x + t * 7 + Math.sin(t * 6 + sd) * 1.5, y - t * 26, 2.2 + t * 5.5, 0, 6.3); c.fill();
  }
}
function hbSancak(c, x, y0, y1, col, now) {
  c.strokeStyle = '#4a3a28'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x, y0); c.lineTo(x, y1); c.stroke();
  const w = Math.sin(now / 260 + x) * 1.6;
  c.fillStyle = col; c.beginPath(); c.moveTo(x, y1); c.quadraticCurveTo(x + 6, y1 + 1 + w, x + 12, y1 + 2.5 + w * .6); c.lineTo(x + 12, y1 + 8 + w * .6); c.quadraticCurveTo(x + 6, y1 + 7 + w, x, y1 + 6.5); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = .6; c.stroke();
}
/* ---------- yerleşimler ---------- */
let _hbEski = null;
function hbKale(c, x, y, col, sc, dim, tier, gor, sv, halk) {
  // gor: kale görünümü (kale.js, S.kale.s); resmi yüklendiyse o çizilir, yoksa ana kale
  // sv: ana bina seviyesi (17.397); verilirse taş kale kademesiyle (halk: kalehalk.js), özel görünüm kademenin boyuyla çizilir
  const kd = sv && typeof KL_KAD !== 'undefined' ? KL_KAD[klKad(sv)] : null, oz = gor && gor !== 'tas' && hbIm('sahne/kale-' + gor), ki = !oz && kd && (hbIm('sahne/' + klKadDosya(klKad(sv), halk || '')) || hbIm('sahne/' + klKadDosya(klKad(sv), '')));
  const im = oz || ki || hbIm('sahne/main'); if (!im) return _hbEski.wCastle(c, x, y, col, sc, dim, tier);
  tier = tier || 1; const w = 84 * sc * (kd ? (oz ? 1.08 * kd[1] : 1.25 * kd[4]) : .82 + .1 * tier), dy = ki ? kd[2] : .72, ay = y + 14 * sc;
  c.save(); if (dim) c.globalAlpha = .5;
  hbGolge(c, x + w * .04, ay - w * .05, w * .46, w * .14, .3);
  hbCiz(c, im, x, ay + w * .1, w, 0);
  hbSancak(c, x - w * .05, ay - w * (dy - .1), ay - w * (dy + .18), col || '#5E9C8A', Date.now());
  if (tier >= 3 && !ki) hbSancak(c, x - w * .36, ay - w * .42, ay - w * .62, col || '#5E9C8A', Date.now() + 500);
  if (!dim) hbDuman(c, x + w * .2, ay - w * (dy - .17), Date.now(), x * .01, 2);
  c.restore();
}
function hbKapi(c, x, y, dim) {
  const im = hbIm('sahne/wall'); if (!im) return _hbEski.wFort(c, x, y, dim);
  const w = 74; c.save(); if (dim) c.globalAlpha = .5;
  hbGolge(c, x + 3, y + 10, w * .46, w * .13, .3); hbCiz(c, im, x, y + 18, w, 0);
  hbSancak(c, x + w * .22, y - w * .5, y - w * .76, '#7a2a24', Date.now()); c.restore();
}
function hbKamp(c, x, y, war) {
  const im = (typeof WMEV === 'number' && WMEV === 0 && hbIm('harita/kamp-kis')) || hbIm('harita/kamp'); if (!im) return _hbEski.wCamp(c, x, y, war);
  const w = 64; hbGolge(c, x, y + 6, w * .42, w * .12, .26); hbCiz(c, im, x, y + 10, w, 0);
  hbDuman(c, x + 2, y - 6, Date.now(), x * .013, 3);
  if (war) hbSancak(c, x + 14, y - 8, y - 34, '#a8332a', Date.now());
}
const HB_KAYNAK = { w: 'sahne/wood', s: 'sahne/stone', i: 'sahne/iron', g: 'sahne/iron', f: 'sahne/farm' };
function hbKaynak(c, x, y, r) {
  const im = hbIm(HB_KAYNAK[r] || 'sahne/wood'); if (!im) return _hbEski.wSite(c, x, y, r);
  const w = r === 'f' ? 54 : 50; hbGolge(c, x, y + 6, w * .42, w * .12, .24); hbCiz(c, im, x, y + 12, w, 0);
  if (r === 'g') { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,200,60,.16)'; c.beginPath(); c.ellipse(x, y - 8, w * .38, w * .3, 0, 0, 6.3); c.fill(); c.restore(); c.font = '11px system-ui,"Apple Color Emoji",sans-serif'; c.textAlign = 'center'; c.fillText('🪙', x + 14, y - 20); }
}
const HB_KOY = ['sahne/mason', 'sahne/wood', 'sahne/store', 'sahne/saw'];
function hbKoy(c, x, y, r, own, dim) {
  const yol = HB_KOY[Math.abs(Math.round(x / 32) * 3 + Math.round(y / 16) * 5) % HB_KOY.length], im = hbIm(yol); if (!im) return _hbEski.wVillage(c, x, y, r, own, dim);
  const w = 46; c.save(); if (dim) c.globalAlpha = .55;
  hbGolge(c, x, y + 5, w * .42, w * .12, .24); hbCiz(c, im, x, y + 10, w, 0);
  if (own) hbSancak(c, x + 12, y - 6, y - 30, '#3f8a72', Date.now());
  c.restore();
}
/* yürüme: adım evresi alınan yola bağlı (ayak kaymaz), zıplama yok; gövde hafifçe iner-kalkar ve yana salınır */
function hbAdim(c, im, x, y, w, ters, ev, hiz, salin, inis) {
  const v = Math.max(0, Math.min(1, hiz)), bob = (1 - Math.cos(ev * 2)) * inis * v, ay = Math.sin(ev) * salin * v;
  c.save(); c.translate(x, y - bob); if (ay) c.rotate(ay); hbCiz(c, im, 0, 0, w, 0, ters); c.restore();
}
function hbHayvan(c, e, x, y, z, now) {
  const o = e.o, im = hbIm('harita/' + o.t); if (!im) return _hbEski.hayCiz(c, e, x, y, z, now);
  const sd = o.sd || 0, t = now / 2300 + sd, dx = Math.sin(t) * 9, dy = Math.cos(now / 3100 + sd * 1.7) * 4, sag = Math.cos(t) > 0;
  // gidip gelirken alınan toplam yol (dönüşte yavaşlar, durur, döner)
  const k = Math.floor((t + Math.PI / 2) / Math.PI), yol = (2 * k + (k % 2 ? 1 - Math.sin(t) : Math.sin(t) + 1)) * 9;
  const w = ({ kurt: 40, domuz: 34, ayi: 40, kaplan: 44, mamut: 54 }[o.t] || 40) * (1 + Math.min(.3, (o.lv || 1) * .012));
  const adim = w * .16, hiz = Math.min(1, Math.abs(Math.cos(t)) * 1.6);
  hbGolge(c, x + dx, y + dy + 2, w * .36, w * .1, .26);
  hbAdim(c, im, x + dx, y + dy + 3, w, sag, yol / adim * Math.PI * 2, hiz, o.t === 'mamut' ? .02 : .032, o.t === 'mamut' ? .5 : .35); // resimler sola bakıyor: sağa giderken çevir
  if (z > .7) wLabel(c, x, y + 12, kkL(HAYV[o.t].n[0], HAYV[o.t].n[1]) + ' Sv ' + o.lv);
}
/* ---------- yürüyen ordular ---------- */
function hbOrduTur(A) { const L = Object.keys(A || {}).filter(function (k) { return U[k] && A[k] > 0; }).sort(function (a, b) { return A[b] - A[a]; }); return L.length ? L.slice(0, 3) : ['inf']; }
function hbBirlik(c, x, y, turler, sol, col, now, yuk, dur) {
  // toz bulutu (yalnız yürürken)
  if (!dur) for (let k = 0; k < 4; k++) { const t = ((now / 700 + k * .25) % 1); c.fillStyle = 'rgba(196,170,128,' + (.32 * (1 - t)).toFixed(3) + ')'; c.beginPath(); c.arc(x + (sol ? 1 : -1) * (12 + t * 14), y + 1 - t * 4, 2 + t * 4, 0, 6.3); c.fill(); }
  const yer = [[0, 0], [-9, -3], [9, -3], [-4, 3], [5, 3]];
  hbGolge(c, x, y + 3, 22, 6, .22);
  for (let k = 0; k < Math.min(5, turler.length + 2); k++) {
    const tur = turler[k % turler.length], im = hbIm('harita/b-' + tur), p = yer[k], atli = tur === 'cav' || tur === 'cat';
    // tempolu yürüyüş: her asker kendi adımında, hafif iner-kalkar ve yana salınır; dururken yalnız hafif kıpırdar
    if (im) hbAdim(c, im, x + p[0] * 1.3, y + p[1], atli ? 30 : 23, !sol, dur ? now / 1500 + k * 2.1 : now / (atli ? 150 : 210) + k * 1.9, dur ? .35 : 1, atli ? .028 : .05, atli ? .45 : .32);
  }
  hbSancak(c, x - 2, y - 6, y - 30, col, now);
  if (yuk) { c.font = '11px system-ui,"Apple Color Emoji",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(yuk, x + 13, y - 22); }
}
function hbSefer(c, m, x, y, a, b, now) {
  if (!hbIm('harita/b-inf')) return false;
  if (m.ph === 'work') {
    const o = (S.mobj || []).find(function (q) { return q.id === m.target; }), r = (m.loot && m.loot.r) || (o && o.r) || 'w';
    hbToplama(c, x, y, r, (now - m.t0) / Math.max(1, m.t1 - m.t0), now, '#5fb36f', m.id);
    hbBirlik(c, x, y + 6, hbOrduTur(m.A), false, '#3f8a72', now, '', true); return true;
  }
  const sol = b[0] < a[0];
  hbBirlik(c, x, y + 6, hbOrduTur(m.A), sol, m.ph === 'go' ? '#a8332a' : '#3f8a72', now, m.ph === 'go' ? (m.res ? '🛒' : '') : (m.loot ? '📦' : ''));
  return true;
}
/* 17.334 (Erdal): "toplama yapılan yerde toplama yapıldığı anlaşılan bir şey olsun"
   Toplayan birliğin altında ilerleme halkası, üstünde yükselen kaynak simgeleri ve iş kıvılcımları. */
const HB_TOP_EMO = { w: '🪵', s: '🪨', i: '⛓️', g: '🪙', f: '🌾' };
function hbToplama(c, x, y, r, f, now, col, tohum) {
  f = Math.max(0, Math.min(1, f || 0)); let sd = 0; for (const ch of String(tohum || '')) sd = (sd * 31 + ch.charCodeAt(0)) % 997;
  c.save();
  // zemin halkası + ilerleme yayı
  c.beginPath(); c.ellipse(x, y + 8, 30, 13, 0, 0, 6.3); c.fillStyle = 'rgba(30,40,30,.18)'; c.fill();
  c.lineWidth = 4; c.strokeStyle = 'rgba(20,20,20,.35)'; c.stroke();
  c.beginPath(); c.ellipse(x, y + 8, 30, 13, 0, -Math.PI / 2, -Math.PI / 2 + f * Math.PI * 2); c.lineWidth = 4; c.lineCap = 'round'; c.strokeStyle = col || '#5fb36f'; c.stroke();
  // iş kıvılcımları / talaş
  for (let k = 0; k < 5; k++) { const t = ((now / 650 + k * .2 + sd * .01) % 1), a = (k * 1.3 + sd) % 6.28; c.fillStyle = r === 'w' ? 'rgba(196,150,90,' + (.8 * (1 - t)).toFixed(2) + ')' : r === 'g' ? 'rgba(255,214,102,' + (.85 * (1 - t)).toFixed(2) + ')' : 'rgba(200,200,190,' + (.8 * (1 - t)).toFixed(2) + ')'; c.beginPath(); c.arc(x + Math.cos(a) * (6 + t * 16), y - 4 - t * 14 + t * t * 10, 1.6 + (1 - t) * 1.4, 0, 6.3); c.fill(); }
  // yükselen kaynak simgeleri
  const im = hbIm('ikon/k-' + r);
  for (let k = 0; k < 3; k++) {
    const t = ((now / 1800 + k / 3 + sd * .003) % 1), al = t < .15 ? t / .15 : 1 - (t - .15) / .85, px = x + (k - 1) * 12 + Math.sin(now / 500 + k) * 2, py = y - 30 - t * 26;
    c.globalAlpha = Math.max(0, al) * .95;
    if (im) c.drawImage(im, px - 8, py - 8, 16, 16);
    else { c.font = '13px system-ui,"Apple Color Emoji","Segoe UI Emoji",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(HB_TOP_EMO[r] || '⛏️', px, py); }
  }
  c.globalAlpha = 1;
  // sallanan kazma
  c.translate(x + 20, y - 18); c.rotate(Math.sin(now / 160 + sd) * .6); c.font = '14px system-ui,"Apple Color Emoji","Segoe UI Emoji",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(r === 'w' ? '🪓' : '⛏️', 0, 0);
  c.restore();
}
function hbYuruyus(c, x, y, a, b, col, now, ph, yuk) {
  if (!hbIm('harita/b-inf')) return false;
  hbBirlik(c, x, y + 6, ['inf', 'spear', 'cav'], b[0] < a[0], col, now, ph === 'back' && yuk ? '📦' : '');
  return true;
}
/* ---------- kuş sürüleri (ekran üstünde) ---------- */
function hbKuslar(c, cw, ch, dpr, now) {
  c.save(); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.strokeStyle = 'rgba(40,34,28,.55)'; c.lineWidth = 1.1;
  for (let s = 0; s < 2; s++) {
    const T = 38000 + s * 15000, t = ((now + s * 17000) % T) / T, bx = -60 + t * (cw + 120), by = ch * (.18 + .3 * s) + Math.sin(t * 6 + s) * 18;
    for (let k = 0; k < 5; k++) {
      const x = bx - (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 9 - Math.ceil(k / 2) * 6, y = by + Math.ceil(k / 2) * 6, f = Math.sin(now / 140 + k) * 2.2;
      c.beginPath(); c.moveTo(x - 4, y - f * .5); c.quadraticCurveTo(x - 2, y - 2 - f, x, y); c.quadraticCurveTo(x + 2, y - 2 - f, x + 4, y - f * .5); c.stroke();
    }
  }
  c.restore();
}
/* ---------- boyalı zemin ---------- */
let HB_GUR = null, _hbBoya = -1;
function hbGurultu() {
  if (HB_GUR) return HB_GUR; const N = 256, A = new Float32Array(N * N), B = new Float32Array(N * N);
  for (let i = 0; i < N * N; i++) A[i] = Math.random();
  // yumuşat (lekeler) ve yatay-çapraz fırça izi
  const yum = function (S, r, dx, dy) { const T = new Float32Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let s = 0; for (let k = -r; k <= r; k++) s += S[((y + k * dy + N * 4) % N) * N + ((x + k * dx + N * 4) % N)]; T[y * N + x] = s / (2 * r + 1); } return T; };
  let L = yum(yum(A, 3, 1, 0), 3, 0, 1); L = yum(yum(L, 2, 1, 0), 2, 0, 1);
  const F = yum(A, 6, 2, 1);
  let a0 = 1, a1 = 0, f0 = 1, f1 = 0; for (let i = 0; i < N * N; i++) { a0 = Math.min(a0, L[i]); a1 = Math.max(a1, L[i]); f0 = Math.min(f0, F[i]); f1 = Math.max(f1, F[i]); }
  for (let i = 0; i < N * N; i++) { B[i] = (L[i] - a0) / (a1 - a0) - .5; A[i] = (F[i] - f0) / (f1 - f0) - .5; }
  HB_GUR = { N: N, L: B, F: A }; return HB_GUR;
}
function hbBoyaAdim() {
  if (_hbBoya < 0 || !WTERC || !WTERX) return; const G = hbGurultu(), N = G.N, W = WTERC.width, H = WTERC.height, t0 = performance.now();
  while (_hbBoya < H && performance.now() - t0 < 14) {
    const sat = Math.min(48, H - _hbBoya), img = WTERX.getImageData(0, _hbBoya, W, sat), d = img.data;
    for (let yy = 0; yy < sat; yy++) {
      const Y = _hbBoya + yy, ry = (Y % N) * N, ry2 = ((Y >> 1) % N) * N;
      for (let x = 0, o = yy * W * 4; x < W; x++, o += 4) {
        let r = d[o], g = d[o + 1], b = d[o + 2];
        const l = .3 * r + .59 * g + .11 * b, su = b > r + 12 && b > g - 4;
        // doygunluk ve sıcaklık (su serin kalsın)
        const sk = su ? 1.15 : 1.34; r = l + (r - l) * sk; g = l + (g - l) * sk; b = l + (b - l) * sk;
        if (!su) { r *= 1.03; b *= .9; } // sıcak, canlı çimen ve toprak
        // kontrast
        r = (r - 128) * 1.12 + 118; g = (g - 128) * 1.12 + 118; b = (b - 128) * 1.12 + 118;
        // fırça lekesi + fırça izi
        const n = 1 + G.L[ry2 + ((x >> 1) % N)] * .24 + G.F[ry + (x % N)] * .13;
        d[o] = r * n; d[o + 1] = g * n; d[o + 2] = b * n;
      }
    }
    WTERX.putImageData(img, 0, _hbBoya); _hbBoya += sat;
  }
  if (_hbBoya >= H) _hbBoya = -2;
}
function hbInit() {
  if (typeof wCastle !== 'function') return;
  _hbEski = { wCastle: wCastle, wFort: wFort, wCamp: wCamp, wSite: wSite, wVillage: wVillage, hayCiz: typeof hayCiz === 'function' ? hayCiz : function () { } };
  wCastle = hbKale; wFort = hbKapi; wCamp = hbKamp; wSite = hbKaynak; wVillage = hbKoy; if (typeof hayCiz === 'function') hayCiz = hbHayvan;
  // resimleri önceden yükle
  ['sahne/main', 'sahne/wall', 'harita/kamp', 'harita/ejder', 'sahne/wood', 'sahne/stone', 'sahne/iron', 'sahne/farm', 'sahne/store', 'sahne/saw', 'sahne/mason', 'harita/kurt', 'harita/domuz', 'harita/ayi', 'harita/kaplan', 'harita/mamut', 'harita/b-inf', 'harita/b-spear', 'harita/b-arch', 'harita/b-cav', 'harita/b-cat'].forEach(function (y) { kkSonra(function () { hbIm(y); }); });
  try { if (S.kale && S.kale.s && S.kale.s !== 'tas') hbIm('sahne/kale-' + S.kale.s); } catch (e) { }
  // zemin bittiğinde boyama başlasın; her karede biraz işlensin
  if (typeof wTerStep === 'function') {
    const eskiAdim = wTerStep;
    wTerStep = function () { const r = eskiAdim.apply(this, arguments); if (wTerRow < 0 && _hbBoya === -1 && WTERC) _hbBoya = 0; return r; };
  }
  if (typeof kkHaritaHava === 'function') {
    const eskiHava = kkHaritaHava;
    kkHaritaHava = function (c, cw, ch, dpr, now) { try { if (_hbBoya >= 0) hbBoyaAdim(); hbKuslar(c, cw, ch, dpr, now); } catch (e) { } return eskiHava.apply(this, arguments); };
  }
}
