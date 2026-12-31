/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Ruh uyanışı: komutanın ikinci yeteneği (17.228, Erdal: geç oyun önerisi 5)
   Mevcut "Uyanış" (✦, Sv sınırı +10, etkiler +%8, en çok 10) aynen sürer. Ruh uyanışı onun üstünde, komutan başına BİR kez:
   İmparatorluk çağı + 5★ + en az 1 uyanış ister; 3 uyanış parçası (ya da 10 taç) ve 1.000 bilgi kitabı harcar.
   Açılınca kartın tarihine/efsanesine uygun ikinci bir yetenek çalışır. İkinci yetenek oyundaki var olan yetenek
   türlerinden biridir (agir, birlik, guc, loot, hiz, taktik, yarali); oranı aynı nadirlikteki ilk yeteneklerin yarısıdır
   ve ilk yetenek gibi seviye, yıldız ve uyanışla büyür. Savaşta komkO(def, c) ile ilk yeteneklerin ardına eklenir
   (komutan.js komkOz, kartkahraman.js sefer sarmalı, ordutakim.js otkGuc). Kayıt: komk().k[id].y2 = 1.
   Biçim: id: [tür, oran, birlik, w|wa, ad TR, ad EN]. 'buyu' ve 'gor' ikinci yetenek olmaz (otkYetKisa ve mstAktif ilk yeteneğe bakar). */
const KOMK_Y2 = {
  // ---- tarihî komutanlar ----
  fatih: ['hiz', .01, 0, 0, 'Gemileri karadan yürütmek', 'Ships over land'],
  alparslan: ['taktik', .0035, 0, 0, 'Malazgirt hilali', 'Crescent of Manzikert'],
  iskender: ['birlik', .025, 'cav', 'w', 'Yoldaş süvarisi', 'Companion cavalry'],
  cengiz: ['loot', .02, 0, 0, 'Bozkır haracı', 'Steppe tribute'],
  napolyon: ['taktik', .0035, 0, 0, 'Austerlitz manevrası', 'Austerlitz manoeuvre'],
  kanuni: ['yarali', .01, 0, 0, 'Ordugâh düzeni', 'Orderly encampment'],
  hannibal: ['hiz', .0075, 0, 0, 'Alpleri aşmak', 'Crossing the Alps'],
  suntzu: ['guc', .005, 0, 0, 'Savaş Sanatı', 'The Art of War'],
  mete: ['taktik', .0025, 0, 0, 'Islıklı ok', 'Whistling arrow'],
  sezar: ['agir', .02, 0, 0, 'Alesia kuşatması', 'Siege of Alesia'],
  selahaddin: ['birlik', .02, 'cav', 'w', 'Hıttin süvarisi', 'Horns of Hattin'],
  barbaros: ['hiz', .0075, 0, 0, 'Akdeniz rüzgârı', 'Mediterranean wind'],
  timur: ['loot', .02, 0, 0, 'Semerkant hazinesi', 'Treasury of Samarkand'],
  yavuz: ['birlik', .025, 'cat', 'w', 'Çaldıran topları', 'Guns of Chaldiran'],
  tomris: ['guc', .005, 0, 0, 'Kan intikamı', 'Blood vengeance'],
  attila: ['hiz', .0075, 0, 0, 'Tanrı’nın kırbacı', 'Scourge of God'],
  bilge: ['taktik', .0015, 0, 0, 'Tonyukuk’un öğüdü', 'Tonyukuk’s counsel'],
  jeanne: ['birlik', .015, 'inf', 'w', 'Orléans sancağı', 'Banner of Orléans'],
  richard: ['agir', .015, 0, 0, 'Akka kuşatması', 'Siege of Acre'],
  baybars: ['taktik', .0015, 0, 0, 'Ayn Calut pususu', 'Ambush at Ain Jalut'],
  halid: ['taktik', .0035, 0, 0, 'Yermük çevirmesi', 'Yarmouk envelopment'],
  scipio: ['birlik', .025, 'cav', 'w', 'Zama süvarisi', 'Cavalry of Zama'],
  yisunsin: ['hiz', .01, 0, 0, 'Myeongnyang akıntısı', 'Myeongnyang currents'],
  belisarius: ['yarali', .0075, 0, 0, 'Dara savunması', 'Defence of Dara'],
  sarlman: ['guc', .005, 0, 0, 'On iki paladin', 'The twelve paladins'],
  nobunaga: ['taktik', .0025, 0, 0, 'Nagashino yaylım ateşi', 'Nagashino volleys'],
  elcid: ['loot', .02, 0, 0, 'Valensiya ganimeti', 'Spoils of Valencia'],
  boudica: ['birlik', .015, 'inf', 'w', 'İsyan çığlığı', 'Cry of revolt'],
  zenobia: ['loot', .015, 0, 0, 'Palmira kervanları', 'Caravans of Palmyra'],
  shaka: ['taktik', .0015, 0, 0, 'Boğa boynuzları', 'Horns of the buffalo'],
  musashi: ['taktik', .0025, 0, 0, 'Beş Çember Kitabı', 'The Book of Five Rings'],
  hardrada: ['hiz', .0075, 0, 0, 'Uzun gemiler', 'Longships'],
  spartakus: ['yarali', .005, 0, 0, 'Gladyatör kardeşliği', 'Brotherhood of gladiators'],
  wallace: ['taktik', .0015, 0, 0, 'Stirling Köprüsü', 'Stirling Bridge'],
  kiros: ['loot', .02, 0, 0, 'Lidya hazinesi', 'Treasure of Lydia'],
  pirus: ['agir', .02, 0, 0, 'Savaş filleri', 'War elephants'],
  lautaro: ['taktik', .0025, 0, 0, 'Tucapel pususu', 'Ambush at Tucapel'],
  henry5: ['taktik', .0035, 0, 0, 'Agincourt çamuru', 'Mud of Agincourt'],
  zhuge: ['guc', .005, 0, 0, 'Sekiz Dizilim', 'The Eight Formations'],
  ramses: ['hiz', .0075, 0, 0, 'Kadeş arabaları', 'Chariots of Kadesh'],
  murat: ['hiz', .0075, 0, 0, 'Eylau hücumu', 'Charge at Eylau'],
  lubu: ['guc', .005, 0, 0, 'Kızıl Tavşan', 'Red Hare'],
  vercingetorix: ['agir', .015, 0, 0, 'Gergovia savunması', 'Defence of Gergovia'],
  demetrius: ['agir', .015, 0, 0, 'Helepolis kulesi', 'The Helepolis tower'],
  zizka: ['taktik', .0015, 0, 0, 'Araba kalesi', 'Wagon fort'],
  gustav: ['birlik', .015, 'cav', 'w', 'Hakkapeliitta atlıları', 'Hakkapeliitta horsemen'],
  // ---- mistik komutanlar (mistik.js) ----
  akbuyucu: ['yarali', .01, 0, 0, 'Avalon’un şifası', 'Healing of Avalon'],
  cadi: ['birlik', .025, 'mage', 'w', 'Kolkhis iksiri', 'Colchian brew'],
  druid: ['taktik', .0035, 0, 0, 'Sis perdesi', 'Veil of mist'],
  kahin: ['guc', .01, 0, 0, 'Truva’nın dersi', 'Lesson of Troy'],
  odin: ['birlik', .025, 'inf', 'wa', 'Einherjar', 'Einherjar'],
  umay: ['yarali', .0075, 0, 0, 'Hayat nefesi', 'Breath of life'],
  hekate: ['taktik', .0025, 0, 0, 'Kavşak bekçisi', 'Keeper of the crossroads'],
  thoth: ['loot', .02, 0, 0, 'Kâtibin hesabı', 'The scribe’s reckoning'],
  sunwukong: ['hiz', .0075, 0, 0, 'Bulut taklası', 'Cloud somersault'],
  freya: ['yarali', .0075, 0, 0, 'Fólkvangr salonu', 'Hall of Fólkvangr'],
  kirke: ['loot', .02, 0, 0, 'Aiaia ziyafeti', 'Feast of Aeaea'],
  dedekorkut: ['guc', .005, 0, 0, 'Kopuz ezgisi', 'Song of the kopuz'],
  babayaga: ['hiz', .0075, 0, 0, 'Havan uçuşu', 'Mortar flight'],
  louhi: ['yarali', .005, 0, 0, 'Kantele şarkısı', 'Kantele song'],
  kamata: ['taktik', .0015, 0, 0, 'Shikigami gözcüleri', 'Shikigami scouts'],
  loki: ['loot', .015, 0, 0, 'Çalınan elmalar', 'Stolen apples'],
  orfeus: ['yarali', .005, 0, 0, 'Hades’ten dönüş', 'Return from Hades'],
  morrigan: ['loot', .015, 0, 0, 'Kuzgun payı', 'The raven’s share'],
  lokman: ['yarali', .005, 0, 0, 'Şifalı otlar', 'Healing herbs'],
  faust: ['agir', .015, 0, 0, 'Mefisto’nun pazarlığı', 'Mephisto’s bargain']
};
const KOMK_Y2_CAG = 5; // İmparatorluk
function komkY2Gerek() { return { p: 3, cr: 10, g: 1000 }; }
function komkY2Def(def) { return def && !def.eski && KOMK_Y2[def.id] || null; }
// ikinci yetenek, ilk yeteneklerle aynı biçimde: [tür, oran, birlik, w]
function komkY2O(def) { const y = komkY2Def(def); return y ? [y[0], y[1], y[2] || undefined, y[3] || undefined] : null; }
function komkY2Ad(def) { const y = komkY2Def(def); return y ? kkL(y[4], y[5]) : ''; }
function komkY2Metin(def, c) { const o = komkY2O(def); if (!o || typeof komkOzelMetin !== 'function') return ''; return komkOzelMetin({ o: [o] }, c)[0] || ''; }
function komkY2CagOk() { try { return stg(S.lv) >= KOMK_Y2_CAG; } catch (e) { return false; } }
// neden açılamıyor? boşsa açılabilir
function komkY2Engel(c) {
  if (!c) return kkL('Kart sende yok', 'You don’t own this card');
  if (c.y2) return kkL('Açıldı', 'Unlocked');
  if (!komkY2CagOk()) return kkL('İmparatorluk çağında açılır', 'Opens in the Empire age');
  if ((c.y || 1) < KOMK_YMAX) return kkL('Önce 5 yıldız', 'Needs 5 stars first');
  if ((c.u || 0) < 1) return kkL('Önce en az 1 uyanış', 'Needs at least 1 awakening');
  return '';
}
function komkRuhUyandir(id, yol) {
  const K = komk(), c = K.k[id], def = komkDef(id); if (!c || !def || !komkY2Def(def)) return;
  const e = komkY2Engel(c); if (e) return toast(e);
  const G = komkY2Gerek();
  if ((K.ep || 0) < G.g) return toast(kkL(fmt(G.g) + ' bilgi kitabı gerek', fmt(G.g) + ' knowledge books needed'));
  if (yol === 'cr') { if ((S.cr || 0) < G.cr) return toast(kkL(G.cr + ' taç gerek', G.cr + ' crowns needed')); kkTacHarca(G.cr); }
  else { if ((c.up || 0) < G.p) return toast(kkL(G.p + ' uyanış parçası gerek', G.p + ' awakening shards needed')); c.up -= G.p; }
  K.ep -= G.g; c.y2 = 1; if (K.ak === id) komkSenk();
  const m = '☯ ' + def.i + ' ' + komkAd(def) + kkL(' ruhen uyandı: ', ' soul-awakened: ') + komkY2Ad(def);
  toast(m); try { kkOlay(m); } catch (x) { } try { sfx('win'); } catch (x) { } save(); render();
}
// kart detay penceresindeki Ruh uyanışı bölümü
function komkY2Html(def, c) {
  const y = komkY2Def(def); if (!y || !c) return '';
  const K = komk(), e = komkY2Engel(c), G = komkY2Gerek();
  let h = '<div class="ruhuy' + (c.y2 ? ' on' : '') + '"><b>☯ ' + kkL('Ruh uyanışı', 'Soul awakening') + (c.y2 ? ' ✓' : '') + '</b>' +
    '<span>' + kkL('İkinci yetenek', 'Second ability') + ': <b>' + kkEsc(komkY2Ad(def)) + '</b> · ' + kkEsc(komkY2Metin(def, c)) + '</span>';
  if (!c.y2) {
    h += '<small>' + kkL('Komutan başına bir kez. İmparatorluk çağı, 5★ ve en az 1 uyanış ister. İkinci yetenek ilk yeteneklerin yarısı güçtedir; seviye, yıldız ve uyanışla birlikte büyür.', 'Once per commander. Needs the Empire age, 5★ and at least 1 awakening. The second ability is half as strong as first abilities and grows with level, stars and awakening.') + '</small>';
    if (e) h += '<small class="ruhk">🔒 ' + kkEsc(e) + '</small>';
    else {
      const pOk = (c.up || 0) >= G.p && (K.ep || 0) >= G.g, cOk = (S.cr || 0) >= G.cr && (K.ep || 0) >= G.g;
      h += '<div class="btns" style="justify-content:flex-end;flex-wrap:wrap;gap:6px;margin-top:4px"><button class="sm" data-kmkruh="p"' + (pOk ? '' : ' disabled') + '>☯ ' + kkL('Ruhunu uyandır', 'Soul-awaken') + ' · ✦ ' + (c.up || 0) + '/' + G.p + ' · 📜 ' + fmt(G.g) + '</button><button class="sm g" data-kmkruh="cr"' + (cOk ? '' : ' disabled') + '>👑 ' + G.cr + kkL(' taç', ' crowns') + ' · 📜 ' + fmt(G.g) + '</button></div>';
    }
  }
  return h + '</div>';
}
// kılavuz tablosu
function komkY2Tablo() {
  if (typeof kvTablo !== 'function' || typeof KOMK === 'undefined') return '';
  return kvTablo([kkL('Komutan', 'Commander'), kkL('İkinci yetenek (Sv 60 · 5★ · ✦1)', 'Second ability (Lv 60 · 5★ · ✦1)')], KOMK.filter(function (d) { return KOMK_Y2[d.id]; }).sort(function (a, b) { return b.r - a.r; }).map(function (d) {
    return [d.i + ' ' + kkL(d.ad, d.ne) + '<br><small>' + kkL(d.d, d.de) + '</small>', '<b>' + kkEsc(komkY2Ad(d)) + '</b><br><small>' + kkEsc(komkY2Metin(d, { sv: 60, y: 5, u: 1 })) + '</small>'];
  }));
}
(function () {
  try {
    const st = document.createElement('style');
    st.textContent = '.ruhuy{display:flex;flex-direction:column;gap:3px;margin:8px 0 0;padding:8px 10px;border-radius:10px;border:1px dashed #8a6bc4;background:rgba(138,107,196,.08);font-size:13px}.ruhuy.on{border-style:solid;background:rgba(138,107,196,.14)}.ruhuy small{color:var(--mute)}.ruhuy .ruhk{color:var(--lack,#b5523a)}' +
      '.kmky2{font-style:normal;margin-left:3px;color:#8a6bc4;font-weight:800}.kbyet .y2k{color:var(--mute);font-weight:500}';
    document.head.appendChild(st);
  } catch (e) { }
})();
