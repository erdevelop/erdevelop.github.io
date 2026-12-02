/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Göktaşı — uzayda süzülen gemiyle göktaşlarını parçala. Büyük taş ikiye bölünür, orta taş da ikiye, küçük taş yok olur.
   Ekranın bir kenarından çıkan karşıdan girer. Gemi döner, itki verir, ateş eder. Her dalgada taşlar çoğalır.
   Dokunmatik: solda ↺ ↻, sağda itki ve ateş düğmeleri. Klavye: ← → döner, ↑ itki, boşluk ateş. */
(function () {
'use strict';
const W = 360, H = 520, R = [0, 10, 19, 32], PUAN = [0, 100, 50, 20], RENK = ['', '#fbcfe8', '#c7d2fe', '#a7f3d0'];
const sar = (v, m) => (v + m) % m;
function tas(x, y, b, hiz) { const a = Math.random() * Math.PI * 2, v = (hiz || 30) + Math.random() * 40 + (3 - b) * 22; const k = Array.from({ length: 11 }, () => .72 + Math.random() * .38); return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, b, r: R[b], d: Math.random() * 7, dv: (Math.random() - .5) * 1.4, k }; }
function dalga(S) { S.T = []; const n = Math.min(10, 3 + S.dalga); for (let i = 0; i < n; i++) { let x, y; do { x = Math.random() * W; y = Math.random() * H; } while (Math.hypot(x - S.g.x, y - S.g.y) < 130); S.T.push(tas(x, y, 3, 20 + S.dalga * 6)); } }
function yeni(G, sec) { const S = { g: { x: W / 2, y: H / 2, vx: 0, vy: 0, a: -Math.PI / 2, kor: 2200 }, M: [], P: [], puan: 0, can: 3, dalga: 1, olT: 0, atesT: 0, ses: [], bitti: false, yazT: sec && sec.onizleme ? 0 : 1300, yaz: '1. dalga', ekCan: 10000 }; dalga(S); return S; }
function patla(S, x, y, renk, n) { for (let i = 0; i < n; i++) { const a = Math.random() * 7, v = 30 + Math.random() * 140; S.P.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 600, renk }); } }
function adim(S, dt, G) {
  const s = dt / 1000, g = S.g;
  S.P.forEach(p => { p.x += p.vx * s; p.y += p.vy * s; p.t -= dt; }); S.P = S.P.filter(p => p.t > 0); if (S.yazT > 0) S.yazT -= dt;
  S.T.forEach(t => { t.x = sar(t.x + t.vx * s, W); t.y = sar(t.y + t.vy * s, H); t.d += t.dv * s; });
  if (S.olT > 0) { S.olT -= dt; if (S.olT <= 0) { if (S.can <= 0) { S.bitti = true; return; } Object.assign(g, { x: W / 2, y: H / 2, vx: 0, vy: 0, a: -Math.PI / 2, kor: 2500 }); } }
  else {
    const don = ((G.tus.sag ? 1 : 0) - (G.tus.sol ? 1 : 0)); g.a += don * 4.4 * s;
    g.itki = !!(G.tus.itki || G.tus.yuk); if (g.itki) { g.vx += Math.cos(g.a) * 260 * s; g.vy += Math.sin(g.a) * 260 * s; }
    const sur = Math.pow(0.45, s); g.vx *= sur; g.vy *= sur; const v = Math.hypot(g.vx, g.vy); if (v > 300) { g.vx *= 300 / v; g.vy *= 300 / v; }
    g.x = sar(g.x + g.vx * s, W); g.y = sar(g.y + g.vy * s, H); if (g.kor > 0) g.kor -= dt;
    S.atesT -= dt; if ((G.tus.ates || G.ates1) && S.atesT <= 0 && S.M.length < 6) { S.M.push({ x: g.x + Math.cos(g.a) * 13, y: g.y + Math.sin(g.a) * 13, vx: Math.cos(g.a) * 420 + g.vx, vy: Math.sin(g.a) * 420 + g.vy, t: 900 }); S.atesT = 190; S.ses.push('tap'); }
  }
  S.M.forEach(m => { m.x = sar(m.x + m.vx * s, W); m.y = sar(m.y + m.vy * s, H); m.t -= dt; });
  for (const m of S.M) { if (m.t <= 0) continue; for (const t of S.T) if (!t.ol && Math.hypot(m.x - t.x, m.y - t.y) < t.r) { m.t = 0; t.ol = 1; S.puan += PUAN[t.b]; patla(S, t.x, t.y, RENK[t.b], 8 + t.b * 4); S.ses.push(t.b === 3 ? 'score' : 'click'); if (t.b > 1) for (let i = 0; i < 2; i++) S.T.push(tas(t.x, t.y, t.b - 1, 30 + S.dalga * 6)); break; } }
  S.M = S.M.filter(m => m.t > 0); S.T = S.T.filter(t => !t.ol);
  if (S.puan >= S.ekCan) { S.can = Math.min(6, S.can + 1); S.ekCan += 10000; S.yaz = '+1 can'; S.yazT = 900; S.ses.push('win'); }
  if (!(S.olT > 0) && !(g.kor > 0)) for (const t of S.T) if (Math.hypot(g.x - t.x, g.y - t.y) < t.r + 8) { S.can--; S.olT = 1500; patla(S, g.x, g.y, '#fde68a', 34); S.ses.push('bad'); S.titre = 70; break; }
  if (!S.T.length) { S.dalga++; dalga(S); S.yaz = S.dalga + '. dalga'; S.yazT = 1300; g.kor = 1500; S.ses.push('win'); }
}
function ciz(c, S, t) {
  c.fillStyle = 'rgba(255,255,255,.45)'; for (let i = 0; i < 50; i++) c.fillRect((i * 137) % W, (i * 83) % H, 1.300, 1.300);
  for (const k of S.T) { c.save(); c.translate(k.x, k.y); c.rotate(k.d); c.beginPath(); k.k.forEach((m, i) => { const a = i / k.k.length * Math.PI * 2; c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * k.r * m, Math.sin(a) * k.r * m); }); c.closePath(); c.fillStyle = RENK[k.b] + '33'; c.fill(); c.strokeStyle = RENK[k.b]; c.lineWidth = 2; c.stroke(); c.restore(); }
  c.fillStyle = '#fef9c3'; S.M.forEach(m => { c.beginPath(); c.arc(m.x, m.y, 2.200, 0, 7); c.fill(); });
  const g = S.g;
  if (!(S.olT > 0) && !(g.kor > 0 && Math.floor(t / 120) % 2)) { c.save(); c.translate(g.x, g.y); c.rotate(g.a); if (g.itki) { c.fillStyle = Math.floor(t / 60) % 2 ? '#fdba74' : '#fde68a'; c.beginPath(); c.moveTo(-9, -4); c.lineTo(-17 - Math.random() * 5, 0); c.lineTo(-9, 4); c.fill(); }
    c.beginPath(); c.moveTo(14, 0); c.lineTo(-10, -9); c.lineTo(-6, 0); c.lineTo(-10, 9); c.closePath(); c.fillStyle = '#a5f3fc33'; c.fill(); c.strokeStyle = '#a5f3fc'; c.lineWidth = 2; c.lineJoin = 'round'; c.stroke(); c.restore(); }
  S.P.forEach(p => { c.globalAlpha = p.t / 600; c.fillStyle = p.renk; c.fillRect(p.x - 1.500, p.y - 1.500, 3, 3); }); c.globalAlpha = 1;
  if (S.yazT > 0) { c.globalAlpha = Math.min(1, S.yazT / 400); c.fillStyle = '#fff'; c.font = '900 26px system-ui'; c.textAlign = 'center'; c.fillText(S.yaz, W / 2, H / 2 - 60); c.globalAlpha = 1; }
}
const GT = { yeni, adim };
if (typeof module !== 'undefined' && module.exports) { module.exports = GT; return; }
if (!window.registerGame) return;
registerGame({
  id: 'goktasi', title: 'Göktaşı', category: 'Refleks', tags: 'göktaşı asteroid uzay gemisi ateş retro arcade atari klasik asteroids benzeri', noRestart: true, odak: true,
  aciklama: 'Arcade klasiği tadında: süzülen geminle göktaşlarını parçala. Büyük taşlar bölünür, kenardan çıkan karşıdan girer. Dalga dalga zorlaşır.',
  cover: '<svg viewBox="0 0 90 90" xmlns="http://www.w3.org/2000/svg"><rect width="90" height="90" fill="#141428"/><path d="M20 18l12-4 10 6 2 12-9 8-13-2-6-10z" fill="#c7d2fe33" stroke="#c7d2fe" stroke-width="2"/><path d="M60 60l8-3 7 5-1 8-7 4-8-4z" fill="#fbcfe833" stroke="#fbcfe8" stroke-width="2"/><path d="M62 22l6 2 1 6-5 3-5-3z" fill="#a7f3d033" stroke="#a7f3d0" stroke-width="2"/><path d="M48 50 30 41l5 9-5 9z" fill="#a5f3fc33" stroke="#a5f3fc" stroke-width="2" stroke-linejoin="round"/><circle cx="54" cy="45" r="1.800" fill="#fef9c3"/><circle cx="58" cy="42" r="1.800" fill="#fef9c3"/></svg>',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 7l5-3 6 2 3 6-3 6-6 2-5-4z"/></svg>',
  shareText() { return (this._k && this._k.paylas()) || 'Göktaşı: taşları parçala!'; },
  render(root, api) {
    this._k = Retro.kur(root, api, { id: 'goktasi', baslik: 'Göktaşı', emoji: '☄️', W, H, arka: '#12122a', denetim: 'dugme',
      dugmeler: [{ k: 'sol', e: '↺' }, { k: 'sag', e: '↻' }, { k: 'itki', e: '▲', sag: 1 }, { k: 'ates', e: '●', sag: 1 }],
      giris: '<p>Geminle göktaşlarını vur. Büyük taşlar ikiye bölünür, küçükler yok olur. Ekranın kenarından çıkan karşıdan girer. Her 10.000 puanda bir can.</p>',
      notDokun: 'Solda dön, sağda ▲ itki ve ● ateş.', notKlavye: '← → dön, ↑ itki, boşluk ateş. P duraklatır.',
      yeni, adim, ciz, hud: S => ({ puan: S.puan, can: S.can, ek: `DALGA<b>${S.dalga}</b>` }), bitti: S => S.bitti,
      bitisMetin: S => `${S.puan} puan · ${S.dalga}. dalga`, paylas: S => `Göktaşı: ${S.puan} puan ☄️\nerdevelop.com/oyunlar/#o/goktasi` });
    if (/[?&]rttest/.test(location.search)) window.__rt = this._k;
  }
});
})();
