/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Adam Asmaca — konusu verilen gizli kelimeyi harf harf tahmin et. 6 yanlışta adam asılır. Konular: hayvanlar, meyve ve sebzeler,
   meslekler, ülkeler, iller, ev eşyaları, spor, yiyecekler, doğa, müzik aletleri. Serbest oyunda seri tutulur; günün kelimesi herkese aynı.
   Her kelimede bir ipucu hakkı (bir harfi açar). Türkçe klavye ve fiziksel klavye desteği. */
(function () {
'use strict';
const KONU = {
  'Hayvanlar': 'ASLAN KAPLAN ZÜRAFA FİL ZEBRA PENGUEN KARTAL BAYKUŞ KAPLUMBAĞA YUNUS AHTAPOT KANGURU ÖRDEK TAVŞAN SİNCAP KİRPİ GERGEDAN SU AYGIRI LEYLEK FLAMİNGO PAPAĞAN TİMSAH KERTENKELE KELEBEK ARI KARINCA ÇEKİRGE UĞUR BÖCEĞİ MARTI KANARYA DEVEKUŞU GORİL ŞEMPANZE PANDA KOALA TİLKİ KURT AYI GEYİK KEÇİ KOYUN İNEK AT EŞEK DEVE MANDA HİNDİ HOROZ GÜVERCİN SERÇE BALİNA KÖPEKBALIĞI DENİZATI YENGEÇ ISTAKOZ SALYANGOZ SOLUCAN KAMELYON SÜNGER',
  'Meyve ve sebze': 'ELMA ARMUT KİRAZ VİŞNE ÇİLEK KARPUZ KAVUN ÜZÜM İNCİR NAR AYVA MUZ PORTAKAL MANDALİNA LİMON GREYFURT ŞEFTALİ KAYISI ERİK DUT BÖĞÜRTLEN AHUDUDU ANANAS KİVİ AVOKADO HURMA DOMATES SALATALIK BİBER PATLICAN KABAK HAVUÇ PATATES SOĞAN SARIMSAK ISPANAK PIRASA LAHANA KARNABAHAR BROKOLİ BEZELYE FASULYE BAMYA ENGİNAR KEREVİZ TURP MARUL ROKA MAYDANOZ DEREOTU NANE MISIR BRÜKSEL LAHANASI',
  'Meslekler': 'DOKTOR HEMŞİRE ÖĞRETMEN MÜHENDİS MİMAR AVUKAT HAKİM POLİS İTFAİYECİ PİLOT KAPTAN AŞÇI GARSON FIRINCI KASAP MANAV BERBER KUAFÖR TERZİ MARANGOZ ELEKTRİKÇİ TESİSATÇI BOYACI ÇİFTÇİ ÇOBAN BALIKÇI POSTACI ŞOFÖR MUHASEBECİ ECZACI DİŞÇİ VETERİNER GAZETECİ FOTOĞRAFÇI RESSAM HEYKELTIRAŞ MÜZİSYEN OYUNCU YÖNETMEN YAZAR ŞAİR ÇEVİRMEN KÜTÜPHANECİ ARKEOLOG ASTRONOT BİLİM İNSANI PSİKOLOG TASARIMCI PROGRAMCI KUYUMCU SAATÇİ ÇİÇEKÇİ BAHÇIVAN',
  'Ülkeler': 'TÜRKİYE ALMANYA FRANSA İTALYA İSPANYA PORTEKİZ HOLLANDA BELÇİKA İSVİÇRE AVUSTURYA YUNANİSTAN BULGARİSTAN ROMANYA MACARİSTAN POLONYA NORVEÇ İSVEÇ FİNLANDİYA DANİMARKA İZLANDA İRLANDA RUSYA UKRAYNA GÜRCİSTAN AZERBAYCAN KAZAKİSTAN ÖZBEKİSTAN JAPONYA ÇİN HİNDİSTAN ENDONEZYA MALEZYA TAYLAND VİETNAM PAKİSTAN İRAN IRAK SURİYE MISIR FAS TUNUS CEZAYİR NİJERYA KENYA ETİYOPYA BREZİLYA ARJANTİN MEKSİKA KANADA ŞİLİ PERU KOLOMBİYA AVUSTRALYA',
  'İller': 'ADANA ANKARA ANTALYA AYDIN BALIKESİR BURSA ÇANAKKALE DENİZLİ DİYARBAKIR EDİRNE ERZURUM ESKİŞEHİR GAZİANTEP HATAY ISPARTA MERSİN İSTANBUL İZMİR KARS KASTAMONU KAYSERİ KONYA MALATYA MANİSA MARDİN MUĞLA NEVŞEHİR ORDU RİZE SAMSUN SİNOP SİVAS TRABZON ŞANLIURFA VAN YOZGAT ZONGULDAK AKSARAY KARAMAN KIRIKKALE BATMAN ŞIRNAK BARTIN ARDAHAN IĞDIR YALOVA KARABÜK KİLİS OSMANİYE DÜZCE AMASYA ARTVİN BOLU BURDUR ÇORUM ELAZIĞ ERZİNCAN GİRESUN GÜMÜŞHANE HAKKARİ KIRKLARELİ KIRŞEHİR KOCAELİ KÜTAHYA SAKARYA TEKİRDAĞ TOKAT TUNCELİ UŞAK BAYBURT',
  'Ev eşyaları': 'MASA SANDALYE KOLTUK KANEPE YATAK DOLAP KİTAPLIK HALI PERDE AYNA LAMBA AVİZE ABAJUR YASTIK YORGAN BATTANİYE ÇARŞAF HAVLU TABAK BARDAK ÇATAL KAŞIK BIÇAK TENCERE TAVA ÇAYDANLIK DEMLİK FIRIN BUZDOLABI ÇAMAŞIR MAKİNESİ BULAŞIK MAKİNESİ SÜPÜRGE ÜTÜ TELEVİZYON KUMANDA SAAT VAZO ŞEMSİYE ASKILIK PASPAS KOVA MERDİVEN ÇEKMECE KOMODİN SEHPA TERMOS SÜZGEÇ RENDE OKLAVA',
  'Spor': 'FUTBOL BASKETBOL VOLEYBOL HENTBOL TENİS MASA TENİSİ BADMINTON YÜZME ATLETİZM MARATON GÜREŞ BOKS KARATE JUDO TEKVANDO OKÇULUK ESKRİM JİMNASTİK HALTER BİSİKLET KAYAK SÖRF YELKEN KÜREK DALIŞ TIRMANIŞ GOLF HOKEY BEYZBOL RUGBİ SATRANÇ BİNİCİLİK TRİATLON CİRİT KAYAK ATLAMA PATEN KANO SUTOPU',
  'Yiyecekler': 'KÖFTE KEBAP LAHMACUN PİDE MANTI BÖREK SİMİT POĞAÇA GÖZLEME MENEMEN ÇORBA PİLAV BULGUR MAKARNA DOLMA SARMA KARNIYARIK İMAM BAYILDI HÜNKAR BEĞENDİ İSKENDER ADANA KEBAP ÇİĞ KÖFTE MERCİMEK BAKLAVA KÜNEFE SÜTLAÇ AŞURE LOKUM HELVA REVANİ KADAYIF LOKMA TULUMBA DONDURMA YOĞURT AYRAN PEYNİR ZEYTİN SUCUK PASTIRMA KAYMAK BAL REÇEL TARHANA MİDYE DOLMA HAMSİ ŞAKŞUKA CACIK HUMUS KISIR ACILI EZME',
  'Doğa': 'DAĞ TEPE OVA VADİ KANYON ŞELALE IRMAK DERE GÖL DENİZ OKYANUS KÖRFEZ BOĞAZ ADA YARIMADA PLAJ ÇÖL VAHA ORMAN ÇAYIR BATAKLIK MAĞARA YANARDAĞ BUZUL ÇIĞ GÖKKUŞAĞI BULUT YAĞMUR KAR DOLU ŞİMŞEK GÖK GÜRÜLTÜSÜ FIRTINA KASIRGA RÜZGAR SİS ÇİY GÜNEŞ AY YILDIZ GEZEGEN KUYRUKLU YILDIZ ŞAFAK GÜN BATIMI ÇAM MEŞE ÇINAR SÖĞÜT LALE PAPATYA GÜL MENEKŞE',
  'Müzik aletleri': 'BAĞLAMA SAZ UD KANUN NEY KEMENÇE KEMAN VİYOLA ÇELLO KONTRBAS GİTAR PİYANO ORG AKORDEON MIZIKA FLÜT KLARNET OBUA FAGOT SAKSAFON TROMPET TROMBON KORNO TUBA DAVUL DARBUKA DEF TEF ZİL ARP ZURNA KAVAL TULUM MANDOLİN BANJO KSİLOFON TAMBUR BENDİR KASTANYET'
};
/* çok kelimeli adlar için boşluklar korunur: sözlükte iki kelimelik adları elle birleştir */
const IKILI = ['SU AYGIRI', 'UĞUR BÖCEĞİ', 'BRÜKSEL LAHANASI', 'BİLİM İNSANI', 'ÇAMAŞIR MAKİNESİ', 'BULAŞIK MAKİNESİ', 'MASA TENİSİ', 'KAYAK ATLAMA', 'İMAM BAYILDI', 'HÜNKAR BEĞENDİ', 'ADANA KEBAP', 'ÇİĞ KÖFTE', 'MİDYE DOLMA', 'ACILI EZME', 'GÖK GÜRÜLTÜSÜ', 'KUYRUKLU YILDIZ', 'GÜN BATIMI'];
function kelimeler(metin) { let s = ' ' + metin + ' '; const L = []; for (const ik of IKILI) if (s.includes(' ' + ik + ' ')) { L.push(ik); s = s.replace(' ' + ik + ' ', ' '); } return L.concat(s.trim().split(/\s+/).filter(Boolean)); }
const SOZ = Object.fromEntries(Object.entries(KONU).map(([k, v]) => [k, [...new Set(kelimeler(v))]]));
const KONU_EN = {"Animals": "LION,TIGER,GIRAFFE,ELEPHANT,ZEBRA,PENGUIN,EAGLE,OWL,TURTLE,DOLPHIN,OCTOPUS,KANGAROO,DUCK,RABBIT,SQUIRREL,HEDGEHOG,RHINOCEROS,HIPPOPOTAMUS,STORK,FLAMINGO,PARROT,CROCODILE,LIZARD,BUTTERFLY,BEE,ANT,GRASSHOPPER,LADYBUG,SEAGULL,CANARY,OSTRICH,GORILLA,CHIMPANZEE,PANDA,KOALA,FOX,WOLF,BEAR,DEER,GOAT,SHEEP,COW,HORSE,DONKEY,CAMEL,BUFFALO,TURKEY,ROOSTER,PIGEON,SPARROW,WHALE,SHARK,SEAHORSE,CRAB,LOBSTER,SNAIL,EARTHWORM,CHAMELEON,JELLYFISH,POLAR BEAR", "Fruit and veg": "APPLE,PEAR,CHERRY,STRAWBERRY,WATERMELON,MELON,GRAPE,FIG,POMEGRANATE,QUINCE,BANANA,ORANGE,TANGERINE,LEMON,GRAPEFRUIT,PEACH,APRICOT,PLUM,MULBERRY,BLACKBERRY,RASPBERRY,PINEAPPLE,KIWI,AVOCADO,DATE,MANGO,PAPAYA,COCONUT,TOMATO,CUCUMBER,PEPPER,EGGPLANT,ZUCCHINI,CARROT,POTATO,ONION,GARLIC,SPINACH,LEEK,CABBAGE,CAULIFLOWER,BROCCOLI,PEAS,BEANS,OKRA,ARTICHOKE,CELERY,RADISH,LETTUCE,ROCKET,PARSLEY,DILL,MINT,CORN,PUMPKIN,BRUSSELS SPROUTS,SWEET POTATO", "Jobs": "DOCTOR,NURSE,TEACHER,ENGINEER,ARCHITECT,LAWYER,JUDGE,POLICE OFFICER,FIREFIGHTER,PILOT,CAPTAIN,CHEF,WAITER,BAKER,BUTCHER,BARBER,HAIRDRESSER,TAILOR,CARPENTER,ELECTRICIAN,PLUMBER,PAINTER,FARMER,SHEPHERD,FISHERMAN,POSTMAN,DRIVER,ACCOUNTANT,PHARMACIST,DENTIST,VETERINARIAN,JOURNALIST,PHOTOGRAPHER,SCULPTOR,MUSICIAN,ACTOR,DIRECTOR,WRITER,POET,TRANSLATOR,LIBRARIAN,ARCHAEOLOGIST,ASTRONAUT,SCIENTIST,PSYCHOLOGIST,DESIGNER,PROGRAMMER,JEWELLER,FLORIST,GARDENER,MECHANIC,LIFEGUARD", "Countries": "TURKEY,GERMANY,FRANCE,ITALY,SPAIN,PORTUGAL,NETHERLANDS,BELGIUM,SWITZERLAND,AUSTRIA,GREECE,BULGARIA,ROMANIA,HUNGARY,POLAND,NORWAY,SWEDEN,FINLAND,DENMARK,ICELAND,IRELAND,RUSSIA,UKRAINE,GEORGIA,AZERBAIJAN,KAZAKHSTAN,UZBEKISTAN,JAPAN,CHINA,INDIA,INDONESIA,MALAYSIA,THAILAND,VIETNAM,PAKISTAN,IRAN,IRAQ,SYRIA,EGYPT,MOROCCO,TUNISIA,ALGERIA,NIGERIA,KENYA,ETHIOPIA,BRAZIL,ARGENTINA,MEXICO,CANADA,CHILE,PERU,COLOMBIA,AUSTRALIA,NEW ZEALAND,SOUTH AFRICA,UNITED KINGDOM", "Cities": "LONDON,PARIS,BERLIN,ROME,MADRID,LISBON,AMSTERDAM,BRUSSELS,VIENNA,PRAGUE,BUDAPEST,WARSAW,ATHENS,ISTANBUL,ANKARA,MOSCOW,DUBLIN,EDINBURGH,STOCKHOLM,OSLO,COPENHAGEN,HELSINKI,TOKYO,BEIJING,SHANGHAI,SEOUL,BANGKOK,SINGAPORE,DUBAI,CAIRO,NAIROBI,LAGOS,SYDNEY,MELBOURNE,TORONTO,VANCOUVER,MONTREAL,CHICAGO,BOSTON,SEATTLE,MIAMI,HOUSTON,MEXICO CITY,LIMA,SANTIAGO,BUENOS AIRES,RIO DE JANEIRO,NEW YORK,LOS ANGELES,SAN FRANCISCO,CAPE TOWN,VENICE,FLORENCE,BARCELONA,MUNICH,ZURICH", "At home": "TABLE,CHAIR,ARMCHAIR,SOFA,BED,WARDROBE,BOOKSHELF,CARPET,CURTAIN,MIRROR,LAMP,CHANDELIER,PILLOW,BLANKET,DUVET,SHEET,TOWEL,PLATE,GLASS,FORK,SPOON,KNIFE,SAUCEPAN,FRYING PAN,KETTLE,TEAPOT,OVEN,FRIDGE,WASHING MACHINE,DISHWASHER,VACUUM CLEANER,IRON,TELEVISION,REMOTE CONTROL,CLOCK,VASE,UMBRELLA,COAT HANGER,DOORMAT,BUCKET,LADDER,DRAWER,NIGHTSTAND,COFFEE TABLE,FLASK,COLANDER,GRATER,ROLLING PIN,TOASTER,MICROWAVE,TOOTHBRUSH,BATHTUB", "Sports": "FOOTBALL,BASKETBALL,VOLLEYBALL,HANDBALL,TENNIS,TABLE TENNIS,BADMINTON,SWIMMING,ATHLETICS,MARATHON,WRESTLING,BOXING,KARATE,JUDO,TAEKWONDO,ARCHERY,FENCING,GYMNASTICS,WEIGHTLIFTING,CYCLING,SKIING,SURFING,SAILING,ROWING,DIVING,CLIMBING,GOLF,HOCKEY,BASEBALL,RUGBY,CHESS,HORSE RIDING,TRIATHLON,SKATEBOARDING,ICE SKATING,CANOEING,WATER POLO,CRICKET,BOWLING,SNOOKER,DARTS,SNOWBOARDING", "Food": "PIZZA,PASTA,SPAGHETTI,LASAGNE,BURGER,SANDWICH,PANCAKE,WAFFLE,OMELETTE,SOUP,RICE,NOODLES,SUSHI,CURRY,TACO,BURRITO,KEBAB,MEATBALL,SAUSAGE,BACON,STEAK,CHICKEN WINGS,FISH AND CHIPS,SALAD,BREAD,CROISSANT,BAGEL,MUFFIN,CUPCAKE,BROWNIE,CHEESECAKE,DOUGHNUT,COOKIE,CHOCOLATE,ICE CREAM,YOGURT,CHEESE,BUTTER,HONEY,JAM,POPCORN,PRETZEL,PORRIDGE,CEREAL,DUMPLINGS,BAKLAVA,HUMMUS,FALAFEL,LEMONADE,MILKSHAKE", "Nature": "MOUNTAIN,HILL,PLAIN,VALLEY,CANYON,WATERFALL,RIVER,STREAM,LAKE,SEA,OCEAN,GULF,STRAIT,ISLAND,PENINSULA,BEACH,DESERT,OASIS,FOREST,MEADOW,SWAMP,CAVE,VOLCANO,GLACIER,AVALANCHE,RAINBOW,CLOUD,RAIN,SNOW,HAIL,LIGHTNING,THUNDER,STORM,HURRICANE,WIND,FOG,DEW,SUN,MOON,STAR,PLANET,COMET,SUNRISE,SUNSET,PINE,OAK,WILLOW,TULIP,DAISY,ROSE,VIOLET,SUNFLOWER,MAPLE,CORAL REEF", "Instruments": "GUITAR,PIANO,VIOLIN,VIOLA,CELLO,DOUBLE BASS,ORGAN,ACCORDION,HARMONICA,FLUTE,CLARINET,OBOE,BASSOON,SAXOPHONE,TRUMPET,TROMBONE,FRENCH HORN,TUBA,DRUM,TAMBOURINE,CYMBAL,HARP,MANDOLIN,BANJO,XYLOPHONE,CASTANETS,UKULELE,BAGPIPES,SITAR,TRIANGLE,KEYBOARD,RECORDER,MARIMBA,BONGO,LUTE,OUD,ZITHER,GLOCKENSPIEL"};
const SOZ_EN = Object.fromEntries(Object.entries(KONU_EN).map(([k, v]) => [k, [...new Set(v.split(","))]]));
const HARF_EN = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split(""), KLAVYE_EN = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"];
const HARF = 'ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ'.split('');
const KLAVYE = ['ERTYUIOPĞÜ', 'ASDFGHJKLŞİ', 'ZCVBNMÖÇ'];
if (typeof module !== 'undefined' && module.exports) { module.exports = { SOZ, HARF, SOZ_EN }; return; }
if (!window.registerGame) return;
const gun = () => window.Seri ? Seri.bugun() : Math.floor(Date.now() / 864e5);
function rng(t) { return () => { t = (t + 0x6D2B79F5) | 0; let x = Math.imul(t ^ (t >>> 15), 1 | t); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; }
const CSS = `
.aa-mount{padding:8px!important;align-items:stretch!important;justify-content:flex-start!important}
.aa{width:min(520px,100%);margin:0 auto;display:flex;flex-direction:column;gap:9px;-webkit-user-select:none;user-select:none}
.aa-ust{display:flex;gap:6px;align-items:center}.aa-ust>button{flex:none;height:40px;padding:0 12px;border-radius:12px;background:var(--bg2);font-weight:800;font-size:14px;color:var(--ink)}.aa-ust .aa-k{flex:1;text-align:center;font-weight:800;font-size:13.5px;color:var(--ink-soft)}.aa-ust .aa-k b{color:var(--accent-ink);font-size:15px}
.aa-sahne{display:flex;justify-content:center}.aa-sahne svg{width:min(210px,52vw);height:auto}
.aa-sahne .p{opacity:0;transition:opacity .25s}.aa-sahne .p.g{opacity:1}
.aa-kel{display:flex;flex-wrap:wrap;justify-content:center;gap:5px 3px;min-height:46px}.aa-kel .k{display:flex;gap:4px;margin:0 6px}
.aa-kel i{width:min(8.200vw,32px);height:40px;border-bottom:3px solid var(--ink);display:grid;place-items:end center;font-style:normal;font-size:min(6.400vw,25px);font-weight:900;color:var(--ink)}.aa-kel i.ac{animation:aaA .3s}@keyframes aaA{from{transform:translateY(-8px);opacity:0}}.aa-kel i.kayip{color:#e11d48}
.aa-tus{display:flex;flex-direction:column;gap:6px}.aa-tus div{display:flex;gap:4px;justify-content:center}
.aa-tus button{flex:1;max-width:44px;height:46px;border-radius:9px;background:var(--bg2);font-weight:900;font-size:17px;color:var(--ink);box-shadow:0 2px 0 rgba(0,0,0,.08)}
.aa-tus button.var{background:#bbf7d0;color:#166534}.aa-tus button.yok{background:transparent;color:var(--ink-soft);opacity:.45;box-shadow:none}
.aa-alt{display:flex;gap:8px}.aa-alt button{flex:1;padding:11px;border-radius:12px;background:var(--accent-soft);color:var(--accent-ink);font-weight:800}.aa-alt button:disabled{opacity:.4}
.aa-not{text-align:center;font-weight:800;font-size:14px;color:var(--ink-soft);min-height:19px}.aa-not b{color:var(--ink)}
.aa-menu{display:flex;flex-direction:column;gap:9px}.aa-menu h2{margin:4px 0 0;text-align:center;font-size:25px}.aa-menu p{margin:0;font-weight:600;color:var(--ink-soft);line-height:1.45;font-size:14px;text-align:center}
.aa-b{padding:13px;border-radius:13px;background:var(--bg2);font-weight:800;font-size:15px;color:var(--ink)}.aa-b.ana{background:var(--accent);color:#fff}
.aa-konular{display:grid;grid-template-columns:1fr 1fr;gap:6px}.aa-konular button{padding:11px 8px;border-radius:11px;background:var(--bg2);font-weight:800;font-size:13.5px;color:var(--ink)}
.aa-son{display:flex;flex-direction:column;gap:8px;padding:12px;border-radius:16px;background:var(--card);box-shadow:0 0 0 2px var(--accent-soft);text-align:center}.aa-son h3{margin:0;font-size:21px}.aa-son p{margin:0;font-weight:700;color:var(--ink-soft)}
`;
const SVG = `<svg viewBox="0 0 200 200" fill="none" stroke-linecap="round" stroke-linejoin="round">
  <path d="M20 188h110M45 188V18h80v22" stroke="#a78b6d" stroke-width="7"/><path d="M45 50 77 18" stroke="#a78b6d" stroke-width="5"/>
  <circle class="p" cx="125" cy="58" r="18" stroke="#475569" stroke-width="5" fill="#fde68a"/>
  <path class="p" d="M125 76v52" stroke="#475569" stroke-width="5"/><path class="p" d="M125 88 103 112" stroke="#475569" stroke-width="5"/><path class="p" d="M125 88l22 24" stroke="#475569" stroke-width="5"/>
  <path class="p" d="M125 128l-18 32" stroke="#475569" stroke-width="5"/><path class="p" d="M125 128l18 32" stroke="#475569" stroke-width="5"/>
  <g class="p yuz"><path d="M117 53l5 5M122 53l-5 5M128 53l5 5M133 53l-5 5" stroke="#475569" stroke-width="2.500"/><path d="M118 67q7-5 14 0" stroke="#475569" stroke-width="2.500"/></g></svg>`;
registerGame({
  id: 'adamasmaca', title: 'Adam Asmaca', category: 'Kelime', tags: 'adam asmaca kelime tahmin harf bulmaca türkçe konular günlük çocuk', noRestart: true, gunluk: true,
  aciklama: 'Konusu verilen gizli kelimeyi harf harf bul; 6 yanlışta adam asılır. On konu, yüzlerce Türkçe kelime, seri ve günün kelimesi.',
  cover: '<svg viewBox="0 0 90 90" xmlns="http://www.w3.org/2000/svg"><rect width="90" height="90" fill="#fef9ee"/><path d="M12 80h44M22 80V12h34v10" stroke="#a78b6d" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="56" cy="30" r="8" stroke="#475569" stroke-width="3" fill="#fde68a"/><path d="M56 38v20M56 44l-9 9M56 44l9 9" stroke="#475569" stroke-width="3" stroke-linecap="round"/><path d="M60 72h8M71 72h8M49 72h8" stroke="#475569" stroke-width="3" stroke-linecap="round"/></svg>',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 21h9M7 21V3h9v3"/><circle cx="16" cy="9" r="2.500"/><path d="M16 11.500v5M13.500 14h5"/></svg>',
  shareText() { return this._paylas || 'Adam Asmaca: kelimeyi bul!'; },
  render(root, api) {
    const oyun = this, GN = gun();
    if (!document.getElementById('aa-css')) { const s = document.createElement('style'); s.id = 'aa-css'; s.textContent = CSS; document.head.appendChild(s); }
    root.innerHTML = ''; root.classList.add('aa-mount');
    const ses = n => { try { api.sound && api.sound(n); } catch (e) { } };
    let D = Object.assign({ v: 1, seri: 0, enSeri: 0, coz: 0, oyn: 0, gunB: -1, gunO: null, gunOen: null, son: [], dil: window.Dil && Dil.en ? 'en' : 'tr' }, (api.loadState && api.loadState()) || {});
    const EN = () => D.dil === 'en', t = (tr, en) => EN() ? en : tr, sz = () => EN() ? SOZ_EN : SOZ, harf = () => EN() ? HARF_EN : HARF, gk = () => EN() ? 'gunOen' : 'gunO', sid = () => EN() ? 'adamasmaca-en' : 'adamasmaca';
    const ETK = () => EN() ? ['Hanged', '3+ wrong', '1–2 wrong', 'Perfect'] : ['Asıldı', '3+ yanlış', '1–2 yanlış', 'Kusursuz'];
    const kaydet = () => { try { api.saveState && api.saveState(D); } catch (e) { } };
    const kok = E('div', { class: 'aa' }); root.append(kok); const q = s => kok.querySelector(s);
    let T = null;
    function menu() {
      T = null; const G0 = D[gk()], g = G0 && G0.g === GN;
      kok.innerHTML = `<div class="aa-menu"><h2>🪢 ${t('Adam Asmaca', 'Hangman')}</h2><p>${t('Gizli kelimeyi harf harf bul. 6 yanlış yaparsan adam asılır!', 'Guess the hidden word letter by letter. Six wrong guesses and you’re hanged!')}</p>
        <div class="aa-konular" style="grid-template-columns:1fr 1fr">${[['tr', '🇹🇷 Türkçe'], ['en', '🇬🇧 English']].map(([k, x]) => `<button data-dil="${k}" style="${D.dil === k ? 'box-shadow:inset 0 0 0 2px var(--accent);background:var(--accent-soft)' : ''}">${x}</button>`).join('')}</div>
        <button class="aa-b ana" data-a="gunluk">📅 ${t('Günün kelimesi', 'Word of the day')}${g ? (G0.ok ? ' ✓' : ' ✗') : ''}</button>
        <button class="aa-b" data-k="">🎲 ${t('Karışık konu', 'Random topic')}</button>
        <div class="aa-konular">${Object.keys(sz()).map(k => `<button data-k="${k}">${k}</button>`).join('')}</div>
        <p>${D.oyn ? t(`${D.coz} kelime çözdün · seri ${D.seri} · en uzun seri ${D.enSeri}`, `${D.coz} words solved · streak ${D.seri} · longest ${D.enSeri}`) : ''}</p></div>`;
    }
    function basla(konu, gunluk) {
      let r, k, w;
      const SZ = sz(); if (konu && !SZ[konu]) konu = null;
      if (gunluk) { r = rng((EN() ? 61000 : 53000) + GN * 7); const K = Object.keys(SZ); k = K[Math.floor(r() * K.length)]; w = SZ[k][Math.floor(r() * SZ[k].length)]; }
      else { const K = konu ? [konu] : Object.keys(SZ); for (let d = 0; d < 30; d++) { k = K[Math.floor(Math.random() * K.length)]; w = SZ[k][Math.floor(Math.random() * SZ[k].length)]; if (!D.son.includes(w)) break; } D.son = D.son.concat(w).slice(-60); kaydet(); }
      T = { k, w, konu, gunluk, t: new Set(), y: 0, ip: false, bitti: false };
      kok.innerHTML = `<div class="aa-ust"><button data-a="menu">‹ ${t('Menü', 'Menu')}</button><span class="aa-k">${t('Konu', 'Topic')}: <b>${k}</b>${gunluk ? ' · ' + t('günün kelimesi', 'word of the day') : ` · ${t('seri', 'streak')} ${D.seri}`}</span></div>
        <div class="aa-sahne">${SVG}</div><div class="aa-kel" id="aa-kel"></div><div class="aa-not" id="aa-not">${t('Bir harf seç.', 'Pick a letter.')}</div>
        <div class="aa-tus" id="aa-tus">${(EN() ? KLAVYE_EN : KLAVYE).map(s => `<div>${s.split('').map(h => `<button data-h="${h}">${h}</button>`).join('')}</div>`).join('')}</div>
        <div class="aa-alt"><button data-a="ipucu">💡 ${t('İpucu (bir harf aç)', 'Hint (reveal a letter)')}</button></div>`;
      ciz();
    }
    function ciz(yeni) {
      const { w, t } = T;
      q('#aa-kel').innerHTML = w.split(' ').map(p => `<span class="k">${p.split('').map(h => { const ac = t.has(h) || T.bitti; return `<i class="${ac && h === yeni ? 'ac' : ''}${T.bitti && !t.has(h) ? ' kayip' : ''}">${ac ? h : ''}</i>`; }).join('')}</span>`).join('');
      kok.querySelectorAll('.aa-sahne .p').forEach((p, i) => p.classList.toggle('g', i < T.y || (i === 6 && T.y >= 6)));
      kok.querySelectorAll('#aa-tus button').forEach(b => { const h = b.dataset.h; b.className = t.has(h) ? (w.includes(h) ? 'var' : 'yok') : ''; b.disabled = t.has(h) || T.bitti; });
      q('[data-a=ipucu]').disabled = T.ip || T.bitti;
    }
    function tahmin(h) {
      if (!T || T.bitti || T.t.has(h)) return; T.t.add(h);
      if (T.w.includes(h)) { ses('tap'); const kalan = [...new Set(T.w.replace(/ /g, ''))].filter(x => !T.t.has(x)); q('#aa-not').innerHTML = t(`Var! <b>${h}</b> harfi ${T.w.split(h).length - 1} kez geçiyor.`, `Yes! <b>${h}</b> appears ${T.w.split(h).length - 1}×.`); if (!kalan.length) return son(true, h); }
      else { T.y++; ses('bad'); try { navigator.vibrate && navigator.vibrate(30); } catch (e) { } q('#aa-not').innerHTML = t(`<b>${h}</b> yok. ${6 - T.y} hakkın kaldı.`, `No <b>${h}</b>. ${6 - T.y} guesses left.`); if (T.y >= 6) return son(false); }
      ciz(h);
    }
    function son(ok, h) {
      T.bitti = true; ciz(h); D.oyn++;
      if (T.gunluk) { D[gk()] = { g: GN, ok, w: T.w, y: T.y }; if (window.Seri) Seri.kaydet(sid(), GN, { ok, b: ok ? (T.y === 0 ? 3 : T.y <= 2 ? 2 : 1) : 0 }); if (D.gunB !== GN) { D.gunB = GN; try { window.Progress && Progress.onDailyDone && Progress.onDailyDone(); } catch (e) { } } }
      else if (ok) { D.seri++; D.coz++; if (D.seri > D.enSeri) D.enSeri = D.seri; api.submitScore(D.seri); } else D.seri = 0;
      kaydet(); ses(ok ? 'win' : 'lose'); try { window.Progress && Progress.olay('adamasmaca_bitti'); } catch (e) { }
      oyun._paylas = EN() ? `Hangman${T.gunluk ? ' · word of the day #' + (GN + 1) : ''}: ${ok ? `solved with ${T.y} wrong ✅` : 'hanged this time 🪢'}\nerdevelop.com/oyunlar/#o/adamasmaca` : `Adam Asmaca${T.gunluk ? ' · günün kelimesi #' + (GN + 1) : ''}: ${ok ? `${T.y} yanlışla buldum ✅` : 'bu sefer asıldım 🪢'}\nerdevelop.com/oyunlar/#o/adamasmaca`;
      q('#aa-not').innerHTML = ''; q('.aa-alt').outerHTML = `<div class="aa-son"><h3>${ok ? (T.y === 0 ? t('🌟 Kusursuz!', '🌟 Perfect!') : t('🎉 Buldun!', '🎉 You got it!')) : t('🪢 Asıldın!', '🪢 Hanged!')}</h3><p>${t('Kelime', 'Word')}: <b>${T.w}</b> (${T.k})</p>${!T.gunluk ? `<p>${t('Seri', 'Streak')}: ${D.seri} · ${t('en uzun', 'longest')} ${D.enSeri}</p>` : ''}
        <div class="aa-alt" style="display:flex">${T.gunluk ? `<button data-a="serbest">🎲 ${t('Serbest oyna', 'Free play')}</button>` : `<button data-a="yine">↻ ${t('Yeni kelime', 'New word')}</button>`}<button data-a="paylas">${t('Paylaş', 'Share')}</button></div></div>`;
      if (T.gunluk && window.Seri) kok.appendChild(Seri.panel(sid(), { etiketler: ETK(), baslik: t('Günün kelimesi', 'Word of the day'), api }));
    }
    kok.addEventListener('click', e => {
      const h = e.target.closest('[data-h]'); if (h) return tahmin(h.dataset.h);
      const dl = e.target.closest('[data-dil]'); if (dl) { D.dil = dl.dataset.dil; kaydet(); ses('click'); return menu(); }
      const k = e.target.closest('[data-k]'); if (k) return basla(k.dataset.k || null, false);
      const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
      if (a === 'menu') menu(); else if (a === 'yine') basla(T.konu, false); else if (a === 'serbest') basla(null, false);
      else if (a === 'gunluk') { const G0 = D[gk()]; if (G0 && G0.g === GN) { kok.innerHTML = `<div class="aa-son"><h3>${t('Bugünün kelimesi', 'Today’s word')}: ${G0.w}</h3><p>${G0.ok ? t(`${G0.y} yanlışla buldun ✅`, `Solved with ${G0.y} wrong ✅`) : t('Bugün asıldın 🪢', 'Hanged today 🪢')} ${t('Yarın yeni kelime!', 'New word tomorrow!')}</p><div class="aa-alt" style="display:flex"><button data-a="serbest">🎲 ${t('Serbest oyna', 'Free play')}</button><button data-a="menu">${t('Menü', 'Menu')}</button></div></div>`; if (window.Seri) kok.appendChild(Seri.panel(sid(), { etiketler: ETK(), baslik: t('Günün kelimesi', 'Word of the day'), api })); return; } basla(null, true); }
      else if (a === 'ipucu') { if (!T || T.ip || T.bitti) return; const L = [...new Set(T.w.replace(/ /g, ''))].filter(x => !T.t.has(x)); if (!L.length) return; T.ip = true; const x = L[Math.floor(Math.random() * L.length)]; q('#aa-not').innerHTML = `${t('İpucu', 'Hint')}: <b>${x}</b>`; tahmin(x); }
      else if (a === 'paylas') { try { navigator.share ? navigator.share({ text: oyun._paylas }) : navigator.clipboard.writeText(oyun._paylas); api.toast && api.toast(t('Sonuç kopyalandı', 'Result copied')); } catch (x) { } }
    });
    const tus = e => { if (!T || T.bitti || e.ctrlKey || e.metaKey || e.altKey) return; let k = e.key; if (!k || k.length !== 1) return; k = EN() ? k.toUpperCase() : k.toLocaleUpperCase('tr-TR'); if (harf().includes(k)) { e.preventDefault(); tahmin(k); } };
    addEventListener('keydown', tus);
    api.onCleanup(() => { removeEventListener('keydown', tus); root.classList.remove('aa-mount'); });
    menu();
    if (/[?&]aatest/.test(location.search)) window.__aa = { T: () => T, tahmin };
  }
});
})();
