/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Reversi — 8×8 tahta. Taşını öyle koy ki rakibin taşlarını kendi taşların arasına (yatay, dikey ya da çapraz) hapsetsin;
   arada kalanlar senin rengine döner. Hamlen yoksa sıra geçer. İki taraf da oynayamayınca çok taşı olan kazanır.
   Siyah başlar. Bilgisayar: konum ağırlıklı alfa-beta arama. */
(function () {
'use strict';
const N = 8, YON = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
const AGIRLIK = [100, -20, 10, 5, 5, 10, -20, 100, -20, -50, -2, -2, -2, -2, -50, -20, 10, -2, 1, 1, 1, 1, -2, 10, 5, -2, 1, 0, 0, 1, -2, 5, 5, -2, 1, 0, 0, 1, -2, 5, 10, -2, 1, 1, 1, 1, -2, 10, -20, -50, -2, -2, -2, -2, -50, -20, 100, -20, 10, 5, 5, 10, -20, 100];
function cevir(G, i, p) {
  if (G[i] >= 0) return []; const x = i % N, y = (i / N) | 0, T = [];
  for (const [dx, dy] of YON) { const L = []; let a = x + dx, b = y + dy; while (a >= 0 && b >= 0 && a < N && b < N && G[b * N + a] === 1 - p) { L.push(b * N + a); a += dx; b += dy; } if (L.length && a >= 0 && b >= 0 && a < N && b < N && G[b * N + a] === p) T.push(...L); }
  return T;
}
const hamleler = (G, p) => { const L = []; for (let i = 0; i < 64; i++) if (G[i] < 0 && cevir(G, i, p).length) L.push(i); return L; };
const say = (G, p) => G.filter(v => v === p).length;
function deger(G, p) {
  let t = 0; for (let i = 0; i < 64; i++) if (G[i] === p) t += AGIRLIK[i]; else if (G[i] === 1 - p) t -= AGIRLIK[i];
  const bos = G.filter(v => v < 0).length, h = hamleler(G, p).length - hamleler(G, 1 - p).length;
  return t + h * (bos > 20 ? 6 : 3) + (bos < 12 ? (say(G, p) - say(G, 1 - p)) * 4 : 0);
}
function ara(G, p, d, a, b) {
  const L = hamleler(G, p);
  if (!L.length) { if (!hamleler(G, 1 - p).length) { const f = say(G, p) - say(G, 1 - p); return f * 1000; } return d === 0 ? deger(G, p) : -ara(G, 1 - p, d - 1, -b, -a); }
  if (d === 0) return deger(G, p);
  L.sort((x, y) => AGIRLIK[y] - AGIRLIK[x]); let en = -Infinity;
  for (const i of L) { const T = cevir(G, i, p), Y = G.slice(); Y[i] = p; T.forEach(j => Y[j] = p); const v = -ara(Y, 1 - p, d - 1, -b, -a); if (v > en) en = v; if (v > a) a = v; if (a >= b) break; }
  return en;
}
const RV = {
  yeni({ ilk }) { const G = Array(64).fill(-1); G[27] = G[36] = 1; G[28] = G[35] = 0; return { G, s: ilk || 0, son: -1, cev: [], pas: -1, bit: false }; },
  sira: S => S.s,
  bitti(S) { if (!S.bit) return null; const a = say(S.G, 0), b = say(S.G, 1); return { k: a === b ? -1 : a > b ? 0 : 1, neden: `${a} – ${b} taş` }; },
  hamleler, say,
  uygula(S, p, h) {
    if (S.bit || p !== S.s) return false; const i = +h, T = cevir(S.G, i, p); if (!T.length) return false;
    S.G[i] = p; T.forEach(j => S.G[j] = p); S.son = i; S.cev = T; S.pas = -1;
    if (hamleler(S.G, 1 - p).length) S.s = 1 - p; else if (hamleler(S.G, p).length) S.pas = 1 - p; else S.bit = true;
    return true;
  },
  bot(S, p, sev) {
    const L = hamleler(S.G, p); if (!L.length) return null; if (sev === 0 && Math.random() < .35) return L[(Math.random() * L.length) | 0];
    const d = sev === 0 ? 1 : sev === 1 ? 3 : 5; let en = L[0], ev = -Infinity;
    for (const i of L) { const T = cevir(S.G, i, p), Y = S.G.slice(); Y[i] = p; T.forEach(j => Y[j] = p); const v = -ara(Y, 1 - p, d - 1, -Infinity, Infinity) + Math.random(); if (v > ev) { ev = v; en = i; } }
    return en;
  }
};
if (typeof module !== 'undefined' && module.exports) { module.exports = RV; return; }
if (!window.registerGame) return;
const CSS = `
.rv{display:grid;grid-template-columns:repeat(8,1fr);gap:2px;padding:6px;border-radius:14px;background:#2f7d5b;box-shadow:inset 0 -5px 0 rgba(0,0,0,.15)}
.rv i{aspect-ratio:1;background:#55b384;border-radius:4px;display:grid;place-items:center;font-style:normal;position:relative;perspective:200px}
.rv i b{width:84%;height:84%;border-radius:50%;box-shadow:inset 0 -3px 0 rgba(0,0,0,.18),0 2px 2px rgba(0,0,0,.2)}.rv i b.s{background:#2b2d42}.rv i b.b{background:#f8fafc}
.rv i b.don{animation:rvD .45s}@keyframes rvD{0%{transform:rotateY(90deg)}100%{transform:rotateY(0)}}.rv i b.yeni{animation:rvY .25s}@keyframes rvY{from{transform:scale(.3)}}
.rv i.ok::after{content:'';width:26%;height:26%;border-radius:50%;background:rgba(255,255,255,.4)}.rv i.son::before{content:'';position:absolute;inset:0;border-radius:4px;box-shadow:inset 0 0 0 2px #fde68a}
`;
registerGame({
  id: 'reversi', title: 'Reversi', category: 'Masa', tags: 'reversi othello siyah beyaz taş çevirme strateji iki kişilik çevrimiçi bilgisayara karşı', noRestart: true,
  aciklama: 'Rakibin taşlarını kendi taşlarının arasına sıkıştır, hepsi senin rengine dönsün. Oyun sonunda çok taşı olan kazanır. Bilgisayara karşı ya da çevrimiçi.',
  cover: '<svg viewBox="0 0 90 90" xmlns="http://www.w3.org/2000/svg"><rect x="5" y="5" width="80" height="80" rx="10" fill="#2f7d5b"/>' + Array.from({ length: 36 }, (_, i) => { const x = i % 6, y = (i / 6) | 0, v = { 14: 'b', 15: 's', 20: 's', 21: 'b', 8: 's', 22: 's', 27: 'b', 9: 'b' }[i]; return `<rect x="${10 + x * 12}" y="${10 + y * 12}" width="11" height="11" rx="2" fill="#55b384"/>${v ? `<circle cx="${15.500 + x * 12}" cy="${15.500 + y * 12}" r="4.300" fill="${v === 's' ? '#2b2d42' : '#f8fafc'}"/>` : ''}`; }).join('') + '</svg>',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="2.300" fill="currentColor"/><circle cx="15" cy="15" r="2.300" fill="currentColor"/><circle cx="15" cy="9" r="2.300"/><circle cx="9" cy="15" r="2.300"/></svg>',
  shareText() { return (this._k && this._k.paylas()) || 'Reversi: taşları çevir!'; },
  render(root, api) {
    let sonCiz = -2;
    function ciz(alan, S, c) {
      const L = c.oynayabilir ? RV.hamleler(S.G, c.ben) : [], yeni = S.son !== sonCiz && c.onceki;
      alan.innerHTML = `<div class="rv">${S.G.map((v, i) => `<i data-i="${i}" class="${L.includes(i) ? 'ok' : ''}${i === S.son ? ' son' : ''}">${v >= 0 ? `<b class="${v ? 'b' : 's'}${yeni && i === S.son ? ' yeni' : yeni && S.cev.includes(i) ? ' don' : ''}"></b>` : ''}</i>`).join('')}</div>`;
      sonCiz = S.son;
      if (yeni && S.pas >= 0) c.mesaj(`<b>${c.ad(S.pas)}</b> oynayacak yer bulamadı, sıra geçti.`, 3000);
      alan.firstChild.onclick = e => { const i = e.target.closest('i'); if (!i || !c.oynayabilir) return; if (!c.hamle(+i.dataset.i)) c.mesaj('Oraya oynanmaz: rakip taşını sıkıştırmalı.', 1800); else { try { api.sound && api.sound('tap'); } catch (x) { } } };
    }
    const k = Ikili.kur(root, api, { id: 'reversi', baslik: 'Reversi', emoji: '⚫', renk: '#2f7d5b', motor: RV, css: CSS, zor: true, botBekle: 550,
      giris: 'Rakibin taşlarını kendi taşlarının arasına sıkıştır, senin rengine dönsün. Çok taşı olan kazanır.',
      tasRenk: x => x ? '#f8fafc' : '#2b2d42', ek: (S, x) => `${RV.say(S.G, x)} taş`,
      nasil: `<p>• Siyah başlar. Taşını, rakibin bir ya da daha fazla taşını kendi taşınla arasına alacak boş bir kareye koymalısın (yatay, dikey ya da çapraz).</p>
        <p>• Arada kalan bütün rakip taşları senin rengine döner. Oynanabilecek kareler küçük noktalarla gösterilir.</p>
        <p>• Oynayacak yerin yoksa sıra rakibe geçer. İki taraf da oynayamayınca oyun biter; çok taşı olan kazanır.</p>
        <p>• İpucu: köşeler hiç geri çevrilemez, çok değerlidir. Köşenin hemen yanındaki karelerden kaçın.</p>`,
      ciz });
    this._k = k; if (/[?&]iktest/.test(location.search)) window.__ik = k;
  }
});
})();
