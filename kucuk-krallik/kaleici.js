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
    15: { ad: ['Kale odası', 'Keep chamber'], taht: [608, 480], harita: [925, 535], kitap: [112, 545], sandik: [1050, 740], usta: [420, 720], gor: [742, 510, ['Muhafız', 'Guard']], ates: [235, 555], pen: [[748, 314, 64, 110], [985, 285, 46, 165]], isik: [[235, 550, 90], [574, 215, 70], [1026, 532, 32]] }
  },
  elf: { 30: { ad: ['Meşe salonu', 'Oak hall'], taht: [683, 520], harita: [955, 590], kitap: [150, 580], sandik: [1035, 760], usta: [470, 740], gor: [795, 590, ['Elf muhafızı', 'Elven guard']], ates: [305, 605], pen: [[446, 262, 58, 245], [655, 250, 105, 170], [1025, 150, 50, 390]], isik: [[305, 595, 85], [972, 515, 30], [1040, 520, 30]] } },
  ork: { 1: { ad: ['Çadırın içi', 'Inside the tent'], taht: [575, 480], harita: [945, 520], kitap: [175, 640], sandik: [1000, 735], usta: [500, 690], gor: [745, 485, ['Genç ork', 'Young orc']], ates: [340, 550], pen: [], isik: [[340, 540, 100]] } },
  buyucu: { 80: { ad: ['Yıldız tahtı salonu', 'Star throne hall'], taht: [740, 470], harita: [1000, 600], kitap: [115, 590], sandik: [845, 770], usta: [560, 690], gor: [830, 590, ['Büyücü muhafızı', 'Mage guard']], ates: [245, 565], pen: [[424, 285, 44, 220]], isik: [[245, 560, 95], [382, 490, 45], [920, 490, 45], [1088, 355, 40]] } }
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
