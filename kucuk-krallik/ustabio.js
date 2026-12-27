/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Üstat bilgi kartı (15.29)
   Üstat sekmesinde bir üstadın portresine ya da adına dokununca açılır: yaşadığı yıllar, kısa biyografi, binası ve etkisi.
   ‹ › okları listedeki bir önceki / sonraki üstada geçer. usta.js'ten sonra yüklenir. */
const USTA_BIO = {
  sinan: ['1490 – 1588', 'Osmanlı baş mimarı. Yarım yüzyılda üç yüzden fazla yapı tasarladı; Süleymaniye’yi kalfalık, Edirne’deki Selimiye’yi ustalık eseri saydı.', 'Chief Ottoman architect. In half a century he designed over three hundred buildings; he called the Süleymaniye his journeyman work and the Selimiye in Edirne his masterpiece.'],
  imhotep: ['MÖ 27. yy', 'Firavun Coser’in veziri ve mimarı. Sakkara’daki basamaklı piramidi, bilinen ilk büyük taş yapıyı tasarladı; sonraki çağlarda hekimlik tanrısı sayıldı.', 'Vizier and architect of Pharaoh Djoser. He designed the step pyramid at Saqqara, the first great stone building known; later ages revered him as a god of medicine.'],
  hippodamos: ['MÖ 498 – 408', 'Miletli şehir plancısı. Sokakları dik açıyla kesişen ızgara planı yaygınlaştırdı; Pire limanını bu düzenle kurdu.', 'City planner from Miletus. He spread the grid plan of streets crossing at right angles and laid out the port of Piraeus this way.'],
  vitruvius: ['MÖ 1. yy', 'Romalı mimar ve mühendis. “Mimarlık Üzerine On Kitap” antik çağdan günümüze kalan tek mimarlık kitabıdır: yapı sağlam, kullanışlı ve güzel olmalıdır.', 'Roman architect and engineer. His “Ten Books on Architecture” is the only architectural treatise surviving from antiquity: a building must be strong, useful and beautiful.'],
  hiram: ['MÖ 10. yy', 'Fenike şehri Sur’un kralı. Lübnan sedirlerini ve usta marangozlarını komşu krallıklara gönderdi; sedir ticareti şehrini zenginleştirdi.', 'King of the Phoenician city of Tyre. He sent Lebanon’s cedars and skilled carpenters to neighbouring kingdoms; the cedar trade made his city rich.'],
  gilgamis: ['MÖ 27. yy (efsane)', 'Uruk kralı ve dünyanın en eski destanının kahramanı. Destanda yoldaşı Enkidu ile Sedir Ormanı’na gider ve dev ağaçları keser.', 'King of Uruk and hero of the world’s oldest epic. In the epic he travels with his companion Enkidu to the Cedar Forest and fells the giant trees.'],
  luban: ['MÖ 507 – 444', 'Çinli marangoz ve mucit; Çin’de yapı ustalarının piri sayılır. Testere, gönye ve mürekkepli çırpı ipinin bulunuşu ona bağlanır.', 'Chinese carpenter and inventor, revered in China as the patron of builders. The saw, the square and the ink line are credited to him.'],
  daidalos: ['efsane', 'Yunan mitolojisinin usta zanaatkârı. Girit’te Minotor için Labirent’i kurdu; oğlu İkaros’la kaçmak için balmumu ve tüyden kanatlar yaptı.', 'The master craftsman of Greek myth. He built the Labyrinth for the Minotaur on Crete and made wings of wax and feathers to escape with his son Icarus.'],
  hemiunu: ['MÖ 26. yy', 'Firavun Keops’un veziri. Gize’deki Büyük Piramit’in yapımını yönettiği kabul edilir: iki milyondan fazla taş blok.', 'Vizier of Pharaoh Khufu. He is believed to have directed the building of the Great Pyramid at Giza: more than two million stone blocks.'],
  ferhat: ['efsane', 'Ferhat ile Şirin’in kahramanı. Sevdiğine kavuşmak için dağı delip şehre su getirdiği anlatılır; Amasya’daki su kanalı onun adını taşır.', 'Hero of the tale of Ferhat and Shirin. To win his beloved he is said to have cut through a mountain to bring water to the city; the water channel at Amasya bears his name.'],
  phidias: ['MÖ 480 – 430', 'Atinalı heykeltıraş. Parthenon’un heykel işlerini yönetti; Olympia’daki Zeus heykeli antik dünyanın yedi harikasından biriydi.', 'Athenian sculptor. He directed the sculpture of the Parthenon; his statue of Zeus at Olympia was one of the seven wonders of the ancient world.'],
  michelangelo: ['1475 – 1564', 'Floransalı heykeltıraş, ressam ve mimar. Davut ve Pietà’yı mermerden çıkardı; heykelin taşın içinde hazır beklediğini söylerdi.', 'Florentine sculptor, painter and architect. He carved David and the Pietà from marble and said the statue was already waiting inside the stone.'],
  masamune: ['1264 – 1343', 'Japonya’nın en ünlü kılıç ustası. Katlanarak dövülmüş çelikten kılıçları hem keskinliği hem güzelliğiyle ölçü sayıldı.', 'Japan’s most famous swordsmith. His blades of folded steel became the standard for both sharpness and beauty.'],
  kawa: ['efsane', 'İran destanlarının demircisi. Zalim Dehhak’a karşı ayaklanırken deri önlüğünü mızrağına bayrak yaptı; bu bayrak yüzyıllarca krallık sancağı oldu.', 'The blacksmith of Persian legend. Rising against the tyrant Zahhak he raised his leather apron on a spear as a banner; it served as the royal standard for centuries.'],
  cincinnatus: ['MÖ 519 – 430', 'Romalı devlet adamı. Tarlasını sürerken diktatör seçildi, on altı günde düşmanı yenip görevi bıraktı ve çiftliğine döndü.', 'Roman statesman. Called from his plough to be dictator, he defeated the enemy in sixteen days, laid down his office and went back to his farm.'],
  avvam: ['12. yy', 'Sevillalı tarım bilgini. “Kitâbü’l-Filâha” adlı eserinde toprak, sulama, aşılama ve yüzlerce bitkinin yetiştirilmesini anlattı.', 'Agronomist of Seville. In his “Book of Agriculture” he described soils, irrigation, grafting and the growing of hundreds of plants.'],
  cezeri: ['1136 – 1206', 'Artuklu sarayının baş mühendisi. Su saatleri, su yükselten makineler ve kendiliğinden çalışan düzenekler tasarladı; krank-biyel düzeneğini kullandı.', 'Chief engineer of the Artuqid court. He designed water clocks, water-raising machines and automata, and made use of the crank and connecting rod.'],
  frontinus: ['35 – 103', 'Roma’nın su yolları sorumlusu. Kemerlerin ölçümünü, bakımını ve kaçak kullanımını anlatan raporu günümüze ulaştı.', 'Rome’s water commissioner. His report on measuring, maintaining and policing the aqueducts survives to this day.'],
  agrippa: ['MÖ 63 – 12', 'Augustus’un generali ve yapı ustası. Roma’ya yeni su kemerleri, hamamlar, depolar ve ilk Pantheon’u kazandırdı.', 'General and builder for Augustus. He gave Rome new aqueducts, baths, warehouses and the first Pantheon.'],
  sokollu: ['1506 – 1579', 'Üç padişaha sadrazamlık etti. Ticaret yolları boyunca köprüler ve kervansaraylar yaptırdı; Drina Köprüsü onun eseridir.', 'Grand vizier to three sultans. He had bridges and caravanserais built along the trade roads; the Drina Bridge is his work.'],
  marcopolo: ['1254 – 1324', 'Venedikli tüccar. İpek Yolu’ndan Çin’e gitti, Kubilay Han’ın sarayında yıllarca kaldı; anlattıkları Avrupa’nın Asya’ya bakışını değiştirdi.', 'Venetian merchant. He travelled the Silk Road to China and spent years at the court of Kublai Khan; his account changed how Europe saw Asia.'],
  fugger: ['1459 – 1525', 'Augsburglu tüccar ve banker. Maden ve kredi işleriyle çağının en zengin insanı oldu; krallar ve imparatorlar ona borçlandı.', 'Merchant and banker of Augsburg. Mining and lending made him the richest man of his age; kings and emperors were in his debt.'],
  nizamulmulk: ['1018 – 1092', 'Büyük Selçuklu veziri. Devlet yönetimini “Siyasetnâme”de yazdı, vergi ve toprak düzenini kurdu, Nizamiye medreselerini açtı.', 'Vizier of the Great Seljuks. He set out the art of government in the “Siyasatnama”, organised taxes and land, and founded the Nizamiyya madrasas.'],
  colbert: ['1619 – 1683', 'XIV. Louis’nin maliye bakanı. Vergi toplamayı düzene soktu, sanayiyi ve ticareti destekledi; hazineyi yeniden doldurdu.', 'Finance minister of Louis XIV. He put tax collection in order, backed industry and trade, and refilled the treasury.'],
  ulugbey: ['1394 – 1449', 'Timurlu hükümdarı ve gökbilimci. Semerkant’ta kurduğu rasathanede binden fazla yıldızın yerini çağının en doğru ölçümleriyle kaydetti.', 'Timurid ruler and astronomer. At his observatory in Samarkand he recorded the positions of over a thousand stars with the most accurate measurements of his time.'],
  aristoteles: ['MÖ 384 – 322', 'Yunan filozofu, Platon’un öğrencisi, İskender’in hocası. Atina’da Lise’yi kurdu; mantıktan canlılara kadar her alanda yazdı.', 'Greek philosopher, pupil of Plato and tutor of Alexander. He founded the Lyceum in Athens and wrote on everything from logic to living things.'],
  ibnisina: ['980 – 1037', 'Hekim ve filozof. “Tıbbın Kanunu” Doğu’da ve Batı’da yüzyıllarca ders kitabı olarak okutuldu.', 'Physician and philosopher. His “Canon of Medicine” was taught as a textbook in East and West for centuries.'],
  hipokrat: ['MÖ 460 – 370', 'Koslu hekim. Hastalığı doğal nedenlerle açıkladı, hastayı gözlemlemeyi öğretti; hekimlik andı onun adını taşır.', 'Physician of Kos. He explained disease by natural causes and taught the observation of the patient; the physicians’ oath bears his name.'],
  leonidas: ['MÖ 540 – 480', 'Sparta kralı. Thermopylai geçidinde üç yüz Spartalı ve müttefikleriyle çok büyük bir orduyu günlerce durdurdu.', 'King of Sparta. At the pass of Thermopylae, with three hundred Spartans and their allies, he held off a vast army for days.'],
  marius: ['MÖ 157 – 86', 'Yedi kez konsül seçilen Romalı general. Orduyu yeniden düzenledi: asker yükünü kendi taşıdı, eğitim ve donanım birörnek oldu.', 'Roman general, seven times consul. He reorganised the army: soldiers carried their own kit, and training and equipment were made uniform.'],
  filip: ['MÖ 382 – 336', 'Makedonya kralı, İskender’in babası. Uzun mızraklı (sarissa) falanksı kurdu ve Yunan şehirlerini tek çatı altında topladı.', 'King of Macedon, father of Alexander. He created the phalanx of long pikes (sarissas) and brought the Greek cities under one leadership.'],
  epaminondas: ['MÖ 418 – 362', 'Thebaili general. Leuktra’da (MÖ 371) bir kanadı derin tutan eğik düzenle yenilmez sayılan Sparta ordusunu yendi.', 'Theban general. At Leuctra (371 BC) his oblique order, with one wing massed deep, beat the Spartan army thought to be invincible.'],
  tozkoparan: ['16. yy', 'Osmanlı kemankeşi. İstanbul Okmeydanı’nda diktirdiği menzil taşları, yüzyıllarca geçilemeyen atışlarını gösterir.', 'Ottoman master archer. The range stones raised for him at Okmeydanı in Istanbul mark shots that went unbeaten for centuries.'],
  tametomo: ['1139 – 1170', 'Minamoto klanından samuray okçu. Olağanüstü büyük yayı ve tek okla bir gemiyi batırdığını anlatan efsanelerle tanınır.', 'Samurai archer of the Minamoto clan. He is known for his enormous bow and the legend that he sank a ship with a single arrow.'],
  subutay: ['1175 – 1248', 'Cengiz Han’ın generali. Yirmiden fazla seferde Çin’den Macaristan’a uzanan toprakları aldı; birbirinden çok uzak orduları aynı güne denk getirirdi.', 'General of Genghis Khan. In over twenty campaigns he took lands from China to Hungary and could bring widely separated armies together on the same day.'],
  sobieski: ['1629 – 1696', 'Lehistan kralı. 1683’te Viyana önünde kanatlı süvarilerinin (hüsarlar) başında tarihin en büyük süvari hücumlarından birini yönetti.', 'King of Poland. Before Vienna in 1683 he led his winged hussars in one of the largest cavalry charges in history.'],
  arsimet: ['MÖ 287 – 212', 'Sirakuzalı matematikçi ve mucit. Kaldıraç ve suyun kaldırma yasasını buldu; şehrini savunmak için mancınıklar ve gemi kaldıran pençeler yaptı.', 'Mathematician and inventor of Syracuse. He found the laws of the lever and of buoyancy, and built catapults and ship-lifting claws to defend his city.'],
  urban: ['15. yy', 'Macar top dökümcüsü. 1453’te İstanbul surlarını döven dev tunç topu (Şahi) II. Mehmed için Edirne’de döktü.', 'Hungarian cannon founder. In Edirne he cast for Mehmed II the giant bronze gun that battered the walls of Constantinople in 1453.'],
  anthemios: ['5. yy', 'Doğu Roma’nın başvalisi. İmparatorun çocukluğunda devleti yönetti ve 413’te İstanbul’un kara surlarını yaptırdı; surlar bin yıl dayandı.', 'Praetorian prefect of the Eastern Roman Empire. He governed during the emperor’s childhood and in 413 built the land walls of Constantinople, which held for a thousand years.'],
  qin: ['MÖ 259 – 210', 'Çin’i ilk kez birleştiren imparator. Yazıyı, ölçüleri ve parayı tekleştirdi; kuzey duvarlarını birleştirerek Çin Seddi’nin ilk hattını kurdu.', 'The emperor who first unified China. He standardised script, measures and coinage, and joined the northern walls into the first line of the Great Wall.'],
  hadrianus: ['76 – 138', 'Roma imparatoru. Fetih yerine sınırları sağlamlaştırmayı seçti; Britanya’yı boydan boya kesen duvar onun adını taşır.', 'Roman emperor. He chose to secure the frontiers rather than conquer; the wall across Britain bears his name.'],
  pirireis: ['1465 – 1553', 'Osmanlı denizcisi ve haritacı. 1513’te çizdiği dünya haritası Amerika kıyılarını gösterir; “Kitâb-ı Bahriye” Akdeniz’in liman liman rehberidir.', 'Ottoman seaman and cartographer. His world map of 1513 shows the coasts of America; his “Book of Navigation” is a port-by-port guide to the Mediterranean.']
};
function ustaBilgiSira() {
  const L = []; try { document.querySelectorAll('#ustaP [data-ub],#ustaP [data-uk]').forEach(function (e) { const i = e.dataset.ub || e.dataset.uk; if (L.indexOf(i) < 0) L.push(i); }); } catch (e) { }
  return L.length ? L : KK_USTA.map(function (u) { return u.id; });
}
function ustaBilgi(id) {
  const u = ustaDef(id); if (!u || typeof kkMAc !== 'function') return;
  const B = USTA_BIO[id] || [], var_ = ustaVar(u), yer = ustaNerede(u);
  const durum = var_
    ? '<span>' + kkL('Sv ', 'Lv ') + ustaSv(u) + '/' + ustaCap(u) + ' · <span class="usty">' + ustaYildizYaz(u) + '</span></span><span>' + (yer && D[yer] ? '🏠 ' + kkEsc(kkT(D[yer].n)) + ': ' + kkEsc(ustaEtki(u, yer)) + (yer === u.b ? '' : kkL(' (yarım etki)', ' (half effect)')) : '💤 ' + kkL('Boşta', 'Idle')) + '</span>'
    : '<span>🔒 ' + kkL('Henüz gelmedi · üstat çağrısıyla gelir', 'Not yet arrived · comes from a master call') + '</span>';
  const h = '<div class="ustbg"><button class="ustok" data-ubg="-1" aria-label="' + kkL('Önceki', 'Previous') + '">‹</button>' +
    '<div class="ustbk">' + (USTA_RESIM[u.id] ? '<img loading="lazy" class="ustbr" src="kucuk-krallik/usta/' + u.id + '.webp" alt="">' : '<span class="ustbe">' + u.i + '</span>') +
    '<b>' + kkEsc(ustaAd(u)) + '</b><small>' + kkEsc(B[0] || '') + (B[0] ? ' · ' : '') + kkEsc(kkL(u.d, u.de)) + '</small>' +
    '<p>' + kkEsc(B[1] ? kkL(B[1], B[2]) : '') + '</p>' +
    '<div class="ustbd"><span>🏛️ ' + kkL('Kendi binası: ', 'Home building: ') + '<b>' + kkEsc(kkT(D[u.b].n)) + '</b> · ' + kkEsc(ustaEtki(u, u.b)) + (var_ ? '' : kkL(' (Sv 1)', ' (Lv 1)')) + '</span>' + durum + '</div></div>' +
    '<button class="ustok" data-ubg="1" aria-label="' + kkL('Sonraki', 'Next') + '">›</button></div>' +
    (var_ ? '<div class="btns" style="margin-top:10px;justify-content:flex-end"><button class="sm g" data-uba="' + u.id + '">' + kkL('Ata', 'Assign') + '</button></div>' : '');
  kkMAc('🧑‍🎨 ' + kkEsc(ustaAd(u)), h, function (e, b) {
    if (!b) return;
    if (b.dataset.ubg) { const L = ustaBilgiSira(), i = L.indexOf(id), n = L[((i < 0 ? 0 : i) + (+b.dataset.ubg) + L.length) % L.length]; try { sfx('tap'); } catch (x) { } return ustaBilgi(n); }
    if (b.dataset.uba) { if (!D[u.b] || !(S.lv[u.b] >= 1)) return toast(kkL('Önce ' + kkT(D[u.b].n) + ' binasını kur', 'Build the ' + kkT(D[u.b].n) + ' first')); kahBinaPencere(u.b); }
  });
}
function ustaBioInit() {
  if (window._ustaBio) return; window._ustaBio = 1;
  const st = document.createElement('style');
  st.textContent = '.ustbg{display:flex;align-items:center;gap:4px;margin:0 -8px}.ustbk{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;text-align:center;gap:4px}' +
    '.ustbr{width:min(220px,62%);aspect-ratio:1;object-fit:cover;border-radius:50%;box-sizing:border-box;border:3px solid var(--gold,#C9A145);box-shadow:0 2px 8px rgba(0,0,0,.4);cursor:zoom-in}.ustbe{font-size:84px;line-height:1.1}' +
    '.ustbk>b{font-size:18px;margin-top:4px}.ustbk>small{color:var(--mute);font-size:12.5px}.ustbk>p{margin:4px 0;font-size:13.5px;line-height:1.5;text-align:left}' +
    '.ustbd{align-self:stretch;display:flex;flex-direction:column;gap:3px;text-align:left;font-size:13px;font-weight:600;border-top:1px dashed var(--line);padding-top:8px}' +
    '#kkM .ustok,#kkM .kmkok{flex:0 0 30px!important;width:30px!important;min-width:0!important;height:54px!important;min-height:0!important;margin:0!important;padding:0!important;border-radius:10px!important;border:1px solid var(--line)!important;background:var(--card)!important;box-shadow:none!important;font-size:24px!important;line-height:1!important;font-weight:800!important;color:var(--ink,inherit)!important;cursor:pointer}' +
    '.kmkgz{display:flex;align-items:center;gap:4px;margin:0 -8px}.kmkgz>.kmkdt{flex:1;min-width:0}' +
    '#ustaP [data-ub]{cursor:pointer}';
  document.head.appendChild(st);
  document.addEventListener('click', function (e) {
    const t = e.target.closest && e.target.closest('#ustaP [data-ub]'); if (!t || e.target.closest('button')) return;
    ustaBilgi(t.dataset.ub);
  });
}
