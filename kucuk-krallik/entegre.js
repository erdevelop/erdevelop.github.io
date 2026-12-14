/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Yeni sistemlerin oyuna bağlanması (17.16)
   17.2–17.15'te gelen kartları (casus, tuzak, lonca canavarı, destan, esir, lonca kervanı, taht, turnuva, lonca bölgesi,
   binek, kale görünümü, liman, ferman, haydut, müze, kule, simya, süs, kervan yolu, lonca savaşı, günün sorusu,
   binek yarışı, gece) oyunun ortak sistemlerine bağlar:
   · ⓘ bilgi kartları (BILGI) ve her kartın başlığında ⓘ düğmesi
   · Kılavuzda "Seferler ve etkinlikler" bölümü
   · Sıradaki hedef: inşaat/dalga işi yokken hazır bekleyen günlük işleri gösterir (ferman, soru, haydut, kervan, kule…)
   · Görev zincirleri: korsan adası, haydut, kule, destan yıldızı, müze, köy süsü
   · Başarımlar: 12 yeni başarım (S.st sayaçları)
   Yalnızca tanımlar; entInit icerikInit içinden en son çağrılır. */

const ENT_B = {
  y_casus: ['Casus', 'Spy', [['Ne işe yarar?', 'What is it for?', 'Hedef kartından altınla casus gönderirsin (Gözcü kulesi gerekir). Dönen casus düşmanın taktiğini kesinleştirir ve o hedefe 1 saat içindeki ilk seferinde gücü +%5–10 artırır.', 'Send a spy for gold from a target card (needs a Watchtower). A returning spy reveals the enemy tactic and gives +5–10% power to your first march on that target within an hour.'], ['Risk', 'Risk', 'Yakalanma olasılığı %30 eksi Gözcü kulesi seviyesi (en az %5). Aynı anda 1 + kule/10 casus.', 'Catch chance is 30% minus the Watchtower level (at least 5%). Up to 1 + tower/10 spies at once.']]],
  y_tuzak: ['Sur tuzakları', 'Wall traps', [['Ne işe yarar?', 'What is it for?', 'Baskın gelince savaştan önce çalışır: kazık çukuru süvariyi, yağ kazanı piyade ve mızrakçıyı, taş mancınığı okçu ve katapultu durdurur.', 'They fire before a raid battle: spike pits stop cavalry, boiling oil stops infantry and spearmen, stone throwers stop archers and catapults.'], ['Sınır', 'Limit', 'Surlar Sv × 25 tuzak. Bir türün en çok %35’i tuzakta kalır; çalışan tuzakların yarısı kırılır.', 'Walls Lv × 25 traps. At most 35% of a unit type is stopped; half of the traps that fire break.']]],
  y_canavar: ['Lonca canavarı', 'Guild monster', [['Ne işe yarar?', 'What is it for?', 'Haftalık ortak düşman. Lonca üyeleri günde 3 kez (5 enerji) saldırır; hasarın 1/3, 2/3 ve tamamında herkese posta ödülü.', 'A shared weekly foe. Guild members attack 3 times a day (5 energy); rewards by post at 1/3, 2/3 and full damage.'], ['Kayıp', 'Losses', 'Ordun %20 kayıpta çekilir, düşenlerin en az %75’i revire gider.', 'Your army retreats at 20% losses; at least 75% of the fallen go to the infirmary.']]],
  y_destan: ['Destan seferleri', 'Saga campaigns', [['Ne işe yarar?', 'What is it for?', '4 hikâyeli bölüm, her biri 5 durak. Her durağın sabit bir düşman dizilişi var.', '4 story chapters with 5 stages each. Every stage has a fixed enemy line-up.'], ['Yıldızlar', 'Stars', 'Kazanınca en az 1 yıldız; kayıp %30’un altındaysa 2, %10’un altındaysa 3. Her yeni yıldız bir kez ödül verir.', 'A win gives at least 1 star; under 30% losses 2, under 10% 3. Each new star pays once.']]],
  y_esir: ['Esir ve fidye', 'Prisoners and ransom', [['Ne işe yarar?', 'What is it for?', 'Lord seferlerinde düşman askerlerinin bir kısmı esir düşer. Fidye alabilir ya da serbest bırakırsın; bırakırsan o lordla sıradaki anlaşma yarı fiyat.', 'Some enemy soldiers are captured on lord marches. Ransom them or let them go; freeing them halves the price of your next deal with that lord.']]],
  y_lkervan: ['Lonca kervanı', 'Guild caravan', [['Ne işe yarar?', 'What is it for?', 'Lonca üyesine kaynak gönderirsin (Tüccar gerekir). Vergi %10’dan Tüccar seviyesiyle %2’ye iner; günlük sınır deponun %30’u.', 'Send resources to a guild member (needs a Merchant). Tax falls from 10% to 2% with the Merchant level; daily cap is 30% of storage.'], ['Nereden?', 'Where?', 'Krallık › Lonca sekmesindeki Lonca kervanı kartından ya da haritada lonca arkadaşının kalesine dokunup 🐫 Kaynak gönder ile (kervan o üye seçili açılır). Odun, taş, demir ve yemek gider; altın gönderilemez. Gönderilen alıcının posta kutusuna gelir.', 'From the Guild caravan card in Kingdom › Guild, or tap a guildmate’s castle on the map and use 🐫 Send resources (the caravan opens with that member picked). Wood, stone, iron and food can be sent; gold cannot. It arrives in their mailbox.'], ['Yol', 'Road', 'Kervan haritada yola çıkar: yol süresi mesafeye bağlıdır (karo başına ~7 sn, yürüyüş hızlandırma da işler). Varınca kaynağı bırakır, alıcının postası o an düşer; sonra boş döner. Kervan sefer yeri tutmaz; yoldakiler kervan kartında süreleriyle görünür.', 'The caravan travels on the map: the trip depends on distance (~7 s per tile; march speed-ups apply). On arrival it drops the goods and the recipient’s mail arrives then; it then returns empty. It takes no march slot; caravans on the road show on the caravan card with their times.']]],
  y_taht: ['Taht kalesi', 'Throne Keep', [['Ne işe yarar?', 'What is it for?', 'İmparatorluk çağından her hafta taht için yarış. Garnizonu dağıtan hafta sonuna kadar kral olur: güç +%5 ve bir unvan; bir lonca üyesine de unvan verir.', 'From the Empire age, a weekly race for the throne. Whoever breaks the garrison is king until the week ends: +5% power and a title, plus one to grant to a guild member.'], ['Hak', 'Attempts', 'Günde 3 saldırı, her biri 10 enerji. Garnizon saatte %4 toparlanır.', '3 attacks a day, 10 energy each. The garrison recovers 4% an hour.']]],
  y_turnuva: ['Haftalık turnuva', 'Weekly tournament', [['Ne işe yarar?', 'What is it for?', 'Arena’da 8 kişilik eleme. Turlar sırayla oynanır; sıraya göre mücevher, kalıntı ve kupa.', 'An 8-player knockout in the Arena. Rounds are played in turn; gems, relics and trophies by placing.']]],
  y_bayrak: ['Lonca bölgesi', 'Guild territory', [['Ne işe yarar?', 'What is it for?', 'Bayrak, dikenin kalesi çevresinde 8 karo toprak açar; haritada loncanın bölgesi olur. Bölgede toplama her bayrakla +%3 (en çok +%30), kalesi bölgede olana baskın savunması +%10. Bayrak 7 gün dalgalanır.', 'A banner claims 8 tiles of land around its owner’s castle, forming the guild’s territory on the map. Inside it gathering is +3% per banner (up to 30%) and castles inside get +10% raid defence. A banner flies for 7 days.']]],
  y_binek: ['Binekler', 'Mounts', [['Ne işe yarar?', 'What is it for?', 'Her çağda yeni bir hayvan evcilleştirilir; yemle Sv 10’a kadar beslenir. Etkiyi yalnız binilen hayvan verir.', 'A new animal can be tamed each age and fed up to Lv 10. Only the one you ride gives its bonus.']]],
  y_kale: ['Kale görünümü', 'Castle look', [['Ne işe yarar?', 'What is it for?', 'Ana kalenin görünüşünü değiştirir; köy sahnesinde ve kartlarda görünür. Yalnız görünüştür.', 'Changes how your main castle looks in the village scene and cards. Cosmetic only.']]],
  y_liman: ['Liman ve donanma', 'Harbour and fleet', [['Ne işe yarar?', 'What is it for?', 'Şehir çağından liman kur, kadırga yap, 8 korsan adasını yağmala. Her ada günde bir kez; ganimet donanma dönünce gelir.', 'From the City age build a harbour, launch galleys and raid 8 pirate isles. Each island once a day; spoils arrive when the fleet returns.'], ['Gemiler', 'Ships', 'Her liman seviyesi 2 gemi yeri. Her gemi 50 + 5 × Sv asker taşır ve sefere +%2 güç verir (en çok %30). Kayıp oranının yarısı kadar gemi batar.', 'Each harbour level gives 2 berths. Every ship carries 50 + 5 × Lv troops and adds +2% power (up to 30%). Ships sink at half the loss rate.']]],
  y_ferman: ['Kraliyet fermanları', 'Royal edicts', [['Ne işe yarar?', 'What is it for?', 'Her gün üç fermandan birini yayımlarsın; 8 saat geçerli. Her fermanın bir kazancı ve bir bedeli var.', 'Each day you issue one of three edicts; it lasts 8 hours. Every edict has a gain and a price.']]],
  y_zorlu: ['Meydan okuma', 'Challenge', [['Ne işe yarar?', 'What is it for?', 'Dalga 5’ten her gün senden güçlü 3 seçkin ordu: Zor, Çok zor ve Efsane. Ordunun dizilişine üstün gelen asker türlerinden kurulurlar. Sefere ordunun en çok %40’ı gider; o yeri onlara üstün asker türleriyle doldurursan kazanırsın. Kartta hangi birliklerinin üstün olduğunu görür, birlikleri tek tek seçip tahmine bakarsın. Saldırı 10 enerji, %40 kayıpta geri çekilir. Üçü de aynı gün kazanılırsa 💎 10 ek.', 'From wave 5, three elite armies stronger than you every day: Hard, Very hard and Legendary. They are built from units that beat your line-up. At most 40% of your army can go; fill that space with units that beat them and you win. The card shows which of your units beat them; pick units one by one and check the forecast. An attack costs 10 energy and retreats at 40% losses. Winning all three on the same day gives an extra 💎 10.']]],
  y_kademe: ['Asker kademeleri', 'Troop tiers', [['Ne işe yarar?', 'What is it for?', 'Her asker türünde 4 kademe var. K2 kışla Sv 10’da, K3 Sv 20’de, K4 Sv 30’da açılır. Askerleri kaynakla bir üst kademeye terfi ettirirsin (asker başına eğitim bedelinin ×5, ×10, ×18’i). Terfi eden asker daha sert vurur ve daha dayanıklıdır: K2 ×1,15, K3 ×1,32, K4 ×1,52. Asker ölünce kademeler aynı oranda azalır; yeni eğitilen asker K1 başlar.', 'Every unit has 4 tiers. K2 opens at barracks Lv 10, K3 at Lv 20, K4 at Lv 30. Promote soldiers one tier up with resources (×5, ×10, ×18 of the training cost per soldier). Promoted soldiers hit harder and last longer: K2 ×1.15, K3 ×1.32, K4 ×1.52. When soldiers die, tiers shrink in the same ratio; newly trained soldiers start at K1.']]],
  y_rakip: ['Ezeli rakipler', 'Sworn rivals', [['Ne işe yarar?', 'What is it for?', 'Komşu krallıklardan ikisi ezeli rakibindir. Seviyeleri seninle birlikte büyür, hasımlık yüksekse köyüne kendi ordularıyla baskın yaparlar. Seni yağmalarlarsa 6 saat içinde kalelerini yenerek intikam alırsın: ganimet ×2 ve 💎 5. Kalelerini yendikçe öfkeleri artar (en çok 5) ve daha güçlü dönerler. Skor tablosu kimin önde olduğunu gösterir.', 'Two of the neighbouring kingdoms are your sworn rivals. Their level grows with yours, and when hostility is high they raid your village with their own armies. If they plunder you, beat their castle within 6 hours for revenge: ×2 loot and 💎 5. Each time you beat their castle their fury grows (up to 5) and they return stronger. The score shows who is ahead.']]],
  y_yoldas: ['Lonca yoldaşları', 'Guild companions', [['Ne işe yarar?', 'What is it for?', 'Loncanın yoldaşları sana eşlik eder. Her biri 6–12 dakikada bir süren bir inşaatına yardım eder (kalan süre %3, en az 1 dk), baskın başlarken bazen takviye yollar (baskın %12 küçülür) ve her gün biri postayla erzak sandığı gönderir. Sohbette “Odun lazım” gibi bir mesaj seçersen ellerindekini yollarlar (her kaynak 3 saatte bir); loncan yoksa aynı istekler yoldaş kartındaki düğmelerde.', 'Your guild companions keep you company. Each helps one of your running builds every 6–12 minutes (3% of the remaining time, at least 1 min), sometimes sends reinforcements when a raid starts (the raid is 12% smaller), and one of them mails you a supply chest every day. Pick a chat message like “I need wood” and they send what they can (each resource every 3 hours); without a guild, the same requests are buttons on the companions card.']]],
  y_haydut: ['Aranıyor', 'Wanted', [['Ne işe yarar?', 'What is it for?', 'Dalga 5’ten her hafta 5 haydut reisi. Önce iz sür (5 enerji), iz bulununca 3 saat içinde yakala (10 enerji). Başlık parası altın ve eşya; beşi de yakalanınca 💎 15.', 'From wave 5, five bandit chiefs each week. Track first (5 energy), then capture within 3 hours (10 energy). Bounties are gold and items; all five give 💎 15.']]],
  y_muze: ['Krallık müzesi', 'Royal museum', [['Ne işe yarar?', 'What is it for?', 'Kazanılan savaşlardan %6 olasılıkla eser çıkar (günde en çok 3). Koleksiyonu tamamlayınca kalıcı bonus; tekrar çıkan eser kalıntı olur.', 'Victories have a 6% chance to give an artefact (at most 3 a day). A full collection gives a permanent bonus; duplicates become relics.']]],
  y_kule: ['Sonsuz kule', 'Endless tower', [['Ne işe yarar?', 'What is it for?', 'Dalga 8’den kat kat tırmanırsın. Kule savaşları alıştırmadır, asker ölmez. Yeni kat altın, her 5. kat mücevher, her 10. kat seçmeli parça.', 'From wave 8 you climb floor by floor. Tower battles are practice; no troops die. New floors give gold, every 5th gems and every 10th a selectable shard.'], ['Hak', 'Attempts', 'Deneme başına 3 enerji, günde 10. Kule pazartesi sıfırlanır.', '3 energy per try, 10 a day. The tower resets on Monday.']]],
  y_simya: ['Simya kulesi', 'Alchemy tower', [['Ne işe yarar?', 'What is it for?', 'İksir, tılsım ve hızlandırmayı kaynakla kendin demlersin. Kule yükseldikçe yeni tarif açılır; Sv 5’te ikinci, Sv 12’de üçüncü kazan.', 'Brew potions, charms and speed-ups from resources. New recipes open as the tower grows; a second cauldron at Lv 5, a third at Lv 12.'], ['Büyüler', 'Spells', 'Sv 3’ten başlayarak 9 büyü açılır (hasat, yapım, araştırma, güç, eğitim, ganimet, koruma kubbesi, ejder ateşi, krallık kutsaması). Büyü anında etki eder, sonra kendi bekleme süresi dolana kadar yeniden yapılamaz.', 'From Lv 3, 9 spells open (harvest, building, research, power, training, loot, warding dome, dragon fire, kingdom blessing). A spell works at once, then must recharge.']]],
  y_sus: ['Köy süsleri', 'Village decorations', [['Ne işe yarar?', 'What is it for?', 'Her süs köy sahnesinde görünür ve mutluluğu kalıcı artırır (toplam en çok +14). Mutluluk üretimi ve köylü doğumunu hızlandırır.', 'Each decoration shows in the village and permanently raises happiness (up to +14). Happiness speeds up output and villager births.']]],
  y_kyol: ['Kervan yolu', 'Caravan road', [['Ne işe yarar?', 'What is it for?', 'Her 2 saatte bir yabancı kervan 50 dakika yoldan geçer; baskın 6 enerji. Kendi Tüccar kervanına muhafız verirsen +%20 altınla döner.', 'Every 2 hours a foreign caravan is on the road for 50 minutes; a raid costs 6 energy. Escort your own Merchant caravan and it returns with +20% gold.']]],
  y_lsv: ['Lonca savaşı', 'Guild war', [['Ne işe yarar?', 'What is it for?', 'Haftalık loncalar arası puan yarışı: kazanılan her savaş 20, her 5 düşman 1 puan. Hafta sonunda ilk üç loncaya mücevher, puanı olan herkese altın kesesi.', 'A weekly points race between guilds: every battle won is 20 points, every 5 enemies 1. At week end the top three guilds get gems and everyone with points a gold pouch.']]],
  y_soru: ['Günün sorusu', 'Question of the day', [['Ne işe yarar?', 'What is it for?', 'Her gün komutan ve üstat biyografilerinden bir soru, tek hak. Doğru cevap altın ve bilgi kitabı; 7 günlük seride 💎 10.', 'Each day a question from commander and master biographies, one try. A right answer gives gold and a knowledge book; 💎 10 every 7-day streak.']]],
  y_yaris: ['Binek yarışı', 'Mount race', [['Ne işe yarar?', 'What is it for?', 'Günde 3 yarış. Hız hayvana ve seviyesine bağlı, yemle +2. Sıra puanı haftalık toplanır; her 5 puana 💎 1, 15 puanda Altın nal.', '3 races a day. Speed depends on the animal and its level; feed gives +2. Placing points add up weekly: 💎 1 per 5 points and the Golden Horseshoe at 15.']]],
  y_gece: ['Gece ve gündüz', 'Night and day', [['Ne işe yarar?', 'What is it for?', 'Yerel saatle 21:00–06:00 gece. Gece saldırılarında ganimet +%25, güç −%8; krallığa gelen baskınlar %15 kalabalık.', 'Night is 21:00–06:00 local time. Night attacks get +25% loot and −8% power; raids on your kingdom are 15% larger.']]]
};
// kart id → bilgi anahtarı
const ENT_KART = { tzv: 'y_tuzak', lcv: 'y_canavar', dstv: 'y_destan', esv: 'y_esir', kvv: 'y_lkervan', thv: 'y_taht', trnv: 'y_turnuva', byrv: 'y_bayrak', bnv: 'y_binek', klv: 'y_kale', lmnv: 'y_liman', ferv: 'y_ferman', hydv: 'y_haydut', zrlv: 'y_zorlu', kdmv: 'y_kademe', rkpv: 'y_rakip', lbv: 'y_yoldas', muzv: 'y_muze', kulv: 'y_kule', simv: 'y_simya', susv: 'y_sus', kyolv: 'y_kyol', lsvv: 'y_lsv', tsrv: 'y_soru', byrsv: 'y_yaris' };
function entBilgi() {
  if (typeof BILGI === 'undefined') return;
  Object.keys(ENT_B).forEach(function (k) { const v = ENT_B[k]; if (BILGI[k]) return; BILGI[k] = function () { return [[v[0], v[1]], v[2].map(function (r) { return [[r[0], r[1]], [r[2], r[3]]]; })]; }; });
}
function entDugmeler() {
  if (typeof bilgiDugme !== 'function') return;
  for (const id in ENT_KART) {
    const el = $(id); if (!el || el.classList.contains('hide')) continue;
    const h = el.querySelector('.top h3') || el.querySelector('h3'); if (!h || h.querySelector('.bi')) continue;
    h.insertAdjacentHTML('beforeend', bilgiDugme(ENT_KART[id]));
  }
  const g = $('gecev'); if (g && !g.querySelector('.bi')) g.insertAdjacentHTML('beforeend', bilgiDugme('y_gece'));
}
/* Kılavuz bölümü */
function entKilavuz() {
  if (typeof KVZ === 'undefined' || KVZ.some(function (b) { return b.id === 'seferler'; })) return;
  const sat = [
    ['⚔️', 'Savaş', 'War', [['Ezeli rakipler', 'Sworn rivals', 'dalga 3', 'wave 3'], ['Asker kademeleri (terfi)', 'Troop tiers (promotion)', 'kışla Sv 10', 'barracks Lv 10'], ['Meydan okuma (günlük 3 seçkin ordu)', 'Challenge (3 elite armies a day)', 'dalga 5', 'wave 5'], ['Destan seferleri', 'Saga campaigns', 'dalga 6', 'wave 6'], ['Aranıyor (haydutlar)', 'Wanted (bandits)', 'dalga 5', 'wave 5'], ['Kervan yolu', 'Caravan road', 'Kasaba', 'Town'], ['Liman ve korsan adaları', 'Harbour and pirate isles', 'Şehir', 'City'], ['Sonsuz kule', 'Endless tower', 'dalga 8', 'wave 8'], ['Taht kalesi', 'Throne Keep', 'İmparatorluk', 'Empire'], ['Casus (hedef kartında)', 'Spy (on target cards)', 'Gözcü kulesi', 'Watchtower']]],
    ['👑', 'Lord', 'Lord', [['Kraliyet fermanları', 'Royal edicts', 'Kasaba', 'Town'], ['Binekler ve binek yarışı', 'Mounts and mount race', 'Kasaba', 'Town'], ['Kale görünümü', 'Castle look', '—', '—'], ['Krallık müzesi', 'Royal museum', '—', '—']]],
    ['🏠', 'Binalar · Savunma · Çanta', 'Buildings · Defence · Bag', [['Köy süsleri', 'Village decorations', '—', '—'], ['Sur tuzakları', 'Wall traps', 'Surlar Sv 1', 'Walls Lv 1'], ['Simya kulesi ve büyüler', 'Alchemy tower and spells', 'Kasaba', 'Town']]],
    ['🤝', 'Lonca · Arena · Görevler', 'Guild · Arena · Quests', [['Lonca yoldaşları', 'Guild companions', 'Ana bina Sv 3', 'Town hall Lv 3'], ['Lonca canavarı, kervanı, bölgesi, savaşı', 'Guild monster, caravan, territory, war', 'loncaya katıl', 'join a guild'], ['Haftalık turnuva', 'Weekly tournament', 'Arena', 'Arena'], ['Günün sorusu', 'Question of the day', 'Görevler sekmesi', 'Quests tab']]]
  ];
  const bol = { id: 'seferler', t: 's', b: ['Seferler ve etkinlikler', 'Expeditions and events'], k: Object.keys(ENT_B).filter(function (x) { return x !== 'y_simya'; }), h: function () {
    let h = kvP('Ana döngünün yanında her gün ya da her hafta yapılacak küçük işler. Hepsinin ödülü var; hazır olan iş “Sıradaki hedef” satırında da görünür.', 'Small daily and weekly activities beside the main loop. Each has rewards; whatever is ready also shows in the “Next goal” line.');
    sat.forEach(function (g) { h += '<h4 style="margin:14px 0 4px;font-size:15px;color:var(--acc)">' + g[0] + ' ' + kkL(g[1], g[2]) + '</h4>' + kvTablo([kkL('Sistem', 'System'), kkL('Açılış', 'Opens')], g[3].map(function (r) { return [kkL(r[0], r[1]), kkL(r[2], r[3])]; })); });
    h += kvP('Gece (yerel 21:00–06:00) saldırılarda ganimet artar ama güç düşer; büyük bir sefer için gündüzü, yağma için geceyi seç.', 'At night (21:00–06:00 local) attacks bring more loot but less power; pick the day for a big fight and the night for plunder.');
    return h;
  } };
  const i = KVZ.findIndex(function (b) { return b.id === 'strateji'; }); if (i >= 0) KVZ.splice(i, 0, bol); else KVZ.push(bol);
}
/* Sıradaki hedef: hazır bekleyen günlük işler */
function entSekme(t) { const tb = document.querySelector('.tab[data-t="' + t + '"]'); return !!(tb && !tb.hidden && !tb.classList.contains('hide') && tb.style.display !== 'none'); }
function entEvde() { for (const k in U) if ((S.ar[k] || 0) >= 1) return true; return false; }
function entEnerji(n) { try { return typeof enDurum === 'function' ? enDurum().v >= n : true; } catch (e) { return true; } }
function entHazir() {
  const now = Date.now(), L = [], ev = entEvde();
  const ekle = function (ic, tr, en, el) { if ($(el)) L.push({ ic: ic, t: kkL(tr, en), el: el }); };
  try { if (entSekme('l') && typeof ferAcik === 'function' && ferAcik() && !fer().k) ekle('📜', 'Bugünün fermanını yayımla', 'Issue today’s edict', 'ferv'); } catch (e) { }
  try { if (entSekme('g') && typeof tsr === 'function' && tsr().c == null) ekle('❓', 'Günün sorusu seni bekliyor', 'The question of the day is waiting', 'tsrv'); } catch (e) { }
  try { if (entSekme('s') && typeof hydAcik === 'function' && hydAcik() && ev) for (let i = 0; i < 5; i++) { const D = hydDurum(i); if (!D.y && D.iz && D.iz <= now && D.son > now) { ekle('🎯', hydAd(i) + ' bulundu: yakala', hydAd(i) + ' found: capture', 'hydv'); break; } } } catch (e) { }
  try { if (entSekme('s') && typeof zrlBekleyen === 'function' && ev && zrlBekleyen() >= 0 && entEnerji(ZRL_EN)) { const i = zrlBekleyen(); ekle('🔥', 'Günün meydan okuması: ' + zrlTip(i), 'Today’s challenge: ' + zrlTip(i), 'zrlv'); } } catch (e) { }
  try { if (entSekme('s') && typeof kyolSimdi === 'function' && kyolAcik() && ev && kyolSimdi().var_ && entEnerji(KYOL_EN)) ekle('🐫', 'Yabancı kervan geçiyor: baskın yap', 'A foreign caravan is passing: raid it', 'kyolv'); } catch (e) { }
  try { if (entSekme('s') && typeof lmn === 'function' && lmnAcik()) { const M = lmn(); if (M.lv > 0 && M.gm > 0 && !M.sf && ev && M.y.a.indexOf(Math.max(0, M.en)) < 0) ekle('⛵', 'Donanma limanda: korsan adasına yelken aç', 'The fleet is in port: raid a pirate isle', 'lmnv'); } } catch (e) { }
  try { if (entSekme('c') && typeof sim === 'function' && simAcik()) { const M = sim(); if (M.lv > 0 && M.k.length < simKazan()) ekle('⚗️', 'Simya kazanı boş: bir iksir demle', 'A cauldron is free: brew something', 'simv'); } } catch (e) { }
  try { if (entSekme('s') && typeof kuleAcik === 'function' && kuleAcik() && ev && kule().g.n === 0 && entEnerji(KULE_EN)) ekle('🗼', 'Kule bugün seni bekliyor: kat ' + (kule().f + 1), 'The tower awaits: floor ' + (kule().f + 1), 'kulv'); } catch (e) { }
  try { if (entSekme('s') && typeof thAcik === 'function' && thAcik() && ev) { const T = th(); if (!T.kral && thGun().n === 0) ekle('👑', 'Taht kalesine bugün saldırmadın', 'You have not attacked the Throne Keep today', 'thv'); } } catch (e) { }
  try { if (entSekme('l') && typeof byrsHayvan === 'function' && byrsHayvan().length && byrs().g.n === 0) ekle('🏇', 'Bugünkü binek yarışları seni bekliyor', 'Today’s mount races are waiting', 'byrsv'); } catch (e) { }
  try { if (entSekme('a') && typeof trn === 'function' && $('trnv') && !$('trnv').classList.contains('hide')) { const T = trn(); if (!T.el && T.r <= 2 && now >= (T.t || 0)) ekle('🏆', 'Turnuvada sıradaki maçın hazır', 'Your next tournament match is ready', 'trnv'); } } catch (e) { }
  try { if (entSekme('n') && typeof lcKalanHak === 'function' && kAyar.lonca && $('lcv') && ev && lcKalanHak() >= 3) ekle('👹', 'Lonca canavarına bugün saldırmadın', 'You have not hit the guild monster today', 'lcv'); } catch (e) { }
  return L[0] || null;
}
function entHedefSar() {
  const o = window.kkHedefSec; if (typeof o !== 'function' || o._ent) return;
  const w = function () {
    const h = o.apply(this, arguments);
    // yalnız "çağ / ana bina" gibi uzun vadeli hedefler yerine geçer; açlık, rehber, görev, boşta inşaatçı ve dalga önce gelir
    if (h && h.ic === '🏰') { let x = null; try { x = entHazir(); } catch (e) { } if (x) return x; }
    return h;
  };
  w._ent = 1; window.kkHedefSec = w;
}
/* Görev zincirleri */
function entZincir() {
  if (typeof GZ === 'undefined' || GZ.some(function (z) { return z.id === 'sAda'; })) return;
  const dstTop = function () { const y = (S.dst && S.dst.y) || {}; let n = 0; for (const k in y) n += y[k] || 0; return n; };
  GZ.push(
    { id: 'sAda', k: 'sav', t: [1, 3, 8, 15, 25], d: 10, v: function () { return S.st.ada || 0; }, a: function () { return typeof lmnAcik === 'function' && lmnAcik(); }, y: function (n) { return kkL(n + ' korsan adası yağmala', 'Raid ' + n + ' pirate isles'); } },
    { id: 'sHyd', k: 'sav', t: [1, 5, 10, 20, 40], d: 20, v: function () { return S.st.hyd || 0; }, a: function () { return typeof hydAcik === 'function' && hydAcik(); }, y: function (n) { return kkL(n + ' haydut reisi yakala', 'Capture ' + n + ' bandit chiefs'); } },
    { id: 'sZrl', k: 'sav', t: [1, 5, 15, 30, 60, 100], d: 15, v: function () { return S.st.zrl || 0; }, a: function () { return typeof zrlAcik === 'function' && zrlAcik(); }, y: function (n) { return kkL(n + ' meydan okuma kazan', 'Win ' + n + ' challenges'); } },
    { id: 'sKule', k: 'sav', t: [5, 10, 20, 30, 40, 50], d: 10, v: function () { return Math.max(S.st.kule || 0, (S.kule && S.kule.rek) || 0); }, a: function () { return typeof kuleAcik === 'function' && kuleAcik(); }, y: function (n) { return kkL('Kulede ' + n + '. kata çık', 'Reach tower floor ' + n); } },
    { id: 'sDst', k: 'sav', t: [3, 10, 20, 40, 60], m: 60, v: dstTop, a: function () { return dstTop() > 0 || (S.wave || 1) >= 6; }, y: function (n) { return kkL('Destanlarda ' + n + ' yıldız topla', 'Earn ' + n + ' saga stars'); } },
    { id: 'kMuze', k: 'kra', t: [2, 5, 10, 15, 20], m: 20, v: function () { return S.muze && S.muze.e ? Object.keys(S.muze.e).length : 0; }, a: function () { return true; }, y: function (n) { return kkL('Müzede ' + n + ' eser sergile', 'Display ' + n + ' artefacts in the museum'); } },
    { id: 'kSus', k: 'kra', t: [1, 3, 5, 8], m: 8, v: function () { return S.sus && S.sus.v ? Object.keys(S.sus.v).length : 0; }, a: function () { return true; }, y: function (n) { return kkL('Köye ' + n + ' süs yerleştir', 'Place ' + n + ' village decorations'); } }
  );
}
/* Başarımlar: S.st sayaçları (bazıları durumdan hesaplanır) */
const ENT_ACH = [['Korsan avcısı', 'ada', 10, 300, 'Pirate hunter'], ['Başlık avcısı', 'hyd', 10, 300, 'Bounty hunter'], ['Kule tırmanıcısı', 'kule', 20, 400, 'Tower climber'], ['Kule efsanesi', 'kule', 50, 2000, 'Tower legend'],
  ['Müze küratörü', 'muze', 10, 300, 'Museum curator'], ['Büyük koleksiyoncu', 'muze', 20, 1500, 'Grand collector'], ['Destan kahramanı', 'dstY', 30, 800, 'Saga hero'], ['Kervan yağmacısı', 'kyol', 10, 300, 'Caravan raider'],
  ['Yarış şampiyonu', 'byrs1', 10, 300, 'Race champion'], ['Tarih bilgini', 'tsr', 7, 200, 'History scholar'], ['Tahtın sahibi', 'taht', 1, 1000, 'Lord of the throne'], ['Süslü köy', 'sus', 8, 300, 'Pretty village']];
function entSayac() {
  if (typeof S === 'undefined' || !S || !S.st) return;
  try { S.st.muze = S.muze && S.muze.e ? Object.keys(S.muze.e).length : 0; } catch (e) { }
  try { S.st.kule = Math.max(S.st.kule || 0, (S.kule && S.kule.rek) || 0); } catch (e) { }
  try { const y = (S.dst && S.dst.y) || {}; let n = 0; for (const k in y) n += y[k] || 0; S.st.dstY = n; } catch (e) { }
  try { S.st.sus = S.sus && S.sus.v ? Object.keys(S.sus.v).length : 0; } catch (e) { }
}
function entBasarim() {
  if (typeof ACH === 'undefined' || ACH.some(function (a) { return a[0] === ENT_ACH[0][0]; })) return;
  ENT_ACH.forEach(function (a) { ACH.push([a[0], a[1], a[2], a[3]]); });
  try { if (typeof erDil !== 'undefined' && erDil.dict) { const d = {}; ENT_ACH.forEach(function (a) { d[a[0]] = a[4]; }); erDil.dict(d); } } catch (e) { }
}
function entInit() {
  entBilgi(); entKilavuz(); entHedefSar(); entZincir(); entBasarim(); entSayac();
  setInterval(function () { try { entDugmeler(); } catch (e) { } }, 1500);
  setInterval(function () { try { entSayac(); } catch (e) { } }, 5000);
}
