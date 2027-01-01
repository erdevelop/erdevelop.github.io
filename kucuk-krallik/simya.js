/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Simya atölyesi / kulesi (17.13, 17.167: Sv 20, büyüler)
   Kasaba çağından. 17.192: Binalar listesinde kendi kartı (#c-simya) ve penceresi (simAc); önceden Çanta sekmesindeydi.
   · Tarifler seviyeyle açılır: şifa iksiri (1), enerji iksiri (2), bereket tılsımı (4), savaş borusu (6),
     yağma haritası (8), 1 saatlik hızlandırma (10). Ürün çantaya gelir.
   · Bir kazan; Sv 5'te ikinci kazan. Her atölye seviyesi demleme süresini %4 kısaltır. Bedel çağla artar.
   · 17.167: en üst seviye 20, Sv 12'de üçüncü kazan. "Büyüler" sekmesi: büyü anında etki eder (S.kbuf geçici
     etkileri ya da kalkan), her büyünün kendi bekleme süresi var (S.sim.b = {id: hazır olduğu an}).
   · 17.171: "⚔️ Savaş" sekmesi savaş büyüleri (savasbuyu.js); kazanda 'svb:<id>' girdisi stoğa (S.sim.sv) gider.
   Durum: S.sim = { lv, up: bitiş | 0, k: [{id, t1}], b: {}, sv: {}, sec, us: bulmaca ustalığı (bulmaca.js) }. Yalnızca tanımlar; simInit icerikInit içinden çağrılır. */

const SIM_TARIF = [
  { id: 'sifa', lv: 1, c: { f: 300, a: 300, g: 25 }, dk: 30 },
  { id: 'enerji', lv: 2, c: { f: 250, a: 500, g: 35 }, dk: 45 },
  { id: 'bereket', lv: 4, c: { w: 700, s: 700, g: 70 }, dk: 120 },
  { id: 'boru', lv: 6, c: { i: 350, f: 350, g: 100 }, dk: 120 },
  { id: 'yagma', lv: 8, c: { w: 500, i: 250, g: 130 }, dk: 120 },
  { id: 'hz60', lv: 10, c: { i: 300, s: 300, g: 250 }, dk: 180 }
];
// 17.167 büyüler: e = [[S.kbuf anahtarı, çarpan], ...] ya da kalkan (dk); dk = etki süresi, bek = bekleme (dk)
const SIM_BUYU = [
  { id: 'hasat', lv: 3, i: '🌾', n: ['Hasat büyüsü', 'Harvest spell'], e: [['f', 1.4], ['a', 1.4]], dk: 120, bek: 480, c: { w: 600, g: 30 } },
  { id: 'usta', lv: 5, i: '🔨', n: ['Usta eli', 'Master\'s hand'], e: [['insa', .85]], dk: 60, bek: 720, c: { s: 800, g: 50 } },
  { id: 'bilge', lv: 7, i: '📜', n: ['Bilge ışığı', 'Sage\'s light'], e: [['aras', .85]], dk: 60, bek: 720, c: { i: 400, g: 60 } },
  { id: 'demir', lv: 9, i: '🛡️', n: ['Demir deri', 'Iron skin'], e: [['guc', 1.1]], dk: 120, bek: 720, c: { i: 600, g: 70 } },
  { id: 'talim', lv: 11, i: '🏹', n: ['Talim rüzgârı', 'Drill wind'], e: [['egit', .8]], dk: 120, bek: 720, c: { f: 1000, g: 70 } },
  { id: 'servet', lv: 13, i: '💰', n: ['Altın yağmuru', 'Golden rain'], e: [['loot', 1.25]], dk: 120, bek: 720, c: { w: 1000, g: 80 } },
  { id: 'kubbe', lv: 15, i: '🔮', n: ['Koruma kubbesi', 'Warding dome'], kalkan: 240, dk: 240, bek: 1440, c: { s: 1500, g: 120 } },
  { id: 'ejder', lv: 17, i: '🐉', n: ['Ejder ateşi', 'Dragon fire'], e: [['guc', 1.2], ['loot', 1.2]], dk: 60, bek: 1440, c: { i: 1200, g: 120 } },
  { id: 'kutsama', lv: 20, i: '👑', n: ['Krallık kutsaması', 'Kingdom blessing'], e: [['uretim', 1.3], ['insa', .9], ['egit', .9]], dk: 240, bek: 2880, c: { w: 2000, s: 2000, g: 200 } }
];
const SIM_CAG = 2, SIM_MAX = 20;
function sim() { if (!S.sim || typeof S.sim !== 'object') S.sim = { lv: 0, up: 0, k: [] }; if (!Array.isArray(S.sim.k)) S.sim.k = []; if (!S.sim.b || typeof S.sim.b !== 'object') S.sim.b = {}; return S.sim; }
function simAcik() { try { return stg(S.lv) >= SIM_CAG; } catch (e) { return false; } }
function simCarp() { return typeof kkAskBedel === 'function' ? kkAskBedel() : 1; }
// 17.259: süsler gibi üretime bağlı (Erdal seçti): kule Sv L en az 10·(L+1) dk, tarif 5+Sv dk üretim; altın eski hesap
function simUpBedel(lv) { const m = Math.pow(1.6, Math.min(lv, 10)) * Math.pow(1.3, Math.max(0, lv - 10)) * simCarp(), o = { w: Math.round(300 * m), s: Math.round(350 * m), i: Math.round(80 * m), g: Math.round(30 * m) }; if (typeof kkUretBedel === 'function') { const u = kkUretBedel({ w: 300 * m / simCarp(), s: 350 * m / simCarp(), i: 80 * m / simCarp() }, 10 * (lv + 1)); ['w', 's', 'i'].forEach(function (r) { o[r] = Math.max(o[r], u[r]); }); } return o; }
function simUpSure(lv) { return Math.round(240 * Math.pow(lv + 1, 1.4) * (typeof kkSureCarp === 'function' ? kkSureCarp('insa') : 1)); }
function simBedel(T) { const m = simCarp(), o = {}; for (const r in T.c) o[r] = Math.round(T.c[r] * m); if (typeof kkUretBedel === 'function') { const u = kkUretBedel(T.c, 5 + T.lv); for (const r in o) if (r !== 'g') o[r] = Math.max(o[r], u[r]); } return o; }
function simSure(T) { return Math.round(T.dk * 60 * (1 - .04 * Math.max(0, sim().lv - 1)) * (typeof arsByAz === 'function' ? arsByAz('rDemle') : 1)); }
function simKazan() { const l = sim().lv; return l >= 12 ? 3 : l >= 5 ? 2 : 1; }
function simYeter(c) { for (const r in c) if ((S[r] || 0) < c[r]) return false; return true; }
function simBedelYaz(c) { return Object.keys(c).map(function (r) { return '<i class="ic ' + r + '"></i> ' + fmt(c[r]); }).join(' · '); }
function simYukselt() {
  const M = sim(); if (!simAcik() || M.up) return; if (M.lv >= SIM_MAX) return toast(kkL('Kule en üst seviyede', 'The tower is at max level'));
  const c = simUpBedel(M.lv); if (!simYeter(c)) return toast(kkL('Kaynak yetmiyor', 'Not enough resources'));
  for (const r in c) S[r] -= c[r]; M.up = Date.now() + simUpSure(M.lv) * 1000;
  toast('⚗️ ' + kkL('Simya kulesi Sv ' + (M.lv + 1) + ' yapılıyor', 'Alchemy tower Lv ' + (M.lv + 1) + ' under way') + ' · ' + tm(simUpSure(M.lv)));
  if (typeof sfx === 'function') sfx('tap'); save(); render(); simCiz(true);
}
// 17.379: önce bulmaca (bulmaca.js), çözülünce od = ödül (true: süre −%20) ile yeniden çağrılır
function simDemle(id, od) {
  const M = sim(), T = SIM_TARIF.find(function (x) { return x.id === id; }); if (!T || M.lv < T.lv) return;
  if (M.k.length >= simKazan()) return toast(kkL('Kazanlar dolu', 'All cauldrons are busy'));
  const c = simBedel(T); if (!simYeter(c)) return toast(kkL('Kaynak yetmiyor', 'Not enough resources'));
  if (od === undefined && typeof bmAc === 'function') return bmAc(id, function (o) { simDemle(id, o); });
  const sn = Math.round(simSure(T) * (od ? 1 - BM_ODUL : 1));
  for (const r in c) S[r] -= c[r]; M.k.push({ id: id, t1: Date.now() + sn * 1000 });
  toast('⚗️ ' + esyaAd(id) + ' · ' + tm(sn) + (od ? ' 🎁' : '')); if (typeof sfx === 'function') sfx('tap');
  save(); render(); simCiz(true);
}
// büyü: bedel çağla artar (altın daha yavaş), etki anında başlar
function simBuyuBedel(B) { const m = simCarp(), o = {}; for (const r in B.c) o[r] = Math.round(B.c[r] * (r === 'g' ? Math.sqrt(m) : m)); return simUretOlc(o, 2 + .2 * B.lv); }
/* 17.188: geç oyunda büyü bedeli üretime göre: Krallık çağından her kaynak en az "dk dakikalık üretim" (Krallık'ta yarısı),
   en çok deponun %30'u. Kasaba ve Şehir çağında eski bedel aynen kalır. Altın değişmez. Simya büyüleri 2,6–6 dk, savaş büyüleri 4–8 dk. */
let _simUrt = null;
function simUretOlc(o, dk) {
  try {
    const st = stg(S.lv); if (st < 4) return o;
    const now = Date.now(); if (!_simUrt || now - _simUrt.t > 3000) _simUrt = { t: now, P: prod(S.lv), C: cap(S.lv) };
    const f = st === 4 ? .5 : 1, P = _simUrt.P, C = _simUrt.C;
    for (const r in o) if (r !== 'g' && P[r] > 0) o[r] = Math.max(o[r], Math.round(Math.min(C * .3, P[r] * 60 * dk * f) / 100) * 100);
  } catch (e) { }
  return o;
}
function simBuyuMetin(B) {
  if (B.kalkan) return kkL(Math.round(B.kalkan / 60) + ' sa baskın gelmez', 'no raids for ' + Math.round(B.kalkan / 60) + ' h');
  return B.e.map(function (x) { return typeof kkBufMetin === 'function' ? kkBufMetin(x[0], x[1]) : x[0]; }).join(', ') + ' · ' + (B.dk >= 60 ? kkL(B.dk / 60 + ' sa', B.dk / 60 + ' h') : B.dk + kkL(' dk', ' min'));
}
function simBuyu(id, od) {
  const M = sim(), B = SIM_BUYU.find(function (x) { return x.id === id; }); if (!B || M.lv < B.lv) return;
  const now = Date.now(); if ((M.b[id] || 0) > now) return toast(kkL('Büyü henüz hazır değil', 'The spell is not ready yet'));
  const c = simBuyuBedel(B); if (!simYeter(c)) return toast(kkL('Kaynak yetmiyor', 'Not enough resources'));
  if (od === undefined && typeof bmAc === 'function') return bmAc('by:' + id, function (o) { simBuyu(id, o); });
  const uz = od ? 1 + BM_ODUL : 1; // 17.379 bulmaca ödülü: etki %20 uzun
  for (const r in c) S[r] -= c[r];
  if (B.kalkan) { S.kalkan = Math.max(now, S.kalkan || 0) + Math.round(B.kalkan * uz * 60000); if (S.draid) S.draid = null; S.raidT = Math.max(S.raidT || 0, S.kalkan); }
  else B.e.forEach(function (x) { kkBufEkle(x[0], x[1], Math.round(B.dk * uz * (1 + (typeof arsBy === 'function' ? arsBy('rUzun') : 0))), [B.i, B.n[0], B.n[1]]); }); // 17.180 Uzun büyü
  M.b[id] = now + Math.round(B.bek * 60000 * (typeof arsByAz === 'function' ? arsByAz('rCember') : 1)); // Büyü çemberi
  toast(B.i + ' ' + kkL(B.n[0], B.n[1]) + ': ' + simBuyuMetin(B) + (od ? ' · 🎁 ' + kkL('%20 uzun', '20% longer') : '')); if (typeof sfx === 'function') sfx('tap');
  try { S.st = S.st || {}; S.st.buyu = (S.st.buyu || 0) + 1; } catch (e) { }
  save(); render(); simCiz(true);
}
function simTick() {
  if (typeof S === 'undefined' || !S || !S.sim) return; const M = S.sim, now = Date.now(); let deg = false;
  if (M.up && now >= M.up) { M.up = 0; M.lv++; deg = true; try { bitti.push('⚗️ ' + kkL('Simya kulesi Sv ' + M.lv + ' hazır', 'Alchemy tower Lv ' + M.lv + ' ready')); } catch (e) { } }
  const kal = []; M.k.forEach(function (x) { if (now >= x.t1) { if (x.id.indexOf('svb:') === 0 && typeof svbHazir === 'function') svbHazir(x.id.slice(4)); else cantaEkle(x.id, 1, kkL('Simya kulesi', 'Alchemy tower')); deg = true; try { bitti.push('⚗️ ' + simKazanAd(x.id) + kkL(' hazır', ' ready')); } catch (e) { } } else kal.push(x); });
  M.k = kal; if (deg) { save(); simCiz(true); }
}
// 17.171: kazanda savaş büyüsü de demlenebilir ('svb:<id>')
function simKazanAd(id) { return id.indexOf('svb:') === 0 && typeof svbAd === 'function' ? svbAd(id.slice(4)) : esyaAd(id); }
function simHtml() {
  const M = sim(), now = Date.now();
  // 17.192: pencerede başlık zaten var; üstte bina resmi, seviye ve seviye çubuğu
  let h = '<div class="simUst"><img loading="lazy" class="simUi" src="' + simRes(simKademe(Math.max(1, M.lv || 0))).yol + '" alt=""><div class="simUb"><b>' + (M.lv ? kkL('Sv ', 'Lv ') + M.lv + ' / ' + SIM_MAX : kkL('Kurulmadı', 'Not built')) + '</b><div class="bdbar"><i style="width:' + Math.round(100 * (M.lv || 0) / SIM_MAX) + '%"></i></div><small>' + kkL('İksir, tılsım ve büyü demler', 'Brews potions, charms and spells') + '</small></div></div>';
  h += simDetHtml();
  if (!simAcik()) return h + '<p class="eff" style="margin:0">🔒 ' + kkL('Kasaba çağında açılır: iksir ve tılsımları kendin üret.', 'Opens in the Town age: brew your own potions and charms.') + '</p>';
  if (M.up) h += '<p class="eff" style="margin:0 0 6px">🔨 ' + kkL('Sv ' + (M.lv + 1) + ' yapılıyor · ', 'Lv ' + (M.lv + 1) + ' under way · ') + tm(Math.max(0, (M.up - now) / 1000)) + '</p>';
  else if (M.lv < SIM_MAX) { const c = simUpBedel(M.lv); h += '<div class="foot" style="gap:6px;align-items:center;margin-bottom:6px"><small style="color:var(--mute)">' + simBedelYaz(c) + ' · ' + tm(simUpSure(M.lv)) + '</small><button class="sm" data-siu="1"' + (simYeter(c) ? '' : ' disabled') + '>' + (M.lv ? kkL('Yükselt', 'Upgrade') : kkL('Kur', 'Build')) + '</button></div>'; }
  if (M.lv < 1) return h + '<p class="eff" style="margin:0"><small>' + kkL('İksirler, tılsımlar ve büyüler: kule yükseldikçe yeni tarifler ve büyüler açılır.', 'Potions, charms and spells: new recipes and spells open as the tower grows.') + '</small></p>';
  h += '<div class="simsk"><button class="sm' + (_simSek === 0 ? ' on' : '') + '" data-ssk="0">🧪 ' + kkL('İksirler', 'Potions') + '</button><button class="sm' + (_simSek === 1 ? ' on' : '') + '" data-ssk="1">✨ ' + kkL('Büyüler', 'Spells') + '</button>' + (typeof svbHtml === 'function' ? '<button class="sm' + (_simSek === 2 ? ' on' : '') + '" data-ssk="2">⚔️ ' + kkL('Savaş', 'Battle') + '</button>' : '') + '</div>';
  if (_simSek === 2 && typeof svbHtml === 'function') return h + svbHtml();
  if (_simSek) return h + simBuyuHtml();
  h += '<p class="eff" style="margin:0 0 4px">' + kartIk('kazan', '🫕') + ' ' + kkL('Kazan ', 'Cauldrons ') + M.k.length + ' / ' + simKazan() + (M.k.length ? ': ' + M.k.map(function (x) { return simKazanAd(x.id) + ' ' + tm(Math.max(0, (x.t1 - now) / 1000)); }).join(' · ') : '') + '</p>';
  const dolu = M.k.length >= simKazan();
  h += '<div class="siml">' + SIM_TARIF.map(function (T) {
    const ac = M.lv >= T.lv, c = simBedel(T), E = ESYA[T.id] || { i: '?', n: [T.id, T.id] };
    return '<div class="simr' + (ac ? '' : ' kap') + '"><span class="simi">' + (esyaIk(T.id) || E.i) + '</span><span class="simm"><b>' + kkL(E.n[0], E.n[1]) + '</b><small>' + (ac ? simBedelYaz(c) + ' · ' + tm(simSure(T)) + (typeof bmRoz === 'function' ? bmRoz(T.id) : '') : kkL('Kule Sv ' + T.lv + ' gerekir', 'Needs tower Lv ' + T.lv)) + '</small></span>' + (ac ? '<button class="sm" data-sid="' + T.id + '"' + (dolu || !simYeter(c) ? ' disabled' : '') + '>' + kkL('Demle', 'Brew') + '</button>' : '<span>🔒</span>') + '</div>';
  }).join('') + '</div>';
  return h;
}
let _simSek = 0;
/* 17.177: kale şehrinde Simya kulesi. Yer resim koordinatında (dünya = /2), genişlik öbür binalar gibi 72.
   Görünüm seviyeyle değişir: simya-1 (Sv 1–6), simya-2 (7–13), simya-3 (14–20); oran = resimde taban ortasının yüksekliği.
   Kule kurulunca (ya da ilk kuruluşu sürerken) görünür; dokununca kulenin penceresi açılır (17.192). */
const SIM_ARSA = [330, 930], SIM_EN = 72, SIM_RES = [null, { o: .707, hw: .92 }, { o: .76, hw: 1.066 }, { o: .763, hw: 1.123 }];
function simRes(kd) { return (typeof bnOzel === 'function' && bnOzel('simya-' + kd)) || { yol: 'kucuk-krallik/sahne/simya-' + kd + '.webp?v=1', o: SIM_RES[kd].o, hw: SIM_RES[kd].hw }; } // 17.413: halka göre
function simKademe(lv) { return lv >= 14 ? 3 : lv >= 7 ? 2 : 1; }
function simSahne() {
  const sv = document.querySelector('svg.scene.kkkoy'); if (!sv || typeof S === 'undefined' || !S) return;
  const M = S.sim || {}, var_ = (M.lv || 0) >= 1 || !!M.up; let g = sv.querySelector('g.kiSim');
  if (!var_) { if (g) g.remove(); return; }
  const kd = simKademe(Math.max(1, M.lv || 0)), R = simRes(kd), w = SIM_EN, h = w * R.hw, x = SIM_ARSA[0] / 2, y = SIM_ARSA[1] / 2;
  if (!g) {
    g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', 'kiSim'); g.setAttribute('transform', 'translate(' + x + ' ' + y + ')');
    g.innerHTML = '<ellipse class="kkgol" cx="' + (w * .05).toFixed(1) + '" cy="' + (-w * .07).toFixed(1) + '" rx="' + (w * .44).toFixed(1) + '" ry="' + (w * .13).toFixed(1) + '" filter="url(#kkGolF)"/><image class="kkres kiYeni kiSimR" preserveAspectRatio="none"/><g class="kiSimZ"><circle r="7.4"/><text y=".35" text-anchor="middle" dominant-baseline="middle"></text></g>';
  }
  const im = g.querySelector('.kiSimR'), yol = R.yol;
  if (im.getAttribute('href') !== yol) { im.setAttribute('href', yol); im.setAttribute('x', -w / 2); im.setAttribute('y', (-h * R.o).toFixed(1)); im.setAttribute('width', w); im.setAttribute('height', h.toFixed(1)); }
  const z = g.querySelector('.kiSimZ'); z.classList.add('kzRz'); z.setAttribute('data-rx', (w * .36).toFixed(1)); z.setAttribute('data-ry', (-w * .04).toFixed(1));
  const tx = (M.lv || 0) + (M.up ? '↑' : ''); if (z.lastChild.textContent !== tx) z.lastChild.textContent = tx;
  // 17.232: yakınlaşınca ad etiketi ve sabit boy rozet (koy.js kzEtiket)
  g.setAttribute('data-kzad', kkL('Simya kulesi', 'Alchemy tower')); if (typeof kzEtiket === 'function') kzEtiket(g);
  // derinlik: tabanı daha aşağıda olan ilk binanın önüne
  let hedef = null, en = 1e9;
  if (typeof KI_ARSA !== 'undefined') for (const k in KI_ARSA) { const b = document.getElementById('g-' + k), by = KI_ARSA[k][1] / 2; if (b && b.parentNode === sv && by > y && by < en) { en = by; hedef = b; } }
  if (!hedef) hedef = document.getElementById('kksus') || document.getElementById('kkhalk') || document.getElementById('fx') || null;
  if (g.parentNode !== sv || g.nextElementSibling !== hedef) sv.insertBefore(g, hedef && hedef.parentNode === sv ? hedef : null);
}
/* 17.192: Simya kulesi artık öbür binalar gibi Binalar listesinde kendi kartıyla durur (#c-simya) ve kendi penceresinde açılır.
   Önceden Çanta sekmesinde bir bölümdü: kule ana betikteki bina tablosunda (D) değil, kendi durumuyla (S.sim) çalıştığı için
   bina listesine hiç girmemişti. Pencere genel pencere (#kkM): kısa görünüm iş içindir, ⓘ Detay seviye bilgilerini açar. */
function simAc() {
  if (typeof kkMAc !== 'function') return;
  kkMAc(kartIk('simya', '⚗️') + ' ' + kkL('Simya kulesi', 'Alchemy tower'), '<div id="simv" class="simP"></div>', function (e, b) { if (b) simTik(b); });
  simCiz(true); if (typeof kkMDetDugme === 'function') kkMDetDugme();
  try { if (typeof sfx === 'function') sfx('tap'); } catch (e) { }
}
function simTik(b) {
  if (b.disabled) return;
  if (b.dataset.siu) simYukselt(); else if (b.dataset.sid) simDemle(b.dataset.sid); else if (b.dataset.sbu) simBuyu(b.dataset.sbu); else if (b.dataset.svd && typeof svbDemle === 'function') svbDemle(b.dataset.svd); else if (b.dataset.svs && typeof svbSec === 'function') svbSec(b.dataset.svs); else if (b.dataset.ssk) { _simSek = +b.dataset.ssk; simCiz(true); }
}
function simPenAcik() { const m = $('kkM'); return !!(m && !m.classList.contains('hide') && m.querySelector('#simv')); }
// Detay: seviye, hız, kazanlar ve sonraki seviyelerde açılanlar
function simDetHtml() {
  const M = sim(), lv = M.lv || 0, sat = function (a, b) { return '<div class="bdr"><span>' + a + '</span><b>' + b + '</b></div>'; };
  let h = '<div class="kkDet simDet"><div class="bdt">';
  h += sat(kkL('Seviye', 'Level'), lv + ' / ' + SIM_MAX);
  h += sat(kkL('Demleme süresi', 'Brewing time'), lv > 1 ? '−%' + 4 * (lv - 1) : '—');
  h += sat(kkL('Kazan', 'Cauldrons'), simKazan() + (lv < 12 ? ' <small>(' + kkL(lv < 5 ? 'Sv 5’te 2, Sv 12’de 3' : 'Sv 12’de 3', lv < 5 ? '2 at Lv 5, 3 at Lv 12' : '3 at Lv 12') + ')</small>' : ''));
  const L = [];
  SIM_TARIF.forEach(function (T) { if (T.lv > lv) L.push([T.lv, esyaAd(T.id)]); });
  SIM_BUYU.forEach(function (B) { if (B.lv > lv) L.push([B.lv, B.i + ' ' + kkL(B.n[0], B.n[1])]); });
  if (typeof SVB !== 'undefined') SVB.forEach(function (B) { if (B.lv > lv) L.push([B.lv, B.i + ' ' + kkL(B.n[0], B.n[1])]); });
  if (lv < 10) L.push([10, '🧙 ' + kkL('Büyücü salonu', 'Mage hall')]);
  L.sort(function (a, b) { return a[0] - b[0]; });
  if (L.length) { const n = L[0][0]; h += sat(kkL('Sv ' + kkDe(n) + ' açılır', 'Opens at Lv ' + n), L.filter(function (x) { return x[0] === n; }).map(function (x) { return x[1]; }).join(', ')); if (L.some(function (x) { return x[0] > n; })) h += sat(kkL('Sonra', 'Later'), L.filter(function (x) { return x[0] > n; }).slice(0, 4).map(function (x) { return kkL('Sv ', 'Lv ') + x[0] + ' ' + x[1]; }).join(' · ')); }
  else h += sat(kkL('Açılacak', 'To unlock'), kkL('Hepsi açık', 'All open'));
  h += sat(kkL('Şehirdeki yeri', 'In the city'), kkL('Sol alt sur dibi (Sv 7 ve 14’te büyür)', 'Lower-left wall (grows at Lv 7 and 14)'));
  return h + '</div></div>';
}
// Binalar listesindeki kısa kart
function simKartHtml() {
  const M = sim(), now = Date.now(), lv = M.lv || 0;
  let ef, ust = '', dug;
  if (M.up) { ef = '🔨 ' + kkL('Sv ' + (lv + 1) + ' yapılıyor', 'Lv ' + (lv + 1) + ' under way'); ust = tm(Math.max(0, (M.up - now) / 1000)); dug = '<button data-simk="1" class="sm g">' + kkL('Aç', 'Open') + '</button>'; }
  else {
    ef = !lv ? kkL('İksir, tılsım ve büyüleri kendin demle', 'Brew your own potions, charms and spells') : M.k.length ? '🫕 ' + M.k.length + '/' + simKazan() + ': ' + M.k.map(function (x) { return simKazanAd(x.id) + ' ' + tm(Math.max(0, (x.t1 - now) / 1000)); }).join(' · ') : '🫕 ' + kkL('Kazan boş: bir iksir demle', 'Cauldron free: brew something');
    if (lv >= SIM_MAX) { ust = kkL('En üst seviye', 'Max level'); dug = '<button data-simk="1" class="sm g">' + kkL('Aç', 'Open') + '</button>'; }
    else { const c = simUpBedel(lv); ust = simBedelYaz(c) + ' · ' + tm(simUpSure(lv)); dug = '<button data-siu="1"' + (simYeter(c) ? '' : ' disabled') + '>' + (lv ? kkL('Yükselt', 'Upgrade') : kkL('Kur', 'Build')) + '</button>'; }
  }
  return '<img class="bimg" src="' + simRes(simKademe(Math.max(1, lv))).yol + '" alt="" loading="lazy" decoding="async"><div class="top"><h3>' + kkL('Simya kulesi', 'Alchemy tower') + '</h3><span class="lv">' + (lv ? kkL('Sv ', 'Lv ') + lv : kkL('kurulmadı', 'not built')) + (M.up ? ' ↑' : '') + '</span></div><p class="eff">' + ef + '</p><div class="foot"><span class="cost">' + ust + '</span><span class="btns">' + dug + '</span></div>' +
    '<span class="bkD' + (M.up ? ' vur' : '') + '">' + (M.up ? '🔨 ' + ust : M.k.length ? '🫕 ' + M.k.length + '/' + simKazan() : lv >= SIM_MAX ? kkL('Kazan boş', 'Cauldron free') : '⏱ ' + tm(simUpSure(lv))) + '</span>'; // 17.387 üçlü kutunun durum satırı
}
function simKartCiz() {
  let a = $('c-simya');
  if (!a) {
    const L = $('list'); if (!L) return;
    a = document.createElement('article'); a.className = 'card bres'; a.id = 'c-simya'; L.appendChild(a);
    a.addEventListener('click', function (e) {
      e.stopPropagation(); // #list'in bina düğmesi dinleyicisine gitmesin
      const b = e.target.closest('button'); if (b) { if (b.disabled) return; if (b.dataset.simk) return simAc(); return simTik(b); }
      simAc();
    });
  }
  const gizle = !simAcik() && !(S.sim && S.sim.lv);
  a.classList.toggle('hide', gizle); if (gizle) return;
  const h = simKartHtml(); if (a._h !== h) { a._h = h; a.innerHTML = h; }
  a.dataset.bkd = sim().up ? 'ins' : a.querySelector('button[data-siu]:not([disabled])') ? 'ok' : '';
}
function simBuyuHtml() {
  const M = sim(), now = Date.now();
  return '<p class="eff" style="margin:0 0 4px"><small>' + kkL('Büyü anında etki eder; sonra kendi bekleme süresi dolana kadar yeniden yapılamaz. Kule yükseldikçe yeni büyüler açılır.', 'A spell takes effect at once, then must recharge. New spells open as the tower grows.') + '</small></p><div class="siml">' + SIM_BUYU.map(function (B) {
    const ac = M.lv >= B.lv, c = simBuyuBedel(B), kal = Math.max(0, ((M.b[B.id] || 0) - now) / 1000), ik = '<img class="eik" src="kucuk-krallik/esya/by-' + B.id + '.webp?v=1" alt="' + B.i + '" loading="lazy" decoding="async">';
    let alt = !ac ? kkL('Kule Sv ' + B.lv + ' gerekir', 'Needs tower Lv ' + B.lv) : simBuyuMetin(B) + '<br>' + simBedelYaz(c) + ' · ' + kkL('bekleme ', 'recharge ') + tm(B.bek * 60) + (typeof bmRoz === 'function' ? bmRoz('by:' + B.id) : '');
    const dug = !ac ? '<span>🔒</span>' : kal > 0 ? '<span class="simbk">⏳ ' + tm(kal) + '</span>' : '<button class="sm" data-sbu="' + B.id + '"' + (simYeter(c) ? '' : ' disabled') + '>' + kkL('Yap', 'Cast') + '</button>';
    return '<div class="simr' + (ac ? '' : ' kap') + '"><span class="simi">' + ik + '</span><span class="simm"><b>' + kkL(B.n[0], B.n[1]) + '</b><small>' + alt + '</small></span>' + dug + '</div>';
  }).join('') + '</div>';
}
function simCiz(zorla) {
  try { simKartCiz(); } catch (e) { }
  const el = $('simv'); if (!el) return;
  const gizle = !(function () { try { return stg(S.lv) >= SIM_CAG; } catch (e) { return false; } })() && !(S.sim && S.sim.lv);
  el.classList.toggle('hide', gizle); if (gizle) return;
  if (!zorla && !simPenAcik()) return;
  kkKartYaz('simv', simHtml(), true);
}
function simInit() {
  const st = document.createElement('style');
  st.textContent = '#simv .siml{display:grid;gap:5px}#simv .simr{display:flex;align-items:center;gap:10px;padding:6px 9px;border:1px solid var(--line);border-radius:10px}#simv .simr.kap{opacity:.55}#simv .simi{font-size:20px;flex:none}#simv .simi .eik{width:40px;height:40px;object-fit:cover;border-radius:8px;display:block}#simv .simr.kap .simi .eik{filter:grayscale(.6)}#simv p.eff .kbi{width:1.5em;height:1.5em;object-fit:contain;vertical-align:-.4em}#simv .simm{flex:1;display:flex;flex-direction:column}#simv .simm small{font-size:12px;color:var(--mute)}#simv .simsk{display:flex;gap:6px;margin:0 0 8px}#simv .simsk button{flex:1;opacity:.6}#simv .simsk button.on{opacity:1;outline:2px solid var(--gold,#d8b25a)}#simv .simbk{font-size:12px;color:var(--mute);white-space:nowrap}' +
    '#simv .simUst{display:flex;align-items:center;gap:10px;margin:0 0 8px}#simv .simUi{width:64px;height:64px;object-fit:contain;flex:none;filter:drop-shadow(0 2px 3px rgba(0,0,0,.35))}#simv .simUb{flex:1;min-width:0;display:flex;flex-direction:column}#simv .simUb small{color:var(--mute);font-size:12px}#simv .simDet{margin:0 0 8px;padding:2px 10px;border:1px solid var(--line);border-radius:10px}#simv .simDet small{color:var(--mute);font-weight:500}' +
    '#c-simya{cursor:pointer}#c-simya>.foot button{padding:6px 12px;min-height:0;font-size:13px;white-space:nowrap}' +
    'svg.scene g.kiSim{cursor:pointer;pointer-events:auto}svg.scene .kiSimZ circle{fill:#3b2a17;stroke:#e9c84a;stroke-width:1.2}svg.scene .kiSimZ text{font:800 7px Nunito,system-ui,sans-serif;fill:#fff}html.kkBaslaBek svg.scene g.kiSim{display:none}';
  document.head.appendChild(st);
  setTimeout(function () { try { simKartCiz(); } catch (e) { } }, 800);
  setInterval(function () { try { simTick(); simCiz(false); simSahne(); } catch (e) { } }, 3000);
  setInterval(function () { try { if (simPenAcik()) simCiz(true); else if (S.sim && (S.sim.up || (S.sim.k && S.sim.k.length))) simKartCiz(); } catch (e) { } }, 1000);
  setTimeout(function () { try { simSahne(); } catch (e) { } }, 1500);
  document.addEventListener('click', function (e) { const g = e.target && e.target.closest && e.target.closest('g.kiSim'); if (!g) return; e.stopPropagation(); simAc(); });
}
