/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Komutan kartlarının arka yüzü
   Her komutanın tarihteki başarılarına göre üç özelliği vardır (1–10): Saldırı, Savunma, Liderlik.
   · Saldırı: baş komutanken ya da sefere katılınca bütün askerlerin vuruşu  +%0,8 × puan (yıldız ve uyanışla büyür)
   · Savunma: baş komutanken ya da sefere katılınca bütün askerlerin canı    +%0,8 × puan (yıldız ve uyanışla büyür)
   · Liderlik: kartın seviye başına savaş gücü payını %95–%100 arasında ayarlar
   Farklar bilerek küçük tutuldu (en iyi ile en zayıf arasında birkaç yüzde); kartın asıl gücü seviye, yıldız ve özel yetenektedir.
   Karta dokununca kart döner: arkada yaşadığı yıllar, kısa biyografi, özellik çubukları ve yetenekler.
   Ana oyun betiğinden ÖNCE yüklenir; komutan.js'ten SONRA. Yalnızca tanımlar içerir. */

// [saldırı, savunma, liderlik], yıllar, biyografi [tr, en]
/* 17.393: 'MÖ 236 – 183' → '236 – 183 BC' */
function kbYil(y) { y = y || ''; if (typeof EN !== 'function' || !EN()) return y; y = y.replace(/(\d+)\. (yüzyıl|yy)/, function (_, n) { return n + (n % 10 === 1 && n % 100 !== 11 ? 'st' : n % 10 === 2 && n % 100 !== 12 ? 'nd' : n % 10 === 3 && n % 100 !== 13 ? 'rd' : 'th') + ' century'; }).replace('efsane', 'legend'); return y.indexOf('MÖ ') === 0 ? y.slice(3) + ' BC' : y; }
const KOMK_BIO = {
  fatih: { st: [9, 8, 10], yil: '1432 – 1481', b: ['21 yaşında İstanbul’u fethetti (1453). Dev topları ve gemileri karadan Haliç’e indirmesiyle kuşatma savaşını değiştirdi.', 'Conquered Constantinople at 21 (1453). His giant cannons and ships hauled overland into the Golden Horn changed siege warfare.'] },
  alparslan: { st: [9, 8, 9], yil: '1029 – 1072', b: ['Büyük Selçuklu sultanı. 1071’de Malazgirt’te Bizans imparatorunu yenip esir aldı ve Anadolu’nun kapılarını Türklere açtı.', 'Great Seljuk sultan. At Manzikert in 1071 he defeated and captured the Byzantine emperor, opening Anatolia to the Turks.'] },
  iskender: { st: [10, 7, 10], yil: 'MÖ 356 – 323', b: ['Makedonya kralı. Tek bir meydan savaşı kaybetmeden Yunanistan’dan Hindistan’a uzanan bir imparatorluk kurdu; Gaugamela’da Pers ordusunu dağıttı.', 'King of Macedon. Without losing a single pitched battle he built an empire from Greece to India, shattering the Persians at Gaugamela.'] },
  cengiz: { st: [10, 7, 10], yil: '1162 – 1227', b: ['Dağınık Moğol boylarını 1206’da birleştirdi. Hızlı atlı okçuları ve sıkı disipliniyle tarihin en geniş kara imparatorluğunun temelini attı.', 'United the scattered Mongol tribes in 1206. With swift horse archers and iron discipline he founded the largest land empire in history.'] },
  napolyon: { st: [9, 7, 10], yil: '1769 – 1821', b: ['Fransız imparatoru. Topçuyu ve hızlı manevrayı ustaca kullandı; Austerlitz’te (1805) iki imparatorun ordusunu yendi. Waterloo’da (1815) düştü.', 'Emperor of the French. A master of artillery and rapid manoeuvre, he beat two emperors at Austerlitz (1805) before falling at Waterloo (1815).'] },
  kanuni: { st: [8, 9, 10], yil: '1494 – 1566', b: ['46 yıl hüküm süren Osmanlı padişahı. Belgrad, Rodos ve Mohaç (1526) seferleriyle imparatorluğu zirveye taşıdı; kanunlarıyla da anılır.', 'Ottoman sultan for 46 years. Belgrade, Rhodes and Mohács (1526) took the empire to its peak; he is also remembered as a lawgiver.'] },
  hannibal: { st: [9, 7, 9], yil: 'MÖ 247 – 183', b: ['Kartacalı general. Fillerle Alpleri aştı ve Cannae’de (MÖ 216) Roma ordusunu kuşatarak neredeyse tamamen yok etti.', 'Carthaginian general. He crossed the Alps with elephants and at Cannae (216 BC) encircled and nearly annihilated a Roman army.'] },
  suntzu: { st: [6, 9, 10], yil: 'MÖ ~544 – 496', b: ['Çinli general ve düşünür, “Savaş Sanatı”nın yazarı. En iyi zaferin savaşmadan kazanılan zafer olduğunu öğretti.', 'Chinese general and thinker, author of The Art of War. He taught that the supreme victory is the one won without fighting.'] },
  mete: { st: [9, 7, 9], yil: 'MÖ ~234 – 174', b: ['Büyük Hun İmparatorluğu’nu kurdu (MÖ 209). Ordusunu onlu sistemle örgütledi; Türk ordusunun kurucusu sayılır.', 'Founded the Xiongnu empire (209 BC). He organised his army in units of ten and is seen as the founder of the Turkish army.'] },
  sezar: { st: [8, 8, 9], yil: 'MÖ 100 – 44', b: ['Roma generali ve devlet adamı. Galya’yı fethetti, Alesia’da (MÖ 52) çifte kuşatmayla Vercingetorix’i yendi: “Geldim, gördüm, yendim.”', 'Roman general and statesman. He conquered Gaul and beat Vercingetorix at Alesia (52 BC) with a double siege: “I came, I saw, I conquered.”'] },
  selahaddin: { st: [7, 9, 9], yil: '1137 – 1193', b: ['Eyyubi sultanı. Hıttin’de (1187) Haçlı ordusunu yendi ve Kudüs’ü aldı; düşmanlarına bile gösterdiği cömertlikle ünlüdür.', 'Ayyubid sultan. He crushed the Crusaders at Hattin (1187) and took Jerusalem, famed for his generosity even to enemies.'] },
  barbaros: { st: [8, 8, 8], yil: '~1478 – 1546', b: ['Osmanlı Kaptan-ı Deryası. Preveze’de (1538) kendinden kalabalık Haçlı donanmasını yenerek Akdeniz’i Osmanlı denizi yaptı.', 'Ottoman grand admiral. At Preveza (1538) he defeated a larger Holy League fleet and made the Mediterranean an Ottoman sea.'] },
  timur: { st: [10, 7, 8], yil: '1336 – 1405', b: ['Semerkant merkezli imparatorluğun kurucusu. Ankara Savaşı’nda (1402) Yıldırım Bayezid’i yendi; hiçbir meydan savaşını kaybetmediği söylenir.', 'Founder of an empire centred on Samarkand. He defeated Bayezid at Ankara (1402) and is said never to have lost a pitched battle.'] },
  yavuz: { st: [10, 7, 8], yil: '1470 – 1520', b: ['Çaldıran (1514) ve Mercidabık (1516) zaferleriyle sekiz yıllık saltanatında Osmanlı topraklarını neredeyse ikiye katladı.', 'With victories at Chaldiran (1514) and Marj Dabiq (1516) he nearly doubled Ottoman lands in an eight-year reign.'] },
  tomris: { st: [8, 8, 8], yil: 'MÖ 6. yüzyıl', b: ['Massaget kraliçesi. Herodot’a göre MÖ 530’da ülkesine giren Pers kralı Büyük Kiros’u yendi.', 'Queen of the Massagetae. According to Herodotus she defeated the Persian king Cyrus the Great when he invaded in 530 BC.'] },
  attila: { st: [9, 6, 8], yil: '~406 – 453', b: ['Avrupa Hun hükümdarı. Doğu ve Batı Roma’yı haraca bağladı; Katalaunum’da (451) Roma ve müttefikleriyle çarpıştı.', 'Ruler of the European Huns. He forced tribute from both Roman empires and fought Rome and its allies at the Catalaunian Plains (451).'] },
  bilge: { st: [7, 8, 9], yil: '683 – 734', b: ['İkinci Göktürk Kağanı. Kardeşi Kül Tigin ve veziri Tonyukuk’la devleti güçlendirdi; adı Orhun Yazıtları’nda yaşar.', 'Khagan of the Second Turkic Khaganate. With his brother Kül Tigin and adviser Tonyukuk he strengthened the state; his name lives on in the Orkhon inscriptions.'] },
  jeanne: { st: [7, 8, 9], yil: '~1412 – 1431', b: ['Fransız köylü kızı. Yüz Yıl Savaşları’nda Orléans kuşatmasını kaldırdı (1429) ve askerlerine yeniden moral verdi.', 'French peasant girl. In the Hundred Years’ War she lifted the siege of Orléans (1429) and restored her soldiers’ morale.'] },
  richard: { st: [9, 8, 7], yil: '1157 – 1199', b: ['İngiltere kralı, III. Haçlı Seferi’nin önderlerinden. Arsuf’ta (1191) Selahaddin’in ordusunu geri püskürttü; cesaretiyle “Aslan Yürekli” diye anıldı.', 'King of England and a leader of the Third Crusade. He repelled Saladin at Arsuf (1191) and was called “Lionheart” for his courage.'] },
  baybars: { st: [9, 8, 8], yil: '1223 – 1277', b: ['Memlük sultanı. Ayn Calut’ta (1260) yenilmez sanılan Moğol ordusunu durdurdu ve Haçlı kalelerini birer birer aldı.', 'Mamluk sultan. At Ain Jalut (1260) he stopped the seemingly invincible Mongols and took Crusader castles one after another.'] },
  halid: { st: [10, 7, 9], yil: '~592 – 642', b: ['“Allah’ın Kılıcı”. Yüzden fazla çarpışmada yenilmedi; Yermük’te (636) hızlı süvari manevralarıyla kat kat büyük Bizans ordusunu dağıttı.', '“The Sword of God”. Undefeated in over a hundred engagements; at Yarmouk (636) his fast cavalry manoeuvres broke a far larger Byzantine army.'] },
  scipio: { st: [9, 8, 10], yil: 'MÖ 236 – 183', b: ['Romalı general. Savaşı Afrika’ya taşıdı ve Zama’da (MÖ 202) Hannibal’i kendi taktikleriyle yendi; hiç meydan savaşı kaybetmedi.', 'Roman general. He carried the war to Africa and at Zama (202 BC) beat Hannibal with his own tactics; he never lost a pitched battle.'] },
  yisunsin: { st: [9, 10, 10], yil: '1545 – 1598', b: ['Kore amirali. Myeongnyang’da (1597) 13 gemiyle yüzlerce gemilik donanmayı durdurdu; zırhlı “kaplumbağa gemileri” ile hiçbir deniz savaşını kaybetmedi.', 'Korean admiral. At Myeongnyang (1597) he held off a fleet of hundreds with 13 ships; with his armoured “turtle ships” he never lost a sea battle.'] },
  belisarius: { st: [9, 9, 9], yil: '~500 – 565', b: ['Bizans generali. Küçük ordularla Kuzey Afrika’yı Vandallardan (533), İtalya’yı Gotlardan geri aldı; azla çoğu yenmenin ustasıydı.', 'Byzantine general. With small armies he retook North Africa from the Vandals (533) and Italy from the Goths; a master of beating many with few.'] },
  sarlman: { st: [8, 8, 10], yil: '748 – 814', b: ['Frank kralı. Batı Avrupa’nın büyük bölümünü birleştirdi ve 800’de imparator olarak taç giydi; ağır süvarisi ordusunun belkemiğiydi.', 'King of the Franks. He united most of western Europe and was crowned emperor in 800; heavy cavalry was the backbone of his army.'] },
  nobunaga: { st: [9, 7, 9], yil: '1534 – 1582', b: ['Japonya’yı birleştirmeye girişen savaş beyi. Nagashino’da (1575) sıra hâlinde ateş eden tüfekçileriyle ünlü süvari hücumunu durdurdu.', 'The warlord who began unifying Japan. At Nagashino (1575) his gunners firing in ranks stopped a famous cavalry charge.'] },
  elcid: { st: [9, 8, 8], yil: '~1043 – 1099', b: ['Kastilyalı şövalye Rodrigo Díaz. Hem Hristiyan hem Müslüman hükümdarlara hizmet etti; 1094’te Valensiya’yı aldı ve ölene dek elinde tuttu.', 'The Castilian knight Rodrigo Díaz. He served Christian and Muslim rulers alike; in 1094 he took Valencia and held it until his death.'] },
  boudica: { st: [8, 6, 9], yil: '~30 – 61', b: ['İkeni kraliçesi. MS 60’ta Britanya kabilelerini Roma’ya karşı ayaklandırdı; Londinium dahil üç şehri yaktı.', 'Queen of the Iceni. In AD 60 she raised the tribes of Britain against Rome and burned three cities, Londinium among them.'] },
  zenobia: { st: [7, 7, 9], yil: '~240 – 274', b: ['Palmira kraliçesi. Roma’dan koparak Mısır’dan Anadolu’ya uzanan bir imparatorluk kurdu (270); ordusunun gücü atlı okçuları ve zırhlı süvarisiydi.', 'Queen of Palmyra. Breaking from Rome she built an empire from Egypt to Anatolia (270); her army’s strength was its horse archers and armoured cavalry.'] },
  shaka: { st: [9, 7, 9], yil: '~1787 – 1828', b: ['Zulu kralı. Kısa saplama mızrağı ve “boğa boynuzu” kuşatma düzeniyle küçük bir boyu bölgenin en güçlü krallığına dönüştürdü.', 'King of the Zulu. With the short stabbing spear and the “horns of the buffalo” encirclement he turned a small clan into the strongest kingdom of the region.'] }
};
const KOMK_ST_AD = [['Saldırı', 'Attack', '⚔️'], ['Savunma', 'Defence', '🛡️'], ['Liderlik', 'Leadership', '👑']];
function komkSt(def) { const b = KOMK_BIO[def && def.id]; return b ? b.st : [7, 7, 7]; }
// tek bir komutanın saldırı (w) / savunma (a) çarpanı
function komkSDTek(def, c, t) { return 1 + komkSt(def)[t === 'w' ? 0 : 1] * .008 * (c ? komkYC(c) : 1); }
// savaştaki komutanların saldırı / savunma çarpanı: baş komutan ve (16.5) sefere katılan komutan kartları
function komkSDCarp(t) {
  const A = typeof komkAktif === 'function' ? komkAktif() : null; let m = A ? komkSDTek(A.def, A.c, t) : 1;
  try {
    const L = window._kahAktif, ak = A ? A.id : null;
    (Array.isArray(L) ? L : L ? [L] : []).forEach(function (h) { if (!h || !h.kart || h.kart === ak) return; const def = komkDef(h.kart), c = komk().k[h.kart]; if (def && c) m *= komkSDTek(def, c, t); });
  } catch (e) { }
  return m;
}
function komkLidCarp(def) { return .95 + .01 * (komkSt(def)[2] - 5); }
function komkSDYuzde(def, c, i) { return Math.round(komkSt(def)[i] * .8 * (c ? komkYC(c) : 1) * 10) / 10; }

function komkArkaHtml(def, c) {
  const B = KOMK_BIO[def.id] || {}, st = komkSt(def), nad = KOMK_NAD[def.r] || KOMK_NAD[1];
  const gc = Math.round(def.g * komkLidCarp(def) * (c ? (c.sv || 1) * komkYC(c) : 1) * 100);
  const bar = st.map(function (v, i) {
    const a = KOMK_ST_AD[i], ek = i < 2 ? kkL(i ? 'can ' : 'vuruş ', i ? 'health ' : 'attack ') + '+%' + String(komkSDYuzde(def, c, i)).replace('.', kkL(',', '.')) : kkL('gücün %', 'power ×') + Math.round(komkLidCarp(def) * 100) + kkL('’i', '%');
    return '<div class="kbst"><span>' + a[2] + ' ' + kkL(a[0], a[1]) + '</span><i><b style="width:' + v * 10 + '%"></b></i><em>' + v + '</em><small>' + ek + '</small></div>';
  }).join('');
  const oz = komkOzelMetin(def, c);
  return '<div class="kmk r' + def.r + ' kbark">' +
    '<div class="kbbas">' + (KOMK_RESIM[def.id] ? '<img loading="lazy" src="kucuk-krallik/komutan/' + def.id + '.webp" alt="">' : '<span class="kmki">' + def.i + '</span>') + '<div><b>' + kkEsc(komkAd(def)) + '</b><small>' + kkEsc(kbYil(B.yil)) + '</small><small>' + kkEsc(kkL(def.d, def.de)) + ' · ' + kkL(nad[0], nad[1]) + '</small>' + (typeof komkTip === 'function' && def.id !== 'eski' ? '<small class="kbtip">' + KOMK_TIP[komkTip(def)][0] + ' ' + kkL(KOMK_TIP[komkTip(def)][1] + ' desteği', KOMK_TIP[komkTip(def)][2] + ' support') + '</small>' : '') + '</div></div>' +
    '<p class="kbbio">' + kkEsc(B.b ? kkL(B.b[0], B.b[1]) : '') + '</p>' +
    '<div class="kbsts">' + bar + '</div>' +
    '<div class="kbyet"><b>' + kkL('Yetenekler', 'Abilities') + (c ? ' <small>' + kkL('Sv ', 'Lv ') + (c.sv || 1) + '</small>' : '') + '</b><span>⚔️ ' + kkL('Savaş gücü +%', 'Battle power +') + gc + kkL('', '%') + '</span>' + oz.map(function (x) { return '<span>✦ ' + kkEsc(x) + '</span>'; }).join('') + (typeof komkY2Def === 'function' && komkY2Def(def) && !(c && c.y2) ? '<span class="y2k">🔒 ☯ ' + kkEsc(komkY2Ad(def) + ': ' + komkY2Metin(def, c)) + ' <small>(' + kkL('Ruh uyanışıyla açılır', 'opens with Soul awakening') + ')</small></span>' : '') + '</div>' +
    '<small class="kbalt">' + kkL('Saldırı, savunma ve yetenekler sefere katılınca ya da kale komutanıyken geçerlidir; “Savaş gücü” birlik lideriyken ya da kale komutanıyken · karta dokun: çevir', 'Attack, defence and abilities apply on a march or as castle commander; “Battle power” as squad leader or castle commander · tap card to flip') + '</small></div>';
}
// dönen kart: ön yüz (portre) + arka yüz (biyografi)
function komkCevirHtml(def, c, o) {
  return '<div class="kmkf' + (o && o.arka ? ' dn' : '') + '" role="button" tabindex="0" aria-label="' + kkL('Kartı çevir', 'Flip the card') + '"><div class="kmkfi"><div class="kmkon">' + komkKartHtml(def, c, Object.assign({ buyuk: 1, sade: 1 }, o || {})) + '</div><div class="kmkar">' + komkArkaHtml(def, c) + '</div></div></div>';
}
function komkBioInit() {
  const st = document.createElement('style');
  st.textContent = '.kmkf{perspective:1100px;cursor:pointer;max-width:320px;margin:0 auto;-webkit-tap-highlight-color:transparent}.kmkfi{position:relative;display:grid;transition:transform .55s cubic-bezier(.3,.7,.3,1);transform-style:preserve-3d}.kmkf.dn .kmkfi{transform:rotateY(180deg)}' +
    '.kmkon,.kmkar{grid-area:1/1;backface-visibility:hidden;-webkit-backface-visibility:hidden;display:flex}.kmkon>.kmk,.kmkar>.kmk{flex:1}.kmkar{transform:rotateY(180deg)}' +
    '.kbark{align-items:stretch!important;text-align:left!important;padding:14px 14px 10px!important;gap:6px!important;cursor:pointer!important;min-height:0}' +
    '.kbbas{display:flex;gap:10px;align-items:center}.kbbas img{width:58px;height:58px;border-radius:50%;object-fit:cover;object-position:50% 25%;box-shadow:0 0 0 2px var(--kc),0 2px 6px rgba(0,0,0,.35);flex:none}.kbbas small img{width:18px;height:18px;border-radius:0;box-shadow:none;object-fit:contain;display:inline-block;vertical-align:-4px}.kbbas b{display:block;font-size:16px}.kbbas small{display:block;color:var(--mute);font-size:12px}' +
    '.kbbio{margin:2px 0;font-size:13px;line-height:1.45}.kbsts{display:flex;flex-direction:column;gap:5px}.kbst{display:grid;grid-template-columns:92px 1fr 18px;align-items:center;gap:6px;font-size:12.5px;font-weight:700}.kbst i{height:7px;border-radius:4px;background:var(--line);overflow:hidden}.kbst i b{display:block;height:100%;background:var(--kc)}.kbst em{font-style:normal;text-align:right}.kbst small{grid-column:2/4;margin-top:-3px;color:var(--mute);font-size:11px;font-weight:600}' +
    '.kbyet{display:flex;flex-direction:column;gap:2px;font-size:12.5px;font-weight:600;border-top:1px dashed var(--line);padding-top:6px}.kbyet b{font-size:13px}.kbyet small{color:var(--mute)}.kbalt{color:var(--mute);font-size:11px;text-align:center}' +
    '@media (prefers-reduced-motion:reduce){.kmkfi{transition:none}}';
  document.head.appendChild(st);
  // dönen kartlara dokununca çevir
  document.addEventListener('click', function (e) {
    const f = e.target.closest && e.target.closest('.kmkf'); if (!f || e.target.closest('button')) return;
    f.classList.toggle('dn'); try { sfx('tap'); } catch (x) { }
  });
  document.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('kmkf')) { e.preventDefault(); e.target.classList.toggle('dn'); } });
}
