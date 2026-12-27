/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Gök Kalesi (17.363'te "İkinci şehir" olarak yazıldı; Gök Diyarı gelince gökyüzüne taşındı, adlar ise* kaldı)
   Hanedanlık çağında Gök Diyarı'nda (gokdiyari.js) kurulan küçük kale. Amacı geç oyunda biriken odun, taş ve demiri eritmek:
   kaynak ÜRETMEZ, altın İSTEMEZ.
   · Kuruluş: 3 saatlik odun/taş/demir üretimi (en çok deponun yarısı); kervan gök kapısından çıkar, varınca Merkez Sv 1 kurulur.
   · 6 bina: Merkez (öbürlerinin sınırı, ada ve gök birliği sayısı), Ustalar loncası (yapım hızı), Vali konağı (vali etkisi) ve
     uzmanlığın üç binası (a, b, c). Uzmanlık değişince a/b/c'nin seviyesi kalır, işi değişir. Merkez sınırı çağa göre 6 / 10 / 15.
   · İnşaat malzemesi baştan ödenmez, iş sürdükçe kervanlarla akar: iş başlarken o anki üretimin üçte biri × taban süre olarak sabitlenir.
     Bir kaynak deponun %10'unun altına inerse teslimat (ve inşaat) durur, dolunca sürer. Oyuncu da duraklatabilir. Hızlandırma geçmez.
     Oyun kapalıyken de işler: advance() her adımda iseAdv(dt) çağırır.
   · Bonus: bina seviyesi başına %0,8 (Sv 15: %12) × (1 + vali etkisi); vali 5★ ve konak Sv 15 iken +%25 → en çok %15.
   · Kaleye saldırılamaz.
   Kayıt: S.ise = { g:1 (gökyüzünde), p: eski sürümler için boş yer, kur:{t0,t1}|null, u: uzmanlık|null, ut: son değişim, l:{m,u,v,a,b,c},
     v: vali kart id, is:{k,p,T,n:{w,s,i}}|null (p, T saniye), dur: 1 duraklatıldı, sr:[sıradaki binalar], top: giden malzeme }.
   g'si olmayan kayıt yeryüzündeki eski ikinci şehirdir: iseIade() kaldırır, giden malzemeyi mektupla geri verir (Erdal'ın kararı).
   Ana oyun betiğinden ÖNCE yüklenir; yalnızca tanımlar. iseInit icerikInit içinden çağrılır. */

const ISE_CAG = 6, ISE_SINIR = { 6: 6, 7: 10, 8: 15 }, ISE_PAY = 1 / 3, ISE_SV = .008, ISE_VALI = .25, ISE_EN = 15;
const ISE_TABAN = .1, ISE_SIRA = 3, ISE_UZ_BEKLE = 7 * 864e5, ISE_KUR_SA = 3, ISE_KUR_DK = 15;
const ISE_UZ = {
  ordu: { i: '⚔️', n: ['Ordugâh', 'War camp'], d: ['Eğitim hızı, revir yatağı, birlik sınırı', 'Training speed, infirmary beds, squad limit'], g: 'demir' },
  ilim: { i: '📚', n: ['İlim kalesi', 'Citadel of learning'], d: ['Araştırma, inşaat ve sonsuz araştırma hızı', 'Research, building and endless research speed'], g: 'bilge' },
  ticaret: { i: '⚖️', n: ['Ticaret kalesi', 'Trade citadel'], d: ['Günlük altın takası, lonca kervanı, yağmadan korunan depo', 'Daily gold exchange, guild caravan, storage safe from plunder'], g: 'altin' }
};
// k: iseBonus anahtarı
const ISE_OZEL = {
  ordu: { a: ['inf', '🏹', 'Talimhane', 'Drill yard', 'egit', 'asker eğitim hızı', 'training speed'], b: ['revir', '⛑️', 'Şifahane', 'Hospital', 'revir', 'revir yatağı', 'infirmary beds'], c: ['tower', '🚩', 'Sancak kulesi', 'Banner tower', 'birlik', 'birlik asker sınırı', 'squad troop limit'] },
  ilim: { a: ['univ', '📚', 'Kütüphane', 'Library', 'aras', 'araştırma hızı', 'research speed'], b: ['saw', '📐', 'Mimarlar ocağı', 'Architects’ guild', 'insa', 'ana kalende inşaat hızı', 'building speed in your main castle'], c: ['tower', '🔭', 'Rasathane', 'Observatory', 'sonsuz', 'sonsuz araştırma hızı', 'endless research speed'] },
  ticaret: { a: ['trader', '🪙', 'Borsa', 'Exchange', 'takas', 'günlük altın takası sınırı', 'daily gold exchange limit'], b: ['cav', '🐎', 'Kervansaray', 'Caravanserai', 'kervan', 'lonca kervanı günlük sınırı', 'guild caravan daily limit'], c: ['store', '📦', 'Mahzen', 'Vault', 'mahzen', 'yağmadan korunma', 'plunder protection'] }
};
const ISE_ORTAK = {
  m: ['', '🏰', 'Merkez', 'City hall'],
  u: ['mason', '🔨', 'Ustalar loncası', 'Builders’ guild'],
  v: ['ev', '🎖️', 'Vali konağı', 'Governor’s mansion']
};
const ISE_BINA = ['m', 'u', 'v', 'a', 'b', 'c'];
// zemin resmindeki (1200×900) taş kaidelerin merkezi ve bina genişliği
const ISE_ARSA = { m: [731, 236, 310], a: [355, 326, 205], c: [939, 398, 205], b: [299, 592, 205], u: [593, 648, 205], v: [875, 594, 205] };

/* ---------- durum ---------- */
function ise() { if (typeof S === 'undefined' || !S || !S.ise || !S.ise.l || !S.ise.g) return null; const I = S.ise; if (!Array.isArray(I.sr)) I.sr = []; return I; }
function iseAcik() { try { return !!S.ise || stg(S.lv) >= ISE_CAG; } catch (e) { return false; } }
function iseVar() { const I = ise(); return !!I && !I.kur; }
function iseLv(k) { const I = ise(); return (I && I.l[k]) || 0; }
function iseSinir() { let c = ISE_CAG; try { c = stg(S.lv); } catch (e) { } return ISE_SINIR[Math.max(6, Math.min(8, c))]; }
function iseB(k) { const I = ise(); return ISE_ORTAK[k] || (I && I.u && ISE_OZEL[I.u] ? ISE_OZEL[I.u][k] : null); }
function iseAd(k) { const B = iseB(k); return B ? kkL(B[2], B[3]) : kkL('Uzmanlık binası', 'Specialty building'); }
function iseVali() { const I = ise(); if (!I || !I.v) return null; try { const c = komk().k[I.v], d = komkDef(I.v); return c && d ? { id: I.v, c: c, d: d } : null; } catch (e) { return null; } }
function iseValiEtki(lv) { const V = iseVali(); if (!V) return 0; return ISE_VALI * Math.min(5, V.c.y || 1) / 5 * Math.min(ISE_EN, lv == null ? iseLv('v') : lv) / ISE_EN; }
function iseOran(l) { return ISE_SV * l * (1 + iseValiEtki()); }
// uzmanlık bonusu (0–0,15): anahtar ISE_OZEL satırlarının 5. alanı
function iseBonus(key) {
  const I = ise(); if (!I || I.kur || !I.u || !ISE_OZEL[I.u]) return 0;
  for (const s in ISE_OZEL[I.u]) if (ISE_OZEL[I.u][s][4] === key) return iseOran(I.l[s] || 0);
  return 0;
}
function iseCarp(key) { return (1 + iseBonus(key)) * (1 + (typeof arsSehir === 'function' ? arsSehir(key) : 0)); } // 17.367: araştırma payı da
// hız bonusları süre çarpanı olarak (yapım, araştırma, eğitim)
function iseBuf(k) { return k === 'egit' || k === 'aras' || k === 'insa' ? 1 / iseCarp(k) : 1; }

/* ---------- süre ve malzeme ---------- */
function iseTabanSa(l) { return 8 * Math.pow(1.2, l); }
function iseSure(l) { return Math.round(iseTabanSa(l) * 3600 * (1 - .02 * iseLv('u'))); }
function iseMalzeme(sa) { const o = {}; let P = {}; try { P = prod(S.lv); } catch (e) { } ['w', 's', 'i'].forEach(function (r) { o[r] = Math.max(100, Math.round((P[r] || 0) * 3600 * sa)); }); return o; }
function iseBedel(l) { return iseMalzeme(iseTabanSa(l) * ISE_PAY); }
function iseKurBedel() { const o = iseMalzeme(ISE_KUR_SA); let C = 1e9; try { C = cap(S.lv); } catch (e) { } for (const r in o) o[r] = Math.min(o[r], Math.round(C * .5)); return o; }
// binanın iş + sıra bitince ulaşacağı seviye
function iseHedefLv(k) { const I = ise(); return iseLv(k) + (I.is && I.is.k === k ? 1 : 0) + I.sr.filter(function (x) { return x === k; }).length; }
function iseEngel(k) {
  const I = ise(); if (!I || I.kur) return kkL('Kale henüz kurulmadı', 'The castle is not founded yet');
  if (!iseB(k)) return kkL('Önce uzmanlık seç', 'Choose a specialty first');
  const h = iseHedefLv(k), sn = iseSinir();
  if (h >= sn) return sn >= ISE_EN ? kkL('En yüksek seviye', 'Highest level') : kkL('Sv ' + sn + ' üstü sonraki çağda', 'Above Lv ' + sn + ' in the next age');
  if (k !== 'm' && h >= iseHedefLv('m')) return kkL('Önce Merkez’i yükselt', 'Upgrade the City hall first');
  return '';
}
function iseIsKur(k) { const I = ise(), l = iseLv(k); I.is = { k: k, p: 0, T: iseSure(l), n: iseBedel(l) }; }
function iseYukselt(k) {
  const I = ise(), en = iseEngel(k); if (en) return toast(en);
  if (I.is) { if (I.sr.length >= ISE_SIRA) return toast(kkL('Sıra dolu (' + ISE_SIRA + ')', 'Queue is full (' + ISE_SIRA + ')')); I.sr.push(k); toast('⏳ ' + iseAd(k) + kkL(' sıraya eklendi', ' added to the queue')); }
  else { I.dur = 0; iseIsKur(k); toast('🐎 ' + iseAd(k) + kkL(': malzeme kervanları yola çıktı', ': supply caravans are on the way')); }
  try { sfx('tap'); } catch (e) { } save(); iseCiz(true);
}
function iseCalisir() { const I = ise(); return !!(I && I.is && !I.dur && !I.kur); }
// teslimat neden durdu: tabanın altındaki kaynak
function iseEksik() { const I = ise(); if (!I || !I.is) return ''; let C = 0; try { C = cap(S.lv); } catch (e) { } for (const r in I.is.n) if ((S[r] || 0) <= C * ISE_TABAN) return r; return ''; }
// advance() içinden: dt saniyede akan malzeme ve ilerleme
function iseAdv(dt) {
  if (!iseCalisir() || !(dt > 0)) return;
  const I = S.ise, C = cap(S.lv);
  for (let g = 0; I.is && dt > 1e-6 && g < 8; g++) {
    const J = I.is; let d = Math.min(dt, J.T - J.p);
    for (const r in J.n) { const h = J.n[r] / J.T; if (h > 0) d = Math.min(d, Math.max(0, (S[r] || 0) - C * ISE_TABAN) / h); }
    if (d > 0) { for (const r in J.n) { const v = J.n[r] / J.T * d; S[r] -= v; I.top = (I.top || 0) + v; } J.p += d; dt -= d; }
    if (J.p < J.T - .01) break;
    I.l[J.k] = (I.l[J.k] || 0) + 1;
    const m = '🏰 ' + kkL('Gök Kalesi: ', 'Sky Castle: ') + iseAd(J.k) + kkL(' Sv ', ' Lv ') + I.l[J.k];
    try { bitti.push(m); } catch (e) { }
    try { postaEkle('krallik', m, '', { ik: '🏰' }); } catch (e) { }
    I.is = null; try { if (typeof _kkPG !== 'undefined') _kkPG.t = 0; } catch (e) { }
    const s = I.sr.shift(); if (s && iseB(s) && iseLv(s) < iseSinir()) iseIsKur(s);
  }
}
function iseVazgec() {
  const I = ise(), J = I && I.is; if (!J) return;
  for (const r in J.n) S[r] = (S[r] || 0) + Math.floor(J.n[r] * J.p / J.T * .5);
  // öbür binaların sıradaki işi Merkez'in iptal edilen seviyesine dayanıyor olabilir: sıra da boşalır
  I.is = null; I.sr = []; I.dur = 0; toast(kkL('İnşaat iptal edildi, giden malzemenin yarısı döndü', 'Building cancelled, half of the delivered supplies returned')); save(); iseCiz(true);
}

/* ---------- kuruluş, uzmanlık, vali ---------- */
function iseKur() {
  if (S.ise || !iseAcik()) return;
  const c = iseKurBedel(), az = iseAzYazi(c); if (az) return toast(az);
  for (const r in c) S[r] -= c[r];
  const now = Date.now(); S.ise = { g: 1, p: [-9, -9], kur: { t0: now, t1: now + ISE_KUR_DK * 6e4 }, u: null, ut: 0, tt: now, l: { m: 0, u: 0, v: 0, a: 0, b: 0, c: 0 }, v: null, is: null, dur: 0, sr: [], top: 0 };
  toast('⛵ ' + kkL('Kuruluş kervanı gök kapısından çıktı', 'The founding caravan has passed the sky gate')); try { sfx('win'); } catch (e) { }
  save(); iseTaze();
}
// yeryüzündeki eski ikinci şehir kalktı: kuruluş bedeli ve binalara giden bütün malzeme mektupla döner
function iseIade() {
  const E = S.ise; if (!E || E.g) return;
  const o = iseKurBedel(), P = iseMalzeme(1), t = Math.max(1, P.w + P.s + P.i), top = Math.max(0, +E.top || 0);
  for (const r in o) o[r] = Math.round(o[r] + top * P[r] / t);
  S.ise = null;
  postaEkle('krallik', '☁️ ' + kkL('İkinci şehrin yerine Gök Diyarı geldi', 'The Sky Realm replaces your second city'), kkL('Haritadaki ikinci şehir kalktı. Kuruluşuna ve binalarına harcadığın odun, taş ve demirin tamamı bu mektupta. İstersen bunlarla Gök Diyarı’nda kendi Gök Kaleni kurabilirsin: Krallık menüsü › Gök Diyarı.', 'The second city on the map is gone. All the wood, stone and iron you spent on founding and building it is in this letter. You can use it to found your own Sky Castle in the Sky Realm: Kingdom menu › Sky Realm.'), { ik: '☁️', od: o });
  try { if (typeof _kkPG !== 'undefined') _kkPG.t = 0; } catch (e) { }
  save(); iseTaze();
}
function iseTick() {
  if (typeof S === 'undefined' || !S) return;
  if (S.ise && !S.ise.g) return iseIade();
  const I = ise(); if (!I) return;
  if (I.kur && Date.now() >= I.kur.t1) {
    I.kur = null; I.l.m = 1;
    const m = '🏰 ' + kkL('Gök Kalen kuruldu! Uzmanlığını seç', 'Your Sky Castle is founded! Choose its specialty');
    try { if (kkOlay(m) === 'live') toast(m); postaEkle('krallik', m, kkL('Krallık menüsündeki Gök Diyarı düğmesinden girersin. Artık yakındaki adalara birlik gönderebilirsin.', 'Enter it from the Sky Realm button in the Kingdom menu. You can now send squads to nearby islands.'), { ik: '🏰' }); } catch (e) { }
    save(); iseTaze();
  }
}
function iseUzBekle() { const I = ise(); return I && I.u ? Math.max(0, (I.ut || 0) + ISE_UZ_BEKLE - Date.now()) : 0; }
function iseUzSec(u) {
  const I = ise(); if (!I || I.kur || !ISE_UZ[u] || I.u === u) return;
  if (iseUzBekle() > 0) return toast(kkL('Uzmanlık ', 'The specialty can change in ') + tm(iseUzBekle() / 1000) + kkL(' sonra değişebilir', ''));
  I.u = u; I.ut = Date.now(); try { if (typeof _kkPG !== 'undefined') _kkPG.t = 0; sfx('win'); } catch (e) { }
  toast(ISE_UZ[u].i + ' ' + kkL(ISE_UZ[u].n[0], ISE_UZ[u].n[1])); save(); iseTaze();
}
function iseUzAc() {
  const I = ise(), kal = iseUzBekle();
  kkMAc('🏰 ' + kkL('Uzmanlık seç', 'Choose a specialty'), '<p class="eff" style="margin:0 0 8px"><small>' + kkL('Uzmanlık üç binanın işini belirler. Sonradan 7 günde bir değiştirebilirsin; bina seviyeleri kalır.', 'The specialty decides what three buildings do. You can change it once every 7 days; building levels are kept.') + (kal ? '<br>⏳ ' + kkL('Değişmesine: ', 'Can change in: ') + tm(kal / 1000) : '') + '</small></p><div class="iseUL">' +
    Object.keys(ISE_UZ).map(function (u) { const X = ISE_UZ[u], on = I.u === u; return '<div class="iseU' + (on ? ' on' : '') + '"><img loading="lazy" src="kucuk-krallik/sahne/kale-' + X.g + '.webp" alt=""><span><b>' + X.i + ' ' + kkL(X.n[0], X.n[1]) + '</b><small>' + kkL(X.d[0], X.d[1]) + '</small></span>' + (on ? '<b class="iseOk">✓</b>' : '<button class="sm" data-iseu="' + u + '"' + (kal ? ' disabled' : '') + '>' + kkL('Seç', 'Choose') + '</button>') + '</div>'; }).join('') + '</div>',
    function (e, b) { if (b && b.dataset.iseu && !b.disabled) { kkMKapat(); iseUzSec(b.dataset.iseu); } });
}
function iseValiAc() {
  let L = []; try { const K = komk().k; L = Object.keys(K).filter(function (id) { const d = komkDef(id); return d && !d.eski; }).sort(function (a, b) { return (K[b].y || 1) - (K[a].y || 1) || (K[b].sv || 1) - (K[a].sv || 1); }); } catch (e) { }
  const I = ise(), K = L.length ? komk().k : {};
  kkMAc('🎖️ ' + kkL('Vali ata', 'Appoint a governor'), '<p class="eff" style="margin:0 0 8px"><small>' + kkL('Valinin yıldızı ve Vali konağının seviyesi kalenin bonusunu artırır (en çok +%25’i kadar). Vali seferlere çıkmaya devam eder.', 'The governor’s stars and the mansion’s level raise the castle’s bonus (by up to a quarter). A governor can still go on marches.') + '</small></p>' +
    (L.length ? '<div class="iseVL">' + L.map(function (id) { const d = komkDef(id), c = K[id]; return '<button type="button" class="iseV' + (I.v === id ? ' on' : '') + '" data-isev="' + id + '">' + komkSimge(d) + '<b>' + kkEsc(komkAd(d)) + '</b><small>' + '★'.repeat(Math.min(5, c.y || 1)) + ' · ' + kkL('Sv ', 'Lv ') + (c.sv || 1) + '</small></button>'; }).join('') + '</div>' : '<p class="eff">' + kkL('Henüz komutanın yok.', 'You have no commanders yet.') + '</p>'),
    function (e, b) { if (!b || !b.dataset.isev) return; ise().v = b.dataset.isev; kkMKapat(); try { if (typeof _kkPG !== 'undefined') _kkPG.t = 0; sfx('tap'); } catch (x) { } save(); iseTaze(); });
}

/* ---------- kale ekranı ---------- */
function iseYuzde(x) { return kkL('%' + (Math.round(x * 1000) / 10).toString().replace('.', ','), (Math.round(x * 1000) / 10) + '%'); }
// 17.364: kuruluşa yetmeyen kaynaklar (hangisi, ne kadar, üretimle yaklaşık ne zaman tamamlanır)
function iseAz(c) { return Object.keys(c).filter(function (r) { return (S[r] || 0) < c[r]; }); }
function iseAzYazi(c) {
  const az = iseAz(c); if (!az.length) return '';
  let P = {}, sn = 0; try { P = prod(S.lv); } catch (e) { }
  az.forEach(function (r) { sn = Math.max(sn, P[r] > 0 ? (c[r] - (S[r] || 0)) / P[r] : Infinity); });
  const dk = Math.max(1, Math.ceil(sn / 60)), sa = Math.floor(dk / 60);
  const ne = az.map(function (r) { return fmt(Math.ceil(c[r] - (S[r] || 0))) + ' ' + ansKayAd(r); }).join(', ');
  return kkL(ne + ' eksik', ne + ' short') + (isFinite(sn) ? ' · ' + kkL('yaklaşık ', 'about ') + (sa ? sa + kkL(' sa ', ' h ') : '') + (dk % 60 || !sa ? dk % 60 + kkL(' dk', ' min') : '').trim() + kkL(' sonra yeter', ' to go') : '');
}
function iseKurKay(c) { return Object.keys(c).map(function (r) { return '<span class="iseK' + ((S[r] || 0) < c[r] ? ' lack' : '') + '"><i class="ic ' + r + '"></i> ' + fmt(c[r]) + '</span>'; }).join(' '); }
function iseKay(o, ek) { return Object.keys(o).map(function (r) { return '<span class="iseK"><i class="ic ' + r + '"></i> ' + fmt(o[r]) + (ek || '') + '</span>'; }).join(' '); }
function iseResim(k) { const I = ise(); if (k === 'm') return 'kucuk-krallik/sahne/' + (I && I.u ? 'kale-' + ISE_UZ[I.u].g : 'main') + '.webp'; const B = iseB(k); return B ? 'kucuk-krallik/sahne/' + B[0] + '.webp' : ''; }
function iseEtki(k, l) {
  if (k === 'm') return kkL('Öbür binaların sınırı: Sv ', 'Limit for other buildings: Lv ') + l + (typeof gokMerkezYazi === 'function' ? gokMerkezYazi(l) : '');
  if (k === 'u') return kkL('Bu kalede yapım süresi −%' + 2 * l, 'Building time in this castle −' + 2 * l + '%');
  if (k === 'v') { const V = iseVali(); return V ? kkL('Vali etkisi: bonuslar ×', 'Governor effect: bonuses ×') + (1 + iseValiEtki(l)).toFixed(3).replace('.', kkL(',', '.')) : kkL('Vali atayınca bonusları artırır', 'Raises bonuses once a governor is appointed'); }
  const B = iseB(k); return B ? kkL('+' + iseYuzde(iseOran(l)) + ' ' + B[5], '+' + iseYuzde(iseOran(l)) + ' ' + B[6]) : '';
}
// kartta etkinin yanına yalnız bir sonraki seviyenin değeri yazılır: " → +%5,2"
function iseSonraki(k, l) {
  if (l >= ISE_EN || k === 'm' || (k === 'v' && !iseVali())) return '';
  const m = iseEtki(k, l + 1).match(/[+−×]%?[\d.,]+%?/); return m ? ' → ' + m[0] : '';
}
function iseSahne() {
  const I = ise();
  let h = '<div class="iseS"><img loading="lazy" class="iseZ" src="kucuk-krallik/gok-diyari/zemin.webp" alt="">';
  if (I && !I.kur) ISE_BINA.slice().sort(function (a, b) { return ISE_ARSA[a][1] - ISE_ARSA[b][1]; }).forEach(function (k) {
    const A = ISE_ARSA[k], l = iseLv(k), r = iseResim(k), is = I.is && I.is.k === k;
    h += '<button type="button" class="iseB' + (l ? '' : ' bos') + '" data-iseg="' + k + '" aria-label="' + kkEsc(iseAd(k)) + '" style="left:' + (A[0] / 12) + '%;top:' + (A[1] / 9) + '%;width:' + (A[2] / 12) + '%">' + (r && (l || is) ? '<img loading="lazy" src="' + r + '" alt="">' : '') + '<span class="iseR">' + (is ? '🔨 ' : '') + (l ? l : is ? '' : '＋') + '</span></button>';
  });
  return h + '</div>';
}
function iseIsHtml() {
  const I = ise(), J = I.is;
  if (!J) return '<div class="iseP"><b>🔨 ' + kkL('İnşaat boşta', 'No building in progress') + '</b><small>' + kkL('Aşağıdan bir bina seç. Malzeme ana kaleden kervanlarla akar.', 'Pick a building below. Supplies flow up from your castle by caravan.') + '</small></div>';
  const ek = iseEksik(), sa = {}; for (const r in J.n) sa[r] = Math.round(J.n[r] / J.T * 3600);
  return '<div class="iseP"><b>🔨 ' + kkEsc(iseAd(J.k)) + kkL(' → Sv ', ' → Lv ') + (iseLv(J.k) + 1) + '<em id="iseKal"></em></b><div class="prog" style="display:block"><i id="isePr"></i></div>' +
    '<small>🐎 ' + iseKay(sa, kkL('/sa', '/h')) + '</small>' +
    (I.dur ? '<small class="lack">⏸ ' + kkL('Duraklatıldı, kaynak gitmiyor.', 'Paused, no supplies are sent.') + '</small>' : ek ? '<small class="lack">' + kkL('Teslimat durdu: deponda %10’dan az ', 'Delivery stopped: less than 10% of your storage is ') + ansKayAd(ek) + kkL(' var.', '.') + '</small>' : '') +
    (I.sr.length ? '<small>⏳ ' + kkL('Sırada: ', 'Queued: ') + I.sr.map(function (k, n) { return '<button type="button" class="iseQ" data-iseq="' + n + '">' + kkEsc(iseAd(k)) + ' ✕</button>'; }).join(' ') + '</small>' : '') +
    '<span class="btns"><button class="sm g" data-ised="1">' + (I.dur ? '▶ ' + kkL('Sürdür', 'Resume') : '⏸ ' + kkL('Duraklat', 'Pause')) + '</button><button class="sm g" data-isex2="1">' + (window._iseVz ? kkL('Emin misin? İptal et', 'Sure? Cancel it') : kkL('İptal', 'Cancel')) + '</button></span></div>';
}
function ansKayAd(r) { return kkL({ w: 'odun', s: 'taş', i: 'demir' }[r], { w: 'wood', s: 'stone', i: 'iron' }[r]); }
function iseKartlar() {
  const I = ise();
  return ISE_BINA.map(function (k) {
    const l = iseLv(k), h = iseHedefLv(k), en = iseEngel(k), r = iseResim(k), B = iseB(k), c = en ? null : iseBedel(h);
    return '<article class="card iseC" id="iseC-' + k + '">' + (r ? '<img src="' + r + '" alt="" loading="lazy">' : '<span class="iseC0">🔒</span>') + '<div class="iseM"><b>' + kkEsc(iseAd(k)) + ' <em>' + (l ? kkL('Sv ', 'Lv ') + l : kkL('kurulmadı', 'not built')) + '</em></b>' +
      (B ? '<small>' + (l ? iseEtki(k, l) + iseSonraki(k, l) : iseEtki(k, 1)) + '</small>' : '<small>' + kkL('Önce kalenin uzmanlığını seç.', 'Choose the castle’s specialty first.') + '</small>') +
      (c ? '<small class="iseN">' + iseKay(c) + ' <span>⏱ ' + tm(iseSure(h)) + '</span></small>' : '') + '</div>' +
      '<button class="sm" data-iseb="' + k + '"' + (en || (I.is && I.sr.length >= ISE_SIRA) ? ' disabled' : '') + '>' + (en ? '🔒' : I.is ? kkL('Sıraya', 'Queue') : l ? kkL('Yükselt', 'Upgrade') : kkL('Kur', 'Build')) + '</button>' + (en ? '<small class="iseE">' + en + '</small>' : '') + '</article>';
  }).join('');
}
// kuruluş kartının içi: Gök Kalesi ekranında ve gök haritasında (gokdiyari.js) aynı
function iseKurHtml() {
  const c = iseKurBedel(), az = iseAzYazi(c);
  return '<p class="eff">' + kkL('Kervan malzemeyi gök kapısından yukarı taşır. Gök Kalesi’ne kimse saldıramaz; biriken odun, taş ve demiri kalıcı bonuslara çevirir ve birliklerini adalara yollar.', 'A caravan carries the supplies up through the sky gate. Nobody can attack the Sky Castle; it turns spare wood, stone and iron into lasting bonuses and sends your squads to the islands.') + '</p>' +
    '<p class="eff">' + kkL('Kuruluş: ', 'Founding: ') + iseKurKay(c) + ' <span class="iseK">⏱ ' + tm(ISE_KUR_DK * 60) + '</span>' + (az ? '<br><span class="lack">' + az + '</span>' : '') + '</p><button data-isekur="1"' + (az ? ' disabled' : '') + '>🏰 ' + kkL('Gök Kalesi’ni kur', 'Found the Sky Castle') + '</button>';
}
function iseHtml() {
  const I = ise();
  if (!I) {
    if (!iseAcik()) return iseSahne() + '<article class="card"><p class="eff">🔒 ' + kkL('Gök Diyarı Hanedanlık çağında (Ana bina Sv 30) açılır.', 'The Sky Realm opens in the Dynasty age (Main hall Lv 30).') + '</p></article>';
    return iseSahne() + '<article class="card"><h3 style="margin:0 0 6px">' + kkL('Gök Kaleni kur', 'Found your Sky Castle') + '</h3>' + iseKurHtml() + '</article>';
  }
  if (I.kur) return iseSahne() + '<article class="card"><p class="eff">⛵ ' + kkL('Kuruluş kervanı yolda. Varışa: ', 'The founding caravan is on its way. Arrives in: ') + '<b id="iseKur"></b></p></article>';
  const X = I.u && ISE_UZ[I.u], V = iseVali();
  return iseSahne() + '<div class="iseG">' +
    '<div class="iseO"><button type="button" data-iseuz="1"' + (X ? '' : ' class="vur"') + '><small>' + kkL('Uzmanlık', 'Specialty') + '</small><b>' + (X ? X.i + ' ' + kkL(X.n[0], X.n[1]) : kkL('Seç', 'Choose')) + '</b></button>' +
    '<button type="button" data-iseva="1"><small>' + kkL('Vali', 'Governor') + '</small><b>' + (V ? kkEsc(komkAd(V.d)) + ' ' + Math.min(5, V.c.y || 1) + '★' : kkL('Ata', 'Appoint')) + '</b></button>' +
    '<button type="button" data-gkat="1"><small>' + kkL('Yıldız atölyesi', 'Star workshop') + '</small><b>✨ ' + fmt(Math.floor(S.ytz || 0)) + '</b></button></div>' +
    iseIsHtml() + iseKartlar() + '</div>';
}
function iseCanli() {
  const I = ise(); if (!I) return;
  const a = $('iseKur'); if (a && I.kur) a.textContent = tm(Math.max(0, (I.kur.t1 - Date.now()) / 1000));
  if (I.is) { const k = $('iseKal'), p = $('isePr'); if (k) k.textContent = tm(Math.max(0, I.is.T - I.is.p)); if (p) p.style.width = Math.min(100, I.is.p / I.is.T * 100) + '%'; }
}
// malzeme miktarları anlık üretimle oynar: kartlar 15 sn'de bir, işlemden sonra hemen yenilenir (dokunurken düğme değişmesin)
let _iseT = 0, _iseH = '';
function iseImza() { const I = ise(); return !I ? '-' + iseAcik() : [!!I.kur, I.u, I.v, JSON.stringify(I.l), I.is && I.is.k, I.dur, I.sr.join(), Math.floor(S.ytz || 0), iseEksik(), window._iseVz].join('|'); }
function iseCiz(zorla) {
  const m = $('iseM'); if (!m || m.classList.contains('hide')) return;
  const im = iseImza();
  if (zorla || im !== _iseH || Date.now() - _iseT > 15000) { _iseH = im; _iseT = Date.now(); const g = m.querySelector('.iseIc'), h = iseHtml(); if (g._h !== h) { const y = g.scrollTop; g._h = h; g.innerHTML = h; g.scrollTop = y; } }
  iseCanli();
}
function iseTaze() { try { render(); } catch (e) { } iseCiz(true); try { if (typeof gokKartCiz === 'function') gokKartCiz(true); } catch (e) { } }
function iseAc() {
  if (window.mapOpen && typeof mapKapa === 'function') mapKapa();
  let m = $('iseM');
  if (!m) {
    m = document.createElement('div'); m.id = 'iseM'; m.className = 'hide'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
    m.innerHTML = '<div class="iseH"><b>🏰 ' + kkL('Gök Kalesi', 'Sky Castle') + '</b><button class="mini iseGk" data-isegok="1">☁️ ' + kkL('Gök haritası', 'Sky map') + '</button><button class="mini" data-isex="1" aria-label="' + kkL('Kapat', 'Close') + '">✕</button></div><div class="iseIc"></div>';
    document.body.appendChild(m); m.addEventListener('click', iseTik);
  }
  m.classList.remove('hide'); iseCiz(true); m.querySelector('.iseIc').scrollTop = 0;
}
function iseKapat() { const m = $('iseM'); if (m) m.classList.add('hide'); }
function iseTik(e) {
  const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset, I = ise();
  if (d.isex) return iseKapat();
  if (d.isegok) { iseKapat(); if (typeof gokAc === 'function') gokAc(); return; }
  if (d.isekur) return iseKur();
  if (d.gkat) { if (typeof gokAtolyeAc === 'function') gokAtolyeAc(); return; }
  if (!I) return;
  if (d.iseuz) return iseUzAc();
  if (d.iseva) return iseValiAc();
  if (d.iseb) return iseYukselt(d.iseb);
  if (d.iseg) { const c = $('iseC-' + d.iseg); if (c) { c.scrollIntoView({ block: 'center', behavior: 'smooth' }); c.classList.remove('vur'); void c.offsetWidth; c.classList.add('vur'); } return; }
  if (d.ised) { I.dur = I.dur ? 0 : 1; save(); return iseCiz(true); }
  if (d.iseq) { I.sr.splice(+d.iseq); save(); return iseCiz(true); } // sonrakiler buna dayanıyor olabilir: birlikte çıkar
  if (d.isex2) { if (window._iseVz) { window._iseVz = 0; return iseVazgec(); } window._iseVz = 1; setTimeout(function () { window._iseVz = 0; iseCiz(); }, 5000); iseCiz(true); }
}

function iseInit() {
  const st = document.createElement('style');
  st.textContent = '#iseM{position:fixed;inset:0;z-index:185;display:flex;flex-direction:column;background:var(--bg);padding-top:env(safe-area-inset-top,0px)}#iseM.hide{display:none}' +
    '#iseM .iseGk{margin-left:auto}#iseM .iseH{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 12px;font-size:17px;border-bottom:1px solid var(--line)}#iseM .iseIc{flex:1;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch}' +
    '#iseM .iseS{position:relative;width:100%;max-width:760px;margin:0 auto;aspect-ratio:4/3;overflow:hidden}#iseM .iseZ{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}' +
    '#iseM .iseB{position:absolute;aspect-ratio:1;transform:translate(-50%,-72%);background:none!important;border:0!important;box-shadow:none!important;padding:0!important;margin:0;min-width:0!important;min-height:0!important;cursor:pointer}#iseM .iseB>img{width:100%;height:100%;object-fit:contain;display:block}#iseM .iseB.bos>img{opacity:.55}' +
    '#iseM .iseR{position:absolute;left:50%;bottom:6%;transform:translateX(-50%);min-width:20px;padding:1px 6px;border-radius:10px;background:rgba(36,24,14,.82);color:#f5d27a;font:800 12px/1.4 system-ui;white-space:nowrap}' +
    '#iseM article.card{max-width:736px;margin:10px auto;width:calc(100% - 24px);box-sizing:border-box}#iseM .iseG{max-width:760px;margin:0 auto;padding:10px 12px;display:grid;gap:8px;box-sizing:border-box}#iseM .iseG>.card{margin:0;width:100%}' +
    '#iseM .iseO{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}#iseM .iseO>button{display:flex;flex-direction:column;align-items:center;gap:1px;padding:7px 4px!important;min-width:0!important;background:var(--card)!important;color:var(--ink)!important;border:1px solid var(--line)!important;border-radius:12px!important}#iseM .iseO small{font-size:11px;color:var(--mute)}#iseM .iseO b{font-size:13px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#iseM .iseO .vur{border-color:var(--gold,#c9a145)!important;box-shadow:0 0 0 2px rgba(201,161,69,.35)!important}' +
    '#iseM .iseP{display:flex;flex-direction:column;gap:5px;padding:10px 12px;border:1px solid var(--line);border-radius:12px;background:var(--card)}#iseM .iseP>b{display:flex;justify-content:space-between;gap:8px;font-size:14.5px}#iseM .iseP em{font-style:normal;color:var(--mute);font-variant-numeric:tabular-nums}#iseM .iseP small{font-size:12.5px;color:var(--mute)}#iseM .iseP .lack{color:#B5543C}#iseM .iseQ{font-size:12px!important;padding:2px 8px!important;min-height:28px!important;border-radius:9px!important}' +
    '#iseM .iseC{display:grid;grid-template-columns:54px minmax(0,1fr) auto;gap:4px 10px;align-items:center;padding:9px 10px}#iseM .iseC>img,#iseM .iseC0{width:54px;height:54px;object-fit:contain;display:grid;place-items:center;font-size:24px}#iseM .iseM{min-width:0;display:flex;flex-direction:column;gap:2px}#iseM .iseM em{font-style:normal;font-weight:600;color:var(--mute);font-size:12px}#iseM .iseM small{font-size:12px;color:var(--mute)}#iseM .iseN{display:flex;flex-wrap:wrap;gap:1px 8px}#iseM .iseE{grid-column:2/-1;font-size:12px;color:var(--mute)}#iseM .iseC.vur{animation:iseV 1.2s ease 2}@keyframes iseV{50%{box-shadow:0 0 0 3px var(--gold,#c9a145)}}' +
    '.iseK{white-space:nowrap}.iseUL{display:grid;gap:8px}.iseU{display:flex;align-items:center;gap:10px;padding:8px;border:1px solid var(--line);border-radius:12px}.iseU.on{border-color:var(--acc)}.iseU>img{width:58px;height:58px;object-fit:contain}.iseU span{flex:1;min-width:0;display:flex;flex-direction:column}.iseU small{font-size:12px;color:var(--mute)}.iseOk{color:#3C8A5A}' +
    '.iseVL{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;max-height:56vh;overflow-y:auto}.iseV{display:flex;flex-direction:column;align-items:center;gap:2px;padding:6px 4px!important;min-width:0!important;background:var(--card)!important;color:var(--ink)!important;border:1px solid var(--line)!important;border-radius:12px!important}.iseV.on{border-color:var(--acc)!important}.iseV .kmkp{width:60px;height:60px;object-fit:cover;object-position:top;border-radius:10px}.iseV b{font-size:12px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.iseV small{font-size:11px;color:var(--mute)}' +
    '@media (max-width:350px){#iseM .iseC{grid-template-columns:44px minmax(0,1fr) auto;gap:4px 8px;padding:8px}#iseM .iseC>img,#iseM .iseC0{width:44px;height:44px}#iseM .iseC>button{padding:8px 9px!important;font-size:13px}.iseU>img{width:46px;height:46px}}';
  document.head.appendChild(st);
  iseTick();
  setInterval(function () { try { iseTick(); iseCiz(false); } catch (e) { } }, 1000);
}
