/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Uzay İstilacıları — sıra sıra yürüyerek inen uzaylıları gemiyle vur. Kenara varan sıra bir basamak iner; azaldıkça hızlanırlar.
   Kalkanlar mermiyle aşınır, arada bir üstten gizemli gemi geçer. Uzaylılar yere inerse ya da canın biterse oyun biter.
   Dokunmatik: parmağını ekranda sürükle, gemi takip eder; dokunduğun sürece ateş eder. Klavye: ← → ve boşluk. */
(function () {
'use strict';
const W = 360, H = 540, KOL = 9, SIR = 5, AX = 30, AY = 26, ALT = 500;
const RENK = ['#f9a8d4', '#c4b5fd', '#93c5fd', '#86efac', '#fde68a'], PUAN = [30, 20, 20, 10, 10];
function kalkanlar() { const K = []; for (let k = 0; k < 4; k++) { const x0 = 30 + k * 85; for (let y = 0; y < 5; y++) for (let x = 0; x < 9; x++) { if (y === 0 && (x === 0 || x === 8)) continue; if (y >= 3 && x >= 3 && x <= 5) continue; K.push({ x: x0 + x * 6, y: 430 + y * 6, c: 3 }); } } return K; }
function dalga(S) {
  S.A = []; const y0 = Math.min(150, 80 + (S.dalga - 1) * 12);
  for (let r = 0; r < SIR; r++) for (let k = 0; k < KOL; k++) S.A.push({ x: 30 + k * AX, y: y0 + r * AY, r, can: 1 });
  S.yon = 1; S.adimT = 0; S.kare = 0; S.M = []; S.B = []; S.ufo = null; S.ufoT = 12000 + Math.random() * 8000;
}
function yeni(G, sec) { const S = { x: W / 2, can: 3, puan: 0, dalga: 1, K: kalkanlar(), olT: 0, atesT: 0, ses: [], P: [], bitti: false, yaz: '' }; dalga(S); S.yaz = sec && sec.onizleme ? '' : '1. dalga'; S.yazT = 1400; return S; }
function patla(S, x, y, renk, n) { for (let i = 0; i < (n || 10); i++) { const a = Math.random() * 7, v = 40 + Math.random() * 120; S.P.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 450, renk }); } }
function kalkanVur(S, b) { for (const k of S.K) if (k.c > 0 && Math.abs(b.x - (k.x + 3)) < 5 && Math.abs(b.y - (k.y + 3)) < 6) { k.c--; return true; } return false; }
function adim(S, dt, G) {
  const s = dt / 1000;
  S.P.forEach(p => { p.x += p.vx * s; p.y += p.vy * s; p.t -= dt; }); S.P = S.P.filter(p => p.t > 0);
  if (S.yazT > 0) S.yazT -= dt;
  if (S.olT > 0) { S.olT -= dt; if (S.olT <= 0 && S.can <= 0) S.bitti = true; return; }
  /* gemi */
  const hiz = 240;
  if (G.bas) S.x += Math.max(-hiz * s * 1.6, Math.min(hiz * s * 1.6, G.x - S.x)); else S.x += ((G.tus.sag ? 1 : 0) - (G.tus.sol ? 1 : 0)) * hiz * s;
  S.x = Math.max(16, Math.min(W - 16, S.x)); S.atesT -= dt;
  if ((G.bas || G.tus.ates || G.ates1) && S.atesT <= 0 && S.M.length < 2) { S.M.push({ x: S.x, y: ALT - 14 }); S.atesT = 330; S.ses.push('tap'); }
  /* mermiler */
  S.M.forEach(m => m.y -= 520 * s);
  for (const m of S.M) {
    if (m.y < 30) { m.ol = 1; continue; }
    if (kalkanVur(S, m)) { m.ol = 1; continue; }
    if (S.ufo && Math.abs(m.x - S.ufo.x) < 20 && Math.abs(m.y - 50) < 10) { const p = [50, 100, 150, 300][(Math.random() * 4) | 0]; S.puan += p; patla(S, S.ufo.x, 50, '#fca5a5', 18); S.yaz = '+' + p; S.yazT = 900; S.ufo = null; m.ol = 1; S.ses.push('win'); continue; }
    for (const a of S.A) if (a.can && Math.abs(m.x - a.x) < 12 && Math.abs(m.y - a.y) < 10) { a.can = 0; m.ol = 1; S.puan += PUAN[a.r] * Math.min(3, 1 + (S.dalga - 1) * .25) | 0; patla(S, a.x, a.y, RENK[a.r]); S.ses.push('score'); break; }
  }
  S.M = S.M.filter(m => !m.ol);
  /* uzaylılar */
  const kalan = S.A.filter(a => a.can);
  if (!kalan.length) { S.dalga++; dalga(S); S.yaz = S.dalga + '. dalga'; S.yazT = 1400; S.can = Math.min(5, S.can + (S.dalga % 3 === 1 ? 1 : 0)); S.ses.push('win'); return; }
  const aralik = Math.max(35, 18 + kalan.length * 13 - (S.dalga - 1) * 25);
  S.adimT += dt;
  if (S.adimT >= aralik) {
    S.adimT = 0; S.kare ^= 1; const sx = Math.max(...kalan.map(a => a.x)), kx = Math.min(...kalan.map(a => a.x));
    if ((S.yon > 0 && sx + 14 >= W - 6) || (S.yon < 0 && kx - 14 <= 6)) { S.yon *= -1; kalan.forEach(a => a.y += 12); } else kalan.forEach(a => a.x += S.yon * 6);
    if (Math.max(...kalan.map(a => a.y)) >= ALT - 26) { S.can = 0; S.olT = 900; patla(S, S.x, ALT, '#fde68a', 30); S.ses.push('lose'); return; }
    kalan.forEach(a => { for (const k of S.K) if (k.c > 0 && Math.abs(a.x - k.x - 3) < 14 && Math.abs(a.y - k.y) < 10) k.c = 0; });
  }
  /* uzaylı bombaları */
  if (Math.random() < dt / 1000 * (0.9 + S.dalga * 0.25) && S.B.length < 3 + S.dalga) {
    const alt = {}; kalan.forEach(a => { if (!alt[a.x] || alt[a.x].y < a.y) alt[a.x] = a; }); const L = Object.values(alt);
    const yakin = L.sort((a, b) => Math.abs(a.x - S.x) - Math.abs(b.x - S.x)); const a = Math.random() < .5 ? yakin[0] : L[(Math.random() * L.length) | 0];
    if (a) S.B.push({ x: a.x, y: a.y + 10, v: 150 + S.dalga * 12 });
  }
  S.B.forEach(b => b.y += b.v * s);
  for (const b of S.B) {
    if (b.y > H) { b.ol = 1; continue; } if (kalkanVur(S, b)) { b.ol = 1; continue; }
    for (const m of S.M) if (Math.abs(m.x - b.x) < 5 && Math.abs(m.y - b.y) < 9) { m.ol = 1; b.ol = 1; patla(S, b.x, b.y, '#fff', 5); }
    if (!b.ol && Math.abs(b.x - S.x) < 15 && Math.abs(b.y - ALT) < 9) { b.ol = 1; S.can--; S.olT = 1300; S.B = []; S.M = []; patla(S, S.x, ALT, '#fde68a', 30); S.ses.push('bad'); S.titre = 60; return; }
  }
  S.B = S.B.filter(b => !b.ol); S.M = S.M.filter(m => !m.ol);
  /* gizemli gemi */
  S.ufoT -= dt; if (!S.ufo && S.ufoT <= 0) { const y = Math.random() < .5 ? 1 : -1; S.ufo = { x: y > 0 ? -20 : W + 20, v: y * 90 }; S.ufoT = 15000 + Math.random() * 10000; }
  if (S.ufo) { S.ufo.x += S.ufo.v * s; if (S.ufo.x < -30 || S.ufo.x > W + 30) S.ufo = null; }
}
function uzayli(c, x, y, r, k, t) {
  c.save(); c.translate(x, y); c.fillStyle = RENK[r];
  if (r === 0) { c.beginPath(); c.ellipse(0, 0, 9, 8, 0, 0, 7); c.fill(); c.fillRect(-1, -13, 2, 6); c.beginPath(); c.arc(0, -13, 2.200, 0, 7); c.fill(); for (const s of [-1, 1]) c.fillRect(s * (k ? 8 : 6) - 1, 6, 3, 5); }
  else if (r < 3) { c.beginPath(); c.roundRect(-11, -7, 22, 14, 6); c.fill(); for (const s of [-1, 1]) { c.save(); c.rotate(s * (k ? .5 : .2)); c.fillRect(s * 12 - 2, -3, 4, 9); c.restore(); } c.fillRect(-7, 6, 3, 4); c.fillRect(4, 6, 3, 4); }
  else { c.beginPath(); c.arc(0, 0, 10, Math.PI, 0); c.lineTo(10, 6); for (let i = 0; i < 4; i++) c.lineTo(10 - (i + .5) * 5, (i + k) % 2 ? 3 : 8); c.lineTo(-10, 6); c.fill(); }
  c.fillStyle = '#1e1b4b'; c.beginPath(); c.arc(-3.500, -1, 2, 0, 7); c.arc(3.500, -1, 2, 0, 7); c.fill(); c.restore();
}
function ciz(c, S, t) {
  /* yıldızlar */
  c.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 40; i++) { const x = (i * 97) % W, y = (i * 61 + t * 0.01 * (1 + i % 3)) % H; c.fillRect(x, y, 1.500, 1.500); }
  c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(0, ALT + 16, W, 2);
  for (const k of S.K) if (k.c > 0) { c.fillStyle = ['', '#4c7a63', '#6fb08d', '#99e2b8'][k.c]; c.fillRect(k.x, k.y, 6, 6); }
  for (const a of S.A) if (a.can) uzayli(c, a.x, a.y, a.r, S.kare, t);
  if (S.ufo) { c.save(); c.translate(S.ufo.x, 50); c.fillStyle = '#fca5a5'; c.beginPath(); c.ellipse(0, 3, 20, 7, 0, 0, 7); c.fill(); c.fillStyle = '#bae6fd'; c.beginPath(); c.ellipse(0, -2, 9, 7, 0, Math.PI, 0); c.fill(); c.fillStyle = '#fff'; for (let i = -2; i <= 2; i++) if ((Math.floor(t / 150) + i) % 2) c.fillRect(i * 7 - 1, 4, 2, 2); c.restore(); }
  c.fillStyle = '#e0f2fe'; S.M.forEach(m => c.fillRect(m.x - 1.500, m.y - 6, 3, 10));
  c.fillStyle = '#fda4af'; S.B.forEach(b => { c.beginPath(); c.moveTo(b.x, b.y + 6); c.lineTo(b.x - 3, b.y - 3); c.lineTo(b.x + 3, b.y - 3); c.fill(); });
  if (!(S.olT > 0)) { c.save(); c.translate(S.x, ALT); c.fillStyle = '#a5f3fc'; c.beginPath(); c.moveTo(0, -14); c.lineTo(14, 6); c.lineTo(-14, 6); c.closePath(); c.fill(); c.fillStyle = '#67e8f9'; c.fillRect(-16, 2, 32, 6); c.fillStyle = '#fef08a'; c.fillRect(-2, -12, 4, 6); c.restore(); }
  S.P.forEach(p => { c.globalAlpha = p.t / 450; c.fillStyle = p.renk; c.fillRect(p.x - 1.500, p.y - 1.500, 3, 3); }); c.globalAlpha = 1;
  if (S.yazT > 0 && S.yaz) { c.globalAlpha = Math.min(1, S.yazT / 400); c.fillStyle = '#fff'; c.font = '900 26px system-ui'; c.textAlign = 'center'; c.fillText(S.yaz, W / 2, H / 2); c.globalAlpha = 1; }
}
const UZ = { yeni, adim };
if (typeof module !== 'undefined' && module.exports) { module.exports = UZ; return; }
if (!window.registerGame) return;
registerGame({
  id: 'istila', title: 'Uzay İstilacıları', category: 'Refleks', tags: 'uzay istilacıları uzaylı gemi ateş retro arcade atari klasik space invaders benzeri', noRestart: true, odak: true,
  aciklama: 'Arcade klasiği tadında: sıra sıra inen uzaylıları gemiyle vur, kalkanların arkasına saklan, gizemli gemiyi yakala. Dalga dalga hızlanır.',
  cover: '<svg viewBox="0 0 90 90" xmlns="http://www.w3.org/2000/svg"><rect width="90" height="90" fill="#1b1b33"/>' + [0, 1, 2, 3].map(r => [0, 1, 2, 3, 4].map(k => `<circle cx="${17 + k * 14}" cy="${16 + r * 12}" r="4.500" fill="${RENK[r + 1]}"/>`).join('')).join('') + '<rect x="43" y="56" width="3" height="9" fill="#e0f2fe"/><path d="M45 70 56 80H34Z" fill="#a5f3fc"/><rect x="16" y="68" width="14" height="5" fill="#6fb08d"/><rect x="60" y="68" width="14" height="5" fill="#6fb08d"/></svg>',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 8h10v6H7zM5 11h2M17 11h2M9 14v3M15 14v3M12 4v4"/></svg>',
  shareText() { return (this._k && this._k.paylas()) || 'Uzay İstilacıları: dalgaları durdur!'; },
  render(root, api) {
    this._k = Retro.kur(root, api, { id: 'istila', baslik: 'Uzay İstilacıları', emoji: '👾', W, H, arka: '#16162c', denetim: 'surukle',
      giris: '<p>Uzaylılar sıra sıra iniyor. Parmağını ekranda sürükle, gemi seni takip eder; dokunduğun sürece ateş eder. Kalkanların arkasına saklan.</p>',
      notDokun: 'Parmağını sürükle: gemi takip eder ve ateş eder.', notKlavye: '← → ile kaç, boşlukla ateş et. P duraklatır.',
      yeni, adim, ciz, hud: S => ({ puan: S.puan, can: S.can, ek: `DALGA<b>${S.dalga}</b>` }), bitti: S => S.bitti,
      bitisMetin: S => `${S.puan} puan · ${S.dalga}. dalga`, paylas: S => `Uzay İstilacıları: ${S.puan} puan, ${S.dalga}. dalgaya kadar dayandım 👾\nerdevelop.com/oyunlar/#o/istila` });
    if (/[?&]rttest/.test(location.search)) window.__rt = this._k;
  }
});
})();
