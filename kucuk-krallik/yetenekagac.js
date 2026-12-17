/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Komutan yetenek ağacı (17.300, Erdal: A · Üç dallı ağaç)
   Her komutanın üç dalı vardır: birlik tipi dalı (komkTip: Piyade, Mızrakçı, Okçu, Süvari, Katapult, Büyücü ya da Genel)
   ve komutanın yeteneklerinden / Saldırı–Savunma puanından gelen iki rol dalı (Saldırı, Savunma, Akın, Kuşatma, Ganimet).
   Puan seviyeden hesaplanır, saklanmaz: Sv 2–60 her seviye 1, Sv 60 üstü her 5 seviye 1, Ruh uyanışı (☯) +5 → en çok 84.
   Bir dalı bitirmek 30 puan; üç dal 90 puan, yani hepsi dolmaz. Dalın sonundaki anahtar yetenek o dalda 25 puan ister.
   İki sayfa: ikincisi ilk uyanışla (✦1) açılır, sayfa değiştirmek ücretsiz. Sıfırlama: komutan başına ilki ücretsiz, sonra 💎.
   Etkiler oyundaki çarpanlara yeni yetenek satırı olarak eklenir (birlik vuruş/can, güç, hız, ganimet, yaralı, ağır, taktik)
   ve seviye/yıldızla ÇARPILMAZ (düz yüzde). Baş komutanın ve birlik liderinin ağacı tam, yardımcı komutanlarınki %40 sayılır.
   Kayıt: komk().k[id].ta = { s: etkin sayfa, p: [{ 'dal.i': sv }, {…}], r: yapılan sıfırlama }. Önek kya / KYA_. */

const KYA_PUAN_SV = 60, KYA_RUH = 5, KYA_ANAHTAR = 25, KYA_SIFIR_MC = 50, KYA_YARD = .4;
// düğüm yerleşimi (tüm dallarda aynı): [satır, sütun 0–2, en yüksek sv, önkoşul düğüm(ler)i]
const KYA_YER = [[0, 1, 3, []], [1, 1, 3, [0]], [2, 0, 5, [1]], [2, 1, 3, [1]], [2, 2, 5, [1]], [3, 0, 5, [2]], [3, 2, 5, [4]], [4, 1, 1, [5, 6]]];
// dal düğümleri: [simge, ad TR, ad EN, tür, sv başına oran, birlik ('*' = hepsi, '@' = dalın birliği), w|a|wa]
const KYA_TIP_DUG = [
  ['⚔️', 'Talim', 'Drill', 'birlik', .01, '@', 'w'],
  ['🛡️', 'Örme zırh', 'Mail armour', 'birlik', .01, '@', 'a'],
  ['🎯', 'Keskin vuruş', 'Keen strike', 'birlik', .008, '@', 'w'],
  ['🩹', 'Sahra sargısı', 'Field dressing', 'yarali', .01],
  ['🧱', 'Sağlam saf', 'Steady line', 'birlik', .008, '@', 'a'],
  ['🗡️', 'Usta eller', 'Skilled hands', 'birlik', .008, '@', 'w'],
  ['🪖', 'Demir miğfer', 'Iron helm', 'birlik', .008, '@', 'a'],
  ['🌟', '', '', 'birlik', .05, '@', 'wa']
];
const KYA_TIP_ANAHTAR = { inf: ['Kalkan duvarı', 'Shield wall'], spear: ['Mızrak ormanı', 'Forest of spears'], arch: ['Ok yağmuru', 'Rain of arrows'], cav: ['Yıldırım hücumu', 'Lightning charge'], cat: ['Gülle yağmuru', 'Hail of stones'], mage: ['Kadim güç', 'Ancient power'], genel: ['Büyük strateji', 'Grand strategy'] };
const KYA_ROL = {
  sal: { ic: '⚔️', ad: ['Saldırı', 'Offence'], d: [
    ['💪', 'Öfke', 'Fury', 'guc', .004], ['⚔️', 'Hücum', 'Assault', 'birlik', .006, '*', 'w'], ['🔥', 'Savaş naraları', 'War cries', 'guc', .004],
    ['♟️', 'Pusu', 'Ambush', 'taktik', .005], ['🗡️', 'Kılıç ustası', 'Blade master', 'birlik', .006, '*', 'w'], ['🐉', 'Dev avcısı', 'Giant slayer', 'agir', .01],
    ['🏹', 'Yan saldırı', 'Flank attack', 'birlik', .006, '*', 'w'], ['👑', 'Kesin zafer', 'Decisive victory', 'guc', .03]] },
  sav: { ic: '🛡️', ad: ['Savunma', 'Defence'], d: [
    ['🛡️', 'Kalkan', 'Shield', 'birlik', .006, '*', 'a'], ['🩹', 'Hekimler', 'Physicians', 'yarali', .01], ['🧱', 'Tahkimat', 'Fortification', 'birlik', .006, '*', 'a'],
    ['♟️', 'Sabır', 'Patience', 'taktik', .005], ['⛺', 'Ordugâh', 'Encampment', 'yarali', .01], ['🪖', 'Ağır zırh', 'Heavy armour', 'birlik', .006, '*', 'a'],
    ['💊', 'Şifacılar', 'Healers', 'yarali', .01], ['🏰', 'Demir irade', 'Iron will', 'birlik', .04, '*', 'a']] },
  hiz: { ic: '💨', ad: ['Akın', 'Raid'], d: [
    ['🐎', 'Hafif yük', 'Light pack', 'hiz', .01], ['💰', 'Yağma', 'Pillage', 'loot', .01], ['💨', 'Zorlu yürüyüş', 'Forced march', 'hiz', .01],
    ['♟️', 'Baskın', 'Surprise', 'taktik', .005], ['📦', 'Heybe', 'Saddlebags', 'loot', .02], ['🧭', 'Kestirme', 'Shortcut', 'hiz', .01],
    ['🪙', 'Haraç', 'Tribute', 'loot', .02], ['🌪️', 'Yıldırım akını', 'Lightning raid', 'hiz', .05]] },
  kus: { ic: '🏰', ad: ['Kuşatma', 'Siege'], d: [
    ['🐉', 'Dev avcısı', 'Giant slayer', 'agir', .01], ['🪨', 'Mancınık ustası', 'Engineer', 'birlik', .01, 'cat', 'w'], ['🔨', 'Koçbaşı', 'Battering ram', 'agir', .01],
    ['🩹', 'Siper', 'Trenches', 'yarali', .01], ['🎯', 'Nişancı', 'Marksman', 'birlik', .01, 'cat', 'w'], ['🏹', 'Kuşatma kulesi', 'Siege tower', 'agir', .02],
    ['🛡️', 'Mantelet', 'Mantlet', 'birlik', .01, 'cat', 'a'], ['💥', 'Surları yık', 'Breach the walls', 'agir', .05]] },
  gan: { ic: '💰', ad: ['Ganimet', 'Plunder'], d: [
    ['💰', 'Ganimet payı', 'Share of spoils', 'loot', .02], ['🐴', 'Yük atı', 'Pack horse', 'hiz', .01], ['📦', 'Dolu sandık', 'Full chest', 'loot', .02],
    ['🩹', 'Kervan hekimi', 'Caravan healer', 'yarali', .01], ['🪙', 'Haraççı', 'Tax collector', 'loot', .02], ['♟️', 'Pazarlık', 'Haggling', 'taktik', .004],
    ['💎', 'Hazine gözü', 'Eye for treasure', 'loot', .03], ['🏆', 'Hazine avcısı', 'Treasure hunter', 'loot', .1]] }
};
// yetenek türünden rol dalına
const KYA_TUR_ROL = { agir: 'kus', loot: 'gan', hiz: 'hiz', guc: 'sal', taktik: 'sal', birlik: 'sal', yarali: 'sav', buyu: 'sav', gor: 'hiz' };

function kyaKart(id) { try { return komk().k[id] || null; } catch (e) { return null; } }
// komutanın üç dalı: [tip, rol, rol]
function kyaDallar(def) {
  const tip = typeof komkTip === 'function' ? komkTip(def) : 'genel', L = ['t'];
  const ekle = function (r) { if (r && L.indexOf(r) < 0 && L.length < 3) L.push(r); };
  const o = (def && def.o || []).concat(typeof KOMK_Y2 !== 'undefined' && def && KOMK_Y2[def.id] ? [KOMK_Y2[def.id]] : []);
  o.forEach(function (x) { if (!(x[0] === 'birlik' && x[2] === tip)) ekle(KYA_TUR_ROL[x[0]]); });
  let st = [7, 7, 7]; try { if (typeof komkSt === 'function') st = komkSt(def); } catch (e) { }
  if (st[0] >= st[1]) { ekle('sal'); ekle('sav'); } else { ekle('sav'); ekle('sal'); }
  ['hiz', 'kus', 'gan'].forEach(ekle);
  return L.map(function (d) { return d === 't' ? 't:' + tip : d; });
}
function kyaTipBirlik(d) { return d.indexOf('t:') === 0 ? d.slice(2) : null; }
function kyaDalAd(d) { const t = kyaTipBirlik(d); if (t) { const T = typeof KOMK_TIP !== 'undefined' && KOMK_TIP[t]; return T ? kkL(T[1], T[2]) : t; } const R = KYA_ROL[d]; return R ? kkL(R.ad[0], R.ad[1]) : d; }
function kyaDalIk(d) { const t = kyaTipBirlik(d); if (t) return typeof komkTipIk === 'function' ? komkTipIk(t) : ''; return KYA_ROL[d] ? KYA_ROL[d].ic : ''; }
// dalın i. düğümü: { ic, ad, tur, v, b, w, mx }
function kyaDug(d, i) {
  const t = kyaTipBirlik(d), Y = KYA_YER[i]; let x;
  if (t) { x = KYA_TIP_DUG[i].slice(); if (i === 7) { const a = KYA_TIP_ANAHTAR[t] || KYA_TIP_ANAHTAR.genel; x[1] = a[0]; x[2] = a[1]; } if (x[5] === '@') x[5] = t === 'genel' ? '*' : t; }
  else x = KYA_ROL[d].d[i];
  return { ic: x[0], ad: kkL(x[1], x[2]), tur: x[3], v: x[4], b: x[5], w: x[6], mx: Y[2], key: i === 7 };
}
// puan: seviyeden hesaplanır
function kyaPuan(c) { if (!c) return 0; const sv = c.sv || 1; return Math.max(0, Math.min(sv, KYA_PUAN_SV) - 1) + Math.floor(Math.max(0, sv - KYA_PUAN_SV) / 5) + (c.y2 ? KYA_RUH : 0); }
function kyaVeri(c) { if (!c.ta || !Array.isArray(c.ta.p)) c.ta = { s: 0, p: [{}, {}], r: 0 }; if (!c.ta.p[1]) c.ta.p[1] = {}; return c.ta; }
function kyaSayfaAcik(c, s) { return !s || (c && (c.u || 0) >= 1); }
function kyaSayfa(c) { if (!c || !c.ta) return {}; const s = kyaSayfaAcik(c, c.ta.s) ? (c.ta.s || 0) : 0; return (c.ta.p && c.ta.p[s]) || {}; }
function kyaHarcanan(P, d) { let n = 0; for (const k in P) if (!d || k.indexOf(d + '.') === 0) n += P[k] || 0; return n; }
function kyaBos(c) { return Math.max(0, kyaPuan(c) - kyaHarcanan(kyaSayfa(c))); }
// düğüme puan verilebilir mi? boşsa verilebilir, değilse nedeni
function kyaEngel(c, d, i, P) {
  P = P || kyaSayfa(c); const D = kyaDug(d, i), sv = P[d + '.' + i] || 0;
  if (sv >= D.mx) return kkL('En yüksek seviyede', 'At max level');
  const on = KYA_YER[i][3];
  if (on.length && !on.some(function (j) { return (P[d + '.' + j] || 0) >= KYA_YER[j][2]; })) return kkL('Önce bağlı olduğu düğümü doldur', 'Fill the node above first');
  if (D.key && kyaHarcanan(P, d) < KYA_ANAHTAR) return kkL('Bu dalda ' + KYA_ANAHTAR + ' puan gerek (şimdi ' + kyaHarcanan(P, d) + ')', KYA_ANAHTAR + ' points needed in this branch (now ' + kyaHarcanan(P, d) + ')');
  if (kyaBos(c) <= 0) return kkL('Boş puan yok: komutanın seviyesini yükselt', 'No free points: level up the commander');
  return '';
}
// etkiler: [[tür, düz oran, birlik, w|a|wa]] · k: ağırlık (yardımcı komutan %40)
function kyaEtki(def, c, k) {
  if (!def || !c || !c.ta) return []; const P = kyaSayfa(c), L = [], ks = k == null ? 1 : k;
  kyaDallar(def).forEach(function (d) {
    for (let i = 0; i < KYA_YER.length; i++) {
      const sv = P[d + '.' + i] || 0; if (!sv) continue; const D = kyaDug(d, i), x = D.v * sv * ks;
      if (D.tur === 'birlik') (D.b === '*' ? Object.keys(U) : [D.b]).forEach(function (b) { L.push(['birlik', x, b, D.w]); });
      else L.push([D.tur, x]);
    }
  });
  return L;
}
// komutanın toplam etkisi (okunur metin için birleştirilir)
function kyaOzet(def, c) {
  const T = {}; kyaEtki(def, c, 1).forEach(function (o) { const k = o[0] === 'birlik' ? o[0] + ':' + o[2] + ':' + o[3] : o[0]; T[k] = (T[k] || 0) + o[1]; });
  const BN = { inf: ['Piyade', 'Infantry'], spear: ['Mızrakçı', 'Spearman'], arch: ['Okçu', 'Archer'], cav: ['Süvari', 'Cavalry'], cat: ['Katapult', 'Catapult'], mage: ['Büyücü', 'Mage'] };
  const yz = function (x) { return String(Math.round(x * 1000) / 10).replace('.', kkL(',', '.')); }, out = [];
  // tüm birliklere eşit olanları "tüm birlikler" diye birleştir
  ['w', 'a', 'wa'].forEach(function (w) { const ks = Object.keys(U), v = T['birlik:' + ks[0] + ':' + w]; if (v && ks.every(function (b) { return Math.abs((T['birlik:' + b + ':' + w] || 0) - v) < 1e-9; })) { ks.forEach(function (b) { T['birlik:' + b + ':' + w] -= v; }); T['birlik:*:' + w] = v; } });
  Object.keys(T).forEach(function (k) {
    const x = T[k]; if (x < 1e-9) return; const p = k.split(':');
    if (p[0] === 'birlik') { const b = p[1] === '*' ? [kkL('Tüm birlikler', 'All troops'), ''] : BN[p[1]] || [p[1], p[1]]; out.push(kkL(b[0] + (p[2] === 'wa' ? ' vuruş ve can' : p[2] === 'a' ? ' can' : ' vuruş'), (b[1] || 'All troops') + (p[2] === 'wa' ? ' attack and health' : p[2] === 'a' ? ' health' : ' attack')) + ' +%' + yz(x)); }
    else out.push({ guc: kkL('Savaş gücü', 'Battle power'), loot: kkL('Ganimet', 'Loot'), hiz: kkL('Sefer süresi −', 'March time −'), yarali: kkL('Yaralı dönüşü', 'Wounded return'), agir: kkL('Lord, ejder, kuşatmada güç', 'Power vs lords, dragons, siege'), taktik: kkL('Taktik üstünlüğü', 'Tactic edge') }[p[0]] + (p[0] === 'hiz' ? '%' : ' +%') + yz(x));
  });
  return out;
}
// tek düğümün etki metni (sv kadar)
function kyaDugMetin(D, sv) {
  const yz = function (x) { return String(Math.round(x * 1000) / 10).replace('.', kkL(',', '.')); }, x = D.v * Math.max(1, sv);
  const BN = { '*': [kkL('tüm birliklerin', 'all troops’')], inf: [kkL('piyadenin', 'infantry')], spear: [kkL('mızrakçının', 'spearman')], arch: [kkL('okçunun', 'archer')], cav: [kkL('süvarinin', 'cavalry')], cat: [kkL('katapultun', 'catapult')], mage: [kkL('büyücünün', 'mage')] };
  if (D.tur === 'birlik') return (BN[D.b] || [D.b])[0] + ' ' + kkL(D.w === 'wa' ? 'vuruşu ve canı' : D.w === 'a' ? 'canı' : 'vuruşu', D.w === 'wa' ? 'attack and health' : D.w === 'a' ? 'health' : 'attack') + ' +%' + yz(x);
  return { guc: kkL('savaş gücü +%', 'battle power +'), loot: kkL('ganimet +%', 'loot +'), hiz: kkL('sefer süresi −%', 'march time −'), yarali: kkL('ölenlerin yaralı dönüşü +%', 'fallen returning wounded +'), agir: kkL('lord, ejder ve kuşatmada güç +%', 'power vs lords, dragons and siege +'), taktik: kkL('taktik üstünlüğü +%', 'tactic edge +') }[D.tur] + yz(x) + kkL('', '%');
}

/* ---------- savaşa bağlantı ---------- */
// baş komutan tam; seferdeki ilk kart (birlik lideri) tam, diğerleri %40
(function () {
  if (typeof komkOz !== 'function' || komkOz._kya) return;
  const o = komkOz;
  komkOz = function (tur) {
    const L = o.apply(this, arguments).slice();
    try {
      const ek = function (id, k) { const c = kyaKart(id), def = c && komkDef(id); if (!def) return; kyaEtki(def, c, k).forEach(function (x) { if (x[0] === tur) L.push({ x: x[1], b: x[2], w: x[3] }); }); };
      const K = komk(), A0 = komkAktif(); if (A0) ek(A0.id, 1);
      const A = window._kahAktif; let j = 0;
      (Array.isArray(A) ? A : A ? [A] : []).forEach(function (h) { if (!h || !h.kart || (A0 && h.kart === A0.id)) return; ek(h.kart, A0 ? KYA_YARD : (j ? KYA_YARD : 1)); j++; }); // 17.302: lider komkAktif, diğerleri %40
    } catch (e) { }
    return L;
  };
  komkOz._kya = 1;
})();

/* ---------- arayüz ---------- */
let _kyaSec = { id: '', d: '', i: -1 };
// kart detay penceresindeki kısa bölüm
function kyaDetayHtml(def, c) {
  if (!def || !c || def.eski) return '';
  const T = kyaPuan(c), b = kyaBos(c), oz = kyaOzet(def, c);
  return '<div class="kyakut"><b>🌳 ' + kkL('Yetenek ağacı', 'Talent tree') + '</b>' +
    '<span>' + kyaDallar(def).map(function (d) { return kyaDalIk(d) + ' ' + kkEsc(kyaDalAd(d)) + ' <b>' + kyaHarcanan(kyaSayfa(c), d) + '</b>'; }).join(' · ') + '</span>' +
    (oz.length ? '<small>' + kkEsc(oz.join(' · ')) + '</small>' : '<small>' + kkL('Seviye atladıkça puan kazanır: Sv 60’a kadar her seviye 1 puan, sonra her 5 seviye 1, Ruh uyanışı +5.', 'Earns points as it levels: 1 per level up to Lv 60, then 1 per 5 levels, Soul awakening +5.') + '</small>') +
    '<button class="sm' + (b ? ' g' : '') + '" data-kya="1">🌳 ' + kkL('Ağacı aç', 'Open tree') + ' · ' + (b ? kkL(b + ' boş puan', b + ' free points') : T + kkL(' puan', ' points')) + '</button></div>';
}
function kyaAgacHtml(id) {
  const c = kyaKart(id), def = komkDef(id); if (!c || !def) return '';
  const D3 = kyaDallar(def), P = kyaSayfa(c), V = c.ta || { s: 0, r: 0 };
  if (_kyaSec.id !== id || D3.indexOf(_kyaSec.d) < 0) _kyaSec = { id: id, d: D3[0], i: -1 };
  const d = _kyaSec.d, T = kyaPuan(c), b = kyaBos(c), s = kyaSayfaAcik(c, V.s) ? (V.s || 0) : 0;
  let h = '<div class="kyabas">' + (typeof komkSimge === 'function' ? komkSimge(def, 1) : def.i) + '<div><b>' + kkEsc(komkAd(def)) + '</b><small>' + kkL('Sv ', 'Lv ') + (c.sv || 1) + ' · ' + '★'.repeat(c.y || 1) + (c.u ? ' ✦' + c.u : '') + (c.y2 ? ' ☯' : '') + '</small></div><div class="kyapt"><b>' + b + '</b><small>' + kkL('boş · ' + T + ' toplam', 'free · ' + T + ' total') + '</small></div></div>';
  h += '<div class="kyatab">' + D3.map(function (x) { return '<button class="sm' + (x === d ? ' on' : '') + '" data-kyad="' + x + '">' + kyaDalIk(x) + ' ' + kkEsc(kyaDalAd(x)) + ' <b>' + kyaHarcanan(P, x) + '</b></button>'; }).join('') + '</div>';
  const s2 = kyaSayfaAcik(c, 1);
  h += '<div class="kyatab k2"><button class="sm' + (s === 0 ? ' on' : '') + '" data-kyas="0">' + kkL('Sayfa 1', 'Page 1') + '</button><button class="sm' + (s === 1 ? ' on' : '') + '" data-kyas="1"' + (s2 ? '' : ' disabled') + '>' + (s2 ? '' : '🔒 ') + kkL('Sayfa 2', 'Page 2') + '</button><button class="sm" data-kyar="1"' + (kyaHarcanan(P) ? '' : ' disabled') + '>♻️ ' + kkL('Sıfırla', 'Reset') + ((V.r || 0) ? ' · 💎' + KYA_SIFIR_MC : kkL(' · ücretsiz', ' · free')) + '</button></div>';
  // ağaç: 5 satır, 3 sütun
  const X = [17, 50, 83], Yy = [36, 120, 210, 300, 392], H = 480;
  let cz = '';
  KYA_YER.forEach(function (Y, i) { Y[3].forEach(function (j) { const dolu = (P[d + '.' + j] || 0) >= KYA_YER[j][2]; cz += '<line x1="' + X[KYA_YER[j][1]] + '" y1="' + Yy[KYA_YER[j][0]] + '" x2="' + X[Y[1]] + '" y2="' + Yy[Y[0]] + '" class="' + (dolu ? 'on' : '') + '"/>'; }); });
  h += '<div class="kyaag" style="height:' + H + 'px"><svg viewBox="0 0 100 ' + H + '" preserveAspectRatio="none">' + cz + '</svg>';
  KYA_YER.forEach(function (Y, i) {
    const D = kyaDug(d, i), sv = P[d + '.' + i] || 0, e = kyaEngel(c, d, i, P), acik = !e || sv > 0 || e === kkL('Boş puan yok: komutanın seviyesini yükselt', 'No free points: level up the commander');
    h += '<button class="kyan' + (D.key ? ' key' : '') + (sv ? ' on' : '') + (acik ? '' : ' kil') + (_kyaSec.i === i ? ' sec' : '') + '" data-kyan="' + i + '" style="left:' + X[Y[1]] + '%;top:' + Yy[Y[0]] + 'px" aria-label="' + kkEsc(D.ad) + '"><span>' + D.ic + '</span><i>' + sv + '/' + D.mx + '</i></button>' +
      '<small class="kyal" style="left:' + X[Y[1]] + '%;top:' + (Yy[Y[0]] + (D.key ? 44 : 36)) + 'px">' + kkEsc(D.ad) + '</small>';
  });
  h += '</div>';
  // seçili düğüm
  if (_kyaSec.i >= 0) {
    const i = _kyaSec.i, D = kyaDug(d, i), sv = P[d + '.' + i] || 0, e = kyaEngel(c, d, i, P);
    h += '<div class="kyabil"><b>' + D.ic + ' ' + kkEsc(D.ad) + (D.key ? kkL(' · anahtar yetenek', ' · key talent') : '') + ' · ' + sv + '/' + D.mx + '</b>' +
      '<span>' + kkL('Şimdi: ', 'Now: ') + (sv ? kkEsc(kyaDugMetin(D, sv)) : '—') + (sv < D.mx ? ' · ' + kkL('Sonraki: ', 'Next: ') + kkEsc(kyaDugMetin(D, sv + 1)) : '') + '</span>' +
      (sv >= D.mx ? '<small>✅ ' + kkL('En yüksek seviyede', 'At max level') + '</small>' : e ? '<small class="kyak">🔒 ' + kkEsc(e) + '</small>' : '') + '</div>';
    h += '<div class="btns kyabt"><button class="sm" data-kyag="1">‹ ' + kkL('Komutan', 'Commander') + '</button><button class="sm g" data-kyav="1"' + (e ? ' disabled' : '') + '>➕ ' + kkL('Puanı ver', 'Spend point') + '</button></div>';
  } else h += '<p class="eff" style="margin:8px 0 0"><small>' + kkL('Bir düğüme dokun: ne yaptığı ve puan verme düğmesi çıkar. Üstteki düğüm dolmadan alttaki açılmaz; dalın sonundaki anahtar yetenek o dalda ' + KYA_ANAHTAR + ' puan ister. Birlik liderinin ve kale komutanının ağacı tam, birlikteki yardımcılarınki %40 sayılır.', 'Tap a node to see what it does and spend points. A node opens once the one above is full; the key talent at the end needs ' + KYA_ANAHTAR + ' points in that branch. The squad leader and castle commander count fully, squad helpers at 40%.') + '</small></p><div class="btns kyabt"><button class="sm" data-kyag="1">‹ ' + kkL('Komutan', 'Commander') + '</button></div>';
  return '<div class="kyap">' + h + '</div>';
}
function kyaAc(id) {
  if (typeof kkMAc !== 'function') return; const def = komkDef(id), c = kyaKart(id); if (!def || !c) return;
  const sc = document.querySelector('#kkM .kkmk'), y = sc && document.querySelector('#kkM .kyap') ? sc.scrollTop : 0;
  kkMAc('🌳 ' + kkEsc(komkAd(def)) + ' · ' + kkL('Yetenek ağacı', 'Talent tree'), kyaAgacHtml(id), function (e, b) {
    if (!b) return; const V = kyaVeri(c);
    if (b.dataset.kyag) { _kyaSec.i = -1; return komkDetay(id); }
    if (b.dataset.kyad) { _kyaSec.d = b.dataset.kyad; _kyaSec.i = -1; }
    else if (b.dataset.kyan) { _kyaSec.i = +b.dataset.kyan; }
    else if (b.dataset.kyas) { const s = +b.dataset.kyas; if (!kyaSayfaAcik(c, s)) return toast(kkL('İkinci sayfa ilk uyanışla (✦1) açılır', 'The second page opens with the first awakening (✦1)')); V.s = s; save(); }
    else if (b.dataset.kyar) return kyaSifirSor(id);
    else if (b.dataset.kyav) {
      if (b.disabled) return; const P = V.p[kyaSayfaAcik(c, V.s) ? (V.s || 0) : 0], d = _kyaSec.d, i = _kyaSec.i, e = kyaEngel(c, d, i, P); if (e) return toast(e);
      P[d + '.' + i] = (P[d + '.' + i] || 0) + 1; try { sfx('tap'); } catch (x) { } save(); try { render(); } catch (x) { }
    }
    kyaAc(id);
  });
  if (y) { const s2 = document.querySelector('#kkM .kkmk'); if (s2) s2.scrollTop = y; }
}
function kyaSifirSor(id) {
  const c = kyaKart(id); if (!c) return; const V = kyaVeri(c), ucret = (V.r || 0) ? KYA_SIFIR_MC : 0;
  if (ucret && (S.mc || 0) < ucret) return toast(kkL('💎 ' + ucret + ' mücevher gerek', '💎 ' + ucret + ' gems needed'));
  const devam = function () {
    if (ucret) S.mc -= ucret; const s = kyaSayfaAcik(c, V.s) ? (V.s || 0) : 0; V.p[s] = {}; V.r = (V.r || 0) + 1; _kyaSec.i = -1;
    toast('♻️ ' + kkL('Ağaç sıfırlandı, puanlar geri geldi', 'Tree reset, points refunded')); save(); try { render(); } catch (x) { } kyaAc(id);
  };
  if (typeof kkMAc !== 'function') return devam();
  kkMAc('♻️ ' + kkL('Ağacı sıfırla', 'Reset tree'), '<p class="eff">' + kkL('Bu sayfadaki bütün puanlar geri gelir. ', 'All points on this page are refunded. ') + (ucret ? kkL('Bedel: 💎 ' + ucret + '.', 'Cost: 💎 ' + ucret + '.') : kkL('İlk sıfırlama ücretsiz; sonrakiler 💎 ' + KYA_SIFIR_MC + '.', 'The first reset is free; later ones cost 💎 ' + KYA_SIFIR_MC + '.')) + '</p><div class="btns" style="justify-content:flex-end;gap:6px"><button class="sm" data-kyan2="1">' + kkL('Vazgeç', 'Cancel') + '</button><button class="sm g" data-kyaok="1">♻️ ' + kkL('Sıfırla', 'Reset') + '</button></div>', function (e, b) {
    if (!b) return; if (b.dataset.kyaok) return devam(); if (b.dataset.kyan2) return kyaAc(id);
  });
}
// kılavuz tablosu: dallar ve anahtar yetenekler
function kyaTablo() {
  if (typeof kvTablo !== 'function') return '';
  const R = Object.keys(KYA_ROL).map(function (d) { const L = KYA_ROL[d].d; return [KYA_ROL[d].ic + ' ' + kyaDalAd(d), L.slice(0, 7).map(function (x) { return x[0] + ' ' + kkL(x[1], x[2]); }).join(', ') + '<br><small>🌟 ' + kkEsc(kkL(L[7][1], L[7][2])) + ': ' + kkEsc(kyaDugMetin({ tur: L[7][3], v: L[7][4], b: L[7][5], w: L[7][6] }, 1)) + '</small>']; });
  const t = [kkL('🎖️ Birlik tipi dalı', '🎖️ Troop type branch'), KYA_TIP_DUG.slice(0, 7).map(function (x) { return x[0] + ' ' + kkL(x[1], x[2]); }).join(', ') + '<br><small>🌟 ' + Object.keys(KYA_TIP_ANAHTAR).map(function (k) { return kkL(KYA_TIP_ANAHTAR[k][0], KYA_TIP_ANAHTAR[k][1]); }).join(', ') + kkL(': dalın birliğinin vuruşu ve canı +%5 (Genel dalında tüm birlikler)', ': attack and health of the branch’s troop +5% (all troops in the General branch)') + '</small>'];
  return kvTablo([kkL('Dal', 'Branch'), kkL('Düğümler · anahtar yetenek', 'Nodes · key talent')], [t].concat(R));
}
(function () {
  try {
    const st = document.createElement('style');
    st.textContent = '.kyakut{display:flex;flex-direction:column;gap:3px;margin:8px 0 0;padding:8px 10px;border-radius:10px;border:1px solid #6f9446;background:rgba(111,148,70,.09);font-size:13px}.kyakut small{color:var(--mute)}.kyakut button{align-self:flex-end;margin-top:4px}.kyakut .kmkti{width:16px;height:16px;vertical-align:-3px}' +
      '.kyabas{display:flex;align-items:center;gap:10px;margin:0 0 8px}.kyabas .kmkp,.kyabas .kmki{width:52px;height:52px;border-radius:50%;object-fit:cover;border:2px solid var(--gold,#c9a145);flex:none;font-size:30px;display:grid;place-items:center}.kyabas b{display:block}.kyabas small{color:var(--mute);font-size:12px}' +
      '.kyapt{margin-left:auto;text-align:center;border:1px solid var(--gold,#c9a145);border-radius:10px;padding:3px 10px;min-width:64px}.kyapt b{font-size:18px;color:var(--gold,#c9a145)}.kyapt small{display:block;font-size:10px;white-space:nowrap}' +
      '.kyatab{display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin:0 0 6px}.kyatab button{min-width:0;padding-left:4px;padding-right:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:12px}.kyatab button.on{outline:2px solid var(--gold,#c9a145);background:rgba(201,161,69,.22)}.kyatab .kmkti{width:16px;height:16px;vertical-align:-3px}.kyatab.k2{grid-template-columns:1fr 1fr 1.4fr}' +
      '.kyaag{position:relative;margin:4px 0 0;border:1px solid var(--line);border-radius:12px;background:rgba(0,0,0,.12);overflow:hidden}.kyaag svg{position:absolute;inset:0;width:100%;height:100%}.kyaag line{stroke:#7a6a50;stroke-width:3;stroke-dasharray:6 5;vector-effect:non-scaling-stroke}.kyaag line.on{stroke:var(--gold,#c9a145);stroke-dasharray:none}' +
      '#kkM .kyan{all:unset;box-sizing:border-box;position:absolute;width:50px;height:50px;margin:-25px 0 0 -25px;padding:0;border-radius:50%;border:2px solid #7a6a50;background:var(--paper,#f3ead8);display:grid;place-items:center;font-size:21px;line-height:1;text-align:center;cursor:pointer;z-index:2}#kkM .kyan.on{border-color:var(--gold,#c9a145);box-shadow:0 0 9px rgba(201,161,69,.55)}#kkM .kyan.kil{filter:grayscale(1)}#kkM .kyan.kil span{opacity:.4}#kkM .kyan.sec{outline:3px solid #6f9446;outline-offset:2px}' +
      '#kkM .kyan i{position:absolute;bottom:-9px;left:50%;transform:translateX(-50%);font-size:10px;font-weight:800;line-height:1.3;font-style:normal;color:#fff;background:#4a3a28;border:1px solid #7a6a50;border-radius:8px;padding:0 5px;white-space:nowrap}' +
      '#kkM .kyan.key{width:60px;height:60px;margin:-30px 0 0 -30px;border-radius:14px;transform:rotate(45deg)}#kkM .kyan.key span{transform:rotate(-45deg)}#kkM .kyan.key i{transform:rotate(-45deg);bottom:auto;left:auto;right:-16px;top:20px}' +
      '.kyal{position:absolute;transform:translateX(-50%);width:31%;text-align:center;font-size:11px;line-height:1.15;color:var(--mute);z-index:3;pointer-events:none;background:rgba(243,234,216,.85);border-radius:6px;padding:0 2px;width:auto;max-width:31%}' +
      '.kyabil{display:flex;flex-direction:column;gap:3px;margin:8px 0 0;padding:8px 10px;border:1px solid var(--line);border-radius:10px;font-size:13px}.kyabil .kyak{color:var(--lack,#b5523a)}.kyabt{justify-content:flex-end;gap:6px;margin-top:8px}';
    document.head.appendChild(st);
  } catch (e) { }
})();
