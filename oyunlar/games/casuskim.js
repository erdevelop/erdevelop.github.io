/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Casus Kim — biri hariç herkes gizli yeri bilir. Sırayla soru sorulur, casus kendini belli etmemeye çalışır. Sonunda oylama yapılır.
   Casus yakalanırsa yeri bilmek için son bir hakkı olur; istediği an da tahmin edebilir. Oda ve ekran iskeleti: assets/parti.js. */
(function () {
'use strict';
const YER = ['Hastane', 'Okul', 'Plaj', 'Uçak', 'Restoran', 'Sinema', 'Süpermarket', 'Hayvanat bahçesi', 'Uzay istasyonu', 'Denizaltı', 'Otel', 'Kütüphane', 'Spor salonu', 'Lunapark', 'Müze', 'İtfaiye', 'Karakol', 'Çiftlik', 'Kamp alanı', 'Tren', 'Yolcu gemisi', 'Kuaför', 'Banka', 'Stadyum', 'Düğün salonu', 'Hayalet köşk', 'Kayak merkezi', 'Fırın', 'Tiyatro', 'Benzin istasyonu', 'Havuz', 'Sirk'];
const M = typeof module !== 'undefined' && module.exports, P = M ? require('../assets/parti.js') : window.Parti;
const KART = 30000, OYLA = 45000, SON = 30000;
function yeni(ak, D, o, t) {
  const gec = ((o && o.gec) || []).slice(-20), L = YER.map((_, i) => i).filter(i => !gec.includes(i)), yer = P.karis(L)[0];
  const d = { dk: D.dk, yer, casus: P.karis(ak)[0], ilk: P.karis(ak)[0], hz: {}, ist: {}, V: {}, P: {}, gec: gec.concat(yer) }; ak.forEach(p => { d.P[p] = (o && o.P && o.P[p]) || 0; }); P.asama(d, 'kart', t, KART); return d;
}
/* neden: 'yakalandi' | 'kacti' | 'berabere' | 'bildi' | 'bilemedi' */
function bitir(d, casusKazandi, neden, t) { d.kaz = casusKazandi ? 1 : 0; d.neden = neden; if (casusKazandi) d.P[d.casus] = (d.P[d.casus] || 0) + 2; else d.ak.forEach(p => { if (p !== d.casus) d.P[p] = (d.P[p] || 0) + 1 + (d.V[p] === d.casus ? 1 : 0); }); P.asama(d, 'bitti', t); }
function ilerlet(d, t, varMi) {
  const B = d.ak.filter(varMi);
  if (d.d === 'kart') { if (t < d.bit && !B.every(p => d.hz[p])) return false; P.asama(d, 'konus', t, d.dk * 60000); return true; }
  if (d.d === 'konus') { if (t < d.bit && B.filter(p => d.ist[p]).length * 2 <= B.length) return false; P.asama(d, 'oyla', t, OYLA); return true; }
  if (d.d === 'oyla') { if (t < d.bit && !B.every(p => d.V[p] != null)) return false; const h = P.enCokOy(d.V); d.hedef = h; if (h === d.casus) P.asama(d, 'son', t, SON); else bitir(d, true, h < 0 ? 'berabere' : 'kacti', t); return true; }
  if (d.d === 'son') { if (t < d.bit) return false; bitir(d, false, 'yakalandi', t); return true; }
  return false;
}
function tahmin(d, i, t) { if (d.d !== 'konus' && d.d !== 'son') return false; d.tah = i; bitir(d, i === d.yer, i === d.yer ? 'bildi' : 'bilemedi', t); }
if (M) { module.exports = { YER, yeni, ilerlet, tahmin }; return; }
if (!window.registerGame || !P) return;
P.kaydet({
  id: 'casuskim', title: 'Casus Kim', emoji: '🕵️', category: 'Parti', tags: 'casus kim spyfall yer bulma gizli rol aile parti çevrimiçi çok kişilik arkadaş', enAz: 3, enCok: 10, ozel: true, yine: 'Yeni tur',
  aciklama: 'Biri hariç herkes gizli yeri bilir. Sorular sorun, casusu bulun. 3–10 kişi, herkes kendi telefonundan.',
  tanit: 'Biri hariç herkes aynı gizli yeri görür. Sırayla birbirinize soru sorun, casusu bulun. Casus da yeri anlamaya çalışır.',
  cover: '<svg viewBox="0 0 90 90" xmlns="http://www.w3.org/2000/svg"><rect width="90" height="90" fill="#e0e7ff"/><ellipse cx="45" cy="34" rx="32" ry="6" fill="#1e293b"/><path d="M27 33c1-15 8-20 18-20s17 5 18 20z" fill="#334155"/><rect x="28" y="27" width="34" height="5" fill="#e11d48"/><circle cx="45" cy="47" r="15" fill="#fcd9b6"/><rect x="29" y="41" width="14" height="10" rx="5" fill="#0f172a"/><rect x="47" y="41" width="14" height="10" rx="5" fill="#0f172a"/><path d="M42 45h6" stroke="#0f172a" stroke-width="2.500"/><path d="M17 90c1-20 12-27 28-27s27 7 28 27z" fill="#334155"/><path d="M36 63l9 12 9-12" fill="#f8fafc"/></svg>',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 10h18M6 10l2-6h8l2 6"/><circle cx="7" cy="16" r="3"/><circle cx="17" cy="16" r="3"/><path d="M10 16h4"/></svg>',
  ayar: [{ k: 'dk', ad: 'Konuşma', v: 6, sec: [[4, '4 dk'], [6, '6 dk'], [8, '8 dk'], [10, '10 dk']] }],
  yeni, ilerlet, ustYazi: X => ({ kart: 'Kartına bak', konus: 'Soru zamanı', oyla: 'Oylama', son: 'Casusun son şansı', bitti: 'Tur bitti' })[X.S.d],
  girince(X) {
    const S = X.S; X.ses(S.d === 'oyla' || S.d === 'son' ? 'bad' : 'click');
    if (S.d === 'bitti' && !X.izle) { const kaz = (X.ben === S.casus) === !!S.kaz; X.paylas(`Casus Kim: ${kaz ? (S.kaz ? 'casustum, yakalanmadım! 🕵️' : 'casusu bulduk! 🔎') : 'bu tur olmadı, rövanş?'}`); X.sonuc(kaz, 't' + S.no); }
  },
  ciz(X) {
    const S = X.S, b = X.ben, casus = b === S.casus, yer = YER[S.yer], sayi = o => S.ak.filter(p => o[p] != null && o[p] !== false).length;
    const yerler = tik => `<div class="pt-etk">${YER.map((y, i) => `<button data-a="${tik}" data-i="${i}" class="${tik === 'ciz' && X.y.c && X.y.c[i] ? 'cizik' : ''}">${y}</button>`).join('')}</div>`;
    const kart = X.izle ? '' : X.kart(casus ? '<big>🕵️ Casus sensin!</big>Yeri bilmiyorsun. Çaktırma, konuşulanlardan bul.' : `<big>📍 ${yer}</big>Casus burayı bilmiyor. Çok belli etme!`);
    if (S.d === 'kart') return `${kart}${X.izle ? '' : `<button class="pt-b ana" data-a="hz" ${S.hz[b] ? 'disabled' : ''}>${S.hz[b] ? 'Diğerleri bekleniyor…' : '✓ Gördüm, hazırım'}</button>`}${X.kisiler(S.ak, { ek: p => S.hz[p] ? '✓' : '' })}`;
    if (S.d === 'konus') { const n = sayi(S.ist); return `${kart}${casus && X.y.kart ? `<button class="pt-b" data-a="tahAc">📍 Yeri buldum, tahmin edeceğim</button>${X.y.tah ? `<div class="pt-kutu"><p>Tek hakkın var! Yanlışsa kaybedersin.</p>${yerler('tah')}</div>` : ''}` : ''}
      <div class="pt-kutu"><h3>İlk soruyu ${X.adR(S.ilk)} sorsun</h3><p>Örneğin: “Burada en çok ne yaparsın?” Cevap veren sıradaki soruyu istediği kişiye sorar. Az önce sorana geri soramaz.</p></div>
      ${X.kisiler(S.ak, { ek: p => S.ist[p] ? '🗳️' : '' })}${X.izle ? '' : `<button class="pt-b ana" data-a="ist" ${S.ist[b] ? 'disabled' : ''}>🗳️ ${S.ist[b] ? `Oylama istedin (${n}/${Math.floor(S.ak.filter(X.varMi).length / 2) + 1})` : 'Casusu buldum, oylama isteyelim'}</button>`}
      <p>Olabilecek yerler (elediklerinin üstünü çizmek için dokun):</p>${yerler('ciz')}`; }
    if (S.d === 'oyla') return `<h3>Sence casus kim?</h3>${X.kisiler(S.ak, { a: 'oy', sec: X.izle ? null : S.V[b], kapali: p => p === b || X.izle || S.V[b] != null, ek: p => S.V[p] != null ? '✓ oyladı' : '' })}<p>${!X.izle && S.V[b] != null ? 'Oyun alındı, diğerleri bekleniyor…' : 'Bir kişiye dokun. Oylar aynı anda açılacak.'}</p>`;
    if (S.d === 'son') return casus ? `<h3>Yakalandın! Yeri bilirsen yine de kazanırsın.</h3><div class="pt-kutu">${yerler('tah')}</div>` : `<h3>🎯 Casus ${X.adR(S.casus)} yakalandı!</h3><p>Yeri bilirse yine de kazanır. Tahmini bekleniyor…</p>${X.kisiler(S.ak, { ek: p => S.V[p] != null ? '→ ' + X.esc(X.ad(S.V[p])) : '' })}`;
    const N = { yakalandi: 'Yakalandı ve süresi içinde yeri söyleyemedi.', bilemedi: `Tahmini “${YER[S.tah]}” idi, tutmadı.`, bildi: 'Yeri doğru bildi!', kacti: `Oylar ${S.hedef >= 0 ? X.adR(S.hedef) : ''} üstünde toplandı ama casus başkasıydı.`, berabere: 'Oylar bölündü, casus kaçtı.' }[S.neden];
    return `<h2>${S.kaz ? '🕵️ Casus kazandı' : '🔎 Casus bulundu'}</h2><div class="pt-kutu"><h3>Casus: ${X.adR(S.casus)} · Yer: ${yer}</h3><p>${N}</p></div>${X.skor(p => S.V[p] != null ? '→ ' + X.esc(X.ad(S.V[p])) : '')}`;
  },
  tikla(a, v, X) {
    const b = X.ben, no = X.S.no, i = +v.i, ayni = f => X.isle(d => d.no !== no ? false : f(d));
    if (a === 'hz') ayni(d => { if (d.d !== 'kart') return false; d.hz[b] = 1; });
    else if (a === 'ist') ayni(d => { if (d.d !== 'konus') return false; d.ist[b] = 1; });
    else if (a === 'oy') { X.ses('tap'); ayni(d => { if (d.d !== 'oyla' || d.V[b] != null) return false; d.V[b] = +v.p; }); }
    else if (a === 'ciz') { X.y.c = X.y.c || {}; X.y.c[i] = !X.y.c[i]; X.goster(); }
    else if (a === 'tahAc') { X.y.tah = !X.y.tah; X.goster(); }
    else if (a === 'tah' && b === X.S.casus) ayni(d => tahmin(d, i, X.simdi()));
  },
});
})();
