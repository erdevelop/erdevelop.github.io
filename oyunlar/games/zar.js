/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Zar Oyunu — 5 zar, 13 tur. Her turda en çok 3 kez atarsın; istediğin zarları tutup kalanları yeniden atarsın.
   Sonra puan tablosunda boş bir satıra yazarsın (sıfır da yazılabilir). Üst bölüm (birler…altılar) 63'e ulaşırsa +35.
   Alt bölüm: üçlü ve dörtlü (zarların toplamı), full (25), küçük kent (30), büyük kent (40), beşli (50), şans (toplam).
   Tek başına (rekor için) ya da 2–4 kişi: bilgisayara karşı veya çevrimiçi (assets/coklu.js). */
(function () {
'use strict';
const KAT = [['b1', 'Birler'], ['b2', 'İkiler'], ['b3', 'Üçler'], ['b4', 'Dörtler'], ['b5', 'Beşler'], ['b6', 'Altılar'], ['uc', 'Üçlü'], ['dort', 'Dörtlü'], ['full', 'Full'], ['kk', 'Küçük kent'], ['bk', 'Büyük kent'], ['bes', 'Beşli'], ['sans', 'Şans']];
const ACIK = { uc: 'Aynı sayıdan en az 3: bütün zarların toplamı', dort: 'Aynı sayıdan en az 4: bütün zarların toplamı', full: '3 aynı + 2 aynı: 25', kk: '4 ardışık sayı: 30', bk: '5 ardışık sayı: 40', bes: '5 zar aynı: 50', sans: 'Bütün zarların toplamı' };
function rnd(S) { let t = S.rs = (S.rs + 0x6D2B79F5) | 0; t = Math.imul(t ^ (t >>> 15), 1 | t); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
function puan(Z, k) {
  const say = [0, 0, 0, 0, 0, 0, 0]; Z.forEach(z => say[z]++); const top = Z.reduce((a, b) => a + b, 0), m = Math.max(...say), dizi = s => s.every(v => say[v]);
  if (/^b\d$/.test(k)) { const f = +k[1]; return say[f] * f; }
  if (k === 'uc') return m >= 3 ? top : 0; if (k === 'dort') return m >= 4 ? top : 0;
  if (k === 'full') return say.includes(3) && say.includes(2) ? 25 : 0;
  if (k === 'kk') return dizi([1, 2, 3, 4]) || dizi([2, 3, 4, 5]) || dizi([3, 4, 5, 6]) ? 30 : 0;
  if (k === 'bk') return dizi([1, 2, 3, 4, 5]) || dizi([2, 3, 4, 5, 6]) ? 40 : 0;
  if (k === 'bes') return m === 5 ? 50 : 0; return top;
}
const ustTop = T => ['b1', 'b2', 'b3', 'b4', 'b5', 'b6'].reduce((a, k) => a + (T[k] || 0), 0);
const toplam = T => KAT.reduce((a, [k]) => a + (T[k] || 0), 0) + (ustTop(T) >= 63 ? 35 : 0);
const ZR = {
  KAT, puan, toplam, ustTop,
  yeni({ n, ilk }) { return { n, s: ilk || 0, Z: [1, 2, 3, 4, 5], tut: [0, 0, 0, 0, 0], at: 0, T: Array.from({ length: n }, () => ({})), rs: (Math.random() * 2 ** 31) | 0, son: null, bit: 0 }; },
  sira: S => S.s,
  bitti(S) { if (!S.bit) return null; const P = S.T.map(toplam), sira = P.map((_, p) => p).sort((a, b) => P[b] - P[a]); return { k: S.n === 1 ? 0 : P[sira[0]] === P[sira[1]] ? -1 : sira[0], sira, puan: P, neden: S.n === 1 ? `${P[0]} puan` : '' }; },
  uygula(S, p, h) {
    if (S.bit || p !== S.s) return false;
    if (h === 'at') { if (S.at >= 3) return false; S.Z = S.Z.map((z, i) => S.at && S.tut[i] ? z : 1 + Math.floor(rnd(S) * 6)); if (!S.at) S.tut = [0, 0, 0, 0, 0]; S.at++; S.son = { p, at: 1 }; return true; }
    if (h[0] === 't') { const i = +h[1]; if (!S.at || S.at >= 3 || !(i >= 0 && i < 5)) return false; S.tut[i] = S.tut[i] ? 0 : 1; return true; }
    if (h.startsWith('y:')) { const k = h.slice(2); if (!S.at || S.T[p][k] != null || !KAT.some(x => x[0] === k)) return false; const v = puan(S.Z, k); S.T[p][k] = v; S.son = { p, k, v };
      S.at = 0; S.tut = [0, 0, 0, 0, 0]; S.s = (S.s + 1) % S.n; if (S.T.every(T => KAT.every(([k]) => T[k] != null))) S.bit = 1; return true; }
    return false;
  },
  /* bilgisayar: hangi zarları tutacağına ve hangi satıra yazacağına karar verir */
  sec(S, p, sev) {
    const T = S.T[p], acik = KAT.filter(([k]) => T[k] == null).map(x => x[0]), Z = S.Z, say = [0, 0, 0, 0, 0, 0, 0]; Z.forEach(z => say[z]++);
    const deger = k => { const v = puan(Z, k); let a = v; if (/^b\d$/.test(k)) { const f = +k[1]; a = v - 3 * f + (say[f] >= 3 ? 6 : 0) + (ustTop(T) < 63 && ustTop(T) + v >= 63 ? 30 : 0); } else if (k === 'sans') a = v - 23; else if (k === 'bes') a = v ? 70 : -28; else if (k === 'bk') a = v ? 45 : -14; else if (k === 'kk') a = v ? 32 : -10; else if (k === 'full') a = v ? 28 : -8; else if (k === 'uc') a = v - 18; else if (k === 'dort') a = v ? v - 8 : -9; return a + (sev === 0 ? Math.random() * 24 : 0); };
    let enK = acik[0], enD = -1e9; for (const k of acik) { const d = deger(k); if (d > enD) { enD = d; enK = k; } }
    /* yazmak için yeterince iyi mi? */
    const iyi = (enK === 'bes' && puan(Z, 'bes')) || (enK === 'bk' && puan(Z, 'bk')) || (enK === 'full' && puan(Z, 'full') && !acik.includes('bes')) || (enD >= 30 && enK !== 'sans');
    if (S.at >= 3 || iyi) return { yaz: enK };
    /* orta ve zor: tutulacak zarları benzetimle seç (her tutma seçeneği için kalanları rastgele atıp en iyi satır değerine bak) */
    if (sev > 0) {
      const V = Y => { let m = -1e9; for (const k of acik) { const v = puan(Y, k); let a = v; if (/^b\d$/.test(k)) { const f = +k[1]; a = v - 3 * f + (ustTop(T) < 63 && ustTop(T) + v >= 63 ? 30 : 0); } else if (k === 'sans') a = v - 23; else if (k === 'bes') a = v ? 70 : -28; else if (k === 'bk') a = v ? 45 : -14; else if (k === 'kk') a = v ? 32 : -10; else if (k === 'full') a = v ? 28 : -8; else if (k === 'uc') a = v - 18; else if (k === 'dort') a = v ? v - 8 : -9; if (a > m) m = a; } return m; };
      const ornek = sev === 2 ? 90 : 35, kalanAt = 3 - S.at; let enM = -1e9, enT = null;
      for (let m = 0; m < 32; m++) {
        let t = 0; for (let o = 0; o < ornek; o++) { let Y = Z.slice(); for (let r = 0; r < kalanAt; r++) { Y = Y.map((z, i) => (m >> i) & 1 ? z : 1 + Math.floor(Math.random() * 6)); if (r < kalanAt - 1 && V(Y) >= 30) break; } t += V(Y); }
        const ort = t / ornek; if (ort > enM) { enM = ort; enT = [0, 1, 2, 3, 4].map(i => (m >> i) & 1); }
      }
      if (enT.every(Boolean)) return { yaz: enK };
      return { tut: enT };
    }
    let tut = [0, 0, 0, 0, 0];
    const dizi = [[1, 2, 3, 4, 5], [2, 3, 4, 5, 6], [3, 4, 5, 6], [2, 3, 4, 5], [1, 2, 3, 4]].find(d => d.filter(v => say[v]).length >= d.length - 1 && d.length >= 4);
    const kentIste = (acik.includes('bk') || acik.includes('kk')) && dizi && Math.max(...say) < 3;
    if (kentIste) { const al = new Set(); Z.forEach((z, i) => { if (dizi.includes(z) && !al.has(z)) { al.add(z); tut[i] = 1; } }); }
    else {
      let f = 0, fs = -1; for (let v = 6; v >= 1; v--) { const ust = acik.includes('b' + v) ? 2 : 0, s = say[v] * 3 + ust + v * .3; if (s > fs) { fs = s; f = v; } }
      if (sev === 0 && Math.random() < .5) f = Z[(Math.random() * 5) | 0];
      Z.forEach((z, i) => { tut[i] = z === f ? 1 : 0; });
      if (say[f] === 3 && acik.includes('full')) { const ik = [1, 2, 3, 4, 5, 6].find(v => v !== f && say[v] === 2); if (ik) Z.forEach((z, i) => { if (z === ik) tut[i] = 1; }); }
    }
    return { tut };
  },
  bot(S, p, sev) {
    if (!S.at) return 'at';
    const k = ZR.sec(S, p, sev); if (k.yaz) return 'y:' + k.yaz;
    for (let i = 0; i < 5; i++) if (!!S.tut[i] !== !!k.tut[i]) return 't' + i;
    return 'at';
  }
};
if (typeof module !== 'undefined' && module.exports) { module.exports = ZR; return; }
if (!window.registerGame) return;
const NOKTA = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
const zarHtml = d => `<span class="zr-zg">${Array.from({ length: 9 }, (_, i) => `<i${NOKTA[d].includes(i) ? ' class="v"' : ''}></i>`).join('')}</span>`;
const CSS = `
.zr-zarlar{display:flex;gap:8px;justify-content:center;padding:10px 0 4px;flex-wrap:wrap}
.zr-z{width:58px;height:58px;flex:none;border-radius:14px;background:#fff;box-shadow:0 4px 0 #cbd5e1,inset 0 0 0 2px #e2e8f0;display:grid;place-items:center;padding:0;transition:transform .15s}
.zr-zg{display:grid;grid-template-columns:repeat(3,10px);grid-template-rows:repeat(3,10px);gap:4px}.zr-z i{border-radius:50%;display:block}.zr-z i.v{background:#2b2d42}.zr-z.tut{transform:translateY(-7px);box-shadow:0 0 0 3px var(--accent),0 7px 0 #cbd5e1}.zr-z.yuv{animation:zrY .45s}@keyframes zrY{0%{transform:rotate(-250deg) scale(.5)}}
.zr-z.bos{opacity:.35}
.zr-at{display:flex;gap:8px;align-items:center}.zr-at button{flex:1;padding:13px;border-radius:13px;background:var(--accent);color:#fff;font-weight:900;font-size:16px}.zr-at button:disabled{opacity:.35}.zr-at small{font-weight:800;color:var(--ink-soft);font-size:12.5px;text-align:center}
.zr-tab{width:100%;border-collapse:separate;border-spacing:0 2px;font-size:13px}
.zr-tab th{font-size:11px;font-weight:800;color:var(--ink-soft);padding:2px 4px;text-align:center;max-width:70px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.zr-tab td{padding:5px 6px;background:var(--bg2);font-weight:800;text-align:center}.zr-tab td:first-child{text-align:left;border-radius:9px 0 0 9px;font-weight:700}.zr-tab td:last-child{border-radius:0 9px 9px 0}
.zr-tab td.oner{color:var(--accent);background:var(--accent-soft);cursor:pointer;box-shadow:inset 0 0 0 2px var(--accent)}.zr-tab td.oner.sifir{color:var(--ink-soft);box-shadow:inset 0 0 0 1px var(--accent)}
.zr-tab td.yeni{animation:zrN 1s}@keyframes zrN{0%{background:#fde68a}}.zr-tab tr.ara td{background:none;padding:3px 6px;font-size:11.5px;color:var(--ink-soft)}.zr-tab tr.top td{background:var(--accent-soft);color:var(--accent-ink);font-size:14px}
.zr-tab td small{display:block;font-size:10px;font-weight:600;color:var(--ink-soft)}
`;
registerGame({
  id: 'zar', title: 'Zar Oyunu', category: 'Masa', tags: 'zar oyunu yatzy yahtzee beş zar kent full puan tablosu tek kişilik çok kişilik çevrimiçi', noRestart: true,
  aciklama: 'Beş zarla puan tablosunu doldur: her turda üç atış hakkı, istediğin zarları tut. Full, kent, beşli… Tek başına rekor ya da 2–4 kişi.',
  cover: '<svg viewBox="0 0 90 90" xmlns="http://www.w3.org/2000/svg"><rect width="90" height="90" fill="#eef2ff"/>' + [[8, 30, 6], [32, 22, 6], [56, 30, 6], [20, 54, 5], [46, 54, 6]].map(([x, y, d]) => `<rect x="${x}" y="${y}" width="22" height="22" rx="5" fill="#fff" stroke="#c7d2fe" stroke-width="2"/>` + NOKTA[d].map(i => `<circle cx="${x + 5.500 + (i % 3) * 5.500}" cy="${y + 5.500 + ((i / 3) | 0) * 5.500}" r="1.800" fill="#2b2d42"/>`).join('')).join('') + '</svg>',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="8" width="11" height="11" rx="2.500"/><path d="M10 8V6a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-4"/><circle cx="8.500" cy="13.500" r=".9" fill="currentColor"/></svg>',
  shareText() { return (this._k && this._k.paylas()) || 'Zar Oyunu: beşliyi yakala!'; },
  render(root, api) {
    const ses = n => { try { api.sound && api.sound(n); } catch (e) { } };
    function ciz(alan, S, c) {
      const p = S.s, benSira = c.oynayabilir, on = c.onceki, yuv = on && S.at && (on.at !== S.at || on.s !== S.s) && JSON.stringify(on.Z) !== JSON.stringify(S.Z);
      const zarlar = S.Z.map((z, i) => `<button class="zr-z${S.tut[i] && S.at ? ' tut' : ''}${!S.at ? ' bos' : ''}${yuv && !(on.at && on.tut[i]) ? ' yuv' : ''}" data-t="${i}" aria-label="Zar ${z}">${zarHtml(z)}</button>`).join('');
      const kalan = 3 - S.at;
      const sutun = S.T.map((_, x) => x);
      const satir = ([k, adi]) => `<tr><td>${adi}${ACIK[k] && c.n === 1 ? `<small>${ACIK[k]}</small>` : ''}</td>${sutun.map(x => { const v = S.T[x][k]; if (v != null) return `<td class="${on && on.T[x][k] == null && !c.izle ? 'yeni' : ''}">${v}</td>`; if (x === p && S.at) { const o = puan(S.Z, k); return `<td class="${benSira && x === c.ben ? 'oner' : ''}${o ? '' : ' sifir'}" data-y="${k}" style="${benSira && x === c.ben ? '' : 'color:var(--ink-soft);opacity:.6'}">${o}</td>`; } return '<td></td>'; }).join('')}</tr>`;
      const ust = KAT.slice(0, 6).map(satir).join(''), alt = KAT.slice(6).map(satir).join('');
      alan.innerHTML = `<div class="zr-zarlar">${zarlar}</div>
        <div class="zr-at"><button data-at="1" ${benSira && kalan > 0 ? '' : 'disabled'}>🎲 ${S.at ? 'Yeniden at' : 'Zarları at'}</button><small>${benSira ? (S.at ? `${kalan} hak kaldı<br>zara dokun: tut` : '3 atış hakkın var') : `${c.ad(p)}<br>${S.at ? S.at + '. atış' : 'oynuyor'}`}</small></div>
        <table class="zr-tab"><tr><th></th>${sutun.map(x => `<th style="color:${c.renk(x)}">${c.n === 1 ? 'Puan' : c.ad(x)}</th>`).join('')}</tr>${ust}
        <tr class="ara"><td>Üst bölüm (63 → +35)</td>${sutun.map(x => `<td>${ustTop(S.T[x])}${ustTop(S.T[x]) >= 63 ? ' +35' : ''}</td>`).join('')}</tr>${alt}
        <tr class="top"><td>Toplam</td>${sutun.map(x => `<td>${toplam(S.T[x])}</td>`).join('')}</tr></table>`;
      if (yuv) ses('click');
      alan.onclick = e => {
        if (!c.oynayabilir) return;
        if (e.target.closest('[data-at]')) { c.hamle('at'); return; }
        const z = e.target.closest('[data-t]'); if (z) { if (!S.at) return c.mesaj('Önce zarları at.'); if (S.at >= 3) return c.mesaj('Atış hakkın bitti, tabloya yaz.'); c.hamle('t' + z.dataset.t); ses('tap'); return; }
        const y = e.target.closest('[data-y]'); if (y && y.classList.contains('oner')) { if (y.classList.contains('sifir') && !y.dataset.emin) { y.dataset.emin = 1; c.mesaj('Buraya 0 yazılacak. Emin misin? Yeniden dokun.', 2200); return; } c.hamle('y:' + y.dataset.y); ses('score'); }
      };
    }
    const k = Coklu.kur(root, api, { id: 'zar', baslik: 'Zar Oyunu', emoji: '🎲', renk: '#6366f1', motor: ZR, css: CSS, tek: true, durumGizle: true,
      giris: 'Beş zar, 13 tur. Her turda üç kez atabilir, istediğin zarları tutabilirsin; sonra tablodaki boş bir satıra yaz. Yalnız oynayıp rekor kır ya da 2–4 kişi yarış.',
      ek: (S, p) => `${toplam(S.T[p])} puan`,
      botBekle: (S, son) => son && son[1][0] === 't' ? 300 : S.at ? 800 : 700,
      tekBaslik: (S, b) => `${b.puan[0]} puan`,
      bitince: (S, ben, mod, b) => { if (S.n === 1) api.submitScore(b.puan[0]); },
      paylas: (S, x) => `Zar Oyunu: ${x.b.puan[x.ben]} puan${S.n > 1 ? (x.b.k === x.ben ? ', kazandım! 🏆' : '') : ''} 🎲\nerdevelop.com/oyunlar/#o/zar`,
      nasil: `<p>• Sırası gelen zarları atar. Bir turda <b>en çok 3 kez</b> atabilirsin: beğendiğin zarlara dokunup tut, kalanları yeniden at.</p>
        <p>• Sonra tablodaki boş satırlardan birine dokunarak puanını yaz. Uymayan bir satıra 0 da yazabilirsin; her satır bir kez dolar.</p>
        <p>• <b>Üst bölüm:</b> o sayıdaki zarların toplamı. Toplamı 63 ya da fazlaysa <b>+35</b>.</p>
        <p>• <b>Üçlü / Dörtlü:</b> aynı sayıdan 3 / 4 tane varsa bütün zarların toplamı. <b>Full</b> (3+2) 25, <b>küçük kent</b> (4 ardışık) 30, <b>büyük kent</b> (5 ardışık) 40, <b>beşli</b> 50, <b>şans</b> toplam.</p>
        <p>• 13 tur sonunda en çok puanı olan kazanır.</p>`,
      ciz });
    this._k = k; if (/[?&]zrtest/.test(location.search)) window.__zr = k;
  }
});
})();
