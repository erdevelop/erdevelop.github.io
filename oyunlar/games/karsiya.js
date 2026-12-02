/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Karşıya Geç — kurbağayı yoldan ve nehirden geçirip karşı kıyıdaki dört yuvaya yerleştir. Yolda arabalara çarpma,
   nehirde kütüklere ve nilüfer yapraklarına bas (bazı yapraklar suya batar). Her kurbağanın 30 saniyesi var.
   Dört yuva dolunca bölüm atlarsın, trafik ve akıntı hızlanır. Dokunmatik: kaydır = zıpla, dokun = ileri. */
(function () {
'use strict';
const T = 30, KOL = 12, SAT = 13, W = KOL * T, H = SAT * T, YUVA = [1, 4, 7, 10];
const ARABA = ['#f9a8d4', '#fcd34d', '#93c5fd', '#c4b5fd', '#fdba74'];
function seritler(sev) {
  const k = 1 + (sev - 1) * 0.16;
  return [
    null,
    { su: 1, tip: 'kutuk', boy: 2, n: 4, v: 1.3 * k },
    { su: 1, tip: 'yaprak', boy: 3, n: 3, v: -1.1 * k, bat: 1 },
    { su: 1, tip: 'kutuk', boy: 4, n: 3, v: 1.7 * k },
    { su: 1, tip: 'yaprak', boy: 2, n: 4, v: -1.4 * k, bat: 1 },
    { su: 1, tip: 'kutuk', boy: 3, n: 3, v: 1.0 * k },
    null,
    { tip: 'araba', boy: 2, n: 2, v: -1.3 * k },
    { tip: 'araba', boy: 1, n: 3, v: 2.3 * k },
    { tip: 'araba', boy: 2, n: 3, v: -1.0 * k },
    { tip: 'araba', boy: 1, n: 3, v: 1.6 * k },
    { tip: 'araba', boy: 1, n: 3, v: -1.2 * k },
    null
  ].map((s, r) => { if (!s) return null; const P = 15 + s.boy; s.P = P; s.o = Array.from({ length: s.n }, (_, i) => ({ x: i * P / s.n + (r * 1.7) % 3, c: ARABA[(r + i) % ARABA.length], bat: s.bat && i === 0 })); return s; });
}
function yeni(G, sec) { const S = { sev: 1, L: seritler(1), f: { x: 5.5, y: 12, hop: 0, yon: 1 }, yuva: [0, 0, 0, 0], puan: 0, can: 3, sure: 30000, enUst: 12, olT: 0, ses: [], bitti: false, t: 0, yaz: sec && sec.onizleme ? '' : '1. bölüm', yazT: 1200 }; return S; }
const konum = (s, o) => ((o.x % s.P + s.P) % s.P) - s.boy - 1;
function oldur(S, neden) { S.can--; S.olT = 1100; S.olNeden = neden; S.ses.push('bad'); S.titre = 50; }
function sifirla(S) { S.f = { x: 5.5, y: 12, hop: 0, yon: 1 }; S.sure = 30000; S.enUst = 12; }
function adim(S, dt, G) {
  const s = dt / 1000; S.t += dt; if (S.yazT > 0) S.yazT -= dt;
  S.L.forEach(l => { if (l) l.o.forEach(o => o.x += l.v * s); });
  if (S.olT > 0) { S.olT -= dt; if (S.olT <= 0) { if (S.can <= 0) { S.bitti = true; return; } sifirla(S); } G.yon = 0; return; }
  const f = S.f; S.sure -= dt; if (S.sure <= 0) return oldur(S, 'süre');
  if (f.hop > 0) { f.hop -= dt; if (f.hop <= 0) { f.y = f.ty; f.x = f.tx; } }
  else if (G.yon) {
    const d = G.yon; G.yon = 0; f.yon = d; let tx = f.x, ty = f.y; if (d === 1) ty--; else if (d === 3) ty++; else if (d === 2) tx++; else tx--;
    if (ty <= 12 && tx >= -0.2 && tx <= KOL - 0.8) { f.tx = Math.max(0, Math.min(KOL - 1, tx)); f.ty = ty; f.fx = f.x; f.fy = f.y; f.hop = 130; S.ses.push('click'); }
  }
  if (f.hop > 0) return;
  /* yuvaya varış */
  if (f.y === 0) {
    const i = YUVA.findIndex(n => Math.abs(f.x + .5 - (n + .5)) < .75);
    if (i < 0 || S.yuva[i]) return oldur(S, 'kıyı');
    S.yuva[i] = 1; S.puan += 50 + Math.floor(S.sure / 1000) * 10; S.ses.push('score');
    if (S.yuva.every(Boolean)) { S.puan += 1000; S.sev++; S.L = seritler(S.sev); S.yuva = [0, 0, 0, 0]; S.yaz = S.sev + '. bölüm'; S.yazT = 1300; S.ses.push('win'); }
    sifirla(S); return;
  }
  if (f.y < S.enUst) { S.puan += 10 * (S.enUst - f.y); S.enUst = f.y; }
  const l = S.L[f.y]; if (!l) return;
  const merkez = f.x + .5;
  if (l.su) {
    let ust = null; for (const o of l.o) { const x = konum(l, o); if (merkez >= x + .05 && merkez <= x + l.boy - .05 && !(o.bat && batik(S, o))) { ust = o; break; } }
    if (!ust) return oldur(S, 'su');
    f.x += l.v * s; if (f.x < -0.45 || f.x > KOL - 0.55) return oldur(S, 'akıntı');
  } else {
    for (const o of l.o) { const x = konum(l, o); if (f.x + .8 > x + .1 && f.x + .2 < x + l.boy - .1) return oldur(S, 'araba'); }
  }
}
const batik = (S, o) => { const p = (S.t / 1000 + o.x * 0) % 7; return p > 4.6 && p < 6.2; };
function kurbaga(c, x, y, yon, s) {
  c.save(); c.translate(x, y); c.rotate([0, 0, Math.PI / 2, Math.PI, -Math.PI / 2][yon || 1]); c.scale(s || 1, s || 1);
  c.fillStyle = '#4ade80'; for (const [a, b] of [[-9, 7], [9, 7], [-8, -6], [8, -6]]) { c.beginPath(); c.ellipse(a, b, 4, 3, 0, 0, 7); c.fill(); }
  c.fillStyle = '#86efac'; c.beginPath(); c.ellipse(0, 1, 9, 10, 0, 0, 7); c.fill();
  c.fillStyle = '#fff'; c.beginPath(); c.arc(-4.500, -6, 3.200, 0, 7); c.arc(4.500, -6, 3.200, 0, 7); c.fill(); c.fillStyle = '#14532d'; c.beginPath(); c.arc(-4.500, -6.500, 1.500, 0, 7); c.arc(4.500, -6.500, 1.500, 0, 7); c.fill(); c.restore();
}
function ciz(c, S, t) {
  for (let r = 0; r < SAT; r++) { const l = S.L[r]; c.fillStyle = r === 0 ? '#86c98f' : !l ? '#bbf7d0' : l.su ? '#93c5fd' : '#4b4b6b'; c.fillRect(0, r * T, W, T); }
  c.fillStyle = 'rgba(255,255,255,.35)'; for (let r = 8; r <= 11; r++) for (let x = 0; x < W; x += 30) c.fillRect(x + 8, r * T - 1, 14, 2);
  c.fillStyle = 'rgba(255,255,255,.25)'; for (let i = 0; i < 18; i++) c.fillRect(((i * 53 + t * .02) % W), T + ((i * 37) % (5 * T)), 8, 1.500);
  YUVA.forEach((n, i) => { c.fillStyle = '#7cc0f0'; c.beginPath(); c.roundRect(n * T - 3, 4, T + 6, T - 4, 8); c.fill(); if (S.yuva[i]) kurbaga(c, n * T + T / 2, T / 2 + 2, 3, .9); });
  S.L.forEach((l, r) => { if (!l) return; for (const o of l.o) {
    const x = konum(l, o) * T, y = r * T, w = l.boy * T;
    if (l.tip === 'kutuk') { c.fillStyle = '#b08968'; c.beginPath(); c.roundRect(x + 2, y + 5, w - 4, T - 10, 9); c.fill(); c.strokeStyle = '#8d6e52'; c.lineWidth = 2; for (let k = 1; k < l.boy * 2; k++) { c.beginPath(); c.moveTo(x + k * T / 2, y + 9); c.lineTo(x + k * T / 2 + 6, y + 9); c.stroke(); } c.fillStyle = '#d6b48f'; c.beginPath(); c.ellipse(x + w - 5, y + T / 2, 4, 9, 0, 0, 7); c.fill(); }
    else if (l.tip === 'yaprak') { const bt = o.bat && batik(S, o); for (let k = 0; k < l.boy; k++) { c.globalAlpha = bt ? .18 : o.bat && ((S.t / 1000) % 7) > 3.8 ? .6 : 1; c.fillStyle = '#4ade80'; c.beginPath(); c.arc(x + k * T + T / 2, y + T / 2, 12, .22, Math.PI * 2 - .05); c.lineTo(x + k * T + T / 2, y + T / 2); c.fill(); c.globalAlpha = 1; } }
    else { c.fillStyle = o.c; c.beginPath(); c.roundRect(x + 2, y + 5, w - 4, T - 10, 6); c.fill(); c.fillStyle = 'rgba(255,255,255,.65)'; const on = l.v > 0 ? x + w - 12 : x + 5; c.fillRect(on, y + 8, 7, T - 16); c.fillStyle = '#2b2d42'; for (const wx of [x + 7, x + w - 11]) { c.fillRect(wx, y + 3, 5, 3); c.fillRect(wx, y + T - 6, 5, 3); } }
  } });
  const f = S.f; let fx = f.x, fy = f.y, sc = 1;
  if (f.hop > 0) { const k = 1 - f.hop / 130; fx = f.fx + (f.tx - f.fx) * k; fy = f.fy + (f.ty - f.fy) * k; sc = 1 + Math.sin(k * Math.PI) * .25; }
  if (S.olT > 0) { c.globalAlpha = .7; c.fillStyle = S.olNeden === 'su' || S.olNeden === 'akıntı' ? '#e0f2fe' : '#fda4af'; c.beginPath(); c.arc(fx * T + T / 2, fy * T + T / 2, 8 + (1100 - S.olT) / 60, 0, 7); c.fill(); c.globalAlpha = 1; }
  else kurbaga(c, fx * T + T / 2, fy * T + T / 2, f.yon, sc);
  c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(0, H - 5, W, 5); c.fillStyle = S.sure < 8000 ? '#fb7185' : '#fde68a'; c.fillRect(0, H - 5, W * Math.max(0, S.sure) / 30000, 5);
  if (S.yazT > 0 && S.yaz) { c.globalAlpha = Math.min(1, S.yazT / 400); c.fillStyle = '#fff'; c.strokeStyle = '#1e1b4b'; c.lineWidth = 4; c.font = '900 26px system-ui'; c.textAlign = 'center'; c.strokeText(S.yaz, W / 2, H / 2 + 8); c.fillText(S.yaz, W / 2, H / 2 + 8); c.globalAlpha = 1; }
}
const KG = { yeni, adim, KOL };
if (typeof module !== 'undefined' && module.exports) { module.exports = KG; return; }
if (!window.registerGame) return;
registerGame({
  id: 'karsiya', title: 'Karşıya Geç', category: 'Refleks', tags: 'karşıya geç kurbağa yol nehir araba kütük retro arcade atari klasik frogger benzeri', noRestart: true, odak: true,
  aciklama: 'Arcade klasiği tadında: kurbağayı arabaların arasından ve nehirdeki kütüklerin üstünden geçirip karşıdaki yuvalara yerleştir.',
  cover: '<svg viewBox="0 0 90 90" xmlns="http://www.w3.org/2000/svg"><rect width="90" height="90" fill="#4b4b6b"/><rect width="90" height="34" fill="#93c5fd"/><rect y="34" width="90" height="10" fill="#bbf7d0"/><rect y="80" width="90" height="10" fill="#bbf7d0"/><rect x="8" y="6" width="34" height="9" rx="4" fill="#b08968"/><rect x="50" y="20" width="30" height="9" rx="4" fill="#b08968"/><rect x="14" y="50" width="20" height="9" rx="3" fill="#f9a8d4"/><rect x="56" y="64" width="26" height="9" rx="3" fill="#fcd34d"/><circle cx="45" cy="85" r="5" fill="#86efac"/><circle cx="43" cy="82" r="1.500" fill="#fff"/><circle cx="47" cy="82" r="1.500" fill="#fff"/></svg>',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="13" r="5"/><circle cx="9.500" cy="8" r="1.600"/><circle cx="14.500" cy="8" r="1.600"/><path d="M6 18l-2 2M18 18l2 2M7 11 4 9M17 11l3-2"/></svg>',
  shareText() { return (this._k && this._k.paylas()) || 'Karşıya Geç: kurbağayı yuvaya ulaştır!'; },
  render(root, api) {
    this._k = Retro.kur(root, api, { id: 'karsiya', baslik: 'Karşıya Geç', emoji: '🐸', W, H, arka: '#4b4b6b', denetim: 'kaydir',
      giris: '<p>Kurbağayı yoldan ve nehirden geçirip üstteki 4 yuvaya yerleştir. Arabalara çarpma, suya düşme; kütüklere ve nilüferlere bas. Bazı nilüferler bir süre suya batar.</p>',
      notDokun: 'Kaydırarak zıpla, ekrana dokununca ileri zıplar.', notKlavye: 'Ok tuşlarıyla zıpla. P duraklatır.',
      dokun: (S, G) => { G.yon = 1; },
      yeni, adim, ciz, hud: S => ({ puan: S.puan, can: S.can, ek: `BÖLÜM<b>${S.sev}</b>` }), bitti: S => S.bitti,
      bitisMetin: S => `${S.puan} puan · ${S.sev}. bölüm`, paylas: S => `Karşıya Geç: ${S.puan} puan, ${S.sev}. bölüm 🐸\nerdevelop.com/oyunlar/#o/karsiya` });
    if (/[?&]rttest/.test(location.search)) window.__rt = this._k;
  }
});
})();
