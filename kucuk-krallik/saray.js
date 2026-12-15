/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* 17.156: Dünya haritasının merkezinde ortak Saray (Taht kalesinin ortak hâli)
   - Saray haritanın tam ortasında (WC:WC) durur; tek bir saray vardır ve herkes aynısını görür. Firestore: kk_saray/durum.
   - Her hafta (pazartesi) sarayı NPC garnizon tutar. Garnizonu sıfırlayan oyuncu sarayı loncası adına alır (loncası yoksa kendi adına).
     Lonca üyelerinin saldırıları aynı garnizondan düşer; böylece loncaca alınır.
   - Saray alınınca garnizon, alanın evdeki ordusunun 3 katı ve onun asker karışımı, onun savaş çarpanıyla olur; 1 saat dokunulmazdır.
     Öteki oyuncular bu savunma kaydına saldırır. Sarayı tutan loncanın üyeleri günde bir kez takviye gönderebilir (asker kaybı yok).
   - Garnizon saatte %2 toparlanır. Saldırı: İmparatorluk çağı, günde 3 hak, her biri 10 enerji, ordu %25 kayıpta geri çekilir.
   - Ödüller: alan oyuncuya ele geçirme ödülü; tutan loncanın üyelerine saatlik saray vergisi (altın); pazar gecesi elinde tutan
     loncanın üyelerine büyük haftalık ödül (posta). Alan oyuncu Taht kartındaki kraldır (güç +%5 ve unvanlar); öteki üyeler güç +%5.
   - Bulut okunamazsa (giriş yok, kural yok, kale hâlâ merkezde) eski kişisel Taht kalesi aynen çalışır.
   Durum: S.sry = {g:{d,n}, ty, vt, vb, al, ben}. */
(function () {
  const KOL = 'kk_saray', BEL = 'durum', HAK = 3, EN = 10, GERI = .25, REG = .02, KAL = 3600e3, NPC0 = 1500, MINI = 600, CARP = 3, BUYU = .5, RL_CARP = 1.5;
  const NPC_MIX = { inf: 4, spear: 3, arch: 3, cav: 2, cat: 1 };
  const C = { d: null, t: 0, ok: 0, uid: '', mesgul: false, hata: 0, tk: null };

  function hafta() { return typeof thHafta === 'function' ? thHafta() : Math.floor((Date.now() / 864e5 + 3) / 7); }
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
    h += '<button class="sm' + (sec === 'h' ? '' : ' g') + '" data-srb="h">' + kkL('Tüm ordu', 'Whole army') + ' · ' + fmt(kkTot(evOrdu())) + '</button>';
    return '<div style="margin:6px 0 0;display:flex;flex-wrap:wrap;gap:4px;align-items:center"><small style="color:var(--mute)">' + kkL('Saldıran:', 'Attack with:') + '</small>' + h + '</div>';
  }
  function evOrdu() { const A = {}; for (const k in U) { const n = Math.floor(S.ar[k] || 0); if (n > 0) A[k] = n; } return A; }
  function lonca() { return (typeof kAyar !== 'undefined' && kAyar.lonca) || ''; }
  function benimKey() { const l = lonca(); return l ? 'L:' + l : (C.uid ? 'U:' + C.uid : ''); }
  function grupAd() { if (lonca()) return String((S.lh && S.lh.ad) || lonca()).slice(0, 24); return benAd(); }
  function benAd() { try { return String(benimAd('')).slice(0, 24); } catch (e) { return 'Lord'; } }
  function merkezde() { try { const k = KXY(); return Math.hypot(k[0] - WC, k[1] - WC) < 4; } catch (e) { return true; } }
  // saray modu: bulut okunabildi ve kalemiz merkezde değil (ortak harita etkin)
  function aktif() { return !!(C.ok && C.d && C.d.h === hafta() && !merkezde()); }
  function hpNow(d) { if (!d) return 0; const sa = Math.max(0, (Date.now() - (+d.th || Date.now())) / 3600e3); return Math.min(d.max, (+d.hp || 0) + d.max * REG * sa); }
  function benimMi(d) { d = d || C.d; return !!(d && d.sah && d.sah === benimKey()); }
  function kralMi(d) { d = d || C.d; return benimMi(d) && d.u === C.uid; }
  function sahAd(d) { d = d || C.d; return d && d.sah ? String(d.ad || 'Lord') : kkL('Saray muhafızları', 'Palace guards'); }
  function vergiSa() { return typeof kkOdul === 'function' ? kkOdul('g', 150, 8) : 150; }
  function haftaOdul(kral) {
    const od = { g: typeof kkOdul === 'function' ? kkOdul('g', 5000, 480) : 5000, rel: 3, cr: kral ? 3 : 2 };
    const r = typeof kkOdul === 'function' ? kkOdul('res', 3000, 240) : 3000; od.w = r; od.s = r; od.f = r;
    return od;
  }
  function alOdul() { return { g: typeof kkOdul === 'function' ? kkOdul('g', 1000, 60) : 1000, rel: 1 }; }
  function odMetin(od) { try { return postaOdMetin({ od: od }); } catch (e) { return ''; } }
  function sure(ms) { try { return kkSure(ms); } catch (e) { return Math.round(ms / 6e4) + ' dk'; } }
  function haftaSonu() { try { return etkSure(Math.max(0, (etkBitis() - Date.now()) / 1000)); } catch (e) { return ''; } }

  /* ---------- bulut ---------- */
  async function tutamak() { if (typeof bulut !== 'function') return null; const h = await kkSureli(bulut(), 12000); if (h) C.uid = h.uid; return h; }
  function yeniHafta(x, H) {
    const nmax = x ? Math.max(NPC0, Math.min(60000, Math.round((+x.nmax || NPC0) * (x.sah ? 1.15 : .9)))) : NPC0;
    return { h: H, sah: '', ad: '', u: '', ua: '', hp: nmax, max: nmax, nmax: nmax, th: Date.now(), ts: Date.now(), kal: 0, mix: NPC_MIX, m: 1.3, sl: null,
      son: x && x.sah ? { h: x.h, sah: x.sah, ad: String(x.ad || ''), u: x.u || '', ua: String(x.ua || '') } : (x && x.son) || null };
  }
  async function oku(zorla) {
    if (C.mesgul) return; if (!zorla && Date.now() - C.t < (window.mapOpen ? 90e3 : 5 * 6e4)) return;
    C.mesgul = true;
    try {
      const h = await tutamak(); if (!h) { C.ok = 0; C.t = Date.now(); return; }
      const ref = h.db.collection(KOL).doc(BEL), H = hafta();
      let snap = await kkSureli(ref.get(), 12000), d = snap.exists ? snap.data() : null;
      if (d && d.son && d.son.h != null) odulKontrol(d.son);
      if (d && d.h !== H && d.sah) odulKontrol({ h: d.h, sah: d.sah, u: d.u });
      if (!d || d.h !== H) {
        d = await h.db.runTransaction(async function (tx) {
          const s = await tx.get(ref), x = s.exists ? s.data() : null;
          if (x && x.h === H) return x;
          const y = yeniHafta(x, H); tx.set(ref, y); return y;
        });
      }
      C.d = d; C.ok = 1; C.hata = 0; C.t = Date.now();
      isle();
    } catch (e) { C.hata = 1; C.t = Date.now(); if (e && e.code === 'permission-denied') C.ok = 0; }
    finally { C.mesgul = false; ciz(); }
  }
  // haftalık ödül: o hafta sarayı elinde tutan grubun her üyesine bir kez
  function odulKontrol(son) {
    const R = sr(); if (!son || son.h == null || !son.sah) return;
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
    const d = C.d, R = sr(), now = Date.now(); if (!d || merkezde()) return;
    const ben = benimMi(d);
    if (!R.vk || R.vk !== d.h) { R.vk = d.h; R.vb = 0; }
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
    // Taht kartındaki kral: sarayı alan oyuncu. Kişisel (eski) krallık varsa hafta bitene dek korunur.
    try {
      const T = th();
      if (kralMi(d)) { T.kral = 1; T.sryK = 1; T.hp = 0; }
      else if (T.sryK) { T.kral = 0; T.sryK = 0; }
    } catch (e) { }
    save();
  }

  /* ---------- saldırı ---------- */
  async function saldir() {
    if (!thAcik()) return toast(kkL('Saraya İmparatorluk çağında saldırabilirsin', 'You can attack the palace from the Empire age'));
    if (C.mesgul) return;
    await oku(true);
    const d = C.d; if (!aktif()) return toast(kkL('Saray şu an okunamıyor (bağlantı yok)', 'The palace cannot be reached right now (offline)'));
    if (benimMi(d)) return toast(kkL('Saray zaten sizin', 'The palace is already yours'));
    if ((+d.kal || 0) > Date.now()) return toast('🛡️ ' + kkL('Saray yeni el değiştirdi: ' + sure(d.kal - Date.now()) + ' dokunulmaz', 'The palace just changed hands: protected for ' + sure(d.kal - Date.now())));
    if (gun().n >= HAK) return toast(kkL('Bugünkü 3 saldırı hakkını kullandın', 'You used today’s 3 attacks'));
    const ev = evOrdu(), tk = secTk(), A = saldiriOrdu(tk);
    if (kkTot(A) < 1) return toast(tk === 'h' ? kkL('Evde asker yok', 'No soldiers at home') : kkL('Birliğin askerleri evde değil', 'The squad’s troops are not home'));
    try { if (typeof enDurum === 'function' && enDurum().v < EN) return enHarca(EN); } catch (e) { }
    const hp0 = hpNow(d), mix = d.mix && Object.keys(d.mix).length ? d.mix : NPC_MIX, mt = Object.keys(mix).reduce(function (s, k) { return s + (U[k] ? +mix[k] || 0 : 0); }, 0) || 1;
    const n = Math.max(10, Math.min(Math.ceil(hp0), Math.round(kkTot(A) * 1.3))), B = {};
    for (const k in mix) if (U[k] && mix[k] > 0) B[k] = Math.max(1, Math.round(n * mix[k] / mt));
    const r0 = typeof kkRap0 === 'function' ? kkRap0() : null, dm = Math.max(1, Math.min(4, +d.m || 1.3));
    const oA = mA, oB = mB, oHA = hA, oHB = hB, eski = window.kkCap; window.kkCap = {}; let a, b, c, benM = 1;
    try {
      const cm = typeof savCarpan === 'function' ? savCarpan() : komMul();
      mA = (1 + kkEgitBon(S.lv.tatk)) * (1 + vb()) * cm; hA = (1 + kkEgitBon(S.lv.tdef)) * (1 + vb()) * cm; benM = mA; mB = hB = dm; window._kkBuyuCarp = BUYU;
      const fr = fight(Object.assign({}, A), Object.assign({}, B), {}); a = fr[0]; b = fr[1];
    } finally { mA = oA; mB = oB; hA = oHA; hB = oHB; c = window.kkCap; window.kkCap = eski; window._kkBuyuCarp = 0; }
    const at = kkTot(A), lf = at > 0 ? Math.max(0, at - kkTot(a)) / at : 0, olc = lf > GERI ? GERI / lf : 1;
    if (olc < 1) { for (const k in A) a[k] = A[k] - (A[k] - (a[k] || 0)) * olc; for (const k in B) b[k] = B[k] - (B[k] - (b[k] || 0)) * olc; if (c && c.A1) { c.A1 = Object.assign({}, a); c.B1 = Object.assign({}, b); } }
    const olen = Math.max(0, kkTot(B) - kkTot(b));
    // bulutta garnizondan düş; saray bu arada el değiştirdiyse hiçbir şey uygulanmaz
    const evTop = kkTot(ev), evMix = {}; for (const k in ev) evMix[k] = Math.max(1, Math.round(ev[k] / evTop * 20));
    let sonuc = null; C.mesgul = true;
    try {
      const h = await tutamak(); if (!h) throw 0;
      const ref = h.db.collection(KOL).doc(BEL);
      sonuc = await h.db.runTransaction(async function (tx) {
        const s = await tx.get(ref), x = s.exists ? s.data() : null;
        if (!x || x.h !== d.h || x.sah !== d.sah || (+x.kal || 0) > Date.now()) return { degisti: 1, x: x };
        const kalan = hpNow(x) - olen, now = Date.now();
        if (kalan < 1) {
          const mx = Math.max(MINI, Math.round(evTop * CARP));
          const y = Object.assign({}, x, { sah: benimKey(), ad: grupAd(), u: h.uid, ua: benAd(), hp: mx, max: mx, th: now, ts: now, kal: now + KAL, mix: evMix, m: Math.round(Math.max(1, Math.min(4, benM)) * 100) / 100, sl: { ad: benAd(), n: Math.round(olen), t: now } });
          tx.set(ref, y); return { al: 1, x: y };
        }
        const y = Object.assign({}, x, { hp: Math.round(kalan), th: now, sl: { ad: benAd(), n: Math.round(olen), t: now } });
        tx.set(ref, y); return { x: y };
      });
    } catch (e) { toast(kkL('Saldırı gönderilemedi (bağlantı yok)', 'The attack could not be sent (offline)')); return; }
    finally { C.mesgul = false; }
    if (sonuc.x) { C.d = sonuc.x; C.t = Date.now(); }
    if (sonuc.degisti) { ciz(); return toast(kkL('Saray bu sırada el değiştirdi; kartı yenileyip yeniden dene', 'The palace changed hands meanwhile; try again')); }
    if (typeof enHarca === 'function' && !enHarca(EN)) { /* enerji yukarıda denetlendi */ }
    let dd = 0;
    for (const k in A) { const nn = A[k], m = a[k] >= .5 ? Math.round(a[k]) : 0; if (nn > m) { const ls = nn - m, wd = Math.floor(ls * Math.max(.75, woundFrac())); dd += ls - wd; if (wd > 0) { if (!S.revir) S.revir = {}; S.revir[k] = (S.revir[k] || 0) + wd; } } S.ar[k] = (S.ar[k] || 0) - nn + m; }
    S.st.dead = (S.st.dead || 0) + dd; S.val = (S.val || 0) + dd; S.st.kill = (S.st.kill || 0) + Math.round(olen); gun().n++;
    if (c && c.A0) try { kkSavasBitti(null, c, '👑 ' + kkL('Saray', 'Palace') + ' · ' + sahAd(d), { r0: r0, yer: 'taht' }); } catch (e) { console.error('saray', e); }
    if (sonuc.al) {
      S.st.sry = (S.st.sry || 0) + 1; S.st.taht = (S.st.taht || 0) + 1;
      const od = alOdul();
      try { postaEkle('krallik', '👑 ' + kkL('Saray senin!', 'The palace is yours!'), kkL('Dünya haritasının ortasındaki sarayın garnizonunu dağıttın; saray artık ' + (lonca() ? 'loncanın' : 'senin') + '. Kralsın: savaş gücü +%5, Taht kartından unvan seç. Saray 1 saat dokunulmaz; sonra öteki loncalar senin bıraktığın garnizona (evdeki ordunun ' + CARP + ' katı) saldırabilir. Pazar gecesi elinizdeyse herkes haftalık saray hazinesini alır. Ele geçirme ödülü: ' + odMetin(od) + '.', 'You broke the garrison of the palace at the centre of the world map; it now belongs to ' + (lonca() ? 'your guild' : 'you') + '. You are king: +5% battle power, pick a title on the Throne card. The palace is protected for 1 hour; then other guilds can attack the garrison you left (' + CARP + '× your home army). Hold it at Sunday midnight and everyone gets the weekly palace treasury. Capture reward: ' + odMetin(od) + '.'), { ik: '👑', od: od }); } catch (e) { }
      try { kkOlay('👑 ' + kkL('Saray senin!', 'The palace is yours!')); } catch (e) { }
      isle();
    }
    toast('👑 ' + kkL('Saray garnizonundan ' + fmt(Math.round(olen)) + ' asker düştü', fmt(Math.round(olen)) + ' of the palace garrison fell') + (sonuc.al ? kkL(' · saray senin!', ' · the palace is yours!') : ''));
    save(); render(); ciz();
  }
  async function takviye() {
    if (C.mesgul) return; const R = sr(), d0 = new Date().toDateString();
    if (R.ty === d0) return toast(kkL('Bugün takviye gönderdin', 'You already reinforced today'));
    const ev = evOrdu(), n = Math.round(kkTot(ev) * .5); if (n < 1) return toast(kkL('Evde asker yok', 'No soldiers at home'));
    try { if (typeof enDurum === 'function' && enDurum().v < EN) return enHarca(EN); } catch (e) { }
    C.mesgul = true; let x = null;
    try {
      const h = await tutamak(); if (!h) throw 0;
      const ref = h.db.collection(KOL).doc(BEL), key = benimKey();
      x = await h.db.runTransaction(async function (tx) {
        const s = await tx.get(ref), y = s.exists ? s.data() : null;
        if (!y || y.h !== hafta() || y.sah !== key) return null;
        const now = Date.now(), mx = Math.min(500000, (+y.max || 0) + n), z = Object.assign({}, y, { hp: Math.min(mx, Math.round(hpNow(y)) + n), max: mx, th: now });
        tx.set(ref, z); return z;
      });
    } catch (e) { toast(kkL('Takviye gönderilemedi (bağlantı yok)', 'Could not reinforce (offline)')); return; }
    finally { C.mesgul = false; }
    if (!x) { oku(true); return toast(kkL('Saray artık sizde değil', 'The palace is no longer yours')); }
    if (typeof enHarca === 'function') enHarca(EN);
    C.d = x; C.t = Date.now(); R.ty = d0; save(); ciz(); render();
    toast('🛡️ ' + kkL('Garnizona ' + fmt(n) + ' asker gücünde takviye', 'Garrison reinforced by ' + fmt(n)));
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
    const kal = (+d.kal || 0) - Date.now();
    let s = '<p class="eff" style="margin:4px 0 6px"><small>' + kkL('Garnizon ' + fmt(Math.ceil(hpNow(d))) + ' / ' + fmt(d.max) + ' · saatte %2 toparlanır · hafta ' + haftaSonu() + ' sonra biter', 'Garrison ' + fmt(Math.ceil(hpNow(d))) + ' / ' + fmt(d.max) + ' · recovers 2% an hour · week ends in ' + haftaSonu());
    if (kal > 0) s += '<br>🛡️ ' + kkL('Dokunulmaz: ' + sure(kal), 'Protected: ' + sure(kal));
    if (d.sl && d.sl.t && Date.now() - d.sl.t < 6 * 3600e3) s += '<br>⚔️ ' + kkL('Son saldırı: ' + kkEsc(String(d.sl.ad || 'Lord')) + ' · ' + fmt(d.sl.n || 0) + ' asker düşürdü', 'Last attack: ' + kkEsc(String(d.sl.ad || 'Lord')) + ' · felled ' + fmt(d.sl.n || 0));
    return s + '</small></p>';
  }
  function odulSatir() { return '<p class="eff" style="margin:6px 0 0"><small>🏆 ' + kkL('Pazar gecesi sarayı elinde tutan grubun her üyesine: ', 'Everyone in the group holding the palace at Sunday midnight gets: ') + kkEsc(odMetin(haftaOdul(false))) + ' · ' + kkL('tutarken saatte ~' + fmt(vergiSa()) + ' altın vergi.', 'about ' + fmt(vergiSa()) + ' gold tax an hour while holding it.') + '</small></p>'; }
  function sarayHtml(eskiH) {
    const d = C.d, R = sr();
    if (kralMi(d)) {
      let h = eskiH();
      h = h.replace('<h3>' + kartIk('taht', '👑') + ' ' + kkL('Taht kalesi', 'Throne Keep') + '</h3>', '<h3>' + kartIk('saray', '👑') + ' ' + kkL('Saray', 'Palace') + '</h3>');
      return h + bar(d) + bilgi(d) + vergiYaz(R) + takviyeHtml(R) + odulSatir() + haritaDug();
    }
    let h = '<div class="top"><h3>' + kartIk('saray', '👑') + ' ' + kkL('Saray', 'Palace') + '</h3><span class="lv">' + (benimMi(d) ? kkL('Elinde: ', 'Held by: ') + kkEsc(sahAd(d)) + ' ✅' : kkL('Elinde: ', 'Held by: ') + kkEsc(sahAd(d))) + '</span></div>';
    h += '<p class="eff" style="margin:0">' + kkL('Dünya haritasının tam ortasındaki saray. Garnizonunu sıfırlayan, sarayı loncası adına alır ve kral olur; diğer loncalar sonra onun bıraktığı garnizona saldırır.', 'The palace at the very centre of the world map. Whoever breaks its garrison takes it for their guild and becomes king; other guilds then attack the garrison left behind.') + '</p>';
    h += bar(d) + bilgi(d);
    if (benimMi(d)) {
      h += '<p class="eff" style="margin:0 0 6px">✅ ' + kkL('Saray ' + (lonca() ? 'loncanın' : 'senin') + ' elinde (alan: ' + kkEsc(String(d.ua || 'Lord')) + '). Savaş gücü +%5.', 'The palace is held by ' + (lonca() ? 'your guild' : 'you') + ' (taken by ' + kkEsc(String(d.ua || 'Lord')) + '). +5% battle power.') + '</p>' + vergiYaz(R) + takviyeHtml(R);
    } else if (!thAcik()) {
      h += '<p class="eff" style="margin:0">🔒 ' + kkL('Saraya İmparatorluk çağında saldırabilirsin.', 'You can attack the palace from the Empire age.') + '</p>';
    } else {
      const hak = Math.max(0, HAK - gun().n), dis = hak < 1 || kkTot(saldiriOrdu(secTk())) < 1 || (+d.kal || 0) > Date.now() || C.mesgul;
      h += '<div class="foot" style="gap:6px;align-items:center"><small style="color:var(--mute)">' + kkL('Bugün ' + hak + '/' + HAK + ' · ⚡ ' + EN, hak + '/' + HAK + ' today · ⚡ ' + EN) + '</small><span class="btns" style="gap:6px"><button class="sm" data-srs="1"' + (dis ? ' disabled' : '') + '>⚔️ ' + kkL('Kuşat', 'Besiege') + '</button></span></div>' + birlikSecHtml();
      h += '<p class="eff" style="margin:6px 0 0"><small>' + kkL('Ordun %25 kayıpta geri çekilir, düşenlerin en az %75’i revire gider. Lonca arkadaşlarının saldırıları da aynı garnizondan düşer; Lonca sekmesindeki toplu saldırıyla birlikte de kuşatabilirsiniz. Savaş büyüleri, büyücülerin alan büyüsü ve mistik komutan büyüleri sarayda yarım etkiyle çalışır.', 'Your army retreats at 25% losses; at least 75% of the fallen go to the infirmary. Your guildmates’ attacks wear down the same garrison, and you can besiege it together with a rally from the Guild tab. Battle spells, mages’ area spell and mystic commander spells work at half strength at the palace.') + '</small></p>';
    }
    h += odulSatir() + haritaDug();
    try { const T = S.taht; if (T && T.alUnv && TH_UNV[T.alUnv.t]) h += '<p class="eff" style="margin:8px 0 0">' + TH_UNV[T.alUnv.t].i + ' ' + kkL('Kral ' + kkEsc(T.alUnv.ad) + ' sana ' + TH_UNV[T.alUnv.t].n[0] + ' unvanını verdi: ' + TH_UNV[T.alUnv.t].d[0], 'King ' + kkEsc(T.alUnv.ad) + ' made you ' + TH_UNV[T.alUnv.t].n[1] + ': ' + TH_UNV[T.alUnv.t].d[1]) + '</p>'; } catch (e) { }
    return h;
  }
  function vergiYaz(R) { return R.vb ? '<p class="eff" style="margin:0 0 6px"><small>💰 ' + kkL('Bu hafta saray vergisinden ' + fmt(R.vb) + ' altın aldın.', 'You collected ' + fmt(R.vb) + ' gold of palace tax this week.') + '</small></p>' : ''; }
  function takviyeHtml(R) {
    const bugun = R.ty === new Date().toDateString(), n = Math.round(kkTot(evOrdu()) * .5);
    return '<div class="foot" style="gap:6px;align-items:center"><small style="color:var(--mute)">' + kkL('Takviye: evdeki ordunun yarısı kadar garnizon (asker kaybetmezsin) · günde 1 · ⚡ ' + EN, 'Reinforce: garrison equal to half your home army (no soldiers lost) · once a day · ⚡ ' + EN) + '</small><span class="btns"><button class="sm" data-srt="1"' + (bugun || n < 1 || C.mesgul ? ' disabled' : '') + '>🛡️ ' + (bugun ? kkL('Gönderildi', 'Sent') : kkL('Takviye +', 'Reinforce +') + fmt(n)) + '</button></span></div>';
  }
  function haritaDug() { return '<div class="foot" style="margin-top:6px"><button class="sm g" data-srh="1">🗺️ ' + kkL('Haritada göster', 'Show on map') + '</button></div>'; }

  if (typeof thHtml === 'function') {
    const eskiH = thHtml;
    window.thHtml = thHtml = function () { try { if (aktif()) return sarayHtml(eskiH); } catch (e) { console.error('saray kart', e); } return eskiH.apply(this, arguments); };
  }
  if (typeof thSaldir === 'function') {
    const eskiS = thSaldir;
    window.thSaldir = thSaldir = function (oran) { if (aktif()) return saldir(); return eskiS.apply(this, arguments); };
  }
  function ciz() { try { if (typeof thCiz === 'function') thCiz(true); } catch (e) { } try { const el = $('kmselBig'); if (el) el._h = ''; } catch (e) { } }

  /* ---------- harita ---------- */
  const IMG = new Image(); IMG.src = 'kucuk-krallik/bina/kale-altin.webp';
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
          if ((+d.kal || 0) > Date.now()) { c.font = '16px system-ui,"Apple Color Emoji","Segoe UI Emoji",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('🛡️', x - s * .32, y - s * .5); }
          const bw = 110, by = y + 16; c.fillStyle = 'rgba(30,22,12,.8)'; c.fillRect(x - bw / 2 - 2, by - 2, bw + 4, 11); c.fillStyle = '#c9a227'; c.fillRect(x - bw / 2, by, bw * Math.max(0, Math.min(1, hpNow(d) / d.max)), 7);
          c.restore();
          if (wcam.z > .35) wLabel(c, x, by + 13, '👑 ' + kkL('Saray', 'Palace') + ' · ' + sahAd(d), kkL('garnizon ', 'garrison ') + fmt(Math.ceil(hpNow(d))), true);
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
      const d = C.d; let btn = '';
      if (benimMi(d)) btn = '<button data-srt="1"' + (sr().ty === new Date().toDateString() || C.mesgul ? ' disabled' : '') + '>🛡️ ' + kkL('Takviye', 'Reinforce') + '</button>';
      else if (!thAcik()) btn = '<small style="color:var(--mute)">🔒 ' + kkL('İmparatorluk çağı', 'Empire age') + '</small>';
      let sec = '';
      if (!benimMi(d) && thAcik()) { sec = birlikSecHtml(); const dis = gun().n >= HAK || (+d.kal || 0) > Date.now() || C.mesgul || kkTot(saldiriOrdu(secTk())) < 1; btn = '<button data-srs="1"' + (dis ? ' disabled' : '') + '>⚔️ ' + kkL('Kuşat', 'Besiege') + ' (' + Math.max(0, HAK - gun().n) + '/' + HAK + ')</button>'; }
      return '<article class="card"><div class="top"><h3>' + kartIk('saray', '👑') + ' ' + kkL('Saray', 'Palace') + '</h3><span class="lv">' + kkEsc(sahAd(d)) + '</span></div>' + bar(d) + bilgi(d) + // 17.158: ödül ve kurallar ⓘ penceresinde (kartbilgi.js)
        '<div class="foot" style="gap:8px;align-items:center"><small style="color:var(--mute)">' + (typeof hrKonumYazi === 'function' ? hrKonumYazi(WC, WC) : WC + ':' + WC) + '</small><span class="btns" style="gap:6px">' + btn + '</span></div>' + sec + '</article>';
    };
  }
  if (typeof mapAc === 'function') { const eskiA = mapAc; mapAc = function () { const r = eskiA.apply(this, arguments); oku(); return r; }; }
  document.addEventListener('click', function (e) {
    const b = e.target && e.target.closest ? e.target.closest('[data-srs],[data-srt],[data-srh],[data-srb]') : null; if (!b || b.disabled) return;
    e.preventDefault(); e.stopPropagation();
    if (b.dataset.srb) { C.tk = b.dataset.srb === 'h' ? 'h' : +b.dataset.srb; try { sfx('tap'); } catch (x) { } ciz(); try { render(); } catch (x) { } return; }
    if (b.dataset.srs) return saldir().then(function () { try { const el = $('kmselBig'); if (el) el._h = ''; render(); } catch (x) { } });
    if (b.dataset.srt) return takviye().then(function () { try { const el = $('kmselBig'); if (el) el._h = ''; render(); } catch (x) { } });
    if (b.dataset.srh) { try { mapAc(); setTimeout(function () { try { wcam.z = Math.min(Math.max(wcam.z, .7), 1); window.selKind = 'saray'; wPanTo(WC, WC); render(); } catch (x) { } }, 350); } catch (x) { } }
  }, true);

  sarBuf();
  setTimeout(function () { sarBuf(); oku(true); }, 7000);
  setInterval(function () { try { if (!document.hidden) oku(!!window.mapOpen && Date.now() - C.t > 60e3); } catch (e) { } }, 30000);
  setInterval(function () { try { if (C.d && !document.hidden) { isle(); ciz(); } } catch (e) { } }, 5 * 6e4);
  // 17.158: harita kartındaki ⓘ penceresi için ayrıntılı kurallar
  window.kkSarayBilgi = function () {
    const li = function (a, b) { return '<li>' + kkL(a, b) + '</li>'; };
    return '<p class="eff" style="margin:0 0 8px">' + kkL('Haritanın tam ortasındaki tek ortak saray. Herkes aynı sarayı görür; elinde tutan lonca bütün hafta ödül toplar.', 'The single shared palace in the very centre of the map. Everyone sees the same palace; the guild holding it collects rewards all week.') + '</p>' +
      '<h4>' + kkL('Nasıl alınır?', 'How to take it') + '</h4><ul>' +
      li('Saldırmak için <b>İmparatorluk çağı</b> gerekir. Günde <b>' + HAK + '</b> saldırı hakkın var, her biri <b>' + EN + ' enerji</b>.', 'Attacking needs the <b>Empire age</b>. You get <b>' + HAK + '</b> attacks a day, <b>' + EN + ' energy</b> each.') +
      li('Ordun %' + Math.round(GERI * 100) + ' kayıp verince geri çekilir; garnizondan düşürdüğün asker kalıcıdır.', 'Your army withdraws after ' + Math.round(GERI * 100) + '% losses; the guards you fell stay fallen.') +
      li('Garnizonu sıfırlayan oyuncu sarayı loncası adına alır (loncası yoksa kendi adına). Lonca üyelerinin saldırıları aynı garnizondan düşer.', 'Whoever empties the garrison takes the palace for their guild (or for themselves without one). Guild members’ attacks all wear down the same garrison.') +
      li('“Saldıran” satırından hangi birliğinle (Birlik I–VI) ya da tüm evdeki ordunla saldıracağını seçersin; garnizondan gönderdiğin askerin 1,3 katına kadar bölük karşına çıkar.', 'Use the “Attack with” row to pick a squad (Squad I–VI) or your whole home army; up to 1.3× the soldiers you send come out of the garrison to meet you.') +
      '</ul><h4>' + kkL('Savunma', 'Defence') + '</h4><ul>' +
      li('Saray alınınca garnizon, alanın evdeki ordusunun ' + CARP + ' katı olur (en az ' + fmt(MINI) + '), onun asker karışımı ve savaş çarpanıyla. <b>1 saat</b> dokunulmazdır.', 'Once taken, the garrison becomes ' + CARP + '× the taker’s home army (at least ' + fmt(MINI) + '), with their unit mix and battle multiplier. It is <b>protected for 1 hour</b>.') +
      li('Garnizon saatte %' + Math.round(REG * 100) + ' toparlanır.', 'The garrison recovers ' + Math.round(REG * 100) + '% an hour.') +
      li('Sarayı tutan loncanın her üyesi günde bir kez 🛡️ Takviye gönderebilir: evdeki ordunun yarısı kadar garnizon eklenir, asker kaybetmezsin.', 'Every member of the holding guild can 🛡️ Reinforce once a day: half of your home army is added to the garrison, and you lose no soldiers.') +
      '</ul><h4>' + kkL('Ödüller', 'Rewards') + '</h4><ul>' +
      li('Ele geçirince: ' + kkEsc(odMetin(alOdul())) + '.', 'On capture: ' + kkEsc(odMetin(alOdul())) + '.') +
      li('Tutarken saatte ~<b>' + fmt(vergiSa()) + '</b> altın vergi (en çok 12 saat geriye birikir).', 'About <b>' + fmt(vergiSa()) + '</b> gold tax an hour while holding it (up to 12 hours accumulate).') +
      li('Pazar gecesi sarayı elinde tutan grubun her üyesine postayla: ' + kkEsc(odMetin(haftaOdul(false))) + '. Sarayı alan oyuncu kral olur ve fazladan taç alır.', 'At Sunday midnight every member of the holding group gets by post: ' + kkEsc(odMetin(haftaOdul(false))) + '. The player who took it becomes king and gets an extra crown.') +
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
    if ((+d.kal || 0) > Date.now()) return t('🛡️ ' + kkL('Saray dokunulmaz: ' + sure(d.kal - Date.now()), 'The palace is protected: ' + sure(d.kal - Date.now())));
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
        const g = await tx.get(ref), x = g.exists ? g.data() : null, now = Date.now();
        if (!x || x.h !== P.sh || String(x.sah || '') !== String(P.sk || '') || (+x.kal || 0) > now) return { degisti: 1 };
        if (s.win) {
          const mx = Math.max(MINI, Math.round(s.top * RL_CARP));
          const y = Object.assign({}, x, { sah: benimKey(), ad: grupAd(), u: h.uid, ua: benAd(), hp: mx, max: mx, th: now, ts: now, kal: now + KAL, mix: mix, m: 1.5, sl: { ad: benAd(), n: Math.round(olen), t: now } });
          tx.set(ref, y); return { al: 1, x: y };
        }
        const y = Object.assign({}, x, { hp: Math.max(1, Math.round(hpNow(x) - olen)), th: now, sl: { ad: benAd(), n: Math.round(olen), t: now } });
        tx.set(ref, y); return { x: y };
      });
    } catch (e) { r.sryH = (r.sryH || 0) + 1; return false; }
    r.sryOk = 1;
    if (son.x) { C.d = son.x; C.t = Date.now(); }
    let m;
    if (son.degisti) m = kkL('Toplu saldırı bittiğinde saray el değiştirmiş ya da dokunulmazdı; sonuç saraya işlenmedi.', 'When the rally ended the palace had changed hands or was protected; the result did not count.');
    else if (son.al) {
      S.st.sry = (S.st.sry || 0) + 1; S.st.taht = (S.st.taht || 0) + 1;
      const od = alOdul();
      try { postaEkle('krallik', '👑 ' + kkL('Toplu saldırıyla saray sizin!', 'The rally took the palace!'), kkL('Toplu saldırı saray garnizonunu dağıttı; saray artık ' + (lonca() ? 'loncanın' : 'senin') + ', kral sensin. Yeni garnizon: ' + fmt(son.x.max) + ' asker (toplu ordu × ' + RL_CARP + '), 1 saat dokunulmaz. Ele geçirme ödülü: ' + odMetin(od) + '.', 'The rally broke the palace garrison; the palace now belongs to ' + (lonca() ? 'your guild' : 'you') + ' and you are king. New garrison: ' + fmt(son.x.max) + ' (rally army × ' + RL_CARP + '), protected for 1 hour. Capture reward: ' + odMetin(od) + '.'), { ik: '👑', od: od }); } catch (e) { }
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
      try { if (r && r.hd === 'sry' && r.bas === 1 && !r.sryOk) { if (!S.sryRl) S.sryRl = []; S.sryRl.push(r.id); rlSarayUygula(r).then(function (ok) { if (ok) { S.sryRl = (S.sryRl || []).filter(function (x) { return x !== r.id; }); save(); } }); } } catch (e) { console.error('saray ralli', e); }
      return res;
    };
  }
  // bağlantı yokken sonuçlanan saray rallisini sonra yeniden dene
  setInterval(function () {
    try { const L = S.sryRl; if (!L || !L.length || C.mesgul) return; const R = rl().b; L.slice().forEach(function (id) { const r = R[id]; if (!r || r.sryOk || (r.sryH || 0) > 20) { S.sryRl = S.sryRl.filter(function (x) { return x !== id; }); return; } rlSarayUygula(r).then(function (ok) { if (ok) { S.sryRl = (S.sryRl || []).filter(function (x) { return x !== id; }); save(); } }); }); } catch (e) { }
  }, 60000);

  window.kkSaray = { C: C, oku: oku, saldir: saldir, takviye: takviye, aktif: aktif };
})();
