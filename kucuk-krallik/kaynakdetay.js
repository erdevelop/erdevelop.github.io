/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Kaynak dökümü
   Kaynak çubuğundaki bir kaynağa dokununca saniyelik gelirin nereden geldiği açılır:
   temel üretim (bina ve seviyesi) → her çarpan ayrı satırda (araştırma, atölye, aşama, taç, mevsim, haftanın etkinliği,
   kahraman, lonca, tılsım, hanedan, mutluluk…) → bölgelerden gelen sabit gelir → yemek ve suda ordunun tüketimi → net.
   Altında: depo durumu ve dolunca ne olacağı. Altında altın: bölgeler, saray, hazine faizi ve diğer altın kaynakları.
   Hesaplar oyunun prod() / upk() formülleriyle birebir aynıdır (toplam, çubukta yazanla eşleşir).
   Ana oyun betiğinden ÖNCE yüklenir; yalnızca tanımlar içerir. kdInit icerikInit içinden çağrılır. */

const KD = {
  w: { ad: ['Odun', 'Wood'], bina: 'wood', ar: 'rwood', at: 'saw', k: 1 },
  s: { ad: ['Taş', 'Stone'], bina: 'stone', ar: 'rstone', at: 'mason', k: .7 },
  f: { ad: ['Yemek', 'Food'], bina: 'farm', ar: 'rfarm', k: 1.2 },
  a: { ad: ['Su', 'Water'], bina: 'well', ar: 'rfarm', k: 1 },
  i: { ad: ['Demir', 'Iron'], bina: 'iron', ar: 'rstone', k: .5 },
  g: { ad: ['Altın', 'Gold'] },
  mut: { ad: ['Mutluluk', 'Happiness'] },
  nuf: { ad: ['Köylüler ve ordu', 'Villagers and army'] }
};
let _kdR = null, _kdT = 0;
function kdYuzde(x) { const p = (x - 1) * 100, a = Math.abs(p); return (p >= 0 ? '+' : '−') + '%' + (a < 10 && a % 1 ? a.toFixed(1).replace('.', kkL(',', '.')) : Math.round(a)); }
function kdSatir(ad, deger, cls) { return '<div class="kdr' + (cls ? ' ' + cls : '') + '"><span>' + ad + '</span><b>' + deger + '</b></div>'; }
// çarpan satırları: [ad, çarpan] — 1'e eşit olanlar gösterilmez
function kdCarpanlar(r) {
  const L = S.lv, d = KD[r], C = [];
  const ek = function (ad, x) { if (x && Math.abs(x - 1) > 1e-6) C.push([ad, x]); };
  if (d.ar && D[d.ar]) ek(kkT(D[d.ar].n) + ' ' + kkL('Sv ', 'Lv ') + (L[d.ar] || 0), 1 + .1 * kkLin(L[d.ar] || 0));
  if (d.at && D[d.at]) ek(kkT(D[d.at].n) + ' ' + kkL('Sv ', 'Lv ') + (L[d.at] || 0), 1 + .08 * kkLin(L[d.at] || 0));
  // köylüler: üretim dolu iş yeri oranında
  try { if (typeof kyOran === 'function' && d.bina && KY_IS[d.bina] && (L[d.bina] || 0) > 0) { const dg = kyDagit(), y = kyYer(d.bina); ek('👷 ' + kkL('İşçiler ', 'Workers ') + (dg[d.bina] || 0) + ' / ' + y, kyOran(d.bina, L, dg)); } } catch (e) { }
  const m = L.main || 1;
  ek(kkL('Ana bina Sv ', 'Town hall Lv ') + m, (m >= 7 ? 1.2 : m >= 4 ? 1.1 : 1) + .03 * Math.max(0, m - 10));
  ek(kkL('Taçlar (' + Math.min(kkTacKaz(), 40) + ')', 'Crowns (' + Math.min(kkTacKaz(), 40) + ')'), 1 + KK_TAC_UR * Math.min(kkTacKaz(), 40));
  ek(kkL('Ekonomi yeteneği', 'Economy skill'), 1 + .05 * ((S.sk && S.sk.eco) || 0));
  ek(kkL('Kalıntılar (' + (S.rel || 0) + ')', 'Relics (' + (S.rel || 0) + ')'), 1 + .01 * (S.rel || 0));
  try { ek(kkL('Mutluluk %', 'Happiness ') + happy() + kkL('', '%'), mutMul()); } catch (e) { }
  ek(kkL('Çeşme harikası', 'Fountain wonder'), 1 + wonV('cesme'));
  try { ek(kkL('Taç ağacı: Bereket', 'Crown tree: Plenty'), 1 + crB('uretim')); } catch (e) { }
  try { const se = SEA[seaIdx()]; ek(kkL('Mevsim: ', 'Season: ') + kkT(se.n), se.m[r] || 1); } catch (e) { }
  try { const wk = WKS[wkIdx() % 5]; ek(kkL('Hafta: ', 'Week: ') + kkT(wk.n), wk.m[r] || 1); } catch (e) { }
  try { if (typeof kahGorevCarp === 'function') { const h = typeof ustaBina === 'function' ? ustaBina(d.bina) : null; ek(kkL('Üstatlar', 'Masters') + (h ? ': ' + kkEsc(ustaAd(h)) : ''), kahGorevCarp(r)); } } catch (e) { }
  try { if (typeof lncCarp === 'function') ek(kkL('Lonca', 'Guild'), lncCarp(r)); } catch (e) { }
  try { const fx = typeof frkBuf === 'function' ? frkBuf(r) : 1; if (fx !== 1) ek('🚩 ' + frkAd(frkK()), fx); ek(kkL('Tılsım ve etkinlik', 'Charms and events'), kkBuf(r) / fx); } catch (e) { }
  try { if (typeof hanCarp === 'function') ek(kkL('Hanedan', 'Dynasty'), hanCarp(r)); } catch (e) { }
  try { if (typeof yldCarp === 'function') ek(kkL('Bina ustalıkları', 'Building mastery'), yldCarp(r)); } catch (e) { }
  return C;
}
function kdMutHtml() {
  const L = S.lv, hp = happy(), pop = armyPop(), cp = popCap(), sat = function (ad, v, cls) { return kdSatir(ad, '<span class="' + (v >= 0 ? 'art' : 'eks') + '">' + (v >= 0 ? '+' : '−') + Math.abs(Math.round(v)) + '</span>', cls); };
  const kuyu = Math.min(14, (L.well || 0) * 2), ciftlik = Math.min(14, (L.farm || 0) * 2), bolge = Math.min(14, Object.keys(S.ter || {}).length * 2), ana = Math.min(8, L.main || 1), tap = wonV('tapinak_m');
  let h = '<div class="kdust"><span style="font-size:26px">' + (hp >= 75 ? '😄' : hp >= 55 ? '🙂' : hp >= 35 ? '😐' : '☹️') + '</span><b>%' + hp + '</b><small>/ %100</small></div>';
  h += '<h4>' + kkL('Mutluluğu oluşturanlar', 'What makes up happiness') + '</h4>';
  h += kdSatir(kkL('Temel', 'Base'), '55');
  h += sat('💧 ' + kkL('Kuyu Sv ' + (L.well || 0) + ' (sv başına +2, en çok +14)', 'Well Lv ' + (L.well || 0) + ' (+2 per lv, max +14)'), kuyu, 'alt');
  h += sat('🌾 ' + kkL('Çiftlik Sv ' + (L.farm || 0) + ' (sv başına +2, en çok +14)', 'Farm Lv ' + (L.farm || 0) + ' (+2 per lv, max +14)'), ciftlik, 'alt');
  h += sat('🗺️ ' + kkL('Fethedilen bölgeler (bölge başına +2, en çok +14)', 'Conquered regions (+2 each, max +14)'), bolge, 'alt');
  h += sat('🏰 ' + kkL('Ana bina (sv başına +1, en çok +8)', 'Town hall (+1 per lv, max +8)'), ana, 'alt');
  if (tap) h += sat('🛕 ' + kkL('Ulu Tapınak', 'Grand Temple'), tap, 'alt');
  if ((S.f || 0) <= .5) h += sat('🍞 ' + kkL('Yemek bitti', 'Out of food'), -20, 'alt');
  if ((S.a || 0) <= .5) h += sat('💧 ' + kkL('Su bitti', 'Out of water'), -20, 'alt');
  h += kdSatir(kkL('Toplam', 'Total'), '%' + hp, 'top');
  h += '<h4>' + kkL('Etkisi', 'Effect') + '</h4>';
  h += kdSatir(kkL('Bütün üretim', 'All production'), '<span class="' + (mutMul() >= 1 ? 'art' : 'eks') + '">' + kdYuzde(mutMul()) + '</span>');
  h += '<p class="kdnot">' + kkL('Mutluluk %50’de üretim değişmez; %100’de +%15, %0’da −%15. Yemek ve suyu tükenmeyecek düzeyde tut.', 'At 50% happiness production is unchanged; at 100% +15%, at 0% −15%. Keep food and water from running out.') + '</p>';
  return h;
}
function kdNufHtml() {
  if (typeof kyNufHtml === 'function') return kyNufHtml();
  const L = S.lv, pop = armyPop(), cp = popCap(), tap = wonV('tapinak');
  let h = '<div class="kdust"><span style="font-size:26px">👥</span><b>' + fmt(pop) + '</b><small>/ ' + fmt(cp) + '</small></div>';
  h += '<h4>' + kkL('Nüfus sınırı', 'Population cap') + '</h4>';
  h += kdSatir(kkL('Temel', 'Base'), '40');
  h += kdSatir('🏰 ' + kkL('Ana bina Sv ' + (L.main || 1) + ' × 25', 'Town hall Lv ' + (L.main || 1) + ' × 25'), '+' + fmt((L.main || 1) * 25), 'alt');
  h += kdSatir('🌾 ' + kkL('Çiftlik Sv ' + (L.farm || 0) + ' × 20', 'Farm Lv ' + (L.farm || 0) + ' × 20'), '+' + fmt((L.farm || 0) * 20), 'alt');
  h += kdSatir('💧 ' + kkL('Kuyu Sv ' + (L.well || 0) + ' × 12', 'Well Lv ' + (L.well || 0) + ' × 12'), '+' + fmt((L.well || 0) * 12), 'alt');
  if (tap) h += kdSatir('🛕 ' + kkL('Ulu Tapınak', 'Grand Temple'), '+' + fmt(tap), 'alt');
  h += kdSatir(kkL('Sınır', 'Cap'), fmt(cp), 'top');
  h += '<h4>' + kkL('Nüfusun (köydeki ordu)', 'Your population (army at home)') + '</h4>';
  Object.keys(U).forEach(function (k) { const n = S.ar[k] || 0; if (n) h += kdSatir((typeof birimIk === 'function' ? birimIk(k) : '') + kkT(U[k].n), fmt(n), 'alt'); });
  if (S.ar.sc) h += kdSatir('🔭 ' + kkL('Kâşif', 'Scouts'), fmt(S.ar.sc), 'alt');
  h += kdSatir(kkL('Toplam', 'Total'), '<span class="' + (pop > cp ? 'eks' : 'art') + '">' + fmt(pop) + '</span>', 'top');
  h += '<p class="kdnot">' + (pop > cp ? kkL('Kalabalık: sınırı aşan her asker mutluluğu düşürür (en çok −25). Ana binayı, Çiftliği ya da Kuyuyu yükselt.', 'Overcrowded: soldiers over the cap lower happiness (up to −25). Upgrade the Town hall, Farm or Well.') : kkL('Sınırı aşmadıkça sorun yok. Seferdeki ve revirdeki askerler sayılmaz. Sınırı Ana bina, Çiftlik, Kuyu ve Ulu Tapınak büyütür.', 'No problem while under the cap. Soldiers on a march or in the infirmary do not count. The Town hall, Farm, Well and Grand Temple raise the cap.')) + '</p>';
  return h;
}
function kdHtml(r) {
  if (r === 'mut') return kdMutHtml();
  if (r === 'nuf') return kdNufHtml();
  const d = KD[r], L = S.lv, c = cap(L), p = prod(L), u = upk();
  const ad = kkL(d.ad[0], d.ad[1]), mik = r === 'g' ? S.g : S[r];
  let h = '<div class="kdust"><i class="ic ' + r + '"></i><b class="kdsay" data-yamasiz="1"></b>' + (r !== 'g' ? '<small>/ ' + fmt(c) + '</small>' : '') + '</div>';
  if (r === 'g') {
    const tr = tb('g'), sr = tb('g') * ((typeof kkBolgeAltinCarp === 'function' ? kkBolgeAltinCarp() : 1) - 1), bank = 0; // 17.261: hazine faizi kalktı, bölge bonusu en çok +%50
    h += '<h4>' + kkL('Saniyelik gelir', 'Income per second') + '</h4>';
    h += tr ? kdSatir('🗺️ ' + kkL('Fethedilen bölgeler', 'Conquered regions'), '+' + fmtR(tr) + ' /' + kkL('sn', 's')) : kdSatir('🗺️ ' + kkL('Fethedilen bölgeler', 'Conquered regions'), kkL('altın bölgesi yok', 'no gold region'), 'sol');
    if (sr) h += kdSatir('🏛️ ' + kkL('Araştırma ve harika bonusu (en çok +%50)', 'Research and wonder bonus (max +50%)'), '+' + fmtR(sr) + ' /' + kkL('sn', 's'));
    h += kdSatir(kkL('Toplam', 'Total'), '+' + fmtR(tr + sr) + ' /' + kkL('sn', 's'), 'top');
    if (bank) h += kdSatir('🏦 ' + kkL('Hazine faizi (hazinede ' + fmt(Math.floor(S.bank.g)) + ')', 'Treasury interest (' + fmt(Math.floor(S.bank.g)) + ' deposited)'), '+' + fmt(Math.round(bank)) + ' /' + kkL('saat', 'h'));
    h += '<h4>' + kkL('Diğer altın kaynakları', 'Other gold sources') + '</h4><p class="kdnot">' + kkL('Savaş ganimeti, görev ve günlük görev ödülleri, günlük çark, kervan baskınları, tüccarda satış, arena zaferleri, etkinlikler ve sandıklar.', 'Battle loot, quest and daily quest rewards, the daily wheel, caravan raids, selling at the merchant, arena wins, events and crates.') + '</p>';
    return h;
  }
  const bL = L[d.bina] || 0, temel = bL ? d.k * bL * kkUs(1.12, Math.max(bL - 1, 0)) : 0;
  const C = kdCarpanlar(r); let carp = 1; C.forEach(function (x) { carp *= x[1]; });
  const terr = tb(r), brut = p[r];
  h += '<h4>' + kkL('Üretim', 'Production') + '</h4>';
  h += kdSatir((typeof binaResim === 'function' ? binaResim(d.bina, 'kdb') : '') + kkT(D[d.bina].n) + ' ' + kkL('Sv ', 'Lv ') + bL, bL ? fmtR(temel) + ' /' + kkL('sn', 's') : kkL('kurulmadı', 'not built'));
  C.forEach(function (x) { h += kdSatir(x[0], '<span class="' + (x[1] >= 1 ? 'art' : 'eks') + '">' + kdYuzde(x[1]) + '</span>', 'alt'); });
  if (C.length) h += kdSatir(kkL('Çarpanlarla', 'With bonuses'), fmtR(temel * carp) + ' /' + kkL('sn', 's') + ' <small>×' + carp.toFixed(2).replace('.', kkL(',', '.')) + '</small>');
  if (terr) h += kdSatir('🗺️ ' + kkL('Fethedilen bölgeler', 'Conquered regions'), '+' + fmtR(terr) + ' /' + kkL('sn', 's'));
  let net = brut;
  if (r === 'f' || r === 'a') {
    const top = u[r]; net = brut - top;
    if (top > 0) {
      h += '<h4>' + kkL('Ordunun tüketimi', 'Army upkeep') + '</h4>';
      let e = 1; try { e = sm('eat'); } catch (x) { }
      Object.keys(U).forEach(function (k) { const n = S.ar[k] || 0; if (!n) return; const v = n / (typeof KK_OLC !== 'undefined' ? KK_OLC : 1) * U[k][r] * e; /* 17.293 */ h += kdSatir((typeof birimIk === 'function' ? birimIk(k) : '') + fmt(n) + ' ' + kkT(U[k].n), '−' + fmtR(v) + ' /' + kkL('sn', 's'), 'alt'); });
      const sc = S.ar.sc || 0; if (sc) h += kdSatir('🔭 ' + fmt(sc) + ' ' + kkL('kâşif', 'scouts'), '−' + fmtR(sc * (r === 'f' ? .005 : .00375) * e) + ' /' + kkL('sn', 's'), 'alt');
      if (Math.abs(e - 1) > 1e-6) h += kdSatir(kkL('Mevsim etkisi (yukarıdakilere dahil)', 'Season effect (included above)'), '<span class="eks">' + kdYuzde(e) + '</span>', 'alt');
      h += kdSatir(kkL('Toplam tüketim', 'Total upkeep'), '−' + fmtR(top) + ' /' + kkL('sn', 's'));
      h += '<p class="kdnot kkDet">' + kkL('Seferdeki ve revirdeki askerler tüketmez.', 'Soldiers on a march or in the infirmary do not eat.') + '</p>';
    }
  }
  h += kdSatir(kkL('Net', 'Net'), '<span class="' + (net < 0 ? 'eks' : 'art') + '">' + fmtS(net) + ' /' + kkL('sn', 's') + '</span>', 'top');
  // depo durumu
  const mk = S[r] || 0;
  h += '<h4>' + kkL('Depo', 'Storage') + '</h4>';
  if (mk >= c - .5) h += '<p class="kdnot">' + (mk > c + .5 ? kkL('Depo dolu: sınırın üstündeki ' + fmt(Math.floor(mk - c)) + ' korunur ama üretim durur. Depoyu yükselt ya da harca.', 'Storage full: the extra ' + fmt(Math.floor(mk - c)) + ' is kept but production stops. Upgrade storage or spend.') : kkL('Depo dolu, üretim durdu.', 'Storage is full, production has stopped.')) + '</p>';
  else if (net > 0) h += '<p class="kdnot">' + kkL('Dolmasına ', 'Full in ') + (typeof tm === 'function' ? tm((c - mk) / net) : Math.round((c - mk) / net) + ' sn') + '.</p>';
  else if (net < 0 && mk > 0) h += '<p class="kdnot kdu">' + kkL('Bu hızla ' + (typeof tm === 'function' ? tm(mk / -net) : Math.round(mk / -net) + ' sn') + ' sonra bitecek. Bitince yeni asker eğitilemez; ' + kkT(D[d.bina].n) + '’yi yükselt.', 'At this rate it runs out in ' + (typeof tm === 'function' ? tm(mk / -net) : Math.round(mk / -net) + ' s') + '. When it runs out you cannot train; upgrade the ' + kkT(D[d.bina].n) + '.') + '</p>';
  if (Math.abs(temel * carp + terr - brut) > Math.max(.01, brut * .005)) h += '<p class="kdnot kkDet"><small>' + kkL('Not: küçük yuvarlama farkları olabilir.', 'Note: small rounding differences may occur.') + '</small></p>';
  return h;
}
function kdAc(r) {
  if (!KD[r]) return; _kdR = r;
  const m = kkMAc(kkL(KD[r].ad[0], KD[r].ad[1]), '<div id="kdP">' + kdHtml(r) + '</div>');
  if (m) m.querySelector('.kkmk').classList.add('kdmk');
  kdSayac();
}
function kdCiz() { const p = $('kdP'); if (!p || !_kdR) return; const m = $('kkM'); if (!m || m.classList.contains('hide')) { _kdR = null; return; } const h = kdHtml(_kdR); if (p._h !== h) { kkYaz(p, h); } kdSayac(); }
// büyük sayı makaralı sayaç gibi döner (yalnız bu pencerede)
function kdSayac() { const p = $('kdP'), b = p && p.querySelector('.kdsay'); if (!b || !_kdR) return; const v = fmt(Math.floor((_kdR === 'g' ? S.g : S[_kdR]) || 0)); if (typeof kkOdo === 'function') kkOdo(b, v); else b.textContent = v; }
function kdInit() {
  const st = document.createElement('style');
  st.textContent = '.res .chip{cursor:pointer}.res .chip:active{transform:scale(.97)}' +
    '.kdust{display:flex;align-items:baseline;gap:8px;margin:0 0 6px}.kdust b{font-size:22px}.kdust small{color:var(--mute)}.kdust .ic{width:26px!important;height:26px!important;vertical-align:-5px}' +
    '#kdP h4{margin:12px 0 4px;font-size:13px;letter-spacing:.03em;text-transform:uppercase;color:var(--mute)}' +
    '.kdr{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:5px 0;border-top:1px solid var(--line);font-size:14px}.kdr>span{display:flex;align-items:center;gap:6px;min-width:0}.kdr>b{white-space:nowrap;font-variant-numeric:tabular-nums}.kdr.alt{font-size:13px;padding:3px 0 3px 10px;border-top-style:dashed}.kdr.alt>span{color:var(--mute)}.kdr.top{border-top:2px solid var(--line);font-size:15px}.kdr.sol>b{color:var(--mute);font-weight:600}' +
    '.kdr small{color:var(--mute);font-weight:600}.kdr .art{color:#4E9A5A}.kdr .eks{color:var(--lack)}.kdb{width:28px;height:28px;border-radius:6px;object-fit:cover}.kdnot{margin:4px 0 0;color:var(--mute);font-size:12.5px;line-height:1.45}.kdnot.kdu{color:var(--lack);font-weight:700}';
  document.head.appendChild(st);
  const res = document.querySelector('.res');
  if (res && !res._kd) {
    res._kd = 1;
    res.addEventListener('click', function (e) { const ch = e.target.closest('.chip'); if (!ch) return; if (ch.id === 'chh') return kdAc('mut'); if (ch.id === 'chp' || ch.id === 'chor' || ch.id === 'chke') return kdAc('nuf'); const i = ch.querySelector('i.ic'); if (!i) return; const r = ['w', 's', 'f', 'a', 'g', 'i'].find(function (k) { return i.classList.contains(k); }); if (r) kdAc(r); });
  }
  setInterval(function () { try { kdCiz(); } catch (e) { } }, 1000);
}
