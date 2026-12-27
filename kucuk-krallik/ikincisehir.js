/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · İkinci şehir (17.363, Erdal: "Uzman şehir")
   Hanedanlık çağında haritada boş bir karoya kurulan ikinci şehir. Amacı geç oyunda biriken odun, taş ve demiri eritmek:
   kaynak ÜRETMEZ, altın İSTEMEZ.
   · Kuruluş: 3 saatlik odun/taş/demir üretimi (en çok deponun yarısı); kervan yolda, varınca Merkez Sv 1 kurulur.
   · 6 bina: Merkez (öbürlerinin sınırı), Ustalar loncası (yapım hızı), Vali konağı (vali etkisi) ve uzmanlığın üç binası (a, b, c).
     Uzmanlık değişince a/b/c'nin seviyesi kalır, işi değişir. Merkez sınırı çağa göre 6 / 10 / 15.
   · İnşaat malzemesi baştan ödenmez, iş sürdükçe kervanlarla akar: iş başlarken o anki üretimin üçte biri × taban süre olarak sabitlenir.
     Bir kaynak deponun %10'unun altına inerse teslimat (ve inşaat) durur, dolunca sürer. Oyuncu da duraklatabilir. Hızlandırma geçmez.
     Oyun kapalıyken de işler: advance() her adımda iseAdv(dt) çağırır.
   · Bonus: bina seviyesi başına %0,8 (Sv 15: %12) × (1 + vali etkisi); vali 5★ ve konak Sv 15 iken +%25 → en çok %15.
   · Şehre saldırılamaz; yalnız oyuncunun kendi haritasında görünür.
   Kayıt: S.ise = { p:[i,j], kur:{t0,t1}|null, u: uzmanlık|null, ut: son değişim, tt: son taşıma, l:{m,u,v,a,b,c}, v: vali kart id,
     is:{k,p,T,n:{w,s,i}}|null (p, T saniye), dur: 1 duraklatıldı, sr:[sıradaki binalar] }.
   Ana oyun betiğinden ÖNCE yüklenir; yalnızca tanımlar. iseInit icerikInit içinden çağrılır. */

const ISE_CAG = 6, ISE_SINIR = { 6: 6, 7: 10, 8: 15 }, ISE_PAY = 1 / 3, ISE_SV = .008, ISE_VALI = .25, ISE_EN = 15;
const ISE_TABAN = .1, ISE_SIRA = 3, ISE_UZ_BEKLE = 7 * 864e5, ISE_TAS_BEKLE = 3 * 864e5, ISE_KUR_SA = 3, ISE_UZAK = 4;
const ISE_UZ = {
  ordu: { i: '⚔️', n: ['Ordugâh', 'War camp'], d: ['Eğitim hızı, revir yatağı, birlik sınırı', 'Training speed, infirmary beds, squad limit'], g: 'demir' },
  ilim: { i: '📚', n: ['İlim şehri', 'City of learning'], d: ['Araştırma, inşaat ve sonsuz araştırma hızı', 'Research, building and endless research speed'], g: 'bilge' },
  ticaret: { i: '⚖️', n: ['Ticaret şehri', 'Trade city'], d: ['Günlük altın takası, lonca kervanı, yağmadan korunan depo', 'Daily gold exchange, guild caravan, storage safe from plunder'], g: 'altin' }
};
// k: iseBonus anahtarı
const ISE_OZEL = {
  ordu: { a: ['inf', '🏹', 'Talimhane', 'Drill yard', 'egit', 'asker eğitim hızı', 'training speed'], b: ['revir', '⛑️', 'Şifahane', 'Hospital', 'revir', 'revir yatağı', 'infirmary beds'], c: ['tower', '🚩', 'Sancak kulesi', 'Banner tower', 'birlik', 'birlik asker sınırı', 'squad troop limit'] },
  ilim: { a: ['univ', '📚', 'Kütüphane', 'Library', 'aras', 'araştırma hızı', 'research speed'], b: ['saw', '📐', 'Mimarlar ocağı', 'Architects’ guild', 'insa', 'ana şehirde inşaat hızı', 'building speed in the capital'], c: ['tower', '🔭', 'Rasathane', 'Observatory', 'sonsuz', 'sonsuz araştırma hızı', 'endless research speed'] },
  ticaret: { a: ['trader', '🪙', 'Borsa', 'Exchange', 'takas', 'günlük altın takası sınırı', 'daily gold exchange limit'], b: ['cav', '🐎', 'Kervansaray', 'Caravanserai', 'kervan', 'lonca kervanı günlük sınırı', 'guild caravan daily limit'], c: ['store', '📦', 'Mahzen', 'Vault', 'mahzen', 'yağmadan korunma', 'plunder protection'] }
};
const ISE_ORTAK = {
  m: ['', '🏰', 'Merkez', 'City hall'],
  u: ['mason', '🔨', 'Ustalar loncası', 'Builders’ guild'],
  v: ['ev', '🎖️', 'Vali konağı', 'Governor’s mansion']
};
const ISE_BINA = ['m', 'u', 'v', 'a', 'b', 'c'];
// zemin resmindeki (1200×900) arsa merkezi ve bina genişliği
const ISE_ARSA = { m: [725, 190, 300], u: [385, 395, 180], v: [1010, 440, 185], a: [225, 548, 195], b: [520, 692, 195], c: [815, 602, 185] };
const ISE_ZEMIN = ['kis', 'ilkbahar', 'yaz', 'sonbahar'];

/* ---------- durum ---------- */
function ise() { if (typeof S === 'undefined' || !S || !S.ise || !S.ise.l) return null; const I = S.ise; if (!Array.isArray(I.sr)) I.sr = []; return I; }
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
  const I = ise(); if (!I || I.kur) return kkL('Şehir henüz kurulmadı', 'The city is not founded yet');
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
    const m = '🏘️ ' + kkL('İkinci şehir: ', 'Second city: ') + iseAd(J.k) + kkL(' Sv ', ' Lv ') + I.l[J.k];
    try { bitti.push(m); } catch (e) { }
    try { postaEkle('krallik', m, '', { ik: '🏘️' }); } catch (e) { }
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

/* ---------- kuruluş, taşıma, uzmanlık, vali ---------- */
function iseYerEngel(i, j) {
  const ne = typeof window.kkKaleEngel === 'function' ? window.kkKaleEngel(i, j) : ''; if (ne) return ne;
  const k = KXY(); if (Math.max(Math.abs(k[0] - i), Math.abs(k[1] - j)) < ISE_UZAK) return kkL('Kalene en az ' + ISE_UZAK + ' karo uzak olmalı.', 'Must be at least ' + ISE_UZAK + ' tiles from your castle.');
  return '';
}
function iseYerOner() {
  const k = KXY();
  for (let r = ISE_UZAK; r < 40; r++) for (let a = 0; a < 8 * r; a++) {
    const y = Math.floor(a / (2 * r)), t = a % (2 * r) - r, d = [[t, -r], [r, t], [-t, r], [-r, -t]][y];
    if (!iseYerEngel(k[0] + d[0], k[1] + d[1])) return [k[0] + d[0], k[1] + d[1]];
  }
  return null;
}
function iseKurSure(i, j) { return Math.round(600 + w2Travel(i, j) * 3); }
function iseKur(i, j) {
  if (S.ise || !iseAcik()) return; const ne = iseYerEngel(i, j); if (ne) return toast(ne);
  const c = iseKurBedel(), az = iseAzYazi(c); if (az) return toast(az);
  for (const r in c) S[r] -= c[r];
  const now = Date.now(); S.ise = { p: [i, j], kur: { t0: now, t1: now + iseKurSure(i, j) * 1000 }, u: null, ut: 0, tt: now, l: { m: 0, u: 0, v: 0, a: 0, b: 0, c: 0 }, v: null, is: null, dur: 0, sr: [], top: 0 };
  toast('🐎 ' + kkL('Kuruluş kervanı yola çıktı', 'The founding caravan has set off')); try { sfx('win'); } catch (e) { }
  window.selKind = 'ise'; save(); iseTaze();
}
function iseTasi(i, j) {
  const I = ise(); if (!I || I.kur) return; const ne = iseYerEngel(i, j); if (ne) return toast(ne);
  if (Date.now() < (I.tt || 0) + ISE_TAS_BEKLE) return;
  I.p = [i, j]; I.tt = Date.now(); window.selKind = 'ise'; toast('🏘️ ' + kkL('İkinci şehir taşındı', 'Second city moved')); save(); iseTaze();
}
function iseTick() {
  const I = ise(); if (!I) return;
  if (I.kur && Date.now() >= I.kur.t1) {
    I.kur = null; I.l.m = 1;
    const m = '🏘️ ' + kkL('İkinci şehrin kuruldu! Uzmanlığını seç', 'Your second city is founded! Choose its specialty');
    try { if (kkOlay(m) === 'live') toast(m); postaEkle('krallik', m, kkL('Krallık menüsündeki İkinci şehir düğmesinden ya da haritadan girersin.', 'Enter it from the Second city button in the Kingdom menu or from the map.'), { ik: '🏘️' }); } catch (e) { }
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
  kkMAc('🏘️ ' + kkL('Uzmanlık seç', 'Choose a specialty'), '<p class="eff" style="margin:0 0 8px"><small>' + kkL('Uzmanlık üç binanın işini belirler. Sonradan 7 günde bir değiştirebilirsin; bina seviyeleri kalır.', 'The specialty decides what three buildings do. You can change it once every 7 days; building levels are kept.') + (kal ? '<br>⏳ ' + kkL('Değişmesine: ', 'Can change in: ') + tm(kal / 1000) : '') + '</small></p><div class="iseUL">' +
    Object.keys(ISE_UZ).map(function (u) { const X = ISE_UZ[u], on = I.u === u; return '<div class="iseU' + (on ? ' on' : '') + '"><img loading="lazy" src="kucuk-krallik/sahne/kale-' + X.g + '.webp" alt=""><span><b>' + X.i + ' ' + kkL(X.n[0], X.n[1]) + '</b><small>' + kkL(X.d[0], X.d[1]) + '</small></span>' + (on ? '<b class="iseOk">✓</b>' : '<button class="sm" data-iseu="' + u + '"' + (kal ? ' disabled' : '') + '>' + kkL('Seç', 'Choose') + '</button>') + '</div>'; }).join('') + '</div>',
    function (e, b) { if (b && b.dataset.iseu && !b.disabled) { kkMKapat(); iseUzSec(b.dataset.iseu); } });
}
function iseValiAc() {
  let L = []; try { const K = komk().k; L = Object.keys(K).filter(function (id) { const d = komkDef(id); return d && !d.eski; }).sort(function (a, b) { return (K[b].y || 1) - (K[a].y || 1) || (K[b].sv || 1) - (K[a].sv || 1); }); } catch (e) { }
  const I = ise(), K = L.length ? komk().k : {};
  kkMAc('🎖️ ' + kkL('Vali ata', 'Appoint a governor'), '<p class="eff" style="margin:0 0 8px"><small>' + kkL('Valinin yıldızı ve Vali konağının seviyesi şehrin bonusunu artırır (en çok +%25’i kadar). Vali seferlere çıkmaya devam eder.', 'The governor’s stars and the mansion’s level raise the city’s bonus (by up to a quarter). A governor can still go on marches.') + '</small></p>' +
    (L.length ? '<div class="iseVL">' + L.map(function (id) { const d = komkDef(id), c = K[id]; return '<button type="button" class="iseV' + (I.v === id ? ' on' : '') + '" data-isev="' + id + '">' + komkSimge(d) + '<b>' + kkEsc(komkAd(d)) + '</b><small>' + '★'.repeat(Math.min(5, c.y || 1)) + ' · ' + kkL('Sv ', 'Lv ') + (c.sv || 1) + '</small></button>'; }).join('') + '</div>' : '<p class="eff">' + kkL('Henüz komutanın yok.', 'You have no commanders yet.') + '</p>'),
    function (e, b) { if (!b || !b.dataset.isev) return; ise().v = b.dataset.isev; kkMKapat(); try { if (typeof _kkPG !== 'undefined') _kkPG.t = 0; sfx('tap'); } catch (x) { } save(); iseTaze(); });
}

/* ---------- şehir ekranı ---------- */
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
  if (k === 'm') return kkL('Öbür binaların sınırı: Sv ', 'Limit for other buildings: Lv ') + l;
  if (k === 'u') return kkL('Bu şehirde yapım süresi −%' + 2 * l, 'Building time in this city −' + 2 * l + '%');
  if (k === 'v') { const V = iseVali(); return V ? kkL('Vali etkisi: bonuslar ×', 'Governor effect: bonuses ×') + (1 + iseValiEtki(l)).toFixed(3).replace('.', kkL(',', '.')) : kkL('Vali atayınca bonusları artırır', 'Raises bonuses once a governor is appointed'); }
  const B = iseB(k); return B ? kkL('+' + iseYuzde(iseOran(l)) + ' ' + B[5], '+' + iseYuzde(iseOran(l)) + ' ' + B[6]) : '';
}
// kartta etkinin yanına yalnız bir sonraki seviyenin değeri yazılır: " → +%5,2"
function iseSonraki(k, l) {
  if (l >= ISE_EN || (k === 'v' && !iseVali())) return '';
  const m = k === 'm' ? [l + 1] : iseEtki(k, l + 1).match(/[+−×]%?[\d.,]+%?/); return m ? ' → ' + m[0] : '';
}
function iseSahne() {
  const I = ise(); let si = 2; try { si = kkMevGor(); } catch (e) { }
  let h = '<div class="iseS"><img loading="lazy" class="iseZ" src="kucuk-krallik/ikinci-sehir/zemin-' + (ISE_ZEMIN[si] || 'yaz') + '.webp" alt="">';
  if (I && !I.kur) ISE_BINA.slice().sort(function (a, b) { return ISE_ARSA[a][1] - ISE_ARSA[b][1]; }).forEach(function (k) {
    const A = ISE_ARSA[k], l = iseLv(k), r = iseResim(k), is = I.is && I.is.k === k;
    h += '<button type="button" class="iseB' + (l ? '' : ' bos') + '" data-iseg="' + k + '" aria-label="' + kkEsc(iseAd(k)) + '" style="left:' + (A[0] / 12) + '%;top:' + (A[1] / 9) + '%;width:' + (A[2] / 12) + '%">' + (r && (l || is) ? '<img loading="lazy" src="' + r + '" alt="">' : '') + '<span class="iseR">' + (is ? '🔨 ' : '') + (l ? l : is ? '' : '＋') + '</span></button>';
  });
  return h + '</div>';
}
function iseIsHtml() {
  const I = ise(), J = I.is;
  if (!J) return '<div class="iseP"><b>🔨 ' + kkL('İnşaat boşta', 'No building in progress') + '</b><small>' + kkL('Aşağıdan bir bina seç. Malzeme ana şehirden kervanlarla akar.', 'Pick a building below. Supplies flow from the capital by caravan.') + '</small></div>';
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
      (B ? '<small>' + (l ? iseEtki(k, l) + iseSonraki(k, l) : iseEtki(k, 1)) + '</small>' : '<small>' + kkL('Önce şehrin uzmanlığını seç.', 'Choose the city’s specialty first.') + '</small>') +
      (c ? '<small class="iseN">' + iseKay(c) + ' <span>⏱ ' + tm(iseSure(h)) + '</span></small>' : '') + '</div>' +
      '<button class="sm" data-iseb="' + k + '"' + (en || (I.is && I.sr.length >= ISE_SIRA) ? ' disabled' : '') + '>' + (en ? '🔒' : I.is ? kkL('Sıraya', 'Queue') : l ? kkL('Yükselt', 'Upgrade') : kkL('Kur', 'Build')) + '</button>' + (en ? '<small class="iseE">' + en + '</small>' : '') + '</article>';
  }).join('');
}
function iseHtml() {
  const I = ise();
  if (!I) {
    if (!iseAcik()) return iseSahne() + '<article class="card"><p class="eff">🔒 ' + kkL('İkinci şehir Hanedanlık çağında (Ana bina Sv 30) açılır.', 'The second city opens in the Dynasty age (Main hall Lv 30).') + '</p></article>';
    const c = iseKurBedel(), az = iseAzYazi(c);
    return iseSahne() + '<article class="card"><h3 style="margin:0 0 6px">' + kkL('İkinci şehrini kur', 'Found your second city') + '</h3><p class="eff">' + kkL('Haritada boş bir yer seç, kervan malzemeyi götürsün. Şehir kaynak üretmez: biriken odun, taş ve demiri kalıcı bonuslara çevirir. Ordu, ilim ya da ticaret, uzmanlığı sen seçersin.', 'Pick an empty spot on the map and a caravan brings the supplies. The city produces no resources: it turns your spare wood, stone and iron into lasting bonuses. War, learning or trade, you choose its specialty.') + '</p>' +
      '<p class="eff">' + kkL('Kuruluş: ', 'Founding: ') + iseKurKay(c) + (az ? '<br><span class="lack">' + az + '</span>' : '') + '</p><button data-isey="1">📍 ' + kkL('Haritada yer seç', 'Pick a spot on the map') + '</button></article>';
  }
  if (I.kur) return iseSahne() + '<article class="card"><p class="eff">🐎 ' + kkL('Kuruluş kervanı yolda. Varışa: ', 'The founding caravan is on its way. Arrives in: ') + '<b id="iseKur"></b></p><button class="sm g" data-iseh="1">📍 ' + kkL('Haritada göster', 'Show on map') + '</button></article>';
  const X = I.u && ISE_UZ[I.u], V = iseVali();
  return iseSahne() + '<div class="iseG">' +
    '<div class="iseO"><button type="button" data-iseuz="1"' + (X ? '' : ' class="vur"') + '><small>' + kkL('Uzmanlık', 'Specialty') + '</small><b>' + (X ? X.i + ' ' + kkL(X.n[0], X.n[1]) : kkL('Seç', 'Choose')) + '</b></button>' +
    '<button type="button" data-iseva="1"><small>' + kkL('Vali', 'Governor') + '</small><b>' + (V ? kkEsc(komkAd(V.d)) + ' ' + Math.min(5, V.c.y || 1) + '★' : kkL('Ata', 'Appoint')) + '</b></button>' +
    '<button type="button" data-iseh="1"><small>' + kkL('Harita', 'Map') + '</small><b>📍 ' + I.p[0] + ':' + I.p[1] + '</b></button></div>' +
    iseIsHtml() + iseKartlar() + '</div>';
}
function iseCanli() {
  const I = ise(); if (!I) return;
  const a = $('iseKur'); if (a && I.kur) a.textContent = tm(Math.max(0, (I.kur.t1 - Date.now()) / 1000));
  if (I.is) { const k = $('iseKal'), p = $('isePr'); if (k) k.textContent = tm(Math.max(0, I.is.T - I.is.p)); if (p) p.style.width = Math.min(100, I.is.p / I.is.T * 100) + '%'; }
}
// malzeme miktarları anlık üretimle oynar: kartlar 15 sn'de bir, işlemden sonra hemen yenilenir (dokunurken düğme değişmesin)
let _iseT = 0, _iseH = '';
function iseImza() { const I = ise(); return !I ? '-' + iseAcik() : [!!I.kur, I.u, I.v, JSON.stringify(I.l), I.is && I.is.k, I.dur, I.sr.join(), iseEksik(), window._iseVz].join('|'); }
function iseCiz(zorla) {
  const m = $('iseM'); if (!m || m.classList.contains('hide')) return;
  const im = iseImza();
  if (zorla || im !== _iseH || Date.now() - _iseT > 15000) { _iseH = im; _iseT = Date.now(); const g = m.querySelector('.iseIc'), h = iseHtml(); if (g._h !== h) { const y = g.scrollTop; g._h = h; g.innerHTML = h; g.scrollTop = y; } }
  iseCanli();
}
function iseTaze() { const el = $('kmselBig'); if (el) el._h = ''; try { render(); } catch (e) { } iseCiz(true); }
function iseAc() {
  if (window.mapOpen && typeof mapKapa === 'function') mapKapa();
  let m = $('iseM');
  if (!m) {
    m = document.createElement('div'); m.id = 'iseM'; m.className = 'hide'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
    m.innerHTML = '<div class="iseH"><b>🏘️ ' + kkL('İkinci şehir', 'Second city') + '</b><button class="mini" data-isex="1" aria-label="' + kkL('Kapat', 'Close') + '">✕</button></div><div class="iseIc"></div>';
    document.body.appendChild(m); m.addEventListener('click', iseTik);
  }
  m.classList.remove('hide'); iseCiz(true); m.querySelector('.iseIc').scrollTop = 0;
}
function iseKapat() { const m = $('iseM'); if (m) m.classList.add('hide'); }
function iseHaritada(p) { iseKapat(); if (typeof kkKoordGit === 'function') kkKoordGit(p[0], p[1]); }
function iseTik(e) {
  const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset, I = ise();
  if (d.isex) return iseKapat();
  if (d.isey) { const p = iseYerOner(); if (!p) return toast(kkL('Yakında uygun yer yok, haritada biraz daha keşfet', 'No suitable spot nearby, explore the map a little more')); toast(kkL('Önerilen yer. İstersen başka bir boş karoya dokun.', 'Suggested spot. You can tap another empty tile.')); return iseHaritada(p); }
  if (!I) return;
  if (d.iseh) { iseHaritada(I.p); return; }
  if (d.iseuz) return iseUzAc();
  if (d.iseva) return iseValiAc();
  if (d.iseb) return iseYukselt(d.iseb);
  if (d.iseg) { const c = $('iseC-' + d.iseg); if (c) { c.scrollIntoView({ block: 'center', behavior: 'smooth' }); c.classList.remove('vur'); void c.offsetWidth; c.classList.add('vur'); } return; }
  if (d.ised) { I.dur = I.dur ? 0 : 1; save(); return iseCiz(true); }
  if (d.iseq) { I.sr.splice(+d.iseq); save(); return iseCiz(true); } // sonrakiler buna dayanıyor olabilir: birlikte çıkar
  if (d.isex2) { if (window._iseVz) { window._iseVz = 0; return iseVazgec(); } window._iseVz = 1; setTimeout(function () { window._iseVz = 0; iseCiz(); }, 5000); iseCiz(true); }
}

/* ---------- dünya haritası ---------- */
function iseHaritaKur() {
  if (typeof wEnts !== 'function' || wEnts._ise) return;
  const e0 = wEnts; wEnts = function () { const R = e0.apply(this, arguments), I = ise(); if (I) R.push({ k: 'ise', id: 'ise', i: I.p[0], j: I.p[1], label: kkL('İkinci şehir', 'Second city') }); return R; }; wEnts._ise = 1;
  const s0 = wSelIs; wSelIs = function (e) { return e && e.k === 'ise' ? window.selKind === 'ise' : s0.apply(this, arguments); };
  const b0 = wBuyukMu; wBuyukMu = function (e) { return e.k === 'ise' || b0.apply(this, arguments); };
  const c0 = w2Card; w2Card = function () {
    const I = ise(); if (window.selKind !== 'ise' || !I) return c0.apply(this, arguments);
    const X = I.u && ISE_UZ[I.u];
    let g = '';
    if (I.kur) g = '🐎 ' + kkL('Kuruluş kervanı yolda, varış: ', 'The founding caravan is on its way, arrives in ') + '<b>' + tm(Math.max(0, (I.kur.t1 - Date.now()) / 1000)) + '</b>';
    else {
      g = X ? X.i + ' ' + kkL(X.n[0], X.n[1]) : kkL('Uzmanlık seçilmedi', 'No specialty yet');
      if (I.is) g += '<br>🔨 ' + kkEsc(iseAd(I.is.k)) + kkL(' → Sv ', ' → Lv ') + (iseLv(I.is.k) + 1) + ' · ' + tm(Math.max(0, I.is.T - I.is.p)) + (I.dur ? ' ⏸' : '');
    }
    return '<article class="card"><div class="top"><h3>🏘️ ' + kkL('İkinci şehir', 'Second city') + '</h3><span class="lv">' + (I.kur ? kkL('kuruluyor', 'founding') : kkL('Merkez Sv ', 'City hall Lv ') + iseLv('m')) + '</span></div><p class="eff">' + g + '</p><div class="foot" style="gap:8px;align-items:center"><small style="color:var(--mute)">' + (typeof hrKonumYazi === 'function' ? hrKonumYazi(I.p[0], I.p[1]).replace(/ · $/, '') : '') + '</small><span class="btns"><button data-iseac="1">🏘️ ' + kkL('Şehre gir', 'Enter city') + '</button></span></div></article>';
  };
  if (typeof hrKaroKart === 'function') {
    const k0 = hrKaroKart; hrKaroKart = function () {
      const h = k0.apply(this, arguments), t = window.selTile, I = ise(); if (!t || !iseAcik() || (I && I.kur)) return h;
      if (typeof sisAcik === 'function' && !sisAcik(t[0], t[1])) return h;
      const ne = iseYerEngel(t[0], t[1]); let not = ne, d, bas;
      if (I) { const kl = (I.tt || 0) + ISE_TAS_BEKLE - Date.now(); if (kl > 0) return h; d = kkL('İkinci şehrini buraya ücretsiz taşıyabilirsin (3 günde bir)', 'You can move your second city here for free (once every 3 days)'); bas = kkL('Şehri taşı', 'Move city'); }
      else { const c = iseKurBedel(); d = kkL('İkinci şehrini buraya kurabilirsin', 'You can found your second city here') + '<br>' + iseKurKay(c) + ' · ⏱ ' + tm(iseKurSure(t[0], t[1])); bas = kkL('Buraya kur', 'Found here'); if (!not) not = iseAzYazi(c); }
      const blok = '<div class="foot" style="margin:8px 0 0;gap:8px;align-items:center;flex-wrap:wrap;border-top:1px solid var(--line);padding-top:8px"><small style="color:var(--mute);flex:1;min-width:150px">🏘️ ' + d + (not ? '<br><span class="lack">' + not + '</span>' : '') + '</small><button class="sm" data-isek="' + t[0] + ':' + t[1] + '"' + (not ? ' disabled' : '') + '>🏘️ ' + bas + '</button></div>';
      return h.replace(/<\/article>((?:\s*<\/div>)*)\s*$/, function (m0, s) { return blok + '</article>' + s; });
    };
  }
  if (typeof window.hrDunyaCiz === 'function') {
    const d0 = window.hrDunyaCiz; window.hrDunyaCiz = function (c, now) {
      try {
        const I = ise();
        if (I) {
          const p = wIso(I.p[0], I.p[1]), x = p[0], y = p[1];
          if (I.kur) {
            const k = KXY(), a = wIso(k[0], k[1]), f = Math.max(0, Math.min(1, (now - I.kur.t0) / Math.max(1, I.kur.t1 - I.kur.t0)));
            c.save(); c.setLineDash([4, 6]); c.lineWidth = 1.8; c.strokeStyle = 'rgba(122,82,50,.7)'; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(x, y); c.stroke(); c.setLineDash([]);
            c.font = '20px system-ui,"Apple Color Emoji","Segoe UI Emoji",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText('🐎', a[0] + (x - a[0]) * f, a[1] + (y - a[1]) * f); c.restore();
            hbKale(c, x, y, '#C9A145', .7, true, 1, 'tas');
          } else hbKale(c, x, y, '#C9A145', .8, false, iseLv('m') >= 10 ? 3 : iseLv('m') >= 5 ? 2 : 1, I.u ? ISE_UZ[I.u].g : 'tas');
          if (wcam.z > .55) wLabel(c, x, y + 18, kkL('İkinci şehir', 'Second city'), I.kur ? '⏳ ' + tm(Math.max(0, (I.kur.t1 - now) / 1000)) : '');
        }
      } catch (e) { }
      return d0.apply(this, arguments);
    };
  }
  document.addEventListener('click', function (e) {
    const b = e.target && e.target.closest ? e.target.closest('[data-isek],[data-iseac]') : null; if (!b || b.disabled) return;
    e.preventDefault(); e.stopPropagation(); if (b.dataset.iseac) return iseAc();
    const p = b.dataset.isek.split(':').map(Number); if (ise()) iseTasi(p[0], p[1]); else iseKur(p[0], p[1]);
  }, true);
}
function iseInit() {
  iseHaritaKur();
  const st = document.createElement('style');
  st.textContent = '#iseM{position:fixed;inset:0;z-index:185;display:flex;flex-direction:column;background:var(--bg);padding-top:env(safe-area-inset-top,0px)}#iseM.hide{display:none}' +
    '#iseM .iseH{display:flex;align-items:center;justify-content:space-between;padding:8px 12px;font-size:17px;border-bottom:1px solid var(--line)}#iseM .iseIc{flex:1;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch}' +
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
