/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Hayalet Kaçışı — labirentteki bütün noktaları topla, dört hayaletten kaç. Köşelerdeki büyük noktalar hayaletleri bir süre korkutur:
   o sırada onları yakalayabilirsin (200, 400, 800, 1600). Her bölümde labirent yeniden üretilir (sol-sağ simetrik, çıkmaz sokaksız).
   Hayaletler: Pembiş seni kovalar, Mavi önüne geçer, Mor ikisinin arasını keser, Nane uzaktayken kovalar, yakınken köşesine kaçar.
   Dokunmatik: kaydırarak yön ver (dönüşü önceden söyleyebilirsin). Klavye: ok tuşları. */
(function () {
'use strict';
const C = 19, R = 21, T = 19, W = C * T, H = R * T, DIR = [[0, 0], [0, -1], [1, 0], [0, 1], [-1, 0]], TERS = [0, 3, 4, 1, 2];
const HR = ['#f9a8d4', '#93c5fd', '#c4b5fd', '#99f6e4'], HAD = ['Pembiş', 'Mavi', 'Mor', 'Nane'];
const KOSE = [[C - 2, 1], [1, 1], [C - 2, R - 2], [1, R - 2]], EV = [9, 9], BAS = [9, 15];
function rng(t) { return () => { t = (t + 0x6D2B79F5) | 0; let x = Math.imul(t ^ (t >>> 15), 1 | t); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; }
function labirent(tohum) {
  const r = rng(tohum), g = Array.from({ length: R }, () => Array(C).fill(1)), ac = (x, y) => { g[y][x] = 0; g[y][C - 1 - x] = 0; };
  const gor = new Set(['9,9']), st = [[9, 9]]; ac(9, 9);
  while (st.length) {
    const [x, y] = st[st.length - 1]; const nb = [[2, 0], [-2, 0], [0, 2], [0, -2]].map(([a, b]) => [x + a, y + b]).filter(([a, b]) => a >= 1 && a <= 9 && b >= 1 && b <= R - 2 && !gor.has(a + ',' + b));
    if (!nb.length) { st.pop(); continue; } const [a, b] = nb[(r() * nb.length) | 0]; ac((x + a) / 2, (y + b) / 2); ac(a, b); gor.add(a + ',' + b); st.push([a, b]);
  }
  const komsu = (x, y) => [1, 2, 3, 4].filter(d => !g[y + DIR[d][1]][x + DIR[d][0]]).length;
  /* çıkmaz sokakları ve bir miktar duvarı aç: döngüler oluşsun */
  for (let tur = 0; tur < 3; tur++) for (let y = 1; y < R; y += 2) for (let x = 1; x <= 9; x += 2) {
    if (komsu(x, y) > 1 && r() > .1) continue;
    const ad = [1, 2, 3, 4].filter(d => { const wx = x + DIR[d][0], wy = y + DIR[d][1], nx = x + 2 * DIR[d][0], ny = y + 2 * DIR[d][1]; return g[wy][wx] && nx >= 1 && nx <= C - 2 && ny >= 1 && ny <= R - 2; });
    if (ad.length) { const d = ad[(r() * ad.length) | 0]; ac(x + DIR[d][0], y + DIR[d][1]); }
  }
  /* başlangıç ve ev çevresi açık olsun */
  for (const [x, y] of [[8, 9], [10, 9], [8, 15], [10, 15]]) g[y][x] = 0;
  return g;
}
function yeniBolum(S) {
  S.g = labirent(S.tohum + S.bolum * 7919); S.N = S.g.map((row, y) => row.map((v, x) => v ? 0 : 1));
  S.N[BAS[1]][BAS[0]] = 0; for (const x of [8, 9, 10]) S.N[9][x] = 0;
  for (const [x, y] of [[1, 3], [C - 2, 3], [1, R - 4], [C - 2, R - 4]]) if (!S.g[y][x]) S.N[y][x] = 2;
  S.kalan = S.N.flat().filter(Boolean).length; konumla(S);
}
function konumla(S) {
  S.p = { x: BAS[0], y: BAS[1], tx: BAS[0], ty: BAS[1], d: 4, ist: 4, agiz: 0 };
  S.h = [0, 1, 2, 3].map(i => ({ i, x: EV[0] + (i - 1.5) * .0, y: EV[1], tx: EV[0], ty: EV[1], d: 1, dur: i === 0 ? 'normal' : 'ev', bek: i * 2600 }));
  S.modT = 0; S.kork = 0; S.zincir = 0; S.hazir = 1600;
}
function yeni(G, sec) { const S = { tohum: (Math.random() * 1e9) | 0, bolum: 1, puan: 0, can: 3, ses: [], bitti: false, olT: 0, yaz: '', yazT: 0, ekCan: 10000 }; yeniBolum(S); if (sec && sec.onizleme) S.hazir = 0; return S; }
const acik = (S, x, y) => { if (x < 0 || x >= C || y < 0 || y >= R) return false; return !S.g[y][x]; };
const hiz = (S, k) => { const b = Math.min(S.bolum - 1, 6); return k === 'p' ? 6.4 + b * .25 : k === 'kork' ? 3.8 : k === 'goz' ? 13 : 5.9 + b * .3; };
function yuru(S, e, v, sec) {
  let kal = v;
  for (let k = 0; k < 4 && kal > 1e-6; k++) {
    if (e.x === e.tx && e.y === e.ty) { const d = sec(e); if (!d) return; e.d = d; e.tx = e.x + DIR[d][0]; e.ty = e.y + DIR[d][1]; }
    const dx = e.tx - e.x, dy = e.ty - e.y, u = Math.abs(dx) + Math.abs(dy), a = Math.min(kal, u); e.x += Math.sign(dx) * a; e.y += Math.sign(dy) * a; kal -= a;
    if (Math.abs(e.tx - e.x) < 1e-6 && Math.abs(e.ty - e.y) < 1e-6) { e.x = e.tx; e.y = e.ty; if (e.varis) e.varis(e); }
  }
}
function hedef(S, h) {
  const p = S.p, px = Math.round(p.x), py = Math.round(p.y);
  if (h.dur === 'goz') return EV;
  const dag = Math.floor(S.modT / 1000) % 27 < 7;
  if (dag) return KOSE[h.i];
  if (h.i === 0) return [px, py];
  if (h.i === 1) return [px + DIR[p.d][0] * 4, py + DIR[p.d][1] * 4];
  if (h.i === 2) { const a = [px + DIR[p.d][0] * 2, py + DIR[p.d][1] * 2], o = S.h[0]; return [2 * a[0] - Math.round(o.x), 2 * a[1] - Math.round(o.y)]; }
  return Math.hypot(px - h.x, py - h.y) > 7 ? [px, py] : KOSE[3];
}
function adim(S, dt, G) {
  const s = dt / 1000; if (S.yazT > 0) S.yazT -= dt;
  if (S.olT > 0) { S.olT -= dt; if (S.olT <= 0) { if (S.can <= 0) { S.bitti = true; return; } konumla(S); } return; }
  if (S.hazir > 0) { S.hazir -= dt; return; }
  if (S.gecis > 0) { S.gecis -= dt; if (S.gecis <= 0) { S.bolum++; yeniBolum(S); S.yaz = S.bolum + '. bölüm'; S.yazT = 1300; } return; }
  S.modT += dt; if (S.kork > 0) { S.kork -= dt; if (S.kork <= 0) S.h.forEach(h => { if (h.dur === 'kork') h.dur = 'normal'; }); }
  /* oyuncu */
  const p = S.p; if (G.yon) p.ist = G.yon;
  if ((p.x !== p.tx || p.y !== p.ty) && p.ist === TERS[p.d]) { const od = p.d; p.tx -= DIR[od][0]; p.ty -= DIR[od][1]; p.d = p.ist; }
  const once = [p.x, p.y];
  yuru(S, p, hiz(S, 'p') * s, e => { if (acik(S, e.x + DIR[e.ist][0], e.y + DIR[e.ist][1])) return e.ist; if (acik(S, e.x + DIR[e.d][0], e.y + DIR[e.d][1])) return e.d; return 0; });
  if (once[0] !== p.x || once[1] !== p.y) p.agiz += dt;
  const cx = Math.round(p.x), cy = Math.round(p.y), n = S.N[cy] && S.N[cy][cx];
  if (n) { S.N[cy][cx] = 0; S.kalan--; S.puan += n === 2 ? 50 : 10; if (n === 2) { S.kork = Math.max(2200, 7000 - (S.bolum - 1) * 700); S.zincir = 0; S.h.forEach(h => { if (h.dur === 'normal') { h.dur = 'kork'; if (h.x !== h.tx || h.y !== h.ty) { const od = h.d; h.tx -= DIR[od][0]; h.ty -= DIR[od][1]; h.d = TERS[od]; } } }); S.ses.push('score'); } else if (S.kalan % 6 === 0) S.ses.push('click');
    if (S.kalan <= 0) { S.gecis = 1600; S.puan += 500; S.ses.push('win'); return; } }
  if (S.puan >= S.ekCan) { S.can = Math.min(6, S.can + 1); S.ekCan += 10000; S.ses.push('win'); }
  /* hayaletler */
  for (const h of S.h) {
    if (h.dur === 'ev') { h.bek -= dt; h.y = EV[1] + Math.sin(S.modT / 160 + h.i) * .12; if (h.bek <= 0) { h.dur = S.kork > 0 ? 'kork' : 'normal'; h.y = EV[1]; h.x = EV[0]; h.tx = EV[0]; h.ty = EV[1]; } continue; }
    const v = hiz(S, h.dur === 'kork' ? 'kork' : h.dur === 'goz' ? 'goz' : 'h');
    yuru(S, h, v * s, e => {
      if (e.dur === 'goz' && e.x === EV[0] && e.y === EV[1]) { e.dur = 'normal'; }
      const A = [1, 2, 3, 4].filter(d => acik(S, e.x + DIR[d][0], e.y + DIR[d][1]) && d !== TERS[e.d]);
      const L = A.length ? A : [TERS[e.d]];
      if (e.dur === 'kork') return L[(Math.random() * L.length) | 0];
      const [hx, hy] = hedef(S, e); let en = L[0], eu = 1e9; for (const d of L) { const u = (e.x + DIR[d][0] - hx) ** 2 + (e.y + DIR[d][1] - hy) ** 2; if (u < eu) { eu = u; en = d; } } return en;
    });
    if (Math.hypot(h.x - p.x, h.y - p.y) < .6) {
      if (h.dur === 'kork') { const k = 200 * 2 ** Math.min(3, S.zincir++); S.puan += k; h.dur = 'goz'; S.yaz = '+' + k; S.yazT = 700; S.ses.push('win'); }
      else if (h.dur === 'normal') { S.can--; S.olT = 1500; S.ses.push('lose'); S.titre = 80; return; }
    }
  }
}
function ciz(c, S, t) {
  const g = S.g;
  for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) if (g[y][x]) { c.fillStyle = '#3a3a78'; c.fillRect(x * T, y * T, T, T); }
  c.strokeStyle = '#8b8ff0'; c.lineWidth = 2; c.beginPath();
  for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) if (g[y][x]) { const X = x * T, Y = y * T; if (!g[y - 1] || !g[y - 1][x]) { c.moveTo(X, Y + 1); c.lineTo(X + T, Y + 1); } if (!g[y + 1] || !g[y + 1][x]) { c.moveTo(X, Y + T - 1); c.lineTo(X + T, Y + T - 1); } if (x > 0 && !g[y][x - 1]) { c.moveTo(X + 1, Y); c.lineTo(X + 1, Y + T); } if (x < C - 1 && !g[y][x + 1]) { c.moveTo(X + T - 1, Y); c.lineTo(X + T - 1, Y + T); } }
  c.stroke();
  for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) { const n = S.N[y][x]; if (!n) continue; c.fillStyle = n === 2 ? '#fde68a' : '#fef3c7'; c.beginPath(); c.arc(x * T + T / 2, y * T + T / 2, n === 2 ? 5 + Math.sin(t / 150) * 1.200 : 2.200, 0, 7); c.fill(); }
  /* oyuncu */
  const p = S.p;
  if (!(S.olT > 0) || Math.floor(t / 120) % 2) { const X = p.x * T + T / 2, Y = p.y * T + T / 2, zip = Math.abs(Math.sin(p.agiz / 70)) * 1.500, [ex, ey] = DIR[p.d];
    c.fillStyle = '#fdba74'; c.beginPath(); c.arc(X, Y - zip * .3, 8, 0, 7); c.fill(); c.fillStyle = '#fb923c'; c.beginPath(); c.ellipse(X, Y + 6, 7, 2.400, 0, 0, Math.PI); c.fill();
    c.fillStyle = '#fff'; for (const k of [-1, 1]) { c.beginPath(); c.arc(X + ex * 3 + (ey ? k * 3.200 : 0), Y - 1.500 + ey * 2 + (ex ? k * 2.400 - 1 : 0), 2.600, 0, 7); c.fill(); }
    c.fillStyle = '#1e1b4b'; for (const k of [-1, 1]) { c.beginPath(); c.arc(X + ex * 4 + (ey ? k * 3.200 : 0), Y - 1.500 + ey * 3 + (ex ? k * 2.400 - 1 : 0), 1.300, 0, 7); c.fill(); }
    c.fillStyle = '#f472b6'; c.globalAlpha = .45; c.beginPath(); c.arc(X - 5, Y + 2, 1.800, 0, 7); c.arc(X + 5, Y + 2, 1.800, 0, 7); c.fill(); c.globalAlpha = 1; }
  /* hayaletler */
  for (const h of S.h) {
    const X = h.x * T + T / 2, Y = h.y * T + T / 2, [ex, ey] = DIR[h.d || 1];
    if (h.dur !== 'goz') { const bitiyor = h.dur === 'kork' && S.kork < 1800 && Math.floor(t / 180) % 2;
      c.fillStyle = h.dur === 'kork' ? (bitiyor ? '#f1f5f9' : '#6d7bd8') : HR[h.i];
      c.beginPath(); c.arc(X, Y - 1, 8, Math.PI, 0); c.lineTo(X + 8, Y + 8); for (let k = 0; k < 4; k++) c.lineTo(X + 8 - (k + .5) * 4, Y + ((k + Math.floor(t / 120)) % 2 ? 5 : 8)); c.lineTo(X - 8, Y + 8); c.closePath(); c.fill(); }
    if (h.dur === 'kork') { c.fillStyle = '#fff'; c.fillRect(X - 4, Y - 3, 2.500, 2.500); c.fillRect(X + 1.500, Y - 3, 2.500, 2.500); c.strokeStyle = '#fff'; c.lineWidth = 1.200; c.beginPath(); c.moveTo(X - 5, Y + 4); for (let k = 0; k < 5; k++) c.lineTo(X - 5 + (k + 1) * 2, Y + (k % 2 ? 4 : 2.500)); c.stroke(); }
    else { c.fillStyle = '#fff'; for (const k of [-1, 1]) { c.beginPath(); c.ellipse(X + k * 3.300, Y - 2, 2.600, 3.200, 0, 0, 7); c.fill(); } c.fillStyle = '#1e3a8a'; for (const k of [-1, 1]) { c.beginPath(); c.arc(X + k * 3.300 + ex * 1.300, Y - 2 + ey * 1.500, 1.400, 0, 7); c.fill(); } }
  }
  if (S.hazir > 0 && !(S.yazT > 0)) { c.fillStyle = '#fde68a'; c.font = '900 18px system-ui'; c.textAlign = 'center'; c.fillText('Hazır!', W / 2, (BAS[1] - 2) * T + T / 2 + 6); }
  if (S.yazT > 0 && S.yaz) { c.globalAlpha = Math.min(1, S.yazT / 300); c.fillStyle = '#fff'; c.strokeStyle = '#1e1b4b'; c.lineWidth = 4; c.font = '900 22px system-ui'; c.textAlign = 'center'; c.strokeText(S.yaz, W / 2, H / 2 + 8); c.fillText(S.yaz, W / 2, H / 2 + 8); c.globalAlpha = 1; }
}
const HK = { yeni, adim, labirent, C, R };
if (typeof module !== 'undefined' && module.exports) { module.exports = HK; return; }
if (!window.registerGame) return;
registerGame({
  id: 'hayalet', title: 'Hayalet Kaçışı', category: 'Refleks', tags: 'hayalet kaçışı labirent nokta toplama hayaletler retro arcade atari klasik pacman benzeri', noRestart: true, odak: true,
  aciklama: 'Arcade klasiği tadında labirent kovalamacası: noktaları topla, dört hayaletten kaç, büyük noktayla onları kovala. Her bölümde yeni labirent.',
  cover: '<svg viewBox="0 0 90 90" xmlns="http://www.w3.org/2000/svg"><rect width="90" height="90" fill="#16162c"/><path d="M8 8h74v74H8z" fill="none" stroke="#8b8ff0" stroke-width="3"/><rect x="22" y="22" width="16" height="16" rx="3" fill="#3a3a78" stroke="#8b8ff0" stroke-width="2"/><rect x="52" y="22" width="16" height="16" rx="3" fill="#3a3a78" stroke="#8b8ff0" stroke-width="2"/><rect x="22" y="52" width="46" height="10" rx="3" fill="#3a3a78" stroke="#8b8ff0" stroke-width="2"/>' + [15, 45, 75].map(x => [15, 45, 72].map(y => `<circle cx="${x}" cy="${y}" r="2" fill="#fef3c7"/>`).join('')).join('') + '<circle cx="30" cy="45" r="7" fill="#fdba74"/><circle cx="32" cy="43" r="1.800" fill="#fff"/><path d="M55 49v-6a7 7 0 0 1 14 0v6l-2.300-2-2.300 2-2.300-2-2.300 2-2.300-2z" fill="#f9a8d4"/><circle cx="59" cy="43" r="1.800" fill="#fff"/><circle cx="65" cy="43" r="1.800" fill="#fff"/></svg>',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 20V11a7 7 0 0 1 14 0v9l-2.300-2-2.300 2-2.400-2-2.300 2-2.300-2z"/><circle cx="9.500" cy="11" r=".8" fill="currentColor"/><circle cx="14.500" cy="11" r=".8" fill="currentColor"/></svg>',
  shareText() { return (this._k && this._k.paylas()) || 'Hayalet Kaçışı: noktaları topla, hayaletlerden kaç!'; },
  render(root, api) {
    this._k = Retro.kur(root, api, { id: 'hayalet', baslik: 'Hayalet Kaçışı', emoji: '👻', W, H, arka: '#16162c', denetim: 'kaydir',
      giris: '<p>Labirentteki bütün noktaları topla, hayaletlere yakalanma. Köşelerdeki büyük noktalar hayaletleri korkutur: maviye dönünce onları yakalayabilirsin. Dönüşleri önceden kaydırabilirsin.</p>',
      notDokun: 'Parmağını kaydırarak yön ver.', notKlavye: 'Ok tuşlarıyla yön ver. P duraklatır.',
      yeni, adim, ciz, hud: S => ({ puan: S.puan, can: S.can, ek: `BÖLÜM<b>${S.bolum}</b>` }), bitti: S => S.bitti,
      bitisMetin: S => `${S.puan} puan · ${S.bolum}. bölüm`, paylas: S => `Hayalet Kaçışı: ${S.puan} puan, ${S.bolum}. bölüm 👻\nerdevelop.com/oyunlar/#o/hayalet` });
    if (/[?&]rttest/.test(location.search)) window.__rt = this._k;
  }
});
})();
