/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Bilgi (ⓘ) düğmeleri
   Her bölümün başlığına bir ⓘ düğmesi eklenir; dokununca "Ne işe yarar · Nasıl çalışır · Sonucu" penceresi açılır.
   Başlıklar data-bk="anahtar" ile işaretlenir (dilden bağımsız). Bazı bilgiler oyunun o anki durumuna göre hesaplanır.
   Satır içi bilgi için herhangi bir öğeye data-bilgi="anahtar" verilebilir.
   Ana oyun betiğinden ÖNCE yüklenir; yalnızca tanımlar içerir. bilgiInit, icerikInit içinden çağrılır. */

// [başlık, [[soru, açıklama], ...]] — her metin [tr, en]
function bS(tr, en) { return [tr, en]; }
const BILGI = {
  binalar: () => [bS('Binalar', 'Buildings'), [
    [bS('Ne işe yarar?', 'What is it for?'), bS('Kaynak üretir, depolar; orduyu, araştırmayı ve yeni özellikleri açar.', 'They produce and store resources and unlock the army, research and new features.')],
    [bS('Nasıl çalışır?', 'How does it work?'), bS('Her seviye etkisini artırır, bedeli de artar. Aynı anda yapılan inşaat sayısı inşaatçılara bağlıdır; "+sıra" ile 5 seviyeye kadar sıraya alabilirsin. Bir bina en çok "10 × çağ" seviyeye çıkar (Köy 10 … İmparatorluk 50). Çağ, Ana binanın seviyesiyle ilerler.', 'Each level raises its effect and its cost. How many you build at once depends on builders; queue up to 5 levels with "+queue". A building can reach at most "10 × age" (Village 10 … Empire 50). The age advances with the Town hall level.')],
    [bS('Sonucu', 'Result'), bS('Sınıra gelen binayı ★ ile ustalaştırabilirsin (5 yıldız, binaya özel kalıcı bonus). Etkisi artık büyümeyen bina "Tamamlandı" olur. Başlığa dokununca bütün değerleri görürsün.', 'A building at its cap can be mastered with ★ (5 stars, permanent building-specific bonus). One whose effect no longer grows becomes "Complete". Tap its title for all values.')]]],
  gorev: () => [bS('Günlük görevler', 'Daily quests'), [
    [bS('Ne işe yarar?', 'What is it for?'), bS('Her gün yenilenen küçük hedefler; altın ve sezon puanı getirir.', 'Small goals that refresh every day; they give gold and season points.')],
    [bS('Nasıl çalışır?', 'How does it work?'), bS('Hedef tamamlanınca "Al" düğmesi açılır. Hedefler krallığın büyüklüğüne göre ayarlanır; ödüller Şehir çağından sonra üretimine göre büyür.', 'When a goal is done its "Claim" button unlocks. Goals scale to your kingdom; from the City age the rewards grow with your production.')],
    [bS('Sonucu', 'Result'), bS('Gün bitince alınmayan ödül kaybolur.', 'Unclaimed rewards are lost at the end of the day.')]]],
  cark: () => [bS('Günlük çark', 'Daily wheel'), [
    [bS('Ne işe yarar?', 'What is it for?'), bS('Günde bir bedava ödül: kaynak, altın, nadiren taç.', 'A free daily reward: resources, gold, rarely a crown.')],
    [bS('Sonucu', 'Result'), bS('Ödül, krallığın büyüdükçe birkaç dakikalık üretimin kadar büyür.', 'As your kingdom grows the reward grows to several minutes of your production.')]]],
  gorevler: () => [bS('Görevler', 'Quests'), [
    [bS('Ne işe yarar?', 'What is it for?'), bS('Oyunu adım adım öğreten görev zinciri; her biri kaynak ve altın verir.', 'A quest chain that teaches the game step by step; each gives resources and gold.')]]],
  ordu: () => [bS('Ordu', 'Army'), [
    [bS('Ne işe yarar?', 'What is it for?'), bS('Savaş, savunma, keşif ve kaynak toplama için askerler.', 'Soldiers for war, defence, scouting and gathering.')],
    [bS('Nasıl çalışır?', 'How does it work?'), bS('Her birlik kendi kışlasında eğitilir. Askerler her saniye yemek ve su tüketir; ikisinden biri biterse yeni asker eğitilemez. Asker sayısı nüfus kapasitesini aşarsa mutluluk düşer.', 'Each unit trains in its own barracks. Soldiers eat food and drink water every second; if either runs out you cannot train. If soldiers exceed population capacity, happiness drops.')],
    [bS('Sonucu', 'Result'), bS('Birlikler birbirini yener: piyade okçuyu, okçu mızrakçıyı, mızrakçı süvariyi, süvari piyadeyi. "Ordunun tamamı" penceresi evde, seferde, eğitimde ve revirdeki herkesi gösterir.', 'Units counter each other: infantry beats archers, archers beat spearmen, spearmen beat cavalry, cavalry beats infantry. The "Whole army" window shows everyone at home, marching, training and wounded.')]]],
  kesif: () => [bS('Keşif ve harabeler', 'Scouting and ruins'), [
    [bS('Ne işe yarar?', 'What is it for?'), bS('Keşif ekipleri harabelere gider, altın ve kaynak bulur.', 'Scouting parties visit ruins and find gold and resources.')],
    [bS('Sonucu', 'Result'), bS('Uzak harabeler daha çok getirir ama daha uzun sürer; bazı keşifçiler dönmez ve Valhalla’ya ruh olarak katılır.', 'Far ruins pay more but take longer; some scouts do not return and join Valhalla as souls.')]]],
  egitim: () => [bS('Askeri eğitim', 'Military training'), [
    [bS('Ne işe yarar?', 'What is it for?'), bS('Bütün askerlerin vuruşunu ve canını kalıcı olarak artırır.', 'Permanently raises attack and health of all soldiers.')],
    [bS('Nasıl çalışır?', 'How does it work?'), bS('Vuruş eğitimi her seviyede vuruşu, savunma eğitimi canı %8 artırır.', 'Attack training adds 8% attack per level, defence training 8% health.')]]],
  techizat: () => [bS('Teçhizat', 'Equipment'), [
    [bS('Ne işe yarar?', 'What is it for?'), bS('Her birliğe ayrı silah (vuruş) ve zırh (can).', 'A separate weapon (attack) and armour (health) for each unit.')],
    [bS('Nasıl çalışır?', 'How does it work?'), bS('Her birliğin 3 kademesi var. Kademe I: silah ve zırh (seviye başına +%10). Kademe II, kışla Sv 10 ve silah Sv 5 olunca açılır: birliğe özel uzmanlık (Kalkan duvarı, Uzun mızrak, Ateşli ok, Hücum, Kuşatma mühendisliği). Kademe III, kışla Sv 20 ve zırh Sv 5 olunca açılır: seçkin birlik, vuruş ve can birlikte. Hiçbir teçhizat kışla seviyesini geçemez.', 'Each unit has 3 tiers. Tier I: weapon and armour (+10% per level). Tier II opens at barracks Lv 10 with the weapon at Lv 5: a unit speciality (Shield wall, Long spear, Fire arrows, Charge, Siege engineering). Tier III opens at barracks Lv 20 with the armour at Lv 5: elite unit, attack and health together. No equipment can exceed the barracks level.')],
    [bS('Kuşatma mühendisliği', 'Siege engineering'), bS('Katapultun Kademe II uzmanlığı. Her seviye katapultların Dünya Kuşatması’ndaki sur hasarını +%25 artırır (Sv 4’te 2 kat, Sv 8’de 3 kat). Atölyenin seviyesini geçemez.', 'Unlocks with the Siege workshop. Each level adds +25% to catapult damage against the World Siege walls (×2 at Lv 4, ×3 at Lv 8). Cannot exceed the workshop level.')]]],
  kislalar: () => [bS('Kışlalar', 'Barracks'), [
    [bS('Ne işe yarar?', 'What is it for?'), bS('Birlikleri açar ve eğitim hızını belirler.', 'They unlock units and set training speed.')],
    [bS('Nasıl çalışır?', 'How does it work?'), bS('Her seviye o birliğin eğitimini %5 hızlandırır (her 10 seviyede ek %10) ve teçhizatının çıkabileceği seviyeyi bir artırır.', 'Each level trains that unit 5% faster (plus 10% every 10 levels) and raises its equipment cap by one.')]]],
  savas: () => [bS('Savaş', 'War'), [
    [bS('Ne işe yarar?', 'What is it for?'), bS('Ganimet, kalıcı bonus, sezon puanı ve kartlar için sefere çıkarsın.', 'You march for loot, permanent bonuses, season points and cards.')],
    [bS('Hedefler', 'Targets'), bS('Dalga: sıradaki düşman, her zafer zorlaştırır. Bölge: fethedince kalıcı üretim. Haydut kampı: süreli ganimet. Lord: kademeli rakip, yenince sancak ve kart şansı. Dünya Kuşatması: birkaç seferde yıkılan sur, kalıntı ve kart. Ejder ini: büyük ganimet. Kaynak alanı: savaş yok, askerler toplar.', 'Wave: the next enemy, each win makes it harder. Region: permanent production once conquered. Bandit camp: timed loot. Lord: tiered rival, banner and card chance. World Siege: walls that fall after several marches, relics and cards. Dragon lair: big loot. Resource field: no battle, soldiers gather.')],
    [bS('Nasıl çalışır?', 'How does it work?'), bS('Hedefe dokununca ordu düşmana göre ayarlanır. Taktik ve kahraman seçebilirsin. Sefer gidip döner; savaş varışta olur. Düşen askerlerin bir kısmı revire yaralı döner, gerisi Valhalla’ya gider.', 'Tap a target and the army adjusts to the enemy. Pick a tactic and heroes. The march goes and returns; the battle happens on arrival. Some fallen soldiers return wounded, the rest go to Valhalla.')],
    [bS('Taktik', 'Tactic'), bS('🛡️ Kalkan duvarı Ok yağmurunu, 🏹 Ok yağmuru Kanat saldırısını, 🐎 Kanat saldırısı Kalkan duvarını yener. Yenen +%20, yenilen −%15 güç. Düşmanın taktiğini Gözcü kulesi (Sv 10 tahmin, Sv 25 kesin), Kâşif kahraman ya da Sun Tzu gösterir.', '🛡️ beats 🏹, 🏹 beats 🐎, 🐎 beats 🛡️. Winner +20%, loser −15% power. The Watchtower (Lv 10 guess, Lv 25 certain), a Pathfinder hero or Sun Tzu reveal the enemy tactic.')]]],
  hedefsec: () => [bS('Taktik (odaklı saldırı)', 'Tactic (focus fire)'), [
    [bS('Ne işe yarar?', 'What is it for?'), bS('Saldırı ve savunmada ordunun önce hangi düşman birliğine yükleneceğini seçersin.', 'Choose which enemy unit your army hits first in attack and defence.')],
    [bS('Sonucu', 'Result'), bS('Tehlikeli birliği önce düşürmek kayıplarını azaltır. Bu, sefer kartındaki Kalkan/Kanat/Ok taktiğinden ayrıdır; ikisi birlikte çalışır.', 'Taking out the dangerous unit first lowers your losses. This is separate from the Shield/Flank/Arrow tactic on the march card; both work together.')]]],
  savunma: () => [bS('Savunma', 'Defence'), [
    [bS('Ne işe yarar?', 'What is it for?'), bS('Krallığına zaman zaman baskın gelir; evdeki ordun ve surların savunur.', 'Raids hit your kingdom from time to time; your army at home and your walls defend.')],
    [bS('Sonucu', 'Result'), bS('Kazanırsan altın alırsın; kaybedersen kaynak çalınır ve misilleme hakkı doğar. Seferdeki askerler savunmaya katılmaz. Büyük Kale harikası savunma gücünü artırır.', 'Win and you get gold; lose and resources are stolen, and you can retaliate. Marching soldiers do not defend. The Great Fortress wonder boosts defence.')]]],
  misilleme: () => [bS('Misilleme', 'Retaliation'), [
    [bS('Ne işe yarar?', 'What is it for?'), bS('Seni yağmalayan baskıncılara karşılık verirsin.', 'Strike back at raiders who looted you.')],
    [bS('Sonucu', 'Result'), bS('Baskından sonra kısa bir süre açıktır. Kazanırsan ganimet alırsın; süre dolarsa hak kaybolur.', 'Open for a short time after a raid. Win and you take loot; when time runs out the chance is gone.')]]],
  tuccar: () => [bS('Tüccar', 'Merchant'), [
    [bS('Ne işe yarar?', 'What is it for?'), bS('Fazla kaynağı eksik olanla takas edersin.', 'Swap surplus resources for missing ones.')],
    [bS('Nasıl çalışır?', 'How does it work?'), bS('Oranı Tüccar binasının seviyesi, Ticaret hukuku araştırması ve piyasa belirler; piyasa 6 saatte bir değişir (↑ pahalı, ↓ ucuz).', 'The rate depends on the Merchant building level, the Trade law research and the market, which changes every 6 hours (↑ dear, ↓ cheap).')]]],
  hazine: () => [bS('Hazine', 'Treasury'), [
    [bS('Ne işe yarar?', 'What is it for?'), bS('Altını güvenle saklar ve büyütür.', 'Keeps gold safe and grows it.')],
    [bS('Sonucu', 'Result'), bS('Saatte %1,5 bileşik faiz (Merkez Banka harikasıyla daha çok). Hazinedeki altın baskınlarda ve olaylarda kaybolmaz ama harcamak için çekmen gerekir.', '1.5% compound interest per hour (more with the Central Bank wonder). Gold in the treasury is safe from raids and events, but you must withdraw it to spend.')]]],
  kervan: () => [bS('Ticaret seferi', 'Trade caravan'), [
    [bS('Ne işe yarar?', 'What is it for?'), bS('Bir kaynağı kervanla gönderip altına çevirirsin.', 'Send a resource by caravan and turn it into gold.')],
    [bS('Sonucu', 'Result'), bS('Yaklaşık 8 dakikada %25 kârla döner; piyasa yüksekken daha kârlı.', 'Returns in about 8 minutes with ~25% profit; better when the market is high.')]]],
  universite: () => [bS('Üniversite', 'University'), [
    [bS('Ne işe yarar?', 'What is it for?'), bS('Üretimi, inşaat ve eğitim hızını, ticareti ve depoyu kalıcı olarak geliştiren araştırmalar.', 'Research that permanently improves production, build and training speed, trade and storage.')],
    [bS('Nasıl çalışır?', 'How does it work?'), bS('Araştırmalar 4 dal (Ekonomi, Yapı, Ordu, Ticaret) ve 5 kademedir. Kademeler Üniversite Sv 1, 5, 10, 15 ve 20’de açılır; bir araştırma, bağlı olduğu önceki araştırma Sv 5 olunca açılır. Hiçbir araştırma Üniversite seviyesini geçemez; her Üniversite seviyesi araştırmaları %3 hızlandırır.', 'Research has 4 branches (Economy, Building, Military, Trade) and 5 tiers. Tiers open at University Lv 1, 5, 10, 15 and 20; a research opens once the one before it reaches Lv 5. No research can exceed the University level; each University level speeds research by 3%.')]]],
  lordguc: () => [bS('Lord gücü', 'Lord power'), [
    [bS('Ne işe yarar?', 'What is it for?'), bS('Krallığının genel puanı: binalar, ordu, araştırma, savaş ve keşiften gelir.', 'Your kingdom’s overall score from buildings, army, research, war and scouting.')],
    [bS('Sonucu', 'Result'), bS('Unvanını belirler, her 400 puan yetenek puanı getirir, rekorun büyüdükçe Taç yolunda taç kazandırır ve sıralamalarda görünür.', 'It sets your title, every 400 points gives skill points, a growing record earns crowns on the Crown path and it shows on leaderboards.')]]],
  hanedan: () => {
    const H = typeof hanKur === 'function' ? hanKur() : null; let durum = bS('', '');
    if (H) { const oz = HAN_OZ[H.h.oz] || {}, c = H.cocuk[H.varis]; durum = bS('Şu an: ' + hanTamAd(H.h) + ' · ' + (oz.n || '') + ' (' + (oz.d || '') + '). Hanedan mirası +%' + hanMiras() + (c ? '. Varis: ' + hanCocukUnvan(c) + ' ' + c.ad : '') + '.', 'Now: ' + hanTamAd(H.h) + ' · ' + (oz.ne || '') + '. Dynasty legacy +' + hanMiras() + '%' + (c ? '. Heir: ' + c.ad : '') + '.'); }
    return [bS('Hanedan', 'Dynasty'), [
      [bS('Ne işe yarar?', 'What is it for?'), bS('Hükümdarının bir özelliği vardır (ör. Kurucu: yapım süresi −%12) ve krallığa bunu verir.', 'Your ruler has a trait (e.g. Founder: build time −12%) that applies to the kingdom.')],
      [bS('Nasıl çalışır?', 'How does it work?'), bS('1 oyun yılı ≈ 1,5 saat. Hükümdar yaşlanır, çocukları olur (en çok 3), ömrü dolunca ölür ve varisi tahta çıkar. Varis 16 yaşına gelince tahtı istediğin an devredebilirsin.', '1 game year ≈ 1.5 hours. The ruler ages, has up to 3 children and dies at the end of life; the heir takes the throne. Once the heir is 16 you can hand over the throne at any time.')],
      [bS('Sonucu', 'Result'), bS('Her biten nesil bütün üretime kalıcı +%1 katar (en çok +%20). Tahta çıkan yeni hükümdarın özelliği eskisinin yerini alır.', 'Each finished generation adds a permanent +1% to all production (max +20%). The new ruler’s trait replaces the old one.')],
      [bS('Durum', 'Status'), durum]]];
  },
  devret: () => {
    const H = typeof hanKur === 'function' ? hanKur() : null; if (!H) return null;
    const c = H.cocuk[H.varis], eo = HAN_OZ[H.h.oz] || {}, yo = c ? HAN_OZ[c.oz] || {} : {}, digerleri = H.cocuk.filter(function (x, i) { return i !== H.varis; }).map(function (x) { return x.ad; });
    const kim = c ? hanCocukUnvan(c) + ' ' + c.ad : '';
    return [bS('Tahtı devretmek', 'Handing over the throne'), [
      [bS('Ne olur?', 'What happens?'), bS(kim + ' tahta çıkar (' + (c && c.cins === 'k' ? 'Kraliçe' : 'Kral') + '). ' + hanTamAd(H.h) + ' soy ağacına geçer.', kim + ' takes the throne. ' + hanTamAd(H.h) + ' moves to the family tree.')],
      [bS('Kazandıkların', 'You gain'), bS((yo.i || '') + ' ' + (yo.n || '') + ': ' + (yo.d || '') + ' · Hanedan mirası +%' + hanMiras() + ' → +%' + Math.min(20, hanMiras() + 1) + ' (bütün üretim, kalıcı) · Genç bir hükümdar: uzun bir saltanat.', (yo.i || '') + ' ' + (yo.ne || '') + ' · Dynasty legacy +' + hanMiras() + '% → +' + Math.min(20, hanMiras() + 1) + '% (all production, permanent) · A young ruler: a long reign.')],
      [bS('Kaybettiklerin', 'You lose'), bS((eo.i || '') + ' ' + (eo.n || '') + ': ' + (eo.d || '') + ' artık geçerli olmaz.' + (digerleri.length ? ' Diğer çocuklar (' + digerleri.join(', ') + ') tahta hak iddia edemez; yeni hükümdarın çocukları zamanla doğar.' : ''), (eo.i || '') + ' ' + (eo.ne || '') + ' no longer applies.' + (digerleri.length ? ' The other children (' + digerleri.join(', ') + ') leave the line; the new ruler’s children are born over time.' : ''))],
      [bS('Ne zaman?', 'When?'), bS('Mevcut özellik daha işine yarıyorsa bekleyebilirsin; hükümdar ölünce varis zaten tahta çıkar ve miras yine artar. Yaşlı hükümdar için erken devretmek mirası hızlandırır.', 'If the current trait serves you better you can wait; when the ruler dies the heir takes over anyway and the legacy still grows. Handing over early speeds up the legacy.')]]];
  },
  askerguc: () => [bS('Asker gücü', 'Soldier power'), [
    [bS('Ne işe yarar?', 'What is it for?'), bS('Her birliğin bir askerinin vuruş ve canını, bütün bonuslar dahil gösterir.', 'Shows one soldier’s attack and health per unit, all bonuses included.')]]],
  komutan: () => [bS('Komutan', 'Commander'), [
    [bS('Ne işe yarar?', 'What is it for?'), bS('Baş komutan bütün savaşlarda güç verir; kartının kendine özgü yeteneği de devreye girer.', 'The commander adds power in every battle and its card’s unique ability applies.')],
    [bS('Nasıl çalışır?', 'How does it work?'), bS('Komutan bilgi kitabıyla (📜) yükselir. Kılıç ve zırh +%0,5, sancak ganimet +%3 / seviye verir. Belirli seviyelerde ustalık yuvası açılır. Kılıç, zırh, sancak ve ustalıklar karargâhındır; baş komutan değişince yerinde kalır.', 'Upgrade the commander with knowledge books (📜). Sword and armour give +0.5%, banner +3% loot per level. Mastery slots open at set levels. Sword, armour, banner and masteries belong to your headquarters and stay when you switch commanders.')]]],
  komutankart: () => [bS('Komutan kartları', 'Commander cards'), [
    [bS('Ne işe yarar?', 'What is it for?'), bS('Tarihin ünlü komutanlarını toplarsın; her biri farklı yetenek getirir.', 'Collect history’s famous commanders; each brings a different ability.')],
    [bS('Nasıl gelir?', 'How do I get them?'), bS('Günde bir ücretsiz çağrı, mücevherle (💎 100, 10’lu 900) ya da taçla çağrı; lord ve ejder zaferleri ile Dünya Kuşatması. En geç 10 çağrıda bir Destansı, 60’ta bir Efsanevi. Seviye bilgi kitabıyla (📜) yükselir; ⭐ seçmeli parça istediğin karta yıldız parçası olur.', 'A free daily call, calls with gems (💎 100, 900 for ten) or a crown; lord and dragon wins and the World Siege. An Epic at least every 10 calls, a Legendary every 60. Levels rise with knowledge books (📜); a ⭐ selectable shard becomes a star shard for any card.')],
    [bS('Sonucu', 'Result'), bS('Her kart tüm savaş gücüne +%1, her ek yıldız +%0,5 katar. Aynı kart yıldız parçası verir: 2★ için 1, 3★ için 2, 4★ için 3, 5★ için 4 parça. Her yıldız seviye sınırını 10 artırır ve kartın etkisini %10 güçlendirir.', 'Every card adds +1% to all battle power and every extra star +0.5%. Duplicates give star shards: 1 for 2★, 2 for 3★, 3 for 4★, 4 for 5★. Each star raises the level cap by 10 and the card’s effects by 10%.')]]],
  kahraman: () => [bS('Kahramanlar', 'Heroes'), [
    [bS('Görev', 'Post'), bS('Krallık çağından (Ana bina Sv 10) itibaren seferde olmayan bir kahramanı bir binaya ata: üretim binasında o kaynağın üretimi (+%1,5 / Sv), depoda kapasite (+%2 / Sv), Ana binada inşaat, Üniversitede araştırma, kışlada o birliğin eğitimi (+%1 hız / Sv) artar. Unvan çarpanı da geçerli. Bir binada tek kahraman çalışır; kahraman sefere çıkınca görev dönene kadar bekler.', 'From the Kingdom age (Town hall Lv 10), assign an idle hero to a building: a production building’s output (+1.5% / Lv), storage capacity (+2% / Lv), Town hall build speed, University research, a barracks’ training (+1% speed / Lv). Title multipliers apply. One hero per building; while the hero marches, the post waits.')],
    [bS('Ne işe yarar?', 'What is it for?'), bS('Sefere katılan kahramanlar o savaşa güç, ganimet, hız ya da yaralı dönüşü katar.', 'Heroes on a march add power, loot, speed or wounded returns to that battle.')],
    [bS('Nasıl çalışır?', 'How does it work?'), bS('Hedef kartında seçilir. Bir sefere Krallık çağına kadar 1, Krallık’ta 2, İmparatorluk’ta 3, Hanedanlık’ta 4 kahraman katılır. Seferdeki kahraman başka sefere katılamaz.', 'Pick them on the target card. Up to 1 hero per march before the Kingdom age, 2 in the Kingdom, 3 in the Empire, 4 in the Dynasty. A hero on a march cannot join another.')],
    [bS('Sonucu', 'Result'), bS('Her zafer deneyim verir; altınla da eğitilir (en çok Sv 50). Sv 10 Kıdemli (×1,1), 25 Usta (×1,25), 40 Efsane (×1,5).', 'Each victory gives experience; you can also train with gold (up to Lv 50). Lv 10 Veteran (×1.1), 25 Master (×1.25), 40 Legend (×1.5).')]]],
  yetenek: () => [bS('Yetenekler', 'Skills'), [
    [bS('Ne işe yarar?', 'What is it for?'), bS('Puanlarla kalıcı bonuslar: üretim, vuruş ve can, takas, inşaat ve eğitim hızı.', 'Permanent bonuses bought with points: production, attack and health, trade, build and training speed.')],
    [bS('Nasıl gelir?', 'How do I get points?'), bS('Her 400 lord gücü 1 puan, her taç 2 puan verir. Seviye n, n puan tutar.', 'Every 400 lord power gives 1 point and every crown 2 points. Level n costs n points.')]]],
  harika: () => [bS('Harikalar', 'Wonders'), [
    [bS('Ne işe yarar?', 'What is it for?'), bS('Uzun vadeli hedefler. Her harika bir çağda açılır: Tapınak Şehir, Çeşme ve Ambar Krallık, Saray ve Kale İmparatorluk, Zafer Anıtı Hanedanlık, Merkez Banka Cihan Devleti, Dünya Harikası Altın Çağ.', 'Long-term goals. Each wonder opens in an age: Temple in City, Fountain and Granary in Kingdom, Palace and Fortress in Empire, Victory Monument in Dynasty, Central Bank in World Empire, World Wonder in the Golden Age.')],
    [bS('Nasıl çalışır?', 'How does it work?'), bS('En çok Sv 10. Aynı anda tek harika inşa edilir; Sv 1 bir gün sürer, her seviye ×1,35 uzar (Sv 10 yaklaşık 15 gün). Bedel her seviyede ×1,5. Her 5 seviyede ek kilometre taşı bonusu gelir.', 'Up to Lv 10. Only one wonder is built at a time; Lv 1 takes a day and each level is ×1.35 longer (Lv 10 about 15 days). Cost ×1.5 per level. Every 5 levels adds a milestone bonus.')]]],
  tacagaci: () => [bS('Taç ağacı', 'Crown tree'), [
    [bS('Ne işe yarar?', 'What is it for?'), bS('Taçlarını kalıcı dallara yatırırsın: üretim +%3, asker gücü +%3, hız %2, depo +%10 (seviye başına).', 'Invest crowns in permanent branches: production +3%, army power +3%, speed 2%, storage +10% per level.')],
    [bS('Sonucu', 'Result'), bS('Her dal en çok 5 seviye (20 taçta dolar). Taçlar hiç kaybolmaz; Sıfırla ile dalları istediğin zaman yeniden dağıtırsın.', 'Each branch goes up to level 5 (full at 20 crowns). Crowns are never lost; Reset lets you redistribute the branches any time.')]]],
  tacyolu: () => [bS('Taç yolu', 'Crown path'), [
    [bS('Ne işe yarar?', 'What is it for?'), bS('Taç kazandığın kilometre taşları. Taçlar üretimi, asker gücünü ve yetenek puanını kalıcı artırır; taç ağacına da harcanır.', 'The milestones that earn crowns. Crowns permanently raise production, army power and skill points, and are spent on the crown tree.')],
    [bS('Nasıl çalışır?', 'How does it work?'), bS('Çağ atlayınca: Kasaba +2, Şehir +3, Krallık +5, İmparatorluk +10, Hanedanlık +15, Cihan Devleti +20, Altın Çağ +25. Lord gücü rekorun 1 bin, 2,5 bin, 5 bin, 10 bin… eşiklerini geçtikçe +2 (1 milyondan sonra +3), sınırsız. Günlük çarktan da nadiren taç çıkar.', 'Advancing an age: Town +2, City +3, Kingdom +5, Empire +10, Dynasty +15, World Empire +20, Golden Age +25. Each lord power record threshold of 1k, 2.5k, 5k, 10k… gives +2 (+3 after 1 million), without end. The daily wheel rarely gives a crown too.')],
    [bS('Sonucu', 'Result'), bS('Taç başına üretim +%5 (40 taça kadar) ve asker gücü +%0,5 (60 taça kadar), her taç 2 yetenek puanı. Hiçbir şey sıfırlanmaz.', '+5% production per crown (up to 40) and +2% army power (up to 60), 2 skill points per crown. Nothing is ever reset.')]]],
  valhalla: () => {
    const v = S.val || 0, b = typeof vb === 'function' ? vb() : 0, sn = typeof vbSonraki === 'function' ? vbSonraki() : 0;
    return [bS('Valhalla', 'Valhalla'), [
      [bS('Ne işe yarar?', 'What is it for?'), bS('Savaşta ve keşifte ölen her asker bir ruh olur; ruhlar bütün askerlerine vuruş ve can verir.', 'Every soldier who dies in battle or scouting becomes a soul; souls give all soldiers attack and health.')],
      [bS('Nasıl çalışır?', 'How does it work?'), bS('İlk 20.000 ruha kadar bonus hızla +%60’a yaklaşır. Sonrasında sınır yok: ruh sayısı her ikiye katlandığında +%12 daha eklenir (40.000’de ≈ +%72, 80.000’de ≈ +%84 …).', 'Up to 20,000 souls the bonus quickly approaches +60%. After that there is no cap: every doubling of souls adds another +12% (≈ +72% at 40,000, ≈ +84% at 80,000 …).')],
      [bS('Durum', 'Status'), bS('Ruhlar: ' + fmt(v) + ' · bonus +%' + (b * 100).toFixed(1) + (sn ? ' · sonraki +%12 için ' + fmt(sn) + ' ruh' : ''), 'Souls: ' + fmt(v) + ' · bonus +' + (b * 100).toFixed(1) + '%' + (sn ? ' · next +12% at ' + fmt(sn) + ' souls' : ''))],
      [bS('Sonucu', 'Result'), bS('Savaştıkça kaybettiğin askerler seni kalıcı olarak güçlendirir.', 'The soldiers you lose make you permanently stronger.')]]];
  },
  sezon: () => [bS('Sezon ödül yolu', 'Season reward path'), [
    [bS('Ne işe yarar?', 'What is it for?'), bS('Oynadıkça dolan basamaklı ödül yolu: altın, kaynak ve her 5 basamakta bir kalıntı.', 'A tiered path that fills as you play: gold, resources and a relic every 5 tiers.')],
    [bS('Nasıl çalışır?', 'How does it work?'), bS('Savaşlar, görevler ve günlük işler sezon puanı verir. Ödüller Şehir çağından sonra krallığınla büyür. Sezon bitince yol sıfırlanır.', 'Battles, quests and daily tasks give season points. Rewards grow with your kingdom from the City age. The path resets each season.')]]],
  basarim: () => [bS('Başarımlar', 'Achievements'), [
    [bS('Ne işe yarar?', 'What is it for?'), bS('Uzun vadeli hedefler; her biri altın verir, belirli sayılarda koleksiyon ödülü açılır.', 'Long-term goals; each gives gold and collection rewards unlock at set counts.')]]],
  posta: () => [bS('Posta', 'Mail'), [
    [bS('Ne işe yarar?', 'What is it for?'), bS('Olaylar, savaş raporları ve ekli ödüller burada toplanır.', 'Events, battle reports and attached rewards arrive here.')],
    [bS('Sonucu', 'Result'), bS('"Tümünü oku ve al" bütün ekli ödülleri tek seferde verir; yıldızlı mektuplar silinmez.', '"Read and claim all" grabs every attachment at once; starred letters are kept.')]]],
  skor: () => [bS('Skor tablosu', 'Leaderboard'), [[bS('Ne işe yarar?', 'What is it for?'), bS('Kendi rekorların ve sıralaman.', 'Your records and ranking.')]]],
  grafik: () => [bS('Grafikler', 'Charts'), [[bS('Ne işe yarar?', 'What is it for?'), bS('Lord gücünün ve kaynaklarının zamanla nasıl değiştiğini gösterir.', 'Shows how your lord power and resources changed over time.')]]],
  istatistik: () => [bS('Oyun istatistikleri', 'Game statistics'), [[bS('Ne işe yarar?', 'What is it for?'), bS('Toplam üretim, savaşlar, kayıplar gibi sayaçlar; başarımlar bunlara bakar.', 'Counters like total production, battles and losses; achievements use them.')]]],
  arena: () => [bS('Arena', 'Arena'), [
    [bS('Ne işe yarar?', 'What is it for?'), bS('Gerçek oyuncuların ordularıyla dostça düello; kazandıkça arena puanı ve altın.', 'Friendly duels against real players’ armies; wins give arena points and gold.')],
    [bS('Sonucu', 'Result'), bS('Asker kaybetmezsin. Sezon sonunda en yüksek puanına göre ödül gelir.', 'You lose no soldiers. At season end you get a reward based on your best score.')]]],
  rakip: () => [bS('Rakip lordlar', 'Rival lords'), [[bS('Ne işe yarar?', 'What is it for?'), bS('Diğer oyuncuların krallıkları; ordularını görür, düelloya çağırırsın.', 'Other players’ kingdoms; see their armies and challenge them to duels.')]]],
  lonca: () => [bS('Lonca', 'Guild'), [
    [bS('Ne işe yarar?', 'What is it for?'), bS('Arkadaşlarınla ortak skor ve haftalık ortak hedef.', 'A shared score and weekly goal with friends.')],
    [bS('Sonucu', 'Result'), bS('Haftalık hedef dolunca bütün üyeler posta ile ödül alır.', 'When the weekly goal is met every member gets a reward by mail.')]]],
  loncaars: () => [bS('Lonca araştırmaları', 'Guild research'), [
    [bS('Ne işe yarar?', 'What is it for?'), bS('Lonca üyeleri kaynak bağışlar; bağışlar ortak araştırmaları yükseltir ve etkisi loncadaki herkese uygulanır.', 'Guild members donate resources; donations raise shared research whose effect applies to every member.')],
    [bS('Dallar', 'Branches'), bS('🌾 Bereket: bütün üretim +%2 · ⚔️ Savaş sanatı: savaş gücü +%2 · 🏗️ Usta loncası: inşaat süresi −%2 · 📦 Ortak ambar: depo +%5 · 🏹 Talim alanı: eğitim süresi −%2 · 💰 Ticaret ağı: ganimet +%3 (seviye başına).', '🌾 Abundance: all production +2% · ⚔️ Art of war: battle power +2% · 🏗️ Builders’ guild: build time −2% · 📦 Common granary: storage +5% · 🏹 Drill ground: training time −2% · 💰 Trade network: loot +3% (per level).')],
    [bS('Nasıl çalışır?', 'How does it work?'), bS('Odun, taş, yemek ve su 1, demir 2, altın 3 puan değerindedir. Her seviye bir öncekinin 4 katı puan ister. Bütün bağışların toplamı Lonca seviyesini yükseltir; dallar en çok 2 × Lonca Sv’ye çıkar, Usta loncası ve Ortak ambar Lonca Sv 2’de, Talim alanı Sv 3’te, Ticaret ağı Sv 4’te açılır. Sınırdaki dala yapılan bağış kaybolmaz, sınır açılınca sayılır.', 'Wood, stone, food and water are worth 1 point, iron 2, gold 3. Each level needs 4× the points of the previous one. All donations together raise the Guild level; branches go up to 2 × Guild Lv; Builders’ guild and Common granary open at Guild Lv 2, Drill ground at 3, Trade network at 4. Donations to a capped branch are kept and count once the cap rises.')],
    [bS('Sonucu', 'Result'), bS('Etkiler sen loncadayken geçerlidir; loncadan ayrılırsan biter. Günün ilk büyük bağışı (10.000 puan ve üstü) haftalık lonca hedefine +1 puan sayılır.', 'Effects apply while you are in the guild and end if you leave. Your first large donation of the day (10,000+ points) adds +1 to the weekly guild goal.')]]],
  loncayardim: () => [bS('Lonca yardımı ve sohbet', 'Guild help and chat'), [
    [bS('Yardım', 'Help'), bS('3 dakikadan uzun süren inşaatların loncaya kendiliğinden yardım isteği olarak gider. Her üyenin yardımı kalan süreyi %3 (en az 1 dakika) kısaltır; bir inşaata en çok 10 yardım gelir.', 'Builds longer than 3 minutes are posted to your guild automatically. Each member’s help cuts the remaining time by 3% (at least 1 minute); up to 10 helps per build.')],
    [bS('Yardım edene', 'For the helper'), bS('Günde ilk 30 yardımın her biri biraz altın kazandırır. "Hepsine yardım et" bekleyen herkese tek dokunuşla yardım eder.', 'Your first 30 helps each day earn a little gold. "Help everyone" helps all waiting builds at once.')],
    [bS('Sohbet', 'Chat'), bS('Loncadaki herkesin son mesajları burada görünür; mesajlar lonca belgesinde saklanır, her üyenin son 6 mesajı tutulur.', 'Everyone’s latest messages show here; each member’s last 6 messages are kept with the guild.')]]],
  fatih: () => [bS('Bu ayın fatihleri', 'This month’s conquerors'), [
    [bS('Ne sayılır?', 'What counts?'), bS('Bu ay savaşta, savunmada ve kuşatmada yendiğin bütün düşman askerleri.', 'Every enemy soldier you defeat this month in battle, defence and sieges.')],
    [bS('Nasıl sıralanırım?', 'How do I get ranked?'), bS('Hesabınla giriş yapınca sayın krallığınla birlikte buluta yazılır (otomatik kayıtta da). Sayı her ayın başında sıfırlanır.', 'When signed in, your count is saved with your kingdom to the cloud (also on autosave). It resets at the start of each month.')]]],
  hesap: () => [bS('Hesap', 'Account'), [[bS('Ne işe yarar?', 'What is it for?'), bS('Giriş yaparsan oyunun buluta kaydedilir; başka cihazdan devam edersin.', 'Sign in to save to the cloud and continue on another device.')]]]
};
function bilgiAc(k) {
  const f = BILGI[k]; if (!f) return; const v = f(); if (!v || typeof kkMAc !== 'function') return;
  const tr = function (x) { return kkL(x[0], x[1]); };
  const g = v[1].filter(function (r) { return r[1] && r[1][0]; }).map(function (r) { return '<div class="bgr"><b>' + kkEsc(tr(r[0])) + '</b><p>' + kkEsc(tr(r[1])) + '</p></div>'; }).join('');
  kkMAc('ⓘ ' + kkEsc(tr(v[0])), '<div class="bg">' + g + '</div>');
  try { sfx('tap'); } catch (e) { }
}
function bilgiDugme(k) { return '<button class="bi" type="button" data-bilgi="' + k + '" aria-label="' + kkL('Bilgi', 'Info') + '" title="' + kkL('Bilgi', 'Info') + '">i</button>'; }
function bilgiTak() {
  document.querySelectorAll('[data-bk]').forEach(function (h) { if (h.querySelector(':scope > .bi')) return; h.insertAdjacentHTML('beforeend', bilgiDugme(h.dataset.bk)); });
}
function bilgiInit() {
  const st = document.createElement('style');
  st.textContent = '.bi{display:inline-flex!important;align-items:center;justify-content:center;width:20px!important;height:20px!important;min-width:0!important;max-width:20px!important;flex:0 0 20px!important;min-height:0!important;padding:0!important;margin:0 0 0 8px;border-radius:50%;border:1.5px solid currentColor;background:transparent!important;box-shadow:none!important;color:var(--mute);font:italic 700 12px/1 Georgia,serif!important;text-transform:none!important;letter-spacing:0!important;vertical-align:middle;cursor:pointer;opacity:.85;flex:none}.bi:hover{opacity:1;color:var(--acc)}' +
    '.bg{display:flex;flex-direction:column;gap:10px}.bgr b{display:block;font-size:13px;color:var(--acc)}.bgr p{margin:2px 0 0;font-size:14px;line-height:1.5}';
  document.head.appendChild(st);
  // yakalama evresinde: açılır başlıkların kendi tıklamasından önce
  document.addEventListener('click', function (e) { const b = e.target.closest && e.target.closest('[data-bilgi]'); if (!b) return; e.preventDefault(); e.stopPropagation(); bilgiAc(b.dataset.bilgi); }, true);
  bilgiTak(); setTimeout(bilgiTak, 1500);
}
