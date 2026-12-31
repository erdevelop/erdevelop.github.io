/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Komutan kartları
   Dünya tarihinin ünlü komutanları kart olarak toplanır. Kartlar çağrıyla (günde bir ücretsiz, mücevherle ya da taçla),
   lord ve ejder zaferlerinden ve Dünya Kuşatması'ndan gelir. Aynı kart yeniden gelirse bir parça kazanır;
   2★ için 1, 3★ için 2, 4★ için 3, 5★ için 4 parça gerekir.
   Bir kart "baş komutan" olur: seviyesi ve yıldızı savaş gücünü, kendine özgü yeteneği de savaşı etkiler.
   Her toplanan kart ve her ek yıldız, baş komutan kim olursa olsun tüm savaş gücüne küçük bir pay katar.
   Kılıç, zırh, sancak ve komutan ustalıkları karargâhındır; baş komutan değişince aynen kalır.
   Ana oyun betiğinden ÖNCE yüklenir; yalnızca tanımlar içerir. komkInit, icerikInit içinden çağrılır. */

const KOMK_NAD = { 0: ['Sıradan', 'Common'], 1: ['Nadir', 'Rare'], 2: ['Destansı', 'Epic'], 3: ['Efsanevi', 'Legendary'] };
/* Sıradan kademe: rütbe kartları. Komutan değildir; bilgi kitabı (📜) verir. Komutan kartının seviyesini
   yükseltmek yalnızca bilgi kitabı ister: Sv n'ye çıkmak ⌈(1,5·n + 0,5·n²) / 2⌉ kitap (17.124; 17.297 yarıya). */
const KOMK_RUTBE = [
  { ad: ['Er', 'Private'], ep: 10, w: .40, c: 1 },
  { ad: ['Onbaşı', 'Corporal'], ep: 25, w: .28, c: 2 },
  { ad: ['Çavuş', 'Sergeant'], ep: 60, w: .18, c: 3 },
  { ad: ['Başçavuş', 'Sergeant major'], ep: 150, w: .10, c: 4 },
  { ad: ['Teğmen', 'Lieutenant'], ep: 400, w: .04, c: 5 }
];
// çağrı olasılıkları (normal çağrı)
const KOMK_OLAS = { 3: .04, 2: .16, 1: .35, 0: .45 }, KOMK_PITY2 = 10, KOMK_PITY3 = 60, KOMK_TAC3 = .15, KOMK_BOSS3 = .2;
// 17.124: seviye bedeli 1,5·Sv'den 1,5·Sv + 0,5·Sv²'ye çıktı (Erdal: erken oyunda komutan çok hızlı yükseliyordu; ilk çağrılarla 28. dakikada Sv 14).
// Sv 2→3 bedeli; toplamda Sv 10 ≈ 125, Sv 20 ≈ 875, Sv 60 ≈ 18.500 kitap (17.297 yarıya indi). Eski bedel (kov iadesi için) komkEpEski.
function komkEpGerek(sv) { return Math.ceil((1.5 * sv + 0.5 * sv * sv) / 2); } // 17.297 (Erdal: ikisi birden): seviye bedeli yarıya; harcanan kitap c.kh'de tutulduğu için Kov/toz iadesi bozulmaz
function komkEpEski(sv) { return Math.ceil(1.5 * sv); }
function komkRutbeSvg(c) {
  // rütbe görseli: kademeye göre (Er → Teğmen); yüzler miğferle gizli
  return '<img class="kmkrs kmkri" src="kucuk-krallik/rutbe/r' + Math.max(0, Math.min(4, (c || 1) - 1)) + '.webp" alt="" loading="lazy" decoding="async">';
}
/* ---------- rütbe kartı ayrıntısı: dokununca kart açılır, çevirince arka yüzde özellikleri ---------- */
const KOMK_RUTBE_BIO = [
  ['Surlarda nöbet tutan, mızrağını yeni kuşanmış genç asker. Komutanlarının izinden yürür, gördüğünü anlatır; anlattıkları ilk derslerdir.', 'A young soldier on the walls, new to the spear. He follows his commanders and tells what he saw; his tales are the first lessons.'],
  ['Bir avuç askerin başında, kamp ateşinin yanında acemilere düzeni öğreten tecrübeli nefer.', 'A seasoned soldier leading a handful of men, teaching order to recruits by the campfire.'],
  ['Talimgâhın sert sesi. Savaş düzenini, kalkan duvarını ve sabrı askerlere o öğretir.', 'The hard voice of the drill yard. He teaches battle order, the shield wall and patience.'],
  ['Pek çok seferden sağ dönmüş, kışlanın yaşayan hafızası. Bildikleri kitaplara geçer.', 'Back from many campaigns, the living memory of the barracks. What he knows goes into the books.'],
  ['Komutanların yanında savaş planlarını çizen genç subay. Notları en değerli bilgi kitaplarıdır.', 'A young officer drawing battle plans beside the commanders. His notes are the most valuable books.']
];
function komkRutbeSvSay(ep) { let sv = 1, t = 0; while (sv < 200) { const g = komkEpGerek(sv + 1); if (t + g > ep) break; t += g; sv++; } return sv; }
function komkEkE(n) { const s = n % 10, o = Math.floor(n / 10) % 10; const k = s ? ['', '’e', '’ye', '’e', '’e', '’e', '’ya', '’ye', '’e', '’a'][s] : ['', '’a', '’ye', '’a', '’a', '’ye', '’a', '’e', '’e', '’a'][o]; return n + (n % 100 === 0 ? '’e' : k); }
function komkRutbeArka(i) {
  const R = KOMK_RUTBE[i], K = komk(), n = (Array.isArray(K.rt) ? K.rt[i] : 0) || 0;
  const ol = String(Math.round(KOMK_OLAS[0] * R.w * 1000) / 10).replace('.', kkL(',', '.'));
  const sv = komkRutbeSvSay(R.ep), kat = R.ep / KOMK_RUTBE[0].ep;
  const sat = function (ic, a, b) { return '<div class="kbrs"><span>' + ic + ' ' + a + '</span><b>' + b + '</b></div>'; };
  return '<div class="kmk r0 kbark">' +
    '<div class="kbbas">' + '<img loading="lazy" src="kucuk-krallik/rutbe/r' + i + '.webp" alt="">' + '<div><b>' + kkEsc(kkL(R.ad[0], R.ad[1])) + '</b><small>' + kkL('Sıradan · Bilgi kartı', 'Common · Knowledge card') + '</small><small>' + kkL('Rütbe ' + (i + 1) + '/5', 'Rank ' + (i + 1) + '/5') + '</small></div></div>' +
    '<p class="kbbio">' + kkEsc(kkL(KOMK_RUTBE_BIO[i][0], KOMK_RUTBE_BIO[i][1])) + '</p>' +
    '<div class="kbrl">' +
    sat('📜', kkL('Kart başına', 'Per card'), '+' + R.ep + kkL(' bilgi kitabı', ' books')) +
    sat('🎲', kkL('Çağrıda gelme', 'Call chance'), '%' + ol) +
    sat('📦', kkL('Şimdiye kadar', 'So far'), fmt(n) + kkL(' kart · +', ' cards · +') + fmt(n * R.ep) + ' 📜') +
    (i ? sat('⚖️', kkL('Değeri', 'Worth'), kkL(String(kat).replace('.', ',') + ' Er kartı', kat + ' Private cards')) : '') +
    '</div>' +
    '<div class="kbyet"><b>' + kkL('Ne işe yarar?', 'What is it for?') + '</b>' +
    '<span>✦ ' + kkL('Gelir gelmez bilgi kitabına dönüşür; kart olarak saklanmaz.', 'Turns into knowledge books at once; it is not kept as a card.') + '</span>' +
    '<span>✦ ' + kkL('Bilgi kitabı komutan kartlarının seviyesini yükseltir: bu kart tek başına bir komutanı Sv 1’den Sv ' + komkEkE(sv) + ' çıkarmaya yeter.', 'Books level up commander cards: this card alone takes a commander from Lv 1 to Lv ' + sv + '.') + '</span>' +
    '<span>✦ ' + kkL('5 yıldızlı komutanlar uyanırken de kitap harcar (ilk uyanış ' + fmt(komkUyanGerek({}).g) + ' kitap).', '5-star commanders also spend books to awaken (first awakening ' + fmt(komkUyanGerek({}).g) + ' books).') + '</span></div>' +
    '<small class="kbalt">' + kkL('Karta dokun: çevir', 'Tap card to flip') + '</small></div>';
}
function komkRutbeDetay(i) {
  const R = KOMK_RUTBE[i]; if (!R || typeof kkMAc !== 'function') return;
  const n = (Array.isArray(komk().rt) ? komk().rt[i] : 0) || 0;
  const h = '<div class="kmkdt"><div class="kmkf dn" role="button" tabindex="0" aria-label="' + kkL('Kartı çevir', 'Flip the card') + '"><div class="kmkfi"><div class="kmkon">' + komkRutbeHtml(i, n, 1) + '</div><div class="kmkar">' + komkRutbeArka(i) + '</div></div></div></div>' +
    '<p class="eff" style="margin:8px 0 0"><small>📜 ' + kkL('Bilgi kitapların: <b>' + fmt(komk().ep || 0) + '</b>', 'Your knowledge books: <b>' + fmt(komk().ep || 0) + '</b>') + '</small></p>';
  kkMAc('🪖 ' + kkEsc(kkL(R.ad[0], R.ad[1])) + ' · ' + kkL('Rütbe kartı', 'Rank card'), h, function () { });
}
function komkRutbeHtml(rt, n, buyuk) {
  const R = KOMK_RUTBE[rt];
  return '<div class="kmk r0' + (buyuk ? ' buyuk' : '') + '"' + (buyuk ? '' : ' data-kmkrt="' + rt + '" role="button" tabindex="0"') + '><span class="kmkn">' + kkL('Sıradan', 'Common') + '</span>' + komkRutbeSvg(R.c) + '<b class="kmka">' + kkEsc(kkL(R.ad[0], R.ad[1])) + (n > 1 ? ' ×' + n : '') + '</b><small class="kmkd">' + kkL('Bilgi kartı', 'Knowledge card') + '</small><small class="kmks">+' + fmt(R.ep * (n || 1)) + ' 📜</small></div>';
}
// o: özel yetenekler [tür, seviye başına oran, birlik, w|a|wa]
// 17.393 (Erdal): türler dengelendi; 18 "genel" komutanın 12'sine ek birlik desteği verildi (eski yetenekleri aynen durur): piyade 4, mızrakçı 5, okçu 5, süvari 5, katapult 5, genel 6
const KOMK = [
  { id: 'fatih', ad: 'Fatih Sultan Mehmet', ne: 'Mehmed the Conqueror', d: 'Osmanlı · 1453', de: 'Ottoman · 1453', i: '🏰', r: 3, g: .045, o: [['agir', .05], ['birlik', .02, 'cat', 'w']] },
  { id: 'alparslan', ad: 'Alparslan', ne: 'Alp Arslan', d: 'Büyük Selçuklu · 1071', de: 'Seljuk · 1071', i: '🐎', r: 3, g: .045, o: [['birlik', .05, 'cav', 'w']] },
  { id: 'iskender', ad: 'Büyük İskender', ne: 'Alexander the Great', d: 'Makedonya · MÖ 331', de: 'Macedon · 331 BC', i: '👑', r: 3, g: .045, o: [['guc', .02], ['birlik', .02, 'spear', 'w']] },
  { id: 'cengiz', ad: 'Cengiz Han', ne: 'Genghis Khan', d: 'Moğol · 1206', de: 'Mongol · 1206', i: '🐺', r: 3, g: .045, o: [['hiz', .02], ['birlik', .02, 'cav', 'w']] },
  { id: 'napolyon', ad: 'Napolyon Bonapart', ne: 'Napoleon Bonaparte', d: 'Fransa · 1805', de: 'France · 1805', i: '🎖️', r: 3, g: .045, o: [['birlik', .06, 'cat', 'w'], ['guc', .01]] },
  { id: 'kanuni', ad: 'Kanuni Sultan Süleyman', ne: 'Suleiman the Magnificent', d: 'Osmanlı · 1526', de: 'Ottoman · 1526', i: '🌙', r: 3, g: .045, o: [['loot', .03], ['guc', .01], ['birlik', .02, 'inf', 'w']] },
  { id: 'hannibal', ad: 'Hannibal Barka', ne: 'Hannibal Barca', d: 'Kartaca · MÖ 216', de: 'Carthage · 216 BC', i: '🐘', r: 2, g: .04, o: [['taktik', .005]] },
  { id: 'suntzu', ad: 'Sun Tzu', ne: 'Sun Tzu', d: 'Çin · MÖ 500', de: 'China · 500 BC', i: '📜', r: 2, g: .04, o: [['gor', 1], ['taktik', .003]] },
  { id: 'mete', ad: 'Mete Han', ne: 'Modu Chanyu', d: 'Hun · MÖ 209', de: 'Xiongnu · 209 BC', i: '🏹', r: 2, g: .04, o: [['birlik', .05, 'arch', 'w']] },
  { id: 'sezar', ad: 'Jül Sezar', ne: 'Julius Caesar', d: 'Roma · MÖ 52', de: 'Rome · 52 BC', i: '🦅', r: 2, g: .04, o: [['birlik', .04, 'inf', 'wa']] },
  { id: 'selahaddin', ad: 'Selahaddin Eyyubi', ne: 'Saladin', d: 'Eyyubi · 1187', de: 'Ayyubid · 1187', i: '⚕️', r: 2, g: .04, o: [['yarali', .015]] },
  { id: 'barbaros', ad: 'Barbaros Hayreddin', ne: 'Hayreddin Barbarossa', d: 'Osmanlı · 1538', de: 'Ottoman · 1538', i: '⚓', r: 2, g: .04, o: [['loot', .05], ['birlik', .015, 'cat', 'w']] },
  { id: 'timur', ad: 'Timur', ne: 'Timur', d: 'Timurlu · 1402', de: 'Timurid · 1402', i: '⚔️', r: 2, g: .04, o: [['agir', .04]] },
  { id: 'yavuz', ad: 'Yavuz Sultan Selim', ne: 'Selim the Grim', d: 'Osmanlı · 1514', de: 'Ottoman · 1514', i: '🗡️', r: 2, g: .04, o: [['hiz', .015], ['guc', .01], ['birlik', .015, 'cat', 'w']] },
  { id: 'tomris', ad: 'Tomris Hatun', ne: 'Tomyris', d: 'Massaget · MÖ 530', de: 'Massagetae · 530 BC', i: '🔱', r: 1, g: .035, o: [['birlik', .03, 'spear', 'wa']] },
  { id: 'attila', ad: 'Attila', ne: 'Attila', d: 'Hun · 451', de: 'Hun · 451', i: '🔥', r: 1, g: .035, o: [['loot', .03], ['birlik', .015, 'arch', 'w']] },
  { id: 'bilge', ad: 'Bilge Kağan', ne: 'Bilge Khagan', d: 'Göktürk · 716', de: 'Göktürk · 716', i: '🐺', r: 1, g: .035, o: [['guc', .01], ['birlik', .015, 'arch', 'w']] },
  { id: 'jeanne', ad: 'Jeanne d’Arc', ne: 'Joan of Arc', d: 'Fransa · 1429', de: 'France · 1429', i: '🚩', r: 1, g: .035, o: [['yarali', .01], ['birlik', .015, 'spear', 'w']] },
  { id: 'richard', ad: 'Aslan Yürekli Richard', ne: 'Richard the Lionheart', d: 'İngiltere · 1191', de: 'England · 1191', i: '🦁', r: 1, g: .035, o: [['birlik', .03, 'inf', 'w']] },
  { id: 'baybars', ad: 'Baybars', ne: 'Baibars', d: 'Memlük · 1260', de: 'Mamluk · 1260', i: '🐆', r: 1, g: .035, o: [['birlik', .03, 'cav', 'w']] },
  // 15.21: on yeni komutan (3 efsane, 4 destansı, 3 nadir: eski oranla aynı)
  { id: 'halid', ad: 'Halid bin Velid', ne: 'Khalid ibn al-Walid', d: 'Râşidîn · 636', de: 'Rashidun · 636', i: '🏜️', r: 3, g: .045, o: [['hiz', .02], ['guc', .01], ['birlik', .02, 'cav', 'w']] },
  { id: 'scipio', ad: 'Scipio Africanus', ne: 'Scipio Africanus', d: 'Roma · MÖ 202', de: 'Rome · 202 BC', i: '🏛️', r: 3, g: .045, o: [['taktik', .007], ['birlik', .02, 'inf', 'w']] },
  { id: 'yisunsin', ad: 'Yi Sun-sin', ne: 'Yi Sun-sin', d: 'Kore · 1597', de: 'Korea · 1597', i: '🐢', r: 3, g: .045, o: [['yarali', .02], ['guc', .01], ['birlik', .02, 'cat', 'w']] },
  { id: 'belisarius', ad: 'Belisarius', ne: 'Belisarius', d: 'Bizans · 533', de: 'Byzantium · 533', i: '🛡️', r: 2, g: .04, o: [['taktik', .005]] },
  { id: 'sarlman', ad: 'Şarlman', ne: 'Charlemagne', d: 'Frank · 800', de: 'Franks · 800', i: '⚜️', r: 2, g: .04, o: [['birlik', .04, 'cav', 'wa']] },
  { id: 'nobunaga', ad: 'Oda Nobunaga', ne: 'Oda Nobunaga', d: 'Japonya · 1575', de: 'Japan · 1575', i: '🏯', r: 2, g: .04, o: [['birlik', .05, 'arch', 'w']] },
  { id: 'elcid', ad: 'El Cid', ne: 'El Cid', d: 'Kastilya · 1094', de: 'Castile · 1094', i: '🐴', r: 2, g: .04, o: [['hiz', .015], ['guc', .01]] },
  { id: 'boudica', ad: 'Boudica', ne: 'Boudica', d: 'Britanya · 60', de: 'Britain · AD 60', i: '⚡', r: 1, g: .035, o: [['loot', .03], ['birlik', .015, 'spear', 'w']] },
  { id: 'zenobia', ad: 'Zenobia', ne: 'Zenobia', d: 'Palmira · 270', de: 'Palmyra · AD 270', i: '🌴', r: 1, g: .035, o: [['birlik', .03, 'arch', 'w']] },
  { id: 'shaka', ad: 'Shaka Zulu', ne: 'Shaka Zulu', d: 'Zulu · 1818', de: 'Zulu · 1818', i: '🐃', r: 1, g: .035, o: [['birlik', .03, 'spear', 'wa']] },
  // 17.403 (Erdal: büyücü çok, öteki tiplere ekle): 16 yeni komutan (1 efsane, 8 destansı, 7 nadir); piyade, mızrakçı, okçu, süvari ve katapult 8'er oldu
  { id: 'musashi', ad: 'Miyamoto Musashi', ne: 'Miyamoto Musashi', d: 'Japonya · 1612', de: 'Japan · 1612', i: '⚔️', r: 2, g: .04, o: [['birlik', .05, 'inf', 'w']] },
  { id: 'hardrada', ad: 'Harald Hardrada', ne: 'Harald Hardrada', d: 'Norveç · 1066', de: 'Norway · 1066', i: '🪓', r: 2, g: .04, o: [['loot', .05], ['birlik', .015, 'inf', 'w']] },
  { id: 'spartakus', ad: 'Spartaküs', ne: 'Spartacus', d: 'Trakya · MÖ 73', de: 'Thrace · 73 BC', i: '⛓️', r: 1, g: .035, o: [['birlik', .03, 'inf', 'wa']] },
  { id: 'wallace', ad: 'William Wallace', ne: 'William Wallace', d: 'İskoçya · 1297', de: 'Scotland · 1297', i: '🏴', r: 1, g: .035, o: [['guc', .01], ['birlik', .015, 'inf', 'w']] },
  { id: 'kiros', ad: 'Büyük Kiros', ne: 'Cyrus the Great', d: 'Pers · MÖ 539', de: 'Persia · 539 BC', i: '🦁', r: 2, g: .04, o: [['hiz', .015], ['guc', .01], ['birlik', .015, 'spear', 'w']] },
  { id: 'pirus', ad: 'Kral Pirus', ne: 'Pyrrhus of Epirus', d: 'Epir · MÖ 280', de: 'Epirus · 280 BC', i: '🐘', r: 2, g: .04, o: [['birlik', .05, 'spear', 'w']] },
  { id: 'lautaro', ad: 'Lautaro', ne: 'Lautaro', d: 'Mapuçe · 1553', de: 'Mapuche · 1553', i: '🌋', r: 2, g: .04, o: [['birlik', .04, 'spear', 'wa']] },
  { id: 'henry5', ad: 'V. Henry', ne: 'Henry V', d: 'İngiltere · 1415', de: 'England · 1415', i: '👑', r: 3, g: .045, o: [['birlik', .05, 'arch', 'w']] },
  { id: 'zhuge', ad: 'Zhuge Liang', ne: 'Zhuge Liang', d: 'Çin · 228', de: 'China · AD 228', i: '🪶', r: 2, g: .04, o: [['taktik', .003], ['birlik', .02, 'arch', 'w']] },
  { id: 'ramses', ad: 'II. Ramses', ne: 'Ramesses II', d: 'Mısır · MÖ 1274', de: 'Egypt · 1274 BC', i: '☀️', r: 2, g: .04, o: [['birlik', .04, 'arch', 'wa']] },
  { id: 'murat', ad: 'Joachim Murat', ne: 'Joachim Murat', d: 'Fransa · 1807', de: 'France · 1807', i: '🎠', r: 2, g: .04, o: [['birlik', .05, 'cav', 'w']] },
  { id: 'lubu', ad: 'Lu Bu', ne: 'Lü Bu', d: 'Çin · 192', de: 'China · AD 192', i: '🐎', r: 1, g: .035, o: [['birlik', .03, 'cav', 'w']] },
  { id: 'vercingetorix', ad: 'Vercingetorix', ne: 'Vercingetorix', d: 'Galya · MÖ 52', de: 'Gaul · 52 BC', i: '🐓', r: 1, g: .035, o: [['yarali', .01], ['birlik', .015, 'cav', 'w']] },
  { id: 'demetrius', ad: 'Demetrius', ne: 'Demetrius the Besieger', d: 'Makedonya · MÖ 305', de: 'Macedon · 305 BC', i: '🪜', r: 1, g: .035, o: [['birlik', .03, 'cat', 'w']] },
  { id: 'zizka', ad: 'Jan Žižka', ne: 'Jan Žižka', d: 'Bohemya · 1420', de: 'Bohemia · 1420', i: '🛞', r: 1, g: .035, o: [['birlik', .03, 'cat', 'wa']] },
  { id: 'gustav', ad: 'Gustav Adolf', ne: 'Gustavus Adolphus', d: 'İsveç · 1631', de: 'Sweden · 1631', i: '❄️', r: 1, g: .035, o: [['guc', .01], ['birlik', .015, 'cat', 'w']] }
];
const KOMK_YMAX = 5;
const KOMK_OZK = .25; // kart etkileri ölçeği: yetenek ve komutan gücü seviye başına küçük artar
// portre görseli olan komutanlar: kucuk-krallik/komutan/<id>.webp (olmayanlarda emoji kalır)
const KOMK_RESIM = { fatih: 1, alparslan: 1, iskender: 1, cengiz: 1, napolyon: 1, kanuni: 1, hannibal: 1, suntzu: 1, mete: 1, sezar: 1, selahaddin: 1, barbaros: 1, timur: 1, yavuz: 1, tomris: 1, attila: 1, bilge: 1, jeanne: 1, richard: 1, baybars: 1, halid: 1, scipio: 1, yisunsin: 1, belisarius: 1, sarlman: 1, nobunaga: 1, elcid: 1, boudica: 1, zenobia: 1, shaka: 1, musashi: 1, hardrada: 1, spartakus: 1, wallace: 1, kiros: 1, pirus: 1, lautaro: 1, henry5: 1, zhuge: 1, ramses: 1, murat: 1, lubu: 1, vercingetorix: 1, demetrius: 1, zizka: 1, gustav: 1 };
function komkSimge(def, var_) { if (!var_ && !KOMK_RESIM[def.id]) return '<span class="kmki">❔</span>'; if (KOMK_RESIM[def.id]) return '<img class="kmkp" src="kucuk-krallik/komutan/' + def.id + '.webp" alt="" loading="lazy" decoding="async">'; return '<span class="kmki">' + def.i + '</span>'; }

function komk() {
  if (S.komk && S.komk.k) return S.komk;
  S.komk = { k: {}, ak: null, gun: -1, n: 0, p: 0, p3: 0 };
  // eski komutanı karta çevir: adı tarihte varsa o kart, yoksa krallığın ilk komutanı olarak özel kart
  const e = S.komutan;
  if (e) {
    const ad = String(e.ad || '').toLocaleLowerCase('tr').replace(/\s+/g, '');
    const es = { alparslan: 'alparslan', timur: 'timur', tomris: 'tomris', mete: 'mete', metehan: 'mete', atilla: 'attila', attila: 'attila', baybars: 'baybars' };
    let id = es[ad];
    if (!id) { id = 'eski'; S.komk.eski = { ad: e.ad, i: e.cr || '🎖️', tip: e.tip === 'hazine' ? 'hazine' : 'komuta' }; }
    S.komk.k[id] = { sv: Math.max(1, e.sv || 1), y: 1, t: Date.now() };
    S.komk.ak = id; komkSenk();
  }
  return S.komk;
}
function komkDef(id) {
  if (id === 'eski') { const x = (S.komk && S.komk.eski) || { ad: 'Komutan', i: '🎖️', tip: 'komuta' }; return { id: 'eski', ad: x.ad, ne: x.ad, d: 'Krallığın ilk komutanı', de: 'The kingdom’s first commander', i: x.i, r: 1, g: x.tip === 'hazine' ? .015 : .04, o: x.tip === 'hazine' ? [['loot', .05]] : [], eski: 1 }; }
  return KOMK.find(function (k) { return k.id === id; }) || null;
}
function komkAd(def) { return def.eski ? def.ad : kkL(def.ad, def.ne); }
// 5★ ve Sv 60'tan sonra gelişme Uyanış ile sürer: her uyanış sınırı +10 seviye ve etkileri +%8 artırır (en çok 10)
const KOMK_UMAX = 10;
function komkCap(c) { return Math.min(60, 10 + 10 * (c.y || 1)) + 10 * (c.u || 0); }
function komkYC(c) { return (1 + .1 * ((c.y || 1) - 1)) * (1 + .08 * (c.u || 0)); } // yıldız ve uyanış çarpanı
function komkUyanGerek(c) { const u = c.u || 0; return { p: u + 1, cr: 3 * (u + 1), g: 150 * (u + 1) }; } // g: bilgi kitabı
function komkUyanabilir(c) { return (c.y || 1) >= KOMK_YMAX && (c.sv || 1) >= komkCap(c) && (c.u || 0) < KOMK_UMAX; }
function komkAktif() { const K = komk(), id = K.ak, c = id && K.k[id], def = c && komkDef(id); return def ? { id: id, c: c, def: def } : null; }
function komkSenk() {
  const K = S.komk, id = K && K.ak, c = id && K.k[id], def = c && komkDef(id); if (!def) return;
  S.komutan = S.komutan || { eq: { kilic: 0, zirh: 0, sancak: 0 }, yet: [] };
  S.komutan.kart = id; S.komutan.ad = komkAd(def); S.komutan.cr = def.i; S.komutan.sv = c.sv; S.komutan.tip = def.o.some(function (x) { return x[0] === 'loot'; }) && def.g < .02 ? 'hazine' : 'komuta';
}
function komkYap(id) { const K = komk(); if (!K.k[id]) return; K.ak = id; komkSenk(); try { sfx('win'); } catch (e) { } toast(komkDef(id).i + ' ' + kkL(komkAd(komkDef(id)) + ' kale komutanı oldu: kalende savunmayı o yönetir', komkAd(komkDef(id)) + ' is now castle commander: they lead your castle’s defence')); save(); render(); }
// aktif kartın değerleri
// 17.228: ruhen uyanmış kartta ikinci yetenek ilklerin ardına eklenir (ruhuyanis.js)
function komkO(def, c) { const y = c && c.y2 && typeof komkY2O === 'function' ? komkY2O(def) : null; return y ? def.o.concat([y]) : def.o; }
function komkOz(tur) { const A = komkAktif(); if (!A) return []; return komkO(A.def, A.c).filter(function (x) { return x[0] === tur; }).map(function (x) { return { x: KOMK_OZK * x[1] * (A.c.sv || 1) * komkYC(A.c), b: x[2], w: x[3] }; }); }
function komkGucOran(k) { const A = komkAktif(); if (!A) return k && k.tip === 'hazine' ? .004 : .01; return KOMK_OZK * A.def.g * (typeof komkLidCarp === 'function' ? komkLidCarp(A.def) : 1) * komkYC(A.c) + komkOz('guc').reduce(function (a, o) { return a + o.x / (A.c.sv || 1); }, 0); }
function komkLootOran() { return komkOz('loot').reduce(function (a, o) { return a + o.x; }, 0); }
function komkKoleksiyon() { const K = komk(); let n = 0, y = 0; for (const id in K.k) { n++; y += Math.max(0, (K.k[id].y || 1) - 1) + (K.k[id].u || 0); } return 1 + .01 * n + .005 * y; }
function komkOzelGuc() { const t = window._kkHedefTur, agir = t === 'lord' || t === 'boss' || t === 'ejder'; let m = komkKoleksiyon(); if (agir) komkOz('agir').forEach(function (o) { m *= 1 + o.x; }); return m; }
function komkBirlik(u, t) { let m = typeof komkSDCarp === 'function' ? komkSDCarp(t) : 1; komkOz('birlik').forEach(function (o) { if (o.b === u && o.w.indexOf(t) >= 0) m *= 1 + o.x; }); return m; }
function komkHiz() { let m = 1; komkOz('hiz').forEach(function (o) { m *= Math.max(.5, 1 - o.x); }); return Math.max(.5, m); }
function komkTaktik() { return Math.min(.2, komkOz('taktik').reduce(function (a, o) { return a + o.x; }, 0)); }
function komkGor() { return komkOz('gor').length > 0; }
function komkYarali() { return Math.min(.4, komkOz('yarali').reduce(function (a, o) { return a + o.x; }, 0)); }
function komkOzelMetin(def, c) {
  const sv = (c && c.sv) || 1, yc = c ? komkYC(c) : 1, yn = function (x, mx) { const v = Math.round(KOMK_OZK * x * sv * yc * 1000) / 10; return String(mx ? Math.min(mx, v) : v).replace('.', kkL(',', '.')); }, y = function (x) { return yn(x); };
  const BN = { cav: ['süvari', 'cavalry'], arch: ['okçu', 'archer'], inf: ['piyade', 'infantry'], spear: ['mızrakçı', 'spearman'], cat: ['katapult', 'catapult'], mage: ['büyücü', 'mage'] };
  return def.o.map(function (o) {
    const t = o[0];
    if (t === 'agir') return kkL('Lord, ejder ve kuşatmaya karşı güç +%' + y(o[1]), 'Power vs lords, dragons and siege +' + y(o[1]) + '%');
    if (t === 'birlik') { const b = BN[o[2]] || [o[2], o[2]]; return kkL(b[0] + (o[3] === 'wa' ? ' vuruşu ve canı +%' : ' vuruşu +%') + y(o[1]), b[1] + (o[3] === 'wa' ? ' attack and health +' : ' attack +') + y(o[1]) + '%'); }
    if (t === 'guc') return kkL('Ek savaş gücü +%' + y(o[1]), 'Extra battle power +' + y(o[1]) + '%');
    if (t === 'loot') return kkL('Ganimet +%' + y(o[1]), 'Loot +' + y(o[1]) + '%');
    if (t === 'hiz') return kkL('Seferler %' + yn(o[1], 50) + ' daha hızlı', 'Marches ' + yn(o[1], 50) + '% faster');
    if (t === 'taktik') return kkL('Taktik üstünlüğü +%' + yn(o[1], 20), 'Tactic edge +' + yn(o[1], 20) + '%');
    if (t === 'gor') return kkL('Düşmanın taktiğini kesin görür', 'Always sees the enemy tactic');
    if (t === 'buyu') return typeof mstMetin === 'function' ? '✨ ' + mstMetin(o[2], c) : '';
    if (t === 'yarali') return kkL('Ölenlerin +%' + yn(o[1], 40) + '’i yaralı döner', '+' + yn(o[1], 40) + '% of the fallen return wounded');
    return '';
  }).filter(Boolean).concat(def.id && c && c.y2 && typeof komkY2Metin === 'function' && komkY2Def(def) ? ['☯ ' + komkY2Ad(def) + ': ' + komkY2Metin(def, c)] : []);
}
function komkKartHtml(def, c, o) {
  o = o || {}; const var_ = !!c, nad = KOMK_NAD[def.r] || KOMK_NAD[1];
  const yl = var_ ? '★'.repeat(c.y || 1) + '<i>' + '★'.repeat(KOMK_YMAX - (c.y || 1)) + '</i>' : '';
  let h = '<div class="kmk r' + def.r + (var_ ? '' : ' yok') + (o.buyuk ? ' buyuk' : '') + (o.ak ? ' ak' : '') + '"' + (o.tik ? ' data-kmk="' + def.id + '" role="button" tabindex="0"' : '') + '>' +
    '<span class="kmkn">' + kkL(nad[0], nad[1]) + '</span>' + komkTipRozet(def) + komkSimge(def, var_) + '<b class="kmka">' + kkEsc(komkAd(def)) + '</b><small class="kmkd">' + kkEsc(kkL(def.d, def.de)) + '</small>' +
    (var_ ? '<span class="kmky">' + yl + (c && c.u ? '<em class="kmku">✦' + c.u + '</em>' : '') + (c && c.y2 ? '<em class="kmky2" title="' + kkL('Ruh uyanışı', 'Soul awakening') + '">☯</em>' : '') + '</span><small class="kmks">' + kkL('Sv ', 'Lv ') + c.sv + '/' + komkCap(c) + ((c.y || 1) < KOMK_YMAX && c.p ? ' · ' + kkL('parça ', 'shard ') + c.p + '/' + (c.y || 1) : '') + ((c.y || 1) >= KOMK_YMAX && c.up ? ' · ✦' + c.up : '') + (c.tzk ? ' · ✨' : '') + '</small>' : '');
  if (o.buyuk && !o.sade) h += '<div class="kmke">' + [kkL('Savaş gücü +%', 'Battle power +') + Math.round(def.g * (typeof komkLidCarp === 'function' ? komkLidCarp(def) : 1) * (c ? c.sv * komkYC(c) : 1) * 100) + kkL('', '%')].concat(komkOzelMetin(def, c)).map(function (x) { return '<span>' + kkEsc(x) + '</span>'; }).join('') + '</div>';
  if (o.ak) h += '<span class="kmkb">🏰 ' + kkL('Kale komutanı', 'Castle commander') + '</span>';
  return h + '</div>';
}
/* ---------- çağrı ---------- */
// kart çağrısı: sabit mücevher fiyatı (mucevher.js)
function komkSahip() { const K = S.komk && S.komk.k ? S.komk.k : {}; return Object.keys(K).filter(function (id) { return id !== 'eski'; }).length; }
function komkFiyat() { return typeof MC_CAGRI !== 'undefined' ? MC_CAGRI : 100; } // mücevher, sabit
/* çantadaki kart çağrıları önce kullanılır: tek çağrıda 1, 10’luda en çok 9 (1’i zaten bedava); eksiği mücevherle */
function komkEsya() { try { return (S.canta && S.canta.kartc) || 0; } catch (e) { return 0; } }
function komkOdeme(adet) { const f = komkFiyat(), e = komkEsya(), ucretli = adet === 10 ? 9 : 1, kul = Math.min(e, ucretli); return { e: kul, g: (ucretli - kul) * f }; }
function komkDugme(adet) { const o = komkOdeme(adet); return '🎴 ' + kkL(adet === 10 ? '10 çağrı' : 'Çağır', adet === 10 ? '10 calls' : 'Call') + ' <small class="kmkfy">' + (o.e ? '🎟️ ' + o.e + (o.g ? ' + 💎 ' + fmt(o.g) : '') : '💎 ' + fmt(o.g)) + '</small>'; }
function komkFiyatNot() { return ''; }
function komkBugun() { try { return dayNo(); } catch (e) { return Math.floor(Date.now() / 864e5); } }
/* ücretsiz çağrı 8 saatte bir (16.14). K.bz = son ücretsiz çağrının zamanı (ms). Eski kayıtta yalnız K.gun (gün no) vardı:
   bugün kullanılmışsa günün başında kullanılmış sayılır, böylece kimse eskisinden daha uzun beklemez. */
const KOMK_BZ_SURE = 8 * 3600e3;
function komkBzSon(K) { if (K.bz) return K.bz; if (K.gun != null && K.gun === komkBugun()) { const d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); } return 0; }
function komkBzKalan(K) { const s = komkBzSon(K || komk()); return s ? Math.max(0, s + KOMK_BZ_SURE - Date.now()) : 0; }
function komkBzYaz(ms) { const t = Math.ceil(ms / 1000), p = function (n) { return (n < 10 ? '0' : '') + n; }; return p(Math.floor(t / 3600)) + ':' + p(Math.floor(t % 3600 / 60)) + ':' + p(t % 60); }
function komkBzTik() {
  const L = document.querySelectorAll('[data-kmkbz]'); if (!L.length) return;
  const k = komkBzKalan(); if (!k) { const el = $('komk'); if (el) { el._h = ''; komkRender(); } return; }
  L.forEach(function (x) { x.textContent = komkBzYaz(k); });
}
function komkNadirlik(kaynak) {
  const K = komk(); let r;
  if (kaynak === 'tac') r = Math.random() < KOMK_TAC3 ? 3 : 2;
  else if (kaynak === 'boss') r = Math.random() < KOMK_BOSS3 ? 3 : 2;
  else { const x = Math.random(), O = KOMK_OLAS; r = x < O[3] ? 3 : x < O[3] + O[2] ? 2 : x < O[3] + O[2] + O[1] ? 1 : 0; if (r === 0 && kaynak !== 'altin') r = 1; } // ücretsiz çağrı, lord ve ejder ganimeti rütbe kartı vermez: hep komutan
  if (kaynak !== 'tac' && kaynak !== 'boss') { if (K.p >= KOMK_PITY2 - 1 && r < 2) r = 2; if (K.p3 >= KOMK_PITY3 - 1) r = 3; }
  K.p = r >= 2 ? 0 : (K.p || 0) + 1; K.p3 = r >= 3 ? 0 : (K.p3 || 0) + 1;
  return r;
}
/* 17.403 (Erdal: "tip seç"): oyuncunun başlattığı çağrılarda (ücretsiz, mücevher, taç) bir asker tipine öncelik verilebilir. Nadirlik önce ve
   eskisi gibi belirlenir; gelen komutan KOMK_TIPP olasılıkla seçilen tipten, kalanında o nadirlikteki bütün kartlardan çekilir.
   O nadirlikte seçilen tipten kart yoksa seçim etkisizdir. Kayıt: S.komk.tip ('' = karışık). Lord, ejder ve kuşatma ganimetine karışmaz. */
const KOMK_TIPP = .5;
function komkHavuz(r) { return KOMK.filter(function (k) { return k.r === r && (!k.m || (typeof mstAcik === 'function' && mstAcik())); }); } // 17.173: mistik kartlar Krallık çağından
function komkTipSec() { const t = komk().tip; return t && KOMK_TIP[t] && KOMK.some(function (d) { return komkTip(d) === t; }) ? t : ''; }
function komkTipHavuz(r, t) { return komkHavuz(r).filter(function (k) { return komkTip(k) === t; }); }
// nadirliği belli olan bir çağrıda bu kartın gelme payı (0–1); t: öncelikli tip
function komkPay(def, t) {
  const H = komkHavuz(def.r); if (H.indexOf(def) < 0) return 0;
  const T = t ? komkTipHavuz(def.r, t) : [];
  return T.length ? (1 - KOMK_TIPP) / H.length + (komkTip(def) === t ? KOMK_TIPP / T.length : 0) : 1 / H.length;
}
// kart çek; sonucu döndürür {def, yeni, y, iade}
function komkCek(kaynak) {
  const K = komk(), r = komkNadirlik(kaynak);
  K.n = (K.n || 0) + 1;
  if (r === 0) { let x = Math.random(), i = 0; for (; i < KOMK_RUTBE.length - 1; i++) { if (x < KOMK_RUTBE[i].w) break; x -= KOMK_RUTBE[i].w; } K.ep = (K.ep || 0) + KOMK_RUTBE[i].ep; if (!Array.isArray(K.rt)) K.rt = [0, 0, 0, 0, 0]; K.rt[i] = (K.rt[i] || 0) + 1; return { rutbe: i, ep: KOMK_RUTBE[i].ep }; }
  const tip = kaynak === 'altin' || kaynak === 'bedava' || kaynak === 'tac' ? komkTipSec() : '', T = tip && Math.random() < KOMK_TIPP ? komkTipHavuz(r, tip) : [];
  const L = T.length ? T : komkHavuz(r), def = L[(Math.random() * L.length) | 0];
  const c = K.k[def.id]; let sonuc;
  const tz = c && typeof ktzCekKopya === 'function' ? ktzCekKopya(def, c) : null; // 17.257: kopyası toza dönen ya da tam ustalaşmış kart (toz.js)
  if (!c) { K.k[def.id] = { sv: 1, y: 1, t: Date.now() }; sonuc = { def: def, yeni: 1, y: 1 }; }
  else if (tz) sonuc = tz;
  else if ((c.y || 1) < KOMK_YMAX) { c.p = (c.p || 0) + 1; if (c.p >= (c.y || 1)) { c.y = (c.y || 1) + 1; c.p = 0; sonuc = { def: def, y: c.y }; } else sonuc = { def: def, parca: c.p, gerek: c.y || 1 }; }
  else { const g = [0, 20, 50, 120][def.r] || 20; /* tekrar çıkan 5★ kart: bilgi kitabı */ K.ep = (K.ep || 0) + g; const upOk = (c.u || 0) < KOMK_UMAX || (!c.y2 && typeof KOMK_Y2 !== 'undefined' && KOMK_Y2[def.id]); /* 17.257: 10 uyanışta da ruh uyanışı için parça birikir */ if (upOk) c.up = (c.up || 0) + 1; sonuc = { def: def, y: c.y, iade: g, up: upOk ? c.up : 0 }; }
  if (!K.ak) { K.ak = def.id; komkSenk(); sonuc.ak = 1; }
  try { if (S.komutan && !S.komutan.kart) komkSenk(); } catch (e) { }
  return sonuc;
}
function komkSonucMetin(s) {
  if (s.rutbe != null) return kkL(KOMK_RUTBE[s.rutbe].ad[0] + ' kartı: +' + s.ep + ' bilgi kitabı', KOMK_RUTBE[s.rutbe].ad[1] + ' card: +' + s.ep + ' knowledge books');
  const ad = komkAd(s.def);
  if (s.toz) return kkL(ad + ': kopya toza döndü, +' + fmt(s.toz) + ' toz', ad + ': duplicate turned to dust, +' + fmt(s.toz) + ' dust');
  return s.yeni ? kkL('Yeni komutan kartı: ' + ad, 'New commander card: ' + ad) : s.parca ? kkL(ad + ': yıldız parçası ' + s.parca + '/' + s.gerek, ad + ': star shard ' + s.parca + '/' + s.gerek) : s.iade ? (s.up ? kkL(ad + ': uyanış parçası ' + s.up + ' · +' + fmt(s.iade) + ' 📜', ad + ': awakening shard ' + s.up + ' · +' + fmt(s.iade) + ' 📜') : kkL(ad + ' zaten 5 yıldız: +' + fmt(s.iade) + ' 📜', ad + ' is already 5 stars: +' + fmt(s.iade) + ' 📜')) : kkL(ad + ' ★' + s.y + ' oldu', ad + ' reached ★' + s.y);
}
// komutan sistemi Kasaba çağında açılır (Köy'de kazanılan kart çağrıları çantada bekler); daha önce komutanı olan kayıtlarda açık kalır
function komkAcik() { try { return stg(S.lv) >= 2 || Object.keys(komk().k || {}).length > 0; } catch (e) { return true; } }
function komkKilitHtml() {
  const n = komkEsya();
  return '<p class="eff" style="margin:0 0 8px">🔒 ' + kkL('Komutanlar <b>Kasaba çağında</b> açılır. Kasaba’da ilk komutanın hediye, bu sekmeden çağırırsın; sonra kart çağırıp koleksiyonunu büyütürsün.', 'Commanders open in the <b>Town age</b>. Your first commander is a gift in the Town age, called from this tab; then you call cards and grow your collection.') + '</p>' +
    (n ? '<p class="eff" style="margin:0 0 8px">🎴 ' + kkL('Çantanda <b>' + n + '</b> kart çağrısı Kasaba’yı bekliyor.', '<b>' + n + '</b> card calls in your bag are waiting for the Town.') + '</p>' : '') +
    (typeof kkCagSartAc === 'function' ? '<div class="btns"><button class="sm g" data-kmkcag="1">🏰 ' + kkL('Kasaba için şartlar', 'Town requirements') + '</button></div>' : '');
}
// 17.342: harcanan taç S.crH'de sayılır; üretim, güç ve yetenek puanı bonusu kazanılan taca bakar (kkTacKaz), harcayınca düşmez
function kkTacHarca(n) { S.cr = Math.max(0, (S.cr || 0) - n); S.crH = (S.crH || 0) + n; }
function komkCagir(tur) {
  if (!komkAcik()) return toast(kkL('🔒 Komutan çağrısı Kasaba çağında açılır', '🔒 Commander calls open in the Town age'));
  const K = komk(), bugun = komkBugun(); let kaynak = 'altin', adet = 1;
  if (tur === 'bedava') { if (komkBzKalan(K) > 0) return; K.bz = Date.now(); K.gun = bugun; kaynak = 'bedava'; }
  else if (tur === 'tac') { if ((S.cr || 0) < 1) return toast(kkL('1 taç gerek', '1 crown needed')); kkTacHarca(1); kaynak = 'tac'; }
  else { adet = tur === 'on' ? 10 : 1; const o = komkOdeme(adet); if ((S.mc || 0) < o.g) { toast(kkL('💎 ' + fmt(o.g) + ' mücevher gerek', '💎 ' + fmt(o.g) + ' gems needed')); if (typeof mcPanel === 'function') setTimeout(mcPanel, 200); return; } S.mc = (S.mc || 0) - o.g; if (o.e) { const C = canta(); C.kartc = Math.max(0, (C.kartc || 0) - o.e); if (!C.kartc) delete C.kartc; try { cantaRozet(); } catch (e) { } } }
  const S1 = []; for (let i = 0; i < adet; i++) S1.push(komkCek(kaynak));
  try { sfx('win'); } catch (e) { }
  save(); render(); komkGoster(S1);
}
function komkGoster(L) {
  const K = komk();
  const rt = {}; L.forEach(function (s) { if (s.rutbe != null) rt[s.rutbe] = (rt[s.rutbe] || 0) + 1; });
  const rutbeler = Object.keys(rt).sort(function (a, b) { return b - a; }).map(function (i, j) { return '<div class="kmkc" data-cg="#7d8a6a">' + komkRutbeHtml(+i, rt[i]) + '<small class="kmkr">' + (j ? '' : kkL('toplam 📜 ', 'total 📜 ') + fmt(K.ep || 0)) + '</small></div>'; }).join('');
  L = L.filter(function (s) { return s.rutbe == null; });
  const kartlar = rutbeler + L.map(function (s) { return '<div class="kmkc" data-cg="' + (['#7d8a6a', '#4f8fd0', '#9a5bd6', '#d6a33a'][s.def.r] || '#4f8fd0') + '"' + (s.def.r >= 3 || s.yeni ? ' data-cgf="1"' : '') + '>' + komkKartHtml(s.def, K.k[s.def.id], { tik: 1 }) + '<small class="kmkr' + (s.yeni ? ' yeni' : '') + '">' + kkEsc(s.yeni ? kkL('YENİ!', 'NEW!') : s.toz ? '+' + fmt(s.toz) + ' ✨' : s.parca ? kkL('parça ', 'shard ') + s.parca + '/' + s.gerek : s.iade ? (s.up ? '✦' + kkL(' parça ', ' shard ') + s.up + ' · ' : '') + '+' + fmt(s.iade) + ' 📜' : '★' + s.y + '!') + '</small></div>'; }).join('');
  // tekrar çağır: aynı pencereden devam
  const f1 = komkOdeme(1).g, f10 = komkOdeme(10).g, g = S.mc || 0, cr = S.cr || 0;
  const dev = '<div class="kmkdv"><button class="sm" data-kmkc="bir"' + (g < f1 ? ' disabled' : '') + '>' + komkDugme(1) + '</button><button class="sm" data-kmkc="on"' + (g < f10 ? ' disabled' : '') + '>' + komkDugme(10) + '</button>' + (cr >= 1 ? '<button class="sm g" data-kmkc="tac">👑 ' + kkL('Taçla çağır (Destansı+)', 'Crown call (Epic+)') + ' · ' + cr + kkL(' taç', ' crowns') + '</button>' : '') + '</div>';
  kkMAc('🎴 ' + kkL('Komutan çağrısı', 'Commander call'), '<div class="kmkg' + (L.length + Object.keys(rt).length === 1 ? ' tek' : '') + '">' + kartlar + '</div><p class="eff" style="margin:8px 0 0"><small>' + kkL('Karta dokun: ayrıntılar, yetenek ağacı ve kale komutanı yap.', 'Tap a card: details, talent tree and make castle commander.') + '</small></p>' + dev, function (e, b) {
    if (b && b.dataset.kmkc) { if (!b.disabled) komkCagir(b.dataset.kmkc); return; }
    const k = e.target.closest('[data-kmk]'); if (k) komkDetay(k.dataset.kmk);
  });
  try { if (typeof kkCagriEfekt === 'function') kkCagriEfekt(document.querySelector('#kkM .kmkg')); } catch (e) { } // kartlar kapalı gelir, dönerek açılır (efekt.js)
  if (!document.getElementById('kmkdvSt')) { const st = document.createElement('style'); st.id = 'kmkdvSt'; st.textContent = '.kmkkov{color:var(--lack)!important}.kmkdv{position:sticky;bottom:-16px;display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:10px -16px -16px;padding:10px 16px 14px;background:var(--paper,var(--card));border-top:1px solid var(--line)}.kmkdv button{min-width:0;padding-left:6px;padding-right:6px;line-height:1.2}.kmkdv .kmkfy{display:block;white-space:nowrap;opacity:.9}.kmkdv button:nth-child(3){grid-column:1/-1}'; document.head.appendChild(st); }
}
// henüz sahip olunmayan kart: arka yüzü (biyografi, değerler, yetenek) ve nasıl elde edileceği
function komkOnizle(id) {
  const def = komkDef(id); if (!def) return; const O = KOMK_OLAS, n = komkHavuz(def.r).length, tip = komkTipSec(), p = komkPay(def, tip), kil = !p; // p: seçili öncelikli tiple bu kartın payı; kil: mistik kart, çağı gelmedi
  const yuz = function (x) { return String(Math.round(x * 1000) / 10).replace('.', kkL(',', '.')); };
  const yol = def.r === 3 ? kkL('Normal çağrıda %' + yuz(O[3] * p) + ' (Efsanevi %' + yuz(O[3]) + ', ' + n + ' kart arasından) · Taçla çağrıda %' + yuz(KOMK_TAC3 * p) + ' · Dünya Kuşatması’nı kırınca %' + yuz(KOMK_BOSS3 / n) + ' · en geç 60 çağrıda bir Efsanevi kesin', 'Normal call ' + yuz(O[3] * p) + '% (Legendary ' + yuz(O[3]) + '%, among ' + n + ') · Crown call ' + yuz(KOMK_TAC3 * p) + '% · World Siege ' + yuz(KOMK_BOSS3 / n) + '% · a Legendary at least every 60 calls')
    : def.r === 2 ? kkL('Normal çağrıda %' + yuz(O[2] * p) + ' (Destansı %' + yuz(O[2]) + ', ' + n + ' kart arasından) · Taçla çağrıda %' + yuz((1 - KOMK_TAC3) * p) + ' · lord ve ejder zaferlerinden de gelebilir · en geç 10 çağrıda bir Destansı kesin', 'Normal call ' + yuz(O[2] * p) + '% (Epic ' + yuz(O[2]) + '%, among ' + n + ') · Crown call ' + yuz((1 - KOMK_TAC3) * p) + '% · also from lord and dragon victories · an Epic at least every 10 calls')
    : kkL('Normal çağrıda %' + yuz(O[1] * p) + ' (Nadir %' + yuz(O[1]) + ', ' + n + ' kart arasından) · lord ve ejder zaferlerinden de gelebilir', 'Normal call ' + yuz(O[1] * p) + '% (Rare ' + yuz(O[1]) + '%, among ' + n + ') · also from lord and dragon victories');
  const h = komkOk(-1, id) + '<div class="kmkdt">' + (typeof komkCevirHtml === 'function' ? komkCevirHtml(def, null, { arka: 1 }) : komkKartHtml(def, null, { buyuk: 1 })) + '</div>' + komkOk(1, id) + '</div>' +
    '<p class="eff" style="margin:10px 0 0"><b>🔒 ' + kkL('Henüz sende yok', 'Not in your collection yet') + '</b><small class="kkDet" style="display:block">' + kkEsc(kil ? kkL('Mistik komutanlar Krallık çağında çağrılara katılır.', 'Mystic commanders join the calls in the Kingdom age.') : yol + (tip ? ' · 🎯 ' + kkL('öncelikli tip: ', 'preferred type: ') + kkL(KOMK_TIP[tip][1], KOMK_TIP[tip][2]) : '')) + '</small></p>' +
    (typeof ktzOnizleHtml === 'function' ? ktzOnizleHtml(def) : '');
  kkMAc(def.i + ' ' + kkEsc(komkAd(def)), h, function (e, b) { if (b && b.dataset.kmkgz) komkGez(id, +b.dataset.kmkgz); if (b && b.dataset.ktzal && !b.disabled) { ktzKartAl(id); if (komk().k[id]) komkDetay(id); } });
}
// 15.29: kart penceresindeki ‹ › okları: Komutan sekmesindeki sırayla bir önceki / sonraki karta geçer
// 17.402 (Erdal): oklar yalnız sahip olunan komutanlarda gezer; sahip olunmayan kart listeden dokununca açılır, oradan oklar en yakın sahip olunana gider
function komkOk(y, id) {
  const K = komk().k, baska = Object.keys(K).some(function (k) { return k !== id && K[k] && komkDef(k); }); // gidecek başka kart yoksa ok görünmez, yeri durur
  return (y < 0 ? '<div class="kmkgz">' : '') + '<button class="kmkok" data-kmkgz="' + y + '"' + (baska ? '' : ' disabled style="visibility:hidden"') + ' aria-label="' + (y < 0 ? kkL('Önceki', 'Previous') : kkL('Sonraki', 'Next')) + '">' + (y < 0 ? '‹' : '›') + '</button>';
}
function komkGez(id, y) {
  const K = komk().k, sirada = function (L) { // id'den y yönünde ilk sahip olunan kart
    const n = L.length, i = L.indexOf(id), bas = i < 0 ? (y > 0 ? -1 : n) : i;
    for (let a = 1; a <= n; a++) { const k = L[(((bas + y * a) % n) + n) % n]; if (k !== id && K[k]) return k; }
    return null;
  };
  const L = []; try { document.querySelectorAll('#p-h [data-kmk]').forEach(function (e) { const k = e.dataset.kmk; if (komkDef(k) && L.indexOf(k) < 0) L.push(k); }); } catch (e) { }
  const k = sirada(L) || sirada(KOMK.map(function (d) { return d.id; }).concat(K.eski ? ['eski'] : [])); if (!k) return;
  try { sfx('tap'); } catch (e) { }
  komkDetay(k);
}
/* 17.393 (Erdal: "biraz karışık"): kartın sıradaki tek adımı. Seviye, yıldız, uyanış ayrı düğmeler değil; "Geliştir" hep doğru olanı yapar.
   { t: adım adı, b: bedel, ok: yapılabilir mi, n: eksikse nasıl tamamlanır, f: yap } */
function komkAdim(id) {
  const K = komk(), c = K.k[id]; if (!c) return null;
  const sv = c.sv || 1, y = c.y || 1, sp = typeof secpSay === 'function' ? secpSay() : 0, def = komkDef(id), tzF = typeof KTZ_PARCA !== 'undefined' && !def.eski ? KTZ_PARCA[ktzR(def)] : 0, tz = tzF && ktz() >= tzF;
  if (sv < komkCap(c)) { const ep = komkEpGerek(sv + 1), var_ = K.ep || 0; return { t: kkL('Sv ', 'Lv ') + sv + ' → ' + (sv + 1), b: '📜 ' + fmt(ep), ok: var_ >= ep, n: kkL(fmt(Math.max(0, ep - var_)) + ' bilgi kitabı eksik; çağrıdaki rütbe kartlarından ve lord, ejder zaferlerinden gelir.', fmt(Math.max(0, ep - var_)) + ' knowledge books short; they come from rank cards in calls and from lord and dragon victories.'), f: function () { komkYukselt(id); } }; }
  const parca = function (t, p, g) { return sp > 0 ? { t: t + ' · ' + kkL('parça ', 'shard ') + p + '/' + g, b: '⭐ 1', ok: true, f: function () { secpKullan(id); } } : tz ? { t: t + ' · ' + kkL('parça ', 'shard ') + p + '/' + g, b: '✨ ' + fmt(tzF), ok: true, f: function () { ktzParcaAl(id); } } : { t: t, b: kkL('parça ', 'shard ') + p + '/' + g, ok: false, n: kkL('Bu kart çağrıda yeniden gelince parça verir. ⭐ seçmeli parça ya da ✨ toz da olur.', 'This card gives a shard when it comes again in a call. A ⭐ selectable shard or ✨ dust also works.') }; };
  if (y < KOMK_YMAX) return parca(y + '★ → ' + (y + 1) + '★', c.p || 0, y);
  if ((c.u || 0) >= KOMK_UMAX) return { t: '✦ ' + kkL('Tam ustalaştı', 'Fully mastered'), b: '', ok: false, son: 1 };
  const G = komkUyanGerek(c), kit = (K.ep || 0) >= G.g, t = kkL('Uyanış ✦', 'Awakening ✦') + ((c.u || 0) + 1);
  if ((c.up || 0) >= G.p) return { t: t, b: '✦ ' + G.p + ' · 📜 ' + fmt(G.g), ok: kit, n: kkL(fmt(G.g - (K.ep || 0)) + ' bilgi kitabı eksik.', fmt(G.g - (K.ep || 0)) + ' knowledge books short.'), f: function () { komkUyandir(id, 'p'); } };
  const a = parca(t, c.up || 0, G.p); if (!a.ok && (S.cr || 0) >= G.cr) a.n = kkL('Parça yerine 👑 ' + G.cr + ' taç da olur: Detay’ı aç.', 'You can use 👑 ' + G.cr + ' crowns instead of shards: open Details.'); return a;
}
function komkAdimHtml(id) {
  const a = komkAdim(id); if (!a) return '';
  const c = komk().k[id], G = komkUyanabilir(c) ? komkUyanGerek(c) : null;
  return (a.son ? '<button class="sm g" disabled>' + a.t + '</button>' : '<button data-kmkgel="1" class="kmkgel"' + (a.ok ? '' : ' disabled') + '>⬆️ ' + kkL('Geliştir', 'Improve') + ' · ' + a.t + ' <small>' + a.b + '</small></button>') +
    (G && !((c.up || 0) >= G.p) ? '<button class="sm g kkDet" data-kmkuy="cr"' + ((S.cr || 0) >= G.cr && (komk().ep || 0) >= G.g ? '' : ' disabled') + '>👑 ' + G.cr + kkL(' taçla uyandır', ' crowns: awaken') + ' · 📜 ' + fmt(G.g) + '</button>' : '') +
    (!a.ok && a.n ? '<small class="kmkgn">' + a.n + '</small>' : '');
}
function komkGelistir(id) { const a = komkAdim(id); if (!a || !a.ok) return; a.f(); komkDetay._ac = 1; komkDetay(id); const f = document.querySelector('#kkM .kmkdt .kmkf'); if (f) f.classList.add('dn'); }
function komkDetay(id) {
  const K = komk(), def = komkDef(id), c = K.k[id]; if (!def) return; if (!c) return komkOnizle(id);
  const ak = K.ak === id;
  const epSat = '<p class="eff kkDet" style="margin:8px 0 0"><small>📜 ' + kkL('Bilgi kitapların: <b>' + fmt(K.ep || 0) + '</b>. Seviye yükseltmek yalnızca bilgi kitabı ister; kitaplar çağrılardan çıkan rütbe kartlarından (Er → Teğmen) ve lord, ejder, kuşatma zaferlerinden gelir.', 'Training points: <b>' + fmt(K.ep || 0) + '</b>. Levelling up needs only knowledge books; they come from rank cards in calls (Private to Lieutenant) and from lord, dragon and siege victories.') + '</small></p>';
  if (!document.getElementById('kmkgelSt')) { const st = document.createElement('style'); st.id = 'kmkgelSt'; st.textContent = '.kmkalt{position:sticky;bottom:-16px;z-index:3;margin:10px -16px -16px;padding:10px 16px 14px;justify-content:flex-end;flex-wrap:wrap;gap:6px;background:var(--paper,var(--card));border-top:1px solid var(--line)}.kmkgel{flex:1 1 100%;order:-1;min-height:46px}.kmkgel small{opacity:.9;font-weight:700}.kmkgn{flex:1 1 100%;color:var(--mute);line-height:1.35;font-size:12.5px}'; document.head.appendChild(st); }
  const h = komkOk(-1, id) + '<div class="kmkdt">' + (typeof komkCevirHtml === 'function' ? komkCevirHtml(def, c, { ak: ak }) : komkKartHtml(def, c, { buyuk: 1, ak: ak })) + '</div>' + komkOk(1, id) + '</div>' +
    ((c.y || 1) >= KOMK_YMAX ? '<p class="eff kkDet" style="margin:8px 0 0"><small><b>✦ ' + kkL('Uyanış ' + (c.u || 0) + '/' + KOMK_UMAX, 'Awakening ' + (c.u || 0) + '/' + KOMK_UMAX) + '.</b> ' + kkL('5 yıldızdan sonra gelişme uyanışla sürer: her uyanış en yüksek seviyeyi 10 artırır ve bütün etkileri %8 güçlendirir. Aynı kart yeniden gelince uyanış parçası verir; parça yerine taç da kullanabilirsin.', 'After 5 stars, growth continues with awakening: each raises the level cap by 10 and strengthens every effect by 8%. Duplicates give awakening shards; you can use crowns instead.') + '</small></p>' : '') +
    (typeof komkY2Html === 'function' ? '<div class="' + (c.y2 || (c.u || 0) > 0 ? '' : 'kkDet') + '">' + komkY2Html(def, c) + '</div>' : '') +
    (typeof kyaDetayHtml === 'function' ? kyaDetayHtml(def, c) : '') + (typeof kesDetayHtml === 'function' ? kesDetayHtml(def, c, id) : '') + (typeof kmkKaleNot === 'function' ? kmkKaleNot(id) : '') + (typeof mclUyeNot === 'function' ? mclUyeNot(id) : '') +
    '<p class="eff kkDet" style="margin:8px 0 0"><small>' + kkL('Yıldız en yüksek seviyeyi 10 artırır ve bütün etkileri %10 güçlendirir. Aynı kart yeniden gelince yıldız parçası verir: 2★ için 1, 3★ için 2, 4★ için 3, 5★ için 4 parça.', 'Each star raises the level cap by 10 and strengthens every effect by 10%. Duplicates give star shards: 1 for 2★, 2 for 3★, 3 for 4★, 4 for 5★.') + '</small></p>' +
    epSat + (typeof ktzDetayNot === 'function' ? '<div class="kkDet">' + ktzDetayNot(id, c, def) + '</div>' : '') + '<div class="btns kkDet" style="margin-top:8px;justify-content:flex-end;flex-wrap:wrap;gap:6px">' + ((typeof secpSay === 'function' && secpSay() > 0 && ((c.y || 1) < KOMK_YMAX || (c.u || 0) < KOMK_UMAX)) ? '<button class="sm" data-kmksp="1">⭐ ' + kkL('Seçmeli parça kullan', 'Use selectable shard') + ' (' + secpSay() + ')</button>' : '') + (typeof ktzDugme === 'function' ? ktzDugme(id, c, def) : '') + '<button class="sm kmkkov" data-kmkkov="1">🚪 ' + kkL('Kov', 'Dismiss') + '</button></div>' +
    '<div class="btns kmkalt">' + (ak ? '' : '<button class="sm" data-kmkak="' + id + '">🏰 ' + kkL('Kale komutanı yap', 'Make castle commander') + '</button>') +
    komkAdimHtml(id) + '</div>';
  setTimeout(function () { const f = document.querySelector('#kkM .kmkdt .kmkf'); if (f && !komkDetay._ac) f.classList.add('dn'); komkDetay._ac = 0; }, 120);
  kkMAc(def.i + ' ' + kkEsc(komkAd(def)), h, function (e, b) {
    if (!b) return;
    if (b.dataset.kmkgz) return komkGez(id, +b.dataset.kmkgz);
    if (b.dataset.kmkak) { komkYap(b.dataset.kmkak); komkDetay._ac = 1; komkDetay(id); { const f = document.querySelector('#kkM .kmkdt .kmkf'); if (f) f.classList.add('dn'); } }
    if (b.dataset.kmkgel) { komkGelistir(id); return; }
    if (b.dataset.kmkup) { komkYukselt(b.dataset.kmkup); komkDetay._ac = 1; komkDetay(id); { const f = document.querySelector('#kkM .kmkdt .kmkf'); if (f) f.classList.add('dn'); } }
    if (b.dataset.kmksp) { secpKullan(id); komkDetay._ac = 1; komkDetay(id); { const f = document.querySelector('#kkM .kmkdt .kmkf'); if (f) f.classList.add('dn'); } }
    if (b.dataset.kmkkov) { komkKovSor(id); return; }
    if (b.dataset.kya) { kyaAc(id); return; }
    if (b.dataset.kes) { kesAc(id); return; }
    if (b.dataset.ktz) { ktzIs(id, b.dataset.ktz); return; }
    if (b.dataset.kmkruh) { komkRuhUyandir(id, b.dataset.kmkruh); komkDetay._ac = 1; komkDetay(id); { const f = document.querySelector('#kkM .kmkdt .kmkf'); if (f) f.classList.add('dn'); } }
    if (b.dataset.kmkuy) { komkUyandir(id, b.dataset.kmkuy); komkDetay._ac = 1; komkDetay(id); { const f = document.querySelector('#kkM .kmkdt .kmkf'); if (f) f.classList.add('dn'); } }
  });
}
/* Kov: beğenilmeyen kart üçte bir kayıpla bırakılır. Harcanan kitapların 2/3'ü ve kartın kopyalarının (çağrı değeri) 2/3'ü mücevher olarak döner. */
function komkKovIade(c) {
  let kt = 0; if (c.kh != null) kt = c.kh; else for (let n = 2; n <= (c.sv || 1); n++) kt += komkEpEski(n); // harcanan kitap (17.124 öncesi seviyeler eski bedelle)
  for (let i = 1; i <= (c.u || 0); i++) kt += 150 * i;
  if (c.y2) kt += 1000; // 17.228 Ruh uyanışı
  const y = c.y || 1, kopya = 1 + (y - 1) * y / 2 + (c.p || 0) + (c.up || 0) + (c.u || 0) * ((c.u || 0) + 1) / 2 + (c.y2 ? 3 : 0);
  const f = typeof MC_CAGRI !== 'undefined' ? MC_CAGRI : 100;
  return { kt: Math.floor(kt * 2 / 3), mc: Math.round(kopya * f * 2 / 3 / 10) * 10 };
}
function komkKovSor(id) {
  const K = komk(), c = K.k[id], def = komkDef(id); if (!c || !def) return;
  if (typeof kahMesgul === 'function' && kahMesgul('k_' + id)) return toast(kkL('Bu komutan seferde; dönünce kovabilirsin', 'This commander is on a march; dismiss after it returns'));
  const I = komkKovIade(c);
  const h = '<div class="kmkdt">' + komkKartHtml(def, c, { buyuk: 1 }) + '</div><p class="eff" style="margin:10px 0 0">' + kkL('<b>' + kkEsc(komkAd(def)) + '</b> kovulursa kartı, seviyesi, yıldızları ve parçaları gider. Üçte biri kaybolur, kalanı geri döner:', 'If you dismiss <b>' + kkEsc(komkAd(def)) + '</b>, the card with its level, stars and shards is gone. A third is lost and the rest comes back:') + '</p>' +
    '<div class="mcu" style="margin-top:8px"><span>💎 <b>' + fmt(I.mc) + '</b></span><span>📜 <b>' + fmt(I.kt) + '</b></span></div>' +
    '<p class="eff" style="margin:6px 0 0"><small>' + kkL('Mücevherle yeniden çağrı yapıp şansını tekrar deneyebilirsin. Aynı kart ileride yeniden çıkabilir.', 'Use the gems to call again and try your luck. The same card may come again later.') + '</small></p>' + (typeof mclAyrilNot === 'function' ? mclAyrilNot(id) : '') +
    '<div class="btns" style="margin-top:10px;justify-content:flex-end;gap:6px"><button class="sm" data-kov="geri">' + kkL('Vazgeç', 'Cancel') + '</button><button class="sm kmkkov" data-kov="evet">🚪 ' + kkL('Kov', 'Dismiss') + '</button></div>';
  kkMAc('🚪 ' + kkL('Komutanı kov', 'Dismiss commander'), h, function (e, b) {
    if (!b || !b.dataset.kov) return;
    if (b.dataset.kov === 'geri') return komkDetay(id);
    komkKov(id);
  });
}
function komkKov(id) {
  const K = komk(), c = K.k[id], def = komkDef(id); if (!c || !def) return;
  if (typeof kahMesgul === 'function' && kahMesgul('k_' + id)) return;
  const I = komkKovIade(c);
  delete K.k[id]; if (typeof mclAyril === 'function') mclAyril(id);
  if (K.ak === id) { const kalan = Object.keys(K.k); K.ak = kalan.length ? kalan.sort(function (a, b) { return ((K.k[b].sv || 1) - (K.k[a].sv || 1)); })[0] : null; if (K.ak) komkSenk(); }
  K.ep = (K.ep || 0) + I.kt; S.mc = (S.mc || 0) + I.mc;
  try { kkOlay('🚪 ' + komkAd(def) + kkL(' kovuldu: +💎' + fmt(I.mc) + ' +📜' + fmt(I.kt), ' dismissed: +💎' + fmt(I.mc) + ' +📜' + fmt(I.kt))); } catch (e) { }
  toast('🚪 ' + komkAd(def) + kkL(' kovuldu · +💎', ' dismissed · +💎') + fmt(I.mc) + ' · +📜' + fmt(I.kt));
  try { kkMKapat(); } catch (e) { }
  save(); render();
}
/* Kışla kurulunca ilk komutan hediye (bir kez): rastgele nadir kart, yoksa baş komutan olur */
// ilk komutan Kasaba çağında gelir: çağ töreni verir ve adını yazar, tören kapanınca kart gösterilir
let komkHediyeBekle = null;
function komkHediyeVer() {
  if (S.komkHediye) return null;
  S.komkHediye = 1;
  const K = komk(), L = KOMK.filter(function (k) { return k.r === 1 && !K.k[k.id]; }); if (!L.length) return null;
  const def = L[(Math.random() * L.length) | 0];
  K.k[def.id] = { sv: 1, y: 1, t: Date.now() }; let ak = 0;
  if (!K.ak) { K.ak = def.id; komkSenk(); ak = 1; }
  save();
  return komkHediyeBekle = { def: def, ak: ak };
}
// 17.29: düğmeyle çağrıda (hemen) kart penceresi aynı karede açılır; önceden 700 ms gecikme vardı ve bu arada Komutan
// bölümü yeni komutanı gösteriyordu, ardından çekiliş açılışı aynı kahramanı ikinci kez "çekiyordu". Ad bildirimi de kart açıldıktan sonra.
function komkHediyeKontrol(hemen) {
  const tm = document.getElementById('cagM'); if (tm && !tm.classList.contains('hide')) return;
  if (!komkHediyeBekle) return; // 15.15: kendiliğinden gelmez, oyuncu Komutan sekmesindeki hediye düğmesiyle çağırır (komkHediyeAl)
  const def = komkHediyeBekle.def, ak = komkHediyeBekle.ak; komkHediyeBekle = null;
  const goster = function () { try { komkGoster([{ def: def, yeni: 1, y: 1, ak: ak }]); } catch (e) { } };
  const bildir = function () { toast('🎖️ ' + kkL('İlk komutanın geldi: ' + komkAd(def) + '! Komutan sekmesinden yönet; savaşlarda ordunu güçlendirir.', 'Your first commander has arrived: ' + komkAd(def) + '! Manage it on the Commander tab; it strengthens your army in battle.')); };
  if (hemen) { goster(); setTimeout(bildir, 1600); return; }
  setTimeout(function () { goster(); setTimeout(bildir, 1600); }, 700);
}
// Komutan sekmesindeki "İlk komutanını çağır (hediye)" düğmesi
function komkHediyeAl() {
  if (S.komkHediye || stg(S.lv) < 2) return;
  if (!komkHediyeVer()) return;
  try { if (S.rehber && !S.rehber.o2) { S.rehber.o2 = 1; cantaEkle('kartc', 1, false); } } catch (e) { } // eski rehber ödülü (1 kart çağrısı) artık burada, sessizce
  try { sfx('win'); } catch (e) { }
  komkHediyeKontrol(true); save(); render(); // pencere render'la aynı karede açılır: kart önce sayfada görünmez
}
document.addEventListener('click', function (e) { const b = e.target.closest && e.target.closest('button[data-kmkhed]'); if (b) komkHediyeAl(); });
function komkUyandir(id, yol) {
  const K = komk(), c = K.k[id], def = komkDef(id); if (!c || !def || !komkUyanabilir(c)) return;
  const G = komkUyanGerek(c);
  if ((K.ep || 0) < G.g) return toast(kkL(fmt(G.g) + ' bilgi kitabı gerek', fmt(G.g) + ' knowledge books needed'));
  if (yol === 'cr') { if ((S.cr || 0) < G.cr) return toast(kkL(G.cr + ' taç gerek', G.cr + ' crowns needed')); kkTacHarca(G.cr); }
  else { if ((c.up || 0) < G.p) return toast(kkL(G.p + ' uyanış parçası gerek', G.p + ' awakening shards needed')); c.up -= G.p; }
  K.ep -= G.g; c.u = (c.u || 0) + 1; if (K.ak === id) komkSenk();
  toast('✦ ' + def.i + ' ' + komkAd(def) + kkL(' uyandı: Uyanış ' + c.u + ' · Sv sınırı ' + komkCap(c), ' awakened: Awakening ' + c.u + ' · level cap ' + komkCap(c))); try { sfx('win'); } catch (e) { } save(); render();
}
function komkYukselt(id) {
  const K = komk(), c = K.k[id], def = komkDef(id); if (!c || !def) return;
  if ((c.sv || 1) >= komkCap(c)) return toast((c.y || 1) >= KOMK_YMAX ? kkL('Sv sınırı: uyandırman gerek', 'Level cap: awaken it') : kkL('Sv sınırı: yeni yıldız gerek', 'Level cap: needs another star'));
  const ep = komkEpGerek((c.sv || 1) + 1); if ((K.ep || 0) < ep) return toast(kkL(ep + ' bilgi kitabı gerek (çağrılardaki rütbe kartlarından gelir)', ep + ' knowledge books needed (from rank cards in calls)'));
  if (c.kh == null) { let e = 0; for (let n = 2; n <= (c.sv || 1); n++) e += komkEpEski(n); c.kh = e; }
  K.ep -= ep; c.kh += ep; c.sv = (c.sv || 1) + 1; if (K.ak === id) komkSenk(); toast(def.i + ' ' + komkAd(def) + kkL(' Sv ', ' Lv ') + c.sv); try { sfx('coin'); } catch (e) { } save(); render();
}
// savaş sonrası kart düşmesi (kkIcSonra'dan)
function komkSavasSonu(m, o, win) {
  if (!S.komutan && !(S.komk && S.komk.ak)) return;
  try { if (o.lord && o.lord.beaten) { mcVer(10, kkL('lord zaferi', 'lord victory'), true); kitapVer(20, kkL('lord zaferi', 'lord victory'), true); } else if (o.kamp && o.kamp.ej && win) kitapVer(15, kkL('ejder zaferi', 'dragon victory'), true); } catch (e) { }
  let s = null;
  if (o.lord && o.lord.beaten && Math.random() < .25) s = komkCek('lord');
  else if (o.kamp && o.kamp.ej && win && Math.random() < .35) s = komkCek('ejder');
  if (s) komkPosta(s, o.lord ? kkL('Yenilen lordun sancağı altından bir komutan sana katıldı.', 'A commander from the defeated lord’s banner joined you.') : kkL('Ejderi yenen orduna ünlü bir komutan katıldı.', 'A famous commander joined the army that slew the dragon.'));
}
function komkPosta(s, neden) { const m = '🎴 ' + komkSonucMetin(s); try { kkOlay(m); postaEkle('krallik', m, neden, { ik: '🎴' }); } catch (e) { } }
/* 16.5: komutanın desteklediği asker tipi (özel yeteneğinde 'birlik' varsa o birlik; yoksa genel). Kartta rozet, listede süzgeç. */
const KOMK_TIP = { inf: ['🗡️', 'Piyade', 'Infantry'], spear: ['🔱', 'Mızrakçı', 'Spearman'], arch: ['🏹', 'Okçu', 'Archer'], cav: ['🐎', 'Süvari', 'Cavalry'], cat: ['🪨', 'Katapult', 'Catapult'], mage: ['🧙', 'Büyücü', 'Mage'], genel: ['⭐', 'Genel', 'General'] };
function komkTip(def) { const b = def && def.o && def.o.filter(function (x) { return x[0] === 'birlik'; })[0]; if (b && KOMK_TIP[b[2]]) return b[2]; return def && (def.m || (def.o && def.o.some(function (x) { return x[0] === 'buyu'; }))) ? 'mage' : 'genel'; }
/* 17.203: birlik tipi rozet resmi ikon/tip-<k>.webp (Erdal'ın resimleri); resim yoksa emoji */
function komkTipIk(k) { const t = KOMK_TIP[k]; return t ? '<img loading="lazy" class="kmkti" src="kucuk-krallik/ikon/tip-' + k + '.webp" alt="' + t[0] + '" decoding="async">' : ''; }
function komkTipRozet(def) { if (!def || def.id === 'eski') return ''; const k = komkTip(def), t = KOMK_TIP[k]; return '<span class="kmkt" title="' + kkEsc(kkL(t[1] + ' desteği', t[2] + ' support')) + '">' + komkTipIk(k) + '</span>'; }
/* 17.403: çağrıda öncelikli tip düğmesi ve seçim penceresi */
function komkTipDugme() {
  const t = komkTipSec();
  return '<button class="sm g kmktpb" data-kmktp="ac">🎯 ' + kkL('Öncelikli tip: ', 'Preferred type: ') + '<b>' + (t ? komkTipIk(t) + kkL(KOMK_TIP[t][1], KOMK_TIP[t][2]) : kkL('Karışık', 'Mixed')) + '</b></button>';
}
function komkTipPencere() {
  const t = komkTipSec(), y = KOMK_TIPP * 100;
  const sat = function (k, ik, ad, alt) { return '<button class="sm kmktp' + (t === k ? ' on' : ' g') + '" data-kmktps="' + k + '"' + (alt ? '' : ' disabled') + ' aria-pressed="' + (t === k) + '">' + ik + '<span><b>' + ad + '</b><small>' + (alt || kkL('🔒 Krallık çağında', '🔒 In the Kingdom age')) + '</small></span></button>'; };
  const h = '<p class="eff" style="margin:0 0 10px">' + kkL('Seçtiğin tip çağrılarda öne çıkar: gelen komutan <b>%' + y + ' olasılıkla</b> o tipten çekilir, kalanında bütün komutanlardan. Nadirlik olasılıkları ve bedel değişmez.', 'The type you pick is favoured in calls: the commander is drawn from that type <b>' + y + '% of the time</b>, otherwise from all commanders. Rarity odds and cost stay the same.') + '</p><div class="kmktpg">' +
    sat('', '<i>🎴</i>', kkL('Karışık', 'Mixed'), kkL('Öncelik yok', 'No preference')) +
    Object.keys(KOMK_TIP).map(function (k) {
      const n = [3, 2, 1].map(function (r) { return [komkTipHavuz(r, k).length, r]; }).filter(function (x) { return x[0]; });
      return sat(k, komkTipIk(k), kkL(KOMK_TIP[k][1], KOMK_TIP[k][2]), n.map(function (x) { return x[0] + ' ' + kkL(KOMK_NAD[x[1]][0], KOMK_NAD[x[1]][1]); }).join(' · '));
    }).join('') + '</div><p class="eff" style="margin:8px 0 0"><small>' + kkL('Bir nadirlikte o tipten kart yoksa o çağrı karışık yapılır.', 'If a rarity has no card of that type, that call is mixed.') + '</small></p>';
  kkMAc('🎯 ' + kkL('Öncelikli tip', 'Preferred type'), h, function (e, b) {
    if (!b || b.disabled || b.dataset.kmktps == null) return;
    komk().tip = b.dataset.kmktps; try { sfx('tap'); } catch (x) { } save(); kkMKapat(); komkRender();
  });
}
function komkSuzHtml() {
  const s = window._kmkSuz || '', say = {}; KOMK.forEach(function (d) { const t = komkTip(d); say[t] = (say[t] || 0) + 1; });
  return '<div class="kmksz">' + [['', '', kkL('Hepsi', 'All'), KOMK.length]].concat(Object.keys(KOMK_TIP).map(function (k) { return [k, komkTipIk(k), kkL(KOMK_TIP[k][1], KOMK_TIP[k][2]), say[k] || 0]; })).map(function (a) { return '<button class="mini' + (s === a[0] ? ' on' : '') + '" data-kmksz="' + a[0] + '">' + a[1] + a[2] + ' <small>' + a[3] + '</small></button>'; }).join('') + '</div>';
}
/* ---------- Lord sekmesi ---------- */
function komkHtml() {
  const K = komk(), bzK = komkBzKalan(K), f = komkFiyat(), sahip = Object.keys(K.k).filter(function (id) { return id !== 'eski'; }).length;
  let h = '<p class="eff" style="margin:0 0 8px">' + kkL('Tarihin ünlü komutanlarını topla. Her kart tüm savaş gücüne +%1, her ek yıldız +%0,5 katar; bir kartı birliğe koyarsan seferde, kale komutanı yaparsan kalende savunurken saldırısı, savunması, kendi yeteneği ve yetenek ağacı da devreye girer. Karttaki simge desteklediği asker tipini gösterir.', 'Collect history’s famous commanders. Every card adds +1% to all battle power and every extra star +0.5%; put one in a squad to use it on marches, or make it castle commander to use it in defence: its attack, defence, own ability and talent tree. The badge on a card shows the troop type it supports.') + '</p>';
  h += '<div class="kmkust"><span>' + kkL('Koleksiyon ', 'Collection ') + '<b>' + sahip + '/' + KOMK.length + '</b> · ' + kkL('savaş gücü +%', 'battle power +') + Math.round((komkKoleksiyon() - 1) * 1000) / 10 + kkL('', '%') + ' · 📜 ' + fmt(K.ep || 0) + kkL(' bilgi kitabı', ' knowledge books') + ' · ✨ ' + fmt(K.tz || 0) + kkL(' toz', ' dust') + ' · 💎 ' + fmt(S.mc || 0) + ' <button class="mini" data-mcp="1">' + kkL('Mücevher', 'Gems') + '</button>' + '</span></div>';
  h += '<div class="btns wrapb" style="gap:6px;margin:8px 0 10px">' +
    '<button class="sm" data-kmkc="bedava"' + (bzK ? ' disabled' : '') + '>🎴 ' + (bzK ? kkL('Ücretsiz çağrı ', 'Free call in ') + '<span class="kmkbz" data-kmkbz="1">' + komkBzYaz(bzK) + '</span>' : kkL('Ücretsiz çağrı', 'Free call')) + '</button>' +
    '<button class="sm g" data-kmkc="altin"' + ((S.mc || 0) < komkOdeme(1).g ? ' disabled' : '') + '>' + komkDugme(1) + '</button>' +
    '<button class="sm g" data-kmkc="on"' + ((S.mc || 0) < komkOdeme(10).g ? ' disabled' : '') + '>' + komkDugme(10) + '</button>' +
    '<button class="sm g" data-kmkc="tac"' + ((S.cr || 0) < 1 ? ' disabled' : '') + '>👑 ' + kkL('Taçla (Destansı+)', 'Crown (Epic+)') + '</button>' + komkTipDugme() + '</div>';
  h += '<p class="eff" style="margin:-4px 0 8px"><small>' + kkL('Olasılık: Sıradan %45 · Nadir %35 · Destansı %16 · Efsanevi %4. En geç 10 çağrıda bir Destansı, 60 çağrıda bir Efsanevi gelir. Taçla çağrıda Efsanevi %15. Sıradan kartlar (Er → Teğmen) bilgi kitabı verir. Henüz sende olmayan karta dokunarak bilgisini görebilirsin. ✨ İstemediğin kartı toza dönüştür, tozla istediğin komutanı ya da parçasını al.', 'Odds: Common 45% · Rare 35% · Epic 16% · Legendary 4%. An Epic at least every 10 calls, a Legendary every 60. Crown calls: 15% Legendary. Common cards (Private to Lieutenant) give knowledge books. Tap a card you don’t own to see its details. ✨ Turn cards you don’t want to dust and use dust to make the commander or shard you want.') + '</small></p>';
  // rütbe kartları: bugüne kadar gelenler ve toplam bilgi kitabı
  const rtN = Array.isArray(K.rt) ? K.rt : [];
  h += '<div class="kmkrt"><div class="kmkrth"><b>' + kkL('Rütbe kartları', 'Rank cards') + '</b><span>📜 ' + fmt(K.ep || 0) + kkL(' bilgi kitabı', ' knowledge books') + '</span></div><div class="kmkrtg">' +
    KOMK_RUTBE.map(function (R, i) { const n = rtN[i] || 0; return '<div class="kmkrtk' + (n ? '' : ' yok') + '" data-kmkrt="' + i + '" role="button" tabindex="0" title="' + kkEsc(kkL(R.ad[0] + ': kart başına ' + R.ep + ' bilgi kitabı', R.ad[1] + ': ' + R.ep + ' knowledge books per card')) + '">' + komkRutbeSvg(R.c) + '<b>' + kkEsc(kkL(R.ad[0], R.ad[1])) + '</b><small>×' + fmt(n) + '</small><em>+' + R.ep + ' 📜</em></div>'; }).join('') +
    '</div><small class="kmkrta">' + kkL('Rütbe kartları çağrılardan gelir ve hemen bilgi kitabına dönüşür; komutan kartlarını yükseltmek ve uyandırmak için harcanır. Karta dokun: ayrıntılar.', 'Rank cards come from calls and turn into knowledge books at once; they are spent to level up and awaken commander cards. Tap a card for details.') + '</small></div>';
  const ids = (K.k.eski ? ['eski'] : []).concat(KOMK.slice().sort(function (a, b) { return b.r - a.r; }).map(function (k) { return k.id; }));
  const suz = window._kmkSuz || '', gor = suz ? ids.filter(function (id) { return id !== 'eski' && komkTip(komkDef(id)) === suz; }) : ids;
  h += komkSuzHtml() + '<div class="kmkg">' + gor.map(function (id) { const d = komkDef(id); return komkKartHtml(d, K.k[id], { tik: 1, ak: K.ak === id }); }).join('') + '</div>';
  return h;
}
function komkRender() {
  let el = $('komk');
  if (!el) {
    const kv = $('komv'); if (!kv) return;
    const h2 = document.createElement('h2'); h2.textContent = kkL('Komutan kartları', 'Commander cards'); h2.id = 'komkh'; h2.dataset.bk = 'komutankart'; try { bilgiTak(); } catch (e) { }
    el = document.createElement('article'); el.className = 'card'; el.id = 'komk';
    kv.parentNode.insertBefore(h2, kv.nextSibling); h2.parentNode.insertBefore(el, h2.nextSibling);
    el.addEventListener('click', function (e) {
      const b = e.target.closest('button'); if (b && b.dataset.kmkcag && typeof kkCagSartAc === 'function') return kkCagSartAc(); if (b && b.dataset.mcp && typeof mcPanel === 'function') return mcPanel(); if (b && !b.disabled && b.dataset.kmkc) return komkCagir(b.dataset.kmkc); if (b && b.dataset.kmktp) return komkTipPencere();
      if (b && b.dataset.kmksz != null) { window._kmkSuz = b.dataset.kmksz; try { sfx('tap'); } catch (x) { } return komkRender(); }
      const k = e.target.closest('[data-kmk]'); if (k) komkDetay(k.dataset.kmk);
    });
  }
  if (!kkGorunur(el) && el._h) return;
  const h = komkAcik() ? komkHtml() : komkKilitHtml(), hk = h.replace(/data-kmkbz="1">[0-9:]+</, 'data-kmkbz="1"><'); if (el._h !== hk) { el._h = hk; el.innerHTML = h; }
}
function komkInit() {
  setInterval(function () { try { komkBzTik(); } catch (e) { } }, 1000);
  // rütbe kartına dokununca ayrıntı (kart içindeki ön yüz hariç)
  document.addEventListener('click', function (e) { const r = e.target.closest && e.target.closest('[data-kmkrt]'); if (!r || r.closest('.kmkf')) return; e.stopPropagation(); try { sfx('tap'); } catch (x) { } komkRutbeDetay(+r.dataset.kmkrt); }, true);
  document.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.dataset && e.target.dataset.kmkrt != null && !e.target.closest('.kmkf')) { e.preventDefault(); komkRutbeDetay(+e.target.dataset.kmkrt); } });
  const st = document.createElement('style');
  st.textContent = '.kmkt{position:absolute;top:6px;right:5px;font-size:15px;line-height:1;filter:drop-shadow(0 1px 1px rgba(0,0,0,.35));z-index:1}.kmk.buyuk .kmkt{font-size:20px;top:8px;right:8px}.kmkt .kmkti{display:block;width:22px;height:22px}.kmk.buyuk .kmkt .kmkti{width:32px;height:32px}.kmksz .kmkti{width:16px;height:16px;vertical-align:-3px;margin-right:4px}.kmksz{display:flex;flex-wrap:wrap;gap:5px;margin:0 0 10px}.kmksz .mini{white-space:nowrap}.kmksz .mini.on{background:#5b7a3a!important;color:#fff!important;border-color:#3f5a26!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.25)}.kmksz small{opacity:.7}' + '.kmkg{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:8px}.kmkg.tek{grid-template-columns:minmax(0,180px);justify-content:center}' +
    '.kmk{--kc:#5b8fd6;position:relative;display:flex;flex-direction:column;align-items:center;text-align:center;gap:1px;padding:16px 6px 8px;border-radius:12px;border:2px solid var(--kc);background:linear-gradient(180deg,color-mix(in srgb,var(--kc) 18%,var(--card,#fff)) 0%,var(--card,#fff) 70%);box-shadow:0 2px 6px rgba(0,0,0,.12);cursor:pointer;min-height:132px}' +
    '[data-kmkrt]{cursor:pointer}.kbrl{display:flex;flex-direction:column;gap:3px;font-size:12.5px}.kbrs{display:flex;justify-content:space-between;gap:8px;border-bottom:1px dotted var(--line);padding:2px 0}.kbrs span{color:var(--mute);font-weight:600}.kbrs b{text-align:right}.kmk.r0.buyuk .kmkri{width:70%}' +
    '.kmk.r2{--kc:#9a5bd6}.kmk.r3{--kc:#d6a33a;box-shadow:0 0 0 1px #f3d58a inset,0 3px 10px rgba(214,163,58,.35)}.kmk.yok{filter:grayscale(1);opacity:.45;cursor:pointer;border-style:dashed}.kmk.r0{--kc:#7d8a6a}.kmkrt{margin:0 0 12px;padding:10px;border-radius:12px;border:1px solid var(--line);background:color-mix(in srgb,#7d8a6a 10%,var(--card,#fff))}.kmkrth{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-bottom:8px;font-size:13.5px}.kmkrth span{font-weight:800}.kmkrtg{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px}.kmkrtk{display:flex;flex-direction:column;align-items:center;gap:1px;padding:6px 2px;border-radius:10px;border:1.5px solid #7d8a6a;background:var(--card,#fff);text-align:center;min-width:0}.kmkrtk .kmkrs{width:30px;margin:0 0 2px}.kmkrtk b{font-size:10.5px;line-height:1.15;max-width:100%;overflow-wrap:anywhere;letter-spacing:-.2px}.kmkrtk small{font-size:13px;font-weight:800}.kmkrtk em{font-style:normal;font-size:10px;color:var(--mute)}.kmkrtk.yok{opacity:.45;border-style:dashed}.kmkrta{display:block;margin-top:6px;color:var(--mute);font-size:11.5px;line-height:1.35}.kmkrs{width:56%;aspect-ratio:1;margin:4px auto 6px;display:block}.kmkf .kmk.yok{filter:none;opacity:1}.kmk.ak{outline:3px solid var(--acc);outline-offset:2px}' +
    '.kmkn{position:absolute;top:0;left:50%;transform:translate(-50%,-50%);font-size:10px;font-weight:800;letter-spacing:.03em;text-transform:uppercase;padding:1px 7px;border-radius:8px;background:var(--kc);color:#fff;white-space:nowrap}' +
    '.kmki{font-size:30px;line-height:1.15}.kmkp{display:block;width:78%;aspect-ratio:1;margin:2px auto 4px;border-radius:10px;object-fit:cover;object-position:50% 30%;box-shadow:0 1px 4px rgba(0,0,0,.3);background:var(--line)}.kmkri{aspect-ratio:1;object-fit:cover;border-radius:8px;box-shadow:0 1px 4px rgba(0,0,0,.3);background:var(--line)}.kmk .kmkri{width:78%;border-radius:10px;margin:2px auto 4px}.kmk.buyuk .kmkp{width:72%;border-radius:14px;margin-bottom:8px}.kmka{font-size:12.5px;line-height:1.2}.kmkd{font-size:10.5px;color:var(--mute)}.kmky{color:#d6a33a;font-size:12px;letter-spacing:1px}.kmky i{font-style:normal;color:var(--line)}.kmku{font-style:normal;color:#b04ad6;font-weight:800;margin-left:4px;letter-spacing:0}.kmks{font-size:11px;color:var(--mute)}' +
    '.kmkb{margin-top:3px;font-size:10px;font-weight:800;padding:1px 6px;border-radius:8px;background:var(--acc);color:#fff}' +
    '.kmk.buyuk{min-height:0;padding:20px 14px 12px;cursor:default}.kmk.buyuk .kmki{font-size:54px}.kmk.buyuk .kmka{font-size:18px}.kmk.buyuk .kmkd{font-size:12.5px}.kmk.buyuk .kmky{font-size:16px}.kmke{display:flex;flex-direction:column;gap:3px;margin-top:8px;font-size:13px;font-weight:600}' +
    '.kmkdt{max-width:300px;margin:6px auto 0}.kmkc{display:flex;flex-direction:column;gap:4px;align-items:stretch}.kmkr{text-align:center;font-weight:800;color:var(--mute)}.kmkr.yeni{color:var(--acc2,var(--acc))}' +
    '.kmktpb b{white-space:nowrap}.kmktpb .kmkti{width:18px;height:18px;vertical-align:-4px;margin-right:3px}.kmktpg{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:8px}button.kmktp{display:flex;align-items:center;gap:8px;min-height:54px;padding:8px 10px;text-align:left}.kmktp .kmkti{width:28px;height:28px;flex:none}.kmktp i{font-style:normal;font-size:22px;line-height:1;width:28px;text-align:center;flex:none}.kmktp span{min-width:0}.kmktp b,.kmktp small{display:block}.kmktp small{font-size:11px;line-height:1.3;opacity:.8;font-weight:600}.kmktp.on{outline:3px solid var(--acc);outline-offset:1px}.kmkust{font-size:13px}.kmkbz{font-variant-numeric:tabular-nums}#komv .kmk.buyuk{margin:4px auto 8px;max-width:320px}';
  // 17.200: nadirlik çerçeveleri (kucuk-krallik/cerceve/*.webp), 9 parçalı border-image; köşeler sabit, kenarlar esner.
  // 17.201: çerçeve öğenin kendi border-image'ı (border-image-width > border-width, içeriğin altına çizilir); ::after ve z-index yok,
  // çünkü iOS Safari dönen kartta z-index'li katmanları arka yüze ters sızdırıyordu. Arka yüzde (kbark) çerçeve yok.
  st.textContent += '.kmk.r0,.kmk.r1,.kmk.r2,.kmk.r3{--fw:24px;border-color:transparent;border-radius:6px;padding:20px 14px 14px;border-image:var(--fr) 140 / var(--fw) stretch}.kmk.r0{--fr:url(kucuk-krallik/cerceve/siradan.webp)}.kmk.r1{--fr:url(kucuk-krallik/cerceve/nadir.webp)}.kmk.r2{--fr:url(kucuk-krallik/cerceve/destansi.webp)}.kmk.r3{--fr:url(kucuk-krallik/cerceve/efsanevi.webp);box-shadow:0 3px 12px rgba(214,163,58,.45)}' +
    '.kmk.kbark{border-image:none;border-color:var(--kc);border-radius:12px}.kmkon *,.kmkar *{-webkit-backface-visibility:hidden;backface-visibility:hidden}' +
    '.kmk .kmkn{box-shadow:0 1px 3px rgba(0,0,0,.4)}.kmk .kmkt{top:calc(var(--fw,0px) * .7);right:calc(var(--fw,0px) * .7)}.kmk.r0:not(.buyuk) .kmka,.kmk.r1:not(.buyuk) .kmka,.kmk.r2:not(.buyuk) .kmka,.kmk.r3:not(.buyuk) .kmka{font-size:11.5px;overflow-wrap:anywhere}.kmk.buyuk{--fw:60px;padding:46px 36px 34px}.kmk.buyuk.r0,.kmk.buyuk.r1,.kmk.buyuk.r2,.kmk.buyuk.r3{padding:46px 36px 34px}.kmk.buyuk.r3{padding:56px 40px 70px}.kmk.r3:not(.buyuk):not(.kbark){padding-bottom:22px}';
  document.head.appendChild(st);
  // Dünya Kuşatması kırılınca kart, kuşatma hasarında Kuşatma yeteneği
  const br = window.bossReward;
  if (typeof br === 'function' && !br._komk) { const w = function () { const r = br.apply(this, arguments); try { if (S.komutan) komkPosta(komkCek('boss'), kkL('Kuşatmayı kıran orduna ünlü bir komutan katıldı.', 'A famous commander joined the army that broke the siege.')); } catch (e) { } return r; }; w._komk = 1; window.bossReward = w; }
  const bp = window.bossPow;
  if (typeof bp === 'function' && !bp._komk) { const w = function () { const t = window._kkHedefTur; window._kkHedefTur = 'boss'; try { return bp.apply(this, arguments); } finally { window._kkHedefTur = t; } }; w._komk = 1; window.bossPow = w; }
  const rk = window.renderKomutan;
  if (typeof rk === 'function' && !rk._komk) { const w = function () { const r = rk.apply(this, arguments); try { komkRender(); } catch (e) { console.error('komk', e); } return r; }; w._komk = 1; window.renderKomutan = w; }
}
