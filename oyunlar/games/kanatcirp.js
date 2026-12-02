/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Kanat Çırp — dokununca kanat çırpan küçük kuşu sütunların arasındaki boşluklardan geçir. Her geçiş 1 puan.
   Puan arttıkça boşluklar biraz daralır ve sütunlar aşağı yukarı oynamaya başlar. 10/25/50 puanda bronz/gümüş/altın madalya. */
(function () {
'use strict';
const W = 288, H = 512, ZEMIN = 452, KUS_X = 78, R = 11, SUT_W = 52;
const RENK = ['#fbbf24', '#f472b6', '#60a5fa', '#a3e635'];
function yeni(G, sec) { return { y: H * .42, vy: 0, t: 0, bas: false, P: [], sonra: 1300, puan: 0, bitti: false, olT: 0, zx: 0, ses: [], renk: RENK[(Math.random() * RENK.length) | 0], bulut: [0, 1, 2, 3].map(i => ({ x: i * 90 + Math.random() * 40, y: 40 + Math.random() * 160, s: .6 + Math.random() * .6 })) }; }
function bosluk(S) { return Math.max(104, 138 - S.puan * 1.1); }
function ekle(S) { const g = bosluk(S), ust = 70 + Math.random() * (ZEMIN - 140 - g); S.P.push({ x: W + 10, y: ust, g, gecti: false, oyna: S.puan >= 15 ? (Math.random() < .5 ? 1 : -1) * (12 + Math.min(30, S.puan)) : 0, faz: Math.random() * 6 }); }
function adim(S, dt, G) {
  const s = dt / 1000; S.t += dt;
  if (S.olT) { S.olT += dt; if (S.y < ZEMIN - R) { S.vy += 1500 * s; S.y = Math.min(ZEMIN - R, S.y + S.vy * s); } if (S.olT > 900) S.bitti = true; return; }
  const cirp = G.ates1 || G.yon === 1; G.yon = 0;
  const hiz = 118 + Math.min(40, S.puan * 1.2);
  S.zx = (S.zx + hiz * s) % 24; S.bulut.forEach(b => { b.x -= hiz * .15 * s * b.s; if (b.x < -60) { b.x = W + 20; b.y = 40 + Math.random() * 160; } });
  if (!S.bas) { S.y = H * .42 + Math.sin(S.t / 260) * 7; if (cirp) { S.bas = true; S.vy = -330; S.ses.push('tap'); } return; }
  if (cirp) { S.vy = -330; S.ses.push('tap'); }
  S.vy = Math.min(520, S.vy + 1250 * s); S.y += S.vy * s;
  if (S.y < R) { S.y = R; S.vy = 0; }
  S.sonra -= dt; if (S.sonra <= 0) { ekle(S); S.sonra = 1450 * 118 / hiz; }
  for (const p of S.P) { p.x -= hiz * s; if (p.oyna) p.yy = p.y + Math.sin(S.t / 700 + p.faz) * p.oyna; else p.yy = p.y;
    if (!p.gecti && p.x + SUT_W < KUS_X - R) { p.gecti = true; S.puan++; S.ses.push('score'); }
    /* çarpışma: daire–dikdörtgen */
    if (KUS_X + R > p.x && KUS_X - R < p.x + SUT_W) { for (const [y0, y1] of [[0, p.yy], [p.yy + p.g, ZEMIN]]) { const cx = Math.max(p.x, Math.min(KUS_X, p.x + SUT_W)), cy = Math.max(y0, Math.min(S.y, y1)); if ((cx - KUS_X) ** 2 + (cy - S.y) ** 2 < (R - 2) ** 2) return carp(S); } } }
  S.P = S.P.filter(p => p.x > -SUT_W - 10);
  if (S.y > ZEMIN - R) { S.y = ZEMIN - R; return carp(S); }
}
function carp(S) { S.olT = 1; S.ses.push('bad'); S.titre = 60; if (S.vy < 0) S.vy = 0; }
function kus(c, x, y, aci, kanat, renk) {
  c.save(); c.translate(x, y); c.rotate(aci);
  c.fillStyle = renk; c.beginPath(); c.ellipse(0, 0, 14, 11.5, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 1.500; c.stroke();
  c.fillStyle = '#fff7ed'; c.beginPath(); c.ellipse(3, 4, 8, 5.5, 0, 0, 7); c.fill();
  c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.ellipse(-4, kanat, 8, 5, -.3, 0, 7); c.fill(); c.strokeStyle = 'rgba(0,0,0,.2)'; c.stroke();
  c.fillStyle = '#fff'; c.beginPath(); c.arc(6, -4, 4.500, 0, 7); c.fill(); c.fillStyle = '#1e1b4b'; c.beginPath(); c.arc(7.500, -4, 2, 0, 7); c.fill();
  c.fillStyle = '#fb923c'; c.beginPath(); c.moveTo(12, -1); c.lineTo(20, 1.500); c.lineTo(12, 4); c.fill();
  c.restore();
}
function sutun(c, x, y0, y1, ust) {
  const g = c.createLinearGradient(x, 0, x + SUT_W, 0); g.addColorStop(0, '#5eb67a'); g.addColorStop(.45, '#8fdca5'); g.addColorStop(1, '#3f9a5e');
  c.fillStyle = g; c.fillRect(x + 4, y0, SUT_W - 8, y1 - y0);
  const by = ust ? y1 - 22 : y0; c.fillStyle = g; c.beginPath(); c.roundRect(x, by, SUT_W, 22, 5); c.fill(); c.strokeStyle = '#2f7a49'; c.lineWidth = 2; c.stroke();
  c.strokeStyle = 'rgba(47,122,73,.5)'; c.beginPath(); c.moveTo(x + 4, y0); c.lineTo(x + 4, y1); c.moveTo(x + SUT_W - 4, y0); c.lineTo(x + SUT_W - 4, y1); c.stroke();
}
function ciz(c, S, t) {
  const g = c.createLinearGradient(0, 0, 0, ZEMIN); g.addColorStop(0, '#7dd3fc'); g.addColorStop(1, '#e0f2fe'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = 'rgba(255,255,255,.85)'; S.bulut.forEach(b => { c.beginPath(); c.arc(b.x, b.y, 16 * b.s, 0, 7); c.arc(b.x + 18 * b.s, b.y - 7 * b.s, 20 * b.s, 0, 7); c.arc(b.x + 38 * b.s, b.y, 15 * b.s, 0, 7); c.fill(); });
  c.fillStyle = '#a7d8b8'; c.beginPath(); c.moveTo(0, ZEMIN); for (let x = 0; x <= W; x += 16) c.lineTo(x, ZEMIN - 34 - Math.sin((x + t * .01) / 40) * 10 - (x % 48 ? 0 : 6)); c.lineTo(W, ZEMIN); c.fill();
  for (const p of S.P) { const yy = p.yy == null ? p.y : p.yy; sutun(c, p.x, -4, yy, true); sutun(c, p.x, yy + p.g, ZEMIN, false); }
  c.fillStyle = '#e9d29b'; c.fillRect(0, ZEMIN, W, H - ZEMIN); c.fillStyle = '#7cc46f'; c.fillRect(0, ZEMIN, W, 10);
  c.fillStyle = '#d8bd80'; for (let x = -S.zx; x < W; x += 24) c.fillRect(x, ZEMIN + 18, 12, 4);
  const aci = S.olT ? Math.PI / 2.4 : S.bas ? Math.max(-.45, Math.min(1.2, S.vy / 420)) : 0, kanat = S.olT ? 0 : Math.sin(t / (S.bas && S.vy < 0 ? 40 : 90)) * 4;
  kus(c, KUS_X, S.y, aci, kanat, S.renk);
  c.font = '900 42px system-ui'; c.textAlign = 'center'; c.lineWidth = 6; c.strokeStyle = '#1e3a5f'; c.fillStyle = '#fff'; c.strokeText(S.puan, W / 2, 70); c.fillText(S.puan, W / 2, 70);
  if (!S.bas) { c.font = '800 17px system-ui'; c.lineWidth = 4; const m = 'Dokun: kanat çırp'; c.strokeText(m, W / 2, H * .62); c.fillText(m, W / 2, H * .62); c.font = '30px system-ui'; c.fillText('👆', W / 2, H * .62 + 42 + Math.sin(t / 200) * 5); }
  if (S.olT && S.olT < 120) { c.fillStyle = `rgba(255,255,255,${.7 - S.olT / 170})`; c.fillRect(0, 0, W, H); }
}
const madalya = p => p >= 50 ? '🥇 Altın madalya!' : p >= 25 ? '🥈 Gümüş madalya!' : p >= 10 ? '🥉 Bronz madalya!' : '';
if (typeof module !== 'undefined' && module.exports) { module.exports = { yeni, adim }; return; }
if (!window.registerGame) return;
registerGame({
  id: 'kanatcirp', title: 'Kanat Çırp', category: 'Refleks', noRestart: true, odak: true,
  tags: 'kanat çırp kuş uçur tek dokunuş sütun engel refleks arcade flappy benzeri',
  aciklama: 'Tek dokunuşla oynanır: ekrana dokundukça kanat çırpan kuşu sütunların arasından geçir. Ne kadar uzağa uçabilirsin?',
  cover: '<svg viewBox="0 0 90 90" xmlns="http://www.w3.org/2000/svg"><rect width="90" height="90" fill="#bae6fd"/><rect x="58" y="0" width="20" height="30" fill="#5eb67a"/><rect x="55" y="24" width="26" height="8" rx="2" fill="#8fdca5" stroke="#2f7a49"/><rect x="58" y="62" width="20" height="20" fill="#5eb67a"/><rect x="55" y="58" width="26" height="8" rx="2" fill="#8fdca5" stroke="#2f7a49"/><rect y="80" width="90" height="10" fill="#e9d29b"/><rect y="80" width="90" height="3" fill="#7cc46f"/><ellipse cx="32" cy="44" rx="13" ry="10.500" fill="#fbbf24" stroke="#b45309" stroke-width="1"/><ellipse cx="28" cy="46" rx="7" ry="4.500" fill="#fff"/><circle cx="38" cy="40" r="4" fill="#fff"/><circle cx="39.500" cy="40" r="1.800" fill="#1e1b4b"/><path d="M43 43l7 2-7 2z" fill="#fb923c"/></svg>',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><ellipse cx="10" cy="13" rx="6" ry="5"/><path d="M16 12l4 1-4 1M6 12c-1-2 0-4 2-4"/><circle cx="12" cy="11" r=".800" fill="currentColor"/></svg>',
  shareText() { return (this._k && this._k.paylas()) || 'Kanat Çırp'; },
  render(root, api) {
    this._k = Retro.kur(root, api, { id: 'kanatcirp', baslik: 'Kanat Çırp', emoji: '🐤', W, H, arka: '#7dd3fc', denetim: 'surukle',
      giris: '<p>Ekrana dokundukça kuş kanat çırpıp yükselir, bırakınca düşer. Sütunlara ve yere değmeden aradaki boşluklardan geç. 10, 25 ve 50 puanda madalya!</p>',
      notDokun: 'Ekrana dokun: kanat çırp.', notKlavye: 'Boşluk, ↑ ya da tıklama: kanat çırp. P duraklatır.',
      yeni, adim, ciz, hud: S => ({ puan: S.puan }), bitti: S => S.bitti,
      bitisMetin: S => `${S.puan} puan${madalya(S.puan) ? '<br>' + madalya(S.puan) : ''}`,
      paylas: S => `Kanat Çırp: ${S.puan} sütun geçtim 🐤${madalya(S.puan) ? ' ' + madalya(S.puan).split(' ')[0] : ''}\nerdevelop.com/oyunlar/#o/kanatcirp` });
    if (/[?&]rttest/.test(location.search)) window.__rt = this._k;
  }
});
})();
