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
  const GEREK = 3, SON_SV = 15, BASLANGIC = 100, KATSAYI = { kolay: .7, orta: 1, zor: 1.4 };
  const BEDEL = [40, 60, 90, 130, 180, 240, 310, 390, 480, 650, 850, 1100, 1400, 1800]; // seviye 1'den 2'ye, 2'den 3'e, ...
  const bedel = sv => BEDEL[sv - 1] || 0;
  const yuvarla = n => Math.round(n / 5) * 5;
  // Kaybeden de yıktığı kule kadar kazanır, boş dönmez
  const odul = (yer, zorluk, kazanan, kule) => yuvarla(YER[yer].altin * KATSAYI[zorluk] * (kazanan === 0 ? 1 : (kazanan < 0 ? .35 : .2) + Math.min(2, kule) * .1));
  // kaz: her arenadaki galibiyet sayısı. Bir arenada GEREK galibiyet sonrakini açar.
  const acik = (kaz, yer) => yer === 0 || (kaz[yer - 1] || 0) >= GEREK;
  const kalan = (kaz, yer) => Math.max(0, GEREK - (kaz[yer] || 0));
  // Yeni birlikler: YENI[n], n+1 numaralı arena açılınca kullanılabilir. Rakip de o arenadan başlayarak bunları kullanır
  const YENI = [['kalkan', 'domuz', 'akinci', 'ruh'], ['sifa', 'balta', 'geyik'], ['casus', 'avci', 'buzcu', 'ent'], ['balyoz', 'ayi', 'sovalye', 'golem']], ILK = ['kilic', 'mizrak', 'ok', 'atli', 'kurt', 'mamut', 'mancinik', 'buyucu'];
  const birlikler = kaz => ILK.concat(...YENI.filter((_, n) => acik(kaz, n + 1)));
  // Sonradan gelen komutanlar ve geldikleri arena; rakip de kendi arenasına kadar gelenleri kullanır
  const KOMYER = { richard: 0, scipio: 0, hannibal: 0, jeanne: 1, boudica: 2, elaria: 2, sezar: 3, gorthak: 3, aldemar: 4 };
  const komutanlar = kaz => Object.keys(KOMYER).filter(k => acik(kaz, KOMYER[k])), rakipKomutan = yer => Object.keys(KOMYER).filter(k => KOMYER[k] <= yer);
  const birlikYeri = k => YENI.findIndex(l => l.includes(k)) + 1;
  // Büyü kartları ve geldikleri arena. Bir destede en çok EN_BUYU büyü olur
  const BUYUYER = { okyag: 0, ates: 1, don: 2 }, EN_BUYU = 2;
  const buyuler = kaz => Object.keys(BUYUYER).filter(k => acik(kaz, BUYUYER[k])), kartlar = kaz => [...birlikler(kaz), ...buyuler(kaz)];
  const kartYeri = k => k in BUYUYER ? BUYUYER[k] : birlikYeri(k);
  // Rakip destesi: her görevden en az bir birlik, kalanı rastgele
  const GOREV = [['kilic', 'balta', 'atli', 'ayi', 'sovalye', 'geyik', 'akinci'], ['mizrak', 'kalkan', 'ent', 'golem', 'domuz'], ['ok', 'avci', 'buyucu', 'buzcu'], ['mamut', 'balyoz', 'mancinik', 'golem']];
  function rakipDeste(yer, rnd = Math.random) {
    const H = ILK.concat(...YENI.slice(0, yer)), D = [], F = yer ? Math.floor(rnd() * 4) : -1; // rakip çoğu kartını bir fraksiyondan seçer
    const al = l => { let u = l.filter(k => H.includes(k) && !D.includes(k)); const f = u.filter(k => Sim.FRAK[k] === F); if (f.length && rnd() < .7) u = f; if (u.length) D.push(u[Math.floor(rnd() * u.length)]); };
    GOREV.forEach(al); if (yer && rnd() < .6) { const b = Object.keys(BUYUYER).filter(k => BUYUYER[k] < yer); D.push(b[Math.floor(rnd() * b.length)]); } while (D.length < 8) al(H); return D;
  }
  // Günlük görevler: aynı gün herkese aynı üç görev. say: oyunda biriken sayaç
  const GOREVLER = [
    { say: 'oyna', n: 3, ad: '3 savaş bitir' }, { say: 'kazan', n: 2, ad: '2 savaş kazan' }, { say: 'kule', n: 4, ad: '4 kule yık' }, { say: 'kale', n: 1, ad: 'Rakibin kalesini yık' },
    { say: 'kart', n: 30, ad: 'Sahaya 30 kart indir' }, { say: 'yetenek', n: 4, ad: 'Komutan yeteneğini 4 kez kullan' }, { say: 'emir', n: 6, ad: 'Birliklerine 6 kez emir ver' }, { say: 'sefer', n: 2, ad: 'Seferde 2 savaş kazan' },
    { say: 'buyu', n: 5, ad: '5 büyü at' }, { say: 'lig', n: 2, ad: 'Ligde 2 savaş kazan' }, { say: 'sandik', n: 1, ad: 'Bir sandık aç' }, { say: 'gelistir', n: 2, ad: '2 geliştirme yap' },
    { say: 'f0', n: 10, ad: '10 İnsan kartı indir' }, { say: 'f1', n: 8, ad: '8 Elf kartı indir' }, { say: 'f2', n: 10, ad: '10 Ork kartı indir' }, { say: 'f3', n: 6, ad: '6 Büyücü kartı indir' }
  ];
  function gunluk(tarih) {
    let h = 2166136261; for (const c of tarih) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
    const H = GOREVLER.map((_, i) => i), L = []; while (L.length < 4) { h = Math.imul(h ^ h >>> 13, 1597334677) >>> 0; L.push(H.splice(h % H.length, 1)[0]); }
    return { t: tarih, g: L.map(i => ({ i, n: 0, al: 0 })), hepsi: 0 };
  }
  const gorevOdul = yer => 50 + 15 * yer, GOREV_CEVHER = 3;
  // Haftalık görevler: her hafta herkese aynı üçü. Üçü de alınınca altın sandık gelir
  const HAFTALIK = [
    { say: 'kazan', n: 15, ad: '15 savaş kazan' }, { say: 'kule', n: 30, ad: '30 kule yık' }, { say: 'kale', n: 8, ad: '8 kale yık' }, { say: 'lig', n: 10, ad: 'Ligde 10 savaş kazan' }, { say: 'sefer', n: 8, ad: 'Seferde 8 savaş kazan' },
    { say: 'buyu', n: 25, ad: '25 büyü at' }, { say: 'yetenek', n: 25, ad: 'Komutan yeteneğini 25 kez kullan' }, { say: 'sandik', n: 8, ad: '8 sandık aç' }, { say: 'kart', n: 200, ad: 'Sahaya 200 kart indir' }
  ];
  const haftalikKur = t => { const H = HAFTALIK.map((_, i) => i), L = []; let h = Math.imul(t + 7, 2654435761) >>> 0; while (L.length < 3) { h = Math.imul(h ^ h >>> 13, 1597334677) >>> 0; h = (h ^ h >>> 16) >>> 0; L.push(H.splice(h % H.length, 1)[0]); } return { t, g: L.map(i => ({ i, n: 0, al: 0 })), hepsi: 0 }; };
  const haftalikOdul = yer => ({ altin: 200 + 50 * yer, cevher: 15 });
  // Başarılar: hiç sıfırlanmayan sayaçlar, dörder basamak
  const BASARI = [
    { say: 'kazan', ad: 'Savaş kazan', n: [10, 50, 150, 400] }, { say: 'lig', ad: 'Ligde kazan', n: [10, 40, 120, 300] }, { say: 'kule', ad: 'Kule yık', n: [20, 100, 300, 800] }, { say: 'kale', ad: 'Kale yık', n: [5, 30, 100, 250] },
    { say: 'kart', ad: 'Sahaya kart indir', n: [200, 1000, 3000, 8000] }, { say: 'buyu', ad: 'Büyü at', n: [20, 100, 300, 800] }, { say: 'yetenek', ad: 'Komutan yeteneği kullan', n: [20, 100, 300, 700] },
    { say: 'sefer', ad: 'Sefer savaşı kazan', n: [5, 25, 80, 200] }, { say: 'sandik', ad: 'Sandık aç', n: [10, 50, 150, 300] }, { say: 'gelistir', ad: 'Geliştirme yap', n: [10, 40, 100, 200] }
  ], BASARI_ODUL = [{ altin: 100, cevher: 5 }, { altin: 250, cevher: 15, sandik: 1 }, { altin: 600, cevher: 30, sandik: 2 }, { altin: 1500, cevher: 60, sandik: 3 }];
  // ---------- teçhizat ----------
  // Komutan dört yuvaya birer parça takar; etkisi bütün orduya ya da komutana işler (Sim.kur tec). Sandıktan çıkar ya da demircide cevherle yapılır, cevherle güçlenir.
  // Eldeki parçadan bir daha çıkarsa cevher olur. e: etki adı, b: 1. seviyedeki değer, a: seviye başına artış
  const YUVA = ['Silah', 'Zırh', 'Miğfer', 'Tılsım'], TEC_SV = 6;
  const TEC = {
    tkilic: { yuva: 0, n: 0, ad: 'Çelik kılıç', e: 'guc', b: .03, a: .008, not: 'Bütün birlikler %# daha sert vurur.' },
    tyay: { yuva: 0, n: 1, ad: 'Avcı yayı', e: 'uguc', b: .07, a: .015, not: 'Uzaktan vuranlar %# daha sert vurur.' },
    tbalta: { yuva: 0, n: 2, ad: 'Savaş baltası', e: 'kguc', b: .16, a: .05, not: 'Komutan %# daha sert vurur.' },
    tzincir: { yuva: 1, n: 0, ad: 'Zincir zırh', e: 'can', b: .03, a: .008, not: 'Bütün birliklerin canı %# artar.' },
    tyelek: { yuva: 1, n: 1, ad: 'İzci yeleği', e: 'hiz', b: .05, a: .01, not: 'Bütün birlikler %# daha hızlı koşar.' },
    tmuhafiz: { yuva: 1, n: 2, ad: 'Muhafız zırhı', e: 'ycan', b: .06, a: .013, not: 'Yakın dövüşenlerin canı %# artar.' },
    tmigfer: { yuva: 2, n: 0, ad: 'Şövalye miğferi', e: 'kcan', b: .14, a: .04, not: 'Komutanın canı %# artar.' },
    tkulah: { yuva: 2, n: 1, ad: 'Bilge külahı', e: 'yet', b: .08, a: .025, not: 'Komutan yeteneği %# erken dolar.' },
    ttac: { yuva: 2, n: 2, ad: 'Altın miğfer', e: 'donus', b: .15, a: .05, not: 'Düşen komutan %# erken döner.' },
    tplan: { yuva: 3, n: 0, ad: 'Kuşatma planı', e: 'bina', b: .06, a: .015, not: 'Birlikler kulelere %# daha sert vurur.' },
    tcizme: { yuva: 3, n: 1, ad: 'Rüzgâr çizmesi', e: 'enerji', b: 1, a: .4, not: 'Savaşa # fazla enerjiyle başlarsın.' },
    tkure: { yuva: 3, n: 2, ad: 'Kadim küre', e: 'buyu', b: .1, a: .03, not: 'Büyülerin %# daha güçlü olur.' }
  };
  const tecDeger = (k, sv) => TEC[k].b + TEC[k].a * (sv - 1), tecNot = (k, sv) => { const v = tecDeger(k, sv); return TEC[k].not.replace('#', (TEC[k].e === 'enerji' ? v : v * 100).toFixed(1).replace('.0', '').replace('.', ',')); };
  const TEC_BEDEL = [10, 18, 30, 45, 65], tecBedel = (k, sv) => sv >= TEC_SV ? 0 : Math.round(TEC_BEDEL[sv - 1] * (1 + .3 * TEC[k].n)), tecYap = k => [30, 60, 110][TEC[k].n], TEC_ESKI = [8, 15, 28];
  const tecEtki = (var_, tak) => { const o = {}; for (const k of tak) if (TEC[k] && var_[k]) o[TEC[k].e] = tecDeger(k, var_[k]); return Object.keys(o).length ? o : null; };
  // K'ye bir parça ekler: yeniyse takılı değilse boş yuvasına takılır, eskiyse cevher olur
  function tecEkle(K, k) { if (K.tecv[k]) { const c = TEC_ESKI[TEC[k].n]; K.cevher += c; return { k, cevher: c }; } K.tecv[k] = 1; if (!K.tak[TEC[k].yuva]) { while (K.tak.length < 4) K.tak.push(''); K.tak[TEC[k].yuva] = k; } return { k, yeni: 1, tec: 1 }; }
  // ---------- kart ve yıldız ----------
  // Herkes 1 yıldızla başlar. Aynı kart yeniden geldikçe parça birikir; 2, 3, 4 ve 5. yıldız için sırayla 1, 3, 6, 10 kart gerekir. 5 yıldızlı kart altına döner
  const YILDIZ = [1, 3, 6, 10], EN_YILDIZ = 5, FAZLA = 25;
  // D: { yil, par, komEk, altin } taşıyan kayıt; değiştirir ve olanı bildirir. kilitli: henüz elde olmayan komutan, kartı gelince katılır
  function kartEkle(D, k, kilitli) {
    if (kilitli) { D.komEk.push(k); return { k, yeni: 1, y: 1 }; }
    const y = D.yil[k] || 1; if (y >= EN_YILDIZ) { D.altin += FAZLA; return { k, y, altin: FAZLA }; }
    const n = (D.par[k] || 0) + 1, g = YILDIZ[y - 1]; if (n < g) { D.par[k] = n; return { k, y, n, g }; }
    D.par[k] = 0; D.yil[k] = y + 1; return { k, y: y + 1, yildiz: 1 };
  }
  const sec = (L, rnd) => L[Math.floor(rnd() * L.length)];
  // ---------- nadirlik, sandık, dükkân ----------
  // Nadirlik kartın ne kadar seyrek çıktığını belirler, gücünü değil. Komutanların hepsi efsanevidir
  const NADIR = ['siradan', 'nadir', 'destansi', 'efsanevi'], NADIRAD = ['Sıradan', 'Nadir', 'Destansı', 'Efsanevi'];
  const NAD = { atli: 1, domuz: 1, sifa: 1, avci: 1, balta: 1, ates: 1, mamut: 2, mancinik: 2, buyucu: 2, casus: 2, balyoz: 2, ayi: 2, don: 2, ruh: 1, geyik: 1, buzcu: 1, ent: 2, sovalye: 2, golem: 2 };
  const nadir = k => k in TEC ? TEC[k].n : k in KOMYER ? 3 : NAD[k] || 0;
  // kart: kaç kart çıkar, pay: sıradan, nadir, destansı oranları, en: en az bu nadirlikte olacak kartlar, kom: içinde komutan kartı bulunma ihtimali
  const SANDIKLAR = [
    { ad: 'Ahşap sandık', kart: 3, altin: 1, pay: [.7, .25, .05], en: [], kom: .08, cevher: 4, tec: .12, fiyat: 150 },
    { ad: 'Gümüş sandık', kart: 5, altin: 1.6, pay: [.5, .36, .14], en: [1], kom: .2, cevher: 9, tec: .35, fiyat: 400 },
    { ad: 'Altın sandık', kart: 8, altin: 3, pay: [.36, .38, .26], en: [2, 1], kom: .5, cevher: 20, tec: .8, fiyat: 1000 },
    { ad: 'Kraliyet sandığı', kart: 12, altin: 6, pay: [.2, .4, .4], en: [2, 2, 1], kom: 1, cevher: 45, tec: 1, fiyat: 2600 }
  ];
  // Galibiyetle gelen sandık: her GEREK_SANDIK galibiyette sıradaki. Sandıklar yalnız oyunda kazanılan altınla alınır
  const GEREK_SANDIK = 3, DONGU = [0, 0, 1, 0, 1, 0, 0, 2], siradaki = n => DONGU[n % DONGU.length];
  const zam = yer => 1 + .35 * yer, onla = n => Math.round(n / 10) * 10, sandikFiyat = (t, yer) => onla(SANDIKLAR[t].fiyat * zam(yer));
  const cek = (kart, n, rnd) => { const L = kart.filter(k => nadir(k) === n); return sec(L.length ? L : kart, rnd); };
  const cekTec = (t, rnd) => { const z = rnd(), n = z < [.75, .5, .3, 0][t] ? 0 : z < [.97, .85, .7, .45][t] ? 1 : 2; return sec(Object.keys(TEC).filter(k => TEC[k].n === n), rnd); };
  function sandikAc(t, yer, kart, rnd = Math.random) {
    const S = SANDIKLAR[t], L = S.en.map(n => cek(kart, n, rnd)), kom = rnd() < S.kom ? 1 : 0;
    while (L.length < S.kart - kom) { const z = rnd(); L.push(cek(kart, z < S.pay[0] ? 0 : z < S.pay[0] + S.pay[1] ? 1 : 2, rnd)); }
    L.sort((a, b) => nadir(a) - nadir(b)); if (kom) L.push(sec(Object.keys(KOMYER), rnd));
    return { altin: yuvarla((60 + 20 * yer) * S.altin * (.8 + .4 * rnd())), kartlar: L, cevher: S.cevher, tec: rnd() < S.tec ? cekTec(t, rnd) : null };
  }
  // Dükkânın günlük üç kartı: her nadirlikten bir tane, aynı gün aynı kartlar
  const KART_FIYAT = [90, 140, 220], tohumla = m => { let h = 2166136261; for (const c of m) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return () => { h = Math.imul(h ^ h >>> 13, 1597334677) >>> 0; h = (h ^ h >>> 16) >>> 0; return h / 4294967296; }; };
  const gunKart = (t, yer, kart) => { const rnd = tohumla('dukkan' + t); rnd(); return KART_FIYAT.map((p, n) => ({ k: cek(kart, n, rnd), fiyat: onla(p * zam(yer)) })); };
  // ---------- sefer ----------
  // Her arenanın bir seferi var: 7 duraklı yol, sonunda o arenanın boss'u. Durakta seçilen güçler ve katılan birlikler yalnız o sefer sürer
  const BOSSLAR = ['ayi', 'kaplan', 'mamut', 'kurt', 'ejder'], KALELER = ['kale-orman', 'kale-hasat', 'kale-kartal', 'kale-buz', 'kale-ejder'];
  const KATLAR = [['savas'], ['savas', 'zorlu'], ['savas', 'hazine'], ['savas', 'zorlu'], ['kamp', 'hazine', 'savas'], ['savas', 'zorlu'], ['boss']], SEFER_CAN = 3, ZAYIF = [.87, .9, .92, .94, .96, .98, 1]; // ilk durakların rakibi daha zayıftır
  const GUCLER = {
    bilek:  { ad: 'Bilenmiş çelik', not: 'Birliklerin %12 sert vurur.', g: { guc: 1.12 } },
    zirh:   { ad: 'Ağır zırh', not: 'Birliklerinin canı %12 artar.', g: { can: 1.12 } },
    kosu:   { ad: 'Hafif çizme', not: 'Birliklerin %15 hızlı yürür.', g: { hiz: 1.15 } },
    kaynak: { ad: 'Dolu ambar', not: 'Savaşa 8 enerjiyle başlarsın, enerjin %10 hızlı dolar.', g: { enerji: 1.1 }, tek: 1 },
    sur:    { ad: 'Kalın surlar', not: 'Kale ve kulelerin %25 güçlenir.', g: { kule: 1.25 } },
    onder:  { ad: 'Önder ruhu', not: 'Komutanın 3 enerji ister, yeteneği %30 erken dolar.', g: { kom: .7 }, tek: 1 }
  };
  const HAVALAR = [['acik', 'gece', 'kopru'], ['acik', 'sis', 'kopru'], ['acik', 'firtina', 'gece'], ['firtina', 'gece', 'kopru'], ['sis', 'kopru', 'gece', 'firtina']];
  // Hazır savaşın hâli: ilk arenada hep açık, sonra yarı yarıya
  const havaSec = (yer, rnd = Math.random) => yer && rnd() < .55 ? sec(HAVALAR[yer].filter(h => h !== 'acik'), rnd) : 'acik';
  function seferKur(yer, zorluk, deste, komutan, rnd = Math.random) {
    const son = []; // art arda aynı hava gelmesin
    const harita = KATLAR.map((L, kat) => L.map(tur => {
      const d = { tur }; if (tur === 'kamp' || tur === 'hazine') return d;
      const h = HAVALAR[yer].filter(x => x !== son[0]); d.hava = kat ? sec(h, rnd) : 'acik'; son[0] = d.hava; if (tur === 'boss') d.hava = yer === 3 ? 'firtina' : yer === 1 ? 'sis' : 'acik';
      d.deste = rakipDeste(yer, rnd); d.kom = sec(rakipKomutan(yer).filter(k => k !== komutan), rnd); d.huy = huySec(yer, rnd); d.sv = YER[yer].sv; d.guc = ZAYIF[kat] + (tur === 'zorlu' ? .08 : 0); return d;
    }));
    return { yer, zorluk, komutan, kat: 0, // teklif doluyken seçim beklenir
      can: SEFER_CAN, yol: [], harita, deste: [...deste], ek: {}, guc: [], teklif: teklif({}, 'basla', null, rnd) };
  }
  // Rakibin huyu ikinci arenadan başlayarak değişir
  const huySec = (yer, rnd = Math.random) => yer ? sec(Object.keys(Sim.HUY), rnd) : 'denge';
  const EK = 2; // seferde katılan ya da talim gören kart bu kadar seviye fazla olur
  // Güçlerin toplamı: aynı gücü ikinci kez almak üst üste biner
  const guclu = R => R.guc.reduce((a, k) => { const g = GUCLER[k].g; for (const n in g) a[n] = (a[n] || 1) * g[n]; return a; }, {});
  const seferSv = (R, sv) => { const o = { ...sv }; for (const k in R.ek) o[k] = (o[k] || 1) + R.ek[k]; return o; };
  // Zaferden sonra üç seçenek: yenilen ordudan birlik(ler) ve güçler. Kampta: can ya da talim
  function teklif(R, tur, rakip, rnd = Math.random) {
    if (tur === 'basla') { const D = Object.keys(GUCLER); while (D.length > 3) D.splice(Math.floor(rnd() * D.length), 1); return D.map(k => ({ tur: 'guc', k })); } // yola çıkarken bir güç
    const L = [], gucler = Object.keys(GUCLER).filter(k => !(GUCLER[k].tek && R.guc.includes(k))), al = (D, f) => { if (D.length) { const x = sec(D, rnd); D.splice(D.indexOf(x), 1); L.push(f(x)); } };
    const talim = R.deste.filter(k => (R.ek[k] || 0) < 4), T = k => ({ tur: 'talim', k });
    if (tur === 'kamp') { if (R.can < SEFER_CAN) L.push({ tur: 'can' }); while (L.length < 3 && talim.length) al(talim, T); return L; }
    const esir = (rakip || []).filter(k => !R.deste.includes(k)), E = k => { const o = { tur: 'esir', k }; const z = R.deste.filter(q => !(R.ek[q] > 0) && !L.some(x => x.giden === q)); o.giden = sec(z.length ? z : R.deste, rnd); return o; };
    al(esir, E); if (tur !== 'zorlu') al(esir, E); while (L.length < 3 && gucler.length) al(gucler, k => ({ tur: 'guc', k }));
    return L;
  }
  function teklifAl(R, o) {
    if (o.tur === 'can') R.can++; else if (o.tur === 'guc') R.guc.push(o.k); else if (o.tur === 'talim') R.ek[o.k] = (R.ek[o.k] || 0) + EK;
    else { if (o.giden) { R.deste.splice(R.deste.indexOf(o.giden), 1); delete R.ek[o.giden]; } R.deste.push(o.k); R.ek[o.k] = EK; }
    R.teklif = null;
  }
  const seferAltin = (yer, tur, zorluk) => yuvarla(YER[yer].altin * KATSAYI[zorluk] * ({ savas: .6, zorlu: 1, hazine: .6, boss: 2 }[tur] || 0));
  // ---------- lig ----------
  // Oyunun ana yolu: her galibiyet kupa getirir. Her lig üç kademedir, son lig tektir. Lig yükseldikçe rakibin seviyesi ve aklı artar.
  // Lige çıkınca o ligin arenası, birlikleri ve komutanı açılır (kaz üzerinden). Kademeden düşülebilir, ligden düşülmez
  const LIGLER = [{ ad: 'Bronz', kupa: 0, en: 60 }, { ad: 'Gümüş', kupa: 180, en: 80 }, { ad: 'Altın', kupa: 420, en: 110 }, { ad: 'Platin', kupa: 750, en: 150 }, { ad: 'Elmas', kupa: 1200, en: 200 }, { ad: 'Efsane', kupa: 1800, en: 0 }];
  const RSV = [1, 2, 2, 2, 3, 4, 5, 6, 7, 8, 8, 9, 10, 10, 11, 12], DUSUS = [5, 10, 15, 20, 25, 25];
  const KADEME = LIGLER.flatMap((L, l) => L.en ? [0, 1, 2].map(b => ({ lig: l, ad: `${L.ad} ${['III', 'II', 'I'][b]}`, kupa: L.kupa + b * L.en, son: L.kupa + (b + 1) * L.en })) : [{ lig: l, ad: L.ad, kupa: L.kupa, son: 0 }])
    .map((q, i) => ({ ...q, sv: RSV[i], zorluk: i < 4 ? 'kolay' : i < 10 ? 'orta' : 'zor', altin: i ? 40 + 35 * i : 0, sandik: !i ? -1 : i === 15 ? 3 : i % 3 ? (i > 6 ? 1 : 0) : i < 6 ? 1 : 2 }));
  const ligYil = p => Math.min(EN_YILDIZ, 1 + Math.floor(kademe(p) / 3.5)); // rakip kartlarının yıldızı
  const kademe = p => KADEME.reduce((a, q, i) => p >= q.kupa ? i : a, 0), lig = p => KADEME[kademe(p)].lig;
  const ligSv = p => Math.min(16, KADEME[kademe(p)].sv + (p >= 1800 ? Math.floor((p - 1800) / 200) : 0));
  // seri: art arda galibiyet, üst üste en çok 15 kupa ek getirir
  const kupaEkle = (p, k, seri) => k === 0 ? p + 30 + 5 * Math.min(3, Math.max(0, seri - 1)) : k === 1 ? Math.max(LIGLER[lig(p)].kupa, p - DUSUS[lig(p)]) : p;
  const ligAltin = (p, k, kule) => yuvarla(odul(Math.min(YER.length - 1, lig(p)), 'orta', k, kule) * (lig(p) > 4 ? 1.2 : 1));
  // Efsane yolu: Efsane liginde her 100 kupada bir ödül, sonu yoktur. n: kaçıncı basamak (1'den başlar)
  const EFSANE = LIGLER[5].kupa, EFS_ADIM = 100, efsBasamak = en => en < EFSANE ? 0 : Math.floor((en - EFSANE) / EFS_ADIM), efsOdul = n => ({ kupa: EFSANE + n * EFS_ADIM, altin: 400 + 50 * Math.min(10, n), sandik: n % 5 === 0 ? 3 : n % 2 ? 1 : 2 });
  // Günlük hediye: yedi günlük sıra. Gün atlamak sırayı bozmaz, yedinciden sonra baştan başlar
  const GIRIS = [{ sandik: 0 }, { sandik: 0, altin: 100 }, { sandik: 0, cevher: 10 }, { sandik: 1 }, { sandik: 0, altin: 250 }, { sandik: 0, cevher: 20 }, { sandik: 2 }];
  // ---------- haftanın grubu ----------
  // Yirmi kişilik haftalık yarış: oyuncu ve 19 bilgisayar komutan. Puanları haftanın geçen süresine göre artar, aynı hafta herkes kendi grubunu görür
  const ADLAR = ['Aldric', 'Brienne', 'Cedric', 'Dorian', 'Elowen', 'Faelan', 'Grimgar', 'Hadrian', 'Isolde', 'Jorund', 'Kaelith', 'Leofric', 'Morwen', 'Nerys', 'Osric', 'Perrin', 'Quillon', 'Ravenna', 'Sigrid', 'Thrain', 'Ulric', 'Vesper', 'Wulfric', 'Ysolde', 'Zarok', 'Maelis', 'Borgath', 'Sylvane', 'Drogan', 'Elric'];
  const GRUP = 20, grupOdul = sira => sira === 1 ? { sandik: 3, altin: 500 } : sira <= 3 ? { sandik: 2, altin: 300 } : sira <= 10 ? { sandik: 1, altin: 120 } : null;
  function grupListe(t, l, puan, oran) { // oran: haftanın geçen kısmı, 0-1
    const rnd = tohumla(`grup${t}-${l}`), H = [...ADLAR], KM = Object.keys(KOMYER), L = [{ ben: 1, puan }]; rnd();
    while (L.length < GRUP) { const ad = H.splice(Math.floor(rnd() * H.length), 1)[0], hedef = (40 + 860 * Math.pow(rnd(), 1.8)) * (.7 + .12 * l), us = .8 + .5 * rnd(); L.push({ ad, kom: KM[Math.floor(rnd() * KM.length)], puan: Math.floor(hedef * Math.pow(oran, us) / 5) * 5 }); }
    return L.sort((a, b) => b.puan - a.puan || (b.ben || 0) - (a.ben || 0));
  }
  // ---------- haftanın savaşı ----------
  // Herkese aynı hafta aynı kural. İki ordu eşit seviyededir. deste: herkesin destesi, g: iki tarafa da verilen güç
  const HAFTALAR = [
    { ad: 'Vahşi hafta', not: 'Sahaya yalnız hayvanlar ve büyüler iner.', deste: ['kurt', 'domuz', 'ayi', 'mamut', 'okyag', 'ates', 'don'] },
    { ad: 'Bolluk', not: 'Herkesin enerjisi neredeyse iki kat hızlı dolar.', g: { enerji: 1.8 } },
    { ad: 'Uzak savaş', not: 'Yalnız uzaktan vuranlar, şifacı ve büyüler.', deste: ['ok', 'avci', 'buyucu', 'mancinik', 'sifa', 'okyag', 'ates', 'don'] },
    { ad: 'Kalın surlar', not: 'Kuleler ve kaleler yarı yarıya daha dayanıklı.', g: { kule: 1.5 } },
    { ad: 'Ucuz ordu', not: 'En çok 3 enerjilik kartlar oynanır.', deste: ['kilic', 'mizrak', 'ok', 'kurt', 'domuz', 'sifa', 'casus', 'don'] },
    { ad: 'Cam ordular', not: 'Bütün birliklerin canı yarıya iner.', g: { can: .5 } },
    { ad: 'Komutanlar haftası', not: 'Komutan 3 enerji ister, yeteneği iki kat çabuk dolar.', g: { kom: .5 } }
  ], HAFTA_GEREK = 3, HAFTA_ALTIN = 300, HAFTA_SV = 5;
  // Pazartesi başlayan haftanın sırası, oyuncunun kendi saatine göre
  const haftaNo = (d = new Date()) => Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5 + 3) / 7);
  const haftaOran = (d = new Date()) => { const g = (d.getDay() + 6) % 7; return Math.min(1, (g + (d.getHours() * 60 + d.getMinutes()) / 1440) / 7); };
  return { EFSANE, efsBasamak, efsOdul, GIRIS, GOREV_CEVHER, HAFTALIK, haftalikKur, haftalikOdul, BASARI, BASARI_ODUL, YUVA, TEC_SV, TEC, tecNot, tecBedel, tecYap, tecEtki, tecEkle, LIGLER, KADEME, kademe, lig, ligSv, ligYil, kupaEkle, ligAltin, DUSUS, ADLAR, grupListe, grupOdul, haftaOran, HAFTALAR, HAFTA_GEREK, HAFTA_ALTIN, HAFTA_SV, haftaNo, huySec, BUYUYER, EN_BUYU, buyuler, kartlar, kartYeri, YILDIZ, EN_YILDIZ, kartEkle, BOSSLAR, KALELER, GUCLER, SEFER_CAN, EK, havaSec, seferKur, guclu, seferSv, teklif, teklifAl, seferAltin, GOREVLER, gunluk, gorevOdul, NADIR, NADIRAD, nadir, SANDIKLAR, siradaki, sandikFiyat, gunKart, GEREK_SANDIK, sandikAc, KOMYER, komutanlar, rakipKomutan, YENI, ILK, birlikler, birlikYeri, rakipDeste, YER, GEREK, SON_SV, BASLANGIC, bedel, odul, acik, kalan };
})();
