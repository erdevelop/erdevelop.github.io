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
  // Büyü kartları ve geldikleri arena. Bir destede en çok EN_BUYU büyü olur
  const BUYUYER = { okyag: 0, ates: 1, don: 2 }, EN_BUYU = 2;
  const buyuler = kaz => Object.keys(BUYUYER).filter(k => acik(kaz, BUYUYER[k])), kartlar = kaz => [...birlikler(kaz), ...buyuler(kaz)];
  const kartYeri = k => k in BUYUYER ? BUYUYER[k] : birlikYeri(k);
  // Rakip destesi: her görevden en az bir birlik, kalanı rastgele
  const GOREV = [['kilic', 'balta', 'atli', 'ayi'], ['mizrak', 'kalkan'], ['ok', 'avci', 'buyucu'], ['mamut', 'balyoz']];
  function rakipDeste(yer, rnd = Math.random) {
    const H = ILK.concat(...YENI.slice(0, yer)), D = [], al = l => { const u = l.filter(k => H.includes(k) && !D.includes(k)); if (u.length) D.push(u[Math.floor(rnd() * u.length)]); };
    GOREV.forEach(al); if (yer && rnd() < .6) { const b = Object.keys(BUYUYER).filter(k => BUYUYER[k] < yer); D.push(b[Math.floor(rnd() * b.length)]); } while (D.length < 8) al(H); return D;
  }
  // Günlük görevler: aynı gün herkese aynı üç görev. say: oyunda biriken sayaç
  const GOREVLER = [
    { say: 'oyna', n: 3, ad: '3 savaş bitir' }, { say: 'kazan', n: 2, ad: '2 savaş kazan' }, { say: 'kule', n: 4, ad: '4 kule yık' }, { say: 'kale', n: 1, ad: 'Rakibin kalesini yık' },
    { say: 'kart', n: 30, ad: 'Sahaya 30 kart indir' }, { say: 'yetenek', n: 4, ad: 'Komutan yeteneğini 4 kez kullan' }, { say: 'emir', n: 6, ad: 'Birliklerine 6 kez emir ver' }, { say: 'sefer', n: 2, ad: 'Seferde 2 savaş kazan' }
  ];
  function gunluk(tarih) {
    let h = 2166136261; for (const c of tarih) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
    const H = GOREVLER.map((_, i) => i), L = []; while (L.length < 3) { h = Math.imul(h ^ h >>> 13, 1597334677) >>> 0; L.push(H.splice(h % H.length, 1)[0]); }
    return { t: tarih, g: L.map(i => ({ i, n: 0, al: 0 })), hepsi: 0 };
  }
  const gorevOdul = yer => 50 + 15 * yer;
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
  const NAD = { atli: 1, domuz: 1, sifa: 1, avci: 1, balta: 1, ates: 1, mamut: 2, mancinik: 2, buyucu: 2, casus: 2, balyoz: 2, ayi: 2, don: 2 };
  const nadir = k => k in KOMYER ? 3 : NAD[k] || 0;
  // kart: kaç kart çıkar, pay: sıradan, nadir, destansı oranları, en: en az bu nadirlikte olacak kartlar, kom: içinde komutan kartı bulunma ihtimali
  const SANDIKLAR = [
    { ad: 'Ahşap sandık', kart: 3, altin: 1, pay: [.7, .25, .05], en: [], kom: .08, fiyat: 150 },
    { ad: 'Gümüş sandık', kart: 5, altin: 1.6, pay: [.5, .36, .14], en: [1], kom: .2, fiyat: 400 },
    { ad: 'Altın sandık', kart: 8, altin: 3, pay: [.36, .38, .26], en: [2, 1], kom: .5, fiyat: 1000 },
    { ad: 'Kraliyet sandığı', kart: 12, altin: 6, pay: [.2, .4, .4], en: [2, 2, 1], kom: 1, fiyat: 2600 }
  ];
  // Galibiyetle gelen sandık: her GEREK_SANDIK galibiyette sıradaki. Sandıklar yalnız oyunda kazanılan altınla alınır
  const GEREK_SANDIK = 3, DONGU = [0, 0, 1, 0, 1, 0, 0, 2], siradaki = n => DONGU[n % DONGU.length];
  const zam = yer => 1 + .35 * yer, onla = n => Math.round(n / 10) * 10, sandikFiyat = (t, yer) => onla(SANDIKLAR[t].fiyat * zam(yer));
  const cek = (kart, n, rnd) => { const L = kart.filter(k => nadir(k) === n); return sec(L.length ? L : kart, rnd); };
  function sandikAc(t, yer, kart, rnd = Math.random) {
    const S = SANDIKLAR[t], L = S.en.map(n => cek(kart, n, rnd)), kom = rnd() < S.kom ? 1 : 0;
    while (L.length < S.kart - kom) { const z = rnd(); L.push(cek(kart, z < S.pay[0] ? 0 : z < S.pay[0] + S.pay[1] ? 1 : 2, rnd)); }
    L.sort((a, b) => nadir(a) - nadir(b)); if (kom) L.push(sec(Object.keys(KOMYER), rnd));
    return { altin: yuvarla((60 + 20 * yer) * S.altin * (.8 + .4 * rnd())), kartlar: L };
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
  // ---------- kupa ligi ----------
  // Son arena tamamlanınca açılır. Kupa arttıkça rakibin seviyesi de artar; ulaşılan ligin altına düşülmez
  const LIGLER = [{ ad: 'Bronz', kupa: 0 }, { ad: 'Gümüş', kupa: 300 }, { ad: 'Altın', kupa: 700 }, { ad: 'Elmas', kupa: 1200 }, { ad: 'Taç', kupa: 1800 }];
  const lig = p => LIGLER.reduce((a, l, i) => p >= l.kupa ? i : a, 0), ligSv = p => Math.min(16, 6 + Math.floor(p / 150));
  const kupaEkle = (p, zorluk, kazanan) => kazanan === 0 ? p + { kolay: 15, orta: 25, zor: 35 }[zorluk] : kazanan === 1 ? Math.max(LIGLER[lig(p)].kupa, p - 15) : p;
  const ligOdul = i => ({ altin: 250 * i, sandik: Math.min(3, i) }); // bir lige ilk çıkışta
  const ligAltin = (p, zorluk, k, kule) => yuvarla(odul(YER.length - 1, zorluk, k, kule) * (1 + .1 * lig(p)));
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
  return { LIGLER, lig, ligSv, kupaEkle, ligOdul, ligAltin, HAFTALAR, HAFTA_GEREK, HAFTA_ALTIN, HAFTA_SV, haftaNo, huySec, BUYUYER, EN_BUYU, buyuler, kartlar, kartYeri, YILDIZ, EN_YILDIZ, kartEkle, BOSSLAR, KALELER, GUCLER, SEFER_CAN, EK, havaSec, seferKur, guclu, seferSv, teklif, teklifAl, seferAltin, GOREVLER, gunluk, gorevOdul, NADIR, NADIRAD, nadir, SANDIKLAR, siradaki, sandikFiyat, gunKart, GEREK_SANDIK, sandikAc, KOMYER, komutanlar, rakipKomutan, YENI, ILK, birlikler, birlikYeri, rakipDeste, YER, GEREK, SON_SV, BASLANGIC, bedel, odul, acik, kalan };
})();
