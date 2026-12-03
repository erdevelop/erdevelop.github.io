/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Oyun kılavuzu (kurallar, formüller, strateji)
   Tam ekran, aranabilir bir kılavuz. Her bölüm oyunun gerçek formüllerini anlatır ve oyuncunun o anki
   değerleriyle hesaplanmış örnekler gösterir (ör. "şimdi yeniden doğarsan ne kazanırsın"); altında o konunun
   ⓘ bilgi kartları (bilgi.js) toplu durur. Açılış yerleri: Ayarlar kartı, Oyun hakkında ekranı, her ⓘ penceresinin
   altındaki "Kılavuzda oku" bağlantısı ve Yeniden doğuş kartı.
   Not: "Rehber" adı oyundaki adım adım başlangıç görevlerine ait; bu yüzden bu ekranın adı "Kılavuz".
   Ana oyun betiğinden ÖNCE yüklenir; yalnızca tanımlar içerir. kvzInit icerikInit içinden çağrılır. */

function kvP(tr, en) { return '<p>' + kkL(tr, en) + '</p>'; }
function kvLi(L) { return '<ul>' + L.map(function (x) { return '<li>' + kkL(x[0], x[1]) + '</li>'; }).join('') + '</ul>'; }
function kvTablo(bas, satir) { return '<div class="kvtw"><table class="kvt"><thead><tr>' + bas.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr></thead><tbody>' + satir.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>'; }
function kvSen(tr, en) { return '<p class="kvsen">👤 ' + kkL(tr, en) + '</p>'; }
function kvYuz(x) { return '%' + (Math.round(x * 10) / 10).toString().replace('.', kkL(',', '.')); }
function kvYuzEn(x) { return (Math.round(x * 10) / 10) + '%'; }
function kvY(x) { return kkL(kvYuz(x), kvYuzEn(x)); }
function kvTacKazan(P) { return P < 2000 ? 0 : 1 + Math.floor(Math.sqrt((P - 2000) / 1000)); }
function kvTacIcin(n) { return n <= 1 ? 2000 : 2000 + 1000 * Math.pow(n - 1, 2); } // n taç için gereken en düşük lord gücü
function kvYetMaks(p, l0) { let l = l0 || 0; while (p >= l + 1) { l++; p -= l; } return l; } // p puanla l0'dan çıkılabilecek seviye

/* Bölümler: id, sekme simgesi, başlık, özel içerik, sonuna eklenecek ⓘ kartları */
const KVZ = [
  { id: 'dongu', t: 'b', b: ['Oyunun döngüsü', 'The game loop'], h: function () {
    return kvP('Küçük Krallık bir büyütme oyunu: kaynak üret → bina yükselt → çağ atla → ordu kur → savaş ve fethet → lord gücün artsın → yetenek al → bir noktada yeniden doğ ve her şeye daha güçlü başla.',
      'Küçük Krallık is a growth game: produce resources → upgrade buildings → advance ages → raise an army → fight and conquer → your lord power grows → buy skills → at some point rebirth and start everything stronger.') +
      kvLi([
        ['<b>Kaynaklar</b> saniye saniye gelir; oyun kapalıyken de birikir (depo dolana kadar).', '<b>Resources</b> arrive every second and keep piling up while the game is closed (until storage is full).'],
        ['<b>Ana bina</b> çağı belirler; çağ da diğer binaların ne kadar yükselebileceğini.', 'The <b>Town hall</b> sets the age; the age sets how high other buildings can go.'],
        ['<b>Lord gücü</b> her şeyin özetidir: yetenek puanı, unvan ve yeniden doğuşta alınacak taç ondan çıkar.', '<b>Lord power</b> sums up everything: skill points, title and Rebirth crowns come from it.'],
        ['<b>Kalıcı</b> olanlar (yetenek, taç, Valhalla, kalıntı, kahraman, komutan kartı, başarım) yeniden doğuşta kaybolmaz; uzun vadeli güç onlardan gelir.', 'What is <b>permanent</b> (skills, crowns, Valhalla, relics, heroes, commander cards, achievements) survives Rebirth; long-term power comes from them.']
      ]);
  } },
  { id: 'kaynak', t: 'b', b: ['Kaynaklar ve üretim', 'Resources and production'], h: function () {
    const L = S.lv, cr = S.cr || 0;
    const ab = (L.main >= 7 ? 1.2 : L.main >= 4 ? 1.1 : 1) + .03 * Math.max(0, L.main - 10);
    const sat = [
      [kkL('Ana bina', 'Town hall'), kkL('Sv 4: ×1,1 · Sv 7: ×1,2 · Sv 10’dan sonra her seviye +0,03', 'Lv 4: ×1.1 · Lv 7: ×1.2 · +0.03 per level after 10'), '×' + ab.toFixed(2)],
      [kkL('Taç', 'Crowns'), kkL('Taç başına +%5, <b>en çok 40 taç</b> (+%200)', '+5% per crown, <b>up to 40 crowns</b> (+200%)'), '×' + (1 + .05 * Math.min(cr, 40)).toFixed(2)],
      [kkL('Bereket yeteneği', 'Bounty skill'), kkL('Seviye başına +%5, sınırsız', '+5% per level, no limit'), '×' + (1 + .05 * S.sk.eco).toFixed(2)],
      [kkL('Kalıntılar', 'Relics'), kkL('Kalıntı başına +%2', '+2% per relic'), '×' + (1 + .02 * (S.rel || 0)).toFixed(2)],
      [kkL('Mutluluk', 'Happiness'), kkL('0 mutlulukta ×0,85, 100’de ×1,15', '×0.85 at 0, ×1.15 at 100'), '×' + mutMul().toFixed(2)],
      [kkL('Çeşme harikası', 'Fountain wonder'), kkL('Seviye başına +%8', '+8% per level'), '×' + (1 + (S.won ? (S.won.cesme || 0) * .08 : 0)).toFixed(2)],
      [kkL('Bereket Tacı', 'Crown of Bounty'), kkL('Seviye başına +%3 (en çok 5)', '+3% per level (max 5)'), '×' + (1 + crB('uretim')).toFixed(2)]
    ];
    return kvP('Her üretim binası seviyesiyle birlikte üstel büyür: üretim ≈ seviye × 1,12<sup>seviye−1</sup>. Marangozhane odunu, Taşçı atölyesi taşı seviye başına %20 artırır; Üniversitedeki üretim araştırmaları seviye başına %10 ekler. Fethedilen bölgeler sabit üretim katar.',
      'Each production building grows exponentially: output ≈ level × 1.12<sup>level−1</sup>. The Sawmill adds 20% wood and the Mason 20% stone per level; University production research adds 10% per level. Conquered regions add flat output.') +
      kvP('Bütün üretim bu çarpanlarla çarpılır (sağ sütun senin şu anki değerin):', 'All production is multiplied by these (right column is your current value):') +
      kvTablo([kkL('Kaynak', 'Source'), kkL('Kural', 'Rule'), kkL('Sende', 'Yours')], sat) +
      kvP('<b>Mutluluk</b> 55’ten başlar: Kuyu ve Çiftlik seviye başına +2 (her biri en çok +14), bölge başına +2 (en çok +14), Ana bina seviye başına +1 (en çok +8), Tapınak harikası +15. Yemek ya da su biterse −20’şer; asker sayısı nüfusu aşarsa −25’e kadar düşer.',
        '<b>Happiness</b> starts at 55: Well and Farm +2 per level (up to +14 each), +2 per region (up to +14), Town hall +1 per level (up to +8), Temple wonder +15. Running out of food or water costs −20 each; an army above population costs up to −25.') +
      kvP('<b>Depo</b> kapasitesi Depo seviyesiyle ×1,6 büyür; Ana bina Sv 5 (×1,25) ve Sv 8 (×1,5), Surlar (+%20/sv), depo araştırması (+%10/sv), Ambar harikası ve Depo tacı da artırır. Depo dolunca o kaynak birikmez: dolmadan harca ya da Depo’yu yükselt.',
        '<b>Storage</b> grows ×1.6 per Storehouse level; Town hall Lv 5 (×1.25) and Lv 8 (×1.5), Walls (+20%/lv), storage research (+10%/lv), the Granary wonder and the Storage crown raise it too. A full store stops that resource: spend it or upgrade the Storehouse.') +
      kvSen('Kaynak simgelerine dokununca hangi binadan ne kadar geldiğini ve ordunun ne kadar yediğini canlı görürsün.', 'Tap a resource icon to see live where it comes from and how much the army eats.');
  }, k: ['tuccar', 'hazine', 'kervan'] },
  { id: 'bina', t: 'k', b: ['Binalar, çağlar ve inşaat', 'Buildings, ages and building'], h: function () {
    const c = stg(S.lv), N = [kkL('Köy', 'Village'), kkL('Kasaba', 'Town'), kkL('Şehir', 'City'), kkL('Krallık', 'Kingdom'), kkL('İmparatorluk', 'Empire')], E = [1, 3, 6, 10, 30];
    return kvP('Bir seviyenin bedeli her seviyede ×1,5, süresi ×1,45 artar (ilk seviye 6 sn). Süreyi kısaltanlar: Ana bina (Sv 2 −%10, Sv 5 −%20, Sv 9 −%30), İnşaat araştırması (−%4/sv), Çalışkan eller yeteneği (−%3/sv), Hız tacı (−%2/sv) ve kahramanlar. Araştırmalar ayrıca Üniversite seviyesi başına %3 hızlanır.',
      'Each level costs ×1.5 more and takes ×1.45 longer (first level 6 s). Faster with: Town hall (Lv 2 −10%, Lv 5 −20%, Lv 9 −30%), Construction research (−4%/lv), the Hard workers skill (−3%/lv), the Speed crown (−2%/lv) and heroes. Research is also 3% faster per University level.') +
      kvTablo([kkL('Çağ', 'Age'), kkL('Ana bina', 'Town hall'), kkL('Bina sınırı', 'Building limit')], N.map(function (n, i) { return [(i + 1 === c ? '<b>➤ ' + n + '</b>' : n), kkL('Sv ', 'Lv ') + E[i] + '+', kkL('Sv ', 'Lv ') + (10 * (i + 1))]; })) +
      kvLi([
        ['Araştırma ve teçhizat bağlı oldukları binayı geçemez (ör. Piyade silahı ≤ Piyade kışlası).', 'Research and equipment cannot pass their building (e.g. Infantry weapons ≤ Infantry barracks).'],
        ['Sınıra gelen bina ★ ustalık yıldızı alır (5 yıldız, binaya özel kalıcı bonus).', 'A building at its limit can earn ★ mastery stars (5 stars, a permanent bonus of its own).'],
        ['“+sıra” ile bir binaya 5 seviyeye kadar sıra koyarsın; aynı anda kaç bina yapılacağı inşaatçı sayısına bağlıdır.', '“+queue” lines up to 5 levels on one building; how many build at once depends on builders.'],
        ['<b>Hızlandırma:</b> altınla kalan her 30 saniye 1 altın. Çantadaki ⏳ hızlandırmalar işi bitirecek kadar kullanılır, artan süre 5 dk olarak geri döner.', '<b>Speeding up:</b> with gold, 1 gold per 30 s left. Bag ⏳ speed-ups use just enough to finish; leftover time comes back as 5 min items.']
      ]);
  }, k: ['binalar', 'universite'] },
  { id: 'ordu', t: 'o', b: ['Ordu ve birlikler', 'Army and units'], h: function () {
    const R = Object.keys(U).map(function (k) {
      const u = U[k], g = (u.g || []).map(kkT).join(', ') || '—', z = (u.z || []).map(kkT).join(', ') || '—';
      return ['<b>' + kkEsc(kkT(u.n)) + '</b>', String(AT[k]).replace('.', kkL(',', '.')), HP[k], PW[k], tm(utime(k)), kkEsc(g), kkEsc(z)];
    });
    const pc = 40 + 25 * (S.lv.main || 1) + 20 * (S.lv.farm || 0) + 12 * (S.lv.well || 0) + 40 * (S.won ? (S.won.tapinak || 0) : 0);
    return kvTablo([kkL('Birlik', 'Unit'), kkL('Vuruş', 'Att'), kkL('Can', 'HP'), kkL('Güç', 'Pow'), kkL('Süre (sende)', 'Time (yours)'), kkL('Ezer ×2', 'Beats ×2'), kkL('Ezilir ×½', 'Weak ×½')], R) +
      kvP('Bir birlik üstün olduğu birliğe <b>2 kat</b>, zayıf olduğuna <b>yarım</b> vurur. Katapult saldırıda 1,5 kat vurur ve sur kırmada uzmandır. "Güç" lord gücüne katkısıdır.',
        'A unit hits the one it beats <b>2×</b> and the one it is weak to <b>½×</b>. Catapults hit 1.5× when attacking and specialise in walls. "Pow" is its lord power value.') +
      kvP('Eğitim süresi = temel süre × eğitim araştırması (−%5/sv) × Çalışkan eller (−%3/sv) ÷ (1 + 0,12 × (kışla seviyesi − 1)) × Hız tacı. Yani kışlayı yükseltmek eğitimi en çok hızlandıran şeydir.',
        'Training time = base × training research (−5%/lv) × Hard workers (−3%/lv) ÷ (1 + 0.12 × (barracks level − 1)) × Speed crown. Upgrading the barracks is the biggest training speed-up.') +
      kvP('<b>Nüfus</b> = 40 + 25 × Ana bina + 20 × Çiftlik + 12 × Kuyu + 40 × Tapınak. Senin nüfusun: <b>' + fmt(pc) + '</b>, ordun: <b>' + fmt(armyPop()) + '</b>. Aşarsan mutluluk, mutluluk düşerse üretim düşer. Her asker saniye başına yemek ve su yer; biri biterse eğitim durur.',
        '<b>Population</b> = 40 + 25 × Town hall + 20 × Farm + 12 × Well + 40 × Temple. Yours: <b>' + fmt(pc) + '</b>, army: <b>' + fmt(armyPop()) + '</b>. Going over lowers happiness, and lower happiness lowers production. Every soldier eats food and water each second; if either runs out training stops.');
  }, k: ['ordu', 'kislalar', 'egitim', 'techizat', 'kesif', 'askerguc'] },
  { id: 'savas', t: 's', b: ['Savaş nasıl hesaplanır', 'How battles work'], h: function () {
    return kvP('Savaş en çok 60 tur sürer. Her turda iki taraf aynı anda vurur: bir birliğin hasarı = asker sayısı × vuruş × çarpanlar × eşleşme (×2 / ×½). Hasar karşı tarafın birliklerine sayılarıyla orantılı paylaşılır; seçtiğin taktiğin hedefi 2,5 kat pay alır. Ölen asker = hasar ÷ (can × can çarpanları). Bir taraf bitince savaş biter.',
      'A battle lasts up to 60 rounds. Each round both sides hit at once: a unit’s damage = soldiers × attack × multipliers × match-up (×2 / ×½). Damage is shared over the enemy units in proportion to their numbers; your tactic’s target gets a 2.5× share. Deaths = damage ÷ (health × health multipliers). The battle ends when one side is gone.') +
      kvLi([
        ['<b>Ordu çarpanı:</b> taç +%2 (en çok 60 taç), Komutan yeteneği +%4/sv, kalıntı +%2, Savaş tacı +%3/sv, Valhalla, harikalar, komutan ve kahramanlar, hava.', '<b>Army multiplier:</b> crowns +2% (up to 60), Commander skill +4%/lv, relics +2%, War crown +3%/lv, Valhalla, wonders, commander and heroes, weather.'],
        ['Karşı birliği ezen birlikleri götürmek, sayıca üstünlükten çoğu zaman daha değerlidir: ×2 ile ×½ arasında 4 kat fark var.', 'Bringing the units that beat the enemy is often worth more than numbers: ×2 versus ×½ is a 4× difference.'],
        ['Arena’da ordunu seçip bedava deneyebilirsin; asker kaybetmezsin.', 'In the Arena you can try a chosen army for free; no soldiers are lost.'],
        ['Ölen her asker Valhalla’ya ruh olur ve bütün ordunu kalıcı güçlendirir; Revir yaralıların bir kısmını geri getirir.', 'Every fallen soldier becomes a Valhalla soul that permanently strengthens your army; the Infirmary brings some wounded back.']
      ]);
  }, k: ['savas', 'hedefsec', 'savunma', 'misilleme', 'fatih', 'valhalla'] },
  { id: 'kahraman', t: 'h', b: ['Komutan ve kahramanlar', 'Commander and heroes'], h: function () {
    return kvP('Komutan kartlarındaki tarihî komutanların saldırı, savunma ve liderlik değerleri gerçek başarılarına göre biraz farklıdır; liderlik bütün gücü, saldırı ve savunma birliklerin vuruş ve canını etkiler. Karta dokununca arkası döner. Kahramanlar bina kartlarından görevlendirilir ya da sefere katılır.',
      'Historic commanders on commander cards have slightly different attack, defence and leadership based on their real achievements; leadership affects total power, attack and defence affect units’ attack and health. Tap a card to flip it. Heroes are assigned from building cards or join marches.');
  }, k: ['komutan', 'komutankart', 'kahraman'] },
  { id: 'lord', t: 'l', b: ['Lord gücü ve yetenekler', 'Lord power and skills'], h: function () {
    const s = score(), ms = S.ms || 0, p = spAvail();
    const yap = Object.keys(SKD).map(function (k) { return kvYetMaks(p, S.sk[k]); });
    let es = 0; { let q = p; const lv = Object.assign({}, S.sk); for (;;) { let m = null; for (const k in lv) if (m === null || lv[k] < lv[m]) m = k; if (q < lv[m] + 1) break; lv[m]++; q -= lv[m]; } es = lv; }
    return kvP('Lord gücü = binalar (Ana bina seviye × 25, diğerleri × 10) + araştırma ve teçhizat (seviye × 20, taktik × 15) + ordu (piyade ve mızrakçı 5, okçu 6, süvari 10, katapult 14, keşifçi 3) + her geçilen dalga 50 + her bölge 100 + her başarılı keşif 10.',
      'Lord power = buildings (Town hall level × 25, others × 10) + research and equipment (level × 20, tactics × 15) + army (infantry and spearmen 5, archers 6, cavalry 10, catapults 14, scouts 3) + 50 per wave cleared + 100 per region + 10 per successful scouting.') +
      kvTablo([kkL('Bölüm', 'Part'), kkL('Sende', 'Yours')], [[kkL('Binalar', 'Buildings'), fmt(s.b)], [kkL('Araştırma', 'Research'), fmt(s.r)], [kkL('Ordu', 'Army'), fmt(s.a)], [kkL('Savaş ve bölgeler', 'War and regions'), fmt(s.w)], [kkL('Keşif', 'Scouting'), fmt(s.x)], ['<b>' + kkL('Toplam', 'Total') + '</b>', '<b>' + fmt(s.t) + '</b>']]) +
      kvP('<b>Yetenek puanı</b> = tüm zamanların en yüksek lord gücü ÷ 400 + taç × 2. Bu rekor yeniden doğuşta silinmez, yani puanlar da kalır. Bir yeteneğin n. seviyesi n puan tutar (Sv 10’a toplam 55, Sv 50’ye 1.275, Sv 100’e 5.050). Yeteneklerin üst sınırı yok.',
        '<b>Skill points</b> = all-time best lord power ÷ 400 + crowns × 2. That record is not wiped by Rebirth, so the points stay. Level n of a skill costs n points (55 in total to Lv 10, 1,275 to Lv 50, 5,050 to Lv 100). Skills have no cap.') +
      (p > 0 ? kvSen('Harcanmamış <b>' + fmt(p) + '</b> puanın var. Hepsini tek yeteneğe verirsen: ' + (Math.min.apply(null, yap) === Math.max.apply(null, yap) ? 'Sv ' + yap[0] : Object.keys(SKD).map(function (k, i) { return kkEsc(SKD[k][0]) + ' Sv ' + yap[i]; }).join(' · ')) + '. Dördüne eşit dağıtırsan her biri yaklaşık Sv ' + Math.min.apply(null, Object.values(es)) + ' olur.',
        'You have <b>' + fmt(p) + '</b> unspent points. All into one skill: ' + (Math.min.apply(null, yap) === Math.max.apply(null, yap) ? 'Lv ' + yap[0] : Object.keys(SKD).map(function (k, i) { return kkEsc(SKD[k][0]) + ' Lv ' + yap[i]; }).join(' · ')) + '. Spread evenly, each reaches about Lv ' + Math.min.apply(null, Object.values(es)) + '.') : '') +
      kvLi([
        ['<b>Bereket</b>: bütün üretim +%5/sv — en geniş etkili yetenek.', '<b>Bounty</b>: all production +5%/lv — the broadest skill.'],
        ['<b>Komutan</b>: bütün askerlerin vuruş ve canı +%4/sv.', '<b>Commander</b>: attack and health of every soldier +4%/lv.'],
        ['<b>Çalışkan eller</b>: inşaat ve eğitim süresi seviye başına ×0,97 (bileşik: Sv 23’te süre yarıya iner, Sv 46’da dörtte bire).', '<b>Hard workers</b>: build and training time ×0.97 per level (compounding: half at Lv 23, a quarter at Lv 46).'],
        ['<b>Tüccar ruhu</b>: takas oranı +%1/sv.', '<b>Merchant spirit</b>: exchange rate +1%/lv.']
      ]) + kvP('Unvanlar: 0 Köy ağası · 400 Kasaba beyi · 1.500 Şehir lordu · 5.000 Büyük lord · 15.000 Kral.', 'Titles: 0 Village headman · 400 Town lord · 1,500 City lord · 5,000 Great lord · 15,000 King.');
  }, k: ['lordguc', 'yetenek', 'harika', 'hanedan', 'devret'] },
  { id: 'dogus', t: 'l', b: ['Yeniden doğuş ve taçlar', 'Rebirth and crowns'], h: function () {
    const P = S.rs || 0, cr = S.cr || 0, g = kvTacKazan(P), y = cr + g;
    const tab = [2000, 5000, 20000, 100000, 1e6, 3.5e6, 1e7, 1e8].map(function (x) { return [fmt(x), '+' + kvTacKazan(x)]; });
    const etki = function (n) { return kkL('üretim +%' + 5 * Math.min(n, 40) + ', asker +%' + 2 * Math.min(n, 60) + ', +' + 2 * n + ' yetenek puanı', 'production +' + 5 * Math.min(n, 40) + '%, army +' + 2 * Math.min(n, 60) + '%, +' + 2 * n + ' skill points'); };
    return kvP('Alacağın taç yalnızca <b>bu turdaki en yüksek lord gücüne</b> bağlıdır: taç = 1 + ⌊√((lord gücü − 2.000) ÷ 1.000)⌋. Kare kök olduğu için lord gücünü 4 katına çıkarmak taçları ancak 2 katına çıkarır.',
      'Crowns depend only on <b>this run’s best lord power</b>: crowns = 1 + ⌊√((lord power − 2,000) ÷ 1,000)⌋. Because of the square root, 4× the lord power gives only 2× the crowns.') +
      kvTablo([kkL('En yüksek lord gücü', 'Best lord power'), kkL('Kazanılan taç', 'Crowns gained')], tab) +
      kvP('<b>Bir taç ne verir?</b>', '<b>What does a crown give?</b>') +
      kvLi([
        ['Üretim +%5 — <b>ilk 40 taç için</b> (en çok +%200).', 'Production +5% — <b>for the first 40 crowns</b> (up to +200%).'],
        ['Asker gücü +%2 — <b>ilk 60 taç için</b> (en çok +%120).', 'Army power +2% — <b>for the first 60 crowns</b> (up to +120%).'],
        ['Taç ağacına 1 puan: 4 dal × 5 seviye = <b>20 taçta dolar</b>. Dallar yeniden doğuşta boşalır, yeniden dağıtırsın.', '1 crown tree point: 4 branches × 5 levels = <b>full at 20 crowns</b>. Branches empty on Rebirth and you spend again.'],
        ['2 yetenek puanı — sınırsız.', '2 skill points — no limit.']
      ]) +
      kvP('Yani 60 taçtan sonra her yeni taç yalnızca 2 yetenek puanı demek. 60 taç tek seferde yaklaşık 3,5 milyon lord gücüyle gelir.',
        'So after 60 crowns each new crown is only 2 skill points. 60 crowns in one go needs about 3.5 million lord power.') +
      kvSen('Şu an <b>' + cr + '</b> taçın var (' + etki(cr) + '). Bu turdaki en yüksek lord gücün <b>' + fmt(P) + '</b>. ' + (g > 0 ? 'Şimdi doğarsan <b>+' + g + '</b> taç alırsın; toplam ' + y + ' taçla: ' + etki(y) + '.' + (g < 60 && cr + g < 60 ? ' Sonraki taç için ' + fmt(kvTacIcin(g + 1)) + ' lord gücü gerekir.' : '') : 'Taç için bu turda en az 2.000 lord gücü gerekir.'),
        'You have <b>' + cr + '</b> crowns (' + etki(cr) + '). This run’s best lord power is <b>' + fmt(P) + '</b>. ' + (g > 0 ? 'Rebirth now gives <b>+' + g + '</b> crowns; with ' + y + ' in total: ' + etki(y) + '.' + (g < 60 && cr + g < 60 ? ' The next crown needs ' + fmt(kvTacIcin(g + 1)) + ' lord power.' : '') : 'You need at least 2,000 lord power this run for a crown.')) +
      kvP('<b>Sıfırlanır:</b> binalar, ordu, kaynaklar, hazine, harikalar, çanta, görevler, fetihler, dalga. <b>Kalır:</b> taçlar, yetenekler, yetenek puanı rekoru, Valhalla ruhları, kalıntılar, kahramanlar, komutan kartları, hanedan, başarımlar, istatistikler.',
        '<b>Resets:</b> buildings, army, resources, treasury, wonders, bag, quests, conquests, wave. <b>Stays:</b> crowns, skills, the skill-point record, Valhalla souls, relics, heroes, commander cards, dynasty, achievements, statistics.');
  }, k: ['yeniden', 'tacagaci'] },
  { id: 'gorev', t: 'g', b: ['Görevler ve ödüller', 'Quests and rewards'], k: ['gorev', 'cark', 'gorevler', 'sezon', 'basarim'] },
  { id: 'canta', t: 'c', b: ['Çanta ve eşyalar', 'Bag and items'], h: function () {
    return kvLi([
      ['⏳ <b>Hızlandırmalar</b> (5 dk, 1 sa, 8 sa): işin yanındaki mor düğme işi bitirecek kadarını kullanır; artan süre yukarı yuvarlanıp 5 dk olarak geri döner. Çanta sekmesinde otomatik kullanım açılabilir.', '⏳ <b>Speed-ups</b> (5 min, 1 h, 8 h): the purple button next to a job uses just enough; leftover time is rounded up and returned as 5 min items. Auto use can be turned on in the Bag tab.'],
      ['Eşyalar Dükkan’dan, günlük çarktan, giriş serisinden, sezon yolundan, lord, ejder ve kuşatma zaferlerinden gelir.', 'Items come from the Shop, daily wheel, login streak, season path and lord, dragon and siege victories.'],
      ['<b>Çanta yeniden doğuşta boşalır.</b> Doğmadan önce hızlandırmaları ve öbür eşyaları kullan.', '<b>The bag is emptied by Rebirth.</b> Use speed-ups and other items before you are reborn.']
    ]);
  } },
  { id: 'arena', t: 'a', b: ['Arena ve lonca', 'Arena and guild'], k: ['arena', 'rakip', 'lonca', 'loncaars', 'loncayardim'] },
  { id: 'profil', t: 'p', b: ['Profil ve kayıt', 'Profile and save'], k: ['posta', 'skor', 'grafik', 'istatistik', 'hesap'] },
  { id: 'strateji', t: 's', b: ['Strateji ipuçları', 'Strategy tips'], h: function () {
    return kvLi([
      ['<b>Önce Ana bina.</b> Çağ sınırını o açar, inşaatı %30’a kadar hızlandırır ve üretimi çarpar.', '<b>Town hall first.</b> It opens the age limit, speeds building by up to 30% and multiplies production.'],
      ['<b>Depoyu boş bırakma, taşırma da.</b> Dolu depo bedava üretimi çöpe atar; uzun ara vermeden önce Depo’yu yükselt.', '<b>Don’t let storage overflow.</b> A full store wastes free output; upgrade the Storehouse before a long break.'],
      ['<b>Yemek ve suyu ordudan önde tut.</b> Biri biterse eğitim durur ve mutluluk 20 düşer.', '<b>Keep food and water ahead of the army.</b> If either runs out training stops and happiness drops 20.'],
      ['<b>Yetenek puanlarını bekletme.</b> Hiçbir şey kaybetmezsin ve yeniden doğuşta kalırlar: Bereket ve Çalışkan eller en hızlı geri dönenler.', '<b>Don’t sit on skill points.</b> Nothing is lost and they survive Rebirth: Bounty and Hard workers pay back fastest.'],
      ['<b>İlk yeniden doğuş:</b> 40–60 taç alabileceğin an (≈1,5–3,5 milyon lord gücü) taçların doğrudan etkisinin çoğunu tek seferde alırsın. Ondan sonrası daha çok yetenek puanı için.', '<b>First Rebirth:</b> once you can get 40–60 crowns (≈1.5–3.5 million lord power) you take most of the crowns’ direct effect in one go. After that it is mostly for skill points.'],
      ['<b>Savaştan önce Arena’da dene.</b> Eşleşme 4 kata kadar fark yaratır; rakibin ezdiği birliği götürme.', '<b>Try in the Arena before fighting.</b> Match-ups make up to a 4× difference; don’t bring what the enemy beats.'],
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
/* Yeniden doğuş kartındaki yazı: taç etkilerinin tavanlarını doğru gösterir */
function kvzRbYaz() {
  const p = $('rbp'); if (!p) return;
  const g = rbGain(), cr = S.cr || 0, y = cr + g;
  const t = kkL('Taç: ' + cr + ' (üretim +%' + 5 * Math.min(cr, 40) + ', asker gücü +%' + 2 * Math.min(cr, 60) + '). Bu turdaki en yüksek lord gücün: ' + fmt(S.rs || 0) + '. ' +
      (g > 0 ? 'Şimdi yeniden doğarsan +' + g + ' taç kazanırsın → toplam ' + y + ' taç: üretim +%' + 5 * Math.min(y, 40) + ', asker gücü +%' + 2 * Math.min(y, 60) + ', +' + 2 * g + ' yetenek puanı. (Taçların üretim etkisi 40, asker etkisi 60 taçta dolar.)' : 'En az 2.000 lord gücü gerekir.') +
      ' Sıfırlanır: binalar, ordu, kaynaklar, hazine, harikalar, çanta, görevler, fetihler. Kalır: taçlar, yetenekler, Valhalla ruhları, kalıntılar, kahramanlar, komutan kartları, istatistikler.',
    'Crowns: ' + cr + ' (production +' + 5 * Math.min(cr, 40) + '%, army power +' + 2 * Math.min(cr, 60) + '%). Your best lord power this run: ' + fmt(S.rs || 0) + '. ' +
      (g > 0 ? 'Rebirth now gives +' + g + ' crowns → ' + y + ' in total: production +' + 5 * Math.min(y, 40) + '%, army power +' + 2 * Math.min(y, 60) + '%, +' + 2 * g + ' skill points. (The production effect fills at 40 crowns, the army effect at 60.)' : 'Needs at least 2,000 lord power.') +
      ' Resets: buildings, army, resources, treasury, wonders, bag, quests, conquests. Stays: crowns, skills, Valhalla souls, relics, heroes, commander cards, statistics.');
  if (p.textContent !== t) p.textContent = t;
  if (!$('kvRb')) { const b = document.createElement('button'); b.id = 'kvRb'; b.type = 'button'; b.className = 'sm g'; b.style.marginLeft = '8px'; b.textContent = '📖 ' + kkL('Taç hesabı', 'Crown maths'); b.addEventListener('click', function () { kvzAc('dogus'); }); const rb = $('rbb'); if (rb) rb.after(b); }
}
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
    a.innerHTML = '<span class="i">📖</span><div><b>' + kkL('Oyun kılavuzu', 'Game guide') + '</b><small>' + kkL('Kurallar, formüller, yeniden doğuş hesabı, strateji', 'Rules, formulas, rebirth maths, strategy') + '</small></div><span>›</span>';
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
  // yeniden doğuş kartı
  if (typeof renderSkills === 'function' && !renderSkills._kv) {
    const eski = renderSkills;
    renderSkills = function () { const r = eski.apply(this, arguments); try { kvzRbYaz(); } catch (e) { } return r; };
    renderSkills._kv = 1;
  }
}
