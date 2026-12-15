/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Oyun kılavuzu (kurallar, formüller, strateji)
   Tam ekran, aranabilir bir kılavuz. Her bölüm oyunun gerçek formüllerini anlatır ve oyuncunun o anki
   değerleriyle hesaplanmış örnekler gösterir (ör. "sıradaki taç için ne kadar lord gücü lazım"); altında o konunun
   ⓘ bilgi kartları (bilgi.js) toplu durur. Açılış yerleri: Ayarlar kartı, Oyun hakkında ekranı, her ⓘ penceresinin
   altındaki "Kılavuzda oku" bağlantısı ve Taç yolu kartı.
   Not: "Rehber" adı oyundaki adım adım başlangıç görevlerine ait; bu yüzden bu ekranın adı "Kılavuz".
   Ana oyun betiğinden ÖNCE yüklenir; yalnızca tanımlar içerir. kvzInit icerikInit içinden çağrılır. */

function kvP(tr, en) { return '<p>' + kkL(tr, en) + '</p>'; }
function kvLi(L) { return '<ul>' + L.map(function (x) { return '<li>' + kkL(x[0], x[1]) + '</li>'; }).join('') + '</ul>'; }
function kvTablo(bas, satir) { return '<div class="kvtw"><table class="kvt"><thead><tr>' + bas.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr></thead><tbody>' + satir.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>'; }
function kvSen(tr, en) { return '<p class="kvsen">👤 ' + kkL(tr, en) + '</p>'; }
function kvYuz(x) { return '%' + (Math.round(x * 10) / 10).toString().replace('.', kkL(',', '.')); }
function kvYuzEn(x) { return (Math.round(x * 10) / 10) + '%'; }
function kvY(x) { return kkL(kvYuz(x), kvYuzEn(x)); }
function kvYetMaks(p, l0) { let l = l0 || 0; while (p >= l + 1) { l++; p -= l; } return l; } // p puanla l0'dan çıkılabilecek seviye

/* Bölümler: id, sekme simgesi, başlık, özel içerik, sonuna eklenecek ⓘ kartları */
const KVZ = [
  { id: 'yeni', t: 'b', b: ['Yeni sistemler', 'New systems'], h: function () {
    const B = function (tr, en) { return '<h4 style="margin:16px 0 4px;font-size:15px;color:var(--acc)">' + kkL(tr, en) + '</h4>'; };
    const cg = (typeof stg === 'function' && S && S.lv) ? stg(S.lv) : 1;
    return kvP('Oyun uzun soluklu oynansın diye temposu yeniden kuruldu. Hedef: günde 3–5 yükseltme, her girişte alınacak bir ödül ve haftalar, aylar boyunca süren hedefler. Bu bölüm yeni sistemleri tek yerde anlatır.',
      'The game’s pace was rebuilt for long-term play. The aim: 3–5 upgrades a day, a reward on every visit and goals that last weeks and months. This chapter explains the new systems in one place.') +
      B('⏳ Tempo ve çağlar', '⏳ Pace and ages') +
      kvTablo([kkL('Çağ', 'Age'), kkL('Yaklaşık ulaşma', 'Roughly reached')], [
        [kkL('Kasaba', 'Town'), kkL('~30 dk', '~30 min')], [kkL('Şehir', 'City'), kkL('~2 saat', '~2 hours')], [kkL('Krallık', 'Kingdom'), kkL('~12 saat', '~12 hours')],
        [kkL('İmparatorluk', 'Empire'), kkL('~5. gün', '~day 5')], [kkL('Hanedanlık', 'Dynasty'), kkL('~3. hafta', '~week 3')], [kkL('Cihan Devleti', 'World Empire'), kkL('~7. hafta', '~week 7')], [kkL('Altın Çağ', 'Golden Age'), kkL('~13. hafta', '~week 13')]]) +
      kvP('Erken oyun hızlı, orta ölçülü, geç yavaştır: ilk seviyeler dakikalar, Sv 8–20 arası 3–10 saat, Sv 25 üç gün, Sv 30–40 altı gün, Sv 50 on bir gün kadar sürer. Yükseltme yüzdeleri küçüktür (çoğu seviye başına %1 civarı) ama her 10 seviyede ek kilometre taşı bonusu gelir. Araştırma ve teçhizat kademeleri çağla açılır. Binalar, kışlalar, araştırma ve teçhizat (silah, zırh, eğitim) ayrı sıralarda yürür: inşaat Köy’de 2, diğerleri 1; her çağda +1, en çok 4. Her iş en az 5 dakika sürer; bir binanın süresinin son %10’unda (en çok 5 dakika) düğme ücretsiz “Bitir” olur. <b>Yeni oyuncu koruması:</b> oyunun ilk 24 saatinde baskın gelmez. <b>Çağ desteği:</b> Köy ve Kasaba’da süreler yarı, Şehir’de %30, Krallık’ta %15 kısadır.',
        'Early game is fast, mid game measured, late game slow: early levels take minutes, Lv 8–20 3–10 hours, Lv 25 three days, Lv 30–40 six days, Lv 50 about eleven days. Upgrade percentages are small (most about 1% per level) but every 10 levels adds a milestone bonus. Research and equipment tiers open with the ages. Buildings, barracks, research and equipment (weapons, armour, training) run in separate slots: 2 builds and 1 each of the others in the Village, +1 per age, up to 4. Every job takes at least 5 minutes; in the last 10% of a building’s time (up to 5 minutes) its button becomes a free Finish. <b>New player protection:</b> no raids in the first 24 hours. <b>Age boost:</b> times are halved in the Village and Town, 30% shorter in the City, 15% in the Kingdom.') +
      B('⚔️ Asker bedeli', '⚔️ Soldier cost') +
      kvP('Her kışla kendi birliği için asker sınırı koyar: Sv 20’ye kadar 10 + 15 × seviye, sonrasında her seviye ×1,07 (Sv 30 ≈ 610, Sv 40 ≈ 1.200, Sv 50 ≈ 2.360). Büyücü salonu bunun yarısıyla başlar, araştırmayla artar. Bedel ve eğitim süresi çağla artar: Köy ×1,5 → Altın Çağ ×8 bedel, ×1,5 → ×10 süre. Ana bina Sv 10’dan sonra askerlere ayrıca geç oyun bedeli eklenir (Sv 20 ×30, Sv 30 ×350, Sv 40 ×1.750, Sv 50 ×4.200 kadar): tam dolu bir ordu birkaç saatlik üretime mal olur, biriken kaynak orduya döner. Bu çağda: bedel ×' + String(KK_ASK_BEDEL[cg]).replace('.', ',') + (typeof kkAskGec === 'function' && kkAskGec() > 1 ? ' × ' + fmt(Math.round(kkAskGec())) : '') + ', süre ×' + String(KK_ASK_SURE[cg]).replace('.', ',') + '.',
        'Each barracks sets a soldier cap for its unit: 10 + 15 × level up to Lv 20, then ×1.07 per level (Lv 30 ≈ 610, Lv 40 ≈ 1,200, Lv 50 ≈ 2,360). The Mage hall starts at half of that and grows with research. Cost and training time grow with the age: Village ×1.5 → Golden Age ×8 cost, ×1.5 → ×10 time. After Town hall Lv 10 soldiers also get a late-game cost (about ×30 at Lv 20, ×350 at Lv 30, ×1,750 at Lv 40, ×4,200 at Lv 50): a full army costs a few hours of production, so stored resources turn into troops. This age: cost ×' + KK_ASK_BEDEL[cg] + (typeof kkAskGec === 'function' && kkAskGec() > 1 ? ' × ' + fmt(Math.round(kkAskGec())) : '') + ', time ×' + KK_ASK_SURE[cg] + '.') +
      B('💎 Mücevher', '💎 Gems') +
      kvP('Komutan kartı çağrısının parası: tek çağrı 100 💎, 10’lu çağrı 900 💎 (fiyat sabittir). Kart çağrısı eşyaları önce kullanılır. Kaynaklar: günlük görev +5, lord zaferi +10, Dünya Kuşatması +30 × kademe, yeni çağ +100 × çağ, giriş ödülü, günün hedefi, haftalık görevler ve sezon ödülleri. Altınla da alınır: günde en çok 5 paket (20 💎), her alımda fiyat %50 artar. Altın kutucuğuna dokununca mücevher penceresi açılır.',
        'The currency of commander card calls: one call 100 💎, a 10-call 900 💎 (fixed price). Card call items are used first. Sources: daily task +5, lord victory +10, World Siege +30 × tier, new age +100 × age, login reward, daily goal, weekly tasks and season rewards. Also bought with gold: up to 5 packs (20 💎) a day, each 50% dearer. Tap the gold box to open the gems window.') +
      B('⚡ Enerji', '⚡ Energy') +
      kvP('Her sefer enerji harcar: dalga ve canavar 5, bölge ve krallık 8, lord ve kuşatma 10; kaynak toplama ücretsiz. En çok 100, 6 dakikada 1 dolar. Günde 3 kez mücevherle (50 / 100 / 200 💎) ya da ⚡ Enerji iksiriyle (+50) doldurulur; altınla dolmaz.',
        'Every march costs energy: waves and monsters 5, regions and kingdoms 8, lords and the siege 10; gathering is free. Up to 100, refills 1 every 6 minutes. Refill 3 times a day with gems (50 / 100 / 200 💎) or an ⚡ Energy potion (+50); gold cannot refill it.') +
      B('📜 Bilgi kitabı ve ⭐ Seçmeli parça', '📜 Knowledge books and ⭐ Selectable shards') +
      kvP('Komutan kartları yalnızca bilgi kitabıyla yükselir (Sv n için ⌈1,5·n + 0,5·n²⌉ kitap: Sv 10 = 65, Sv 20 = 230); uyandırma da kitap ister (150 × uyanış). Kitaplar çağrılardaki rütbe kartlarından, lord (+20), ejder (+15) ve kuşatma (+50 × kademe) zaferlerinden, 5 yıldızlı kartın tekrarından gelir. Kartın çerçevesi nadirliğini gösterir: demir Sıradan, gümüş Nadir, altın-mor Destansı, ejderli altın-kırmızı Efsanevi. ⭐ Seçmeli parça istediğin karta yıldız parçası (5★ sonrası uyanış parçası) olur; günde 1 tane 250 💎, ayrıca kuşatma ve sezon ödüllerinden gelir.',
        'Commander cards level up only with knowledge books (⌈1.5·n + 0.5·n²⌉ books for Lv n: Lv 10 = 65, Lv 20 = 230); awakening also takes books (150 × awakening). Books come from rank cards in calls, lord (+20), dragon (+15) and siege (+50 × tier) victories and 5★ duplicates. A card’s frame shows its rarity: iron Common, silver Rare, gold-purple Epic, gold-red with dragons Legendary. A ⭐ selectable shard becomes a star shard (an awakening shard after 5★) for any card; 1 a day for 250 💎, also from sieges and season rewards.') +
      B('🎁 Günlük ritim', '🎁 Daily rhythm') +
      kvP('Görevler sekmesindeki kart: 7 günlük giriş ödülü (gün kaçırmak sıfırlamaz, 7. gün büyük ödül), günün hedefi (1 / 3 / 5 yükseltmede ödül) ve pazartesi yenilenen haftalık görevler (her biri 💎30 📜20, hepsi bitince sandık). 2 gün ve daha uzun aradan sonra gelince dönüş hediyesi verilir.',
        'The card on the Quests tab: a 7-day login reward (missing a day does not reset it, day 7 is big), a daily goal (rewards at 1 / 3 / 5 upgrades) and weekly tasks renewed on Monday (each 💎30 📜20, a chest when all are done). Coming back after 2 days or more gives a welcome-back gift.') +
      B('🏅 Sezon sıralaması', '🏅 Season ranking') +
      kvP('Arena sekmesinde günlük, haftalık, aylık ve yıllık sezonlar aynı anda sürer. Puan: biten her yükseltme yeni seviyesi kadar, sefer zaferi 5, ejder 20, lord 30, kuşatma 100 × kademe, günlük görev 10. Hesabınla giriş yaparsan arkadaşlarınla aynı listedesin; 🏰 işaretliler komşu krallıklardır (bot). Sezon sonunda sırana göre 🥇 ×5, 🥈 ×3, 🥉 ×2, 🎖️ ×1 ödül (gün ×1, hafta ×4, ay ×12, yıl ×60).',
        'On the Arena tab daily, weekly, monthly and yearly seasons run at once. Points: each finished upgrade gives its new level, march win 5, dragon 20, lord 30, siege 100 × tier, daily task 10. Signed in, you share a list with your friends; 🏰 marks neighbouring kingdoms (bots). At season end you get 🥇 ×5, 🥈 ×3, 🥉 ×2, 🎖️ ×1 by rank (day ×1, week ×4, month ×12, year ×60).') +
      B('🏛️ Harikalar', '🏛️ Wonders') +
      kvP('Her harika bir çağda açılır (Tapınak Şehir, Çeşme ve Ambar Krallık, Saray ve Kale İmparatorluk, Zafer Hanedanlık, Banka Cihan, Dünya Harikası Altın Çağ), en çok Sv 10. Aynı anda tek harika inşa edilir: Sv 1 bir gün, her seviye ×1,35 (Sv 10 ~15 gün). Her 5 seviyede kilometre taşı bonusu gelir.',
        'Each wonder opens in an age (Temple City, Fountain and Granary Kingdom, Palace and Fortress Empire, Victory Dynasty, Bank World Empire, World Wonder Golden Age), up to Lv 10. One wonder is built at a time: Lv 1 one day, each level ×1.35 (Lv 10 ~15 days). Every 5 levels adds a milestone bonus.');
  }, k: [] },
  { id: 'dongu', t: 'b', b: ['Oyunun döngüsü', 'The game loop'], h: function () {
    return kvP('Küçük Krallık bir büyütme oyunu: kaynak üret → bina yükselt → çağ atla → ordu kur → savaş ve fethet → lord gücün artsın → yetenek al, taç kazan → daha da büyü. Hiçbir şey sıfırlanmaz.',
      'Küçük Krallık is a growth game: produce resources → upgrade buildings → advance ages → raise an army → fight and conquer → your lord power grows → buy skills, earn crowns → grow even bigger. Nothing is ever reset.') +
      kvLi([
        ['<b>Kaynaklar</b> saniye saniye gelir; oyun kapalıyken de birikir (depo dolana kadar).', '<b>Resources</b> arrive every second and keep piling up while the game is closed (until storage is full).'],
        ['<b>Ana bina</b> çağı belirler; çağ da diğer binaların ne kadar yükselebileceğini.', 'The <b>Town hall</b> sets the age; the age sets how high other buildings can go.'],
        ['<b>Lord gücü</b> her şeyin özetidir: yetenek puanı, unvan ve Taç yolundaki taçlar ondan çıkar.', '<b>Lord power</b> sums up everything: skill points, title and Crown path crowns come from it.'],
        ['<b>Taçlar</b> çağ atladıkça ve lord gücü rekorun büyüdükçe gelir; üretimi, asker gücünü ve yetenek puanını kalıcı artırır.', '<b>Crowns</b> come as you advance ages and your lord power record grows; they permanently raise production, army power and skill points.']
      ]);
  } },
  // 17.205: düğme yerleşimi (Erdal, "B: Tekrarsız"): her sekme tek düğmeden açılır
  { id: 'ekran', t: 'b', b: ['Ana ekran ve düğmeler', 'Main screen and buttons'], h: function () {
    return kvP('Ana ekranda kalen ortadadır. Her bölüm tek bir düğmeden açılır; bölümün kendi sekmeleri ekranın altında, Geri düğmesinin yanında durur. Üstteki başlıkta bölümün adı yazar.',
      'Your castle sits in the middle of the main screen. Each section opens from one button; its own tabs sit at the bottom next to the Back button. The header shows the section name.') +
      kvLi([
        ['<b>Alt sıra:</b> Binalar (Binalar, Üstat, Araştırma, Tüccar) · Ordu (Birlikler, Kışla, Komutan, Teçhizat, Savunma) · Posta · Krallık menüsü · Savaş (Cephe, Arena) · Harita.', '<b>Bottom row:</b> Buildings (Buildings, Masters, Research, Merchant) · Army (Squads, Barracks, Heroes, Gear, Defence) · Mail · Kingdom menu · War (Front, Arena) · Map.'],
        ['<b>Krallık menüsü:</b> Çanta, Lord, Görevler (Çanta da bu bölümde) ve Etkinlik.', '<b>Kingdom menu:</b> Bag, Lord, Quests (the Bag is in this section too) and Events.'],
        ['<b>Kenarlar:</b> sol üstte Profil, sağ altta Lonca, solda İş sırası ve Sıradaki hedef. Her biri kendi bölümünü açar.', '<b>Edges:</b> Profile top left, Guild bottom right, Work queue and Next goal on the left. Each opens its own section.'],
        ['Bazı sekmelerin üstünde küçük bölüm düğmeleri vardır: Birlikler (Birlik I–VI, Askerler, Keşif), Cephe (Hedefler, Seferler), Lord (Güç, Hanedan, Binek, Kale, Taç), Görevler (Günlük, Ana görevler, Sezon, Başarımlar), Komutan (Baş komutan, Kartlar), Arena (Maçlar, Turnuva, Sıralama).', 'Some tabs have small section buttons on top: Squads (Squads I–VI, Troops, Scouting), Front (Targets, Expeditions), Lord (Power, Dynasty, Mounts, Castle, Crown), Quests (Daily, Main quests, Season, Achievements), Heroes (Chief, Cards), Arena (Matches, Tournament, Rankings).'],
        ['Kaleye dönmek için sol alttaki Geri’ye ya da başlıktaki kale düğmesine dokun.', 'To return to the castle tap Back at the bottom left or the castle button in the header.']
      ]);
  } },
  { id: 'kaynak', t: 'b', b: ['Kaynaklar ve üretim', 'Resources and production'], h: function () {
    const L = S.lv, cr = S.cr || 0;
    const ab = (L.main >= 7 ? 1.2 : L.main >= 4 ? 1.1 : 1) + .03 * Math.max(0, L.main - 10);
    const sat = [
      [kkL('Ana bina', 'Town hall'), kkL('Sv 4: ×1,1 · Sv 7: ×1,2 · Sv 10’dan sonra her seviye +0,03', 'Lv 4: ×1.1 · Lv 7: ×1.2 · +0.03 per level after 10'), '×' + ab.toFixed(2)],
      [kkL('Taç', 'Crowns'), kkL('Taç başına +%5, <b>en çok 40 taç</b> (+%200)', '+5% per crown, <b>up to 40 crowns</b> (+200%)'), '×' + (1 + .05 * Math.min(cr, 40)).toFixed(2)],
      [kkL('Bereket yeteneği', 'Bounty skill'), kkL('Seviye başına +%5, sınırsız', '+5% per level, no limit'), '×' + (1 + .05 * S.sk.eco).toFixed(2)],
      [kkL('Kalıntılar', 'Relics'), kkL('Kalıntı başına +%1', '+1% per relic'), '×' + (1 + .01 * (S.rel || 0)).toFixed(2)],
      [kkL('Mutluluk', 'Happiness'), kkL('0 mutlulukta ×0,85, 100’de ×1,15', '×0.85 at 0, ×1.15 at 100'), '×' + mutMul().toFixed(2)],
      [kkL('Çeşme harikası', 'Fountain wonder'), kkL('Seviye başına +%1,5, her 5 sv +%5', '+1.5% per level, +5% every 5 lv'), '×' + (1 + wonV('cesme')).toFixed(2)],
      [kkL('Bereket Tacı', 'Crown of Bounty'), kkL('Seviye başına +%3 (en çok 5)', '+3% per level (max 5)'), '×' + (1 + crB('uretim')).toFixed(2)]
    ];
    return kvP('Her üretim binası seviyesiyle birlikte üstel büyür: üretim ≈ seviye × 1,12<sup>seviye−1</sup>. Marangozhane odunu, Taşçı atölyesi taşı seviye başına %8 artırır; Üniversitedeki üretim araştırmaları seviye başına %10 ekler. Fethedilen bölgeler sabit üretim katar.',
      'Each production building grows exponentially: output ≈ level × 1.12<sup>level−1</sup>. The Sawmill adds 8% wood and the Mason 8% stone per level; University production research adds 10% per level. Conquered regions add flat output.') +
      kvP('Bütün üretim bu çarpanlarla çarpılır (sağ sütun senin şu anki değerin):', 'All production is multiplied by these (right column is your current value):') +
      kvTablo([kkL('Kaynak', 'Source'), kkL('Kural', 'Rule'), kkL('Sende', 'Yours')], sat) +
      kvP('<b>Mutluluk</b> 55’ten başlar: Kuyu ve Çiftlik seviye başına +2 (her biri en çok +14), bölge başına +2 (en çok +14), Ana bina seviye başına +1 (en çok +8), Tapınak harikası +15. Yemek ya da su biterse −20’şer.',
        '<b>Happiness</b> starts at 55: Well and Farm +2 per level (up to +14 each), +2 per region (up to +14), Town hall +1 per level (up to +8), Temple wonder +15. Running out of food or water costs −20 each.') +
      kvP('<b>Depo</b> kapasitesi Depo seviyesiyle ×1,6 büyür; Ana bina Sv 5 (×1,25) ve Sv 8 (×1,5), Surlar (+%8/sv), depo araştırması (+%10/sv), Ambar harikası ve Depo tacı da artırır. Depo dolunca o kaynak birikmez: dolmadan harca ya da Depo’yu yükselt.',
        '<b>Storage</b> grows ×1.6 per Storehouse level; Town hall Lv 5 (×1.25) and Lv 8 (×1.5), Walls (+8%/lv), storage research (+10%/lv), the Granary wonder and the Storage crown raise it too. A full store stops that resource: spend it or upgrade the Storehouse.') +
      kvSen('Kaynak simgelerine dokununca hangi binadan ne kadar geldiğini ve ordunun ne kadar yediğini canlı görürsün.', 'Tap a resource icon to see live where it comes from and how much the army eats.');
  }, k: ['tuccar', 'hazine', 'kervan'] },
  { id: 'bina', t: 'k', b: ['Binalar, çağlar ve inşaat', 'Buildings, ages and building'], h: function () {
    const c = stg(S.lv), N = [kkL('Köy', 'Village'), kkL('Kasaba', 'Town'), kkL('Şehir', 'City'), kkL('Krallık', 'Kingdom'), kkL('İmparatorluk', 'Empire'), kkL('Hanedanlık', 'Dynasty'), kkL('Cihan Devleti', 'World Empire'), kkL('Altın Çağ', 'Golden Age')], E = [1, 5, 8, 10, 20, 30, 40, 50];
    return kvP('Bir seviyenin bedeli her seviyede ×1,5 artar (Sv 20’den sonra ×1,25). Süreler oyunun temposuna göre ayarlıdır: ilk seviyeler dakikalar, Sv 8–20 arası 3–10 saat, Sv 25 üç gün, Sv 30–40 altı gün, Sv 50 on bir gün kadar sürer; erken çağlarda çağ desteği süreleri kısaltır. Süreyi kısaltanlar: Ana bina (Sv 2 −%10, Sv 5 −%20, Sv 9 −%30), İnşaat araştırması (−%4/sv), Çalışkan eller yeteneği (−%3/sv), Hız tacı (−%2/sv) ve kahramanlar. Araştırmalar ayrıca Üniversite seviyesi başına %3 hızlanır.',
      'Each level costs ×1.5 more and takes ×1.45 longer (first level 6 s). Faster with: Town hall (Lv 2 −10%, Lv 5 −20%, Lv 9 −30%), Construction research (−4%/lv), the Hard workers skill (−3%/lv), the Speed crown (−2%/lv) and heroes. Research is also 3% faster per University level.') +
      kvTablo([kkL('Çağ', 'Age'), kkL('Ana bina', 'Town hall'), kkL('Diğer şartlar', 'Other requirements'), kkL('Bina sınırı', 'Building limit')], N.map(function (n, i) { return [(i + 1 === c ? '<b>➤ ' + n + '</b>' : n), kkL('Sv ', 'Lv ') + E[i] + '+', typeof CAG_SART !== 'undefined' && CAG_SART[i + 1] ? CAG_SART[i + 1].map(kkSartAd).join(', ') : '–', kkL('Sv ', 'Lv ') + (10 * (i + 1))]; })) +
      kvLi([
        ['Araştırma ve teçhizat bağlı oldukları binayı geçemez (ör. Piyade silahı ≤ Piyade kışlası).', 'Research and equipment cannot pass their building (e.g. Infantry weapons ≤ Infantry barracks).'],
        ['Sınıra gelen bina ★ ustalık yıldızı alır (5 yıldız, binaya özel kalıcı bonus).', 'A building at its limit can earn ★ mastery stars (5 stars, a permanent bonus of its own).'],
        ['🧑‍🔧 Usta: en çok 3 bina seçersin; usta onları seçtiğin sırayla birer kez (bir seviye) yükseltir, hepsini başlatınca kendiliğinden durur. Oyundan çıksan da çalışır: sen yokken kaynak biriktikçe ve inşaatçı boşaldıkça sıradakini başlatır (gözcü kulesinin çevrimdışı süresi kadar). Seçili binaların kartında sıra numarası (1/2/3) görünür.', '🧑‍🔧 Builder: pick up to 3 buildings; it upgrades each once (one level) in the order you chose and stops by itself when all have started. It keeps working after you leave: while you are away it starts the next one as resources build up and builders free up (for as long as the watchtower’s offline time). Chosen buildings show their order number (1/2/3) on the card.'],
        ['“+sıra” ile bir binaya 5 seviyeye kadar sıra koyarsın; aynı anda kaç bina yapılacağı inşaatçı sayısına bağlıdır. Kışlalar inşaatçıları meşgul etmez: kendi ustaları vardır (Kasaba’da 2, her çağda +1, en çok 4).', '“+queue” lines up to 5 levels on one building; how many build at once depends on builders. Barracks don’t take your builders: they have their own (2 in the Town, +1 per age, up to 4).'],
        ['<b>Kışlaların açılış sırası:</b> Kasaba’da Piyade kışlası, Şehir’de Mızrakçı kışlası ve Okçu menzili, Krallık’ta Ahır ve Kuşatma atölyesi; Büyücü salonu Şehir çağında Simya kulesi Sv 10 olunca. Revir ilk savaşından sonra açılır.', '<b>Barracks unlock order:</b> Infantry barracks in the Town, Spearmen barracks and Archery range in the City, Stable and Siege workshop in the Kingdom; the Mage hall in the City age once the Alchemy tower is Lv 10. The Infirmary opens after your first battle.'],
        ['<b>Sekmeler</b> oyun ilerledikçe tek tek açılır; sekmelerin altındaki “Sıradaki” satırı neyin, hangi şartla açılacağını gösterir.', '<b>Tabs</b> open one at a time as you progress; the “Next” line under the tabs shows what opens and when.'],
        ['<b>Hızlandırma:</b> altınla bitirmenin bedeli işin kendi maliyetine bağlıdır (kaynak bedelinin altın karşılığı × kalan sürenin oranı; en az 30 saniyeye 1 altın). Çantadaki ⏳ hızlandırmalar işi bitirecek kadar kullanılır (önce işin kendi türü, sonra genel).', '<b>Speeding up:</b> finishing with gold costs in proportion to the job (gold value of its resource cost × share of time left; at least 1 gold per 30 s). Bag ⏳ speed-ups use just enough to finish (the job’s own type first, then general).']
      ]);
  }, k: ['binalar', 'universite'] },
  { id: 'ordu', t: 'o', b: ['Ordu ve askerler', 'Army and units'], h: function () {
    const R = Object.keys(U).map(function (k) {
      const u = U[k], g = (u.g || []).map(kkT).join(', ') || '—', z = (u.z || []).map(kkT).join(', ') || '—';
      return ['<b>' + kkEsc(kkT(u.n)) + '</b>', String(AT[k]).replace('.', kkL(',', '.')), HP[k], PW[k], tm(utime(k)), kkEsc(g), kkEsc(z)];
    });
    const pc = typeof kyKapasite === 'function' ? kyKapasite() : popCap();
    return kvTablo([kkL('Asker', 'Unit'), kkL('Vuruş', 'Att'), kkL('Can', 'HP'), kkL('Güç', 'Pow'), kkL('Süre (sende)', 'Time (yours)'), kkL('Ezer ×2', 'Beats ×2'), kkL('Ezilir ×½', 'Weak ×½')], R) +
      kvP('Bir asker türü üstün olduğu türe <b>2 kat</b>, zayıf olduğuna <b>yarım</b> vurur. Katapult saldırıda 1,5 kat vurur ve sur kırmada uzmandır. "Güç" lord gücüne katkısıdır.',
        'A unit hits the one it beats <b>2×</b> and the one it is weak to <b>½×</b>. Catapults hit 1.5× when attacking and specialise in walls. "Pow" is its lord power value.') +
      // 17.175: ordu birlikleri (eski adıyla takımlar, ordutakim.js)
      kvP('⚔️ <b>Ordu birlikleri</b> (Ordu › Birlikler): 6 birlik kurabilirsin (ör. her asker türüne bir birlik); her birlikte en çok 3 komutan ve istediğin askerler olur. Seferde birliğe dokunmak askerlerini ve komutanlarını tek seferde seçer. Henüz birliğin yoksa sefer kartında (ör. ilk dalga saldırısında) <b>Birlik oluştur</b> düğmesi çıkar ve seni ilk birliğin penceresine götürür. Asker türlerinin listesi ve kademeler artık Ordu › <b>Askerler</b>’de. Birlik penceresinde bir asker türünün altındaki <b>⬆️ Önce üst kademe</b> açıksa, o birliğin seferine askerler en yüksek kademeden ayrılır (K4 → K3 → K2); evdekiler ve savunma kalan kademelerle vuruşur, kayıplar o seferin kademelerinden düşer.',
        '⚔️ <b>Army squads</b> (Army › Squads): build up to 6 squads (e.g. one per troop type), each with up to 3 commanders and any troops. Tapping a squad on a march picks its troops and commanders at once. If you have none yet, the march card (e.g. your first wave attack) shows a <b>Create squad</b> button that takes you to your first squad. Troop types and tiers are now under Army › <b>Troops</b>. If <b>⬆️ Best tiers first</b> is on under a troop type in a squad window, that squad’s marches take the highest tiers first (K4 → K3 → K2); soldiers at home and the defence fight with the rest, and losses come off that march’s tiers.') +
      // 17.207: birlik asker sınırı ve "Elle seç"in kalkması
      kvP('👥 <b>Birlik asker sınırı</b>: her birliğe komutanlarının kapasitesi kadar asker girer. Komutan kapasitesi kışla sınırıyla aynı büyür (Sv 20’ye kadar 10 + 15 × Sv, sonra her seviyede ×1,07); yıldız ve uyanış, nadirlik (Destansı ×1,15, Efsanevi ×1,3) ve Liderlik puanı (5 puan ×1, her puan ±%4) onu büyütür. Birlik sınırı = lider (1. yer) tam + yardımcıların %40’ı; Askerî › Saldırı kolundaki <b>Komuta zinciri</b> araştırması her seviyede +%1 ekler. Komutansız birliğe en çok 100 asker girer. Kapasite birlik penceresinde her komutanın altında 👥 ile yazar. Komutanın olduğunda her ordu seferi bir birlikle çıkar (Elle seç yok): sefer sırası, Son seferi tekrarla ve Arena’daki gerçek saldırı da birlik kullanır (sıraya eklerken seçili birlik, yoksa ilk hazır birlik; hazır birlik yoksa sıra bekler). Aynı anda en çok 3 ordu seferi olur, Lejyon araştırmasının her 5 seviyesi +1 (en çok 6, birlik sayısı kadar). Keşif (sis), köylü kafilesi ve lonca kervanı bundan ayrıdır: onlar için aynı anda 2 yan iş hakkı var, orduyu bekletmezler. Casus sefer sayılmaz; baş komutan birliğe girmez, her sefere zaten katılır. Sınırı aşan askerler silinmez, boşta görünür ve sınır büyüyünce birliğe kendiliğinden döner.',
        '👥 <b>Squad troop limit</b>: a squad holds as many troops as its commanders’ capacity. Commander capacity grows like the barracks limit (10 + 15 × Lv up to Lv 20, then ×1.07 per level); stars and awakening, rarity (Epic ×1.15, Legendary ×1.3) and Leadership (5 points ×1, ±4% per point) raise it. Squad limit = the leader (slot 1) in full + 40% of each aide; the <b>Chain of command</b> research (Military › Offence) adds +1% per level. A squad without commanders holds up to 100. Each commander’s capacity shows with 👥 in the squad window. Once you have commanders, every army march goes out as a squad (no Pick by hand): the march queue, Repeat last march and real Arena attacks use squads too (the squad picked when queuing, else the first ready one; the queue waits if none is ready). Up to 3 army marches at once, +1 per 5 levels of Legion research (max 6, one per squad). Scouting, villager caravans and guild caravans are separate: they have 2 side-job slots of their own and never block the army. Spies do not count as marches; your commander-in-chief is not in a squad but joins every march. Troops over the limit are not lost: they show as free and rejoin the squad when the limit grows.') +
      // 17.204: asker kademeleri asker kartında (kademe.js)
      kvP('⬆️ <b>Asker kademeleri</b> (Ordu › Askerler): her asker türünün 4 kademesi var, K1 (yeni eğitilen) → K4. K2 o asker kışlasının Sv 10’unda, K3 Sv 20’sinde, K4 Sv 30’unda açılır. Kademe açılınca asker kartında renkli bir çubuk ve sayılar çıkar (gri K1, yeşil K2, mavi K3, altın K4); sağdaki <b>⚔️ +%</b> o türün kademe ortalamasının vuruş ve cana kattığıdır (K2 ×1,15 · K3 ×1,32 · K4 ×1,52). Kartta <b>⬆️ Terfi</b>ye dokun: pencerede hangi kademeden terfi edeceğini (K1 → K2 …), kaç asker (×10, ×100, En çok), bedeli ve ortalama gücün nasıl değişeceğini görürsün. Terfi anında olur; bedel asker başına eğitim bedelinin ×5 / ×10 / ×18’idir. Askere dokununca açılan pencerede <b>Kademe</b> satırı ve Detay’daki saldırı/can dökümünde ayrı bir “Kademe” çarpanı görünür. Asker ölünce kademeler aynı oranda azalır.',
        '⬆️ <b>Troop tiers</b> (Army › Troops): each troop type has 4 tiers, K1 (newly trained) → K4. K2 opens at that troop’s barracks Lv 10, K3 at Lv 20, K4 at Lv 30. Once a tier is open, the troop card shows a coloured bar and counts (grey K1, green K2, blue K3, gold K4); the <b>⚔️ +%</b> on the right is what that type’s tier average adds to attack and health (K2 ×1.15 · K3 ×1.32 · K4 ×1.52). Tap <b>⬆️ Promote</b> on the card: the window shows which tier to promote from (K1 → K2 …), how many (×10, ×100, Max), the cost and how the average power changes. Promotion is instant; the cost per soldier is ×5 / ×10 / ×18 of its training cost. The window you get by tapping a troop shows a <b>Tier</b> row, and the attack/health breakdown under Details lists a separate “Tier” multiplier. When soldiers die, tiers shrink in proportion.') +
      // 17.172: büyücü birliği (buyucu.js)
      kvP('🧙 <b>Büyücü</b> (Şehir çağı, Simya kulesi Sv 10 ile Büyücü salonu): arka safta durur, büyüsü zırh tanımaz. 2. ve 4. turda alan büyüsü yapar: o turki vuruşunun yarısı kadar ek hasar düşmanın ön safına (piyade, mızrakçı, süvari) yayılır. Süvari kanattan dalıp onu avlar. Salon kurulunca kale şehrinde Simya kulesinin sağ altında, alt terasta görünür; dokununca salonun penceresi açılır. Salonun asker sınırı kışlaların yarısıdır; büyücü ordunun %25’inden fazlaysa fazlası yarım güçle vurur. Teçhizatı Ordu › Teçhizat’ta Büyücü sekmesindedir: Büyücü asası (vuruş), Büyücü cüppesi (can ve zırh), Kademe II Büyü küresi (alan büyüsü her seviyede +%3, asa Sv 5 ister), Kademe III Seçkin büyücü (vuruş ve can, cüppe Sv 5 ister). Kademeler salon Sv 10 ve 20’de açılır.',
        '🧙 <b>Mage</b> (City age, Mage hall with Alchemy tower Lv 10): stands in the back line and its magic ignores armour. In rounds 2 and 4 it casts an area spell: extra damage worth half of that round’s hits spreads over the enemy front line (infantry, spearmen, cavalry). Cavalry flank and hunt it. Once built the hall appears in the castle city below and right of the Alchemy tower; tap it to open its window. The hall’s soldier cap is half of a barracks; mages beyond 25% of the army hit at half strength. Its equipment is in the Mage tab of Army › Equipment: Mage staff (attack), Mage robe (health and armour), Tier II Spell orb (area spell +3% per level, needs staff Lv 5), Tier III Elite mages (attack and health, needs robe Lv 5). Tiers open at hall Lv 10 and 20.') +
      kvP('Eğitim süresi = temel süre × eğitim araştırması (−%5/sv) × Çalışkan eller (−%3/sv) ÷ (1 + 0,12 × (kışla seviyesi − 1)) × Hız tacı. Yani kışlayı yükseltmek eğitimi en çok hızlandıran şeydir.',
        'Training time = base × training research (−5%/lv) × Hard workers (−3%/lv) ÷ (1 + 0.12 × (barracks level − 1)) × Speed crown. Upgrading the barracks is the biggest training speed-up.') +
      kvP('<b>Asker sınırı</b>: her asker türünün sınırını kendi kışlası belirler: 10 + 15 × kışla seviyesi (seferdeki, eğitimdeki ve yaralılar dahil). Sınır doluysa o tür eğitilemez. Her asker saniye başına yemek ve su yer; biri biterse eğitim durur.',
        '<b>Army cap</b>: each unit’s cap comes from its own barracks: 10 + 15 × barracks level (marching, training and wounded included). When it is full that unit cannot be trained. Every soldier eats food and water each second; if either runs out training stops.') +
      kvP('<b>Köylüler</b> = 5 + 10 × Ev seviyesi (+ Ulu Tapınak). Senin köylün: <b>' + fmt(typeof kySayi === 'function' ? kySayi() : 0) + '</b> / ' + fmt(pc) + '. Üretim binaları seviye başına 2 işçi yeri açar; üretim dolu yer oranındadır. Kaynak alanlarına köylü kafileleri gider.',
        '<b>Villagers</b> = 5 + 10 × House level (+ Grand Temple). Yours: <b>' + fmt(typeof kySayi === 'function' ? kySayi() : 0) + '</b> / ' + fmt(pc) + '. Production buildings open 2 jobs per level; output follows how many are filled. Villager caravans go to resource sites.');
  }, k: ['ordu', 'kislalar', 'egitim', 'techizat', 'kesif', 'askerguc'] },
  { id: 'savas', t: 's', b: ['Savaş nasıl hesaplanır', 'How battles work'], h: function () {
    return kvP('Savaş en çok 60 tur sürer. Her turda iki taraf aynı anda vurur: bir asker türünün hasarı = asker sayısı × vuruş × çarpanlar × eşleşme (×2 / ×½). Hasar karşı tarafın asker türlerine sayılarıyla orantılı paylaşılır; seçtiğin taktiğin hedefi 2,5 kat pay alır. Ölen asker = hasar ÷ (can × can çarpanları). Bir taraf bitince savaş biter.',
      'A battle lasts up to 60 rounds. Each round both sides hit at once: a unit’s damage = soldiers × attack × multipliers × match-up (×2 / ×½). Damage is shared over the enemy units in proportion to their numbers; your tactic’s target gets a 2.5× share. Deaths = damage ÷ (health × health multipliers). The battle ends when one side is gone.') +
      kvLi([
        ['<b>Ordu çarpanı:</b> taç +%0,5 (en çok 60 taç), Komutan yeteneği +%1/sv, kalıntı +%1, vuruş ve savunma eğitimi +%1/sv (her 10 sv +%3), silah ve zırh +%1,5/sv (her 10 sv +%5), Savaş tacı +%3/sv, Valhalla, harikalar, komutan ve kahramanlar, hava.', '<b>Army multiplier:</b> crowns +0.5% (up to 60), Commander skill +1%/lv, relics +1%, attack and defence training +1%/lv (+3% every 10 lv), weapons and armour +1.5%/lv (+5% every 10 lv), War crown +3%/lv, Valhalla, wonders, commander and heroes, weather.'],
        ['<b>Zırh:</b> her asker türünün zırhı gelen hasarı azaltır (piyade 4, mızrakçı ve süvari 3, okçu ve katapult 1). Saldıranın delme gücü bunu aşar: ok zırha az işler (3), piyade ve mızrakçı 6, süvari 8, katapult 14. Zırh teçhizatın senin zırhını da artırır.', '<b>Armour:</b> each unit’s armour reduces damage taken (infantry 4, spearmen and cavalry 3, archers and catapults 1). The attacker’s piercing beats it: arrows barely pierce (3), infantry and spearmen 6, cavalry 8, catapults 14. Your armour gear also raises your armour.'],
        ['<b>Cephe düzeni:</b> piyade, mızrakçı ve süvari önde; okçu ve katapult arkada. Ön saf ayaktayken piyade ve mızrakçı arka safa vuramaz. Süvari 3. turdan sonra kanattan dolaşıp arkaya dalar. İlk turda okçular önce vurur (×1,5), piyade ve mızrakçı henüz temas kurmamıştır (×½). Düşman da aynı kurallarla savaşır.', '<b>Formation:</b> infantry, spearmen and cavalry in front; archers and catapults behind. While the front stands, infantry and spearmen cannot reach the back. Cavalry flanks to the back from round 3. In round 1 archers strike first (×1.5) while infantry and spearmen have not yet closed in (×½). The enemy follows the same rules.'],
        ['Karşı tarafı ezen asker türlerini götürmek, sayıca üstünlükten çoğu zaman daha değerlidir: ×2 ile ×½ arasında 4 kat fark var.', 'Bringing the units that beat the enemy is often worth more than numbers: ×2 versus ×½ is a 4× difference.'],
        ['<b>Savaş raporu:</b> Detaylar’ın en altındaki ⚔️ Tur tur savaş her turda ne olduğunu gösterir (ok yağmuru, ön safların çarpışması, süvarinin kanattan dalması, ön safın çökmesi, tükenen asker türleri); olaysız turlar tek satırda birleşir, bir satıra dokununca tür tür kayıplar açılır. Tur kaydı son 15 savaşta saklanır; posta kutusunda ⭐ yıldızladığın en çok 5 savaş raporu tur kaydı ve bütün ayrıntılarıyla hiç silinmez.', '<b>Battle report:</b> ⚔️ Round by round at the bottom of Details shows what happened each round (arrow volley, the front lines clashing, cavalry sweeping round the flank, a front collapsing, units wiped out); quiet rounds merge into one line, and tapping a line opens unit-by-unit losses. Round logs are kept for the last 15 battles; up to 5 battle reports you ⭐ star in your mailbox are kept for good with their round log and all details.'],
        ['Arena’da ordunu seçip bedava deneyebilirsin; asker kaybetmezsin.', 'In the Arena you can try a chosen army for free; no soldiers are lost.'],
        ['Ölen her asker Valhalla’ya ruh olur ve bütün ordunu kalıcı güçlendirir; Revir yaralıların bir kısmını geri getirir.', 'Every fallen soldier becomes a Valhalla soul that permanently strengthens your army; the Infirmary brings some wounded back.']
      ]);
  }, k: ['savas', 'hedefsec', 'savunma', 'misilleme', 'fatih', 'valhalla'] },
  { id: 'oyuncusavas', t: 's', b: ['Oyunculara saldırı, casus ve kalkan', 'Attacking players, spies and shields'], h: function () {
    return kvP('Haritada gerçek bir oyuncunun kalesine dokununca 🕵️ Casus, ⚔️ Saldır ve Dostça düello çıkar. Düello simülasyondur; saldırı gerçektir.',
      'Tap a real player’s castle on the map for 🕵️ Spy, ⚔️ Attack and Friendly duel. A duel is a simulation; an attack is real.') +
      kvLi([
        ['<b>Casus:</b> Gözcü kulesi gerekir, bedeli altın. Dönünce ordusunu, sur ve kule seviyesini, depodaki kaynağı, tahmini yağmayı ve kalkanını getirir; 1 saat ilk saldırında güç +%5–10. Hedefin gözcü kulesi seninkinden yüksekse yakalanma artar; yakalanırsa kimin gönderdiğini öğrenir.', '<b>Spy:</b> needs a Watchtower and costs gold. It brings back their army, wall and tower levels, stored resources, estimated plunder and shield; +5–10% power on your first attack within 1 hour. A higher enemy Watchtower raises the risk of capture; if caught they learn who sent it.'],
        ['<b>Saldırı:</b> Ana bina Sv 10’dan, 8 enerji, günde 5, aynı oyuncuya günde 1. Kayıplar gerçektir; kazanırsan köy baskınındaki gibi kaynağının %25 − sur × 4’ünü (en az %5) yağmalarsın, kupa +8 (yenilirsen −4).', '<b>Attack:</b> from Town hall Lv 10, 8 energy, 5 a day, 1 per player a day. Losses are real; win and you plunder 25% − walls × 4 (at least 5%) of their resources like a village raid, trophies +8 (−4 if you lose).'],
        ['<b>Korunma:</b> Ana bina Sv 10 altındaki ve ilk 3 gündeki oyunculara saldırılamaz. Saldırıya uğrayan 4 saat korunur. Başkasına saldırmak kendi Barış kalkanını ve yeni oyuncu korumanı bitirir.', '<b>Protection:</b> players below Town hall Lv 10 or in their first 3 days cannot be attacked. Anyone attacked is protected for 4 hours. Attacking someone ends your own Peace shield and new player protection.'],
        ['<b>Kalkan kubbesi:</b> Barış kalkanı, Simya kulesindeki Koruma kubbesi büyüsü ya da saldırı sonrası koruma sürerken kalenin üstünde haritada yarı saydam mavi bir kubbe görünür; öteki oyuncular da görür ve o kaleye saldıramaz (misilleme hariç).', '<b>Shield dome:</b> while a Peace shield, the Alchemy tower’s Warding dome spell or post-attack protection lasts, a translucent blue dome covers your castle on the map; other players see it too and cannot attack that castle (except to retaliate).'],
        ['<b>Kendi kalen:</b> haritada kalene dokununca kartta işlem düğmeleri çıkar: 🏘️ Şehir (kale şehrine dön), 🛡️ Kalkan (çantadaki Barış kalkanını kullanır, yoksa dükkanı açar; iki dokunuşla onaylanır), 🎨 Görünüm (kale görünümü), ⚔️ Birlikler. ⋯ Daha ile 🔮 Koruma kubbesi büyüsü (Simya kulesi Sv 15), 🏰 Taşı ve 🎒 Çanta. Kalkan sürerken kartta kalan süre yazar.', '<b>Your castle:</b> tap your castle on the map for action buttons: 🏘️ City (back to your castle city), 🛡️ Shield (uses a Peace shield from your bag or opens the shop; tap twice to confirm), 🎨 Look (castle look), ⚔️ Squads. ⋯ More adds 🔮 Warding dome (Alchemy tower Lv 15), 🏰 Move and 🎒 Bag. While a shield lasts the card shows the time left.'],
        ['<b>Savunma ve misilleme:</b> oyun kapalıyken gelen saldırılar açınca işlenir ve posta kutuna gelir; savaşta düşen kadar asker kaybedersin, yağma senin sur seviyene göre sınırlanır. Yağmalanırsan 6 saat misilleme hakkın olur: kalkanı ve günlük sınırı yok sayar.', '<b>Defence and retaliation:</b> attacks made while you were away are applied when you open the game and arrive in your mailbox; you lose as many soldiers as fell in the battle, and plunder is capped by your wall level. If plundered you may retaliate for 6 hours: it ignores their shield and the daily limit.']
      ]);
  }, k: ['rakip', 'savunma', 'misilleme'] },
  { id: 'kahraman', t: 'h', b: ['Komutan ve kahramanlar', 'Commander and heroes'], h: function () {
    return kvP('Komutan kartlarındaki tarihî komutanların saldırı, savunma ve liderlik değerleri gerçek başarılarına göre biraz farklıdır; liderlik bütün gücü, saldırı ve savunma askerlerin vuruş ve canını etkiler. Karta dokununca arkası döner. Kahramanlar sefere katılır. Binalarda ise üstatlar çalışır: Üstat sekmesinden üstat çağrısıyla gelirler (Mimar Sinan, El-Cezeri, İbn-i Sina…); aynı üstat yeniden gelirse yıldızı artar, icazetle seviye atlarlar (sınır 5 + 5 × yıldız). Üstat kendi binasında tam, başka binada yarım etki verir. Üstat sekmesinden ya da bina kartındaki Üstat satırından atanır.',
      'Historic commanders on commander cards have slightly different attack, defence and leadership based on their real achievements; leadership affects total power, attack and defence affect units’ attack and health. Tap a card to flip it. Heroes join marches. Buildings are run by Masters instead: they come from master calls on the Masters tab; a repeat raises the star, and licences level them up (cap 5 + 5 × stars). A master gives full effect in their own building and half elsewhere.');
  }, k: ['komutan', 'komutankart', 'kahraman'] },
  // 17.173: mistik komutanlar, düşman büyücüleri, Büyü bozma (mistik.js)
  { id: 'mistik', t: 'h', b: ['Mistik komutanlar ve düşman büyücüleri', 'Mystic commanders and enemy mages'], h: function () {
    let h = kvP('Krallık çağından komutan çağrısında <b>mistik komutanlar</b> da çıkar: farklı mitolojilerden dünyaca ünlü 20 kişi (5 efsanevi, 7 destansı, 8 nadir kart); her birinin kendi büyüsü var. Baş komutan olunca her saldırıda kendi büyüsünü yapar; gücü kartın seviyesi ve yıldızıyla büyür. Ne yaptığı savaş raporunda mor şeritte yazılır. Komutan sekmesinde <b>🧙 Büyücü</b> süzgeci mistik komutanları bir arada gösterir.', 'From the Kingdom age commander calls can also bring <b>mystic commanders</b>: 20 world-famous figures from different mythologies (5 legendary, 7 epic, 8 rare cards), each with its own spell. As your commander one casts its own spell in every attack; it grows with the card’s level and stars. The purple strip in the battle report shows what it did. The <b>🧙 Mage</b> filter on the Commander tab lists the mystic commanders together.');
    if (typeof MST_KART !== 'undefined') h += kvTablo([kkL('Komutan', 'Commander'), kkL('Büyü (Sv 1 · 1★)', 'Spell (Lv 1 · 1★)')], MST_KART.map(function (k) { const b = k.o.find(function (x) { return x[0] === 'buyu'; }), nd = typeof KOMK_NAD !== 'undefined' && KOMK_NAD[k.r] ? KOMK_NAD[k.r] : ['', '']; return [k.i + ' ' + kkL(k.ad, k.ne) + '<br><small>' + kkL(k.d, k.de) + ' · ' + kkL(nd[0], nd[1]) + '</small>', mstMetin(b[2], { sv: 1, y: 1 }) + (k.o.some(function (x) { return x[0] === 'gor'; }) ? kkL('; düşmanın taktiğini kesin görür', '; always sees the enemy tactic') : '')]; }));
    return h + kvLi([
      ['<b>Düşman büyücüleri:</b> Şehir çağından lordların yaklaşık üçte biri ve rakibin Lord Torvin ordusunun bir kısmını büyücüye çevirir ve bir savaş büyüsü taşır (Ateş topu, Buz zinciri, Taş kalkan; İmparatorluk’tan Yıldırım).', '<b>Enemy mages:</b> from the City age about a third of lords and your rival Lord Torvin turn part of their army into mages and carry a battle spell (Fireball, Ice chains, Stone shield; Lightning from the Empire).'],
      ['Haritada hedef kartında 🧙 yazar; <b>Gözcü kulesi Sv 10</b>’dan hangi büyü olduğunu da gösterir. Düşman büyüsü raporda kırmızı şeritte görünür.', 'The target card on the map shows 🧙; from <b>Watchtower Lv 10</b> it also names the spell. Enemy spells show in a red strip in the report.'],
      ['<b>Büyü bozma</b> araştırması (Araştırma › Büyü › Savaş büyüsü): düşman büyüsünün etkisi −%10 / seviye, en çok −%40.', '<b>Spellbreaking</b> research (Research › Magic › Battle magic): enemy spells −10% per level, up to −40%.'],
      ['Karşı koyma: süvari büyücüyü avlar, okçu arka safa da atar, Hekate düşman büyüsünü bozar, Kassandra ve Gözcü kulesi büyüyü önceden gösterir.', 'Counters: cavalry hunt mages, archers reach the back line, Hecate breaks enemy spells, Cassandra and the Watchtower reveal the spell in advance.']
    ]);
  }, k: [] },
  // 17.180: araştırmada Büyü dalı (arastirma.js ARS 'm')
  { id: 'buyudal', t: 'h', b: ['Araştırma: Büyü dalı', 'Research: Magic branch'], h: function () {
    let h = kvP('Araştırma sekmesinin beşinci dalı <b>Büyü</b>. Simya kulesi kurulunca açılır (Büyü bozma hariç). Kademeler öbür dallar gibi Üniversite seviyesi ve çağla açılır, seviyeler Üniversiteyi geçemez. İki kol var: <b>Savaş büyüsü</b> (savaştaki büyüleri güçlendirir) ve <b>Simya</b> (kuledeki işleri hızlandırır).',
      'The fifth research branch is <b>Magic</b>. It opens once the Alchemy tower is built (except Spellbreaking). Tiers open with University level and age like the other branches; levels cannot pass the University. Two arms: <b>Battle magic</b> (stronger spells in battle) and <b>Alchemy</b> (faster tower work).');
    if (typeof ARS !== 'undefined' && typeof EFX !== 'undefined') h += kvTablo([kkL('Araştırma', 'Research'), kkL('Kademe', 'Tier'), kkL('Sv 1', 'Lv 1')], Object.keys(ARS).filter(function (k) { return ARS[k][0] === 'm' && D[k]; }).sort(function (a, b) { return ARS[a][1] - ARS[b][1]; }).map(function (k) { let e = ''; try { e = String(EFX[k](0)).split(' → ').pop(); } catch (x) { } return [(typeof ARS_IK !== 'undefined' && ARS_IK[k] || '') + ' ' + kkEsc(typeof arsAd === 'function' ? arsAd(k) : D[k].n), ARS_ROMA[ARS[k][1] - 1], kkEsc(kkT(e))]; }));
    return h + kvLi([
      ['Büyü bozma Askeri › Savunma’dan buraya taşındı; seviyen aynen duruyor.', 'Spellbreaking moved here from Military › Defence; your level is kept.'],
      ['Süre kısaltan araştırmalar (İksir demleme, Büyü çemberi) her seviyede kalan sürenin %3’ünü keser, yani etkileri yavaşça artar.', 'Time-cutting research (Potion brewing, Spell circle) cut 3% of the remaining time per level, so they grow slowly.'],
      ['Sv 20’den sonra her seviye yarım etki verir (öbür araştırmalar gibi).', 'After Lv 20 each level gives half effect (like other research).']
    ]);
  }, k: [] },
  // 17.156 / 17.179: haritanın ortasındaki ortak Saray (saray.js)
  { id: 'saray', t: 's', b: ['Saray (haritanın ortası)', 'The Palace (map centre)'], h: function () {
    return kvP('Dünya haritasının tam ortasında herkesin gördüğü tek bir <b>Saray</b> var; Savaş sekmesindeki Saray kartından ya da haritada saraya dokunarak saldırırsın (İmparatorluk çağı). Her pazartesi saray muhafızlara (NPC garnizon) döner.', 'There is a single <b>Palace</b> at the very centre of the world map that everyone sees; attack it from the Palace card in the War tab or by tapping it on the map (Empire age). Every Monday it returns to its guards (an NPC garrison).') + kvLi([
      ['<b>Ele geçirme:</b> garnizonu sıfırlayan sarayı loncası adına alır (loncası yoksa kendi adına) ve kral olur: güç +%5 ve unvanlar. Lonca arkadaşlarının saldırıları aynı garnizondan düşer.', '<b>Capture:</b> whoever breaks the garrison takes the palace for their guild (or themselves without one) and becomes king: +5% power and titles. Guildmates’ attacks wear down the same garrison.'],
      ['<b>Saldırı:</b> günde 3 hak, her biri 10 enerji; ordu %25 kayıpta geri çekilir, düşenlerin en az %75’i revire gider. Garnizon saatte %2 toparlanır.', '<b>Attacks:</b> 3 a day, 10 energy each; your army retreats at 25% losses and at least 75% of the fallen go to the infirmary. The garrison recovers 2% an hour.'],
      ['<b>Toplu saldırı:</b> Lonca sekmesindeki toplu saldırıda hedef olarak 👑 Saray seçilebilir. Düşman, toplanma açıldığı andaki garnizondur; ganimet yoktur. Zaferde saray açanın loncasına geçer ve yeni garnizon toplu ordunun 1,5 katı olur; yenilgide düşürülen asker garnizondan düşer.', '<b>Rally:</b> 👑 Palace can be chosen as the target of a guild rally. The enemy is the garrison at the moment the rally opens; there is no loot. On victory the palace goes to the opener’s guild with a new garrison of 1.5× the rally army; on defeat the soldiers felled come off the garrison.'],
      ['<b>Büyüler yarım:</b> sarayda savaş büyüleri, büyücülerin alan büyüsü ve mistik komutan büyüleri yarım etkiyle çalışır. Toplu saldırıda büyü kullanılmaz.', '<b>Spells at half:</b> at the palace, battle spells, mages’ area spell and mystic commander spells work at half strength. Rallies use no spells.'],
      ['<b>Savunma:</b> alınan saray 1 saat dokunulmazdır; sonra garnizon, alanın evdeki ordusunun 3 katıdır (onun asker karışımı ve gücüyle). Sarayı tutan loncanın üyeleri günde bir kez takviye gönderebilir (evdeki ordunun yarısı kadar, asker kaybı yok).', '<b>Defence:</b> a captured palace is protected for 1 hour; then the garrison is 3× the captor’s home army (with their unit mix and power). Members of the holding guild can reinforce once a day (half their home army, no soldiers lost).'],
      ['<b>Ödüller:</b> ele geçirene altın ve kalıntı; tutarken saatlik altın vergisi ve güç +%5; pazar gecesi sarayı tutan loncanın her üyesine postayla saray hazinesi (altın, kaynak, kalıntı, taç; kral bir taç fazla).', '<b>Rewards:</b> gold and a relic for the captor; while holding it an hourly gold tax and +5% power; at Sunday midnight everyone in the holding guild gets the palace treasury by mail (gold, resources, relics, crowns; the king one extra crown).']
    ]);
  }, k: ['saray', 'taht'] },
  { id: 'lord', t: 'l', b: ['Lord gücü ve yetenekler', 'Lord power and skills'], h: function () {
    const s = score(), ms = S.ms || 0, p = spAvail();
    const yap = Object.keys(SKD).map(function (k) { return kvYetMaks(p, S.sk[k]); });
    let es = 0; { let q = p; const lv = Object.assign({}, S.sk); for (;;) { let m = null; for (const k in lv) if (m === null || lv[k] < lv[m]) m = k; if (q < lv[m] + 1) break; lv[m]++; q -= lv[m]; } es = lv; }
    return kvP('Lord gücü = binalar (Ana bina seviye × 25, diğerleri × 10) + araştırma ve teçhizat (seviye × 20, taktik × 15) + ordu (piyade ve mızrakçı 5, okçu 6, süvari 10, katapult 14, keşifçi 3) + her geçilen dalga 50 + her bölge 100 + her başarılı keşif 10.',
      'Lord power = buildings (Town hall level × 25, others × 10) + research and equipment (level × 20, tactics × 15) + army (infantry and spearmen 5, archers 6, cavalry 10, catapults 14, scouts 3) + 50 per wave cleared + 100 per region + 10 per successful scouting.') +
      kvTablo([kkL('Bölüm', 'Part'), kkL('Sende', 'Yours')], [[kkL('Binalar', 'Buildings'), fmt(s.b)], [kkL('Araştırma', 'Research'), fmt(s.r)], [kkL('Ordu', 'Army'), fmt(s.a)], [kkL('Savaş ve bölgeler', 'War and regions'), fmt(s.w)], [kkL('Keşif', 'Scouting'), fmt(s.x)], ['<b>' + kkL('Toplam', 'Total') + '</b>', '<b>' + fmt(s.t) + '</b>']]) +
      kvP('<b>Yetenek puanı</b> = tüm zamanların en yüksek lord gücü ÷ 400 + taç × 2. Rekor hiç düşmez, puanlar da kaybolmaz. Bir yeteneğin n. seviyesi n puan tutar (Sv 10’a toplam 55, Sv 50’ye 1.275, Sv 100’e 5.050). Yeteneklerin üst sınırı yok.',
        '<b>Skill points</b> = all-time best lord power ÷ 400 + crowns × 2. The record never drops and points are never lost. Level n of a skill costs n points (55 in total to Lv 10, 1,275 to Lv 50, 5,050 to Lv 100). Skills have no cap.') +
      (p > 0 ? kvSen('Harcanmamış <b>' + fmt(p) + '</b> puanın var. Hepsini tek yeteneğe verirsen: ' + (Math.min.apply(null, yap) === Math.max.apply(null, yap) ? 'Sv ' + yap[0] : Object.keys(SKD).map(function (k, i) { return kkEsc(SKD[k][0]) + ' Sv ' + yap[i]; }).join(' · ')) + '. Dördüne eşit dağıtırsan her biri yaklaşık Sv ' + Math.min.apply(null, Object.values(es)) + ' olur.',
        'You have <b>' + fmt(p) + '</b> unspent points. All into one skill: ' + (Math.min.apply(null, yap) === Math.max.apply(null, yap) ? 'Lv ' + yap[0] : Object.keys(SKD).map(function (k, i) { return kkEsc(SKD[k][0]) + ' Lv ' + yap[i]; }).join(' · ')) + '. Spread evenly, each reaches about Lv ' + Math.min.apply(null, Object.values(es)) + '.') : '') +
      kvLi([
        ['<b>Bereket</b>: bütün üretim +%5/sv — en geniş etkili yetenek.', '<b>Bounty</b>: all production +5%/lv — the broadest skill.'],
        ['<b>Komutan</b>: bütün askerlerin vuruş ve canı +%1/sv.', '<b>Commander</b>: attack and health of every soldier +1%/lv.'],
        ['<b>Çalışkan eller</b>: inşaat ve eğitim süresi seviye başına ×0,97 (bileşik: Sv 23’te süre yarıya iner, Sv 46’da dörtte bire).', '<b>Hard workers</b>: build and training time ×0.97 per level (compounding: half at Lv 23, a quarter at Lv 46).'],
        ['<b>Tüccar ruhu</b>: takas oranı +%1/sv.', '<b>Merchant spirit</b>: exchange rate +1%/lv.']
      ]) + kvP('Unvanlar: 0 Köy ağası · 400 Kasaba beyi · 1.500 Şehir lordu · 5.000 Büyük lord · 15.000 Kral.', 'Titles: 0 Village headman · 400 Town lord · 1,500 City lord · 5,000 Great lord · 15,000 King.');
  }, k: ['lordguc', 'yetenek', 'harika', 'hanedan', 'devret'] },
  { id: 'tac', t: 'l', b: ['Taçlar ve taç yolu', 'Crowns and the crown path'], h: function () {
    const cr = S.cr || 0, L = typeof tyListe === 'function' ? tyListe() : [], T = typeof tyDurum === 'function' ? tyDurum() : { a: {}, o: {} };
    const etki = function (n) { return kkL('üretim +%' + 5 * Math.min(n, 40) + ', asker +%' + 2 * Math.min(n, 60) + ', ' + 2 * n + ' yetenek puanı', 'production +' + 5 * Math.min(n, 40) + '%, army +' + 2 * Math.min(n, 60) + '%, ' + 2 * n + ' skill points'); };
    const dur = function (m) { return T.a[m.id] ? '✓' : T.o[m.id] ? kkL('önceden', 'before') : m.tamam ? '✓' : '—'; };
    const cag = L.filter(function (m) { return m.tur === 'c'; }).map(function (m) { return [kkEsc(kkL(m.ad[0], m.ad[1])), kkL('Ana bina Sv ', 'Town hall Lv ') + m.hedef, '+' + m.tac, dur(m)]; });
    const lrd = []; let top = 20; for (let i = 0; i < 18; i++) { const e = tyEsik(i); top += tyEsikTac(i); if ([2, 5, 8, 9, 11, 14, 17].indexOf(i) >= 0) lrd.push([fmt(e), '+' + tyEsikTac(i), String(top)]); }
    const sonraki = L.filter(function (m) { return !m.tamam && m.tur === 'l'; })[0];
    return kvP('Yeniden doğuş yok; hiçbir şey sıfırlanmaz. Taçlar kilometre taşlarından gelir ve bir kez verilir:', 'There is no rebirth; nothing is ever reset. Crowns come from milestones, each given once:') +
      kvTablo([kkL('Çağ', 'Age'), kkL('Koşul', 'Needs'), kkL('Taç', 'Crowns'), kkL('Sende', 'Yours')], cag) +
      kvP('<b>Lord gücü rekoru</b> 1 bin, 2,5 bin, 5 bin, 10 bin, 25 bin… eşiklerini geçtikçe her biri +2 taç (1 milyondan sonra +3), sınırsız:', 'Each <b>lord power record</b> threshold of 1k, 2.5k, 5k, 10k, 25k… gives +2 crowns (+3 after 1 million), without end:') +
      kvTablo([kkL('Eşik', 'Threshold'), kkL('Taç', 'Crowns'), kkL('Bütün çağlarla toplam', 'Total with all ages')], lrd) +
      kvP('<b>Bir taç ne verir?</b>', '<b>What does a crown give?</b>') +
      kvLi([
        ['Üretim +%5 — <b>ilk 40 taç için</b> (en çok +%200).', 'Production +5% — <b>for the first 40 crowns</b> (up to +200%).'],
        ['Asker gücü +%0,5 — <b>ilk 60 taç için</b> (en çok +%30).', 'Army power +0.5% — <b>for the first 60 crowns</b> (up to +30%).'],
        ['Taç ağacına 1 puan: 4 dal × 5 seviye = <b>20 taçta dolar</b>. Sıfırla ile istediğin zaman yeniden dağıtırsın.', '1 crown tree point: 4 branches × 5 levels = <b>full at 20 crowns</b>. Reset redistributes them any time.'],
        ['2 yetenek puanı — sınırsız.', '2 skill points — no limit.'],
        ['Günlük çarktan da nadiren taç çıkar.', 'The daily wheel rarely gives a crown too.']
      ]) +
      kvSen('<b>' + cr + '</b> taçın var: ' + etki(cr) + '.' + (sonraki ? ' Sıradaki taç: lord gücü ' + fmt(sonraki.hedef) + ' → +' + sonraki.tac + ' (şu an ' + fmt(tyLord()) + ').' : ''),
        'You have <b>' + cr + '</b> crowns: ' + etki(cr) + '.' + (sonraki ? ' Next crown: lord power ' + fmt(sonraki.hedef) + ' → +' + sonraki.tac + ' (now ' + fmt(tyLord()) + ').' : ''));
  }, k: ['tacyolu', 'tacagaci'] },
  { id: 'gorev', t: 'g', b: ['Görevler ve ödüller', 'Quests and rewards'], k: ['gorev', 'cark', 'gorevler', 'zincir', 'sezon', 'basarim'] },
  { id: 'canta', t: 'c', b: ['Çanta ve eşyalar', 'Bag and items'], h: function () {
    return kvLi([
      ['⏳ <b>Hızlandırmalar</b> dört türdür: 🔨 <b>İnşaat</b> (yalnız bina yükseltmesi), 📖 <b>Araştırma</b> (araştırma, üstat yuvası ve teçhizat), 🏋️ <b>Eğitim</b> (asker eğitimi) ve ⏩ <b>Genel</b> (her iş). Türlüler 15 dk, 1 sa, 8 sa (eğitim 15/30 dk, 1 sa); genel 5 dk, 1 sa, 8 sa.', '⏳ <b>Speed-ups</b> come in four types: 🔨 <b>Building</b> (building upgrades only), 📖 <b>Research</b> (research, master slots and equipment), 🏋️ <b>Training</b> (troop training) and ⏩ <b>General</b> (any job). Typed ones are 15 min, 1 h, 8 h (training 15/30 min, 1 h); general ones 5 min, 1 h, 8 h.'],
      ['İşin yanındaki mor ⏩ düğmesi önce o işin kendi türünü kullanır; kendi türü yetmezse genelden tamamlar. Artan süre geri döner: genelden 5 dk genel, türlüden 15 dk’lık aynı tür (15 dk’yı doldurmayan artık düşer). Çanta sekmesinde otomatik kullanım açılabilir.', 'The purple ⏩ button next to a job uses that job’s own type first and tops up with general ones if needed. Leftover time comes back: 5 min general from a general item, 15 min of the same type from a typed one (anything under 15 min is lost). Auto use can be turned on in the Bag tab.'],
      ['Türlü hızlandırmalar sık gelir (görev zincirleri, etkinlikler, zaferler, haritadaki hayvanlar, çark, sezon yolu) ve Dükkan’da ucuzdur. Genel hızlandırma seyrek gelir (günlük ödüller, takvim) ve Dükkan’da pahalı, sınırı düşüktür. Önceden çantanda olan hızlandırmalar genel olarak kaldı.', 'Typed speed-ups come often (quest chains, events, victories, map animals, the wheel, the season path) and are cheap in the Shop. General speed-ups are rarer (daily rewards, calendar) and pricier in the Shop with a lower limit. Speed-ups already in your bag stayed general.'],
      ['Eşyalar Dükkan’dan, günlük çarktan, giriş serisinden, sezon yolundan, lord, ejder ve kuşatma zaferlerinden gelir.', 'Items come from the Shop, daily wheel, login streak, season path and lord, dragon and siege victories.'],
      ['🔍 <b>Süzgeç</b> (Çanta ve Dükkan): üstteki kutuya adın bir kısmını yaz (Türkçe harfler şart değil, “egit” de bulur) ya da bir tür çipine dokun: Genel, İnşaat, Araştırma, Eğitim, Yürüyüş, Kaynak, Güçlendirme, Diğer. Aynı çipe yeniden dokununca hepsi görünür. Seçim oyun açık kaldıkça hatırlanır; Çanta ve Dükkan’ın seçimi ayrıdır.', '🔍 <b>Filter</b> (Bag and Shop): type part of a name in the box on top or tap a type chip: General, Building, Research, Training, March, Resources, Boosts, Other. Tap the same chip again to see everything. The choice is kept while the game stays open, separately for Bag and Shop.']
    ]);
  } },
  // 17.168: Simya kulesi iksirleri ve büyüleri (tablolar simya.js tanımlarından)
  { id: 'simya', t: 'k', b: ['Simya kulesi, büyüler ve savaş büyüleri', 'Alchemy tower, spells and battle spells'], k: ['y_simya'], h: function () {
    let h = kvP('Kasaba çağında açılır, Sv 1–20 yükselir. Öbür binalar gibi <b>Binalar</b> listesinde kendi kartı vardır: kartta seviye, kazandaki işler ve yükseltme bedeli görünür; karta dokununca kulenin penceresi açılır. Pencerenin kısa görünümünde yükseltme ile İksirler / Büyüler / Savaş sekmeleri, <b>ⓘ Detay</b>’da demleme hızı, kazan sayısı ve sonraki seviyelerde açılanlar vardır. Kurulunca kale şehrinde sol alt sur dibinde görünür (görünümü Sv 7 ve Sv 14’te büyür); kuleye dokunmak da aynı pencereyi açar. Her seviye demleme süresini %4 kısaltır; Sv 5’te ikinci, Sv 12’de üçüncü kazan açılır. Bedeller çağla artar.', 'Opens in the Town age and grows from Lv 1 to 20. Like the other buildings it has its own card in the <b>Buildings</b> list showing its level, cauldrons and upgrade cost; tap the card to open the tower window. The short view has the upgrade and the Potions / Spells / Battle tabs; <b>ⓘ Details</b> shows brewing speed, cauldrons and what opens at later levels. Once built it stands in the castle city by the lower-left wall (its look grows at Lv 7 and 14); tapping it opens the same window. Each level brews 4% faster; a second cauldron at Lv 5, a third at Lv 12. Costs grow with the age.');
    if (typeof SIM_TARIF !== 'undefined') h += '<h4 style="margin:14px 0 4px;font-size:15px;color:var(--acc)">🧪 ' + kkL('İksirler (çantaya gelir)', 'Potions (go to the bag)') + '</h4>' + kvTablo([kkL('Sv', 'Lv'), kkL('İksir', 'Potion'), kkL('Ne yapar', 'Effect')], SIM_TARIF.map(function (T) { const E = ESYA[T.id] || { n: [T.id, T.id], d: ['', ''] }; return [T.lv, kkL(E.n[0], E.n[1]), kkL(E.d[0], E.d[1])]; }));
    if (typeof SIM_BUYU !== 'undefined') h += '<h4 style="margin:14px 0 4px;font-size:15px;color:var(--acc)">✨ ' + kkL('Büyüler (anında etki eder)', 'Spells (work at once)') + '</h4>' + kvTablo([kkL('Sv', 'Lv'), kkL('Büyü', 'Spell'), kkL('Ne yapar', 'Effect'), kkL('Bekleme', 'Recharge')], SIM_BUYU.map(function (B) { return [B.lv, B.i + ' ' + kkL(B.n[0], B.n[1]), simBuyuMetin(B), tm(B.bek * 60)]; }));
    h += kvP('Büyü yapınca kendi bekleme süresi başlar; farklı büyüler aynı anda etkin olabilir. Etkiler üst şeritteki geçici etkiler arasında görünür.', 'Casting starts that spell’s recharge; different spells can be active together. Effects show among the temporary boosts.');
    // 17.171: savaş büyüleri (savasbuyu.js)
    if (typeof SVB !== 'undefined') h += '<h4 style="margin:14px 0 4px;font-size:15px;color:var(--acc)">⚔️ ' + kkL('Savaş büyüleri (savaşın içinde çalışır)', 'Battle spells (work inside the battle)') + '</h4>' + kvTablo([kkL('Sv', 'Lv'), kkL('Büyü', 'Spell'), kkL('Ne yapar', 'Effect')], SVB.map(function (B) { return [B.lv, B.i + ' ' + kkL(B.n[0], B.n[1]), kkL(B.d[0], B.d[1])]; })) +
      kvLi([
        ['Savaş büyüsü kulenin <b>⚔️ Savaş</b> sekmesinde kazanda demlenir; her büyüden en çok ' + SVB_MAX + ' tane saklanır.', 'Battle spells brew in the cauldron in the tower’s <b>⚔️ Battle</b> tab; you keep up to ' + SVB_MAX + ' of each.'],
        ['Seçili büyü (✓) ordunun bir sonraki <b>saldırısında</b> kendiliğinden kullanılır ve bir tane düşer: sefer, misilleme, küçük savaşlar, meydan okuma, oyuncu saldırısı ve Saray. Tahmin, savunma, sparring ve hayvan avı büyü harcamaz.', 'The chosen spell (✓) is used automatically in your army’s next <b>attack</b> and one is spent: expeditions, retaliation, small battles, challenges, player attacks and the Palace. Estimates, defence, sparring and hunts don’t use it.'],
        ['Haritada sefer kartındaki mor <b>✨ Savaş büyüsü</b> çipine dokunarak büyüyü değiştirebilir ya da kapatabilirsin.', 'Tap the purple <b>✨ Battle spell</b> chip on the expedition card to switch the spell or turn it off.'],
        ['Savaş raporunda sonuç bandının altındaki mor <b>✨ Büyü anları</b> şeridi büyünün hangi turda ne yaptığını gösterir.', 'In the battle report the purple <b>✨ Spell moments</b> strip under the result shows what the spell did in which round.']
      ]);
    // 17.188: geç oyunda bedel üretime göre
    h += kvP('<b>Bedel:</b> Kasaba ve Şehir çağında büyülerin bedeli tabloda yazan (ordunun çağ çarpanıyla) kadardır. Krallık çağından sonra her kaynak en az birkaç dakikalık üretimin kadar olur: Simya büyüleri 2,6–6 dakika, savaş büyüleri 4–8 dakika (büyünün seviyesiyle artar; Krallık çağında yarısı), en çok deponun %30’u. Altın bedeli değişmez.',
      '<b>Cost:</b> in the Town and City ages spell costs are as listed (times the army age multiplier). From the Kingdom age each resource costs at least a few minutes of your production: Alchemy spells 2.6–6 minutes, battle spells 4–8 minutes (more for higher spells; half in the Kingdom age), at most 30% of storage. Gold cost does not change.');
    return h;
  } },
  { id: 'arena', t: 'a', b: ['Arena ve lonca', 'Arena and guild'], k: ['arena', 'rakip', 'lonca', 'loncaars', 'loncayardim'] },
  { id: 'profil', t: 'p', b: ['Profil ve kayıt', 'Profile and save'], k: ['posta', 'skor', 'grafik', 'istatistik', 'hesap'] },
  { id: 'strateji', t: 's', b: ['Strateji ipuçları', 'Strategy tips'], h: function () {
    return kvLi([
      ['<b>Önce Ana bina.</b> Çağ sınırını o açar, inşaatı %30’a kadar hızlandırır ve üretimi çarpar.', '<b>Town hall first.</b> It opens the age limit, speeds building by up to 30% and multiplies production.'],
      ['<b>Depoyu boş bırakma, taşırma da.</b> Dolu depo bedava üretimi çöpe atar; uzun ara vermeden önce Depo’yu yükselt.', '<b>Don’t let storage overflow.</b> A full store wastes free output; upgrade the Storehouse before a long break.'],
      ['<b>Yemek ve suyu ordudan önde tut.</b> Biri biterse eğitim durur ve mutluluk 20 düşer.', '<b>Keep food and water ahead of the army.</b> If either runs out training stops and happiness drops 20.'],
      ['<b>Yetenek puanlarını bekletme.</b> Puanlar hiç kaybolmaz: Bereket ve Çalışkan eller en hızlı geri dönenler.', '<b>Don’t sit on skill points.</b> Points are never lost: Bounty and Hard workers pay back fastest.'],
      ['<b>Taçları ağaçta boş bırakma.</b> İlk 20 taçla taç ağacı dolar; çağ atlamak tek seferde en çok taç veren adım (İmparatorluk +10).', '<b>Don’t leave crowns unspent in the tree.</b> The first 20 crowns fill the crown tree; advancing an age is the biggest single crown step (Empire +10).'],
      ['<b>Savaştan önce Arena’da dene.</b> Eşleşme 4 kata kadar fark yaratır; rakibin ezdiği asker türünü götürme.', '<b>Try in the Arena before fighting.</b> Match-ups make up to a 4× difference; don’t bring what the enemy beats.'],
      ['<b>Altını Hazine’de büyüt.</b> Saatte %1,5 bileşik faiz; baskınlarda da kaybolmaz.', '<b>Grow gold in the Treasury.</b> 1.5% compound interest per hour, and it is safe from raids.'],
      ['<b>Kayıplar boşa gitmez.</b> Valhalla ilk 20.000 ruhta +%60’a yaklaşır; erken savaşlar sonraki her savaşı güçlendirir.', '<b>Losses are not wasted.</b> Valhalla nears +60% within the first 20,000 souls; early battles strengthen every later one.']
    ]);
  } }
];
/* ⓘ anahtarından bölüme */
function kvzBolumOf(k) { for (let i = 0; i < KVZ.length; i++) if ((KVZ[i].k || []).indexOf(k) >= 0) return KVZ[i].id; return null; }
function kvzBilgiHtml(k) {
  const f = typeof BILGI !== 'undefined' && BILGI[k]; if (!f) return ''; const v = f(); if (!v) return '';
  const tr = function (x) { return kkL(x[0], x[1]); };
  return '<div class="kvb kvi"><h4>ⓘ ' + kkEsc(tr(v[0])) + '</h4>' + v[1].filter(function (r) { return r[1] && r[1][0]; }).map(function (r) { return '<p><b>' + kkEsc(tr(r[0])) + '</b> ' + kkEsc(tr(r[1])) + '</p>'; }).join('') + '</div>';
}
function kvzIc() {
  const ik = function (t) { return typeof SEKME_IKON !== 'undefined' && SEKME_IKON[t] ? '<img src="kucuk-krallik/ikon/t-' + t + '.webp" alt="">' : ''; };
  const nav = '<nav class="kvn">' + KVZ.map(function (B) { return '<button type="button" data-kvg="' + B.id + '">' + ik(B.t) + '<span>' + kkEsc(kkL(B.b[0], B.b[1])) + '</span></button>'; }).join('') + '</nav>';
  const govde = KVZ.map(function (B) {
    let h = ''; try { h = B.h ? '<div class="kvb">' + B.h() + '</div>' : ''; } catch (e) { h = ''; }
    const ek = (B.k || []).map(function (k) { try { return kvzBilgiHtml(k); } catch (e) { return ''; } }).join('');
    return '<section class="kvs" id="kv-' + B.id + '"><h3>' + ik(B.t) + kkEsc(kkL(B.b[0], B.b[1])) + '</h3>' + h + ek + '</section>';
  }).join('');
  return nav + '<div class="kvara"><input type="search" id="kvAra" placeholder="' + kkL('Kılavuzda ara… (ör. taç, depo, süvari)', 'Search the guide… (e.g. crown, storage, cavalry)') + '" autocomplete="off"></div><p class="kvyok hide">' + kkL('Sonuç yok.', 'No results.') + '</p>' + govde;
}
function kvzAra(q) {
  const m = $('kvM'); if (!m) return; q = (q || '').trim().toLocaleLowerCase(kkL('tr', 'en'));
  let say = 0;
  m.querySelectorAll('.kvs').forEach(function (s) {
    let gor = 0;
    s.querySelectorAll('.kvb').forEach(function (b) { const v = !q || b.textContent.toLocaleLowerCase(kkL('tr', 'en')).indexOf(q) >= 0 || s.querySelector('h3').textContent.toLocaleLowerCase(kkL('tr', 'en')).indexOf(q) >= 0; b.classList.toggle('hide', !v); if (v) gor++; });
    s.classList.toggle('hide', !gor); say += gor;
  });
  m.querySelector('.kvn').classList.toggle('hide', !!q);
  m.querySelector('.kvyok').classList.toggle('hide', !!say);
}
function kvzAc(bolum) {
  let m = $('kvM');
  if (!m) {
    m = document.createElement('div'); m.id = 'kvM'; m.className = 'hide'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
    m.innerHTML = '<div class="hkh"><b>📖 ' + kkL('Oyun kılavuzu', 'Game guide') + '</b><button class="mini" data-kvx="1" aria-label="' + kkL('Kapat', 'Close') + '">✕</button></div><div class="kvg"></div>';
    document.body.appendChild(m);
    m.addEventListener('click', function (e) {
      if (e.target.closest('[data-kvx]')) return kvzKapat();
      const g = e.target.closest('[data-kvg]'); if (g) { const s = $('kv-' + g.dataset.kvg); if (s) m.querySelector('.kvg').scrollTo({ top: s.offsetTop - 62, behavior: 'smooth' }); }
    });
    m.addEventListener('input', function (e) { if (e.target.id === 'kvAra') kvzAra(e.target.value); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !m.classList.contains('hide')) kvzKapat(); });
  }
  const g = m.querySelector('.kvg'); g.innerHTML = kvzIc();
  m.classList.remove('hide'); g.scrollTop = 0;
  if (bolum) { const s = $('kv-' + bolum); if (s) requestAnimationFrame(function () { g.scrollTop = s.offsetTop - 62; }); }
  try { sfx('tap'); } catch (e) { }
}
function kvzKapat() { const m = $('kvM'); if (m) m.classList.add('hide'); }
function kvzInit() {
  const st = document.createElement('style');
  st.textContent = '#kvM{position:fixed;inset:0;z-index:266;display:flex;flex-direction:column;background:var(--bg);padding-top:env(safe-area-inset-top,0px)}#kvM.hide,#kvM .hide{display:none!important}' +
    '#kvM .hkh{display:flex;align-items:center;gap:8px;padding:10px 14px;border-bottom:1px solid var(--line)}#kvM .hkh b{flex:1;font-size:17px}' +
    '#kvM .kvg{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;padding:10px 14px calc(28px + env(safe-area-inset-bottom,0px));max-width:760px;width:100%;margin:0 auto;box-sizing:border-box;line-height:1.55;font-size:14.5px;position:relative;-webkit-user-select:text;user-select:text}' +
    '#kvM .kvn{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 10px}#kvM .kvn button{display:inline-flex;align-items:center;gap:5px;padding:5px 9px 5px 5px;border-radius:16px;border:1px solid var(--line);background:var(--card);color:inherit;font:600 12.5px/1.2 Nunito,system-ui,sans-serif;min-height:0;box-shadow:none;text-transform:none;letter-spacing:0}#kvM .kvn img{width:22px;height:22px;object-fit:contain}' +
    '#kvM .kvara{position:sticky;top:-10px;z-index:2;background:var(--bg);padding:6px 0 8px;margin:0 0 4px}#kvM .kvara input{width:100%;box-sizing:border-box;padding:9px 12px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:inherit;font:15px Nunito,system-ui,sans-serif}' +
    '#kvM .kvs{margin:0 0 18px}#kvM .kvs h3{display:flex;align-items:center;gap:8px;margin:14px 0 8px;font-size:17px;border-bottom:2px solid var(--line);padding-bottom:4px}#kvM .kvs h3 img{width:28px;height:28px;object-fit:contain}' +
    '#kvM .kvb{background:var(--card);border-radius:12px;padding:10px 12px;margin:0 0 8px}#kvM .kvb p{margin:0 0 8px}#kvM .kvb p:last-child{margin-bottom:0}#kvM .kvb ul{margin:4px 0 0;padding-left:18px}#kvM .kvb li{margin:4px 0}' +
    '#kvM .kvi h4{margin:0 0 4px;font-size:14px;color:var(--acc)}#kvM .kvi p{font-size:13.5px;margin:0 0 4px}' +
    '#kvM .kvsen{background:rgba(201,161,69,.16);border-left:3px solid var(--gold,#C9A145);padding:7px 10px;border-radius:8px}' +
    '#kvM .kvtw{overflow-x:auto;margin:6px 0 10px}#kvM .kvt{border-collapse:collapse;width:100%;font-size:13px}#kvM .kvt th,#kvM .kvt td{padding:5px 7px;border-bottom:1px solid var(--line);text-align:left;vertical-align:top}#kvM .kvt th{font-size:12px;color:var(--mute);white-space:nowrap}#kvM .kvt td:last-child{white-space:nowrap}' +
    '#kvM .kvyok{text-align:center;color:var(--mute)}' +
    '#kvKart{display:flex;align-items:center;gap:10px;cursor:pointer}#kvKart .i{font-size:22px}#kvKart div{flex:1}#kvKart b{display:block}#kvKart small{color:var(--mute)}' +
    '.bg .kvlink{align-self:flex-start;margin-top:2px}';
  document.head.appendChild(st);
  // Ayarlar: "Oyun hakkında"nın altına kılavuz kartı
  const body = document.querySelector('#ayarModal .amodal-body');
  if (body && !$('kvKart')) {
    const a = document.createElement('article'); a.className = 'card'; a.id = 'kvKart'; a.setAttribute('role', 'button'); a.tabIndex = 0;
    a.innerHTML = '<span class="i">📖</span><div><b>' + kkL('Oyun kılavuzu', 'Game guide') + '</b><small>' + kkL('Kurallar, formüller, taç yolu, strateji', 'Rules, formulas, crown path, strategy') + '</small></div><span>›</span>';
    const hk = $('hkKart'); if (hk) hk.after(a); else body.insertBefore(a, body.firstChild);
    a.addEventListener('click', function () { kvzAc(); }); a.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); kvzAc(); } });
  }
  // her ⓘ penceresinin altına "Kılavuzda oku"
  if (typeof bilgiAc === 'function' && !bilgiAc._kv) {
    const eski = bilgiAc;
    bilgiAc = function (k) {
      eski.apply(this, arguments);
      const bol = kvzBolumOf(k), g = document.querySelector('#kkM .bg'); if (!bol || !g || g.querySelector('.kvlink')) return;
      const b = document.createElement('button'); b.type = 'button'; b.className = 'sm g kvlink'; b.textContent = '📖 ' + kkL('Kılavuzda ayrıntılı oku', 'Read more in the guide');
      b.addEventListener('click', function () { try { kkMKapat(); } catch (e) { } kvzAc(bol); }); g.appendChild(b);
    };
    bilgiAc._kv = 1;
  }
}
