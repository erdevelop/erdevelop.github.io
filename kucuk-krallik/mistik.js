/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Mistik komutanlar, düşman büyücüleri, Büyü bozma (17.173, büyücü planı 3. adım)
   · 20 mistik komutan kartı KOMK'a eklenir (m: 1; 17.199'dan dünyaca ünlü mitolojik kişiler, 5 efsanevi, 7 destansı, 8 nadir). Çağrıda Krallık çağından çıkar (komkCek süzgeci, komutan.js).
     Baş komutan olunca her gerçek saldırıda kendi büyüsünü yapar; gücü kartın seviyesi ve yıldızıyla büyür (mstGuc).
       20 kişi, her birinin kendi büyü türü var (MST_KART o[0][2]; etkiler MST_E / mstMetin, savaş kancası mstHitSar / mstFightSar)
   · Düşman büyücüleri: Şehir çağından lordların bir kısmı (genLord sarmalı) ve rakip Lord Torvin (npcGuncelle sarmalı)
     ordusunun bir payını büyücüye çevirir ve bir savaş büyüsü taşır (l.by / n.by). Sefer çözülürken window._kkDby kurulur.
     Gözcü kulesi Sv 10'dan sefer kartı düşmanın büyüsünü gösterir; altında yalnız "düşmanda büyücü var" yazar.
   · Büyü bozma araştırması (rBozma, Askeri › Savunma): düşman büyüsünün etkisi −%10/sv, en çok −%40.
   · Rapor: cap.byx = [{b: başlık, d: düşman mı, ev: [[tur, metin]]}] → r.byx, sonuç bandının altında mor/kırmızı şeritler.
   Ana oyun betiğinden ÖNCE yüklenir; yalnızca tanımlar içerir. mstInit icerikInit içinden çağrılır. */

// 17.198: mistik komutanlar mitolojik kişiler. 17.199: dünyaca ünlü 20 kişi (5 efsanevi, 7 destansı, 8 nadir).
//   Eski id'ler kayıt korunsun diye aynı kaldı, nadirlikleri değişmedi: akbuyucu = Merlin, cadi = Medea, druid = Morgana, kahin = Kassandra,
//   umay = İsis, louhi = Väinämöinen, kamata = Abe no Seimei. res: 1 = portre var (komutan/<id>.webp), yoksa emoji.
const MST_KART = [
  { id: 'akbuyucu', ad: 'Merlin', ne: 'Merlin', d: 'Kelt · Kral Arthur', de: 'Celtic · King Arthur', i: '🤍', r: 3, g: .04, m: 1, res: 1, o: [['buyu', 1, 'sifa']] },
  { id: 'cadi', ad: 'Medea', ne: 'Medea', d: 'Yunan · Kolkhis', de: 'Greek · Colchis', i: '🔥', r: 3, g: .04, m: 1, res: 1, o: [['buyu', 1, 'ates']] },
  { id: 'druid', ad: 'Morgana', ne: 'Morgan le Fay', d: 'Kelt · Avalon', de: 'Celtic · Avalon', i: '🌫️', r: 3, g: .04, m: 1, res: 1, o: [['buyu', 1, 'doga']] },
  { id: 'kahin', ad: 'Kassandra', ne: 'Cassandra', d: 'Yunan · Truva', de: 'Greek · Troy', i: '🔮', r: 3, g: .04, m: 1, res: 1, o: [['buyu', 1, 'kehanet'], ['gor', 1]] },
  { id: 'odin', ad: 'Odin', ne: 'Odin', d: 'İskandinav · Asgard', de: 'Norse · Asgard', i: '👁️', r: 3, g: .04, m: 1, res: 1, o: [['buyu', 1, 'run']] },
  { id: 'umay', ad: 'İsis', ne: 'Isis', d: 'Mısır · efsane', de: 'Egyptian · legend', i: '🪽', r: 2, g: .035, m: 1, res: 1, o: [['buyu', 1, 'koruma']] },
  { id: 'hekate', ad: 'Hekate', ne: 'Hecate', d: 'Yunan · efsane', de: 'Greek · legend', i: '🗝️', r: 2, g: .035, m: 1, res: 1, o: [['buyu', 1, 'bozu']] },
  { id: 'thoth', ad: 'Thoth', ne: 'Thoth', d: 'Mısır · efsane', de: 'Egyptian · legend', i: '📜', r: 2, g: .035, m: 1, res: 1, o: [['buyu', 1, 'bilgi']] },
  { id: 'sunwukong', ad: 'Sun Wukong', ne: 'Sun Wukong', d: 'Çin · Maymun Kral', de: 'Chinese · Monkey King', i: '🐒', r: 2, g: .035, m: 1, res: 1, o: [['buyu', 1, 'klon']] },
  { id: 'freya', ad: 'Freya', ne: 'Freyja', d: 'İskandinav · Vanir', de: 'Norse · Vanir', i: '🌸', r: 2, g: .035, m: 1, res: 1, o: [['buyu', 1, 'valkur']] },
  { id: 'kirke', ad: 'Kirke', ne: 'Circe', d: 'Yunan · Odysseia', de: 'Greek · Odyssey', i: '🐗', r: 2, g: .035, m: 1, res: 1, o: [['buyu', 1, 'donusum']] },
  { id: 'dedekorkut', ad: 'Dede Korkut', ne: 'Dede Korkut', d: 'Oğuz · efsane', de: 'Oghuz · legend', i: '🪕', r: 2, g: .035, m: 1, res: 1, o: [['buyu', 1, 'ilham']] },
  { id: 'babayaga', ad: 'Baba Yaga', ne: 'Baba Yaga', d: 'Slav · masal', de: 'Slavic · folk tale', i: '🧹', r: 1, g: .03, m: 1, res: 1, o: [['buyu', 1, 'lanet']] },
  { id: 'louhi', ad: 'Väinämöinen', ne: 'Väinämöinen', d: 'Fin · Kalevala', de: 'Finnish · Kalevala', i: '❄️', r: 1, g: .03, m: 1, res: 1, o: [['buyu', 1, 'buz']] },
  { id: 'kamata', ad: 'Abe no Seimei', ne: 'Abe no Seimei', d: 'Japon · onmyōji', de: 'Japanese · onmyōji', i: '⛩️', r: 1, g: .03, m: 1, res: 1, o: [['buyu', 1, 'ruh']] },
  { id: 'loki', ad: 'Loki', ne: 'Loki', d: 'İskandinav · hilekâr', de: 'Norse · trickster', i: '🐍', r: 1, g: .03, m: 1, res: 1, o: [['buyu', 1, 'hile']] },
  { id: 'orfeus', ad: 'Orfeus', ne: 'Orpheus', d: 'Yunan · ozan', de: 'Greek · bard', i: '🎼', r: 1, g: .03, m: 1, res: 1, o: [['buyu', 1, 'muzik']] },
  { id: 'morrigan', ad: 'Morrigan', ne: 'The Morrígan', d: 'İrlanda · savaş cadısı', de: 'Irish · war witch', i: '🦅', r: 1, g: .03, m: 1, res: 1, o: [['buyu', 1, 'kuzgun']] },
  { id: 'lokman', ad: 'Lokman Hekim', ne: 'Luqman the Healer', d: 'Anadolu · efsane', de: 'Anatolian · legend', i: '🌿', r: 1, g: .03, m: 1, res: 1, o: [['buyu', 1, 'iksir']] },
  { id: 'faust', ad: 'Faust', ne: 'Faust', d: 'Alman · efsane', de: 'German · legend', i: '📕', r: 1, g: .03, m: 1, res: 1, o: [['buyu', 1, 'pakt']] }
];
if (typeof KOMK !== 'undefined') MST_KART.forEach(function (k) { const i = KOMK.findIndex(function (x) { return x.id === k.id; }); if (i < 0) KOMK.push(k); else KOMK[i] = k; });
if (typeof KOMK_RESIM !== 'undefined') MST_KART.forEach(function (k) { if (k.res) KOMK_RESIM[k.id] = 1; }); // portreler: kucuk-krallik/komutan/<id>.webp; resmi gelince res: 1
const MST_CAG = 4, MST_DUS_CAG = 3, MST_LORD_P = .35, MST_DUS_PAY = .15, MST_BOZ = .1, MST_BOZ_MAX = .4;
// taban etkiler (güç 1'de) ve üst sınırlar; ne yaptıkları mstMetin'de
const MST_E = { sifa: .2, ates: .45, doga: .2, kehanet: .2, ilham: .14, donusum: .35, koruma: .07, ruh: .35, buz: .4, lanet: .2, run: .09, bozu: .3, bilgi: .12, klon: .2, valkur: .15, hile: .2, muzik: .12, kuzgun: .08, iksir: .2, pakt: .14 };
const MST_SIN = { sifa: .3, ates: .7, doga: .3, kehanet: .3, ilham: .22, donusum: .55, koruma: .12, ruh: .6, buz: .6, lanet: .35, run: .15, bozu: .5, bilgi: .2, klon: .35, valkur: .25, hile: .35, muzik: .2, kuzgun: .15, iksir: .35, pakt: .24 };
const MST_BIO = {
  akbuyucu: [[5, 9, 9], ['Kral Arthur’un büyücüsü ve danışmanı. Gelecekten haber verir, kılıcı taştan çıkaracak kralı o hazırlar.', 'King Arthur’s wizard and counsellor. He foresees what is to come and raises the king who will draw the sword from the stone.']],
  cadi: [[10, 5, 8], ['Kolkhis’in büyücü prensesi. İksirleri ve ateşiyle Iason’un Altın Post’u almasına yardım eder.', 'Sorceress princess of Colchis. Her potions and fire help Jason win the Golden Fleece.']],
  druid: [[7, 8, 8], ['Avalon adasının büyücüsü, Kral Arthur’un üvey kız kardeşi. Sisi ve büyüsüyle düşmanını yolundan şaşırtır.', 'The enchantress of Avalon and King Arthur’s half-sister. Her mists and spells lead enemies astray.']],
  kahin: [[6, 7, 10], ['Truva prensesi. Apollon ona geleceği görme gücü verdi ama kimsenin inanmaması lanetini de ekledi.', 'Princess of Troy. Apollo gave her the gift of prophecy, and the curse that no one would believe her.']],
  odin: [[9, 8, 10], ['İskandinav tanrılarının babası. Rünlerin sırrını öğrenmek için dokuz gün Dünya Ağacı’nda asılı kaldı, bilgelik için bir gözünü verdi.', 'Father of the Norse gods. He hung nine days on the World Tree to learn the runes and gave an eye for wisdom.']],
  umay: [[5, 10, 8], ['Mısır’ın büyü hanımı. Kanatlarıyla Osiris’i yeniden hayata döndürdü, oğlu Horus’u korudu.', 'Egypt’s mistress of magic. With her wings she brought Osiris back to life and shielded her son Horus.']],
  hekate: [[7, 8, 9], ['Kavşakların ve büyünün tanrıçası. İki meşalesiyle karanlıkta yol gösterir, büyücüler onun gücüne sığınır.', 'Goddess of crossroads and witchcraft. Her two torches light the way in darkness and sorcerers call on her power.']],
  thoth: [[6, 8, 10], ['İbis başlı bilgelik tanrısı. Yazıyı, büyü sözlerini ve yıldızların hesabını o bildi; tanrıların katibiydi.', 'The ibis-headed god of wisdom. He knew writing, spells and the reckoning of the stars; the scribe of the gods.']],
  sunwukong: [[10, 6, 8], ['Taştan doğan Maymun Kral. 72 dönüşümü bilir, tek kılından yüzlerce kopyasını çıkarır, sopasını dilediği boya getirir.', 'The Monkey King born from stone. He knows 72 transformations, turns a single hair into hundreds of copies and sizes his staff at will.']],
  freya: [[8, 7, 9], ['İskandinav aşk ve savaş tanrıçası, seidr büyüsünün ustası. Savaşta düşenlerin yarısını kendi salonuna seçer.', 'Norse goddess of love and war and mistress of seidr magic. She chooses half of the fallen for her own hall.']],
  kirke: [[8, 6, 8], ['Aiaia adasının büyücüsü. Odysseus’un adamlarını iksiriyle domuza çevirir.', 'The enchantress of the isle of Aeaea. Her potion turns Odysseus’s men into swine.']],
  dedekorkut: [[6, 8, 10], ['Oğuz boylarının bilge ozanı. Kopuzuyla destan söyler, beylere ad koyar, öğüdü savaşları durdurur.', 'The wise bard of the Oghuz tribes. He sings epics on his kopuz, names the beys, and his counsel ends wars.']],
  babayaga: [[9, 5, 6], ['Slav masallarının orman cadısı. Tavuk ayaklı kulübesinde yaşar, lanetinden kaçan az olur.', 'The forest witch of Slavic tales. She lives in a hut on chicken legs, and few escape her curse.']],
  louhi: [[7, 8, 7], ['Kalevala’nın yaşlı bilge ozanı. Şarkısıyla rakibini bataklığa gömer, denizleri dondurur; ilk kanteleyi o yaptı.', 'The old sage-singer of the Kalevala. His songs sink rivals into the swamp and freeze the seas; he made the first kantele.']],
  kamata: [[7, 7, 8], ['Heian Japonyası’nın ünlü onmyōji büyücüsü. Görünmez ruh hizmetkârları (shikigami) çağırır, kötü ruhları kovar.', 'The famed onmyōji of Heian Japan. He summons unseen spirit servants (shikigami) and drives out evil spirits.']],
  loki: [[8, 5, 7], ['İskandinav tanrılarının hilekârı. Biçim değiştirir, tanrıları da düşmanlarını da kandırır.', 'The trickster of the Norse gods. A shape-shifter who fools gods and foes alike.']],
  orfeus: [[6, 7, 8], ['Lirinin sesiyle vahşi hayvanları, ağaçları ve taşları büyüleyen ozan. Yeraltına inip ölüleri bile ağlattı.', 'The bard whose lyre charmed beasts, trees and stones. He went down to the underworld and made even the dead weep.']],
  morrigan: [[9, 6, 7], ['İrlanda efsanelerinin savaş cadısı. Kuzgun kılığında savaş alanının üstünde uçar, kaçanların peşine düşer.', 'The war witch of Irish legend. In the shape of a raven she flies above the battlefield and hunts those who flee.']],
  lokman: [[5, 8, 8], ['Anadolu efsanelerinin hekimi. Bütün otların dilini bildi, ölümsüzlük iksirinin tarifini buldu.', 'The healer of Anatolian legend. He knew the speech of every herb and found the recipe for the elixir of life.']],
  faust: [[9, 5, 7], ['Bilgi ve güç için ruhunu Mefisto’ya satan Alman bilgini. Gücü büyüktür ama bedeli de vardır.', 'The German scholar who sold his soul to Mephistopheles for knowledge and power. Great power, at a price.']]
};
function mstAcik() { try { return stg(S.lv) >= MST_CAG; } catch (e) { return false; } }
function mstGuc(c) { return Math.min(1.6, (.6 + .01 * ((c && c.sv) || 1)) * (c && typeof komkYC === 'function' ? komkYC(c) : 1)); }
function mstDeger(t, s) { return Math.min(MST_SIN[t] || 1, (MST_E[t] || 0) * s * (1 + (typeof arsBy === 'function' ? arsBy('rMistik') : 0))); } // 17.180 Mistik bağ
function mstYuz(x) { return String(Math.round(x * 100)); }
function mstMetin(t, c) {
  const v = mstDeger(t, mstGuc(c));
  if (t === 'sifa') return kkL('Savaş sonu ölenlerin %' + mstYuz(v) + '’i ayağa kalkar', '%' + mstYuz(v) + ' of the fallen rise after battle');
  if (t === 'ates') return kkL('2. turda düşman arka safına ateş (tur vuruşunun %' + mstYuz(v) + '’i)', 'Round 2 fire on the enemy back line (' + mstYuz(v) + '% of the round’s hits)');
  if (t === 'doga') return kkL('Düşman ön safı ilk 2 tur %' + mstYuz(v) + ' az vurur', 'Enemy front line hits ' + mstYuz(v) + '% less for 2 rounds');
  if (t === 'kehanet') return kkL('İlk tur düşman %' + mstYuz(v) + ' az vurur', 'The enemy hits ' + mstYuz(v) + '% less in round 1');
  if (t === 'ilham') return kkL('Kopuz destanı: ilk 2 tur ordun %' + mstYuz(v) + ' fazla vurur', 'Kopuz epic: your army hits ' + mstYuz(v) + '% harder for 2 rounds');
  if (t === 'donusum') return kkL('1. turda düşmanın en kalabalık birliği büyülenir (tur vuruşunun %' + mstYuz(v) + '’i kadar ek hasar)', 'Round 1 the enemy’s largest unit is bewitched (extra ' + mstYuz(v) + '% of the round’s hits)');
  if (t === 'koruma') return kkL('İsis’in kanatları: tüm savaş boyunca düşman %' + mstYuz(v) + ' az vurur', 'Isis’s wings: the enemy hits ' + mstYuz(v) + '% less all battle');
  if (t === 'ruh') return kkL('3. turda shikigami ruhları düşman ön safına saldırır (tur vuruşunun %' + mstYuz(v) + '’i)', 'Round 3 shikigami spirits strike the enemy front line (' + mstYuz(v) + '% of the round’s hits)');
  if (t === 'buz') return kkL('Düşman süvarisi ilk 2 tur %' + mstYuz(v) + ' az vurur', 'Enemy cavalry hits ' + mstYuz(v) + '% less for 2 rounds');
  if (t === 'lanet') return kkL('Düşman okçu, katapult ve büyücüleri tüm savaş %' + mstYuz(v) + ' az vurur', 'Enemy archers, catapults and mages hit ' + mstYuz(v) + '% less all battle');
  if (t === 'run') return kkL('Rün büyüsü: tüm savaş ordun %' + mstYuz(v) + ' fazla vurur', 'Rune magic: your army hits ' + mstYuz(v) + '% harder all battle');
  if (t === 'bozu') return kkL('Düşman büyüsü %' + mstYuz(v) + ' zayıflar, düşman büyücüleri %' + mstYuz(v) + ' az vurur', 'Enemy spells are ' + mstYuz(v) + '% weaker and enemy mages hit ' + mstYuz(v) + '% less');
  if (t === 'bilgi') return kkL('Okçu, katapult ve büyücülerin tüm savaş %' + mstYuz(v) + ' fazla vurur', 'Your archers, catapults and mages hit ' + mstYuz(v) + '% harder all battle');
  if (t === 'klon') return kkL('İlk 2 tur kopyalar düşman ön safına saldırır (tur vuruşunun %' + mstYuz(v) + '’i)', 'For 2 rounds clones strike the enemy front line (' + mstYuz(v) + '% of the round’s hits)');
  if (t === 'valkur') return kkL('Süvarin tüm savaş %' + mstYuz(v) + ' fazla vurur', 'Your cavalry hits ' + mstYuz(v) + '% harder all battle');
  if (t === 'hile') return kkL('Düşmanın en kalabalık birliği tüm savaş %' + mstYuz(v) + ' az vurur', 'The enemy’s largest unit hits ' + mstYuz(v) + '% less all battle');
  if (t === 'muzik') return kkL('Piyade ve mızrakçıların tüm savaş %' + mstYuz(v) + ' fazla vurur', 'Your infantry and spearmen hit ' + mstYuz(v) + '% harder all battle');
  if (t === 'kuzgun') return kkL('Savaş sonunda kaçan düşmanın %' + mstYuz(v) + '’i daha düşer', 'After battle ' + mstYuz(v) + '% of the fleeing enemy also fall');
  if (t === 'iksir') return kkL('3. turdan sonra ordun %' + mstYuz(v) + ' az kayıp verir', 'From round 3 your army takes ' + mstYuz(v) + '% less damage');
  if (t === 'pakt') return kkL('Ordun tüm savaş %' + mstYuz(v) + ' fazla vurur ama %' + mstYuz(v / 3) + ' fazla kayıp verir', 'Your army hits ' + mstYuz(v) + '% harder all battle but takes ' + mstYuz(v / 3) + '% more damage');
  return '';
}
function mstBozma() { return Math.min(MST_BOZ_MAX, MST_BOZ * ((S.lv && S.lv.rBozma) || 0)); }
function mstAktif() {
  try { const A = typeof komkAktif === 'function' ? komkAktif() : null; if (!A || !A.def.m) return null; const b = A.def.o.find(function (x) { return x[0] === 'buyu'; }); return b ? { t: b[2], s: mstGuc(A.c), def: A.def } : null; } catch (e) { return null; }
}

/* ---------- düşman büyücüleri ---------- */
function mstDusBuyu() { const L = ['ates', 'buz', 'tas']; try { if (stg(S.lv) >= 5) L.push('yildirim'); } catch (e) { } return L[(Math.random() * L.length) | 0]; }
function mstOrduyaKat(o, pay) { if (!o) return; let n = 0; for (const k in o) if (k !== 'mage' && o[k] > 0) { const x = Math.floor(o[k] * pay); o[k] -= x; n += x; } if (n > 0) o.mage = (o.mage || 0) + n; }
function mstDusAcik() { try { return stg(S.lv) >= MST_DUS_CAG; } catch (e) { return false; } }
function mstHedefBy(kind, id) {
  try {
    if (kind === 'lord') { const l = (S.lords || []).find(function (x) { return x.id === id; }); return l && l.by ? l.by : null; }
    if (kind === 'npc') { const n = typeof npcBul === 'function' ? npcBul(id) : null; return n && n.by ? n.by : null; }
  } catch (e) { }
  return null;
}

/* ---------- savaş motoru ---------- */
function mstOlay(o, t, m) { if (o) o.ev.push([t, m]); }
function mstHitSar() {
  if (typeof hit !== 'function' || hit._mst) return;
  const o = hit;
  hit = function (at, df, out, mx, p) {
    const K = window._kkMst, D = window._kkDby; if (!K && !D) return o.apply(this, arguments);
    const r = window._kkTur || 0;
    // vuruşu azaltan etkiler: saldıran ordu değiştirilir
    let at2 = at;
    if (K && K.t === 'doga' && p === 'B:' && r < 2) { at2 = Object.assign({}, at2); let n = 0; ['inf', 'spear', 'cav'].forEach(function (k) { if (at2[k] > 0) { n += at2[k]; at2[k] *= 1 - K.v; } }); if (r === 0 && n >= .5) mstOlay(K, 1, kkL('Avalon sisi düşman ön safını sardı (2 tur vuruşu −%' + mstYuz(K.v) + ')', 'the mists of Avalon wrapped the enemy front line (−' + mstYuz(K.v) + '% for 2 rounds)')); }
    const kat = function (G, f) { at2 = Object.assign({}, at2); let n = 0; G.forEach(function (k) { if (at2[k] > 0) { n += at2[k]; at2[k] *= f; } }); return n; };
    if (K && p === 'A:') {
      const G = K.t === 'run' || K.t === 'pakt' ? Object.keys(at2) : K.t === 'bilgi' ? ['arch', 'cat', 'mage'] : K.t === 'valkur' ? ['cav'] : K.t === 'muzik' ? ['inf', 'spear'] : null;
      if (G) { const n = kat(G, 1 + K.v); if (r === 0 && n >= .5) mstOlay(K, 1, K.t === 'run' ? kkL('rünler parladı (tüm savaş vuruş +%' + mstYuz(K.v) + ')', 'the runes blazed (+' + mstYuz(K.v) + '% hits all battle)') : K.t === 'pakt' ? kkL('pakt mühürlendi (vuruş +%' + mstYuz(K.v) + ', kayıp +%' + mstYuz(K.v / 3) + ')', 'the pact was sealed (+' + mstYuz(K.v) + '% hits, +' + mstYuz(K.v / 3) + '% losses)') : K.t === 'bilgi' ? kkL('kadim bilgi arka safı güçlendirdi (+%' + mstYuz(K.v) + ')', 'ancient knowledge empowered the back line (+' + mstYuz(K.v) + '%)') : K.t === 'valkur' ? kkL('valkürler süvarinle uçtu (+%' + mstYuz(K.v) + ')', 'valkyries rode with your cavalry (+' + mstYuz(K.v) + '%)') : kkL('lirin sesi piyadeni coşturdu (+%' + mstYuz(K.v) + ')', 'the lyre stirred your infantry (+' + mstYuz(K.v) + '%)')); }
    }
    if (K && p === 'B:' && K.t === 'bozu' && at2.mage > 0) { kat(['mage'], 1 - K.v); if (!K.lo) { K.lo = 1; mstOlay(K, r + 1, kkL('meşaleler düşman büyücülerini kör etti (−%' + mstYuz(K.v) + ')', 'the torches blinded the enemy mages (−' + mstYuz(K.v) + '%)')); } }
    if (K && p === 'B:' && K.t === 'hile') { let en = null; for (const k in at2) if (at2[k] >= .5 && (!en || at2[k] > at2[en])) en = k; if (en) { kat([en], 1 - K.v); if (r === 0) mstOlay(K, 1, kkL('hile: düşman ' + kkT(U[en].n) + ' birbirine girdi (−%' + mstYuz(K.v) + ')', 'trickery: the enemy ' + kkT(U[en].n) + ' turned on each other (−' + mstYuz(K.v) + '%)')); } }
    if (K && K.t === 'buz' && p === 'B:' && r < 2 && at2.cav > 0) { at2 = Object.assign({}, at2); if (r === 0) mstOlay(K, 1, kkL('Väinämöinen’in şarkısı düşman süvarisini dondurdu (2 tur vuruşu −%' + mstYuz(K.v) + ')', 'Väinämöinen’s song froze the enemy cavalry (−' + mstYuz(K.v) + '% for 2 rounds)')); at2.cav *= 1 - K.v; }
    if (K && K.t === 'lanet' && p === 'B:') { let n = 0; ['arch', 'cat', 'mage'].forEach(function (k) { if (at2[k] > 0) n += at2[k]; }); if (n > 0) { at2 = Object.assign({}, at2); ['arch', 'cat', 'mage'].forEach(function (k) { if (at2[k] > 0) at2[k] *= 1 - K.v; }); if (!K.lo && n >= .5) { K.lo = 1; mstOlay(K, r + 1, kkL('lanet düşman arka safına çöktü (vuruşu −%' + mstYuz(K.v) + ')', 'a curse fell on the enemy back line (−' + mstYuz(K.v) + '% hits)')); } } }
    if (D && D.t === 'buz' && p === 'A:' && r < 2 && at2.cav > 0) { at2 = Object.assign({}, at2); const v = .6 * D.f; if (r === 0) mstOlay(D, 1, kkL('süvarin dondu (2 tur vuruşu −%' + mstYuz(v) + ')', 'your cavalry froze (−' + mstYuz(v) + '% for 2 rounds)')); at2.cav *= 1 - v; }
    const once = {}; for (const k in out) once[k] = out[k];
    const res = o.call(this, at2, df, out, mx, p);
    try {
      let tur = 0; for (const k in out) tur += out[k] - (once[k] || 0);
      const kes = function (v) { let kurt = 0; for (const k in out) { const x = (out[k] - (once[k] || 0)) * v; out[k] -= x; kurt += x / Math.max(1, HP[k] * hA * (typeof tA === 'function' ? tA(k) : 1)); } return kurt; };
      const ekle = function (hed, ek, hp) { let top = 0; hed.forEach(function (k) { top += df[k]; }); const yaz = []; if (top > 0) hed.forEach(function (k) { const x = ek * df[k] / top; out[k] = (out[k] || 0) + x; const ol = Math.min(df[k], x / Math.max(1, HP[k] * hp)); if (ol >= .5) yaz.push(kkT(U[k].n) + ' −' + fmt(Math.round(ol))); }); return yaz; };
      const arka = function () { let h = ['arch', 'cat', 'mage'].filter(function (k) { return df[k] >= .5; }); if (!h.length) h = Object.keys(df).filter(function (k) { return df[k] >= .5; }); return h; };
      if (K && tur > 0) {
        if (K.t === 'kehanet' && p === 'B:' && r === 0) { const n = kes(K.v); if (n >= .5) mstOlay(K, 1, kkL('kehanet düşmanın ilk hamlesini boşa çıkardı: ' + fmt(Math.round(n)) + ' asker korundu', 'the prophecy foiled the first strike: ' + fmt(Math.round(n)) + ' soldiers saved')); }
        if (K.t === 'iksir' && p === 'B:' && r >= 2) K.n = (K.n || 0) + kes(K.v);
        if (K.t === 'pakt' && p === 'B:') { for (const k in out) { const x = (out[k] - (once[k] || 0)) * K.v / 3; if (x > 0) out[k] += x; } }
        if (K.t === 'klon' && p === 'A:' && r < 2) { let h = ['inf', 'spear', 'cav'].filter(function (k) { return df[k] >= .5; }); if (!h.length) h = Object.keys(df).filter(function (k) { return df[k] >= .5; }); const y = ekle(h, tur * K.v, hB); if (y.length) mstOlay(K, r + 1, kkL('kıl kopyaları saldırdı: düşman ', 'hair clones attacked: enemy ') + y.join(', ')); }
        if (K.t === 'koruma' && p === 'B:') { K.n = (K.n || 0) + kes(K.v); if (r === 0) mstOlay(K, 1, kkL('İsis’in kanatları ordunu sardı (tüm savaş düşman vuruşu −%' + mstYuz(K.v) + ')', 'Isis’s wings covered your army (enemy hits −' + mstYuz(K.v) + '% all battle)')); }
        if (K.t === 'ilham' && p === 'A:' && r < 2) { let n = 0; for (const k in out) { const x = (out[k] - (once[k] || 0)) * K.v; if (x > 0) { out[k] += x; n += Math.min(df[k] || 0, x / Math.max(1, HP[k] * hB)); } } if (n >= .5) mstOlay(K, r + 1, kkL('kopuz destanı ordunu coşturdu: düşman −', 'the kopuz epic stirred your army: enemy −') + fmt(Math.round(n))); }
        if (K.t === 'donusum' && p === 'A:' && r === 0) { let en = null; for (const k in df) if (df[k] >= .5 && (!en || df[k] > df[en])) en = k; if (en) { const y = ekle([en], tur * K.v, hB); if (y.length) mstOlay(K, 1, kkL('büyülü iksir düşmanı hayvana çevirdi: ', 'a potion turned the enemy into beasts: ') + y.join(', ')); } }
        if (K.t === 'ruh' && p === 'A:' && r === 2) { let h = ['inf', 'spear', 'cav'].filter(function (k) { return df[k] >= .5; }); if (!h.length) h = Object.keys(df).filter(function (k) { return df[k] >= .5; }); const y = ekle(h, tur * K.v, hB); if (y.length) mstOlay(K, 3, kkL('shikigami ruhları saldırdı: düşman ', 'shikigami spirits struck: enemy ') + y.join(', ')); }
        if (K.t === 'ates' && p === 'A:' && r === 1) { const y = ekle(arka(), tur * K.v, hB); if (y.length) mstOlay(K, 2, kkL('ateş yağmuru: düşman ', 'fire rain: enemy ') + y.join(', ')); }
      }
      if (D && tur > 0) {
        if (D.t === 'tas' && p === 'A:' && r < 2) { kes(.3 * D.f); if (r === 0) mstOlay(D, 1, kkL('taş kalkan: 2 tur vuruşun −%' + mstYuz(.3 * D.f), 'stone shield: your hits −' + mstYuz(.3 * D.f) + '% for 2 rounds')); }
        if (D.t === 'ates' && p === 'B:' && r === 1) { const y = ekle(arka(), tur * .8 * D.f, hA); if (y.length) mstOlay(D, 2, kkL('ateş topu: ', 'fireball: ') + y.join(', ')); }
        if (D.t === 'yildirim' && p === 'B:' && (r === 1 || r === 3)) { let en = null; for (const k in df) if (df[k] >= .5 && (!en || df[k] > df[en])) en = k; if (en) { const y = ekle([en], tur * .5 * D.f, hA); if (y.length) mstOlay(D, r + 1, kkL('yıldırım: ', 'lightning: ') + y.join(', ')); } }
      }
    } catch (e) { }
    return res;
  };
  hit._mst = 1;
}
function mstFightSar() {
  if (typeof fight !== 'function' || fight._mst) return;
  const o = fight;
  fight = function (A, B, lg) {
    const kc = window.kkCap && !window.kkCap.A0 ? window.kkCap : null;
    if (!kc || window._kkMst || window._kkDby || window._svbYok) return o.apply(this, arguments);
    const M = mstAktif(), dt = window._kkDusBy;
    if (!M && !dt) return o.apply(this, arguments);
    const K = M ? window._kkMst = { t: M.t, v: mstDeger(M.t, M.s) * (typeof kkBuyuF === 'function' ? kkBuyuF() : 1), b: M.def.i + ' ' + komkAd(M.def), ev: [] } : null;
    const D = dt ? window._kkDby = { t: dt, bz: mstBozma(), f: (1 - mstBozma()) * (typeof kkBuyuF === 'function' ? kkBuyuF() : 1), b: kkL('Düşman büyüsü: ', 'Enemy spell: ') + (typeof svbAd === 'function' ? svbAd(dt) : dt), ev: [] } : null;
    if (K && K.t === 'bozu' && D) { D.f *= 1 - K.v; D.ev.push([1, kkL(komkAd(M.def) + ' düşman büyüsünü %' + mstYuz(K.v) + ' bozdu', komkAd(M.def) + ' broke the enemy spell by ' + mstYuz(K.v) + '%')]); }
    let res;
    try {
      res = o.apply(this, arguments);
      if (K && K.t === 'kuzgun' && res && res[1]) { let n = 0; const bq = res[1]; for (const k in bq) { const y = (bq[k] || 0) * K.v; if (y > 0) { bq[k] -= y; n += y; } } if (kc.B1) kc.B1 = Object.assign({}, bq); if (n >= .5) mstOlay(K, (lg && lg.rounds ? lg.rounds.length : 0) || 1, kkL('kuzgunlar kaçanları avladı: düşman −' + fmt(Math.round(n)), 'the ravens hunted the fleeing: enemy −' + fmt(Math.round(n)))); }
      if (K && K.t === 'sifa' && res && res[0]) {
        let n = 0; const a = res[0];
        for (const k in A) { const kay = (A[k] || 0) - (a[k] || 0); if (kay > 0) { const x = kay * K.v; a[k] = (a[k] || 0) + x; n += x; } }
        if (kc.A1) kc.A1 = Object.assign({}, a);
        if (n >= .5) mstOlay(K, (lg && lg.rounds ? lg.rounds.length : 0) || 1, kkL('ak ışık: ' + fmt(Math.round(n)) + ' asker ayağa kalktı', 'white light: ' + fmt(Math.round(n)) + ' soldiers rose'));
      }
    } finally { window._kkMst = null; window._kkDby = null; }
    if (K && K.t === 'iksir' && K.n >= .5) mstOlay(K, 3, kkL('şifalı iksir ' + fmt(Math.round(K.n)) + ' askeri ayakta tuttu', 'the healing elixir kept ' + fmt(Math.round(K.n)) + ' soldiers standing'));
    if (K && K.t === 'koruma' && K.n >= .5) mstOlay(K, (lg && lg.rounds ? lg.rounds.length : 0) || 1, kkL('kanatlar altında ' + fmt(Math.round(K.n)) + ' asker korundu', fmt(Math.round(K.n)) + ' soldiers sheltered under the wing'));
    const L = [];
    if (K) { if (!K.ev.length) K.ev.push([1, kkL('büyü yapıldı', 'the spell was cast')]); L.push({ b: K.b, ev: K.ev }); }
    if (D) { if (D.bz > 0) D.ev.unshift([1, kkL('Büyü bozma etkisini %' + mstYuz(D.bz) + ' azalttı', 'Spellbreaking cut it by ' + mstYuz(D.bz) + '%')]); if (D.ev.length) L.push({ b: D.b, d: 1, ev: D.ev }); }
    if (L.length) kc.byx = L;
    return res;
  };
  fight._mst = 1;
}
// seferde ve doğrudan lord savaşında düşman büyüsü
function mstSeferSar() {
  if (typeof seferCoz1 === 'function' && !seferCoz1._mst) {
    const o = seferCoz1;
    seferCoz1 = function (m) { const e = window._kkDusBy; window._kkDusBy = m ? mstHedefBy(m.kind, m.target) : null; try { return o.apply(this, arguments); } finally { window._kkDusBy = e; } };
    seferCoz1._mst = 1;
  }
  if (typeof lordSavas === 'function' && !lordSavas._mst) {
    const o = lordSavas;
    lordSavas = function (id) { const e = window._kkDusBy; window._kkDusBy = mstHedefBy('lord', id); try { return o.apply(this, arguments); } finally { window._kkDusBy = e; } };
    lordSavas._mst = 1;
  }
  if (typeof genLord === 'function' && !genLord._mst) {
    const o = genLord;
    genLord = function () { const l = o.apply(this, arguments); try { if (l && l.ordu && mstDusAcik() && Math.random() < MST_LORD_P) { mstOrduyaKat(l.ordu, MST_DUS_PAY); l.by = mstDusBuyu(); } } catch (e) { } return l; };
    genLord._mst = 1;
  }
  if (typeof npcGuncelle === 'function' && !npcGuncelle._mst) {
    const o = npcGuncelle;
    npcGuncelle = function () {
      const L = typeof npcLer === 'function' ? npcLer() : [], i = L.findIndex(function (n) { return n.id === 'n7'; }), once = i >= 0 ? L[i].ordu : null;
      const res = o.apply(this, arguments);
      try { const n = L[i]; if (n && mstDusAcik()) { if (!n.by) n.by = 'ates'; if (n.ordu && n.ordu !== once && !n.ordu.mage) mstOrduyaKat(n.ordu, .12); } } catch (e) { }
      return res;
    };
    npcGuncelle._mst = 1;
  }
}

/* ---------- rapor ve sefer kartı ---------- */
function mstRapHtml(r) {
  const L = r && r.byx; if (!Array.isArray(L) || !L.length) return '';
  return L.map(function (x) { return '<div class="svbrap' + (x.d ? ' dus' : '') + '"><b>' + (x.d ? '☠️ ' : '✨ ') + kkEsc(x.b) + '</b>' + (x.ev || []).map(function (e) { return '<span>' + kkL('Tur ', 'Round ') + e[0] + ' · ' + kkEsc(e[1]) + '</span>'; }).join('') + '</div>'; }).join('');
}
function mstRaporSar() {
  if (typeof kkRaporSavas === 'function' && !kkRaporSavas._mst) {
    const o = kkRaporSavas;
    kkRaporSavas = function (m, cap) { window._mstRap = cap && cap.byx ? cap.byx : null; try { return o.apply(this, arguments); } finally { window._mstRap = null; } };
    kkRaporSavas._mst = 1;
  }
  if (typeof kkRaporKaydet === 'function' && !kkRaporKaydet._mst) {
    const o = kkRaporKaydet;
    kkRaporKaydet = function (r) { if (window._mstRap && r && !r.byx) r.byx = window._mstRap; return o.apply(this, arguments); };
    kkRaporKaydet._mst = 1;
  }
  if (typeof kkRapOzet === 'function' && !kkRapOzet._mst) {
    const o = kkRapOzet;
    kkRapOzet = function (r) {
      let h = o.apply(this, arguments); const s = mstRapHtml(r); if (!s) return h;
      const i = h.indexOf('<div class="rvband'), j = i >= 0 ? h.indexOf('</div></div>', i) : -1;
      return j > 0 ? h.slice(0, j + 12) + s + h.slice(j + 12) : s + h;
    };
    kkRapOzet._mst = 1;
  }
}
function mstKartSar() {
  if (typeof w2Card !== 'function' || w2Card._mst) return;
  const o = w2Card;
  w2Card = function () {
    let h = o.apply(this, arguments); if (!h) return h;
    try {
      const e = typeof wEnts === 'function' && typeof wSelIs === 'function' ? wEnts().find(wSelIs) : null; if (!e) return h;
      const by = mstHedefBy(e.k, e.id); if (!by) return h;
      const gor = ((S.lv && S.lv.tower) || 0) >= 10;
      const c = '<div class="svbcip dus">🧙 ' + (gor ? kkL('Düşman büyüsü: ', 'Enemy spell: ') + '<b>' + (typeof svbAd === 'function' ? svbAd(by) : by) + '</b>' : kkL('Düşmanda büyücü var', 'The enemy has mages') + ' <small>' + kkL('Gözcü kulesi Sv 10 büyüsünü gösterir', 'Watchtower Lv 10 reveals the spell') + '</small>') + (mstBozma() > 0 ? ' <small>· ' + kkL('Büyü bozma −%', 'Spellbreaking −') + mstYuz(mstBozma()) + kkL('', '%') + '</small>' : '') + '</div>';
      const j = h.lastIndexOf('</article>'); h = j > 0 ? h.slice(0, j) + c + h.slice(j) : h + c;
    } catch (x) { }
    return h;
  };
  w2Card._mst = 1;
}

function mstInit() {
  const st = document.createElement('style');
  st.textContent = '.svbrap.dus{border-color:rgba(200,70,60,.55);background:linear-gradient(90deg,rgba(200,70,60,.16),rgba(200,70,60,.05))}.svbrap.dus b{color:#d0604f}.svbcip.dus{border-color:rgba(200,70,60,.55);background:rgba(200,70,60,.1);cursor:default}';
  document.head.appendChild(st);
  try { if (window.erDil && erDil.dict) erDil.dict({ 'Büyü bozma': 'Spellbreaking' }); } catch (e) { }
  try { if (typeof EFX !== 'undefined') EFX.rBozma = function (l) { return kkL('Düşman büyüsü −%' + mstYuz(Math.min(MST_BOZ_MAX, MST_BOZ * l)) + ' → −%' + mstYuz(Math.min(MST_BOZ_MAX, MST_BOZ * (l + 1))), 'Enemy spells −' + mstYuz(Math.min(MST_BOZ_MAX, MST_BOZ * l)) + '% → −' + mstYuz(Math.min(MST_BOZ_MAX, MST_BOZ * (l + 1))) + '%'); }; } catch (e) { }
  try { if (S.lv && S.lv.rBozma == null) S.lv.rBozma = 0; } catch (e) { }
  // kart arkası: değerler ve efsane özeti (tarihsoru.js m: 1 kartları sormaz)
  try { if (typeof KOMK_BIO !== 'undefined') for (const id in MST_BIO) { const x = MST_BIO[id]; KOMK_BIO[id] = { st: x[0], b: x[1], get yil() { return kkL('Efsane', 'Legend'); } }; } } catch (e) { }
  mstHitSar(); mstFightSar(); mstSeferSar(); mstRaporSar();
  setTimeout(mstKartSar, 1300);
}
