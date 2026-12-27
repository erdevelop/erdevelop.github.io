// Savaş kuralları. Çizim ve arayüz bilmez; durum düz JSON'dur, bu yüzden kaydedilebilir ve Node'da denenebilir.
globalThis.Sim = (() => {
  const W = 360, H = 560, MID = 280, SURE = 180, UZATMA = 120;
  // yol: koridorların x'i. 0 ve 1 yan yollar (kuleli), 2 orta yol: kulesizdir, doğrudan kaleye çıkar ve `orta` saniyesinde açılır
  const ARENA = { iki: { ad: 'İki yol', yol: [84, 276] }, uc: { ad: 'Üç yol', yol: [62, 298, 180], orta: 60 } };

  // hiz: birim/sn, menzil: birim, ara: iki vuruş arası sn, alan: çevreye de vuran yarıçap, iyi: hangi türe kaç kat vurur.
  // Üstünlükler Küçük Krallık'takiyle aynı: kılıçlı > okçu > mızraklı > süvari > kılıçlı.
  const BIRLIK = {
    kilic:    { ad: 'Kılıçlı',  bedel: 3, adet: 3, can: 125, guc: 17, ara: 1,   menzil: 13,  hiz: 27, iyi: { ok: 1.7 }, not: 'Okçuya karşı güçlü.' },
    mizrak:   { ad: 'Mızraklı', bedel: 3, adet: 2, can: 195, guc: 24, ara: 1.1, menzil: 20,  hiz: 25, iyi: { atli: 2, ayi: 1.5, domuz: 1.5 }, not: 'Süvariye, ayıya ve domuza karşı güçlü.' },
    ok:       { ad: 'Okçu',     bedel: 3, adet: 2, can: 95,  guc: 23, ara: 1.1, menzil: 95,  hiz: 25, mermi: 'ok', iyi: { mizrak: 1.6 }, not: 'Uzaktan vurur, mızraklıya karşı güçlü.' },
    atli:     { ad: 'Süvari',   bedel: 4, adet: 2, can: 235, guc: 33, ara: 1.1, menzil: 16,  hiz: 48, iyi: { kilic: 1.6 }, not: 'Hızlı, kılıçlıya karşı güçlü.' },
    kurt:     { ad: 'Kurtlar',  bedel: 2, adet: 3, can: 62,  guc: 14, ara: .8,  menzil: 12,  hiz: 56, iyi: {}, not: 'Çok hızlı ve ucuz.' },
    mamut:    { ad: 'Mamut',    bedel: 5, adet: 1, can: 1050, guc: 95, ara: 1.7, menzil: 18, hiz: 19, kule: 1, iyi: {}, not: 'Yalnız kulelere saldırır.' },
    mancinik: { ad: 'Mancınık', bedel: 4, adet: 1, can: 210, guc: 52, ara: 2.6, menzil: 128, hiz: 15, mermi: 'tas', alan: 30, iyi: {}, not: 'En uzaktan vurur, çevreye hasar verir.' },
    buyucu:   { ad: 'Büyücü',   bedel: 4, adet: 1, can: 215, guc: 33, ara: 1.4, menzil: 84,  hiz: 24, mermi: 'buyu', alan: 26, iyi: {}, not: 'Kalabalığa alan hasarı verir.' },
    // Arenalar açıldıkça gelenler (Ilerleme.YENI). zirh: mermiden aldığı hasar oranı, hucum: ilk vuruşun katı, cevre: yakın vuruşun yayıldığı yarıçap,
    // sifa: vurmak yerine iyileştirir, gizli: ilk vuruşuna dek görünmez, ofke: canı yarının altındayken vuruş arası bu kadar kısalır
    kalkan:   { ad: 'Kalkanlı', bedel: 4, adet: 1, can: 820, guc: 26, ara: 1.1, menzil: 20,  hiz: 23, zirh: .5, iyi: {}, not: 'Çok dayanıklı, ok ve taştan yarı hasar alır.' },
    domuz:    { ad: 'Domuz',    bedel: 3, adet: 1, can: 410, guc: 39, ara: 1.1, menzil: 15,  hiz: 50, hucum: 3, iyi: {}, not: 'Koşarak dalar, ilk vuruşu çok serttir.' },
    sifa:     { ad: 'Şifacı',   bedel: 3, adet: 1, can: 190, guc: 34, ara: 1.2, menzil: 88,  hiz: 27, sifa: 1, iyi: {}, not: 'Yakınındaki yaralıları iyileştirir, saldırmaz.' },
    balta:    { ad: 'Baltacı',  bedel: 4, adet: 2, can: 240, guc: 34, ara: 1.3, menzil: 15,  hiz: 26, cevre: 26, iyi: {}, not: 'Savurdukça çevresindeki herkese vurur.' },
    casus:    { ad: 'Casus',    bedel: 3, adet: 1, can: 230, guc: 92, ara: 1.4, menzil: 14,  hiz: 38, gizli: 1, iyi: {}, not: 'İlk vuruşuna kadar rakibe görünmez.' },
    avci:     { ad: 'Avcı',     bedel: 4, adet: 1, can: 160, guc: 88, ara: 2.1, menzil: 132, hiz: 24, mermi: 'ok', iyi: {}, not: 'Uzaktan tek hedefe çok sert vurur.' },
    balyoz:   { ad: 'Balyozcu', bedel: 4, adet: 2, can: 260, guc: 27, ara: 1.4, menzil: 15,  hiz: 27, iyi: { bina: 2.6 }, not: 'Kule ve kaleye karşı çok güçlü.' },
    ayi:      { ad: 'Ayı',      bedel: 5, adet: 1, can: 850, guc: 67, ara: 1.3, menzil: 18,  hiz: 30, ofke: .55, iyi: {}, not: 'Yaralanınca öfkelenir, daha hızlı vurur.' }
  };
  const KOMUTAN = {
    richard:  { ad: 'Richard',  can: 620, guc: 48, ara: 1,   menzil: 16, hiz: 28, yetenek: 'Aslan yürek',   not: '7 saniye boyunca tüm birliklerin daha hızlı koşar ve %35 sert vurur.' },
    scipio:   { ad: 'Scipio',   can: 760, guc: 40, ara: 1.1, menzil: 22, hiz: 25, yetenek: 'Kalkan duvarı', not: '7 saniye boyunca tüm birliklerin yarı hasar alır.' },
    hannibal: { ad: 'Hannibal', can: 560, guc: 46, ara: 1.1, menzil: 17, hiz: 42, yetenek: 'Mamut çağrısı', not: 'Hannibal\'ın yanına bir mamut gelir.' },
    // Arenalar açıldıkça gelenler (Ilerleme.KOMYER)
    jeanne:   { ad: 'Jeanne',   can: 640, guc: 40, ara: 1,   menzil: 18, hiz: 38, yetenek: 'Kutsal sancak', not: 'Sahadaki bütün birliklerin canlarının yarısı kadar iyileşir.' },
    boudica:  { ad: 'Boudica',  can: 730, guc: 58, ara: 1,   menzil: 22, hiz: 30, yetenek: 'Savaş çığlığı', not: 'Yakındaki rakipler geri savrulur ve 4 saniye sersemler.' },
    sezar:    { ad: 'Sezar',    can: 740, guc: 44, ara: 1.1, menzil: 16, hiz: 26, yetenek: 'Kazık duvar',   not: 'Önüne 12 saniye duran sağlam bir duvar kurar.' }
  };
  // Birlik sayılmayan saha nesneleri: yürümez, vurmaz, emir almaz
  const NESNE = { duvar: { ad: 'Duvar', bedel: 3, adet: 1, can: 900, guc: 0, ara: 9, menzil: 0, hiz: 0, zirh: .6, iyi: {} } }, SERSEM = 4, DUVAR = 12;
  const TUT_KORUMA = .85, KOM_BEDEL = 5, KOM_DONUS = 25, YET_BEKLE = 24, DESTE = Object.keys(BIRLIK).slice(0, 8); // başlangıç destesi
  // carpan: rakibin enerji hızı, guc: rakip can ve vuruşu, tepki: iki karar arası sn, akil: doğru kart seçme olasılığı
  const ZORLUK = { kolay: { ad: 'Kolay', carpan: .85, guc: .93, tepki: 2.3, akil: .4 }, orta: { ad: 'Orta', carpan: .95, guc: 1, tepki: 1.8, akil: .65, emir: 1 }, zor: { ad: 'Zor', carpan: 1.06, guc: 1, tepki: 1, akil: .95, emir: 1 } };
  // Geliştirme: her seviye can ve vuruşa %8 ekler
  const kat = sv => 1 + .08 * ((sv || 1) - 1);
  const bilgi = u => u.kom ? KOMUTAN[u.k] : BIRLIK[u.k] || NESNE[u.k], asker = u => u.kom || !!BIRLIK[u.k];

  const rnd = s => { s.tohum = (s.tohum + 0x6D2B79F5) | 0; let t = Math.imul(s.tohum ^ s.tohum >>> 15, 1 | s.tohum); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const karistir = (s, a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(s) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // taraf 0 oyuncu (altta), 1 rakip (üstte)
  function kur({ arena = 'iki', tohum = 1, komutan, zorluk = 'orta', zeka0 = null, yer = 0, sv = [{}, {}], deste = [DESTE, DESTE] }) {
    const Z = ZORLUK[zorluk], s = { arena, yer, yol: ARENA[arena].yol, t: 0, tohum, uzatma: false, bitti: null, no: 1, birlik: [], mermi: [], olay: [], taraf: [], kule: [], zeka: [zeka0, Z] };
    for (const i of [0, 1]) {
      const guc = i ? Z.guc : 1, kg = guc * kat(sv[i].kale);
      s.taraf.push({ sv: sv[i], enerji: 5, carpan: i ? Z.carpan : zeka0 ? zeka0.carpan : 1, guc, deste: karistir(s, [...deste[i]]), kom: komutan[i], komNo: 0, komBekle: 0, yetBekle: 0, etki: 0, dusun: 1 + i });
      const y = i ? [122, 50] : [438, 510];
      for (const yol of [0, 1]) s.kule.push({ no: s.no++, taraf: i, yol, x: s.yol[yol], y: y[0], can: 950 * kg, tam: 950 * kg, bek: 0, r: 17 });
      s.kule.push({ no: s.no++, taraf: i, yol: -1, x: W / 2, y: y[1], can: 1900 * kg, tam: 1900 * kg, bek: 0, r: 26 });
    }
    return s;
  }
  const acikYol = s => s.yol.map((_, i) => i).filter(i => i < 2 || s.t >= ARENA[s.arena].orta);
  const yanKule = (s, taraf, yol) => s.kule.find(k => k.taraf === taraf && k.yol === yol && k.can > 0);
  const anaKule = (s, taraf) => s.kule.find(k => k.taraf === taraf && k.yol === -1);
  const el = (s, i) => s.taraf[i].deste.slice(0, 4);
  const komutan = (s, i) => s.birlik.find(u => u.no === s.taraf[i].komNo && u.can > 0);
  // Koyma sınırı: kendi yarın; karşı yan kule düştüyse o yolda daha ileri
  const sinir = (s, i, yol) => { const pay = yol === 2 || yanKule(s, 1 - i, yol) ? 18 : -95; return i ? [74, MID - pay] : [MID + pay, H - 74]; };

  const birim = (s, i, k, yol, x, y, kom) => { const B = kom ? KOMUTAN[k] : BIRLIK[k] || NESNE[k], T = s.taraf[i], g = T.guc * kat(T.sv && T.sv[k]); const u = { no: s.no++, taraf: i, k, kom: !!kom, yol, x, y, can: B.can * g, tam: B.can * g, guc: g, bek: .3, dog: .7, vur: 9, yuru: 0, isabet: 0, yanX: i ? -1 : 1 }; if (B.gizli) u.gizli = 1; if (B.hucum) u.hucum = 1; s.birlik.push(u); return u; };
  function yer(s, i, yol, y) { const [a, b] = sinir(s, i, yol); return Math.max(a, Math.min(b, y)); }
  function koy(s, i, kart, yol, y) {
    const T = s.taraf[i]; if (s.bitti || !acikYol(s).includes(yol)) return false;
    y = yer(s, i, yol, y);
    if (kart === 'kom') {
      if (T.enerji < KOM_BEDEL || T.komBekle > 0 || komutan(s, i)) return false;
      T.enerji -= KOM_BEDEL; T.komNo = birim(s, i, T.kom, yol, s.yol[yol], y, true).no; T.yetBekle = 3;
    } else {
      const B = BIRLIK[kart], n = T.deste.indexOf(kart);
      if (n < 0 || n > 3 || T.enerji < B.bedel) return false;
      T.enerji -= B.bedel;
      // Oynanan kart sıranın sonuna gider, yerine sıradaki gelir
      T.deste[n] = T.deste[4]; T.deste.splice(4, 1); T.deste.push(kart);
      for (let k = 0; k < B.adet; k++) birim(s, i, kart, yol, s.yol[yol] + (k - (B.adet - 1) / 2) * 23, y + (rnd(s) - .5) * 6);
    }
    s.olay.push({ tip: 'koy', taraf: i, x: s.yol[yol], y, kom: kart === 'kom', k: kart === 'kom' ? T.kom : kart });
    return true;
  }
  // Emir bir yoldaki bütün birliklere verilir, o yola sonradan inen de uyar. Yolda birlik kalmayınca silinir.
  // tut: birliklerin ortasında bir hat kurulur; cekil: hat kendi kulenin önüdür, oraya varana dek dövüşülmez
  const evY = (s, i, yol) => { const y = yol < 2 && yanKule(s, i, yol) ? 404 : 448; return i ? H - y : y; };
  const emirAl = (s, i, yol) => (s.taraf[i].emir || {})[yol];
  function emirVer(s, i, yol, tip) {
    const L = s.birlik.filter(u => u.taraf === i && u.yol === yol && u.can > 0 && asker(u)), T = s.taraf[i]; if (s.bitti || !L.length) return false;
    T.emir = T.emir || {}; const y = tip === 'cekil' ? evY(s, i, yol) : L.reduce((a, u) => a + u.y, 0) / L.length;
    if (tip === 'ilerle') delete T.emir[yol]; else T.emir[yol] = { tip, y };
    s.olay.push({ tip: 'emir', emir: tip, taraf: i, yol, x: L.reduce((a, u) => a + u.x, 0) / L.length, y }); return true;
  }
  const hatY = (u, E) => E.y + (bilgi(u).menzil > 60 ? (u.taraf ? -26 : 26) : 0); // uzaktan vuranlar hattın arkasında durur
  function yetenek(s, i) {
    const T = s.taraf[i], u = komutan(s, i);
    if (!u || T.yetBekle > 0 || s.bitti) return false;
    if (T.kom === 'hannibal') birim(s, i, 'mamut', u.yol, u.x + (u.x < W / 2 ? 22 : -22), u.y);
    else if (T.kom === 'jeanne') { for (const e of s.birlik) if (e.taraf === i && e.can > 0 && asker(e)) { e.can = Math.min(e.tam, e.can + e.tam * .5); s.olay.push({ tip: 'sifa', x: e.x, y: e.y, taraf: i }); } }
    else if (T.kom === 'boudica') { for (const e of s.birlik) if (e.taraf !== i && e.can > 0 && asker(e) && uzak(e, u) < 140) { e.sersem = SERSEM; e.gizli = 0; e.y = Math.max(74, Math.min(H - 74, e.y + (i ? 34 : -34))); } }
    else if (T.kom === 'sezar') { const d = birim(s, i, 'duvar', u.yol, u.yol < 2 && u.y > 122 && u.y < 438 ? s.yol[u.yol] : u.x, Math.max(80, Math.min(H - 80, u.y + (i ? 34 : -34)))); d.omur = DUVAR; }
    else T.etki = 7;
    T.yetBekle = YET_BEKLE; s.olay.push({ tip: 'yetenek', taraf: i, x: u.x, y: u.y });
    return true;
  }
  function hasar(s, h, guc, mermi) {
    if (h.can <= 0) return;
    if (mermi && h.k && bilgi(h).zirh) guc *= bilgi(h).zirh;
    const T = s.taraf[h.taraf];
    if (h.k && T.kom === 'scipio' && T.etki > 0) guc *= .5;
    if (h.k) { const E = emirAl(s, h.taraf, h.yol); if (E && E.tip === 'tut' && Math.abs(h.y - hatY(h, E)) < 30) guc *= TUT_KORUMA; }
    h.can -= guc; h.isabet = .13;
    if (h.can > 0) return;
    if (h.k && h.no === T.komNo) T.komBekle = KOM_DONUS;
    s.olay.push({ tip: h.k === 'duvar' ? 'kirik' : h.k ? 'olum' : 'yikim', taraf: h.taraf, x: h.x, y: h.y, ana: h.yol === -1 });
  }
  const uzak = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  function adim(s, dt) {
    if (s.bitti) return;
    const once = acikYol(s).length, eski = s.t; s.t += dt;
    if (eski <= SURE - 60 && s.t > SURE - 60) s.olay.push({ tip: 'hizlan' });
    if (acikYol(s).length > once) s.olay.push({ tip: 'orta', x: W / 2, y: MID });
    s.taraf.forEach((T, i) => {
      T.enerji = Math.min(10, T.enerji + dt / 2.8 * (s.t > SURE - 60 ? 2 : 1) * T.carpan);
      for (const k of ['komBekle', 'yetBekle', 'etki']) T[k] = Math.max(0, T[k] - dt);
      if (s.zeka[i]) dusun(s, i, dt);
    });
    const L = s.birlik;
    s.taraf.forEach((T, i) => { for (const y in T.emir) if (!L.some(u => u.taraf === i && u.yol === +y && asker(u))) delete T.emir[y]; });
    for (const u of L) birlikAdim(s, u, dt);
    // İç içe geçmesinler
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
      const a = L[i], b = L[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || .01, m = 20;
      if (d < m) { const p = (m - d) / 2 * Math.min(1, dt * 12), ux = d < .1 ? 1 : dx / d, uy = dy / d; if (a.k !== 'duvar') { a.x -= ux * p; a.y -= uy * p; } if (b.k !== 'duvar') { b.x += ux * p; b.y += uy * p; } }
    }
    for (const u of L) { u.x = Math.max(12, Math.min(W - 12, u.x)); u.y = Math.max(34, Math.min(H - 34, u.y)); } // kalabalık sahanın dışına itmesin
    for (const k of s.kule) {
      if (k.can <= 0) continue;
      k.isabet = Math.max(0, (k.isabet || 0) - dt); k.bek -= dt;
      if (k.bek > 0) continue;
      let h = null, en = k.yol < 0 ? 116 : 108;
      for (const u of L) if (u.taraf !== k.taraf && u.can > 0 && !u.gizli) { const d = uzak(u, k); if (d < en) { en = d; h = u; } }
      if (h) { k.bek = .95; at(s, k, h, 'ok', 23 * s.taraf[k.taraf].guc * kat((s.taraf[k.taraf].sv || {}).kale), 0, 40); }
    }
    for (const o of s.mermi) {
      o.t += dt;
      const h = L.find(u => u.no === o.h && u.can > 0) || s.kule.find(k => k.no === o.h && k.can > 0);
      if (h && !o.alan) { o.hx = h.x; o.hy = h.y; }
      if (o.t < o.sure) continue;
      o.bit = 1;
      if (o.alan) { for (const u of L) if (u.taraf !== o.taraf && Math.hypot(u.x - o.hx, u.y - o.hy) < o.alan) hasar(s, u, o.guc, 1); if (h && !h.k) hasar(s, h, o.guc); }
      else if (h) hasar(s, h, o.guc, 1);
      s.olay.push({ tip: 'isabet', tur: o.tur, x: o.hx, y: o.hy });
    }
    s.mermi = s.mermi.filter(o => !o.bit);
    s.birlik = L.filter(u => u.can > 0);
    bitis(s);
  }
  function at(s, u, h, tur, guc, alan, boy) {
    s.olay.push({ tip: 'at', tur, x: u.x });
    s.mermi.push({ tur, x0: u.x, y0: u.y - boy, h: h.no, hx: h.x, hy: h.y, t: 0, sure: Math.max(.16, uzak(u, h) / (tur === 'ok' ? 270 : 170)), guc, alan, taraf: u.taraf });
  }

  function birlikAdim(s, u, dt) {
    u.isabet = Math.max(0, u.isabet - dt); u.vur += dt; u.bek -= dt;
    if (u.can <= 0) return;
    if (u.dog > 0) { u.dog -= dt; return; }
    if (u.k === 'duvar') { if ((u.omur -= dt) <= 0) { u.can = 0; s.olay.push({ tip: 'kirik', x: u.x, y: u.y, taraf: u.taraf }); } return; }
    if (u.sersem > 0) { u.sersem -= dt; return; }
    const B = bilgi(u), T = s.taraf[u.taraf], ileri = u.taraf ? 1 : -1, hizli = T.kom === 'richard' && T.etki > 0, hiz = B.hiz * (hizli ? 1.4 : 1);
    const E = emirAl(s, u.taraf, u.yol), hat = E && hatY(u, E), yolX = y => y > 122 && y < 438 ? s.yol[u.yol] + (u.x - s.yol[u.yol]) * .97 : u.x;
    if (E && E.tip === 'cekil' && (u.y - hat) * ileri > 14) return git(u, yolX(hat), hat, hiz * 1.15, dt);
    if (B.sifa) return sifaAdim(s, u, B, E, hat, yolX, hiz, dt);
    let h = null, en = 1e9;
    const gor = Math.max(66, B.menzil + 16);
    if (!B.kule) for (const e of s.birlik) if (e.taraf !== u.taraf && e.can > 0 && !e.gizli) { const d = uzak(e, u); if (d < gor && d < en && (!E || d <= B.menzil + 6 || Math.abs(e.y - hat) < 80)) { en = d; h = e; } }
    if (!h || en > B.menzil + 8) for (const k of s.kule) if (k.taraf !== u.taraf && k.can > 0) { const d = uzak(k, u) - k.r; if (d <= B.menzil && (!h || d < en)) { en = d; h = k; } }
    if (h && en <= B.menzil + (h.k ? 6 : 2)) {
      if (Math.abs(h.x - u.x) > 7) u.yanX = h.x < u.x ? -1 : 1;
      if (u.bek > 0) return;
      u.bek = B.ara * (B.ofke && u.can < u.tam / 2 ? B.ofke : 1); u.vur = 0; u.gizli = 0;
      const guc = B.guc * (u.guc || T.guc) * (B.iyi && B.iyi[h.k || 'bina'] || 1) * (hizli ? 1.35 : 1) * (u.hucum ? B.hucum : 1);
      if (u.hucum) { u.hucum = 0; s.olay.push({ tip: 'hucum', x: h.x, y: h.y }); }
      if (B.mermi) at(s, u, h, B.mermi, guc, B.alan || 0, 18);
      else { hasar(s, h, guc); if (B.cevre) for (const e of s.birlik) if (e !== h && e.taraf !== u.taraf && Math.hypot(e.x - h.x, e.y - h.y) < B.cevre) hasar(s, e, guc); s.olay.push({ tip: 'vur', x: (u.x + h.x) / 2, y: (u.y + h.y) / 2 - 8, metal: ['kilic', 'mizrak', 'atli', 'kalkan', 'casus', 'balta', 'balyoz'].includes(u.k) || u.kom }); }
      return;
    }
    if (h && h.k) return git(u, h.x, h.y, hiz, dt);
    if (E) { if (Math.abs(u.y - hat) > 5) git(u, yolX(hat), hat, hiz, dt); return; }
    // Yol: önce yan kule, o düştüyse kaleye dön
    const yan = yanKule(s, 1 - u.taraf, u.yol), ana = anaKule(s, 1 - u.taraf), donus = u.taraf ? 438 : 122;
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
    const dx = x - u.x, dy = y - u.y, d = Math.hypot(dx, dy); if (d < 1) return;
    const p = Math.min(d, hiz * dt); u.x += dx / d * p; u.y += dy / d * p; u.yuru += p;
    if (Math.abs(dx) > 8 && Math.abs(dx) > d * .35) u.yanX = Math.sign(dx);
  }

  const skor = (s, i) => s.kule.filter(k => k.taraf !== i && k.can <= 0).length;
  function bitis(s) {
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
  KARSI.kilic.push('balta'); KARSI.kurt.push('balta', 'kalkan'); KARSI.mamut.push('avci', 'balta', 'ayi'); KARSI.ok.push('domuz', 'casus', 'kalkan'); KARSI.mancinik.push('casus', 'domuz'); KARSI.buyucu.push('casus', 'domuz');
  function dusun(s, i, dt) {
    const T = s.taraf[i], Z = s.zeka[i];
    if ((T.dusun -= dt) > 0) return;
    T.dusun = Z.tepki * (.7 + .6 * rnd(s));
    const guc = (t, yol) => s.birlik.filter(u => u.taraf === t && u.yol === yol && asker(u) && (t === i || !u.gizli)).reduce((a, u) => a + deger(u), 0);
    const Y = acikYol(s), tehdit = Y.map(yol => s.birlik.filter(u => u.taraf !== i && !u.gizli && asker(u) && u.yol === yol && (i ? u.y < MID + 10 : u.y > MID - 10)));
    const biz = Y.map(y => guc(i, y)), toplam = biz.reduce((a, b) => a + b, 0), kom = komutan(s, i);
    if (kom && T.yetBekle <= 0 && s.birlik.some(u => u.taraf !== i && uzak(u, kom) < 90) && (T.kom !== 'jeanne' || s.birlik.some(u => u.taraf === i && u.can < u.tam * .55))) yetenek(s, i);
    // Emir: ezilecekse kuleye çekilir, üstünlüğü alınca yeniden ilerler
    if (Z.emir) for (const y of Y) {
      const biz1 = guc(i, y), on1 = guc(1 - i, y), E = emirAl(s, i, y); if (!biz1) continue;
      const ileride = s.birlik.some(u => u.taraf === i && u.yol === y && (i ? u.y > 190 : u.y < H - 190));
      if (!E && ileride && biz1 > 1 && on1 > biz1 * 1.9) emirVer(s, i, y, 'cekil'); else if (E && (biz1 >= on1 * 1.1 || on1 < 1)) emirVer(s, i, y, 'ilerle');
    }
    const E = el(s, i).filter(k => BIRLIK[k].bedel <= T.enerji), ev = i ? 138 : H - 138;
    const t = tehdit.map(l => l.reduce((a, u) => a + deger(u), 0)), acil = Y.map(y => t[y] - biz[y] * .7), yol = acil.indexOf(Math.max(...acil));
    if (t[yol] > biz[yol] * .8) {
      const say = {}; tehdit[yol].forEach(u => say[u.k] = (say[u.k] || 0) + deger(u));
      const bas = Object.keys(say).sort((a, b) => say[b] - say[a])[0], dovusen = E.filter(k => !BIRLIK[k].kule && !BIRLIK[k].sifa);
      const iyi = KARSI[bas].find(k => E.includes(k)), sec = iyi && rnd(s) < Z.akil ? iyi : dovusen[Math.floor(rnd(s) * dovusen.length)];
      if (sec) koy(s, i, sec, yol, ev);
      return;
    }
    // Saldırı: enerji birikince zayıf yola yüklen
    if (T.enerji < 7.5 && !(toplam > 3 && T.enerji > 5)) return;
    // Başlattığı saldırıyı büyütür; yoksa en zayıf yan kuleye, orta yol açıksa üçte bir ihtimalle doğrudan kaleye gider
    const can = y => { const k = yanKule(s, 1 - i, y); return k ? k.can : 0; }, sirali = [...Y].sort((a, b) => biz[b] - biz[a]);
    let y = biz[sirali[0]] > biz[sirali[1]] + 1 ? sirali[0] : Y.length > 2 && rnd(s) < .34 ? 2 : can(0) === can(1) ? (rnd(s) < .5 ? 0 : 1) : can(0) < can(1) ? 0 : 1;
    if (rnd(s) > Z.akil) y = Math.floor(rnd(s) * Y.length);
    const arka = i ? 150 : H - 150, on = i ? 230 : H - 230;
    if (rnd(s) < .5 && koy(s, i, 'kom', y, arka)) return;
    const uy = E.filter(k => !['mancinik', 'buyucu', 'ok', 'avci', 'sifa'].includes(k) || biz[y] > 2); if (!uy.length) return;
    const k = uy[Math.floor(rnd(s) * uy.length)];
    koy(s, i, k, y, biz[y] > 2 || BIRLIK[k].kule ? arka : on);
  }
  return { W, H, MID, ARENA, acikYol, SURE, UZATMA, BIRLIK, KOMUTAN, KOM_BEDEL, KOM_DONUS, YET_BEKLE, DESTE, ZORLUK, kat, kur, koy, yer, yetenek, emirVer, emirAl, adim, el, komutan, sinir, skor, yanKule };
})();
