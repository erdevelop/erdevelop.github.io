// Savaş dışı ilerleme kuralları: arenalar, ödül, geliştirme bedelleri. Çizim bilmez, Node'da denenebilir.
globalThis.Ilerleme = (() => {
  // sv: rakibin tüm birliklerinin ve kulelerinin seviyesi, altin: Orta zorlukta galibiyet ödülü
  const YER = [
    { ad: 'Yeşil Vadi', sv: 1, altin: 100 },
    { ad: 'Kızıl Orman', sv: 2, altin: 140 },
    { ad: 'Kum Geçidi', sv: 4, altin: 200 },
    { ad: 'Buzlu Yol', sv: 6, altin: 280 },
    { ad: 'Taş Boğaz', sv: 7, altin: 380 }
  ];
  const GEREK = 3, SON_SV = 10, BASLANGIC = 100, KATSAYI = { kolay: .7, orta: 1, zor: 1.4 };
  const BEDEL = [40, 60, 90, 130, 180, 240, 310, 390, 480]; // seviye 1'den 2'ye, 2'den 3'e, ...
  const bedel = sv => BEDEL[sv - 1] || 0;
  const yuvarla = n => Math.round(n / 5) * 5;
  // Kaybeden de yıktığı kule kadar kazanır, boş dönmez
  const odul = (yer, zorluk, kazanan, kule) => yuvarla(YER[yer].altin * KATSAYI[zorluk] * (kazanan === 0 ? 1 : (kazanan < 0 ? .35 : .2) + Math.min(2, kule) * .1));
  // kaz: her arenadaki galibiyet sayısı. Bir arenada GEREK galibiyet sonrakini açar.
  const acik = (kaz, yer) => yer === 0 || (kaz[yer - 1] || 0) >= GEREK;
  const kalan = (kaz, yer) => Math.max(0, GEREK - (kaz[yer] || 0));
  return { YER, GEREK, SON_SV, BASLANGIC, bedel, odul, acik, kalan };
})();
