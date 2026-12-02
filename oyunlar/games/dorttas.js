/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Dört Taş — 7 sütun × 6 sıralık dik tahtaya sırayla taş bırakılır; taş sütunun en altındaki boş yere düşer.
   Yatay, dikey ya da çapraz dört taşını yan yana getiren kazanır. Tahta dolarsa berabere. Bilgisayar: alfa-beta arama. */
(function () {
'use strict';
const K = 7, S6 = 6, YON = [[1, 0], [0, 1], [1, 1], [1, -1]];
const RENK = ['#fb7185', '#fbbf24'];
function dort(G, i) {
  const p = G[i], x = i % K, y = (i / K) | 0;
  for (const [dx, dy] of YON) { const L = [i]; for (const s of [1, -1]) { let a = x + dx * s, b = y + dy * s; while (a >= 0 && b >= 0 && a < K && b < S6 && G[b * K + a] === p) { L.push(b * K + a); a += dx * s; b += dy * s; } } if (L.length >= 4) return L; }
  return null;
}
const dus = (G, k) => { for (let y = S6 - 1; y >= 0; y--) if (G[y * K + k] < 0) return y * K + k; return -1; };
function puanla(G, p) {
  let t = 0; const o = 1 - p;
  for (let y = 0; y < S6; y++) if (G[y * K + 3] === p) t += 3;
  for (let y = 0; y < S6; y++) for (let x = 0; x < K; x++) for (const [dx, dy] of YON) {
    const ex = x + dx * 3, ey = y + dy * 3; if (ex < 0 || ex >= K || ey < 0 || ey >= S6) continue;
    let a = 0, b = 0; for (let k = 0; k < 4; k++) { const v = G[(y + dy * k) * K + x + dx * k]; if (v === p) a++; else if (v === o) b++; }
    if (b === 0) t += [0, 1, 5, 40, 0][a]; if (a === 0) t -= [0, 1, 6, 55, 0][b];
  }
  return t;
}
const SIRA = [3, 2, 4, 1, 5, 0, 6];
function negamax(G, p, d, a, b, son) {
  if (son >= 0 && dort(G, son)) return -100000 - d;
  if (!G.includes(-1)) return 0; if (d === 0) return puanla(G, p);
  let en = -Infinity;
  for (const k of SIRA) { const i = dus(G, k); if (i < 0) continue; G[i] = p; const v = -negamax(G, 1 - p, d - 1, -b, -a, i); G[i] = -1; if (v > en) en = v; if (v > a) a = v; if (a >= b) break; }
  return en;
}
const DT = {
  yeni({ ilk }) { return { G: Array(K * S6).fill(-1), s: ilk || 0, son: -1, k: null }; },
  sira: S => S.s,
  bitti: S => S.k ? { k: S.k.k, neden: S.k.k < 0 ? 'Tahta doldu' : 'Dört taş yan yana' } : null,
  uygula(S, p, h) { if (S.k || p !== S.s) return false; const k = +h; if (!(k >= 0 && k < K)) return false; const i = dus(S.G, k); if (i < 0) return false; S.G[i] = p; S.son = i; const L = dort(S.G, i); if (L) S.k = { k: p, L }; else if (!S.G.includes(-1)) S.k = { k: -1 }; else S.s = 1 - p; return true; },
  bot(S, p, sev) {
    const G = S.G.slice(), d = sev === 0 ? 2 : sev === 1 ? 5 : 7, L = SIRA.filter(k => dus(G, k) >= 0);
    for (const k of L) { const i = dus(G, k); G[i] = p; const w = dort(G, i); G[i] = -1; if (w) return k; }
    if (sev === 0 && Math.random() < .3) return L[(Math.random() * L.length) | 0];
    let en = L[0], ev = -Infinity; for (const k of L) { const i = dus(G, k); G[i] = p; const v = -negamax(G, 1 - p, d - 1, -Infinity, Infinity, i) + (sev === 0 ? Math.random() * 30 : 0); G[i] = -1; if (v > ev) { ev = v; en = k; } }
    return en;
  }
};
if (typeof module !== 'undefined' && module.exports) { module.exports = DT; return; }
if (!window.registerGame) return;
const CSS = `
.dt4{position:relative;padding:8px 8px 12px;border-radius:18px;background:#7b93ec;box-shadow:inset 0 -6px 0 rgba(0,0,0,.12);display:grid;grid-template-columns:repeat(7,1fr);gap:6px;touch-action:manipulation}
.dt4 i{aspect-ratio:1;border-radius:50%;background:#eef1fd;box-shadow:inset 0 3px 0 rgba(0,0,0,.12);position:relative;font-style:normal}
.dt4 i b{position:absolute;inset:0;border-radius:50%;background:var(--c);box-shadow:inset 0 -4px 0 rgba(0,0,0,.15),inset 0 3px 0 rgba(255,255,255,.35)}
.dt4 i b.yeni{animation:dt4D var(--t,.35s) cubic-bezier(.5,0,.75,0)}@keyframes dt4D{from{transform:translateY(var(--y))}}
.dt4 i b.kaz{animation:dt4K .8s ease-in-out infinite}@keyframes dt4K{50%{transform:scale(.82)}}
.dt4-ok{display:grid;grid-template-columns:repeat(7,1fr);gap:6px;padding:0 8px;height:26px}.dt4-ok span{display:grid;place-items:center;font-size:18px;opacity:0;color:var(--c);transition:opacity .15s}.dt4-ok span.g{opacity:1}
`;
registerGame({
  id: 'dorttas', title: 'Dört Taş', category: 'Masa', tags: 'dört taş dörtlü bağla connect four sütun taş bırakma iki kişilik çevrimiçi bilgisayara karşı', noRestart: true,
  aciklama: 'Taşını bir sütuna bırak, en alta düşsün. Dört taşını yan yana, üst üste ya da çapraz dizen kazanır. Bilgisayara karşı ya da çevrimiçi.',
  cover: '<svg viewBox="0 0 90 90" xmlns="http://www.w3.org/2000/svg"><rect x="5" y="12" width="80" height="70" rx="10" fill="#7b93ec"/>' + Array.from({ length: 30 }, (_, i) => { const x = i % 6, y = (i / 6) | 0, v = ['', '', '', '', '', '', '', '', '', '', '', '', '', '', 'b', '', '', '', '', 'a', 'b', 'b', '', '', 'a', 'a', 'b', 'a', 'b', ''][i]; return `<circle cx="${17 + x * 11.200}" cy="${23 + y * 12.200}" r="4.600" fill="${v === 'a' ? RENK[0] : v === 'b' ? RENK[1] : '#eef1fd'}"/>`; }).join('') + '</svg>',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="15" rx="3"/><circle cx="8" cy="15.500" r="1.600"/><circle cx="12" cy="15.500" r="1.600"/><circle cx="16" cy="15.500" r="1.600"/><circle cx="12" cy="10" r="1.600"/></svg>',
  shareText() { return (this._k && this._k.paylas()) || 'Dört Taş: dördünü yan yana getir!'; },
  render(root, api) {
    let sonCiz = -2;
    function ciz(alan, S, c) {
      const L = S.k && S.k.L || [];
      alan.innerHTML = `<div class="dt4-ok" style="--c:${RENK[c.ben]}">${Array.from({ length: 7 }, (_, k) => `<span data-k="${k}">▼</span>`).join('')}</div><div class="dt4">${S.G.map((v, i) => `<i data-k="${i % 7}">${v >= 0 ? `<b style="--c:${RENK[v]}" class="${L.includes(i) ? 'kaz' : ''}"></b>` : ''}</i>`).join('')}</div>`;
      if (S.son >= 0 && S.son !== sonCiz && c.onceki) { const b = alan.querySelectorAll('.dt4 i')[S.son].querySelector('b'), y = (S.son / 7) | 0; b.style.setProperty('--y', `-${(y + 1) * 112}%`); b.style.setProperty('--t', (.18 + y * .05) + 's'); b.classList.add('yeni'); }
      sonCiz = S.son;
      const tah = alan.querySelector('.dt4'), oklar = alan.querySelectorAll('.dt4-ok span');
      tah.onpointermove = e => { const i = e.target.closest('i'); oklar.forEach((o, k) => o.classList.toggle('g', c.oynayabilir && i && +i.dataset.k === k)); };
      tah.onpointerleave = () => oklar.forEach(o => o.classList.remove('g'));
      tah.onclick = e => { const i = e.target.closest('i'); if (!i || !c.oynayabilir) return; if (!c.hamle(+i.dataset.k)) c.mesaj('Bu sütun dolu.', 1500); else { try { api.sound && api.sound('tap'); } catch (x) { } } };
    }
    const k = Ikili.kur(root, api, { id: 'dorttas', baslik: 'Dört Taş', emoji: '🔴', renk: '#fb7185', motor: DT, css: CSS, zor: true, botBekle: 450,
      giris: 'Taşını bir sütuna bırak. Dört taşını yan yana, üst üste ya da çapraz dizen kazanır.',
      tasRenk: x => RENK[x],
      nasil: `<p>• Sırası gelen, taşını yedi sütundan birine bırakır; taş o sütunun en altındaki boş yere düşer.</p>
        <p>• Kendi renginden <b>dört taşı</b> yatay, dikey ya da çapraz bir çizgide yan yana getiren kazanır.</p>
        <p>• Tahta dolar da kimse dört yapamazsa oyun berabere biter.</p>
        <p>• İpucu: orta sütun en değerli sütundur; rakibin üçlüsünün ucunu kapatmayı unutma.</p>`,
      ciz });
    this._k = k; if (/[?&]iktest/.test(location.search)) window.__ik = k;
  }
});
})();
