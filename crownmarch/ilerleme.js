// Savaş dışı ilerleme kuralları: arenalar, ödül, geliştirme bedelleri. Çizim bilmez, Node'da denenebilir.
globalThis.Ilerleme = (() => {
  // sv: rakibin tüm birliklerinin ve kulelerinin seviyesi, altin: Orta zorlukta galibiyet ödülü
  const YER = [
    { ad: 'Yeşil Vadi', sv: 1, altin: 100 },
    { ad: 'Kızıl Orman', sv: 2, altin: 140 },
    { ad: 'Kum Geçidi', sv: 3, altin: 200 },
    { ad: 'Buzlu Yol', sv: 5, altin: 280 },
    { ad: 'Taş Boğaz', sv: 6, altin: 380 }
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
  // Yeni birlikler: YENI[n], n+1 numaralı arena açılınca kullanılabilir. Rakip de o arenadan başlayarak bunları kullanır
  const YENI = [['kalkan', 'domuz'], ['sifa', 'balta'], ['casus', 'avci'], ['balyoz', 'ayi']], ILK = ['kilic', 'mizrak', 'ok', 'atli', 'kurt', 'mamut', 'mancinik', 'buyucu'];
  const birlikler = kaz => ILK.concat(...YENI.filter((_, n) => acik(kaz, n + 1)));
  // Sonradan gelen komutanlar ve geldikleri arena; rakip de kendi arenasına kadar gelenleri kullanır
  const KOMYER = { richard: 0, scipio: 0, hannibal: 0, jeanne: 1, boudica: 2, sezar: 3 };
  const komutanlar = kaz => Object.keys(KOMYER).filter(k => acik(kaz, KOMYER[k])), rakipKomutan = yer => Object.keys(KOMYER).filter(k => KOMYER[k] <= yer);
  const birlikYeri = k => YENI.findIndex(l => l.includes(k)) + 1;
  // Rakip destesi: her görevden en az bir birlik, kalanı rastgele
  const GOREV = [['kilic', 'balta', 'atli', 'ayi'], ['mizrak', 'kalkan'], ['ok', 'avci', 'buyucu'], ['mamut', 'balyoz']];
  function rakipDeste(yer, rnd = Math.random) {
    const H = ILK.concat(...YENI.slice(0, yer)), D = [], al = l => { const u = l.filter(k => H.includes(k) && !D.includes(k)); if (u.length) D.push(u[Math.floor(rnd() * u.length)]); };
    GOREV.forEach(al); while (D.length < 8) al(H); return D;
  }
  // Günlük görevler: aynı gün herkese aynı üç görev. say: oyunda biriken sayaç
  const GOREVLER = [
    { say: 'oyna', n: 3, ad: '3 savaş bitir' }, { say: 'kazan', n: 2, ad: '2 savaş kazan' }, { say: 'kule', n: 4, ad: '4 kule yık' }, { say: 'kale', n: 1, ad: 'Rakibin kalesini yık' },
    { say: 'kart', n: 30, ad: 'Sahaya 30 birlik kartı indir' }, { say: 'yetenek', n: 4, ad: 'Komutan yeteneğini 4 kez kullan' }, { say: 'emir', n: 6, ad: 'Birliklerine 6 kez emir ver' }
  ];
  function gunluk(tarih) {
    let h = 2166136261; for (const c of tarih) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
    const H = GOREVLER.map((_, i) => i), L = []; while (L.length < 3) { h = Math.imul(h ^ h >>> 13, 1597334677) >>> 0; L.push(H.splice(h % H.length, 1)[0]); }
    return { t: tarih, g: L.map(i => ({ i, n: 0, al: 0 })), hepsi: 0 };
  }
  const gorevOdul = yer => 50 + 15 * yer;
  // Sandık: GEREK_SANDIK galibiyette bir ve günün üç görevi bitince gelir, yalnız oynayarak kazanılır. Hep altın, bazen de bir birliğe bedava seviye verir
  const GEREK_SANDIK = 3, TERFI = .4;
  function sandikAc(yer, sv, birlikler, rnd = Math.random) {
    const altin = yuvarla((70 + 25 * yer) * (.7 + .8 * rnd())), A = birlikler.filter(k => (sv[k] || 1) < SON_SV);
    return { altin, terfi: A.length && rnd() < TERFI ? A[Math.floor(rnd() * A.length)] : null };
  }
  return { GOREVLER, gunluk, gorevOdul, GEREK_SANDIK, sandikAc, KOMYER, komutanlar, rakipKomutan, YENI, ILK, birlikler, birlikYeri, rakipDeste, YER, GEREK, SON_SV, BASLANGIC, bedel, odul, acik, kalan };
})();
