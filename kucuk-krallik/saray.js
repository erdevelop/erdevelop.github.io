/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* 17.156: Dünya haritasının merkezinde ortak Saray (Taht kalesinin ortak hâli)
   - Saray haritanın tam ortasında (WC:WC) durur; tek bir saray vardır ve herkes aynısını görür. Firestore: kk_saray/durum.
   - Her hafta (pazartesi) sarayı NPC garnizon tutar. Garnizonu sıfırlayan oyuncu sarayı loncası adına alır (loncası yoksa kendi adına).
     Lonca üyelerinin saldırıları aynı garnizondan düşer; böylece loncaca alınır.
   - 17.228: saldırı ve takviye gerçek sefer (aşağıda "saray seferi"); ele geçiren birlik sarayda konuşlanır ve garnizon olur.
     (Eski: garnizon alanın evdeki ordusunun 3 katı, takviye günde 1 sanal; toplu saldırı zaferinde garnizon hâlâ toplu ordu × 1,5.)
   - Garnizon saatte %2 toparlanır. Saldırı: İmparatorluk çağı, günde 3 hak, her biri 10 enerji, ordu %25 kayıpta geri çekilir.
   - Ödüller: alan oyuncuya ele geçirme ödülü; tutan loncanın üyelerine saatlik saray vergisi (altın); pazar gecesi elinde tutan
     loncanın üyelerine büyük haftalık ödül (posta). Alan oyuncu Taht kartındaki kraldır (güç +%5 ve unvanlar); öteki üyeler güç +%5.
   - Bulut okunamazsa (giriş yok, kural yok, kale hâlâ merkezde) eski kişisel Taht kalesi aynen çalışır.
   - Haftalık kuşatma (saraykusat.js): pazar 20:00–21:00 sarayı en uzun tutan grup haftalık hazineyi alır, 2. ve 3. yarısını; katılana 1 kalıntı.
     Kuşatmada saray 5 dk dokunulmazdır ve ayrı 5 saldırı hakkı vardır. Kimse alamazsa hazine eskisi gibi pazar gecesi tutana gider.
     S.sry.kat katıldığım son hafta, ks sonucunu aldığım son hafta, kg {h,n} kuşatma hakkı, kd duyurulan hafta.
   Durum: S.sry = {g:{d,n}, ty, vt, vb, al, ben}. */
(function () {
  const OX = typeof KK_OLC !== 'undefined' ? KK_OLC : 1; // 17.293: asker ×10; belgede hp/max/nmax eski birimde (÷OX) durur, kural (max ≤ 1 Mn) değişmez
  const KOL = 'kk_saray', BEL = 'durum', HAK = 3, EN = 10, GERI = .25, REG = .02, KAL = 3600e3, NPC0 = 1500 * OX, MINI = 600 * OX, CARP = 3, BUYU = .5, RL_CARP = 1.5;
  function ic(d) { if (!d) return d; const o = Object.assign({}, d); ['hp', 'max', 'nmax'].forEach(function (k) { if (typeof o[k] === 'number') o[k] = o[k] * OX; }); if (o.sl && typeof o.sl.n === 'number') o.sl = Object.assign({}, o.sl, { n: o.sl.n * OX }); return o; }
  function dis(d) { if (!d) return d; const o = Object.assign({}, d); ['hp', 'max', 'nmax'].forEach(function (k) { if (typeof o[k] === 'number') o[k] = Math.round(o[k] / OX); }); if (o.sl && typeof o.sl.n === 'number') o.sl = Object.assign({}, o.sl, { n: Math.round(o.sl.n / OX) }); return o; }
  const NPC_MIX = { inf: 4, spear: 3, arch: 3, cav: 2, cat: 1 };
  const C = { d: null, t: 0, ok: 0, uid: '', mesgul: false, hata: 0, tk: null };

  const KS = window.kkKusatma, simdi = KS.simdi; // 17.373: ortak sarayın bütün zamanları sunucu saatiyle
  // kuşatmada dokunulmazlık en çok 5 dk: saat 19:50'de alınan saray kuşatma boyunca kilitli kalmasın
  function kalT(d) { const k = +(d && d.kal) || 0; if (d && +d.ts > simdi() + 12e4) return 0; /* saati ileri bir cihazın yazdığı kilit sayılmaz */ return KS.acik() ? Math.min(k, (+d.ts || 0) + KS.KAL) : k; }
  function kalYazi() { return KS.acik() ? kkL('5 dakika', '5 minutes') : kkL('1 saat', '1 hour'); }
  function kusHak() { const R = sr(), H = hafta(); if (!R.kg || R.kg.h !== H) R.kg = { h: H, n: 0 }; return R.kg; }
  function kalanHak() { return KS.acik() ? Math.max(0, KS.HAK - kusHak().n) : Math.max(0, HAK - gun().n); }
  function hakDus() { if (KS.acik()) kusHak().n++; else gun().n++; }
  function katil() { if (KS.acik()) sr().kat = hafta(); }
  function hafta() { return KS.hafta(); }
  function sr() { if (!S.sry) S.sry = { g: null, ty: '', vt: 0, vb: 0, al: [], ben: 0 }; return S.sry; }
  function gun() { const R = sr(), d = new Date().toDateString(); if (!R.g || R.g.d !== d) R.g = { d: d, n: 0 }; return R.g; }
  // 17.226: saraya hangi birlikle (Birlik I–VI) ya da tüm evdeki orduyla saldırılacağı. C.tk: sayı = birlik, 'h' = tüm ordu, null = ilk hazır birlik
  function birlikVar() { return typeof otkHazirBul === 'function' && typeof otkBirlik === 'function' && typeof kahAcik === 'function' && kahAcik(); }
  function secTk() { if (C.tk === 'h' || !birlikVar()) return 'h'; const i = otkHazirBul(C.tk == null ? null : C.tk); return i >= 0 ? i : 'h'; }
  function saldiriOrdu(tk) { if (tk === 'h') return evOrdu(); const B = otkBirlik(tk), A = {}; for (const k in B) { const n = Math.min(B[k] || 0, Math.floor(S.ar[k] || 0)); if (n > 0 && U[k]) A[k] = n; } return A; }
  function birlikSecHtml() {
    if (!birlikVar()) return '';
    const sec = secTk(); let h = '';
    for (let i = 0; i < OTK_N; i++) { if (!otkHazir(i)) continue; h += '<button class="sm' + (sec === i ? '' : ' g') + '" data-srb="' + i + '" title="' + kkEsc(otkAd(i)) + '">' + OTK_ROMA[i] + ' · ' + fmt(kkTot(saldiriOrdu(i))) + '</button>'; }
    if (!h) h = '<small style="color:var(--mute)">' + kkL('evde hazır birlik yok (Ordu › Birlikler)', 'no squad ready at home (Army › Squads)') + '</small>';
    return '<div style="margin:6px 0 0;display:flex;flex-wrap:wrap;gap:4px;align-items:center"><small style="color:var(--mute)">' + kkL('Birlik:', 'Squad:') + '</small>' + h + '</div>';
  }
  function evOrdu() { const A = {}; for (const k in U) { const n = Math.floor(S.ar[k] || 0); if (n > 0) A[k] = n; } return A; }
  function lonca() { return (typeof kAyar !== 'undefined' && kAyar.lonca) || ''; }
  function benimKey() { const l = lonca(); return l ? 'L:' + l : (C.uid ? 'U:' + C.uid : ''); }
  function grupAd() { if (lonca()) return String((S.lh && S.lh.ad) || lonca()).slice(0, 24); return benAd(); }
  function benAd() { try { return String(benimAd('')).slice(0, 24); } catch (e) { return 'Lord'; } }
  function merkezde() { try { const k = KXY(); return Math.hypot(k[0] - WC, k[1] - WC) < 4; } catch (e) { return true; } }
  // saray modu: bulut okunabildi ve kalemiz merkezde değil (ortak harita etkin)
  function aktif() { return !!(C.ok && C.d && C.d.h === hafta() && !merkezde()); }
  function hpNow(d) { if (!d) return 0; const sa = Math.max(0, (simdi() - (+d.th || simdi())) / 3600e3); return Math.min(d.max, (+d.hp || 0) + d.max * REG * sa); }
  function benimMi(d) { d = d || C.d; return !!(d && d.sah && d.sah === benimKey()); }
  function kralMi(d) { d = d || C.d; return benimMi(d) && d.u === C.uid; }
  function sahAd(d) { d = d || C.d; return d && d.sah ? String(d.ad || 'Lord') : kkL('Saray muhafızları', 'Palace guards'); }
  // 17.247: ödüller sabit (Erdal: çağa/gelire göre büyümesin). Önce oyuncunun kendi vergi gelirine bağlıydı (kkOdul).
  const SRY_OD = { al: 25000, vergi: 1000, hG: 1e5, hR: 4e8 }; // 17.261: altın sabit değerde (önce 2,5 Mn / 300 Bin / 20 Mn)
  function vergiSa() { return SRY_OD.vergi; }
  function haftaOdul(kral) {
    const od = { g: SRY_OD.hG, rel: 3, cr: kral ? 3 : 2 };
    od.w = SRY_OD.hR; od.s = SRY_OD.hR; od.f = SRY_OD.hR;
    return od;
  }
  function alOdul() { return { g: SRY_OD.al, rel: 1 }; }
  // kuşatmada saray sık el değiştirir: ele geçirme ödülü oyuncuya kuşatma başına bir kez
  function alOdulAl() { if (KS.acik()) { const R = sr(), H = hafta(); if (R.ka === H) return null; R.ka = H; } return alOdul(); }
  function alYazi(od) { return od ? kkL('Ele geçirme ödülü: ', 'Capture reward: ') + odMetin(od) + '.' : kkL('Ele geçirme ödülünü bu kuşatmada zaten aldın.', 'You already got the capture reward in this siege.'); }
  function odMetin(od) { try { return postaOdMetin({ od: od }); } catch (e) { return ''; } }
  function sure(ms) { try { return kkSure(ms); } catch (e) { return Math.round(ms / 6e4) + ' dk'; } }
  function haftaSonu() { try { return etkSure(Math.max(0, (((hafta() + 1) * 7 - 3) * 864e5 - simdi()) / 1000)); } catch (e) { return ''; } }

  /* ---------- bulut ---------- */
  async function tutamak() { if (typeof bulut !== 'function') return null; const h = await kkSureli(bulut(), 12000); if (h) { C.uid = h.uid; if (await KS.saatAl()) C.t = 0; } return h; }
  function yeniHafta(x, H) {
    const nmax = x ? Math.max(NPC0, Math.min(60000 * OX, Math.round((+x.nmax || NPC0) * (x.sah ? 1.15 : .9)))) : NPC0;
    return { h: H, sah: '', ad: '', u: '', ua: '', hp: nmax, max: nmax, nmax: nmax, th: simdi(), ts: simdi(), kal: 0, mix: NPC_MIX, m: 1.3, sl: null,
      son: x && x.sah ? { h: x.h, ts: x.ts || 0, sah: x.sah, ad: String(x.ad || ''), u: x.u || '', ua: String(x.ua || ''), k: KS.sonuc(x) } : (x && x.son) || null };
  }
  async function oku(zorla) {
    if (C.mesgul) return; if (!zorla && simdi() - C.t < (KS.acik() ? 25e3 : window.mapOpen ? 90e3 : 5 * 6e4)) return;
    C.mesgul = true;
    try {
      const h = await tutamak(); if (!h) { C.ok = 0; C.t = simdi(); return; }
      const ref = h.db.collection(KOL).doc(BEL), H = hafta();
      let snap = await kkSureli(ref.get(), 12000), d = snap.exists ? ic(snap.data()) : null;
      if (d && d.son && d.son.h != null) odulKontrol(d.son);
      if (d && d.h !== H && d.sah) odulKontrol({ h: d.h, sah: d.sah, u: d.u, k: KS.sonuc(d) });
      if (!d || d.h !== H) {
        d = await h.db.runTransaction(async function (tx) {
          const s = await tx.get(ref), x = s.exists ? ic(s.data()) : null;
          if (x && x.h === H) return x;
          const y = yeniHafta(x, H); tx.set(ref, dis(y)); return y;
        });
      }
      C.d = d; C.ok = 1; C.hata = 0; C.t = simdi();
      isle(); kusatmaIsle();
    } catch (e) { C.hata = 1; C.t = simdi(); if (e && e.code === 'permission-denied') C.ok = 0; }
    finally { C.mesgul = false; ciz(); }
  }
  /* ---------- haftalık kuşatma: sonuç ve duyuru ---------- */
  // L: ilk 3. Her hafta bir kez işlenir; hazine 1.'ye, yarısı 2. ve 3.'ye, katılana 1 kalıntı
  function kusatmaSonuc(h, L) {
    const R = sr(); if ((R.ks || 0) >= h || !C.uid) return;
    R.ks = h;
    const kat = R.kat === h, i = L.findIndex(function (x) { return x.k === benimKey(); }), kral = i === 0 && L[0].u === C.uid;
    if (L.length && R.al.indexOf(h) < 0) { R.al.push(h); R.al = R.al.slice(-8); }
    if (i < 0 && !kat) { save(); return; }
    let od = {};
    if (i === 0) od = haftaOdul(kral);
    else if (i > 0) { const t = haftaOdul(false); od = { g: t.g / 2, w: t.w / 2, s: t.s / 2, f: t.f / 2, rel: 1, cr: 1 }; }
    if (kat) od.rel = (od.rel || 0) + 1;
    const kim = lonca() ? kkL('Loncan', 'Your guild') : kkL('Sen', 'You');
    const b = i === 0 ? kkL('Kuşatmayı kazandınız!', 'You won the siege!') : i > 0 ? kkL('Kuşatmada ' + (i + 1) + '. oldunuz', 'You placed #' + (i + 1) + ' in the siege') : kkL('Kuşatma bitti', 'The siege is over');
    const liste = L.map(function (x, n) { return (n + 1) + '. ' + (x.a || 'Lord') + ' (' + KS.dk(+x.s || 0) + ')'; }).join(', ');
    try {
      postaEkle('krallik', '⚔️ ' + b, (L.length ? kkL('Sarayı en uzun tutanlar: ', 'Longest holds: ') + liste + '. ' : kkL('Sarayı kuşatma boyunca kimse alamadı. ', 'Nobody took the palace during the siege. ')) +
        (i === 0 ? kim + kkL(' haftalık saray hazinesini aldı', ' won the weekly palace treasury') + (kral ? kkL(' (kral olarak fazladan taç)', ' (an extra crown for the king)') : '') + '. ' : '') +
        (kat ? kkL('Katılım ödülü: 1 kalıntı. ', 'Taking part: 1 relic. ') : '') + kkL('Toplam: ', 'Total: ') + odMetin(od) + '.', { ik: '⚔️', od: od });
    } catch (e) { }
    try { kkOlay('⚔️ ' + b); } catch (e) { }
    if (i === 0) S.st.sryH = (S.st.sryH || 0) + 1;
    save();
  }
  function kusatmaIsle() {
    const d = C.d, R = sr(), H = hafta(), now = simdi(); if (!d || d.h !== H) return;
    // katıldığım geçmiş kuşatma: sonucu hafta dönmeden göremediysem
    if (R.kat && R.kat < H) kusatmaSonuc(R.kat, d.son && d.son.h === R.kat && d.son.k || []);
    // bitişten 1 dk sonra okunan belge kesindir (son andaki yazmalar gelsin)
    if (now >= KS.bit(H) + 6e4 && C.t >= KS.bit(H) + 6e4) kusatmaSonuc(H, KS.sonuc(d));
    if (KS.acik(now) && R.kd !== H && thAcik() && aktif()) {
      R.kd = H; const m = kkL('Saray kuşatması başladı: ' + sure(KS.bit(H) - now) + ' boyunca sarayı en uzun tutan lonca haftalık hazineyi alır.', 'The palace siege has begun: for ' + sure(KS.bit(H) - now) + ' the guild that holds the palace longest wins the weekly treasury.');
      try { postaEkle('krallik', '🔥 ' + kkL('Saray kuşatması başladı', 'The palace siege has begun'), m, { ik: '⚔️' }); } catch (e) { }
      toast('🔥 ' + m); save();
    }
  }
  // haftalık ödül: o hafta sarayı elinde tutan grubun her üyesine bir kez
  function odulKontrol(son) {
    const R = sr(); if (!son || son.h == null || !son.sah) return;
    if (son.k && son.k.length) return kusatmaSonuc(son.h, son.k); // kuşatmada tutan olduysa hazine onun; olmadıysa hafta biterken elinde tutanın
    if (R.al.indexOf(son.h) >= 0) return;
    if (son.sah !== benimKey()) return;
    R.al.push(son.h); R.al = R.al.slice(-8);
    const kral = son.u === C.uid, od = haftaOdul(kral);
    try { postaEkle('krallik', '👑 ' + kkL('Haftanın sarayı sizdeydi!', 'The palace was yours this week!'), kkL('Hafta biterken dünya haritasının ortasındaki saray ' + (lonca() ? 'loncanın' : 'senin') + ' elindeydi. Haftalık saray hazinesi' + (kral ? ' (sarayı alan kral olarak fazladan taç)' : '') + ': ' + odMetin(od) + '.', 'When the week ended the palace at the centre of the world map was held by ' + (lonca() ? 'your guild' : 'you') + '. Weekly palace treasury' + (kral ? ' (an extra crown for the king who took it)' : '') + ': ' + odMetin(od) + '.'), { ik: '👑', od: od }); } catch (e) { }
    try { kkOlay('👑 ' + kkL('Saray hazinesi postanda', 'Palace treasury in your mail')); } catch (e) { }
    S.st.sryH = (S.st.sryH || 0) + 1; save();
  }
  // kral eşitleme, vergi, el değiştirme bildirimi
  function isle() {
    const d = C.d, R = sr(), now = simdi(); if (!d || merkezde()) return;
    const ben = benimMi(d);
    if (!R.vk || R.vk !== d.h) { R.vk = d.h; R.vb = 0; R.ben = 0; } // hafta dönüşü el değiştirme sayılmaz
    if (R.ben && !ben) {
      try { postaEkle('savunma', '🏳️ ' + kkL('Saray elden çıktı', 'The palace was lost'), kkL('Dünya haritasının ortasındaki sarayı ' + sahAd(d) + ' ele geçirdi. Garnizonu yeniden sıfırlayarak geri alabilirsiniz.', sahAd(d) + ' took the palace at the centre of the world map. Break its garrison again to win it back.'), { ik: '🏳️' }); } catch (e) { }
    }
    if (ben && !R.ben && R.vk === d.h && d.u !== C.uid) {
      try { postaEkle('krallik', '👑 ' + kkL('Saray loncanın oldu', 'Your guild took the palace'), kkL(String(d.ua || 'Bir lonca arkadaşın') + ' dünya haritasının ortasındaki sarayı loncanız adına aldı. Tutarken saatlik vergi gelir ve savaş gücün +%5; günde bir kez takviye gönderebilirsin.', String(d.ua || 'A guildmate') + ' took the palace at the centre of the world map for your guild. Holding it pays an hourly tax and gives you +5% battle power; you can reinforce once a day.'), { ik: '👑' }); } catch (e) { }
    }
    if (ben) {
      const bas = Math.max(+d.ts || now, R.vt || 0, now - 12 * 3600e3), sa = (now - bas) / 3600e3;
      if (sa > 0) { const v = Math.round(vergiSa() * sa); if (v > 0) { S.g = (S.g || 0) + v; R.vb = (R.vb || 0) + v; } }
      R.vt = now;
    } else R.vt = 0;
    R.ben = ben ? 1 : 0;
    konKontrol();
    // Taht kartındaki kral: sarayı alan oyuncu. Kişisel (eski) krallık varsa hafta bitene dek korunur.
    try {
      const T = th();
      if (kralMi(d)) { T.kral = 1; T.sryK = 1; T.hp = 0; }
      else if (T.sryK) { T.kral = 0; T.sryK = 0; }
    } catch (e) { }
    save();
  }

  /* ---------- 17.228: saray seferi (Erdal: "anında olması saçma, gönderilen birlik orada konuşlansın") ----------
     Saldırı ve takviye gerçek sefer: seferGonder('sry','sry') → birlik haritada yürür, savaş varınca birliğin komutanlarıyla
     (kkIcOnce/_kahAktif savCarpan'a girer) bütün garnizona karşı yapılır, ordu %25 kayıpta geri çekilir.
     Ele geçirince sağ kalan birlik sarayda konuşlanır: garnizon = o askerler (sayı, karışım, güç çarpanı), eve dönmez.
     Kendi (lonca) sarayına giden birlik garnizona katılır (takviye). Konuşlu askerler R.kon = {ts, h, sah, A, r}:
     saray elden çıkarsa düşerler (yaralı payı revire), hafta biterken hâlâ sizdeyse garnizonun ayakta kalan oranıyla eve dönerler.
     Garnizonun toplamı ve gücü herkese görünür; asker türleri yalnız casus (csGonder('sry','sry')) dönünce 1 saat görünür. */
  function garnizon(d) {
    const n = Math.max(0, Math.round(hpNow(d))), mix = d && d.mix && Object.keys(d.mix).length ? d.mix : NPC_MIX, B = {};
    let mt = 0; for (const k in mix) if (U[k]) mt += +mix[k] || 0;
    if (mt > 0 && n > 0) for (const k in mix) if (U[k] && mix[k] > 0) { const v = Math.round(n * mix[k] / mt); if (v > 0) B[k] = v; }
    return B;
  }
  function dmOf(d) { return Math.max(1, Math.min(4, +(d && d.m) || 1.3)); }
  function garGuc(d) { try { return typeof otkGucE === 'function' ? otkGucE(garnizon(d), dmOf(d)) : 0; } catch (e) { return 0; } }
  function casusVar() { try { return typeof csGecerli === 'function' && !!csGecerli('sry', 'sry'); } catch (e) { return false; } }
  function casusYolda() { try { return typeof csYolda === 'function' && !!csYolda('sry', 'sry'); } catch (e) { return false; } }
  function yolda() { return (S.sefer || []).filter(function (m) { return m.kind === 'sry'; }); }
  function konTop() { const K = sr().kon; return K ? kkTot(K.A || {}) : 0; }
  try { if (typeof EN_SEFER === 'object' && EN_SEFER) EN_SEFER.sry = EN; } catch (e) { }

  // haritada hedef, sefer adı, düşman (casus raporu ve tahmin için)
  if (typeof seferPos === 'function') { const o = seferPos; seferPos = function (kind) { if (kind === 'sry') { try { wEnsure(); } catch (e) { } return [WC, WC]; } return o.apply(this, arguments); }; }
  if (typeof seferAd === 'function') { const o = seferAd; seferAd = function (m) { if (m && m.kind === 'sry') return kkL('Saray', 'Palace'); return o.apply(this, arguments); }; }
  if (typeof kkHedefDusman === 'function') { const o = kkHedefDusman; kkHedefDusman = function (kind) { if (kind === 'sry') return C.d && !C.gon && !benimMi(C.d) ? [garnizon(C.d), dmOf(C.d)] : null; return o.apply(this, arguments); }; }

  // gönderme denetimi: saldırı günde HAK, dokunulmazlık; kendi sarayına giden birlik takviyedir
  if (typeof seferGonder === 'function') {
    const o = seferGonder;
    seferGonder = function (kind) {
      if (kind !== 'sry') return o.apply(this, arguments);
      if (!thAcik()) return toast(kkL('Saraya İmparatorluk çağında sefer gönderebilirsin', 'You can march on the palace from the Empire age'));
      const d = C.d; if (!aktif()) { oku(true); return toast(kkL('Saray şu an okunamıyor (bağlantı yok)', 'The palace cannot be reached right now (offline)')); }
      const ben = benimMi(d);
      // 17.231 (Erdal seçti: kişi başına 1 birlik): sarayda her oyuncunun en çok bir birliği konuşlu olabilir
      if (ben && (konTop() > 0 || yolda().some(function (m) { return m.ph === 'go' && m.tkv; }))) return toast('🏰 ' + kkL('Sarayda zaten bir birliğin var (ya da yolda); kişi başına 1 birlik. Değiştirmek için önce Geri çağır.', 'You already have a squad in the palace (or on the way); one squad per player. Recall it first to swap.'));
      if (!ben) {
        if (kalT(d) > simdi()) return toast('🛡️ ' + kkL('Saray yeni el değiştirdi: ' + sure(kalT(d) - simdi()) + ' dokunulmaz', 'The palace just changed hands: protected for ' + sure(kalT(d) - simdi())));
        if (kalanHak() < 1) return toast(KS.acik() ? kkL('Bu kuşatmadaki ' + KS.HAK + ' saldırı hakkını kullandın', 'You used your ' + KS.HAK + ' attacks in this siege') : kkL('Bugünkü ' + HAK + ' saray saldırısı hakkını kullandın', 'You used today’s ' + HAK + ' palace attacks'));
      }
      const n0 = (S.sefer || []).length; let r; C.gon = 1; try { r = o.apply(this, arguments); } finally { C.gon = 0; } // gon: ganimetsiz, cesur sefer sayılmaz
      if ((S.sefer || []).length > n0) { const m = S.sefer[S.sefer.length - 1]; if (m && m.kind === 'sry') { m.tkv = ben ? 1 : 0; if (!ben) hakDus(); save(); } }
      return r;
    };
  }
  function gonder() {
    const tk = secTk();
    if (tk === 'h') { window.otkSec = null; for (const k in U) sel[k] = Math.floor(S.ar[k] || 0); }
    else if (typeof otkSefereHazirla === 'function' && !otkSefereHazirla(tk, false, true)) return toast(kkL('Birliğin askerleri evde değil', 'The squad’s troops are not home'));
    seferGonder('sry', 'sry');
    ciz(); try { const el = $('kmselBig'); if (el) el._h = ''; render(); } catch (x) { }
  }

  // varışta saray okunmamışsa (açılış, bağlantı) birlik kapıda biraz bekler
  if (typeof seferTick === 'function') {
    const o = seferTick;
    seferTick = function () {
      try {
        const now = Date.now();
        (S.sefer || []).forEach(function (m) {
          if (m.kind !== 'sry' || m.ph !== 'go' || now < m.t1) return;
          if ((aktif() && simdi() - C.t < 60e3) || (m.bk || 0) >= 30) return;
          if (!m.dg) m.dg = m.t1 - m.t0; m.bk = (m.bk || 0) + 1; m.t1 = now + 3000; oku(true);
        });
      } catch (e) { }
      return o.apply(this, arguments);
    };
  }
  if (typeof seferCoz1 === 'function') {
    const o = seferCoz1;
    seferCoz1 = function (m) { if (m && m.kind === 'sry') { try { varis(m); } catch (e) { console.error('saray varış', e); } return; } return o.apply(this, arguments); };
  }
  function varis(m) {
    const d = C.d;
    if (!aktif()) return toast('👑 ' + kkL('Saraya ulaşılamadı (bağlantı yok), birlik geri dönüyor', 'The palace could not be reached (offline); the squad is returning'));
    if (benimMi(d)) { konus(m); return; }
    if (m.tkv) return toast('👑 ' + kkL('Saray artık sizde değil; takviye birliği geri dönüyor', 'The palace is no longer yours; the reinforcements are returning'));
    if (kalT(d) > simdi()) return toast('🛡️ ' + kkL('Saray dokunulmaz, birlik geri dönüyor', 'The palace is protected; the squad is returning'));
    savas(m, d);
  }
  function savas(m, d) {
    const A = {}; for (const k in m.A) { const n = Math.round(m.A[k] || 0); if (n > 0 && U[k]) A[k] = n; }
    if (kkTot(A) < 1) return;
    katil();
    const B = garnizon(d); if (kkTot(B) < 1) B.inf = 1;
    const r0 = typeof kkRap0 === 'function' ? kkRap0() : null, dm = dmOf(d);
    const oA = mA, oB = mB, oHA = hA, oHB = hB, eski = window.kkCap; window.kkCap = {}; let a, b, c, benM = 1;
    try {
      const cm = typeof savCarpan === 'function' ? savCarpan() : komMul();
      mA = (1 + kkEgitBon(S.lv.tatk)) * (1 + vb()) * cm; hA = (1 + kkEgitBon(S.lv.tdef)) * (1 + vb()) * cm; benM = mA; mB = hB = dm; window._kkBuyuCarp = BUYU;
      const fr = fight(Object.assign({}, A), Object.assign({}, B), {}); a = fr[0]; b = fr[1];
    } finally { mA = oA; mB = oB; hA = oHA; hB = oHB; c = window.kkCap; window.kkCap = eski; window._kkBuyuCarp = 0; }
    const at = kkTot(A), lf = at > 0 ? Math.max(0, at - kkTot(a)) / at : 0, olc = lf > GERI ? GERI / lf : 1;
    if (olc < 1) { for (const k in A) a[k] = A[k] - (A[k] - (a[k] || 0)) * olc; for (const k in B) b[k] = B[k] - (B[k] - (b[k] || 0)) * olc; if (c && c.A1) { c.A1 = Object.assign({}, a); c.B1 = Object.assign({}, b); } }
    const olen = Math.max(0, kkTot(B) - kkTot(b)), surv = {}; let dd = 0;
    for (const k in A) { const nn = A[k], kal = a[k] >= .5 ? Math.round(a[k]) : 0; if (nn > kal) { const ls = nn - kal, wd = revirAl(k, Math.floor(ls * Math.max(.75, woundFrac()))); dd += ls - wd; if (wd > 0) { if (!S.revir) S.revir = {}; S.revir[k] = (S.revir[k] || 0) + wd; } } if (kal > 0) surv[k] = kal; }
    m.A = surv;
    S.st.dead = (S.st.dead || 0) + dd; S.val = (S.val || 0) + dd; S.st.kill = (S.st.kill || 0) + Math.round(olen);
    if (c && c.A0) try { kkSavasBitti(m, c, '👑 ' + kkL('Saray', 'Palace') + ' · ' + sahAd(d), { r0: r0, yer: 'taht', kah: typeof kahSeferIds === 'function' ? kahSeferIds(m) : undefined }); } catch (e) { console.error('saray', e); }
    sonucYaz(m, d, olen, surv, benM, kkTot(b) < 1);
  }
  async function sonucYaz(m, d, olen, surv, benM, bosaldi) {
    let sonuc = null;
    try {
      const h = await tutamak(); if (!h) throw 0;
      const ref = h.db.collection(KOL).doc(BEL);
      sonuc = await h.db.runTransaction(async function (tx) {
        const s = await tx.get(ref), x = s.exists ? ic(s.data()) : null;
        if (!x || x.h !== d.h || x.sah !== d.sah || kalT(x) > simdi()) return { degisti: 1, x: x };
        // garnizon tamamen düştüyse savaşla yazma arasındaki toparlanma sayılmaz (çok büyük garnizonda 1–2 asker kalıp saray alınamıyordu)
        const kalan = bosaldi && x.max === d.max ? 0 : hpNow(x) - olen, now = simdi(), n = kkTot(surv), sl = { ad: benAd(), n: Math.round(olen), t: now };
        if (kalan < 1 && n >= 1) {
          const y = Object.assign({}, x, { sah: benimKey(), ad: grupAd(), u: h.uid, ua: benAd(), son: KS.yaz(x, now), hp: n, max: n, th: now, ts: now, kal: now + (KS.acik(now) ? KS.KAL : KAL), mix: Object.assign({}, surv), m: Math.round(Math.max(1, Math.min(4, benM)) * 100) / 100, sl: sl });
          tx.set(ref, dis(y)); return { al: 1, x: y };
        }
        const y = Object.assign({}, x, { hp: Math.max(0, Math.round(kalan)), th: now, sl: sl });
        tx.set(ref, dis(y)); return { x: y };
      });
    } catch (e) { toast(kkL('Saray sonucu yazılamadı (bağlantı yok); birlik geri dönüyor', 'The palace result could not be saved (offline); the squad is returning')); return; }
    if (sonuc.x) { C.d = sonuc.x; C.t = simdi(); }
    if (sonuc.degisti) { ciz(); return toast(kkL('Saray bu sırada el değiştirdi; birlik geri dönüyor', 'The palace changed hands meanwhile; the squad is returning')); }
    if (sonuc.al) {
      // birlik sarayda konuşlanır: seferden çıkar, eve dönmez
      S.sefer = (S.sefer || []).filter(function (x) { return x.id !== m.id; });
      konKontrol(); sr().kon = { ts: sonuc.x.ts, h: sonuc.x.h, sah: sonuc.x.sah, A: Object.assign({}, surv), r: 1 };
      S.st.sry = (S.st.sry || 0) + 1; S.st.taht = (S.st.taht || 0) + 1;
      const od = alOdulAl();
      try { postaEkle('krallik', '👑 ' + kkL('Saray senin!', 'The palace is yours!'), kkL('Dünya haritasının ortasındaki sarayın garnizonunu dağıttın; saray artık ' + (lonca() ? 'loncanın' : 'senin') + '. Kralsın: savaş gücü +%5, Taht kartından unvan seç. Sağ kalan ' + fmt(kkTot(surv)) + ' askerin sarayda konuşlandı ve yeni garnizon onlar; ' + kalYazi() + ' dokunulmaz. Lonca arkadaşların birlik göndererek garnizonu büyütebilir. Saray elden çıkarsa konuşlu askerler düşer; pazar gecesi elinizdeyse ayakta kalanlar eve döner. Haftalık hazineyi pazar kuşatmasında sarayı en uzun tutan lonca alır. ' + alYazi(od), 'You broke the garrison of the palace at the centre of the world map; it now belongs to ' + (lonca() ? 'your guild' : 'you') + '. You are king: +5% battle power, pick a title on the Throne card. Your ' + fmt(kkTot(surv)) + ' surviving soldiers are stationed in the palace as its new garrison, protected for ' + kalYazi() + '. Guildmates can send squads to strengthen it. If the palace falls the stationed soldiers fall with it; if you still hold it at Sunday midnight the survivors come home. The weekly treasury goes to the guild that holds the palace longest in the Sunday siege. ' + alYazi(od)), od ? { ik: '👑', od: od } : { ik: '👑' }); } catch (e) { }
      try { kkOlay('👑 ' + kkL('Saray senin!', 'The palace is yours!')); } catch (e) { }
      isle();
    }
    toast('👑 ' + kkL('Saray garnizonundan ' + fmt(Math.round(olen)) + ' asker düştü', fmt(Math.round(olen)) + ' of the palace garrison fell') + (sonuc.al ? kkL(' · saray senin, birliğin sarayda konuşlandı!', ' · the palace is yours, your squad is stationed there!') : ''));
    save(); render(); ciz();
  }
  // kendi sarayına varan birlik garnizona katılır
  async function konus(m) {
    const A = {}; for (const k in m.A) { const n = Math.round(m.A[k] || 0); if (n > 0 && U[k]) A[k] = n; }
    const n = kkTot(A); if (n < 1) return;
    if (konTop() > 0) return toast('🏰 ' + kkL('Sarayda zaten bir birliğin var; bu birlik geri dönüyor', 'You already have a squad in the palace; this one is returning'));
    let x = null;
    try {
      const h = await tutamak(); if (!h) throw 0;
      const ref = h.db.collection(KOL).doc(BEL), key = benimKey();
      x = await h.db.runTransaction(async function (tx) {
        const s = await tx.get(ref), y = s.exists ? ic(s.data()) : null;
        if (!y || y.h !== hafta() || y.sah !== key) return null;
        const mix = Object.assign({}, y.mix || {}); for (const k in A) mix[k] = (+mix[k] || 0) + A[k];
        const mx = Math.min(500000 * OX, (+y.max || 0) + n), z = Object.assign({}, y, { hp: Math.min(mx, Math.round(hpNow(y)) + n), max: mx, th: simdi(), mix: mix });
        tx.set(ref, dis(z)); return z;
      });
    } catch (e) { toast(kkL('Takviye yazılamadı (bağlantı yok); birlik geri dönüyor', 'Could not reinforce (offline); the squad is returning')); return; }
    if (!x) { oku(true); return toast(kkL('Saray artık sizde değil; birlik geri dönüyor', 'The palace is no longer yours; the squad is returning')); }
    S.sefer = (S.sefer || []).filter(function (y) { return y.id !== m.id; }); katil();
    C.d = x; C.t = simdi();
    konKontrol();
    const R = sr(); if (!R.kon || R.kon.ts !== x.ts) R.kon = { ts: x.ts, h: x.h, sah: x.sah, A: {}, r: 1 };
    for (const k in A) R.kon.A[k] = (R.kon.A[k] || 0) + A[k];
    save(); ciz(); render();
    try { kkOlay('🛡️ ' + kkL('Birliğin sarayda konuşlandı: +' + fmt(n) + ' garnizon', 'Your squad is stationed in the palace: +' + fmt(n) + ' garrison')); } catch (e) { }
    toast('🛡️ ' + kkL('Birliğin sarayda konuşlandı: garnizon +' + fmt(n), 'Your squad is stationed in the palace: garrison +' + fmt(n)));
  }
  // 17.230 (Erdal: "neden geri çağrılmıyor"): konuşlu askerlerini istediğin an geri çağır. Garnizondan senin payın
  // (konuşlu asker × garnizonun ayakta kalan oranı) düşer, askerler haritada eve yürür. Garnizon 0'a inerse saray sizde kalır
  // ama savunmasızdır: ilk saldıran kolayca alır (garnizon yine saatte %2 toparlanır).
  async function geriCagir() {
    const R = sr(), K = R.kon; if (!K || kkTot(K.A || {}) < 1) return toast(kkL('Sarayda konuşlu askerin yok', 'You have no soldiers stationed in the palace'));
    if (C.cg) return; C.cg = 1; let x = null, G = null;
    try {
      const h = await tutamak(); if (!h) throw 0;
      const ref = h.db.collection(KOL).doc(BEL);
      x = await h.db.runTransaction(async function (tx) {
        const s = await tx.get(ref), y = s.exists ? ic(s.data()) : null;
        if (!y || y.h !== K.h || y.ts !== K.ts || y.sah !== K.sah) return null;
        const r = y.max ? Math.max(0, Math.min(1, hpNow(y) / y.max)) : 0, g = {}, mix = Object.assign({}, y.mix || {}); let n = 0, top = 0;
        for (const k in K.A) { const v = Math.round(K.A[k] || 0); if (!U[k] || v < 1) continue; top += v; const a = Math.round(v * r); if (a > 0) { g[k] = a; n += a; } mix[k] = Math.max(0, (+mix[k] || 0) - v); if (!mix[k]) delete mix[k]; }
        const mx = Math.max(1, Math.round((+y.max || 0) - top)), hp = Math.max(0, Math.min(mx, Math.round(hpNow(y) - n)));
        G = g; const z = Object.assign({}, y, { hp: hp, max: mx, th: simdi(), mix: Object.keys(mix).length ? mix : y.mix });
        tx.set(ref, dis(z)); return z;
      });
    } catch (e) { toast(kkL('Geri çağrılamadı (bağlantı yok)', 'Could not recall (offline)')); return; }
    finally { C.cg = 0; }
    if (!x) { oku(true); return; } // saray el değiştirdiyse konKontrol işler
    C.d = x; C.t = simdi();
    const top0 = kkTot(K.A), n = kkTot(G || {}), yr = Math.max(0, top0 - n); R.kon = null;
    if (yr > 0) { // garnizonun eksik kısmı: yaralı payı revire
      const wf = Math.max(.5, woundFrac()); let wt = 0; if (!S.revir) S.revir = {};
      for (const k in K.A) { const ls = Math.max(0, Math.round(K.A[k] || 0) - ((G || {})[k] || 0)), wd = revirAl(k, Math.floor(ls * wf)); if (U[k] && wd > 0) { S.revir[k] = (S.revir[k] || 0) + wd; wt += wd; } }
      S.st.dead = (S.st.dead || 0) + Math.max(0, yr - wt);
    }
    if (n > 0) {
      const now = Date.now(), p = KXY(), dur = Math.round(Math.max(12, Math.hypot(WC - p[0], WC - p[1]) * 7) * (typeof kkSeferMul === 'function' ? kkSeferMul() : 1)) * 1000;
      if (!Array.isArray(S.sefer)) S.sefer = [];
      S.sefer.push({ id: 's' + now.toString(36) + ((Math.random() * 999) | 0), kind: 'sry', target: 'sry', tkv: 1, A: Object.assign({}, G), A0: Object.assign({}, G), x: WC, y: WC, t0: now, t1: now + dur, d: dur, ph: 'back' });
    }
    save(); ciz(); try { const el = $('kmselBig'); if (el) el._h = ''; render(); } catch (e) { }
    toast('↩️ ' + kkL(fmt(n) + ' asker saraydan eve yürüyor' + (x.hp < 1 ? ' · saray savunmasız!' : ''), fmt(n) + ' soldiers are marching home from the palace' + (x.hp < 1 ? ' · the palace is undefended!' : '')));
  }
  // konuşlu askerlerin akıbeti: saray sizdeyken oranı izle; elden çıkınca düşer, hafta sonuna dek tutulduysa eve döner
  function konKontrol() {
    const R = sr(), K = R.kon, d = C.d; if (!K || !d) return;
    if (d.h === K.h && d.ts === K.ts && d.sah === K.sah) { K.r = d.max ? Math.max(0, Math.min(1, hpNow(d) / d.max)) : 0; return; }
    const tuttu = d.h !== K.h && d.son && d.son.sah === K.sah && d.son.h === K.h && (d.son.ts == null || d.son.ts === K.ts);
    const r = tuttu ? (K.r == null ? 1 : K.r) : 0; let don = 0, yr = 0, dd = 0;
    for (const k in (K.A || {})) {
      const n = Math.round(K.A[k] || 0); if (!U[k] || n < 1) continue;
      const g = Math.round(n * r), ls = n - g, wd = revirAl(k, Math.floor(ls * Math.max(.5, woundFrac())));
      if (g > 0) S.ar[k] = (S.ar[k] || 0) + g; if (wd > 0) { if (!S.revir) S.revir = {}; S.revir[k] = (S.revir[k] || 0) + wd; }
      don += g; yr += wd; dd += ls - wd;
    }
    S.st.dead = (S.st.dead || 0) + dd; R.kon = null;
    try {
      if (tuttu) postaEkle('krallik', '🏠 ' + kkL('Saray garnizonun eve döndü', 'Your palace garrison came home'), kkL('Hafta bitti; sarayda konuşlu askerlerinden ' + fmt(don) + ' tanesi eve döndü' + (yr ? ', ' + fmt(yr) + ' yaralı revirde' : '') + '.', 'The week is over; ' + fmt(don) + ' of your stationed soldiers came home' + (yr ? ', ' + fmt(yr) + ' wounded are in the infirmary' : '') + '.'), { ik: '🏠' });
      else postaEkle('savunma', '🏳️ ' + kkL('Saraydaki askerlerin düştü', 'Your palace garrison fell'), kkL('Saray elden çıktı; orada konuşlu askerlerin düştü.' + (yr ? ' ' + fmt(yr) + ' yaralı revire taşındı.' : ''), 'The palace fell; your stationed soldiers fell with it.' + (yr ? ' ' + fmt(yr) + ' wounded were carried to the infirmary.' : '')), { ik: '🏳️' });
    } catch (e) { }
    save();
  }

  /* ---------- güç bonusu: tutan grubun üyeleri (kral zaten +%5 alır) ---------- */
  function sarBuf() {
    const o = window.kkBuf; if (typeof o !== 'function' || o._sry) return;
    const w = function (k) { let x = o.apply(this, arguments); try { if (k === 'guc' && aktif() && benimMi() && !(S.taht && S.taht.kral)) x *= 1.05; } catch (e) { } return x; };
    for (const f in o) w[f] = o[f]; w._sry = 1; window.kkBuf = w;
  }

  /* ---------- Taht kartı → Saray kartı ---------- */
  function bar(d) { const p = d && d.max ? Math.max(0, Math.min(100, hpNow(d) / d.max * 100)) : 0; return '<div class="thcan"><i style="width:' + p.toFixed(1) + '%"></i></div>'; }
  function bilgi(d) {
    const kal = kalT(d) - simdi(), n = Math.ceil(hpNow(d));
    let s = '<p class="eff" style="margin:4px 0 6px"><small>' + kkL('Garnizon ' + fmt(n) + ' / ' + fmt(d.max) + ' asker · güç ' + fmt(Math.round(garGuc(d))) + ' · saatte %2 toparlanır · hafta ' + haftaSonu() + ' sonra biter', 'Garrison ' + fmt(n) + ' / ' + fmt(d.max) + ' soldiers · power ' + fmt(Math.round(garGuc(d))) + ' · recovers 2% an hour · week ends in ' + haftaSonu());
    const G = garnizon(d), tur = Object.keys(G).filter(function (k) { return U[k] && G[k] >= 1; }).map(function (k) { return fmt(G[k]) + ' ' + kkT(U[k].n); }).join(', ');
    if (benimMi(d)) { if (tur) s += '<br>🏰 ' + kkL('Garnizon: ', 'Garrison: ') + tur; }
    else if (casusVar()) { if (tur) s += '<br>🕵️ ' + kkL('Casus raporu: ', 'Spy report: ') + tur; }
    else s += '<br>🕵️ ' + kkL('Asker türleri gizli: görmek için casus gönder', 'Unit types are hidden: send a spy to see them');
    if (kal > 0) s += '<br>🛡️ ' + kkL('Dokunulmaz: ' + sure(kal), 'Protected: ' + sure(kal));
    if (d.sl && d.sl.t && simdi() - d.sl.t < 6 * 3600e3) s += '<br>⚔️ ' + kkL('Son saldırı: ' + kkEsc(String(d.sl.ad || 'Lord')) + ' · ' + fmt(d.sl.n || 0) + ' asker düşürdü', 'Last attack: ' + kkEsc(String(d.sl.ad || 'Lord')) + ' · felled ' + fmt(d.sl.n || 0));
    const kt = konTop(); if (kt > 0 && benimMi(d)) s += '<br>🏰 ' + kkL('Sarayda konuşlu askerin: ' + fmt(kt), 'Your soldiers stationed here: ' + fmt(kt));
    const now = Date.now(); yolda().forEach(function (m) { s += '<br>' + (m.ph === 'go' ? '➡️ ' : '↩️ ') + (m.tk != null && typeof otkAd === 'function' ? kkEsc(otkAd(m.tk)) + ' · ' : '') + fmt(kkTot(m.A)) + kkL(' asker · ', ' soldiers · ') + (m.ph === 'go' ? kkL('varış ', 'arrives in ') : kkL('dönüş ', 'back in ')) + tm(Math.max(0, (m.t1 - now) / 1000)); });
    return s + '</small></p>';
  }
  // saldırı / takviye / casus düğmeleri (Savaş sekmesindeki kart ve harita kartı)
  function islemHtml(d) {
    if (!thAcik()) return '<p class="eff" style="margin:0">🔒 ' + kkL('Saraya İmparatorluk çağında sefer gönderebilirsin.', 'You can march on the palace from the Empire age.') + '</p>';
    const yok = kkTot(saldiriOrdu(secTk())) < 1;
    if (benimMi(d)) return '<div class="foot" style="gap:6px;align-items:center"><small style="color:var(--mute)">' + kkL('Takviye: seçtiğin birlik saraya yürür ve garnizonda konuşlanır · kişi başına 1 birlik · ⚡ ' + EN, 'Reinforce: the chosen squad marches to the palace and joins the garrison · one squad per player · ⚡ ' + EN) + '</small><span class="btns" style="gap:6px">' + (konTop() > 0 ? '<button class="sm g" data-srg="1"' + (C.cg ? ' disabled' : '') + '>↩️ ' + kkL('Geri çağır', 'Recall') + ' (' + fmt(konTop()) + ')</button>' : '') + '<button class="sm" data-srt="1"' + (yok || konTop() > 0 ? ' disabled' : '') + '>🛡️ ' + kkL('Takviye gönder', 'Reinforce') + '</button></span></div>' + birlikSecHtml();
    const hak = kalanHak(), kus = KS.acik(), dis = hak < 1 || yok || kalT(d) > simdi(), cy = casusYolda();
    return '<div class="foot" style="gap:6px;align-items:center"><small style="color:var(--mute)">' + (kus ? kkL('Kuşatma hakkı ' + hak + '/' + KS.HAK + ' · ⚡ ' + EN, hak + '/' + KS.HAK + ' siege attacks · ⚡ ' + EN) : kkL('Bugün ' + hak + '/' + HAK + ' · ⚡ ' + EN, hak + '/' + HAK + ' today · ⚡ ' + EN)) + '</small><span class="btns" style="gap:6px"><button class="sm g" data-srk="1"' + (cy ? ' disabled' : '') + '>🕵️ ' + (cy ? kkL('Casus yolda', 'Spy en route') : kkL('Casus', 'Spy')) + '</button><button class="sm" data-srs="1"' + (dis ? ' disabled' : '') + '>⚔️ ' + kkL('Kuşat', 'Besiege') + '</button></span></div>' + birlikSecHtml();
  }
  function odulSatir() { return '<p class="eff" style="margin:6px 0 0"><small>🏆 ' + kkL('Kuşatmayı kazanan loncanın her üyesine: ', 'Everyone in the guild that wins the siege gets: ') + kkEsc(odMetin(haftaOdul(false))) + ' · ' + kkL('2. ve 3. yarısını, katılan 1 kalıntı alır · ', '2nd and 3rd get half, taking part gives 1 relic · ') + kkL('tutarken saatte ~' + fmt(vergiSa()) + ' altın vergi.', 'about ' + fmt(vergiSa()) + ' gold tax an hour while holding it.') + '</small></p>'; }
  function sarayHtml(eskiH) {
    const d = C.d, R = sr();
    if (kralMi(d)) {
      let h = eskiH();
      h = h.replace('<h3>' + kartIk('taht', '👑') + ' ' + kkL('Taht kalesi', 'Throne Keep') + '</h3>', '<h3>' + kartIk('saray', '👑') + ' ' + kkL('Saray', 'Palace') + '</h3>');
      return h + kusKart(d) + bar(d) + bilgi(d) + vergiYaz(R) + islemHtml(d) + odulSatir() + haritaDug();
    }
    let h = '<div class="top"><h3>' + kartIk('saray', '👑') + ' ' + kkL('Saray', 'Palace') + '</h3><span class="lv">' + (benimMi(d) ? kkL('Elinde: ', 'Held by: ') + kkEsc(sahAd(d)) + ' ✅' : kkL('Elinde: ', 'Held by: ') + kkEsc(sahAd(d))) + '</span></div>';
    h += '<p class="eff" style="margin:0">' + kkL('Dünya haritasının tam ortasındaki saray. Garnizonunu sıfırlayan, sarayı loncası adına alır ve kral olur; diğer loncalar sonra onun bıraktığı garnizona saldırır.', 'The palace at the very centre of the world map. Whoever breaks its garrison takes it for their guild and becomes king; other guilds then attack the garrison left behind.') + '</p>';
    h += kusKart(d) + bar(d) + bilgi(d);
    if (benimMi(d)) {
      h += '<p class="eff" style="margin:0 0 6px">✅ ' + kkL('Saray ' + (lonca() ? 'loncanın' : 'senin') + ' elinde (alan: ' + kkEsc(String(d.ua || 'Lord')) + '). Savaş gücü +%5.', 'The palace is held by ' + (lonca() ? 'your guild' : 'you') + ' (taken by ' + kkEsc(String(d.ua || 'Lord')) + '). +5% battle power.') + '</p>' + vergiYaz(R) + islemHtml(d);
    } else {
      h += islemHtml(d);
      if (thAcik()) h += '<p class="eff" style="margin:6px 0 0"><small>' + kkL('Birliğin saraya yürür ve bütün garnizonla savaşır; %25 kayıpta geri çekilir, düşenlerin en az %75’i revire gider. Garnizonu sıfırlarsan sağ kalan birliğin sarayda konuşlanır. Lonca arkadaşlarının saldırıları da aynı garnizondan düşer; Lonca sekmesindeki toplu saldırıyla birlikte de kuşatabilirsiniz. Savaş büyüleri, büyücülerin alan büyüsü ve mistik komutan büyüleri sarayda yarım etkiyle çalışır.', 'Your squad marches to the palace and fights the whole garrison; it retreats at 25% losses and at least 75% of the fallen go to the infirmary. Break the garrison and your surviving squad is stationed in the palace. Your guildmates’ attacks wear down the same garrison, and you can besiege it together with a rally from the Guild tab. Battle spells, mages’ area spell and mystic commander spells work at half strength at the palace.') + '</small></p>';
    }
    h += odulSatir() + haritaDug();
    try { const T = S.taht; if (T && T.alUnv && TH_UNV[T.alUnv.t]) h += '<p class="eff" style="margin:8px 0 0">' + TH_UNV[T.alUnv.t].i + ' ' + kkL('Kral ' + kkEsc(T.alUnv.ad) + ' sana ' + TH_UNV[T.alUnv.t].n[0] + ' unvanını verdi: ' + TH_UNV[T.alUnv.t].d[0], 'King ' + kkEsc(T.alUnv.ad) + ' made you ' + TH_UNV[T.alUnv.t].n[1] + ': ' + TH_UNV[T.alUnv.t].d[1]) + '</p>'; } catch (e) { }
    return h;
  }
  function kusKart(d) { try { return KS.html(d, benimKey(), sr().kat === d.h, kalanHak()); } catch (e) { return ''; } }
  function vergiYaz(R) { return R.vb ? '<p class="eff" style="margin:0 0 6px"><small>💰 ' + kkL('Bu hafta saray vergisinden ' + fmt(R.vb) + ' altın aldın.', 'You collected ' + fmt(R.vb) + ' gold of palace tax this week.') + '</small></p>' : ''; }
  function haritaDug() { return '<div class="foot" style="margin-top:6px"><button class="sm g" data-srh="1">🗺️ ' + kkL('Haritada göster', 'Show on map') + '</button></div>'; }

  if (typeof thHtml === 'function') {
    const eskiH = thHtml;
    window.thHtml = thHtml = function () { try { if (aktif()) return sarayHtml(eskiH); } catch (e) { console.error('saray kart', e); } return eskiH.apply(this, arguments); };
  }
  if (typeof thSaldir === 'function') {
    const eskiS = thSaldir;
    window.thSaldir = thSaldir = function (oran) { if (aktif()) return gonder(); return eskiS.apply(this, arguments); };
  }
  function ciz() { try { if (typeof thCiz === 'function') thCiz(true); } catch (e) { } try { const el = $('kmselBig'); if (el) el._h = ''; } catch (e) { } }

  /* ---------- harita ---------- */
  const IMG = new Image(); kkSonra(function () { IMG.src = 'kucuk-krallik/bina/kale-altin.webp'; });
  function goster() { return !!(C.ok && C.d && !merkezde()); }
  function renk(d) { return !d.sah ? '#8a2b2b' : benimMi(d) ? '#3E6FA8' : '#7a3fa8'; }
  if (typeof wEnts === 'function') { const eskiE = wEnts; wEnts = function () { const R = eskiE.apply(this, arguments); try { if (goster()) R.push({ k: 'saray', i: WC, j: WC, label: kkL('Saray', 'Palace') }); } catch (e) { } return R; }; }
  if (typeof window.hrDunyaCiz === 'function') {
    const eskiD = window.hrDunyaCiz;
    window.hrDunyaCiz = function (c, now) {
      try {
        if (goster()) {
          const d = C.d, P = wIso(WC, WC), x = P[0], y = P[1], R = 2, col = renk(d);
          const A = wIso(WC - R, WC - R), B = wIso(WC + R, WC - R), K = wIso(WC + R, WC + R), D = wIso(WC - R, WC + R);
          c.save();
          c.fillStyle = 'rgba(214,170,60,.18)'; c.strokeStyle = 'rgba(201,162,39,.95)'; c.lineWidth = 2.5; c.setLineDash([10, 6]);
          c.beginPath(); c.moveTo(A[0], A[1] - WTH / 2); c.lineTo(B[0] + WTW / 2, B[1]); c.lineTo(K[0], K[1] + WTH / 2); c.lineTo(D[0] - WTW / 2, D[1]); c.closePath(); c.fill(); c.stroke(); c.setLineDash([]);
          const s = 2.1 * WTW;
          if (IMG.complete && IMG.naturalWidth) c.drawImage(IMG, x - s / 2, y - s * .8, s, s); else wCastle(c, x, y - 6, '#c9a227', 1.3, false, 3);
          const fx = x, fy = y - s * .62, dal = Math.sin(now / 300) * 3;
          c.strokeStyle = '#4a3820'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(fx, fy); c.lineTo(fx, fy - 40); c.stroke();
          c.fillStyle = col; c.beginPath(); c.moveTo(fx, fy - 40); c.lineTo(fx + 30, fy - 34 + dal); c.lineTo(fx, fy - 26); c.closePath(); c.fill();
          if (kalT(d) > simdi()) { c.font = '16px system-ui,"Apple Color Emoji","Segoe UI Emoji",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('🛡️', x - s * .32, y - s * .5); }
          const bw = 110, by = y + 16; c.fillStyle = 'rgba(30,22,12,.8)'; c.fillRect(x - bw / 2 - 2, by - 2, bw + 4, 11); c.fillStyle = '#c9a227'; c.fillRect(x - bw / 2, by, bw * Math.max(0, Math.min(1, hpNow(d) / d.max)), 7);
          c.restore();
          if (wcam.z > .35) wLabel(c, x, by + 13, (KS.acik() ? '🔥 ' + kkL('Kuşatma', 'Siege') : '👑 ' + kkL('Saray', 'Palace')) + ' · ' + sahAd(d), kkL('garnizon ', 'garrison ') + fmt(Math.ceil(hpNow(d))), true);
        }
      } catch (e) { }
      return eskiD.apply(this, arguments);
    };
  }
  if (typeof w2Card === 'function') {
    const eskiC = w2Card;
    w2Card = function () {
      if (window.selKind !== 'saray') return eskiC.apply(this, arguments);
      if (!goster()) { window.selKind = 'none'; return eskiC.apply(this, arguments); }
      const d = C.d;
      return '<article class="card"><div class="top"><h3>' + kartIk('saray', '👑') + ' ' + kkL('Saray', 'Palace') + '</h3><span class="lv">' + kkEsc(sahAd(d)) + '</span></div>' + kusKart(d) + bar(d) + bilgi(d) + // 17.158: ödül ve kurallar ⓘ penceresinde (kartbilgi.js)
        '<div class="foot" style="gap:8px;align-items:center;margin-bottom:4px"><small style="color:var(--mute)">' + (typeof hrKonumYazi === 'function' ? hrKonumYazi(WC, WC) : WC + ':' + WC) + '</small></div>' + islemHtml(d) + '</article>';
    };
  }
  if (typeof mapAc === 'function') { const eskiA = mapAc; mapAc = function () { const r = eskiA.apply(this, arguments); oku(); return r; }; }
  document.addEventListener('click', function (e) {
    const b = e.target && e.target.closest ? e.target.closest('[data-srs],[data-srt],[data-srh],[data-srb],[data-srk],[data-srg]') : null; if (!b || b.disabled) return;
    e.preventDefault(); e.stopPropagation();
    if (b.dataset.srb) { C.tk = b.dataset.srb === 'h' ? 'h' : +b.dataset.srb; try { sfx('tap'); } catch (x) { } ciz(); try { render(); } catch (x) { } return; }
    if (b.dataset.srs || b.dataset.srt) return gonder();
    if (b.dataset.srg) return geriCagir();
    if (b.dataset.srk) { try { csGonder('sry', 'sry'); } catch (x) { } ciz(); try { const el = $('kmselBig'); if (el) el._h = ''; render(); } catch (x) { } return; }
    if (b.dataset.srh) { try { mapAc(); setTimeout(function () { try { wcam.z = Math.min(Math.max(wcam.z, .7), 1); window.selKind = 'saray'; wPanTo(WC, WC); render(); } catch (x) { } }, 350); } catch (x) { } }
  }, true);

  sarBuf();
  setTimeout(function () { sarBuf(); oku(true); }, 7000);
  setInterval(function () { try { if (!document.hidden) oku(!!window.mapOpen && simdi() - C.t > 60e3); if (C.d && KS.acik() && typeof thCiz === 'function') thCiz(); } catch (e) { } }, 30000);
  setInterval(function () { try { if (C.d && !document.hidden) { isle(); ciz(); } } catch (e) { } }, 5 * 6e4);
  // 17.158: harita kartındaki ⓘ penceresi için ayrıntılı kurallar
  window.kkSarayBilgi = function () {
    const li = function (a, b) { return '<li>' + kkL(a, b) + '</li>'; };
    return '<p class="eff" style="margin:0 0 8px">' + kkL('Haritanın tam ortasındaki tek ortak saray. Herkes aynı sarayı görür; elinde tutan lonca bütün hafta ödül toplar.', 'The single shared palace in the very centre of the map. Everyone sees the same palace; the guild holding it collects rewards all week.') + '</p>' +
      '<h4>' + kkL('Nasıl alınır?', 'How to take it') + '</h4><ul>' +
      li('Saldırmak için <b>İmparatorluk çağı</b> gerekir. Kartın altındaki satırdan bir <b>birlik</b> (Birlik I–VI) seçip ⚔️ Kuşat’a basarsın: birlik haritada saraya yürür, varınca kendi komutanlarıyla savaşır. Günde <b>' + HAK + '</b> saldırı hakkın var, her biri <b>' + EN + ' enerji</b> ve bir sefer hakkı.', 'Attacking needs the <b>Empire age</b>. Pick a <b>squad</b> (Squad I–VI) in the row under the card and tap ⚔️ Besiege: the squad marches to the palace on the map and fights with its own commanders when it arrives. You get <b>' + HAK + '</b> attacks a day, each costing <b>' + EN + ' energy</b> and a march slot.') +
      li('Garnizonun toplam asker sayısı ve gücü herkese görünür; asker türlerini ancak 🕵️ casus gönderince (1 saat) görürsün.', 'Everyone sees the garrison’s total soldiers and power; you see its unit types only after sending a 🕵️ spy (for 1 hour).') +
      li('Birliğin bütün garnizonla savaşır ve %' + Math.round(GERI * 100) + ' kayıp verince geri çekilip eve döner; garnizondan düşürdüğün asker kalıcıdır.', 'Your squad fights the whole garrison and withdraws home after ' + Math.round(GERI * 100) + '% losses; the guards you fell stay fallen.') +
      li('Garnizonu sıfırlayan oyuncu sarayı loncası adına alır (loncası yoksa kendi adına). Lonca üyelerinin saldırıları aynı garnizondan düşer.', 'Whoever empties the garrison takes the palace for their guild (or for themselves without one). Guild members’ attacks all wear down the same garrison.') +
      '</ul><h4>' + kkL('Haftalık kuşatma', 'Weekly siege') + '</h4><ul>' +
      li('Her hafta <b>' + KS.zaman(hafta()) + '</b> (senin saatinle) bütün loncalar saray için savaşır. O bir saatte sarayı <b>toplamda en uzun tutan</b> grup kazanır; süreler kartta canlı görünür.', 'Every week on <b>' + KS.zaman(hafta()) + '</b> (your local time) all guilds fight for the palace. The group with the <b>longest total hold</b> in that hour wins; the times show live on the card.') +
      li('Kuşatmada saray el değiştirince yalnız <b>5 dakika</b> dokunulmazdır ve günlük haktan ayrı <b>' + KS.HAK + '</b> saldırı hakkın olur. Saray o sırada bir loncanın elindeyse saate savunan olarak başlar, süresi işlemeye başlar.', 'During the siege the palace is protected for only <b>5 minutes</b> after changing hands and you get <b>' + KS.HAK + '</b> attacks on top of the daily ones. A guild already holding the palace starts the hour as the defender.') +
      li('Kuşatmada sarayı kimse tutmazsa hazine pazar gecesi elinde tutan gruba gider.', 'If nobody holds the palace during the siege, the treasury goes to the group holding it at Sunday midnight.') +
      '</ul><h4>' + kkL('Savunma', 'Defence') + '</h4><ul>' +
      li('Garnizonu sıfırlayan birliğin sağ kalan askerleri sarayda <b>konuşlanır</b> ve yeni garnizon onlar olur (sayıları, türleri, savaş güçleri); eve dönmezler. Saray <b>1 saat</b> dokunulmazdır.', 'The surviving soldiers of the squad that breaks the garrison are <b>stationed</b> in the palace and become the new garrison (their number, types and battle power); they do not go home. The palace is <b>protected for 1 hour</b>.') +
      li('Garnizon saatte %' + Math.round(REG * 100) + ' toparlanır.', 'The garrison recovers ' + Math.round(REG * 100) + '% an hour.') +
      li('Sarayı tutan loncanın üyeleri 🛡️ Takviye ile birlik gönderir: birlik yürür ve garnizonda konuşlanır. Her oyuncunun sarayda en çok <b>1 birliği</b> olabilir (sarayı alan birlik de sayılır); garnizonun büyüklüğü loncanın üye sayısına ve komutanlara bağlıdır.', 'Members of the holding guild send squads with 🛡️ Reinforce: the squad marches there and joins the garrison. Each player can have at most <b>1 squad</b> in the palace (the capturing squad counts); the garrison’s size depends on how many members the guild has and on their commanders.') +
      li('Konuşlu askerlerini ↩️ <b>Geri çağır</b> ile istediğin an eve yürütebilirsin: garnizonun ayakta kalan oranı kadarı eve yürür, garnizondan düşer. Garnizon 0’a inerse saray sizde kalır ama savunmasızdır.', 'You can ↩️ <b>Recall</b> your stationed soldiers at any time: as many as the garrison’s standing share march home and leave the garrison. If the garrison drops to 0 the palace stays yours but is undefended.') +
      li('Saray elden çıkarsa konuşlu askerler düşer (yaralı payı revire). Pazar gecesi saray hâlâ sizdeyse garnizonun ayakta kalan oranı kadarı eve döner.', 'If the palace falls, the stationed soldiers fall with it (the wounded share goes to the infirmary). If you still hold it at Sunday midnight, they come home in proportion to how much of the garrison is still standing.') +
      '</ul><h4>' + kkL('Ödüller', 'Rewards') + '</h4><ul>' +
      li('Ele geçirince: ' + kkEsc(odMetin(alOdul())) + ' (kuşatmada oyuncu başına bir kez).', 'On capture: ' + kkEsc(odMetin(alOdul())) + ' (once per player during a siege).') +
      li('Tutarken saatte ~<b>' + fmt(vergiSa()) + '</b> altın vergi (en çok 12 saat geriye birikir).', 'About <b>' + fmt(vergiSa()) + '</b> gold tax an hour while holding it (up to 12 hours accumulate).') +
      li('Haftalık hazine, kuşatmayı kazanan grubun her üyesine postayla: ' + kkEsc(odMetin(haftaOdul(false))) + '. Sarayı onlar adına en son alan oyuncuya fazladan taç. 2. ve 3. grup yarısını, kuşatmaya katılan herkes 1 kalıntı alır.', 'The weekly treasury goes by post to every member of the group that wins the siege: ' + kkEsc(odMetin(haftaOdul(false))) + '. The player who last took the palace for them gets an extra crown. 2nd and 3rd place get half, and everyone who takes part gets 1 relic.') +
      li('Tutan loncanın üyelerine savaş gücü +%5.', 'Members of the holding guild get +5% battle power.') +
      '</ul><h4>' + kkL('Haftalık döngü', 'Weekly cycle') + '</h4><ul>' +
      li('Her pazartesi saray yeniden muhafızlara geçer. Geçen hafta alındıysa muhafızlar %15 güçlenir, alınmadıysa %10 zayıflar (en az ' + fmt(NPC0) + ').', 'Every Monday the guards take the palace back. If it was taken last week the guards grow 15% stronger, otherwise 10% weaker (at least ' + fmt(NPC0) + ').') +
      li('Bu hafta ' + haftaSonu() + ' sonra biter.', 'This week ends in ' + haftaSonu() + '.') +
      '</ul>';
  };
  /* ---------- 17.179: lonca toplu saldırısının (ralli) hedefi olarak Saray ----------
     Ralli savaşı (ralli.js rlSavas) rastlantısızdır ve büyü kullanmaz. Düşman, toplanma açıldığı andaki garnizonun anlık
     görüntüsüdür: birlik karışımı × (garnizon × savunma çarpanı) asker (çarpanı askere katmak, can ve vuruşu birlikte büyütür).
     Havuzda ganimet yok; havuz saray kimliğini taşır {sk sahibi, sh hafta, dm çarpan}. Süre dolunca yalnız AÇAN oyuncunun cihazı
     sarayı günceller: zaferde (ve saray bu arada el değiştirmediyse) saray açanın grubuna geçer, garnizon = toplu ordu × 1,5;
     yenilgide düşen garnizon askeri garnizondan düşer. */
  function rlUygun(sus) {
    const d = C.d, t = function (m) { if (!sus) toast(m); return false; };
    if (!thAcik()) return t(kkL('Saraya İmparatorluk çağında saldırabilirsin', 'You can attack the palace from the Empire age'));
    if (!aktif()) return t(kkL('Saray şu an okunamıyor', 'The palace cannot be reached right now'));
    if (benimMi(d)) return t(kkL('Saray zaten sizin', 'The palace is already yours'));
    if (kalT(d) > simdi()) return t('🛡️ ' + kkL('Saray dokunulmaz: ' + sure(kalT(d) - simdi()), 'The palace is protected: ' + sure(kalT(d) - simdi())));
    return true;
  }
  function rlSarayE() {
    const d = C.d, mix = d.mix && Object.keys(d.mix).length ? d.mix : NPC_MIX, dm = Math.max(1, Math.min(4, +d.m || 1.3)), E = {};
    const mt = Object.keys(mix).reduce(function (a, k) { return a + (U[k] && HP[k] > 0 ? +mix[k] || 0 : 0); }, 0) || 1, n = Math.ceil(hpNow(d)) * dm;
    for (const k in mix) if (U[k] && HP[k] > 0 && mix[k] > 0) E[k] = Math.max(1, Math.round(n * mix[k] / mt));
    return E;
  }
  if (typeof RL_HEDEF !== 'undefined' && !RL_HEDEF.some(function (h) { return h.k === 'sry'; })) {
    RL_HEDEF.push({ k: 'sry', i: '👑', tr: 'Saray', en: 'Palace', gan: 0, rel: 0, cr: 0, sry: 1,
      get kat() { try { const P = Math.max(60, typeof kkOyuncuGuc === 'function' ? kkOyuncuGuc() : 0); return C.d ? rlGuc(rlSarayE(), null, null) / P : 0; } catch (e) { return 0; } } });
  }
  if (typeof rlDusman === 'function') { const o = rlDusman; window.rlDusman = rlDusman = function (h) { if (h && h.sry && C.d) return rlSarayE(); return o.apply(this, arguments); }; }
  if (typeof rlHavuz === 'function') { const o = rlHavuz; window.rlHavuz = rlHavuz = function (h) { if (h && h.sry) { const d = C.d || {}; return { sk: String(d.sah || ''), sh: +d.h || 0, dm: Math.max(1, Math.min(4, +d.m || 1.3)) }; } return o.apply(this, arguments); }; }
  if (typeof rlBaslat === 'function') { const o = rlBaslat; window.rlBaslat = rlBaslat = function () { if (_rlSec.hd === 'sry' && !rlUygun(false)) return; return o.apply(this, arguments); }; }
  if (typeof rlHtml === 'function') {
    const o = rlHtml;
    window.rlHtml = rlHtml = function () {
      const uy = (function () { try { return rlUygun(true); } catch (e) { return false; } })();
      if (!uy && _rlSec.hd === 'sry') _rlSec.hd = 'hay';
      let h = o.apply(this, arguments);
      if (!uy) return h.replace(/<button[^>]*data-rlh="sry"[^>]*>[\s\S]*?<\/button>/, '');
      if (_rlSec.hd === 'sry') h = h.replace(/(<small style="color:var\(--mute\)">)(Zaferde ganimet havuzu: |Loot pool on victory: )[^<]*(<\/small>)/, '$1👑 ' + kkL('Zaferde saray ' + (lonca() ? 'loncanın' : 'senin') + ' olur (garnizon: toplu ordu × ' + RL_CARP + '). Ganimet yok; savaş anındaki garnizona göre düşman ' + fmt(kkTot(rlSarayE())) + ' asker. Büyüler toplu saldırıda kullanılmaz.', 'On victory the palace becomes ' + (lonca() ? 'your guild’s' : 'yours') + ' (garrison: rally army × ' + RL_CARP + '). No loot; the enemy is the current garrison, ' + fmt(kkTot(rlSarayE())) + ' soldiers. Spells are not used in rallies.') + '$3');
      return h;
    };
  }
  async function rlSarayUygula(r) {
    const P = r.pool || {}, dm = Math.max(1, +P.dm || 1), def = { hd: r.hd, t0: r.t0, t1: r.t1, E: r.E, pool: r.pool, bas: r.basAd };
    const s = rlCoz(def, rlParcalar(r.id)), olen = Math.max(0, (kkTot(r.E) - kkTot(s.cap.B1)) / dm);
    const top = kkTot(s.cap.A0), mix = {}; for (const k in s.cap.A0) if (s.cap.A0[k] > 0) mix[k] = Math.max(1, Math.round(s.cap.A0[k] / Math.max(1, top) * 20));
    let son = null;
    try {
      const h = await tutamak(); if (!h) throw 0;
      const ref = h.db.collection(KOL).doc(BEL);
      son = await h.db.runTransaction(async function (tx) {
        const g = await tx.get(ref), x = g.exists ? ic(g.data()) : null, now = simdi();
        if (!x || x.h !== P.sh || String(x.sah || '') !== String(P.sk || '') || kalT(x) > now) return { degisti: 1 };
        if (s.win) {
          const mx = Math.min(1e6 * OX, Math.max(MINI, Math.round(s.top * RL_CARP))); // kuralın üst sınırı
          const y = Object.assign({}, x, { sah: benimKey(), ad: grupAd(), u: h.uid, ua: benAd(), son: KS.yaz(x, now), hp: mx, max: mx, th: now, ts: now, kal: now + (KS.acik(now) ? KS.KAL : KAL), mix: mix, m: 1.5, sl: { ad: benAd(), n: Math.round(olen), t: now } });
          tx.set(ref, dis(y)); return { al: 1, x: y };
        }
        const y = Object.assign({}, x, { hp: Math.max(1, Math.round(hpNow(x) - olen)), th: now, sl: { ad: benAd(), n: Math.round(olen), t: now } });
        tx.set(ref, dis(y)); return { x: y };
      });
    } catch (e) { r.sryH = (r.sryH || 0) + 1; return false; }
    r.sryOk = 1;
    if (son.x) { C.d = son.x; C.t = simdi(); }
    let m;
    if (son.degisti) m = kkL('Toplu saldırı bittiğinde saray el değiştirmiş ya da dokunulmazdı; sonuç saraya işlenmedi.', 'When the rally ended the palace had changed hands or was protected; the result did not count.');
    else if (son.al) {
      S.st.sry = (S.st.sry || 0) + 1; S.st.taht = (S.st.taht || 0) + 1;
      const od = alOdulAl();
      try { postaEkle('krallik', '👑 ' + kkL('Toplu saldırıyla saray sizin!', 'The rally took the palace!'), kkL('Toplu saldırı saray garnizonunu dağıttı; saray artık ' + (lonca() ? 'loncanın' : 'senin') + ', kral sensin. Yeni garnizon: ' + fmt(son.x.max) + ' asker (toplu ordu × ' + RL_CARP + '), ' + kalYazi() + ' dokunulmaz. ' + alYazi(od), 'The rally broke the palace garrison; the palace now belongs to ' + (lonca() ? 'your guild' : 'you') + ' and you are king. New garrison: ' + fmt(son.x.max) + ' (rally army × ' + RL_CARP + '), protected for ' + kalYazi() + '. ' + alYazi(od)), od ? { ik: '👑', od: od } : { ik: '👑' }); } catch (e) { }
      try { kkOlay('👑 ' + kkL('Saray senin!', 'The palace is yours!')); } catch (e) { }
      isle(); save(); ciz(); return true;
    } else m = kkL('Toplu saldırı saray garnizonundan ' + fmt(Math.round(olen)) + ' asker düşürdü; garnizonda ' + fmt(Math.ceil(hpNow(son.x))) + ' kaldı.', 'The rally felled ' + fmt(Math.round(olen)) + ' of the palace garrison; ' + fmt(Math.ceil(hpNow(son.x))) + ' remain.');
    try { postaEkle('savas', '👑 ' + kkL('Toplu saldırı: Saray', 'Rally: Palace'), m, { ik: '👑' }); } catch (e) { }
    save(); ciz(); return true;
  }
  if (typeof rlUygula === 'function') {
    const o = rlUygula;
    window.rlUygula = rlUygula = function (r) {
      const res = o.apply(this, arguments);
      try { if (r && r.hd === 'sry' && KS.acik(r.t1 + KS.fark())) sr().kat = hafta(); if (r && r.hd === 'sry' && r.bas === 1 && !r.sryOk) { if (!S.sryRl) S.sryRl = []; S.sryRl.push(r.id); rlSarayUygula(r).then(function (ok) { if (ok) { S.sryRl = (S.sryRl || []).filter(function (x) { return x !== r.id; }); save(); } }); } } catch (e) { console.error('saray ralli', e); }
      return res;
    };
  }
  // bağlantı yokken sonuçlanan saray rallisini sonra yeniden dene
  setInterval(function () {
    try { const L = S.sryRl; if (!L || !L.length || C.mesgul) return; const R = rl().b; L.slice().forEach(function (id) { const r = R[id]; if (!r || r.sryOk || (r.sryH || 0) > 20) { S.sryRl = S.sryRl.filter(function (x) { return x !== id; }); return; } rlSarayUygula(r).then(function (ok) { if (ok) { S.sryRl = (S.sryRl || []).filter(function (x) { return x !== id; }); save(); } }); }); } catch (e) { }
  }, 60000);

  window.kkSaray = { C: C, kusatmaIsle: kusatmaIsle, sonucYaz: sonucYaz, varis: varis, oku: oku, gonder: gonder, geriCagir: geriCagir, aktif: aktif, garnizon: garnizon, konKontrol: konKontrol };
})();
