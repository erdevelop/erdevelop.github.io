/* Larkmoor: kasabanın verisi (kişiler, yerler, yollar, sırlar, hayaller) */
(function (G) {
'use strict';
const LM = G.LM = G.LM || {};

/* ---------- Türkçe ekler ---------- */
LM.ek = function (w, c) {
  const u = w.toLocaleLowerCase('tr').match(/[aeıioöuü]/g) || ['e'], v = u[u.length - 1];
  const kalin = 'aıou'.includes(v), yuv = 'oöuü'.includes(v), son = /[aeıioöuü]$/i.test(w), sert = /[fstkçşhpx]$/i.test(w);
  const i = kalin ? (yuv ? 'u' : 'ı') : (yuv ? 'ü' : 'i'), e = kalin ? 'a' : 'e';
  return w + "'" + ({ in: (son ? 'n' : '') + i + 'n', e: (son ? 'y' : '') + e, i: (son ? 'y' : '') + i,
    de: (sert ? 't' : 'd') + e, den: (sert ? 't' : 'd') + e + 'n', le: (son ? 'y' : '') + 'l' + e })[c];
};

/* ---------- yerler: merkeze göre açı ve uzaklık ---------- */
const rad = d => d * Math.PI / 180, R1 = 9.5, R2 = 24;
const Y = LM.YER = {
  belediye: { ad: 'Belediye', e: 'belediyeye', de: 'belediyede', a: 270, r: 16.5, halka: 1 },
  kafe: { i: 'kafeyi', in: 'kafenin', ad: 'Kafe', e: 'kafeye', de: 'kafede', a: 315, r: 16, halka: 1, dukkan: 1, fiyat: 9 },
  han: { i: 'hanı', in: 'hanın', ad: 'Han', e: 'hana', de: 'handa', a: 0, r: 16, halka: 1, dukkan: 1, fiyat: 13 },
  cicekci: { i: 'çiçekçiyi', in: 'çiçekçinin', ad: 'Çiçekçi', e: 'çiçekçiye', de: 'çiçekçide', a: 45, r: 16, halka: 1, dukkan: 1, fiyat: 11 },
  atolye: { i: 'atölyeyi', in: 'atölyenin', ad: 'Atölye', e: 'atölyeye', de: 'atölyede', a: 135, r: 16, halka: 1, dukkan: 1, fiyat: 15 },
  bakkal: { i: 'bakkalı', in: 'bakkalın', ad: 'Bakkal', e: 'bakkala', de: 'bakkalda', a: 180, r: 16, halka: 1, dukkan: 1, fiyat: 8 },
  firin: { i: 'fırını', in: 'fırının', ad: 'Fırın', e: 'fırına', de: 'fırında', a: 225, r: 16, halka: 1, dukkan: 1, fiyat: 7 },
  kutuphane: { ad: 'Kütüphane', e: 'kütüphaneye', de: 'kütüphanede', a: 198, r: 31, halka: 2 },
  klinik: { ad: 'Hastane', e: 'hastaneye', de: 'hastanede', a: 346, r: 31, halka: 2 },
  okul: { ad: 'Okul', e: 'okula', de: 'okulda', a: 5, r: 31, halka: 2 },
  oyun: { ad: 'Oyun alanı', e: 'oyun alanına', de: 'oyun alanında', a: 180.5, r: 31, halka: 2, acik: 1 },
  gazete: { ad: 'Gazete', e: 'gazeteye', de: 'gazetede', a: 76, r: 31, halka: 2 },
  bos: { i: 'boş dükkânı', in: 'yeni dükkânın', ad: 'Boş dükkân', e: 'boş dükkâna', de: 'boş dükkânda', a: 104, r: 31, halka: 2, dukkan: 1, fiyat: 12 },
  park: { ad: 'Park', e: 'parka', de: 'parkta', a: 164, r: 31, halka: 2, acik: 1 },
  meydan: { ad: 'Meydan', e: 'meydana', de: 'meydanda', a: 90, r: 5.2, halka: 1, acik: 1 },
  iskele: { ad: 'İskele', e: 'iskeleye', de: 'iskelede', a: 90, r: 41, halka: 2, acik: 1 },
  fener: { ad: 'Deniz feneri', e: 'deniz fenerine', de: 'deniz fenerinde', a: 23, r: 39, halka: 2, acik: 1 }
};
LM.EVACI = [217, 231, 245, 259, 273, 287, 301, 315, 44, 60, 120, 136, 330, 150];
LM.EVACI.forEach((a, i) => { Y['ev' + i] = { ad: 'Ev', ev: i, a, r: 31, halka: 2 }; });
for (const k in Y) {
  const y = Y[k]; y.id = k; y.x = Math.cos(rad(y.a)) * y.r; y.z = Math.sin(rad(y.a)) * y.r;
  /* bina yüzünü halka yoluna döner */
  const ic = y.r > (y.halka === 1 ? R1 : R2) ? 1 : -1;
  y.dx = -Math.cos(rad(y.a)) * ic; y.dz = -Math.sin(rad(y.a)) * ic; y.yon = Math.atan2(y.dx, y.dz);
}
/* durma noktaları: [yana, öne] */
const ON = [[1.5, 3.9], [-1.7, 4.0], [3.2, 4.6], [-3.3, 4.7], [0.1, 5.3], [2, 5.6], [-2, 5.7], [4.4, 3.6], [-4.4, 3.6], [0.4, 6.4], [3.6, 6], [-3.6, 6.1], [5, 5], [-5, 5]];
LM.nokta = function (id, i) {
  const y = Y[id];
  if (id === 'meydan') { const a = i * 2.4 + 0.5, r = 4 + (i % 3) * 1.15; return [Math.cos(a) * r, Math.sin(a) * r]; }
  if (id === 'iskele') { return [(i % 2 ? 1 : -1) * 0.95, 36.5 + (i >> 1) * 1.7]; }
  if (id === 'park') { const a = i * 2.4 + 1, r = 3.7 + (i % 3) * 0.8; return [y.x + Math.cos(a) * r, y.z + Math.sin(a) * r]; }
  if (id === 'fener') { const a = rad(y.a + 180) + ((i % 7) - 3) * 0.42, r = 3.5 + (i % 2) * 1.1; return [y.x + Math.cos(a) * r, y.z + Math.sin(a) * r]; }
  const n = ON[i % ON.length], ol = y.ev !== undefined ? 0.85 : 1;
  const px = y.dz, pz = -y.dx; /* yana */
  return [y.x + y.dx * n[1] * ol + px * n[0] * ol, y.z + y.dz * n[1] * ol + pz * n[0] * ol];
};

/* ---------- yol ağı ---------- */
const N = [], E = [];
const dug = (x, z) => { N.push([x, z]); E.push([]); return N.length - 1; };
const bag = (a, b) => { const d = Math.hypot(N[a][0] - N[b][0], N[a][1] - N[b][1]); E[a].push([b, d]); E[b].push([a, d]); };
const halka = r => { const h = []; for (let i = 0; i < 48; i++) h.push(dug(Math.cos(rad(i * 7.5)) * r, Math.sin(rad(i * 7.5)) * r)); h.forEach((n, i) => bag(n, h[(i + 1) % 48])); return h; };
const H1 = halka(R1), H2 = halka(R2);
LM.SOKAK = [22.5, 90, 157.5, 202.5, 247.5, 292.5, 337.5];
LM.SOKAK.forEach(a => bag(H1[a / 7.5], H2[a / 7.5]));
LM.R1 = R1; LM.R2 = R2;
for (const k in Y) {
  const y = Y[k], h = (y.halka === 1 ? H1 : H2)[Math.round(y.a / 7.5) % 48], n = LM.nokta(k, 4);
  y.n = k === 'iskele' ? dug(0, 35) : k === 'fener' ? dug(Math.cos(rad(23)) * 34.5, Math.sin(rad(23)) * 34.5) : dug(n[0], n[1]);
  bag(y.n, h);
}
const bellek = {};
LM.yol = function (a, b) {
  const an = a + '>' + b; if (bellek[an]) return bellek[an];
  const s = Y[a].n, t = Y[b].n, D = N.map(() => 1e9), P = [], bitti = []; D[s] = 0;
  for (;;) {
    let u = -1; for (let i = 0; i < N.length; i++) if (!bitti[i] && D[i] < 1e9 && (u < 0 || D[i] < D[u])) u = i;
    if (u < 0 || u === t) break; bitti[u] = 1;
    for (const [v, d] of E[u]) if (D[u] + d < D[v]) { D[v] = D[u] + d; P[v] = u; }
  }
  const p = []; for (let u = t; u !== undefined; u = P[u]) p.unshift(N[u]);
  return bellek[an] = { p, d: Math.max(2, D[t]) };
};

/* ---------- kişiler ---------- */
/* huy: sosyal, hırs, dürüst, cesur, romantik, kıskanç, duygusal */
LM.KISI = [
  { ad: 'Mia', c: 'k', yas: 31, is: 'firin', rol: 'fırının sahibi', s: 1, huy: [.7, .6, .7, .5, .6, .4, .7], g: { ten: '#f0c6a4', sac: '#b5502e', stil: 'topuz', ust: '#e8795a', alt: '#6b4a3a', onluk: '#fff4e2' } },
  { ad: 'Leo', c: 'e', yas: 29, is: 'kafe', rol: 'garson', huy: [.8, .4, .4, .6, .8, .5, .6], g: { ten: '#d9a07a', sac: '#3a2a22', stil: 'dalga', ust: '#3f8f8a', alt: '#33405a' } },
  { ad: 'Nora', c: 'k', yas: 34, is: 'kutuphane', rol: 'kütüphaneci', huy: [.3, .5, .8, .3, .6, .4, .7], g: { ten: '#f3d3b8', sac: '#2c2836', stil: 'kut', ust: '#7a5ca8', alt: '#4a3d66', gozluk: 1 } },
  { ad: 'Hugo', c: 'e', yas: 42, is: 'atolye', rol: 'atölyenin ustası', s: 1, huy: [.3, .5, .9, .7, .3, .3, .4], g: { ten: '#c98e68', sac: '#4b3527', stil: 'kisa', sakal: '#4b3527', ust: '#c9a13b', alt: '#3f4a58', onluk: '#7b5334' } },
  { ad: 'Clara', c: 'k', yas: 38, is: 'kafe', rol: 'kafenin sahibi', s: 1, huy: [.9, .8, .4, .7, .5, .7, .4], g: { ten: '#8f5b3e', sac: '#1f1a1c', stil: 'kabarik', ust: '#d9486a', alt: '#5a2440' } },
  { ad: 'Oscar', c: 'e', yas: 51, is: 'bakkal', rol: 'bakkalın sahibi', s: 1, huy: [.6, .7, .3, .4, .3, .6, .4], g: { ten: '#eebd98', sac: '#9a9a9a', stil: 'kel', sakal: '#b9b4ac', ust: '#4f7f4a', alt: '#5b5348', onluk: '#e9e2cf' } },
  { ad: 'Elsa', c: 'k', yas: 27, is: 'cicekci', rol: 'çiçekçinin sahibi', s: 1, huy: [.6, .4, .8, .5, .9, .3, .9], g: { ten: '#f6d9c2', sac: '#e9c46a', stil: 'uzun', ust: '#8cc084', alt: '#f4f0e0', sapka: 'hasir' } },
  { ad: 'Felix', c: 'e', yas: 33, is: 'gazete', rol: 'gazeteci', huy: [.8, .8, .5, .8, .5, .4, .4], g: { ten: '#f0c9a8', sac: '#d2691e', stil: 'kisa', ust: '#f0ead8', alt: '#54483e', sapka: 'kasket', gozluk: 1 } },
  { ad: 'Ruth', c: 'k', yas: 47, is: 'han', rol: 'hanın sahibi', s: 1, huy: [.8, .6, .6, .8, .3, .5, .5], g: { ten: '#b97b56', sac: '#6d6570', stil: 'topuz', ust: '#2f5d8c', alt: '#25324a', onluk: '#d8c7a6' } },
  { ad: 'Theo', c: 'e', yas: 24, is: 'firin', rol: 'fırıncı çırağı', huy: [.5, .9, .6, .4, .7, .6, .8], g: { ten: '#a86f4c', sac: '#241b18', stil: 'kabarik', ust: '#f2a541', alt: '#3d5a80', onluk: '#fff4e2' } },
  { ad: 'Vera', c: 'k', yas: 44, is: 'klinik', rol: 'doktor', huy: [.4, .7, .7, .7, .4, .3, .3], g: { ten: '#e8b993', sac: '#8c2f39', stil: 'kut', ust: '#f4f6f7', alt: '#2d7d90' } },
  { ad: 'Jasper', c: 'e', yas: 56, is: 'fener', rol: 'fener bekçisi', huy: [.2, .2, .8, .8, .5, .2, .8], g: { ten: '#d8a27c', sac: '#e6e2da', stil: 'kisa', sakal: '#f0ece2', ust: '#24405e', alt: '#2b2f38', sapka: 'bere' } }
];
LM.HUYAD = ['cana yakın', 'hırslı', 'dürüst', 'cesur', 'romantik', 'kıskanç', 'duygusal'];
LM.HUYTERS = ['içine kapanık', 'kanaatkâr', 'kaypak', 'çekingen', 'mesafeli', 'rahat', 'soğukkanlı'];
LM.MISAFIR = {
  tuccar: { ad: 'Silas', c: 'e', yas: 45, rol: 'gezgin tüccar', huy: [.7, .95, .2, .8, .2, .3, .2], g: { ten: '#dcae8a', sac: '#1d1d22', stil: 'kisa', sakal: '#1d1d22', ust: '#6a1f3a', alt: '#1f1d26', sapka: 'silindir' } },
  sair: { ad: 'Iris', c: 'k', yas: 32, rol: 'gezgin şair', huy: [.8, .4, .6, .8, 1, .3, .9], g: { ten: '#c68d68', sac: '#3f2a56', stil: 'uzun', ust: '#f26d85', alt: '#3a3262', sapka: 'hasir' } },
  ozan: { ad: 'Rowan', c: 'e', yas: 30, rol: 'gezgin ozan', huy: [.9, .4, .5, .8, 1, .3, .8], g: { ten: '#eec39d', sac: '#a4582a', stil: 'dalga', ust: '#5f9e6e', alt: '#4a3b2a', sapka: 'kasket' } },
  mufettis: { ad: 'Agnes', c: 'k', yas: 49, rol: 'müfettiş', huy: [.5, .8, .95, .9, .1, .1, .1], g: { ten: '#f1cfb4', sac: '#55565e', stil: 'topuz', ust: '#5b6470', alt: '#2c3038', gozluk: 1 } }
};

/* ---------- sırlar ---------- */
/* T: hedef kişi adı. yer/saat: geceleri gittiği yer. ipucu: 3 parça */
const ek = LM.ek;
LM.SIR = {
  ask: { hedefli: 'sevgi', ad: t => `${ek(t, 'e')} gizlice âşık`, yer: null, saat: [19, 22], ipucu: [
    t => 'Bugün yine söyleyemedim. Karşıma geçince dilim tutuluyor.',
    t => 'Çekmecemde hiç göndermediğim on bir mektup var. Hepsi aynı isme.',
    t => `O ismi yazmaya elim varmıyor ama baş harfi ${t[0]}.`] },
  borc: { ad: () => 'Anakaradaki bir tefeciye borçlu', yer: 'iskele', saat: [22, 25], ipucu: [
    () => 'Her vapur geldiğinde midem düğümleniyor. Ya bu sefer o gelirse?',
    () => 'Ay sonu yaklaşıyor. Rakamlar yine tutmuyor.',
    () => 'Adamın verdiği süre bitiyor, faiziyle istiyor.'] },
  hirsiz: { ad: () => 'Şenlik kasasındaki parayı o aldı', yer: 'belediye', saat: [22, 25], ipucu: [
    () => 'Belediyenin önünden geçerken başımı çeviriyorum.',
    () => 'Herkes kilidin kırıldığını sanıyor. Anahtar vardı oysa.',
    () => 'Keseyi yerine koymaya gittim, yine yapamadım.'] },
  kose: { ad: () => 'Gazetedeki isimsiz köşeyi o yazıyor', yer: 'gazete', saat: [22, 25], ipucu: [
    () => 'Bugün üç kişi yüzüme karşı o yazıyı övdü. Gülmemek için dudağımı ısırdım.',
    () => 'Mürekkep lekesi parmağımdan çıkmıyor.',
    () => 'Yazıyı gece herkes uyurken kapının altından atıyorum.'] },
  kimlik: { ad: () => 'Gerçek adı bu değil, geçmişinden kaçıyor', yer: 'iskele', saat: [5, 7], ipucu: [
    () => 'Biri arkamdan seslendi, dönmem bir saniye geç kaldı.',
    () => 'Çocukluğumu sordular. Yine başka bir şehir söyledim.',
    () => 'Eski adımla gelen bir zarf. Yakıp denize attım.'] },
  kardes: { hedefli: 'kan', ad: t => `${ek(t, 'in')} bilmediği kardeşi`, yer: null, saat: [19, 22], ipucu: [
    () => 'Annemin gözleri onda da var. Bunu bir tek ben görüyorum.',
    () => 'Buraya iş için geldim sanıyorlar. Birini bulmaya geldim.',
    t => `Aynı fotoğrafın yarısı bende. Öbür yarısı ${t[0]} harfiyle başlayan birinde.`] },
  piyango: { ad: () => 'Piyangoyu kazandı, kimseye söylemedi', yer: 'park', saat: [21, 24], ipucu: [
    () => 'Hesabı yine başkasına ödettim. İçim rahat değil.',
    () => 'Ağacın dibini kontrol ettim, kutu yerinde.',
    () => 'O numaraları ezbere biliyorum artık.'] },
  gidis: { ad: () => 'Kasabadan gizlice gitmeyi planlıyor', yer: 'iskele', saat: [5, 7], ipucu: [
    () => 'Vapur saatlerini öğrendim. Sadece merak, dedim.',
    () => 'Dolabın üstündeki bavulu indirdim, tozunu aldım.',
    () => 'Veda mektubunun ilk satırını yazdım.'] },
  yangin: { ad: () => 'Eski değirmeni yanlışlıkla o yaktı', yer: 'park', saat: [22, 25], ipucu: [
    () => 'Duman kokusu alınca hâlâ elim titriyor.',
    () => 'Değirmenden söz açıldı. Lambadan kimse bahsetmedi.',
    () => 'O gece fitili söndürdüğümü sanmıştım.'] },
  sahne: { ad: () => 'Eskiden ünlü bir şarkıcıydı', yer: 'fener', saat: [21, 24], ipucu: [
    () => 'Radyoda o parça çalınca hemen kapattım.',
    () => 'Rüzgâr sesimi götürüyor, orada kimse duymuyor.',
    () => 'Bir gün plağımı bulacaklar diye korkuyorum.'] },
  okuma: { ad: () => 'Okuma yazma bilmiyor', yer: 'kutuphane', saat: [20, 23], ipucu: [
    () => 'Menüyü elime verdiler. Her zamankinden, dedim.',
    () => 'Gözlüğümü evde unuttum bahanesi eskidi artık.',
    () => 'Bu defter yazı değil, küçük resimlerle dolu. Bugün bir kapı ve bir bulut çizdim.'] },
  tilki: { ad: () => 'Deniz fenerinde yaralı bir tilki saklıyor', yer: 'fener', saat: [20, 23], ipucu: [
    () => 'Bugün de tavuğun yarısını cebime koydum.',
    () => 'Kolumdaki çiziği sordular, çalı dedim.',
    () => 'Artık beni görünce kuyruğunu sallıyor.'] },
  harita: { ad: () => 'Bir hazine haritası buldu, geceleri kazıyor', yer: 'park', saat: [22, 26], ipucu: [
    () => 'Ellerim su topladı. Bahçe işi dedim.',
    () => 'Üç adım kuzey, sonra taşın gölgesi. Ama hangi taş?',
    () => 'Kürek sesini duymasınlar diye rüzgârlı geceleri bekliyorum.'] },
  mektup: { hedefli: 'suc', ad: t => `${ek(t, 'e')} gelen bir mektubu saklıyor`, yer: 'iskele', saat: [21, 24], ipucu: [
    () => 'Yanlış kapıya gelmişti. Ertesi gün veririm demiştim. İki yıl oldu.',
    () => 'Zarfı açmadım. Açmadım ama biliyorum.',
    t => `Zarfın üstündeki isim ${t[0]} harfiyle başlıyor. Onu her görüşümde bir adım geri atıyorum.`] }
};

LM.ESYA = { ask: 'Kurdeleyle bağlanmış, hiç gönderilmemiş mektuplar', borc: 'Üstünde kırmızı damga olan bir tomar zarf', hirsiz: 'Belediyenin mührünü taşıyan bir para kesesi', kose: 'Mürekkep lekeli, üstü çizilmiş yazı taslakları', kimlik: 'Aynı yüz, farklı isim taşıyan iki kimlik', kardes: 'Ortadan yırtılmış eski bir fotoğraf', piyango: 'Camın arkasında saklanan bir bilet', gidis: 'İçi dolu, kilidi açık bir bavul', yangin: 'Camı kırık, isli bir gaz lambası', sahne: 'Kapağında tanıdık bir yüz olan eski bir plak', okuma: 'Yazı yerine küçük resimlerle dolu bir defter', tilki: 'İçinde kızıl tüyler olan bir battaniye', harita: 'Toprağı hâlâ ıslak bir kürek', mektup: 'Başkasına yazılmış, açılmamış sarı bir zarf' };

/* ---------- hayaller ---------- */
LM.HAYAL = {
  dukkan: { ad: 'Kendi dükkânını açmak', is: 'dükkânı için plan yapıyor', yer: 'bos' },
  baskan: { ad: 'Belediye başkanı olmak', is: 'seçim için destek topluyor', yer: 'belediye' },
  ask: { ad: 'Büyük aşkı bulmak', is: 'kalbini dinliyor', yer: 'park' },
  tekne: { ad: 'Kendi teknesiyle denize açılmak', is: 'teknesini yapıyor', yer: 'iskele' },
  kitap: { ad: 'Bir kitap yazmak', is: 'kitabını yazıyor', yer: 'kutuphane' },
  zengin: { ad: 'Kasabanın en zengini olmak', is: 'hesap yapıyor', yer: 'belediye' },
  konser: { ad: 'Meydanda konser vermek', is: 'şarkı çalışıyor', yer: 'fener' },
  bahce: { ad: 'Adanın en güzel bahçesini kurmak', is: 'fidan dikiyor', yer: 'park' }
};
if (typeof module !== 'undefined') module.exports = LM;
})(typeof window !== 'undefined' ? window : globalThis);
