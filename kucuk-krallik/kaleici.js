/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Kalenin içi halka ve ana bina seviyesine göre (Erdal: "hem halka göre olmalı hem de ilk girdiğinle yüksek levelda girdiğin aynı olmamalı")
   Ana kaleye girince açılan salon altı kademede büyür (KLI_KAD). Resim: kucuk-krallik/ic/taht-<halk>-<seviye>.webp (1600×1200).
   Resmi olmayan kademede aynı halkın bir alt hazır kademesi, o da yoksa eski Taht salonu görünür.
   Oda satırı: ad, taht (Yükselt), harita, kitap (Fermanlar), sandik, usta, gor (görevli), ates, pen (pencereler), isik. Koordinatlar 1152×864 kaynak resmin pikseli.
   icmekan.js ve icetkin.js'ten SONRA yüklenir; kliSec() kaleye girerken IC.main ve ICE.main'i seçili odaya çevirir. */
const KLI_KAD = [1, 6, 15, 30, 50, 80];
const KLI = {
  insan: {
    1: { ad: ['Kulübenin içi', 'Inside the cabin'], taht: [575, 505], harita: [935, 510], kitap: [158, 585], sandik: [1000, 735], usta: [470, 690], gor: [768, 480, ['Köylü', 'Villager']], ates: [322, 590], pen: [[664, 266, 76, 136]], isik: [[322, 580, 95], [980, 450, 32]] },
    6: { ad: ['Konak odası', 'Manor room'], taht: [645, 480], harita: [930, 505], kitap: [175, 520], sandik: [1050, 720], usta: [500, 700], gor: [762, 500, ['Kâhya', 'Steward']], ates: [305, 545], pen: [[552, 290, 24, 120]], isik: [[305, 540, 75], [977, 462, 32]] },
    15: { ad: ['Kale odası', 'Keep chamber'], taht: [608, 480], harita: [925, 535], kitap: [112, 545], sandik: [1050, 740], usta: [420, 720], gor: [742, 510, ['Muhafız', 'Guard']], ates: [235, 555], pen: [[748, 314, 64, 110], [985, 285, 46, 165]], isik: [[235, 550, 90], [574, 215, 70], [1026, 532, 32]] },
    30: { ad: ['Büyük salon', 'Great hall'], taht: [676, 480], harita: [900, 575], kitap: [140, 580], sandik: [1035, 745], usta: [420, 690], gor: [742, 500, ['Muhafız', 'Guard']], ates: [270, 580], pen: [[362, 290, 24, 195], [1058, 160, 26, 330]], isik: [[270, 575, 80], [456, 280, 60], [836, 268, 60], [802, 345, 45], [540, 345, 45]] },
    50: { ad: ['Ulu salon', 'Grand hall'], taht: [718, 455], harita: [915, 590], kitap: [140, 565], sandik: [1030, 760], usta: [430, 700], gor: [797, 480, ['Şövalye', 'Knight']], ates: [250, 575], pen: [[384, 155, 34, 275], [500, 225, 22, 215], [1035, 50, 34, 365]], isik: [[250, 565, 85], [626, 85, 80], [707, 215, 55], [617, 268, 38], [820, 258, 38], [1000, 555, 40]] },
    80: { ad: ['Altın taht salonu', 'Golden throne hall'], taht: [722, 440], harita: [915, 595], kitap: [140, 565], sandik: [1030, 760], usta: [430, 700], gor: [812, 540, ['Kraliyet muhafızı', 'Royal guard']], ates: [250, 575], pen: [[528, 272, 38, 72], [893, 250, 34, 74], [372, 250, 26, 58]], isik: [[250, 565, 85], [1000, 555, 40], [722, 390, 50]] }
  },
  elf: {
    1: { ad: ['Barınağın içi', 'Inside the shelter'], taht: [562, 470], harita: [905, 520], kitap: [285, 655], sandik: [825, 710], usta: [480, 700], gor: [745, 450, ['Genç elf', 'Young elf']], ates: [318, 545], pen: [], isik: [[318, 535, 85], [1012, 515, 45]] },
    6: { ad: ['Kök evin içi', 'Inside the root house'], taht: [605, 525], harita: [920, 520], kitap: [180, 495], sandik: [1030, 735], usta: [480, 720], gor: [742, 480, ['Koru bekçisi', 'Woodkeeper']], ates: [370, 545], pen: [[525, 262, 100, 126]], isik: [[370, 535, 85], [950, 487, 40]] },
    15: { ad: ['Yaprak kule odası', 'Leaf tower chamber'], taht: [652, 510], harita: [925, 542], kitap: [130, 520], sandik: [1040, 740], usta: [570, 715], gor: [792, 510, ['Elf muhafızı', 'Elven guard']], ates: [300, 585], pen: [[505, 320, 60, 118]], isik: [[300, 575, 80], [1018, 535, 38]] },
    30: { ad: ['Meşe salonu', 'Oak hall'], taht: [683, 520], harita: [955, 590], kitap: [150, 580], sandik: [1035, 760], usta: [470, 740], gor: [795, 590, ['Elf muhafızı', 'Elven guard']], ates: [305, 605], pen: [[446, 262, 58, 245], [655, 250, 105, 170], [1025, 150, 50, 390]], isik: [[305, 595, 85], [972, 515, 30], [1040, 520, 30]] },
    50: { ad: ['Ay ışığı salonu', 'Moonlight hall'], taht: [705, 495], harita: [925, 612], kitap: [160, 605], sandik: [1030, 770], usta: [600, 730], gor: [790, 560, ['Elf muhafızı', 'Elven guard']], ates: [228, 580], pen: [[645, 230, 160, 220], [355, 210, 34, 310], [1035, 200, 26, 310]], isik: [[228, 575, 75], [426, 247, 40], [521, 285, 34], [851, 250, 40], [994, 197, 48]] },
    80: { ad: ['Sonsuz bahar salonu', 'Hall of endless spring'], taht: [740, 445], harita: [970, 632], kitap: [298, 625], sandik: [1022, 760], usta: [470, 660], gor: [842, 540, ['Elf muhafızı', 'Elven guard']], ates: [300, 540], pen: [], isik: [[300, 535, 80], [740, 400, 60], [1080, 605, 30], [1114, 605, 30]] }
  },
  ork: {
    1: { ad: ['Çadırın içi', 'Inside the tent'], taht: [575, 480], harita: [945, 520], kitap: [175, 640], sandik: [1000, 735], usta: [500, 690], gor: [745, 485, ['Genç ork', 'Young orc']], ates: [340, 550], pen: [], isik: [[340, 540, 100]] },
    6: { ad: ['Kabile evinin içi', 'Inside the lodge'], taht: [617, 460], harita: [965, 505], kitap: [120, 515], sandik: [1010, 735], usta: [540, 700], gor: [778, 460, ['Savaşçı', 'Warrior']], ates: [315, 585], pen: [[742, 292, 82, 74]], isik: [[315, 580, 105]] },
    15: { ad: ['Kara kule odası', 'Black tower chamber'], taht: [630, 480], harita: [960, 535], kitap: [118, 505], sandik: [1032, 740], usta: [570, 710], gor: [795, 480, ['Ork nöbetçi', 'Orc sentry']], ates: [285, 540], pen: [[508, 296, 50, 114]], isik: [[285, 535, 90], [979, 455, 34]] },
    30: { ad: ['Savaş salonu', 'War hall'], taht: [640, 460], harita: [945, 535], kitap: [118, 505], sandik: [1032, 740], usta: [570, 710], gor: [795, 480, ['Ork muhafız', 'Orc guard']], ates: [285, 540], pen: [[498, 298, 25, 112], [842, 288, 28, 120], [1040, 240, 26, 180]], isik: [[285, 535, 90], [401, 480, 45], [178, 550, 50]] },
    50: { ad: ['Savaş beyinin salonu', "Warlord's hall"], taht: [702, 440], harita: [925, 595], kitap: [192, 605], sandik: [1022, 755], usta: [450, 700], gor: [815, 460, ['Ork şampiyonu', 'Orc champion']], ates: [245, 530], pen: [[612, 312, 18, 72], [803, 306, 20, 76], [390, 275, 24, 115]], isik: [[245, 520, 85], [110, 500, 60], [388, 490, 42], [551, 445, 34], [888, 445, 34], [946, 490, 42], [1045, 505, 65], [745, 750, 90]] },
    80: { ad: ['Kıyamet salonu', 'Doom hall'], taht: [765, 420], harita: [925, 602], kitap: [180, 580], sandik: [1022, 755], usta: [440, 680], gor: [860, 520, ['Ork muhafızı', 'Orc royal guard']], ates: [195, 505], pen: [], isik: [[195, 500, 80], [287, 440, 70], [600, 440, 70], [957, 440, 70], [768, 650, 70], [665, 800, 95]] }
  },
  buyucu: {
    1: { ad: ['Çırak kulübesinin içi', "Inside the apprentice's hut"], taht: [583, 495], harita: [930, 512], kitap: [140, 540], sandik: [1030, 735], usta: [500, 700], gor: [738, 470, ['Çırak', 'Apprentice']], ates: [287, 590], pen: [[535, 272, 106, 104]], isik: [[287, 585, 65], [985, 450, 34], [1037, 510, 40]] },
    6: { ad: ['Simyacının odası', "Alchemist's room"], taht: [638, 500], harita: [895, 522], kitap: [165, 505], sandik: [1045, 735], usta: [570, 710], gor: [762, 480, ['Simyacı', 'Alchemist']], ates: [345, 545], pen: [[537, 265, 78, 118]], isik: [[345, 540, 80], [850, 465, 30], [1062, 482, 34], [1032, 515, 30], [203, 290, 34], [948, 292, 34]] },
    15: { ad: ['Yıldız kulesi odası', 'Star tower chamber'], taht: [648, 485], harita: [930, 540], kitap: [130, 530], sandik: [1025, 740], usta: [470, 725], gor: [795, 490, ['Kule bekçisi', 'Tower keeper']], ates: [265, 560], pen: [[660, 250, 46, 125]], isik: [[265, 555, 80], [442, 235, 60], [993, 500, 45]] },
    30: { ad: ['Kütüphane salonu', 'Library hall'], taht: [680, 475], harita: [925, 578], kitap: [130, 530], sandik: [1025, 740], usta: [470, 700], gor: [795, 500, ['Büyücü muhafızı', 'Mage guard']], ates: [265, 560], pen: [[588, 285, 42, 130], [692, 285, 54, 100], [802, 280, 30, 130]], isik: [[265, 555, 80], [626, 170, 75], [156, 345, 34], [389, 375, 30], [1003, 340, 38], [1040, 530, 32]] },
    50: { ad: ['Gözlem salonu', 'Observatory hall'], taht: [680, 475], harita: [925, 578], kitap: [130, 530], sandik: [1025, 740], usta: [545, 700], gor: [798, 500, ['Savaş büyücüsü', 'Battle mage']], ates: [262, 560], pen: [[698, 290, 48, 52]], isik: [[262, 550, 80], [152, 345, 42], [386, 377, 34], [1004, 340, 45], [888, 377, 34], [1040, 530, 32]] },
    80: { ad: ['Yıldız tahtı salonu', 'Star throne hall'], taht: [740, 470], harita: [1000, 600], kitap: [115, 590], sandik: [845, 770], usta: [560, 690], gor: [830, 590, ['Büyücü muhafızı', 'Mage guard']], ates: [245, 565], pen: [[424, 285, 44, 220]], isik: [[245, 560, 95], [382, 490, 45], [920, 490, 45], [1088, 355, 40]] }
  }
};
const KLI_ESKI = { ic: Object.assign({}, IC.main), ice: Object.assign({}, ICE.main) };
/* seçilecek oda: [halk, seviye] ya da null (eski salon) */
function kliOda(halk, sv) {
  const O = KLI[halk || 'insan'] || KLI.insan; let b = null;
  KLI_KAD.forEach(function (k) { if (sv >= k && O[k]) b = k; });
  return b === null ? null : [KLI[halk] ? halk : 'insan', b];
}
function kliSec() {
  const h = typeof frkK === 'function' ? frkK() : '', q = kliOda(h, (S.lv && S.lv.main) || 1), E = KLI_ESKI;
  if (!q) { Object.assign(IC.main, E.ic); Object.assign(ICE.main, E.ice); return; }
  const O = KLI[q[0]][q[1]], c = 1600 / 1152, z = function (a) { return a.map(function (x) { return typeof x === 'number' ? Math.round(x * c) : x; }); }, n = function (t, a) { a = z(a); return icN(t, a[0], a[1]); };
  Object.assign(IC.main, { ad: O.ad, r: 'kucuk-krallik/ic/taht-' + q[0] + '-' + q[1] + '.webp?v=1', bak: z([(O.taht[0] + O.gor[0]) / 2, 460]), isik: O.isik.map(z),
    n: [n('bina', O.taht), n('harita', O.harita), n('ferman', O.kitap), n('sandik', O.sandik), n('usta', O.usta)] });
  const a = z(O.ates), g = z(O.gor);
  Object.assign(ICE.main, { gor: g, is: z([O.taht[0], 230]), pen: O.pen.map(z), fx: [['kiv', a[0], a[1]], ['dum', a[0], a[1] - 90]] });
}
(function () { const o = icGir; icGir = function (k) { if (k === 'main' && !_icMesgul && !_icAcik) { try { kliSec(); } catch (e) { } } return o.apply(this, arguments); }; })();
