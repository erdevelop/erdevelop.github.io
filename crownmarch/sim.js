// Savaş kuralları. Çizim ve arayüz bilmez; durum düz JSON'dur, bu yüzden kaydedilebilir ve Node'da denenebilir.
globalThis.Sim = (() => {
  const W = 360, H = 560, MID = 280, SURE = 180, UZATMA = 120;
  // yol: koridorların x'i. 0 ve 1 yan yollar (kuleli), 2 orta yol: kulesizdir, doğrudan kaleye çıkar ve `orta` saniyesinde açılır
  const ARENA = { iki: { ad: 'İki yol', yol: [84, 276] }, uc: { ad: 'Üç yol', yol: [62, 298, 180], orta: 60 } };

  // hiz: birim/sn, menzil: birim, ara: iki vuruş arası sn, alan: çevreye de vuran yarıçap, iyi: hangi türe kaç kat vurur.
  // Üstünlükler Küçük Krallık'takiyle aynı: kılıçlı > okçu > mızraklı > süvari > kılıçlı.
  const BIRLIK = {
    kilic:    { ad: 'Kılıçlı',  bedel: 3, adet: 3, can: 182, guc: 21, ara: 1,   menzil: 13,  hiz: 27, iyi: { ok: 1.7 }, not: 'Okçuya karşı güçlü.' },
    mizrak:   { ad: 'Mızraklı', bedel: 3, adet: 2, can: 195, guc: 24, ara: 1.1, menzil: 20,  hiz: 25, iyi: { atli: 2, ayi: 1.5, domuz: 1.5 }, not: 'Süvariye, ayıya ve domuza karşı güçlü.' },
    ok:       { ad: 'Okçu',     bedel: 3, adet: 2, can: 95,  guc: 20, ara: 1.1, menzil: 95,  hiz: 25, mermi: 'ok', iyi: { mizrak: 1.6 }, not: 'Uzaktan vurur, mızraklıya karşı güçlü.' },
    atli:     { ad: 'Süvari',   bedel: 4, adet: 2, can: 235, guc: 33, ara: 1.1, menzil: 16,  hiz: 48, iyi: { kilic: 1.6 }, not: 'Hızlı, kılıçlıya karşı güçlü.' },
    kurt:     { ad: 'Kurtlar',  bedel: 2, adet: 3, can: 112,  guc: 20, ara: .8,  menzil: 12,  hiz: 56, iyi: {}, not: 'Çok hızlı ve ucuz.' },
    mamut:    { ad: 'Mamut',    bedel: 5, adet: 1, can: 1180, guc: 95, ara: 1.7, menzil: 18, hiz: 19, kule: 1, iyi: {}, not: 'Yalnız kulelere saldırır.' },
    mancinik: { ad: 'Mancınık', bedel: 4, adet: 1, can: 210, guc: 52, ara: 2.6, menzil: 128, hiz: 15, mermi: 'tas', alan: 30, iyi: {}, not: 'En uzaktan vurur, çevreye hasar verir.' },
    buyucu:   { ad: 'Büyücü',   bedel: 4, adet: 1, can: 215, guc: 33, ara: 1.4, menzil: 84,  hiz: 24, mermi: 'buyu', alan: 26, iyi: {}, not: 'Kalabalığa alan hasarı verir.' },
    // Arenalar açıldıkça gelenler (Ilerleme.YENI). zirh: mermiden aldığı hasar oranı, hucum: ilk vuruşun katı, cevre: yakın vuruşun yayıldığı yarıçap,
    // sifa: vurmak yerine iyileştirir, gizli: ilk vuruşuna dek görünmez, ofke: canı yarının altındayken vuruş arası bu kadar kısalır
    kalkan:   { ad: 'Kalkanlı', bedel: 4, adet: 1, can: 740, guc: 26, ara: 1.1, menzil: 20,  hiz: 23, zirh: .5, iyi: {}, not: 'Çok dayanıklı, ok ve taştan yarı hasar alır.' },
    domuz:    { ad: 'Domuz',    bedel: 3, adet: 1, can: 445, guc: 39, ara: 1.1, menzil: 15,  hiz: 50, hucum: 3, iyi: {}, not: 'Koşarak dalar, ilk vuruşu çok serttir.' },
    sifa:     { ad: 'Şifacı',   bedel: 3, adet: 1, can: 190, guc: 24, ara: 1.2, menzil: 88,  hiz: 27, sifa: 1, iyi: {}, not: 'Yakınındaki yaralıları iyileştirir, saldırmaz.' },
    balta:    { ad: 'Baltacı',  bedel: 4, adet: 2, can: 240, guc: 36, ara: 1.3, menzil: 15,  hiz: 26, cevre: 26, iyi: {}, not: 'Savurdukça çevresindeki herkese vurur.' },
    casus:    { ad: 'Casus',    bedel: 3, adet: 1, can: 230, guc: 86, ara: 1.4, menzil: 14,  hiz: 38, gizli: 1, iyi: {}, not: 'İlk vuruşuna kadar rakibe görünmez.' },
    avci:     { ad: 'Avcı',     bedel: 4, adet: 1, can: 160, guc: 80, ara: 2.1, menzil: 132, hiz: 24, mermi: 'ok', iyi: {}, not: 'Uzaktan tek hedefe çok sert vurur.' },
    balyoz:   { ad: 'Balyozcu', bedel: 4, adet: 2, can: 285, guc: 27, ara: 1.4, menzil: 15,  hiz: 27, iyi: { bina: 2.6 }, not: 'Kule ve kaleye karşı çok güçlü.' },
    ayi:      { ad: 'Ayı',      bedel: 5, adet: 1, can: 820, guc: 61, ara: 1.3, menzil: 18,  hiz: 30, ofke: .55, iyi: {}, not: 'Yaralanınca öfkelenir, daha hızlı vurur.' },
    // Fraksiyonlarla gelenler. yavas: vurduğunu bu kadar saniye yavaşlatır, yak: bu kadar saniye yakar
    akinci:   { ad: 'Ork akıncı', bedel: 2, adet: 3, can: 108, guc: 17.5, ara: .95, menzil: 13, hiz: 40, iyi: {}, not: 'Ucuz ve kalabalık gelir.' },
    geyik:    { ad: 'Geyikli', bedel: 4, adet: 1, can: 370, guc: 53, ara: 1.05, menzil: 18, hiz: 54, hucum: 2, iyi: { ok: 1.4, avci: 1.4 }, not: 'Çok hızlı dalar, okçulara karşı güçlü.' },
    buzcu:    { ad: 'Buzcu', bedel: 4, adet: 1, can: 205, guc: 36, ara: 1.35, menzil: 86, hiz: 24, mermi: 'buyu', alan: 26, yavas: 1.5, iyi: {}, not: 'Vurduklarını yavaşlatır.' },
    ruh:      { ad: 'Ateş ruhu', bedel: 2, adet: 1, can: 190, guc: 30, ara: .95, menzil: 14, hiz: 50, cevre: 24, yak: 3, iyi: {}, not: 'Hızlı koşar, dokunduğunu tutuşturur.' },
    ent:      { ad: 'Ağaç dev', bedel: 5, adet: 1, can: 840, guc: 50, ara: 1.6, menzil: 20, hiz: 19, cevre: 28, yenile: .012, iyi: {}, not: 'Çevresine vurur, yürürken yarasını kapatır.' },
    sovalye:  { ad: 'Şövalye', bedel: 5, adet: 1, can: 640, guc: 98, ara: 1.35, menzil: 18, hiz: 26, zirh: .75, iyi: {}, not: 'Ağır zırhlı, büyük kılıcı çok sert vurur.' },
    golem:    { ad: 'Taş golem', bedel: 5, adet: 1, can: 980, guc: 66, ara: 1.6, menzil: 18, hiz: 20, zirh: .6, iyi: { bina: 1.4 }, not: 'Taş gövdesi oktan az hasar alır, kuleleri ezer.' }
  };
  // Fraksiyonlar (bkz. /fraksiyonlar.md). Destedeki kartlar ve komutan sayılır; FRAK_ESIK kadar olunca o fraksiyonun kendi kartları güçlenir
  const FRAKLAR = [
    { k: 'insan', ad: 'İnsanlar', can: .06, not: ['Kartları %6 daha dayanıklı olur.', 'Kartları %12 daha dayanıklı olur.'] },
    { k: 'elf', ad: 'Elfler', ara: .04, hiz: .05, not: ['Kartları %4 daha sık vurur, %5 daha hızlı koşar.', 'Kartları %8 daha sık vurur, %10 daha hızlı koşar.'] },
    { k: 'ork', ad: 'Orklar', guc: .08, not: ['Kartları %8 daha sert vurur.', 'Kartları %16 daha sert vurur.'] },
    { k: 'buyucu', ad: 'Büyücüler', guc: .04, can: .04, not: ['Kartları ve büyüleri %4 güçlenir.', 'Kartları ve büyüleri %8 güçlenir.'] }
  ], FRAK_ESIK = [4, 6];
  const FRAK = Object.fromEntries([['kilic', 'mizrak', 'atli', 'mancinik', 'kalkan', 'sovalye', 'richard', 'scipio', 'jeanne', 'sezar'], ['ok', 'okyag', 'sifa', 'casus', 'avci', 'geyik', 'ent', 'elaria'],
    ['kurt', 'mamut', 'domuz', 'balta', 'balyoz', 'ayi', 'akinci', 'gorthak', 'hannibal', 'boudica'], ['buyucu', 'ates', 'don', 'buzcu', 'ruh', 'golem', 'aldemar']].flatMap((L, i) => L.map(k => [k, i])));
  const frakSay = (deste, kom) => FRAKLAR.map((_, i) => [...deste, kom].filter(k => FRAK[k] === i).length), frakDuzey = n => FRAK_ESIK.filter(e => n >= e).length;
  // Yol ayrımı: birlik DAL_SV seviyeye gelince iki yoldan biri seçilir. b: BIRLIK değerlerinin yerine geçenler
  // yak: isabet alanı bu kadar saniye yakar (vuruşun %12'si/sn), yavas: isabet alanı bu kadar saniye yavaşlatır
  const DAL_SV = 5, DAL = {
    kilic: [{ ad: 'Kalabalık', not: 'Üç yerine dört kılıçlı gelir.', b: { adet: 4, can: 144, guc: 18 } }, { ad: 'Keskin kılıç', not: 'Daha sert vurur.', b: { guc: 25.5 } }],
    mizrak: [{ ad: 'Uzun mızrak', not: 'Daha uzaktan vurur.', b: { menzil: 38 } }, { ad: 'Zırhlı', not: 'Daha dayanıklıdır.', b: { can: 230 } }],
    ok: [{ ad: 'Ateşli ok', not: 'Vurduğu birlik 3 saniye yanar.', b: { yak: 3 } }, { ad: 'Seri atış', not: 'Daha sık atar.', b: { ara: .92 } }],
    atli: [{ ad: 'Zırhlı süvari', not: 'Daha dayanıklıdır.', b: { can: 285 } }, { ad: 'Hücum', not: 'İlk vuruşu iki buçuk kat serttir.', b: { hucum: 2.5 } }],
    kurt: [{ ad: 'Büyük sürü', not: 'Üç yerine dört kurt gelir.', b: { adet: 4, can: 94, guc: 17 } }, { ad: 'Vahşi', not: 'Daha sık ısırır.', b: { ara: .61 } }],
    mamut: [{ ad: 'Kalın deri', not: 'Ok ve taştan az hasar alır.', b: { zirh: .75 } }, { ad: 'Koşan mamut', not: 'Daha hızlı yürür.', b: { hiz: 25 } }],
    mancinik: [{ ad: 'Ateşli taş', not: 'Düştüğü yerdekiler 3 saniye yanar.', b: { yak: 3 } }, { ad: 'Büyük taş', not: 'Daha geniş alana vurur.', b: { alan: 48 } }],
    buyucu: [{ ad: 'Buz büyüsü', not: 'Vurduklarını yavaşlatır.', b: { yavas: 1.4 } }, { ad: 'Geniş büyü', not: 'Daha geniş alana vurur.', b: { alan: 38 } }],
    kalkan: [{ ad: 'Kale gibi', not: 'Daha dayanıklıdır.', b: { can: 885 } }, { ad: 'Kalkan vuruşu', not: 'Çok daha sert vurur.', b: { guc: 42 } }],
    domuz: [{ ad: 'Kalın post', not: 'Daha dayanıklıdır.', b: { can: 535 } }, { ad: 'Kör öfke', not: 'İlk vuruşu daha da serttir.', b: { hucum: 5 } }],
    sifa: [{ ad: 'Güçlü şifa', not: 'Daha çok iyileştirir.', b: { guc: 31 } }, { ad: 'Uzak şifa', not: 'Daha uzaktakilere yetişir.', b: { menzil: 125, can: 220 } }],
    balta: [{ ad: 'Geniş savuruş', not: 'Daha geniş alana vurur.', b: { cevre: 36 } }, { ad: 'Zırhlı baltacı', not: 'Daha dayanıklıdır.', b: { can: 285 } }],
    casus: [{ ad: 'Suikast', not: 'İlk vuruşu iki kat serttir.', b: { hucum: 2 } }, { ad: 'Çevik', not: 'Daha hızlı ve dayanıklıdır.', b: { hiz: 48, can: 270 } }],
    avci: [{ ad: 'Delici ok', not: 'Daha sert vurur.', b: { guc: 97 } }, { ad: 'Keskin göz', not: 'Daha uzağa atar.', b: { menzil: 160 } }],
    balyoz: [{ ad: 'Duvar yıkan', not: 'Kule ve kaleye daha sert vurur.', b: { iyi: { bina: 3.5 } } }, { ad: 'Zırhlı balyozcu', not: 'Daha dayanıklıdır.', b: { can: 340 } }],
    ayi: [{ ad: 'Kalın kürk', not: 'Daha dayanıklıdır.', b: { can: 965 } }, { ad: 'Kan öfkesi', not: 'Yaralanınca çok daha hızlı vurur.', b: { ofke: .38 } }],
    akinci: [{ ad: 'Sürü', not: 'Üç yerine dört akıncı gelir.', b: { adet: 4, can: 95, guc: 16 } }, { ad: 'Pala', not: 'Daha sert vurur.', b: { guc: 21 } }],
    geyik: [{ ad: 'Gümüş zırh', not: 'Daha dayanıklıdır.', b: { can: 465 } }, { ad: 'Boynuz darbesi', not: 'İlk vuruşu üç buçuk kat serttir.', b: { hucum: 3.5 } }],
    buzcu: [{ ad: 'Derin ayaz', not: 'Daha uzun yavaşlatır.', b: { yavas: 2.6 } }, { ad: 'Buz kıymığı', not: 'Daha sert vurur.', b: { guc: 43 } }],
    ruh: [{ ad: 'İki alev', not: 'Bir yerine iki ruh gelir.', b: { adet: 2, can: 112, guc: 18 } }, { ad: 'Kor yürek', not: 'Daha dayanıklıdır.', b: { can: 232 } }],
    ent: [{ ad: 'Kalın kabuk', not: 'Daha dayanıklıdır.', b: { can: 980 } }, { ad: 'Yeşeren dallar', not: 'Yarasını iki kat hızlı kapatır.', b: { yenile: .024 } }],
    sovalye: [{ ad: 'Çelik levha', not: 'Oktan ve taştan daha az hasar alır.', b: { zirh: .5, can: 675 } }, { ad: 'Geniş savuruş', not: 'Çevresindekilere de vurur.', b: { cevre: 24 } }],
    golem: [{ ad: 'Granit', not: 'Daha dayanıklıdır.', b: { can: 1140 } }, { ad: 'Kule ezen', not: 'Kulelere daha sert vurur.', b: { iyi: { bina: 2 } } }]
  };
  const DALLI = Object.fromEntries(Object.keys(DAL).map(k => [k, DAL[k].map(d => ({ ...BIRLIK[k], ...d.b }))]));
  const dalli = (k, d) => DALLI[k] && DALLI[k][d] || BIRLIK[k];
  // Birlik uyumları: aynı yolda r kadar yakın duran iki birlik birbirini güçlendirir. Çarpanlar: hasar (aldığı), hiz, guc, bina (binaya vuruşu), menzil
  const UYUM = [
    { ad: 'Sıkı saf', k: ['kilic', 'mizrak'], r: 70, hasar: .85, not: 'Yan yana %15 az hasar alırlar.' },
    { ad: 'Akın', k: ['atli', 'kurt'], r: 80, guc: 1.15, not: 'Birlikte %15 sert vururlar.' },
    { ad: 'Kuşatma', k: ['mamut', 'mancinik'], r: 150, bina: 1.2, not: 'Birlikte kulelere %20 sert vururlar.' },
    { ad: 'Kalkan ardı', k: ['ok', 'kalkan'], r: 125, menzil: 1.25, kim: 'ok', not: 'Okçu kalkanlının ardından %25 uzağa atar.' },
    { ad: 'Av', k: ['avci', 'domuz'], r: 140, guc: 1.15, not: 'Birlikte %15 sert vururlar.' },
    { ad: 'Vahşi güç', k: ['balta', 'ayi'], r: 80, hasar: .85, not: 'Yan yana %15 az hasar alırlar.' }
  ];
  const UYUMU = {}; UYUM.forEach((U, n) => U.k.forEach((k, i) => UYUMU[k] = { n, es: U.k[1 - i] }));
  // Sunak: yollardan birinin ortasında durur. Yanında yalnız bir tarafın birliği kalınca SUNAK.sure saniyede ele geçer, sahibinin enerjisi hızlı dolar
  const SUNAK = { r: 52, sure: 3, hiz: 1.2, bas: 15 };
  const KOMUTAN = {
    richard:  { ad: 'Richard',  can: 780, guc: 56, ara: 1,   menzil: 16, hiz: 28, yetenek: 'Aslan yürek',   not: '7 saniye boyunca tüm birliklerin daha hızlı koşar ve %35 sert vurur.' },
    scipio:   { ad: 'Scipio',   can: 760, guc: 40, ara: 1.1, menzil: 22, hiz: 25, yetenek: 'Kalkan duvarı', not: '7 saniye boyunca tüm birliklerin yarı hasar alır.' },
    hannibal: { ad: 'Hannibal', can: 790, guc: 46, ara: 1.1, menzil: 17, hiz: 42, yetenek: 'Mamut çağrısı', not: 'Hannibal\'ın yanına bir mamut gelir.' },
    // Arenalar açıldıkça gelenler (Ilerleme.KOMYER)
    jeanne:   { ad: 'Jeanne',   can: 740, guc: 45, ara: 1,   menzil: 18, hiz: 38, yetenek: 'Kutsal sancak', not: 'Sahadaki bütün birliklerin canlarının yarısı kadar iyileşir.' },
    boudica:  { ad: 'Boudica',  can: 970, guc: 65, ara: 1,   menzil: 22, hiz: 30, yetenek: 'Savaş çığlığı', not: 'Yakındaki rakipler geri savrulur ve 4 saniye sersemler.' },
    sezar:    { ad: 'Sezar',    can: 950, guc: 48, ara: 1.1, menzil: 16, hiz: 26, yetenek: 'Kazık duvar',   not: 'Önüne 12 saniye duran sağlam bir duvar kurar.' },
    elaria:   { ad: 'Elaria',   can: 420, guc: 41, ara: 1.05, menzil: 92, hiz: 30, mermi: 'ok', yetenek: 'Yıldız okları', not: 'Yakındaki en kalabalık üç yere ok yağdırır.' },
    gorthak:  { ad: 'Gorthak',  can: 860, guc: 60, ara: 1.2, menzil: 18, hiz: 25, cevre: 24, yetenek: 'Savaş davulu', not: 'Yanına üç ork akıncı çağırır.' },
    aldemar:  { ad: 'Aldemar',  can: 450, guc: 38, ara: 1.35, menzil: 86, hiz: 25, mermi: 'buyu', alan: 26, yetenek: 'Kadim kaynak', not: 'Hemen 1 enerji verir, enerjin 7 saniye daha hızlı dolar.' }
  };
  // Büyü kartları: birlik indirmez, sahanın her yerine atılır. sure: isabete dek geçen süre, bina: kule ve kaleye giden pay, yan: yanma süresi, don: dondurma süresi
  const BUYU = {
    okyag: { ad: 'Ok seli', bedel: 3, r: 54, sure: .7, guc: 200, bina: .3, not: 'Bir alana ok yağdırır, kalabalık ama zayıf birlikleri siler.' },
    ates:  { ad: 'Ateş',       bedel: 4, r: 44, sure: .6, guc: 60, saniye: 60, yan: 5, bina: .35, not: 'Yeri 5 saniye yakar, içinde duran herkese hasar verir.' },
    don:   { ad: 'Dondurma',   bedel: 2, r: 64, sure: .4, guc: 75, don: 4, bina: 0, not: 'Birlikleri ve kuleleri 4 saniye dondurur.' }
  };
  // Boss'lar: rakip kalenin yerini tutar, yolda yürür. Canı üçte ikiye ve üçte bire inince inine döner, öbür yoldan gelir. oz: özel vuruş; uyari saniye önce yeri belli olur
  const BOSS = {
    ayi:    { k: 'ayi',    ad: 'Karapençe',    can: 4100, guc: 63, ara: 1.35, menzil: 26, hiz: 21, cevre: 30, bedel: 7, adet: 1, iyi: { bina: .45 }, boy: 104, oz: 'sarsinti', bekle: 9,  uyari: 1.4, ozAd: 'Yer sarsıntısı', not: 'Yeri döver, çevresindekileri sersemletir.' },
    kaplan: { k: 'kaplan', ad: 'Kızıl Gölge',  can: 3800, guc: 48, ara: .95,  menzil: 24, hiz: 25, bedel: 7, adet: 1, iyi: { bina: .45 }, boy: 92, oz: 'atilis',   bekle: 8,  uyari: 1.1, ozAd: 'Atılış', not: 'Arkadaki okçu ve büyücülerin üstüne atlar.' },
    mamut:  { k: 'mamut',  ad: 'Mamut Kralı',  can: 5200, guc: 74, ara: 1.8,  menzil: 28, hiz: 18, cevre: 26, bedel: 7, adet: 1, iyi: { bina: .7 }, boy: 116, oz: 'hucum',    bekle: 10, uyari: 1.5, ozAd: 'Yıkıcı hücum', not: 'Yol boyunca hücum eder, kapıları kırar.' },
    kurt:   { k: 'kurt',   ad: 'Buz Dişi',     can: 3650, guc: 47, ara: .9,   menzil: 24, hiz: 25, bedel: 7, adet: 1, iyi: { bina: .5 }, boy: 72, oz: 'uluma',    bekle: 10, uyari: 1,   ozAd: 'Uluma', not: 'Sürüsünü çağırır, yakınındakileri yavaşlatır.' },
    ejder:  { k: 'ejder',  ad: 'Kor Ejderi',   can: 2950, guc: 42, ara: 1.5,  menzil: 88, hiz: 0, sabit: 1, mermi: 'alev', alan: 24, bedel: 7, adet: 1, iyi: { bina: 1 }, boy: 122, oz: 'alev', bekle: 7, uyari: 1.3, ozAd: 'Alev', not: 'İninden kalkmaz, sahanın her yerine ateş püskürtür.' }
  };
  const IN = [W / 2, 98]; // boss'un ini
  // Savaş alanının hâli. Hepsi savaş süresinden hesaplanır, ayrı durum tutmaz
  const HAVA = {
    acik: { ad: '' },
    kopru: { ad: 'Yıkılan köprü', not: 'Ortadan nehir geçer. Köprüler sırayla yıkılır, onarılana dek o yoldan geçilmez.' },
    sis: { ad: 'Sis', not: 'Uzaktaki rakipler görünmez, okçuların menzili kısalır.' },
    gece: { ad: 'Gece', not: 'Kuleler daha yakını görür, baskın vaktidir.' },
    firtina: { ad: 'Fırtına', not: 'Ara ara fırtına kopar, herkes yavaşlar.' }
  };
  const kopru = s => { if (s.hava !== 'kopru' || s.t < 35) return null; const t = s.t - 35, p = t % 45, yol = Math.floor(t / 45) % 2; return p < 5 ? { yol, durum: 'uyari', kalan: 5 - p } : p < 23 ? { yol, durum: 'yikik', kalan: 23 - p } : null; };
  const firtina = s => s.hava === 'firtina' && s.t > 20 && (s.t - 20) % 30 < 10;
  const kartBilgi = k => BIRLIK[k] || BUYU[k];
  // Birlik sayılmayan saha nesneleri: yürümez, vurmaz, emir almaz
  const NESNE = { duvar: { ad: 'Duvar', bedel: 3, adet: 1, can: 900, guc: 0, ara: 9, menzil: 0, hiz: 0, zirh: .6, iyi: {} } }, SERSEM = 4, DUVAR = 12;
  const TUT_KORUMA = .85, KOM_BEDEL = 5, KOM_DONUS = 25, YET_BEKLE = 24, DESTE = Object.keys(BIRLIK).slice(0, 8); // başlangıç destesi
  // carpan: rakibin enerji hızı, guc: rakip can ve vuruşu, tepki: iki karar arası sn, akil: doğru kart seçme olasılığı
  const ZORLUK = { kolay: { ad: 'Kolay', carpan: .85, guc: .93, tepki: 2.3, akil: .4 }, orta: { ad: 'Orta', carpan: .95, guc: 1, tepki: 1.8, akil: .65, emir: 1 }, zor: { ad: 'Zor', carpan: 1.06, guc: 1, tepki: 1, akil: .95, emir: 1, usta: 1 } };
  // Rakibin huyu: esik: saldırıya geçmek için beklediği enerji, sav: savunmaya geçme eşiği (küçükse erken savunur), kom: komutanı öne sürme olasılığı
  const HUY = {
    denge:   { ad: 'Dengeli', not: 'Hem saldırır hem savunur.', esik: 7.5, sav: .8, kom: .5 },
    akinci:  { ad: 'Akıncı', not: 'Durmadan saldırır, savunmayı az düşünür.', esik: 5.5, sav: 1.25, kom: .8, ben: .8, on: 1.3 },
    kaleci:  { ad: 'Kaleci', not: 'Kulesinin önünde bekler, sonra topluca gelir.', esik: 9.4, sav: .5, kom: .3, ben: 1.3, on: .85 },
    kurnaz:  { ad: 'Kurnaz', not: 'Hep boş bıraktığın yoldan gelir.', esik: 7, sav: .8, kom: .5, bos: .6 }
  };
  // Geriye düşen taraf son direnişe geçer: yıkılan kule farkına göre enerjisi hızlanır
  const DIRENIS = [1, 1.4, 1.6];
  // Geliştirme: her seviye can ve vuruşa %8 ekler
  const kat = sv => 1 + .08 * ((sv || 1) - 1), yildizKat = y => 1 + .05 * ((y || 1) - 1); // her yıldız %5 ekler
  const katT = (T, k) => kat(T.sv && T.sv[k]) * yildizKat(T.yil && T.yil[k]);
  const bilgi = u => u.boss ? BOSS[u.k] : u.kom ? KOMUTAN[u.k] : u.dal !== undefined ? DALLI[u.k][u.dal] : BIRLIK[u.k] || NESNE[u.k], asker = u => !u.boss && (u.kom || !!BIRLIK[u.k]);

  // Math.hypot tarayıcıdan tarayıcıya son basamakta değişebilir; iki telefonda aynı savaş için karekök kullanılır
  const boy2 = (x, y) => Math.sqrt(x * x + y * y);
  const rnd = s => { s.tohum = (s.tohum + 0x6D2B79F5) | 0; let t = Math.imul(s.tohum ^ s.tohum >>> 15, 1 | s.tohum); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const karistir = (s, a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(s) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // taraf 0 oyuncu (altta), 1 rakip (üstte). İkiye ikide dört oyuncu vardır: 0 ve 2 alt takım, 1 ve 3 üst takım.
  // Birlik, kule ve alanın `taraf`ı takımdır; `oy` birliği indiren oyuncudur. s.taraf ve s.zeka oyuncu sırasıyla dizilir
  const takim = i => i & 1, oyn = u => u.oy === undefined ? u.taraf : u.oy;
  const TAKIM_HIZ = .65, TAKIM_KULE = 1.4; // ikiye ikide kişi başı enerji hızı ve kule canı
  function kur({ arena = 'iki', tohum = 1, komutan, zorluk = 'orta', zeka0 = null, yer = 0, sv = [{}, {}], deste = [DESTE, DESTE], yil = [{}, {}], guclu = [{}, {}], boss = null, hava = 'acik', dal = [{}, {}], sunak = true, kisi = 2, huy = null, tec = [null, null] }) {
    const Z = ZORLUK[zorluk], s = { arena, yer, yol: ARENA[arena].yol, t: 0, tohum, uzatma: false, bitti: null, no: 1, birlik: [], mermi: [], olay: [], taraf: [], kule: [], alan: [], hava, boss, zeka: [zeka0, huy ? { ...Z, huy } : Z] };
    for (const i of [0, 1]) {
      const G = guclu[i], guc = i ? Z.guc : 1, kg = guc * kat(sv[i].kale) * (G.kule || 1) * (kisi > 2 ? TAKIM_KULE : 1);
      s.taraf.push({ sv: sv[i], yil: yil[i], dal: dal[i] || {}, guclu: G, enerji: G.enerji ? 8 : 5, carpan: (i ? Z.carpan * (boss ? .72 : 1) : zeka0 ? zeka0.carpan : 1) * (G.enerji || 1), guc, deste: karistir(s, [...deste[i]]), kom: i && boss ? null : komutan[i], komNo: 0, komBekle: 0, yetBekle: 0, etki: 0, dusun: 1 + i });
      const y = i ? [122, 50] : [438, 510];
      for (const yol of [0, 1]) s.kule.push({ no: s.no++, taraf: i, yol, x: s.yol[yol], y: y[0], can: 950 * kg, tam: 950 * kg, bek: 0, r: 17 });
      if (i && boss) { const u = birim(s, 1, boss, 0, IN[0], IN[1], false, true); if (BOSS[boss].sabit) u.y = 152; u.yol = Math.floor(rnd(s) * 2); u.oz = 7; u.evre = 0; continue; }
      s.kule.push({ no: s.no++, taraf: i, yol: -1, x: W / 2, y: y[1], can: 1900 * kg, tam: 1900 * kg, bek: 0, r: 26 });
    }
    const frakKur = T => { const F = frakSay(T.deste, T.kom).map(frakDuzey); if (F.some(n => n)) T.frak = F; };
    for (let i = 2; i < kisi; i++) { s.taraf.push({ sv: sv[i], yil: yil[i] || {}, dal: dal[i] || {}, guclu: {}, enerji: 5, carpan: 1, guc: 1, deste: karistir(s, [...deste[i]]), kom: komutan[i], komNo: 0, komBekle: 0, yetBekle: 0, etki: 0, dusun: 1 + i }); s.zeka.push(null); }
    s.taraf.forEach(frakKur); s.taraf.forEach((T, i) => { if (tec[i]) { T.tec = tec[i]; T.enerji = Math.min(10, T.enerji + (tec[i].enerji || 0)); } }); // tec: komutanın teçhizatı (Ilerleme.tecEtki)
    if (kisi > 2) for (const T of s.taraf) T.carpan = TAKIM_HIZ;
    // Nehir geçen alanda ve boss savaşında sunak olmaz
    if (sunak && !boss && hava !== 'kopru') { const yol = Math.floor(rnd(s) * 2); s.sunak = { yol, x: s.yol[yol] + (yol ? -44 : 44) * (arena === 'uc' ? .9 : 1), y: MID, sahip: -1, kim: -1, p: 0 }; }
    return s;
  }
  // Sunağa kim daha yakınsa: iki taraf birden varsa durur, kimse yoksa yarım kalan dolum söner
  function sunakAdim(s, dt) {
    const A = s.sunak; if (!A || s.t < SUNAK.bas) return; if (s.t - dt < SUNAK.bas) s.olay.push({ tip: 'sunakac', x: A.x, y: A.y });
    const var_ = [0, 0]; for (const u of s.birlik) if (asker(u) && u.can > 0 && !u.gizli && u.dog <= 0 && uzak(u, A) < SUNAK.r) var_[u.taraf] = 1;
    if (var_[0] && var_[1]) return; const i = var_[0] ? 0 : var_[1] ? 1 : -1;
    if (i < 0 || i === A.sahip || A.kim >= 0 && A.kim !== i) { A.p = Math.max(0, A.p - dt / SUNAK.sure * (i < 0 ? .5 : 2)); if (!A.p) A.kim = -1; if (i < 0 || i === A.sahip || A.p) return; }
    A.kim = i; A.p += dt / SUNAK.sure; if (A.p < 1) return;
    A.sahip = i; A.kim = -1; A.p = 0; s.olay.push({ tip: 'sunak', taraf: i, x: A.x, y: A.y });
  }
  const acikYol = s => s.yol.map((_, i) => i).filter(i => i < 2 || s.t >= ARENA[s.arena].orta);
  const yanKule = (s, taraf, yol) => s.kule.find(k => k.taraf === taraf && k.yol === yol && k.can > 0);
  const anaKule = (s, taraf) => s.kule.find(k => k.taraf === taraf && k.yol === -1);
  const el = (s, i) => s.taraf[i].deste.slice(0, 4);
  const komutan = (s, i) => s.birlik.find(u => u.no === s.taraf[i].komNo && u.can > 0);
  // Koyma sınırı: kendi yarın; karşı yan kule düştüyse o yolda daha ileri
  const sinir = (s, i, yol) => { const t = takim(i), pay = yol === 2 || yanKule(s, 1 - t, yol) ? 18 : -95; return t ? [74, MID - pay] : [MID + pay, H - 74]; };

  const birim = (s, i, k, yol, x, y, kom, boss) => { const T = s.taraf[i], dal = !boss && !kom && DAL[k] ? (T.dal || {})[k] : undefined, B = boss ? BOSS[k] : kom ? KOMUTAN[k] : dal !== undefined ? DALLI[k][dal] : BIRLIK[k] || NESNE[k], G = T.guclu || {}, g = T.guc * katT(T, k), F = !boss && T.frak && k in FRAK ? T.frak[FRAK[k]] : 0, Q = F ? FRAKLAR[FRAK[k]] : null, fc = Q ? 1 + F * (Q.can || 0) : 1, fg0 = Q ? 1 + F * (Q.guc || 0) : 1, E = !boss && T.tec || {}, uz = B.menzil > 60 && !B.sifa, ec = 1 + (E.can || 0) + (kom ? E.kcan || 0 : uz ? 0 : E.ycan || 0), fg = fg0 * (1 + (E.guc || 0) + (kom ? E.kguc || 0 : uz ? E.uguc || 0 : 0)); const u = { no: s.no++, taraf: takim(i), oy: i, k, kom: !!kom, yol, x, y, can: B.can * g * (G.can || 1) * fc * ec, tam: B.can * g * (G.can || 1) * fc * ec, guc: g * (G.guc || 1) * fg, hiz: (G.hiz || 1) * (Q ? 1 + F * (Q.hiz || 0) : 1) * (1 + (E.hiz || 0)), bek: .3, dog: .7, vur: 9, yuru: 0, isabet: 0, yanX: takim(i) ? -1 : 1 }; if (Q && Q.ara) u.ara = 1 - F * Q.ara; if (boss) u.boss = 1; if (dal !== undefined) u.dal = dal; if (B.gizli) u.gizli = 1; if (B.hucum) u.hucum = 1; s.birlik.push(u); return u; };
  function yer(s, i, yol, y) { const [a, b] = sinir(s, i, yol); return Math.max(a, Math.min(b, y)); }
  function koy(s, i, kart, yol, y) {
    const T = s.taraf[i]; if (s.bitti || !acikYol(s).includes(yol)) return false;
    const buyu = BUYU[kart]; y = buyu ? Math.max(40, Math.min(H - 40, y)) : yer(s, i, yol, y);
    if (kart === 'kom') {
      if (!T.kom || T.enerji < komBedel(s, i) || T.komBekle > 0 || komutan(s, i)) return false;
      T.enerji -= komBedel(s, i); T.komNo = birim(s, i, T.kom, yol, s.yol[yol], y, true).no; T.yetBekle = 3;
    } else {
      const B = buyu || dalli(kart, (T.dal || {})[kart]), n = T.deste.indexOf(kart);
      if (n < 0 || n > 3 || T.enerji < B.bedel) return false;
      T.enerji -= B.bedel;
      // Oynanan kart sıranın sonuna gider, yerine sıradaki gelir
      T.deste[n] = T.deste[4]; T.deste.splice(4, 1); T.deste.push(kart);
      if (buyu) alanEkle(s, { tur: kart, kim: [i, kart], taraf: takim(i), x: s.yol[yol], y, r: B.r, t: B.sure, guc: T.guc * katT(T, kart) * ((T.guclu || {}).guc || 1) * (T.frak ? 1 + T.frak[FRAK[kart]] * (FRAKLAR[FRAK[kart]].guc || 0) : 1) * (1 + ((T.tec || {}).buyu || 0)) });
      else for (let k = 0; k < B.adet; k++) birim(s, i, kart, yol, s.yol[yol] + (k - (B.adet - 1) / 2) * 23, y + (rnd(s) - .5) * 6);
    }
    s.olay.push({ tip: 'koy', buyu: buyu ? 1 : 0, taraf: takim(i), oy: i, x: s.yol[yol], y, kom: kart === 'kom', k: kart === 'kom' ? T.kom : kart });
    return true;
  }
  const komBedel = (s, i) => KOM_BEDEL - ((s.taraf[i].guclu || {}).kom ? 2 : 0);
  // Emir bir yoldaki bütün birliklere verilir, o yola sonradan inen de uyar. Yolda birlik kalmayınca silinir.
  // tut: birliklerin ortasında bir hat kurulur; cekil: hat kendi kulenin önüdür, oraya varana dek dövüşülmez
  const evY = (s, i, yol) => { const t = takim(i), y = yol < 2 && yanKule(s, t, yol) ? 404 : 448; return t ? H - y : y; };
  const emirAl = (s, i, yol) => (s.taraf[i].emir || {})[yol];
  function emirVer(s, i, yol, tip) {
    const L = s.birlik.filter(u => oyn(u) === i && u.yol === yol && u.can > 0 && asker(u)), T = s.taraf[i]; if (s.bitti || !L.length) return false;
    T.emir = T.emir || {}; const y = tip === 'cekil' ? evY(s, i, yol) : L.reduce((a, u) => a + u.y, 0) / L.length;
    if (tip === 'ilerle') delete T.emir[yol]; else T.emir[yol] = { tip, y };
    s.olay.push({ tip: 'emir', emir: tip, taraf: takim(i), oy: i, yol, x: L.reduce((a, u) => a + u.x, 0) / L.length, y }); return true;
  }
  const hatY = (u, E) => E.y + (bilgi(u).menzil > 60 ? (u.taraf ? -26 : 26) : 0); // uzaktan vuranlar hattın arkasında durur
  function yetenek(s, i) {
    const T = s.taraf[i], u = komutan(s, i), t = takim(i);
    if (!u || T.yetBekle > 0 || s.bitti) return false;
    if (T.kom === 'hannibal') birim(s, i, 'mamut', u.yol, u.x + (u.x < W / 2 ? 22 : -22), u.y);
    else if (T.kom === 'jeanne') { for (const e of s.birlik) if (e.taraf === t && e.can > 0 && asker(e)) { e.can = Math.min(e.tam, e.can + e.tam * .5); s.olay.push({ tip: 'sifa', x: e.x, y: e.y, taraf: t }); } }
    else if (T.kom === 'boudica') { for (const e of s.birlik) if (e.taraf !== t && e.can > 0 && asker(e) && uzak(e, u) < 140) { e.sersem = SERSEM; e.gizli = 0; e.y = Math.max(74, Math.min(H - 74, e.y + (t ? 34 : -34))); } }
    else if (T.kom === 'sezar') { const d = birim(s, i, 'duvar', u.yol, u.yol < 2 && u.y > 122 && u.y < 438 ? s.yol[u.yol] : u.x, Math.max(80, Math.min(H - 80, u.y + (t ? 34 : -34)))); d.omur = DUVAR; }
    else if (T.kom === 'gorthak') for (let k = 0; k < 3; k++) birim(s, i, 'akinci', u.yol, u.x + (k % 2 ? 16 : -16) * (k > 1 ? 1.7 : 1), u.y + (t ? -1 : 1) * (k > 1 ? 16 : 0));
    else if (T.kom === 'elaria') {
      const L = s.birlik.filter(e => e.taraf !== t && e.can > 0 && !e.gizli && (asker(e) || e.boss) && uzak(e, u) < 210), al = [];
      for (let n = 0; n < 3 && L.length; n++) { let en = -1, h = null; for (const e of L) { if (al.some(a => uzak(a, e) < 40)) continue; const d = L.filter(q => uzak(q, e) < 44).reduce((a, q) => a + deger(q), 0); if (d > en) { en = d; h = e; } } if (!h) break; al.push(h); }
      for (const h of al) alanEkle(s, { tur: 'okyag', kim: [i, 'elaria'], taraf: t, x: h.x, y: h.y, r: 46, t: .5, guc: .8 * u.guc });
    } else { T.etki = 7; if (T.kom === 'aldemar') T.enerji = Math.min(10, T.enerji + 1); }
    T.yetBekle = YET_BEKLE * ((T.guclu || {}).kom || 1) * (1 - ((T.tec || {}).yet || 0)); s.olay.push({ tip: 'yetenek', taraf: t, oy: i, x: u.x, y: u.y });
    return true;
  }
  // Savaş raporu: hangi oyuncunun hangi kartı ne kadar hasar verdi ve kaç birlik devirdi. Yalnız sayar, savaşı etkilemez. kim: [oyuncu, kart]
  function raporla(s, kim, h, guc) { const R = (s.rapor = s.rapor || {})[kim[0]] = (s.rapor || {})[kim[0]] || {}, q = R[kim[1]] = R[kim[1]] || [0, 0]; q[0] += Math.min(guc, h.can); if (h.k && guc >= h.can) q[1]++; }
  function hasar(s, h, guc, mermi, kim) {
    if (h.can <= 0) return;
    if (mermi && h.k && bilgi(h).zirh) guc *= bilgi(h).zirh;
    const T = s.taraf[oyn(h)];
    if (h.k && T.kom === 'scipio' && T.etki > 0) guc *= .5;
    if (h.k) { const E = emirAl(s, oyn(h), h.yol); if (E && E.tip === 'tut' && Math.abs(h.y - hatY(h, E)) < 30) guc *= TUT_KORUMA; }
    if (h.uyum && UYUM[h.uyum - 1].hasar) guc *= UYUM[h.uyum - 1].hasar;
    if (h.boss && h.geri) guc *= .4;
    if (kim) raporla(s, kim, h, guc);
    h.can -= guc; h.isabet = .13;
    if (h.can > 0) return;
    if (h.k && h.no === T.komNo) T.komBekle = KOM_DONUS * (1 - ((T.tec || {}).donus || 0));
    s.olay.push({ tip: h.boss ? 'bossoldu' : h.k === 'duvar' ? 'kirik' : h.k ? 'olum' : 'yikim', taraf: h.taraf, x: h.x, y: h.y, ana: h.yol === -1 });
  }
  // Yerdeki etki alanları: önce t saniye uyarı, sonra vuruş, `kal` varsa yanmayı sürdürür. Büyüler ve boss vuruşları ortak kullanır
  const alanEkle = (s, a) => { a.tam = a.t; (s.alan = s.alan || []).push(a); return a; };
  const icinde = (a, u, pay = 0) => a.boy ? Math.abs(u.x - a.x) < a.r + pay && u.y > a.y - pay && u.y < a.y + a.boy + pay : boy2(u.x - a.x, u.y - a.y) < a.r + pay;
  function alanAdim(s, a, dt) {
    const B = BUYU[a.tur], dusman = s.birlik.filter(u => u.taraf !== a.taraf && u.can > 0 && icinde(a, u)), kule = s.kule.filter(k => k.taraf !== a.taraf && k.can > 0 && icinde(a, k, k.r * .5));
    if (a.kal > 0) { a.kal -= dt; for (const u of dusman) hasar(s, u, a.sn * dt, 0, a.kim); for (const k of kule) hasar(s, k, a.sn * dt * a.bina, 0, a.kim); return; }
    if ((a.t -= dt) > 0) return;
    const S = a.no && s.birlik.find(u => u.no === a.no); if (a.no && !S) { a.bit = 1; return; } // vuruşu hazırlarken ölen boss vuramaz
    const guc = B ? B.guc * a.guc : a.guc;
    for (const u of dusman) { hasar(s, u, guc, a.tur === 'okyag', a.kim); const kat = u.boss ? .35 : 1; if (B && B.don) { u.sersem = B.don * kat; u.don = u.sersem; u.gizli = 0; } if (a.sersem) u.sersem = a.sersem; if (a.yavas) u.yavas = a.yavas; }
    for (const k of kule) { hasar(s, k, guc * (B ? B.bina : a.bina || .5), 0, a.kim); if (B && B.don) k.don = B.don; }
    s.olay.push({ tip: 'alan', tur: a.tur, x: a.x, y: a.boy ? a.y + a.boy : a.y, r: a.r, taraf: a.taraf });
    if (S) { S.hazir = 0; if (a.git) S.atla = { x0: S.x, y0: S.y, x: a.git[0], y: a.git[1], t: 0, sure: a.tur === 'hucum' ? .45 : .28 }; if (a.tur === 'uluma') for (let k = 0; k < 3 + S.evre; k++) birim(s, S.taraf, 'kurt', S.yol, S.x + (k - 1.5) * 24, S.y + 16); }
    if (B && B.yan || a.yan) { a.kal = a.yan || B.yan; a.kalTam = a.kal; a.sn = a.saniye || B.saniye * a.guc; a.bina = B ? B.bina : .3; } else a.bit = 1;
  }
  // Boss: özel vuruşa hazırlanır, can eşiklerinde inine dönüp yol değiştirir. true dönerse bu adımda başka iş yapmaz
  function bossAdim(s, u, B, dt) {
    if (u.atla) { const A = u.atla; A.t += dt; const q = Math.min(1, A.t / A.sure); u.x = A.x0 + (A.x - A.x0) * q; u.y = A.y0 + (A.y - A.y0) * q; if (q >= 1) u.atla = null; return true; }
    if (u.hazir || s.t < 6) return true; // savaş başında kısa bir süre inde bekler
    const evre = u.can < u.tam / 3 ? 2 : u.can < u.tam * 2 / 3 ? 1 : 0;
    if (evre > u.evre) { u.evre = evre; u.oz = Math.min(u.oz, 3); s.olay.push({ tip: 'evre', x: u.x, y: u.y, k: u.k }); if (!B.sabit) u.geri = 1; }
    if (u.geri) { if (boy2(u.x - IN[0], u.y - IN[1]) < 6) { u.geri = 0; u.yol = 1 - u.yol; } else git(u, IN[0], IN[1], 95, dt); return true; }
    if (!B.sabit && u.y < 150 && Math.abs(u.x - s.yol[u.yol]) > 14 && !s.birlik.some(e => e.taraf !== u.taraf && !e.gizli && uzak(e, u) < 60)) { git(u, s.yol[u.yol], 146, B.hiz * 1.3, dt); return true; } // inden seçtiği yola çıkar
    if ((u.oz -= dt) > 0) return false;
    const L = s.birlik.filter(e => e.taraf !== u.taraf && e.can > 0 && !e.gizli && e.dog <= 0), yakin = L.filter(e => uzak(e, u) < (B.sabit ? 420 : B.oz === 'atilis' ? 230 : B.oz === 'hucum' ? 150 : 95));
    if (!yakin.length) return false;
    const a = { tur: B.oz, taraf: u.taraf, no: u.no, t: B.uyari, x: u.x, y: u.y, r: 74, guc: 95 * u.guc }; u.oz = B.bekle - 1.5 * u.evre; u.hazir = 1;
    if (B.oz === 'sarsinti') a.sersem = 1.6;
    if (B.oz === 'atilis') { const h = yakin.sort((p, q) => (bilgi(q).menzil > 60) - (bilgi(p).menzil > 60) || uzak(q, u) - uzak(p, u))[0]; Object.assign(a, { x: h.x, y: h.y, r: 38, guc: 150 * u.guc, git: [h.x, h.y] }); }
    if (B.oz === 'hucum') { const h = yakin.sort((p, q) => uzak(p, u) - uzak(q, u))[0], y1 = Math.min(H - 130, u.y + 165); Object.assign(a, { x: Math.abs(h.x - u.x) < 50 ? u.x : s.yol[u.yol], y: u.y, boy: Math.max(40, y1 - u.y), r: 32, guc: 140 * u.guc, bina: .8, git: [u.x, Math.max(u.y, y1 - 10)] }); }
    if (B.oz === 'uluma') Object.assign(a, { r: 112, guc: 25 * u.guc, yavas: 4 });
    if (B.oz === 'alev') { const say = e => L.filter(o => uzak(o, e) < 44).length, h = yakin.sort((p, q) => say(q) - say(p))[0]; Object.assign(a, { x: h.x, y: h.y, r: 44, guc: 65 * u.guc, yan: 3, saniye: 20 * u.guc }); }
    alanEkle(s, a); s.olay.push({ tip: 'hazir', x: u.x, y: u.y, k: u.k, ad: B.ozAd }); return true;
  }
  const uzak = (a, b) => boy2(a.x - b.x, a.y - b.y);

  // Her birliğin yakınındaki eşi. u.uyum: UYUM sırası + 1, u.es: eşin no'su
  function uyumBul(s) {
    for (const u of s.birlik) {
      const M = !u.kom && !u.boss && UYUMU[u.k]; if (!M) continue; const once = u.uyum; u.uyum = 0; u.es = 0; if (u.dog > 0) continue;
      let en = UYUM[M.n].r; for (const e of s.birlik) if (e.k === M.es && e.taraf === u.taraf && e.yol === u.yol && !e.boss && e.can > 0 && e.dog <= 0) { const d = uzak(e, u); if (d < en) { en = d; u.uyum = M.n + 1; u.es = e.no; } }
      const T = s.taraf[u.taraf], G = T.gorulen = T.gorulen || {}; if (u.uyum && !once && !G[M.n]) { G[M.n] = 1; s.olay.push({ tip: 'uyum', n: M.n, taraf: u.taraf, x: u.x, y: u.y }); }
    }
  }
  // İsabetin yan etkileri: yanma ve yavaşlama
  const etkile = (h, o) => { if (!h.k || h.can <= 0) return; if (o.yak) { h.yanik = o.yak; h.yanG = o.guc * .12; } if (o.yavas) h.yavas = Math.max(h.yavas || 0, o.yavas); };
  function adim(s, dt) {
    if (s.bitti) return;
    const once = acikYol(s).length, eski = s.t; s.t += dt;
    if (eski <= SURE - 60 && s.t > SURE - 60) s.olay.push({ tip: 'hizlan' });
    if (acikYol(s).length > once) s.olay.push({ tip: 'orta', x: W / 2, y: MID });
    s.taraf.forEach((T, i) => {
      T.enerji = Math.min(10, T.enerji + dt / 2.8 * (s.t > SURE - 60 ? 2 : 1) * T.carpan * (s.sunak && s.sunak.sahip === takim(i) ? SUNAK.hiz : 1) * (T.kom === 'aldemar' && T.etki > 0 ? 1.4 : 1) * direnis(s, takim(i)));
      for (const k of ['komBekle', 'yetBekle', 'etki']) T[k] = Math.max(0, T[k] - dt);
      if (s.zeka[i]) dusun(s, i, dt);
    });
    const L = s.birlik;
    s.taraf.forEach((T, i) => { for (const y in T.emir) if (!L.some(u => oyn(u) === i && u.yol === +y && asker(u))) delete T.emir[y]; });
    uyumBul(s); sunakAdim(s, dt);
    for (const u of L) birlikAdim(s, u, dt);
    // İç içe geçmesinler
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
      const a = L[i], b = L[j], dx = b.x - a.x, dy = b.y - a.y, d = boy2(dx, dy) || .01, m = 20;
      if (d < m) { const p = (m - d) / 2 * Math.min(1, dt * 12), ux = d < .1 ? 1 : dx / d, uy = dy / d; if (a.k !== 'duvar') { a.x -= ux * p; a.y -= uy * p; } if (b.k !== 'duvar') { b.x += ux * p; b.y += uy * p; } }
    }
    const kp = kopru(s), kapali = kp && kp.durum === 'yikik' ? kp.yol : -1;
    for (const u of L) if (u.yol === kapali && !u.boss && Math.abs(u.y - MID) < 17) u.y = u.y < MID ? MID - 17 : MID + 17; // köprü yıkıkken nehir geçilmez
    for (const u of L) { u.x = Math.max(12, Math.min(W - 12, u.x)); u.y = Math.max(34, Math.min(H - 34, u.y)); } // kalabalık sahanın dışına itmesin
    for (const k of s.kule) {
      if (k.can <= 0) continue;
      k.isabet = Math.max(0, (k.isabet || 0) - dt); if (k.don > 0) { k.don -= dt; continue; } k.bek -= dt;
      if (k.bek > 0) continue;
      let h = null, en = (k.yol < 0 ? 116 : 108) * (s.hava === 'gece' ? .78 : 1);
      for (const u of L) if (u.taraf !== k.taraf && u.can > 0 && !u.gizli) { const d = uzak(u, k); if (d < en) { en = d; h = u; } }
      if (h) { k.bek = .95; at(s, k, h, 'ok', 23 * s.taraf[k.taraf].guc * kat((s.taraf[k.taraf].sv || {}).kale) * ((s.taraf[k.taraf].guclu || {}).kule || 1), 0, 40); }
    }
    for (const o of s.mermi) {
      o.t += dt;
      const h = L.find(u => u.no === o.h && u.can > 0) || s.kule.find(k => k.no === o.h && k.can > 0);
      if (h && !o.alan) { o.hx = h.x; o.hy = h.y; }
      if (o.t < o.sure) continue;
      o.bit = 1;
      if (o.alan) { for (const u of L) if (u.taraf !== o.taraf && boy2(u.x - o.hx, u.y - o.hy) < o.alan) { hasar(s, u, o.guc, 1, o.kim); etkile(u, o); } if (h && !h.k) hasar(s, h, o.guc, 0, o.kim); }
      else if (h) { hasar(s, h, o.guc, 1, o.kim); etkile(h, o); }
      s.olay.push({ tip: 'isabet', tur: o.tur, x: o.hx, y: o.hy });
    }
    s.mermi = s.mermi.filter(o => !o.bit);
    for (const a of s.alan || []) alanAdim(s, a, dt); if (s.alan) s.alan = s.alan.filter(a => !a.bit && !(a.kalTam && a.kal <= 0));
    s.birlik = L.filter(u => u.can > 0);
    for (const t of [0, 1]) { const d = direnis(s, t) > 1; if (d && !(s.direnen || [])[t]) s.olay.push({ tip: 'direnis', taraf: t, x: W / 2, y: t ? 50 : 510 }); (s.direnen = s.direnen || [false, false])[t] = d; }
    bitis(s);
  }
  function at(s, u, h, tur, guc, alan, boy, B = {}) {
    s.olay.push({ tip: 'at', tur, x: u.x });
    s.mermi.push({ tur, boy, x0: u.x, y0: u.y - boy, h: h.no, hx: h.x, hy: h.y, t: 0, sure: Math.max(.16, uzak(u, h) / (tur === 'ok' ? 270 : 170)), guc, alan, taraf: u.taraf, ...u.k ? { kim: [oyn(u), u.k] } : {}, ...B.yak ? { yak: B.yak } : {}, ...B.yavas ? { yavas: B.yavas } : {} });
  }

  function birlikAdim(s, u, dt) {
    u.isabet = Math.max(0, u.isabet - dt); u.vur += dt; u.bek -= dt;
    if (u.can <= 0) return;
    if (u.dog > 0) { u.dog -= dt; return; }
    if (u.k === 'duvar') { if ((u.omur -= dt) <= 0) { u.can = 0; s.olay.push({ tip: 'kirik', x: u.x, y: u.y, taraf: u.taraf }); } return; }
    if (u.yanik > 0) { u.yanik -= dt; const g = u.yanG * dt; if (g < u.can) u.can -= g; else return hasar(s, u, g * 9); }
    if (u.don > 0) u.don -= dt; if (u.yavas > 0) u.yavas -= dt;
    if (u.sersem > 0) { u.sersem -= dt; return; }
    const B = bilgi(u); if (B.yenile) u.can = Math.min(u.tam, u.can + u.tam * B.yenile * dt); if (u.boss && bossAdim(s, u, B, dt)) return;
    const T = s.taraf[oyn(u)], ileri = u.taraf ? 1 : -1, hizli = T.kom === 'richard' && T.etki > 0, puslu = s.hava === 'sis' || firtina(s), hiz = B.hiz * (hizli ? 1.4 : 1) * (u.hiz || 1) * (u.yavas > 0 ? .5 : 1) * (firtina(s) ? .65 : 1), UY = u.uyum ? UYUM[u.uyum - 1] : {}, menzil = B.menzil * (puslu && B.menzil > 60 ? .8 : 1) * (UY.menzil && UY.kim === u.k ? UY.menzil : 1);
    const E = emirAl(s, oyn(u), u.yol), hat = E && hatY(u, E), yolX = y => y > 122 && y < 438 ? s.yol[u.yol] + (u.x - s.yol[u.yol]) * .97 : u.x;
    if (E && E.tip === 'cekil' && (u.y - hat) * ileri > 14) return git(u, yolX(hat), hat, hiz * 1.15, dt);
    if (B.sifa) return sifaAdim(s, u, B, E, hat, yolX, hiz, dt);
    let h = null, en = 1e9;
    const gor = Math.max(s.hava === 'gece' ? 54 : 66, menzil + 16);
    for (const e of s.birlik) if ((!B.kule || e.boss) && e.taraf !== u.taraf && e.can > 0 && !e.gizli) { const d = uzak(e, u); if (d < gor && d < en && (!E || d <= menzil + 6 || Math.abs(e.y - hat) < 80)) { en = d; h = e; } }
    if (!h || en > menzil + 8) for (const k of s.kule) if (k.taraf !== u.taraf && k.can > 0) { const d = uzak(k, u) - k.r; if (d <= menzil && (!h || d < en)) { en = d; h = k; } }
    if (h && en <= menzil + (h.boss ? 14 : h.k ? 6 : 2)) {
      if (Math.abs(h.x - u.x) > 7) u.yanX = h.x < u.x ? -1 : 1;
      if (u.bek > 0) return;
      u.bek = B.ara * (u.ara || 1) * (B.ofke && u.can < u.tam / 2 ? B.ofke : 1) * (u.boss && s.uzatma ? .6 : 1); u.vur = 0; u.gizli = 0;
      const guc = B.guc * (u.guc || T.guc) * (B.iyi && B.iyi[h.boss ? '' : h.k || 'bina'] || 1) * (hizli ? 1.35 : 1) * (u.hucum ? B.hucum : 1) * (UY.guc || 1) * (h.k ? 1 : (UY.bina || 1) * (1 + ((!u.boss && T.tec || {}).bina || 0)));
      if (u.hucum) { u.hucum = 0; s.olay.push({ tip: 'hucum', x: h.x, y: h.y }); }
      if (B.mermi) at(s, u, h, B.mermi, guc, B.alan || 0, 18, B);
      else { const o = B.yak ? { yak: B.yak, guc } : null, kim = [oyn(u), u.k]; hasar(s, h, guc, 0, kim); if (o) etkile(h, o); if (B.cevre) for (const e of s.birlik) if (e !== h && e.taraf !== u.taraf && boy2(e.x - h.x, e.y - h.y) < B.cevre) { hasar(s, e, guc, 0, kim); if (o) etkile(e, o); } s.olay.push({ tip: 'vur', x: (u.x + h.x) / 2, y: (u.y + h.y) / 2 - 8, metal: ['kilic', 'mizrak', 'atli', 'kalkan', 'casus', 'balta', 'balyoz', 'akinci', 'geyik', 'sovalye'].includes(u.k) || u.kom, iri: u.boss }); }
      return;
    }
    if (B.sabit) return;
    if (h && h.k) return git(u, h.x, h.y, hiz, dt);
    if (E) { if (Math.abs(u.y - hat) > 5) git(u, yolX(hat), hat, hiz, dt); return; }
    // Yol: önce yan kule, o düştüyse kaleye dön
    const yan = yanKule(s, 1 - u.taraf, u.yol), ana = anaKule(s, 1 - u.taraf) || s.birlik.find(e => e.boss) || { x: IN[0], y: IN[1] }, donus = u.taraf ? 438 : 122;
    if (yan) git(u, s.yol[u.yol] + (u.x - s.yol[u.yol]) * .97, yan.y, hiz, dt);
    else if ((u.y - donus) * ileri < -4) git(u, u.x, donus, hiz, dt);
    else git(u, ana.x, ana.y, hiz, dt);
  }
  // Şifacı en ağır yaralıya bakar; yaralı yoksa yolundaki en öndeki arkadaşının biraz gerisinden yürür, yalnızsa bekler
  function sifaAdim(s, u, B, E, hat, yolX, hiz, dt) {
    const ileri = u.taraf ? 1 : -1, dost = s.birlik.filter(e => e.taraf === u.taraf && e !== u && e.can > 0 && asker(e)); let h = null, en = .97;
    for (const e of dost) if (uzak(e, u) < B.menzil && e.can / e.tam < en) { en = e.can / e.tam; h = e; }
    if (h && u.bek <= 0) { u.bek = B.ara; u.vur = 0; const m = Math.min(h.tam - h.can, B.guc * u.guc); h.can += m; if (Math.abs(h.x - u.x) > 7) u.yanX = h.x < u.x ? -1 : 1; s.olay.push({ tip: 'sifa', x: h.x, y: h.y, taraf: u.taraf }); }
    if (E) { if (Math.abs(u.y - hat) > 5) git(u, yolX(hat), hat, hiz, dt); return; }
    const on = dost.filter(e => e.yol === u.yol && !(!e.kom && BIRLIK[e.k].sifa)).sort((a, b) => (b.y - a.y) * ileri)[0]; if (!on) return;
    const y = on.y - ileri * 38; if ((y - u.y) * ileri > 4) git(u, u.x + (on.x - u.x) * .3, y, hiz, dt);
  }
  function git(u, x, y, hiz, dt) {
    const dx = x - u.x, dy = y - u.y, d = boy2(dx, dy); if (d < 1) return;
    const p = Math.min(d, hiz * dt); u.x += dx / d * p; u.y += dy / d * p; u.yuru += p;
    if (Math.abs(dx) > 8 && Math.abs(dx) > d * .35) u.yanX = Math.sign(dx);
  }

  const direnis = (s, t) => s.boss ? 1 : DIRENIS[Math.max(0, Math.min(2, skor(s, 1 - t) - skor(s, t)))];
  const skor = (s, i) => s.kule.filter(k => k.taraf !== i && k.can <= 0).length;
  function bitis(s) {
    if (s.boss) {
      if (!s.birlik.some(u => u.boss)) return void (s.bitti = { kazanan: 0, neden: 'boss' });
      if (anaKule(s, 0).can <= 0) return void (s.bitti = { kazanan: 1, neden: 'kale' });
      if (s.t >= SURE && !s.uzatma) { s.uzatma = true; s.olay.push({ tip: 'ofke' }); }
      if (s.t >= SURE + UZATMA) s.bitti = { kazanan: 1, neden: 'sure' };
      return;
    }
    for (const i of [0, 1]) if (anaKule(s, i).can <= 0) return void (s.bitti = { kazanan: 1 - i, neden: 'kale' });
    const a = skor(s, 0), b = skor(s, 1);
    if (s.t >= SURE && a !== b) return void (s.bitti = { kazanan: a > b ? 0 : 1, neden: 'kule' });
    if (s.t >= SURE && !s.uzatma) { s.uzatma = true; s.olay.push({ tip: 'uzatma' }); }
    if (s.t >= SURE + UZATMA) s.bitti = { kazanan: -1, neden: 'berabere' };
  }

  // Yapay zekâ
  const deger = u => (u.kom ? KOM_BEDEL : bilgi(u).bedel / bilgi(u).adet) * (.4 + .6 * u.can / u.tam);
  const KARSI = { kilic: ['atli', 'buyucu', 'mancinik'], mizrak: ['ok', 'buyucu', 'kilic'], ok: ['kilic', 'atli', 'kurt'], atli: ['mizrak'], kurt: ['kilic', 'buyucu', 'mizrak'], mamut: ['kilic', 'atli', 'mizrak', 'ok'], mancinik: ['atli', 'kurt'], buyucu: ['atli', 'kurt'], richard: ['ok', 'mizrak', 'kilic'], scipio: ['ok', 'kilic'], hannibal: ['mizrak', 'ok'],
    kalkan: ['balta', 'kilic', 'buyucu', 'atli'], domuz: ['mizrak', 'kilic', 'kalkan'], sifa: ['atli', 'kurt', 'casus'], balta: ['atli', 'ok', 'buyucu'], casus: ['mizrak', 'kurt', 'kilic'], avci: ['atli', 'kurt', 'casus'], balyoz: ['ok', 'kilic', 'mizrak'], ayi: ['mizrak', 'avci', 'kilic'] };
  Object.assign(KARSI, { jeanne: ['mizrak', 'ok', 'avci'], boudica: ['ok', 'kilic', 'avci'], sezar: ['ok', 'buyucu', 'avci'] });
  Object.assign(KARSI, { akinci: ['balta', 'buyucu', 'kilic', 'ruh'], geyik: ['mizrak', 'kalkan', 'kilic'], buzcu: ['atli', 'casus', 'geyik'], ruh: ['ok', 'mizrak', 'kurt'], ent: ['avci', 'kilic', 'sovalye'], sovalye: ['kilic', 'kurt', 'akinci', 'buyucu'], golem: ['sovalye', 'kilic', 'akinci'], elaria: ['atli', 'geyik', 'casus'], gorthak: ['ok', 'buzcu', 'avci'], aldemar: ['atli', 'geyik', 'casus'] });
  KARSI.mamut.push('sovalye'); KARSI.ok.push('geyik'); KARSI.avci.push('geyik'); KARSI.kilic.push('ruh'); KARSI.kurt.push('ruh');
  KARSI.kilic.push('balta'); KARSI.kurt.push('balta', 'kalkan'); KARSI.mamut.push('avci', 'balta', 'ayi'); KARSI.ok.push('domuz', 'casus', 'kalkan'); KARSI.mancinik.push('casus', 'domuz'); KARSI.buyucu.push('casus', 'domuz');
  // Büyü: en az iki kart değerinde bir kalabalık bulunca atar, rakip yürüyorsa biraz önüne
  function buyuDusun(s, i, Z) {
    const t = takim(i), T = s.taraf[i], k = el(s, i).find(q => BUYU[q] && BUYU[q].bedel <= T.enerji); if (!k || rnd(s) > Z.akil + .2) return false;
    const L = s.birlik.filter(u => u.taraf !== t && u.can > 0 && !u.gizli && (asker(u) || u.boss)); let en = BUYU[k].bedel * (T.enerji > 8 ? .7 : .95), h = null;
    for (const u of L) { const x = s.yol[u.yol]; if (Math.abs(u.x - x) > 30) continue; const d = L.filter(e => boy2(e.x - x, e.y - u.y) < BUYU[k].r).reduce((a, e) => a + deger(e), 0); if (d > en) { en = d; h = u; } }
    return !!h && koy(s, i, k, h.yol, h.y + (t ? -8 : 8));
  }
  // Zor rakip ileriyi dener: savaşın bir kopyasında her hamleyi birkaç saniye yürütür, sonu en iyi olanı seçer
  const ILERI = { sure: 8, adim: 1 / 7, pay: .7 };
  function deger4(s, t, h) {
    let v = 0; for (const k of s.kule) { const c = Math.max(0, k.can / k.tam), d = (k.yol < 0 ? 26 : 11) * c + (c > 0 ? 6 : 0); v += k.taraf === t ? d * (h.ben || 1) : -d * (h.on || 1); }
    for (const u of s.birlik) if (asker(u) || u.boss) v += (u.taraf === t ? .62 : -.62) * deger(u);
    s.taraf.forEach((T, i) => { v += (takim(i) === t ? .5 : -.5) * T.enerji; }); return v;
  }
  function denemeli(s, i, h, hamle) {
    const q = JSON.parse(hamle.m); q.zeka = q.zeka.map(() => null); if (hamle.k && !koy(q, i, hamle.k, hamle.yol, hamle.y)) return -1e9;
    for (let t = 0; t < ILERI.sure && !q.bitti; t += ILERI.adim) { adim(q, ILERI.adim); q.olay.length = 0; }
    return q.bitti ? (q.bitti.kazanan === takim(i) ? 99 : -99) : deger4(q, takim(i), h);
  }
  function ustaDusun(s, i, h, tehdit) {
    const T = s.taraf[i], tk = takim(i), K = el(s, i).filter(k => BIRLIK[k] && BIRLIK[k].bedel <= T.enerji); if (T.kom && T.enerji >= KOM_BEDEL && T.komBekle <= 0 && !komutan(s, i)) K.push('kom');
    if (!K.length) return; const m = JSON.stringify({ ...s, olay: [] }), ev = tk ? 138 : H - 138, arka = tk ? 150 : H - 150, on = tk ? 230 : H - 230;
    const dolu = s.yol.map((_, y) => s.birlik.reduce((a, u) => a + (u.taraf !== tk && u.yol === y ? deger(u) : 0), 0)), bos = dolu[0] <= dolu[1] ? 0 : 1;
    let iyi = null, en = denemeli(s, i, h, { m }) + ILERI.pay + (T.enerji < 9 ? Math.max(0, h.esik - T.enerji) * .25 : -2);
    for (const yol of acikYol(s)) for (const k of K) { const y = tehdit[yol] > 0 ? ev : k === 'kom' || BIRLIK[k].menzil > 60 ? arka : on, v = denemeli(s, i, h, { m, k, yol, y }) + (h.bos && yol === bos ? h.bos : 0); if (v > en) { en = v; iyi = [k, yol, y]; } }
    if (iyi) { koy(s, i, ...iyi); T.dusun = Math.min(T.dusun, .5); }
  }
  function dusun(s, i, dt) {
    const T = s.taraf[i], Z = s.zeka[i], tk = takim(i);
    if ((T.dusun -= dt) > 0) return;
    T.dusun = Z.tepki * (.7 + .6 * rnd(s));
    const guc = (t, yol) => s.birlik.filter(u => u.taraf === t && u.yol === yol && (asker(u) || u.boss) && (t === tk || !u.gizli)).reduce((a, u) => a + deger(u), 0);
    const Y = acikYol(s), tehdit = Y.map(yol => s.birlik.filter(u => u.taraf !== tk && !u.gizli && (asker(u) || u.boss) && u.yol === yol && (tk ? u.y < MID + 10 : u.y > MID - 10)));
    const biz = Y.map(y => guc(tk, y)), toplam = biz.reduce((a, b) => a + b, 0), kom = komutan(s, i);
    if (kom && T.yetBekle <= 0 && s.birlik.some(u => u.taraf !== tk && uzak(u, kom) < 90) && (T.kom !== 'jeanne' || s.birlik.some(u => u.taraf === tk && u.can < u.tam * .55))) yetenek(s, i);
    // Emir: ezilecekse kuleye çekilir, üstünlüğü alınca yeniden ilerler
    if (Z.emir) for (const y of Y) {
      const biz1 = guc(tk, y), on1 = guc(1 - tk, y), E = emirAl(s, i, y); if (!biz1) continue;
      const ileride = s.birlik.some(u => oyn(u) === i && u.yol === y && (tk ? u.y > 190 : u.y < H - 190));
      if (!E && ileride && biz1 > 1 && on1 > biz1 * 1.9) emirVer(s, i, y, 'cekil'); else if (E && (biz1 >= on1 * 1.1 || on1 < 1)) emirVer(s, i, y, 'ilerle');
    }
    if (buyuDusun(s, i, Z)) return;
    const eldeki = () => el(s, i).filter(k => BIRLIK[k] && BIRLIK[k].bedel <= T.enerji), E = eldeki(), ev = tk ? 138 : H - 138, h = HUY[Z.huy] || HUY.denge;
    const t = tehdit.map(l => l.reduce((a, u) => a + deger(u), 0)), acil = Y.map(y => t[y] - biz[y] * .7), yol = acil.indexOf(Math.max(...acil));
    if (Z.usta) return ustaDusun(s, i, h, t);
    if (t[yol] > biz[yol] * h.sav) {
      const say = {}; tehdit[yol].forEach(u => say[u.k] = (say[u.k] || 0) + deger(u));
      const bas = Object.keys(say).sort((a, b) => say[b] - say[a])[0];
      {
        const D = eldeki(), dovusen = D.filter(k => !BIRLIK[k].kule && !BIRLIK[k].sifa);
        const iyi = (KARSI[bas] || []).find(k => D.includes(k)), sec = iyi && rnd(s) < Z.akil ? iyi : dovusen[Math.floor(rnd(s) * dovusen.length)];
        if (sec) koy(s, i, sec, yol, ev);
      }
      return;
    }
    // Saldırı: enerji birikince zayıf yola yüklen
    if (T.enerji < h.esik && !(toplam > 3 && T.enerji > h.esik - 2.5)) return;
    const gelen = Y.map(y => guc(1 - tk, y));
    // Başlattığı saldırıyı büyütür; yoksa en zayıf yan kuleye, orta yol açıksa üçte bir ihtimalle doğrudan kaleye gider
    const can = y => { const k = yanKule(s, 1 - tk, y); return k ? k.can : 0; }, sirali = [...Y].sort((a, b) => biz[b] - biz[a]);
    let y = biz[sirali[0]] > biz[sirali[1]] + 1 ? sirali[0] : Y.length > 2 && rnd(s) < .34 ? 2 : can(0) === can(1) ? (rnd(s) < .5 ? 0 : 1) : can(0) < can(1) ? 0 : 1;
    if (Z.huy === 'kurnaz') y = gelen.indexOf(Math.min(...gelen));
    const kp = kopru(s); if (kp && kp.yol === y && kp.kalan > 6 && Y.length > 1) y = Y.find(q => q !== y);
    if (s.sunak && s.t > SUNAK.bas - 5 && s.sunak.sahip !== tk && biz[s.sunak.yol] < 5 && rnd(s) < .45) y = s.sunak.yol; // sunağı almaya çalışır
    if (rnd(s) > Z.akil) y = Math.floor(rnd(s) * Y.length);
    const arka = tk ? 150 : H - 150, on = tk ? 230 : H - 230;
    if (rnd(s) < h.kom && koy(s, i, 'kom', y, arka)) return;
    // Kaleci birkaç kartı birlikte gönderir
    let yolda = biz[y];
    for (let n = 0; n < (Z.huy === 'kaleci' ? 3 : 1); n++) {
      const uy = eldeki().filter(k => !['mancinik', 'buyucu', 'ok', 'avci', 'sifa'].includes(k) || yolda > 2); if (!uy.length) return;
      const k = uy[Math.floor(rnd(s) * uy.length)];
      if (!koy(s, i, k, y, yolda > 2 || BIRLIK[k].kule || Z.huy === 'kaleci' ? arka : on)) return; yolda += BIRLIK[k].bedel;
    }
  }
  return { FRAKLAR, FRAK, FRAK_ESIK, frakSay, frakDuzey, takim, oyn, DAL, DAL_SV, dalli, UYUM, UYUMU, SUNAK, BUYU, BOSS, HAVA, IN, kopru, firtina, kartBilgi, komBedel, asker, yildizKat, bilgi, W, H, MID, ARENA, acikYol, SURE, UZATMA, BIRLIK, KOMUTAN, KOM_BEDEL, KOM_DONUS, YET_BEKLE, DESTE, ZORLUK, HUY, DIRENIS, direnis, kat, kur, koy, yer, yetenek, emirVer, emirAl, adim, el, komutan, sinir, skor, yanKule };
})();
