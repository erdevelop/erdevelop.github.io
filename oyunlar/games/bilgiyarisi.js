/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Bilgi Yarışması — herkes aynı soruya aynı anda cevap verir; doğru cevap 500, hız en çok 500 puan daha, üst üste doğrular ek puan getirir.
   Sorular Milyon Merdiveni'nin havuzundan (milyoner.js → MILYONER_HAVUZ). Oda ve ekran iskeleti: assets/parti.js. */
(function () {
'use strict';
const HAZIR = 4000, CEVAP = 6000, KADEME = { kolay: [1, 2], karisik: [1, 2, 3], zor: [3, 4] };
const P = typeof module !== 'undefined' && module.exports ? require('../assets/parti.js') : window.Parti;
let havuz = typeof module !== 'undefined' && module.exports ? require('./milyoner.js').HAVUZ : null;
function yeni(ak, D, onceki, t) { const d = { top: D.top, sn: D.sn, zor: D.zor, tur: 0, C: {}, R: {}, seri: {}, P: {}, gor: ((onceki && onceki.gor) || []).slice(-150) }; ak.forEach(p => { d.P[p] = 0; d.seri[p] = 0; }); P.asama(d, 'hazir', t, HAZIR); return d; }
function soruAc(d, t, yz) {
  havuz = havuz || window.MILYONER_HAVUZ;
  let L = havuz.filter(x => KADEME[d.zor].includes(x.k) && !d.gor.includes(x.i)); if (!L.length) { d.gor = []; L = havuz.filter(x => KADEME[d.zor].includes(x.k)); }
  const x = L[Math.floor(Math.random() * L.length)]; d.gor.push(x.i); d.tur++; d.i = x.i; d.s = P.karis([0, 1, 2, 3]); d.C = {}; d.R = {}; d.B = {};
  if (yz) d.ak.slice(1).forEach((p, n) => { d.B[p] = [Math.random() < [.8, .62, .48][n] ? d.s.indexOf(0) : Math.floor(Math.random() * 4), 2500 + Math.random() * d.sn * 600]; });
  P.asama(d, 'soru', t, d.sn * 1000);
}
function puan(d, p) { const c = d.C[p]; if (!c || d.s[c[0]] !== 0) return 0; const hiz = Math.max(0, 1 - Math.max(0, c[1]) / d.sure); return 500 + Math.round(500 * hiz) + Math.min(4, d.seri[p] || 0) * 50; }
function ilerlet(d, t, varMi, X) {
  if (d.d === 'hazir') { if (t < d.bit) return false; soruAc(d, t, X && X.yz); return true; }
  if (d.d === 'soru') {
    const bas = d.bit - d.sure; let degisti = false; for (const p in d.B) if (!d.C[p] && t - bas >= d.B[p][1]) { d.C[p] = d.B[p]; degisti = true; }
    if (t < d.bit + 600 && !d.ak.filter(varMi).every(p => d.C[p])) return degisti ? undefined : false;
    d.ak.forEach(p => { const n = puan(d, p); d.R[p] = n; d.P[p] += n; d.seri[p] = n ? (d.seri[p] || 0) + 1 : 0; }); P.asama(d, 'cevap', t, CEVAP); return true;
  }
  if (d.d === 'cevap') { if (t < d.bit) return false; if (d.tur >= d.top) P.asama(d, 'bitti', t); else soruAc(d, t, X && X.yz); return true; }
  return false;
}
if (typeof module !== 'undefined' && module.exports) { module.exports = { yeni, ilerlet, puan }; return; }
if (!window.registerGame || !P) return;
const soru = d => (havuz || window.MILYONER_HAVUZ).find(x => x.i === d.i), RNK = ['#e11d48', '#2563eb', '#b45309', '#15803d'], SEK = ['▲', '◆', '●', '■'];
P.kaydet({
  id: 'bilgiyarisi', title: 'Bilgi Yarışması', emoji: '⚡', category: 'Parti', tags: 'bilgi yarışması soru cevap quiz trivia aile parti çevrimiçi çok kişilik arkadaş hız', enAz: 2, enCok: 10, yz: true,
  aciklama: 'Herkes aynı soruya aynı anda cevap verir, hızlı ve doğru bilen çok puan alır. 2–10 kişi, herkes kendi telefonundan.',
  tanit: 'Herkes aynı soruyu kendi telefonunda görür. Doğru ve hızlı bilen çok puan alır, üst üste bilmek ek puan getirir.',
  cover: '<svg viewBox="0 0 90 90" xmlns="http://www.w3.org/2000/svg"><rect width="90" height="90" fill="#fff7ed"/><rect x="12" y="10" width="66" height="26" rx="8" fill="#f59e0b"/><text x="45" y="30" text-anchor="middle" font-size="21" font-weight="900" fill="#fff" font-family="system-ui">?</text><rect x="12" y="42" width="31" height="17" rx="5" fill="#e11d48"/><rect x="47" y="42" width="31" height="17" rx="5" fill="#2563eb"/><rect x="12" y="63" width="31" height="17" rx="5" fill="#d97706"/><rect x="47" y="63" width="31" height="17" rx="5" fill="#16a34a"/><path d="M22.500 50.500l3.500 3.500 7-7" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/></svg>',
  ayar: [{ k: 'top', ad: 'Soru', v: 10, sec: [[5, '5'], [10, '10'], [15, '15'], [20, '20']] }, { k: 'zor', ad: 'Zorluk', v: 'kolay', sec: [['kolay', 'Ailecek'], ['karisik', 'Karışık'], ['zor', 'Zor']] }, { k: 'sn', ad: 'Süre', v: 20, sec: [[12, '12 sn'], [20, '20 sn'], [30, '30 sn']] }],
  css: `.by-soru{min-height:92px;display:grid;place-items:center;text-align:center;font-size:clamp(17px,4.8vw,21px);font-weight:800;line-height:1.35;padding:14px;border-radius:16px;background:var(--bg2);color:var(--ink)}
.by-sik{display:grid;grid-template-columns:1fr 1fr;gap:8px}.by-sik button{min-height:78px;padding:10px;border-radius:15px;background:var(--c);color:#fff;font-weight:800;font-size:15.5px;line-height:1.25;display:flex;flex-direction:column;gap:4px;align-items:center;justify-content:center;transition:opacity .2s;overflow-wrap:anywhere}
.by-sik button:disabled{opacity:1}.by-sik button.sol{opacity:.32!important}.by-sik button.sec{outline:4px solid var(--ink);outline-offset:1px}.by-sik small{font-weight:800;font-size:12px;opacity:.95}`,
  yeni, ilerlet, ustYazi: X => X.S.d === 'hazir' ? 'Hazırlan!' : X.S.d === 'bitti' ? 'Yarışma bitti' : `Soru <b>${X.S.tur}/${X.S.top}</b>`,
  girince(X) {
    const S = X.S, b = X.ben; if (S.d === 'soru') X.ses('click'); if (S.d === 'cevap' && !X.izle) X.ses(S.R[b] ? 'score' : 'bad');
    if (S.d === 'bitti' && !X.izle) { const en = Math.max(...S.ak.map(p => S.P[p])), kaz = S.P[b] === en && en > 0; X.paylas(`Bilgi Yarışması: ${S.P[b]} puan${kaz ? ', birinciyim! 🏆' : ''}`); X.sonuc(kaz, 'm' + S.no, S.P[b]); }
  },
  ciz(X) {
    const S = X.S, b = X.ben, esc = X.esc;
    if (S.d === 'hazir') return `<div class="by-soru">⚡ ${S.top} soru geliyor. Doğru bil, hızlı ol!</div>${X.kisiler(S.ak, {})}`;
    if (S.d === 'bitti') { const L = S.ak.slice().sort((p, q) => S.P[q] - S.P[p]), ber = L[1] != null && S.P[L[0]] === S.P[L[1]]; return `<h2>${ber ? '🤝 Berabere!' : L[0] === b ? '🏆 Kazandın!' : '🏆 ' + esc(X.ad(L[0])) + ' kazandı'}</h2>${X.skor()}`; }
    const q = soru(S), son = S.d === 'cevap', benim = X.izle ? null : S.C[b] ? S.C[b][0] : X.y.sec;
    return `<div class="by-soru">${esc(q.q)}</div><div class="by-sik">${S.s.map((j, i) => { const kim = son ? S.ak.filter(p => S.C[p] && S.C[p][0] === i) : []; return `<button style="--c:${RNK[i]}" data-a="sec" data-i="${i}" ${son || benim != null || X.izle ? 'disabled' : ''} class="${benim === i ? 'sec ' : ''}${son ? (j === 0 ? '' : 'sol') : benim != null && benim !== i ? 'sol' : ''}"><span>${son && j === 0 ? '✓' : SEK[i]} ${esc(q.c[j])}</span>${kim.length ? `<small>${kim.map(p => esc(X.ad(p))).join(', ')}</small>` : ''}</button>`; }).join('')}</div>
      ${son ? `${X.izle ? '' : `<h3>${S.R[b] ? `✅ Doğru! +${S.R[b]}${S.seri[b] > 1 ? ` · ${S.seri[b]} doğru üst üste 🔥` : ''}` : S.C[b] ? '❌ Olmadı, sıradakine!' : '⏰ Süre bitti'}</h3>`}${X.skor(p => S.R[p] ? '+' + S.R[p] : '')}` : X.kisiler(S.ak, { ek: p => S.C[p] ? '✓' : X.varMi(p) ? '…' : 'koptu' })}`;
  },
  tikla(a, v, X) {
    const S = X.S; if (a !== 'sec' || S.d !== 'soru' || X.y.sec != null || S.C[X.ben]) return; const i = +v.i, tur = S.tur, no = S.no, b = X.ben, ms = Math.max(0, X.simdi() - (S.bit - S.sure)); X.y.sec = i; X.ses('tap'); X.goster();
    X.isle(d => { if (d.d !== 'soru' || d.tur !== tur || d.no !== no || d.C[b]) return false; d.C[b] = [i, Math.round(ms)]; });
  },
});
})();
