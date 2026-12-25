/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* 17.157: Oyuncular arası casus ve gerçek saldırı (sunucusuz)
   · Savunma özeti: krallık kaydına (kingdoms/{uid}.pv) kaynak, sur, gözcü kulesi, savaş çarpanları, kalkan ve yeni oyuncu koruması yazılır.
     Kural bu alanı kabul etmezse (permission-denied) hiç yazılmaz, oyun eskisi gibi sürer.
   · Casus: haritada oyuncu kalesinin kartından. Gözcü kulesi gerekir, bedel altın, yol sefer süresinin yarısı. Dönünce güncel kaydı okur:
     ordu, sur, kule, kaynak, tahmini yağma, kalkan. Yakalanırsa hedefe "casus yakaladın" mektubu gider. 1 saat ilk saldırıya güç +%5–10.
   · Saldırı: Ana bina Sv 10+, 8 enerji, günlük sınır yok (17.251). Hedef Sv 10 altındaysa, ilk 3 günündeyse ya da kalkanı (Barış kalkanı,
     Koruma kubbesi) varsa korunur; saldırı sonrası otomatik 4 saat kalkan 17.251'de kalktı (Erdal). Savaş saldıranın cihazında hedefin son kaydıyla çözülür; sonuç kk_saldiri koleksiyonuna yazılır.
     Kazanırsa yağma köy baskınıyla aynı: kaynağın %25 − sur × 4'ü (en az %5). Saldırmak kendi Barış kalkanını ve yeni oyuncu korumanı bitirir.
   · Savunan: oyunu açınca kendisine yazılmış kayıtları okur; savaşta düşen kadar asker kaybını (elindekinden fazla değil), yağmayı kendi sur sınırıyla uygular,
     (yenildiyse) 6 saat misilleme hakkı alır. Misilleme kalkanı yok sayar.
   Durum: S.oy = {ilk, sal, kal, gun:{d,n,h}, mis:{uid:{ad,e}}, gor:{id:t}, cs:[], ist:{uid:{e,b,u}}} */
(function () {
  const KOL = 'kk_saldiri', EN = 8, MIS = 6 * 36e5, YENI = 3 * 864e5, SV_MIN = 10, KUPA_W = 8, KUPA_L = 4, IST = 36e5;
  function yagmaOran(sur) { return Math.max(5, 25 - (sur || 0) * 4) / 100; }
  /* 17.246: yağma sağ kalan askerlerin taşıyabildiğiyle sınırlı. Bir asker kendi eğitim bedeli (U[k].c toplamı, çağ ve geç oyun çarpanı dahil) × TASI_ORAN kadar taşır. */
  const TASI_ORAN = 1;
  function tasima(a) { let t = 0; for (const k in (a || {})) { const n = Math.floor(+a[k] || 0); if (!U[k] || n < 1) continue; let c = 0; try { const b = U[k].c; for (const r in b) c += +b[r] || 0; } catch (e) { c = 50; } t += n * c * TASI_ORAN; } return Math.floor(t); }
  function yagmaHesap(pv, yp, a) {
    const y = { w: Math.floor((pv.w || 0) * yp), s: Math.floor((pv.s || 0) * yp), g: 0 }, top = y.w + y.s, kap = tasima(a); // 17.246: altın yağmalanmaz (Erdal)
    if (top > kap) { const o = top ? kap / top : 0; y.w = Math.floor(y.w * o); y.s = Math.floor(y.s * o); }
    return y;
  }
  function lootYap(y, isr) { const l = {}; let v = 0; ['w', 's', 'g'].forEach(function (r) { const n = Math.floor(+(y && y[r]) || 0); if (n > 0) { l[r] = isr * n; v = 1; } }); return v ? l : null; }
  function oy() { if (!S.oy || typeof S.oy !== 'object') S.oy = {}; const o = S.oy; if (!o.mis) o.mis = {}; if (!o.gor) o.gor = {}; if (!Array.isArray(o.cs)) o.cs = []; if (!o.ist) o.ist = {}; if (!o.ilk) o.ilk = (S.lv && (S.lv.main || 1) >= SV_MIN) ? Date.now() - YENI : Date.now(); return o; }
  function gun() { const o = oy(), d = new Date().toDateString(); if (!o.gun || o.gun.d !== d) o.gun = { d: d, n: 0, h: {} }; return o.gun; }
  function r2(x) { return Math.round((+x || 0) * 100) / 100; }
  function ordKisa(o) { const t = {}; for (const k in (o || {})) if (U[k] && o[k] >= .5) t[k] = Math.round(o[k]); return t; }
  function ordYazi(o) { const t = ordKisa(o); if (!Object.keys(t).length) return kkL('kimse', 'none'); try { return ordText(t); } catch (e) { return ''; } }
  function kaySatir(y) { const ad = { w: kkL('odun', 'wood'), s: kkL('taş', 'stone'), g: kkL('altın', 'gold') }; const L = []; ['w', 's', 'g'].forEach(function (r) { if (y && y[r] > 0) L.push(fmt(y[r]) + ' ' + ad[r]); }); return L.join(', ') || kkL('hiçbir şey', 'nothing'); }
  function benAd() { try { return benimAd('').slice(0, 24); } catch (e) { return 'Lord'; } }
  async function tut() { if (typeof bulut !== 'function') return null; try { return await kkSureli(bulut(), 12000); } catch (e) { return null; } }

  /* ---------- savunma özeti (kingdoms/{uid}.pv) ---------- */
  function korSon() { const o = oy(); if (o.sal) return 0; return (o.ilk || 0) + YENI; }
  function kalSon() { return S.kalkan || 0; } // 17.251: saldırı sonrası S.oy.kal kalkanı artık sayılmaz
  function pvVeri() {
    let ma = 1, ha = 1, tb = null;
    const sav = typeof kmkKaleSav === 'function' ? kmkKaleSav : function (f) { return f(); };
    try { if (typeof kmkKaleBirlik === 'function') tb = kmkKaleBirlik(); } catch (e) { }
    sav(function () { try { const cm = typeof savCarpan === 'function' ? savCarpan() : komMul(); ma = (1 + kkEgitBon(S.lv.tatk)) * (1 + vb()) * cm; ha = (1 + kkEgitBon(S.lv.tdef)) * (1 + vb()) * cm * (1 + (S.lv.wall || 0) * 0.12) * (1 + wonV('kale')); } catch (e) { } });
    // 17.301: birlik türü çarpanları (komutan yetenekleri, yetenek ağacı, teçhizat, kademe); pv en çok 12 alan
    const mz = (typeof iseBonus === 'function' ? 1 - iseBonus('mahzen') : 1) * (typeof arsYv === 'function' ? 1 - arsYv('rMahzen') : 1); // 17.363: Mahzen'deki pay yağmaya açık değil
    const o = { w: Math.floor((S.w || 0) * mz), s: Math.floor((S.s || 0) * mz), g: Math.floor(S.g || 0), sur: S.lv.wall || 0, ku: S.lv.tower || 0, ma: r2(ma), ha: r2(ha), kal: Math.round(kalSon()), ko: Math.round(korSon()), v: typeof snPv === 'function' ? snPv() : 1 }; // 17.370: v = kale görünümü, efekt ve unvan (senlik.js snPv); pv en çok 12 alan
    if (tb) { o.tw = tb.w; o.ta = tb.a; }
    return o;
  }
  if (typeof kVeri === 'function') { const eskiV = kVeri; window.kVeri = kVeri = function () { const d = eskiV.apply(this, arguments); try { if (window._pvOk === 1) d.pv = pvVeri(); } catch (e) { } return d; }; }
  async function pvDene() {
    if (window._pvOk === 0) return; const h = await tut(); if (!h) return;
    try { await h.kref.update({ pv: pvVeri() }); window._pvOk = 1; }
    catch (e) { if (e && e.code === 'permission-denied') window._pvOk = 0; }
  }
  async function yayinla() { const h = await tut(); if (!h || typeof kYaz !== 'function') return; try { await kYaz(h); } catch (e) { } }

  /* ---------- hedef durumu ---------- */
  function liste() { try { return (window._oyhC && window._oyhC().L) || []; } catch (e) { return []; } }
  function bul(uid) { return liste().find(function (u) { return u.id === uid; }) || null; }
  function misVar(uid) { const m = oy().mis[uid]; return m && m.e > Date.now() ? m : null; }
  // hedef saldırıya kapalıysa nedeni (yazı), açıksa ''
  function engel(u, mis) {
    const now = Date.now(), pv = u.pv;
    if (!pv || !pv.v) return kkL('Bu oyuncu oyunun yeni sürümünü henüz açmadı', 'This player has not opened the new version yet');
    if ((+u.sv || 1) < SV_MIN) return kkL('Ana bina Sv ' + SV_MIN + ' altındaki oyuncular korunur', 'Players below Town hall Lv ' + SV_MIN + ' are protected');
    if ((+pv.ko || 0) > now) return '🐣 ' + kkL('Yeni oyuncu koruması: ', 'New player protection: ') + kkSure(pv.ko - now);
    if (!mis && (+pv.kal || 0) > now) return '🛡️ ' + kkL('Kalkan: ', 'Shield: ') + kkSure(pv.kal - now);
    return '';
  }
  function benEngel(uid, mis) {
    if ((S.lv.main || 1) < SV_MIN) return kkL('Oyunculara saldırmak için Ana bina Sv ' + SV_MIN + ' gerekir', 'Attacking players needs Town hall Lv ' + SV_MIN);
    // 17.251: günde 5 / aynı kişiye günde 1 sınırı kalktı (Erdal); sayaç (g) yalnız istatistik için tutulur
    return '';
  }

  /* 17.350: hedefin henüz işlemediği saldırılar (kapalıyken gelenler) krallık kaydına yansımamıştır. Düşülmezse art arda saldıran
     aynı orduyu yeniden yener, aynı kaynağı yeniden yağmalardı. Savunan bunları isleSaldiri'de aynı sırayla uygular. */
  async function bekleyenDus(h, u) {
    let q; try { q = await kkSureli(h.db.collection(KOL).where('to', '==', u.id).limit(30).get(), 12000); } catch (e) { return u; }
    const L = []; q.forEach(function (d) { const x = d.data() || {}; if (x.tur === 's') L.push(x); }); if (!L.length) return u;
    L.sort(function (a, b) { return (+a.t || 0) - (+b.t || 0); });
    const O = Object.assign({}, u.ordu || {}), pv = u.pv ? Object.assign({}, u.pv) : null, p = yagmaOran(pv && pv.sur);
    L.forEach(function (x) {
      const E0 = x.E0 || {}, E1 = x.E1 || {};
      for (const k in E0) if (U[k] && O[k] > 0) O[k] = Math.max(0, O[k] - Math.max(0, Math.round((+E0[k] || 0) - (+E1[k] || 0))));
      if (x.w && pv) ['w', 's'].forEach(function (r) { const n = +pv[r] || 0; pv[r] = n - Math.max(0, Math.min(Math.floor(+(x.y && x.y[r]) || 0), Math.floor(n * p))); });
    });
    for (const k in O) if (!(O[k] >= 1)) delete O[k];
    return Object.assign({}, u, { ordu: O }, pv ? { pv: pv } : {});
  }

  /* ---------- casus ---------- */
  function csSay() { return (Array.isArray(S.casus) ? S.casus.length : 0) + oy().cs.length; }
  function csYolSure(uid) {
    let d = 30; try { const p = typeof kkYerOf === 'function' && kkYerOf(uid), k = KXY(); if (p) d = Math.max(12, Math.hypot(p[0] - k[0], p[1] - k[1]) * 7); } catch (e) { }
    const m = typeof kkSeferMul === 'function' ? kkSeferMul() : 1; return Math.max(15, Math.round(d * m * .5)) * 1000;
  }
  // 17.223: oyuncunun haritadaki karosu (ortak harita, yoksa haritada çizilen yer)
  function oyYer(uid) { try { const g = typeof kkYerOf === 'function' && kkYerOf(uid); if (g) return [g[0], g[1]]; const e = _oyn.find(function (x) { return x.u && x.u.id === uid; }); return e ? [e.i, e.j] : null; } catch (e) { return null; } }
  function csRisk(u) { const ku = (u && u.pv && +u.pv.ku) || 0; return Math.max(.05, Math.min(.6, (30 + 1.5 * (ku - (S.lv.tower || 0))) / 100)); }
  function casusGonder(uid) {
    const u = bul(uid); if (!u) return toast(kkL('Oyuncu bulunamadı', 'Player not found'));
    if ((S.lv.tower || 0) < 1) return toast(kkL('🕵️ Casus için Gözcü kulesi gerekir', '🕵️ Spies need a Watchtower'));
    if (oy().cs.some(function (c) { return c.uid === uid; })) return toast(kkL('Bu oyuncuya zaten casus gitti', 'A spy is already on the way'));
    const mx = typeof csMax === 'function' ? csMax() : 1; if (csSay() >= mx) return toast(kkL('Aynı anda en çok ' + mx + ' casus', 'At most ' + mx + ' spies at once'));
    const b = typeof csBedel === 'function' ? csBedel() : 30; if ((S.g || 0) < b) return toast(kkL('Altın yetmiyor: ' + fmt(b) + ' gerekli', 'Not enough gold: ' + fmt(b) + ' needed'));
    S.g -= b; const now = Date.now(), dur = csYolSure(uid);
    oy().cs.push({ uid: uid, ad: u.ad || 'Lord', t0: now, t1: now + dur, yk: Math.random() < csRisk(u) ? 1 : 0 });
    try { sfx('tap'); } catch (e) { }
    toast('🕵️ ' + kkL('Casus yola çıktı · ', 'Spy dispatched · ') + tm(dur / 1000) + ' · −' + fmt(b) + kkL(' altın', ' gold'));
    save(); kartYenile();
  }
  let csMesgul = false;
  async function csTick() {
    const o = oy(), now = Date.now(); if (csMesgul || !o.cs.length) return;
    const c = o.cs.find(function (x) { return x.t1 <= now || (x.yk && now >= x.t0 + ((x.td || x.t1) - x.t0) / 2); }); if (!c) return; // 17.223: yakalanacak casus varınca yakalanır
    csMesgul = true;
    try {
      const h = await tut();
      if (c.yk) {
        if (h) { try { await h.db.collection(KOL).add({ f: h.uid, fa: benAd(), to: c.uid, t: Date.now(), tur: 'c' }); } catch (e) { } }
        postaEkle('savas', '🕵️ ' + kkL('Casus yakalandı: ', 'Spy caught: ') + c.ad, kkL('Casusun ' + c.ad + ' krallığının nöbetçilerine yakalandı; bilgi gelmedi ve ' + c.ad + ' kimin gönderdiğini öğrendi. Gözcü kulen hedefinkinden yüksek oldukça risk düşer.', 'Your spy was caught by the guards of ' + c.ad + '; no report came back and they learned who sent it. A Watchtower higher than theirs lowers the risk.'), { ik: '🕵️', xy: oyYer(c.uid) });
        o.cs = o.cs.filter(function (x) { return x !== c; }); save(); kartYenile(); return;
      }
      let u = null;
      if (h) { try { const d = await kkSureli(h.db.collection('kingdoms').doc(c.uid).get(), 12000); if (d.exists) u = kkKrDoc(Object.assign({ id: c.uid }, d.data())); if (u) u = await bekleyenDus(h, u); } catch (e) { } }
      if (!u) { if (now - c.t1 > 30 * 6e4) { postaEkle('savas', '🕵️ ' + kkL('Casus eli boş döndü: ', 'Spy returned empty-handed: ') + c.ad, kkL('Bağlantı olmadığı için haber getiremedi.', 'No connection, so no report.'), { ik: '🕵️' }); o.cs = o.cs.filter(function (x) { return x !== c; }); save(); } else { if (!c.td) c.td = c.t1; c.t1 = now + 30000; } return; }
      const L = liste(), i = L.findIndex(function (x) { return x.id === u.id; }); if (i >= 0) L[i] = u;
      const pv = u.pv || {}, bon = typeof csBonus === 'function' ? csBonus() : .05, nowr = Date.now();
      o.ist[c.uid] = { e: nowr + IST, b: bon, u: 0 };
      const en = engel(u, misVar(c.uid)), yp = yagmaOran(pv.sur), ty = { w: Math.floor((pv.w || 0) * yp), s: Math.floor((pv.s || 0) * yp), g: 0 };
      const govde = kkL('Ordu: ', 'Army: ') + ordYazi(u.ordu) + '\n' +
        kkL('Ana bina Sv ', 'Town hall Lv ') + (+u.sv || 1) + (pv.v ? ' · ' + kkL('Sur Sv ', 'Wall Lv ') + (pv.sur || 0) + ' · ' + kkL('Gözcü kulesi Sv ', 'Watchtower Lv ') + (pv.ku || 0) : '') + '\n' +
        (pv.v ? kkL('Depoda: ', 'Stored: ') + kaySatir(pv) + '\n' + kkL('Kazanırsan yağma (%' + Math.round(yp * 100) + ', en çok sağ kalan askerlerinin taşıyabildiği kadar; altın yağmalanmaz): ', 'Plunder if you win (' + Math.round(yp * 100) + '%, at most what your surviving soldiers can carry; gold is never plundered): ') + kaySatir(ty) + '\n' : '') +
        (en ? kkL('Durum: ', 'Status: ') + en + '\n' : kkL('Durum: saldırıya açık', 'Status: open to attack') + '\n') +
        kkL('1 saat içinde bu oyuncuya ilk saldırında savaş gücün +%' + Math.round(bon * 100) + '.', 'Your first attack on this player within 1 hour gets +' + Math.round(bon * 100) + '% battle power.');
      // 17.310: görsel rapor için yapılı veri (casusrapor.js kkCasusRap)
      let cs = null;
      try { const ben = typeof kkCsBen === 'function' ? kkCsBen() : { A: {}, P: 0 }, mB = Math.max(.5, Math.min(20, +pv.ma || 1)), hB = Math.max(.5, Math.min(30, +pv.ha || 1)), E = ordKisa(u.ordu); cs = { k: 'oy', ad: u.ad || c.ad, A: ben.A, P: ben.P, E: E, Q: Math.round(kkOrduGuc(E) * Math.sqrt(mB * hB)), sv: +u.sv || 1, en: en || '', bon: bon, ist: nowr + IST }; if (pv.v) { cs.sur = pv.sur || 0; cs.ku = pv.ku || 0; cs.dep = { w: Math.floor(pv.w || 0), s: Math.floor(pv.s || 0), g: Math.floor(pv.g || 0) }; cs.yag = { w: ty.w, s: ty.s }; cs.yp = yp; } } catch (e) { }
      postaEkle('savas', '🕵️ ' + kkL('Casus raporu: ', 'Spy report: ') + (u.ad || c.ad), govde, { ik: '🕵️', xy: oyYer(c.uid), cs: cs || undefined });
      try { kkOlay('🕵️ ' + kkL('Casus raporu geldi: ', 'Spy report: ') + (u.ad || c.ad)); } catch (e) { }
      o.cs = o.cs.filter(function (x) { return x !== c; }); save(); kartYenile();
    } finally { csMesgul = false; }
  }

  /* ---------- saldırı ---------- */
  function opp(u) { return { id: u.id, ad: u.ad || 'Lord', arma: u.arma || '', sv: +u.sv || 1, kupa: +u.kupa || 0, skor: +u.skor || 0, ordu: u.ordu || {}, oyn: 1 }; }
  function saldiriAc(uid) {
    const u = bul(uid); if (!u) return toast(kkL('Oyuncu bulunamadı', 'Player not found'));
    const mis = misVar(uid), e1 = engel(u, mis) || benEngel(uid, mis); if (e1) return toast(e1);
    if (typeof arenaDene === 'function') arenaDene(opp(u), true); // 17.337: birlik seçili açılır
  }
  if (typeof asmGovde === 'function') {
    const eskiG = asmGovde;
    window.asmGovde = asmGovde = function () {
      let h = eskiG.apply(this, arguments);
      try {
        if (!_asm || !_asm.opp || !_asm.opp.oyn) return h;
        const uid = _asm.opp.id, mis = misVar(uid), u = bul(uid), pv = (u && u.pv) || {}, yp = yagmaOran(pv.sur), ist = oy().ist[uid];
        h = h.replace(kkL('Oyuncu · yalnızca sparring', 'Player · sparring only'), (mis ? kkL('Oyuncu · ↩️ misilleme hakkın var', 'Player · ↩️ you may retaliate') : kkL('Oyuncu · gerçek saldırıya açık', 'Player · open to real attack')))
          .replace(kkL('Gerçek oyunculara saldırılamaz.', 'Real players cannot be attacked.'), kkL('Gerçek saldırıda kayıplar gerçektir; kazanırsan odun ve taşının %' + Math.round(yp * 100) + '’ini yağmalarsın, ama en çok sağ kalan askerlerinin taşıyabildiği kadar (asker başına eğitim bedeli). Altın yağmalanmaz. Saldırmak Barış kalkanını ve yeni oyuncu korumanı bitirir. ', 'In a real attack losses are real; win and you plunder ' + Math.round(yp * 100) + '% of their wood and stone, up to what your surviving soldiers can carry (each carries its training cost). Gold is never plundered. Attacking ends your Peace shield and new player protection. ') + (ist && ist.e > Date.now() && !ist.u ? kkL('Casus istihbaratı: güç +%' + Math.round(ist.b * 100) + '. ', 'Spy intel: +' + Math.round(ist.b * 100) + '% power. ') : ''));
        const at = h.lastIndexOf('</div><small class="asmn">');
        const btn = '<button class="asmg" data-as="oysal">' + (mis ? '↩️ ' + kkL('Misilleme', 'Retaliate') : '⚔️ ' + kkL('Gerçek saldırı', 'Real attack')) + (_asm.tk != null ? ' · ' + kkEsc(otkAd(_asm.tk)) : '') + ' · ⚡' + EN + '</button>';
        if (at > 0) h = h.slice(0, at) + btn + h.slice(at);
      } catch (e) { }
      return h;
    };
  }
  function simule(u, A, bon) {
    const pv = u.pv || {}, B = {}; for (const k in (u.ordu || {})) if (U[k] && u.ordu[k] > 0) B[k] = Math.floor(u.ordu[k]);
    const oA = mA, oB = mB, oHA = hA, oHB = hB, eski = window.kkCap, bw0 = window._kkBW, ba0 = window._kkBA; window.kkCap = {}; let a, b, c;
    window._kkBW = pv.tw && typeof pv.tw === 'object' ? pv.tw : null; window._kkBA = pv.ta && typeof pv.ta === 'object' ? pv.ta : null;
    try {
      const cm = typeof savCarpan === 'function' ? savCarpan() : komMul(), tv = Math.min(.4, (pv.ku || 0) * .05);
      mA = (1 + kkEgitBon(S.lv.tatk)) * (1 + vb()) * cm * (1 - tv) * (1 + bon); hA = (1 + kkEgitBon(S.lv.tdef)) * (1 + vb()) * cm * (1 + bon);
      mB = Math.max(.5, Math.min(20, +pv.ma || 1)); hB = Math.max(.5, Math.min(30, +pv.ha || 1));
      const fr = fight(Object.assign({}, A), Object.assign({}, B), {}); a = fr[0]; b = fr[1];
    } finally { mA = oA; mB = oB; hA = oHA; hB = oHB; c = window.kkCap; window.kkCap = eski; window._kkBW = bw0; window._kkBA = ba0; }
    return { a: a, b: b, B: B, c: c, win: kkTot(b) < .5 && kkTot(a) >= .5 };
  }
  let salMesgul = false;
  // tk: saldıran birlik (17.337). Birliğin komutanları savaşa katılır, kazanınca deneyim alır; askerler birliğin evdekiyle sınırlıdır.
  async function saldir(uid, A, tk) {
    if (salMesgul) return; salMesgul = true;
    try {
      const h = await tut(); if (!h) return toast(kkL('Saldırı için hesabınla giriş yapmalısın', 'Sign in to attack players'));
      let u = null;
      try { const d = await kkSureli(h.db.collection('kingdoms').doc(uid).get(), 12000); if (d.exists) u = kkKrDoc(Object.assign({ id: uid }, d.data())); if (u) u = await bekleyenDus(h, u); } catch (e) { }
      if (!u) return toast(kkL('Oyuncu okunamadı (bağlantı yok)', 'Could not reach the player (offline)'));
      const mis = misVar(uid), e1 = engel(u, mis) || benEngel(uid, mis); if (e1) return toast(e1);
      // 17.251: "son 4 saatte saldırı yediyse korunur" denetimi kalktı (Erdal)
      try { if (typeof enDurum === 'function' && enDurum().v < EN) return enHarca(EN); } catch (e) { }
      // bağlantı beklenirken birlik sefere çıkmış ya da askerler azalmış olabilir
      if (tk != null && !otkHazir(tk)) return toast(kkL('Bu birlik şu an hazır değil', 'This squad is not ready right now'));
      const elde = tk != null ? otkEvde(tk) : S.ar, A0 = A; A = {}; for (const k in A0) { const n = Math.min(Math.floor(A0[k] || 0), Math.floor(elde[k] || 0)); if (n > 0) A[k] = n; }
      if (tot(A) < 1) return toast(kkL('Asker seç', 'Pick soldiers'));
      const kahs = tk != null ? otkKahs(tk) : [], kd = tk != null ? otkKdPlan(tk, A) : null, bag = function (fn) { return tk != null ? otkBaglam(tk, A, fn, kd) : fn(); };
      const ist = oy().ist[uid], bon = ist && ist.e > Date.now() && !ist.u ? ist.b : 0;
      const r0 = typeof kkRap0 === 'function' ? kkRap0() : null, R = bag(function () { return simule(u, A, bon); }), pv = u.pv || {};
      const yp = yagmaOran(pv.sur), y = R.win ? yagmaHesap(pv, yp, R.a) : { w: 0, s: 0, g: 0 };
      const E1 = ordKisa(R.b), A1 = ordKisa(R.a);
      // 17.246: savunanın görsel raporu için tur sayısı ve sahne anları (tek alan: kural 14 anahtar sınırı içinde)
      let rx = null; try { rx = { tur: (R.c && R.c.sn || []).length, sn: (typeof kkRapSn === 'function' && R.c ? kkRapSn(R.c.sn) : []).map(function (z) { return { a: z[0], b: z[1] }; }) }; // 17.338: Firestore iç içe dizi kabul etmez (invalid-argument); [[a, b]] yazılınca hiçbir saldırı gönderilemiyordu
      } catch (e) { rx = null; }
      const yeri = kkRapKaro(oyYer(uid)); if (yeri && rx) rx.xy = yeri; // 17.339: savaş yeri (düz sayı dizisi, Firestore kabul eder)
      const kayit = { f: h.uid, fa: benAd(), to: uid, t: Date.now(), tur: 's', w: R.win ? 1 : 0, m: mis ? 1 : 0, A: ordKisa(A), A1: A1, E0: ordKisa(R.B), E1: E1, y: y }; if (rx) kayit.r = rx;
      try { await kkSureli(h.db.collection(KOL).add(kayit), 12000); }
      catch (e) { if (e && e.code === 'permission-denied') return toast(kkL('Saldırılar henüz açılmadı (veritabanı kuralı eksik)', 'Attacks are not enabled yet (database rule missing)')); const kod = String((e && e.code) || '').replace('firestore/', ''); console.error('saldırı yazılamadı', e); return toast(!kod || kod === 'zaman-asimi' || kod === 'unavailable' || kod === 'deadline-exceeded' ? kkL('Saldırı gönderilemedi (bağlantı yok)', 'The attack could not be sent (offline)') : kkL('Saldırı gönderilemedi (oyun hatası: ' + kod + '). Askerlerin yerinde; Öneri / Hata bildir’den yazabilirsin', 'The attack could not be sent (game error: ' + kod + '). Your troops are safe; please report it')); }
      // gönderildi: kendi tarafını uygula
      try { enHarca(EN); } catch (e) { }
      let dd = 0, kay = 0; const yarPay = bag(woundFrac);
      for (const k in A) { const n = A[k], m = R.a[k] >= .5 ? Math.round(R.a[k]) : 0; if (n > m) { const ls = n - m, wd = revirAl(k, Math.floor(ls * yarPay)); kay += ls; dd += ls - wd; if (wd > 0) { if (!S.revir) S.revir = {}; S.revir[k] = (S.revir[k] || 0) + wd; } S.ar[k] = (S.ar[k] || 0) - ls; if (kd && kd[k] && typeof kdmOlenDus === 'function') kdmOlenDus(k, kd[k], n, m, ls - wd); } }
      if (R.win) kahs.forEach(function (id) { try { kahXp(kahBul(id), 1); } catch (e) { } });
      S.st.dead = (S.st.dead || 0) + dd; S.val = (S.val || 0) + dd; S.st.kill = (S.st.kill || 0) + Math.max(0, Math.round(kkTot(R.B) - kkTot(R.b)));
      if (R.win) { const c = cap(S.lv); if (y.w) S.w = kkTas(c, (S.w || 0) + y.w); if (y.s) S.s = kkTas(c, (S.s || 0) + y.s); if (y.g) { S.g = (S.g || 0) + y.g; S.st.g = (S.st.g || 0) + y.g; } S.kupa = (S.kupa || 0) + KUPA_W; S.st.oyz = (S.st.oyz || 0) + 1; }
      else S.kupa = Math.max(0, (S.kupa || 0) - KUPA_L);
      const g = gun(), o = oy(); if (!mis) { g.n++; g.h[uid] = 1; } else delete o.mis[uid];
      if (ist) ist.u = 1; o.sal = 1; if (S.kalkan && S.kalkan > Date.now()) { S.kalkan = 0; toast('🛡️ ' + kkL('Saldırdığın için Barış kalkanın kalktı', 'Your Peace shield ended because you attacked')); }
      const ad = u.ad || 'Lord';
      if (R.c && R.c.A0) try { kkSavasBitti(null, R.c, (mis ? '↩️ ' : '⚔️ ') + ad, { r0: r0, kah: kahs, yer: mis ? 'misilleme' : 'oyuncu', xy: yeri, loot: R.win ? lootYap(y, 1) : null }); } catch (e) { console.error('oyuncu saldırı', e); }
      postaEkle('savas', (mis ? '↩️ ' + kkL('Misilleme: ', 'Retaliation: ') : '⚔️ ' + kkL('Saldırı: ', 'Attack: ')) + ad + ' · ' + (R.win ? kkL('zafer', 'victory') : kkL('yenilgi', 'defeat')),
        (tk != null ? kkL('Birlik: ', 'Squad: ') + otkAd(tk) + '\n' : '') + kkL('Gönderdiğin ordu: ', 'Your army: ') + ordYazi(A) + '\n' + kkL('Savunan ordu: ', 'Defending army: ') + ordYazi(R.B) + '\n' +
        kkL('Sağ kalanlar: ', 'Survivors: ') + ordYazi(R.a) + ' · ' + kkL('rakipte ', 'enemy ') + ordYazi(R.b) + '\n' +
        (R.win ? kkL('Yağma: ', 'Plunder: ') + kaySatir(y) + ' · 🏆 +' + KUPA_W : '🏆 −' + KUPA_L) + (kay ? ' · ' + kkL('kayıp ', 'losses ') + fmt(kay) : ''), { ik: mis ? '↩️' : '⚔️', xy: yeri || undefined });
      try { sfx(R.win ? 'win' : 'lose'); } catch (e) { }
      save(); render(); kartYenile(); yayinla();
    } finally { salMesgul = false; }
  }

  /* ---------- gelen saldırılar ve casuslar ---------- */
  let gelMesgul = false, gelT = 0;
  async function gelen(zorla) {
    if (gelMesgul || (!zorla && Date.now() - gelT < 2 * 6e4)) return; if (typeof fbH === 'undefined' || !fbH) return;
    gelMesgul = true; gelT = Date.now();
    try {
      const h = await tut(); if (!h) return;
      let q; try { q = await kkSureli(h.db.collection(KOL).where('to', '==', h.uid).limit(30).get(), 12000); } catch (e) { return; }
      const o = oy(), now = Date.now(), L = []; let yeni = 0;
      for (const k in o.gor) if (now - o.gor[k] > 7 * 864e5) delete o.gor[k];
      q.forEach(function (d) { L.push({ id: d.id, ref: d.ref, x: d.data() || {} }); });
      L.sort(function (p, q2) { return (+p.x.t || 0) - (+q2.x.t || 0); });
      L.forEach(function (it) {
        const x = it.x; if (o.gor[it.id]) { try { it.ref.delete(); } catch (e) { } return; }
        o.gor[it.id] = now; yeni++; const ad = String(x.fa || 'Lord').slice(0, 24);
        if (x.tur === 'c') { postaEkle('savunma', '🕵️ ' + kkL('Casus yakaladın: ', 'Spy caught: ') + ad, kkL(ad + ' krallığına casus göndermişti; nöbetçilerin yakaladı. Haritada kalesine dokunup sen de casus gönderebilirsin.', ad + ' sent a spy to your kingdom; your guards caught it. Tap their castle on the map to spy back.'), { ik: '🕵️', t: +x.t || now, xy: oyYer(x.f) }); }
        else if (x.tur === 's') isleSaldiri(x, ad);
        else if (x.tur === 'a' && typeof ksOyuncuIsle === 'function') ksOyuncuIsle(x, ad); // 17.330: kaynak alanında toplayan birliğine saldırı
        try { it.ref.delete(); } catch (e) { }
      });
      if (yeni) { save(); try { render(); postaRozet(); } catch (e) { } yayinla(); }
    } finally { gelMesgul = false; }
  }
  function isleSaldiri(x, ad) {
    const o = oy(), E0 = x.E0 || {}, E1 = x.E1 || {}, kay = [], t = +x.t || Date.now(); let dd = 0, top = 0;
    for (const k in E0) {
      if (!U[k] || !(E0[k] > 0)) continue; const n = Math.floor(S.ar[k] || 0), ls = Math.min(n, Math.max(0, Math.round(E0[k] - (+E1[k] || 0)))); if (ls < 1) continue;
      const wd = revirAl(k, Math.floor(ls * (typeof kmkKaleSav === 'function' ? kmkKaleSav(woundFrac) : woundFrac()))); S.ar[k] = n - ls; dd += ls - wd; top += ls; if (wd > 0) { if (!S.revir) S.revir = {}; S.revir[k] = (S.revir[k] || 0) + wd; }
      kay.push(fmt(ls) + ' ' + kkT(U[k].n) + (wd ? kkL(' (' + fmt(wd) + ' yaralı)', ' (' + fmt(wd) + ' wounded)') : ''));
    }
    S.st.dead = (S.st.dead || 0) + dd; S.val = (S.val || 0) + dd;
    const p = yagmaOran(S.lv.wall), al = { w: 0, s: 0, g: 0 };
    if (x.w) { ['w', 's'].forEach(function (r) { const v = Math.max(0, Math.min(Math.floor(+(x.y && x.y[r]) || 0), Math.floor((S[r] || 0) * p))); if (v > 0) { S[r] -= v; al[r] = v; } }); S.kupa = Math.max(0, (S.kupa || 0) - KUPA_W); S.st.rl = (S.st.rl || 0) + 1; }
    else { S.kupa = (S.kupa || 0) + KUPA_L; S.st.rd = (S.st.rd || 0) + 1; }
    if (o.kal) o.kal = 0; // 17.251: saldırı sonrası otomatik kalkan yok
    if (x.w && !x.m && x.f) o.mis[x.f] = { ad: ad, e: t + MIS };
    const misYazi = x.w && !x.m ? kkL('Misilleme hakkın var (' + kkSure(Math.max(6e4, t + MIS - Date.now())) + '): haritada kalesine dokun, kalkanını yok sayar.', 'You may retaliate (' + kkSure(Math.max(6e4, t + MIS - Date.now())) + '): tap their castle on the map; it ignores their shield.') : '';
    // 17.246: savunana da görsel savaş raporu (kendi bakış açısıyla: solda kendi ordusu, sağda saldıran)
    let rap = null;
    try {
      if (typeof kkRaporKaydet === 'function' && kkTot(E0) + kkTot(x.A || {}) > 0) {
        const tam = function (o) { const r = {}; for (const k in (o || {})) { const v = Math.round(+o[k] || 0); if (U[k] && v > 0) r[k] = v; } return r; };
        const rx = x.r || {}, sn = Array.isArray(rx.sn) ? rx.sn.filter(function (z) { return z && typeof z === 'object'; }).map(function (z) { return Array.isArray(z) ? [tam(z[1]), tam(z[0])] : [tam(z.b), tam(z.a)]; }) : [];
        const yar = top - dd, not = [];
        if (misYazi) not.push('↩️ ' + misYazi);
        rap = kkRaporKaydet({ yer: 'savunma', kind: 'oyuncu', xy: kkRapKaro(rx.xy) || kkRapSavasYeri(null, 'savunma') || undefined, hedef: x.f || null, ad: (x.m ? kkL('Misilleme: ', 'Retaliation: ') : '') + ad, win: !x.w, t: t,
          A0: tam(E0), A1: tam(E1), E0: tam(x.A), E1: tam(x.A1), sn: sn, tur: +rx.tur || sn.length || 0, loot: x.w ? lootYap(al, -1) : null, yarali: yar, not: not, kupa: x.w ? -KUPA_W : KUPA_L });
      }
    } catch (e) { console.error('savunma raporu', e); rap = null; }
    if (!rap) postaEkle('savunma', (x.w ? '🔥 ' : '🛡️ ') + (x.m ? kkL('Misilleme: ', 'Retaliation: ') : kkL('Saldırı: ', 'Attack: ')) + ad + ' · ' + (x.w ? kkL('yağmalandın', 'plundered') : kkL('püskürttün', 'repelled')),
      kkL('Saldıran ordu: ', 'Attacking army: ') + ordYazi(x.A) + (x.A1 ? ' → ' + kkL('kalan ', 'left ') + ordYazi(x.A1) : '') + '\n' +
      kkL('Asker kaybın: ', 'Your losses: ') + (kay.join(', ') || kkL('yok', 'none')) + '\n' +
      (x.w ? kkL('Yağmalanan: ', 'Plundered: ') + kaySatir(al) + ' · 🏆 −' + KUPA_W : kkL('Saldırıyı püskürttün · 🏆 +', 'You repelled the attack · 🏆 +') + KUPA_L) + '\n' +
      (misYazi ? misYazi : ''), { ik: x.w ? '🔥' : '🛡️', t: t });
    try { kkOlay((x.w ? '🔥 ' : '🛡️ ') + ad + kkL(x.w ? ' krallığını yağmaladı' : ' saldırısını püskürttün', x.w ? ' plundered your kingdom' : ' — attack repelled')); } catch (e) { }
  }

  /* ---------- harita kartı ---------- */
  function kartYenile() { ['kmselBig', 'hedefv'].forEach(function (id) { try { const el = $(id); if (el) el._h = ''; } catch (e) { } }); }
  if (typeof w2Card === 'function') {
    const eskiC = w2Card;
    w2Card = function () {
      let h = eskiC.apply(this, arguments);
      try {
        if (window.selKind !== 'oyn' || typeof h !== 'string') return h;
        const uid = window.selOyn, u = bul(uid); if (!u) return h;
        const now = Date.now(), mis = misVar(uid), cs = oy().cs.find(function (c) { return c.uid === uid; }), ist = oy().ist[uid];
        const en = engel(u, mis), be = en ? '' : benEngel(uid, mis);
        let sat = '<div class="oysat">';
        if (mis) sat += '<span>↩️ ' + kkL('Seni yağmaladı · misilleme ', 'Plundered you · retaliate ') + kkSure(mis.e - now) + '</span>';
        sat += '<span>' + (en ? en : be ? be : '⚔️ ' + kkL('Saldırıya açık · yağma %' + Math.round(yagmaOran((u.pv || {}).sur) * 100), 'Open to attack · plunder ' + Math.round(yagmaOran((u.pv || {}).sur) * 100) + '%')) + '</span>';
        if (cs) sat += '<span>🕵️ ' + kkL('Casus yolda · ', 'Spy on the way · ') + tm(Math.max(0, (cs.t1 - now) / 1000)) + '</span>';
        else if (ist && ist.e > now && !ist.u) sat += '<span>🕵️ ' + kkL('İstihbarat: güç +%', 'Intel: power +') + Math.round(ist.b * 100) + (kkL('', '%')) + ' · ' + kkSure(ist.e - now) + '</span>';
        sat += '</div>';
        const btn = (cs ? '' : '<button class="g" data-oyc="' + kkEsc(uid) + '"' + ((S.lv.tower || 0) < 1 ? ' title="' + kkEsc(kkL('Gözcü kulesi gerekir', 'Needs a Watchtower')) + '"' : '') + '>🕵️ ' + kkL('Casus', 'Spy') + '</button>') +
          ((!en && !be) ? '<button class="asmg" data-oys="' + kkEsc(uid) + '">' + (mis ? '↩️ ' + kkL('Misilleme', 'Retaliate') : '⚔️ ' + kkL('Saldır', 'Attack')) + '</button>'
            // 17.335: saldırı kapalıyken de düğme görünür (kilitli), dokununca nedenini söyler
            : '<button class="g oykil" data-oyk="' + kkEsc(en || be) + '" style="opacity:.6">🔒 ' + kkL('Saldır', 'Attack') + '</button>');
        const at = h.lastIndexOf('<div class="foot"'); if (at > 0) h = h.slice(0, at) + sat + h.slice(at);
        const bt = h.lastIndexOf('<span class="btns" style="gap:6px">'); if (bt > 0) { const p = bt + '<span class="btns" style="gap:6px">'.length; h = h.slice(0, p) + btn + h.slice(p); }
        h = h.replace(kkL('Dostça düello bir simülasyondur: kimse asker ya da kaynak kaybetmez, kazanırsan kupa ve biraz altın alırsın.', 'A friendly duel is a simulation: nobody loses soldiers or resources; win and you gain trophies and a little gold.'),
          kkL('Dostça düello simülasyondur. ⚔️ Saldır gerçektir: kayıplar gerçek, kazanırsan kaynak yağmalarsın.', 'A friendly duel is a simulation. ⚔️ Attack is real: real losses, and you plunder resources if you win.'));
      } catch (e) { }
      return h;
    };
  }
  document.addEventListener('click', function (e) {
    const b = e.target && e.target.closest ? e.target.closest('[data-oyc],[data-oys],[data-oyk],[data-as="oysal"]') : null; if (!b || b.disabled) return;
    e.preventDefault(); e.stopPropagation();
    if (b.dataset.oyk) { toast(b.dataset.oyk); return; }
    if (b.dataset.oyc) { casusGonder(b.dataset.oyc); try { render(); } catch (x) { } return; }
    if (b.dataset.oys) { saldiriAc(b.dataset.oys); return; }
    if (!_asm || !_asm.opp || !_asm.opp.oyn) return;
    const A = asmTemiz(_asm.A), tk = _asm.tk; if (tot(A) < 1) return toast(kkL('Asker seç', 'Pick soldiers'));
    if (tk == null && kahAcik()) return toast(otkHazirBul(null) < 0 ? kkL('Hazır birlik yok: Ordu › Birlikler', 'No squad ready: Army › Squads') : kkL('Önce yukarıdan bir birlik seç', 'Pick a squad above first'));
    if (b.dataset.onay !== '1') { b.dataset.onay = '1'; b.textContent = '⚔️ ' + kkL('Emin misin? Kayıplar gerçek', 'Sure? Losses are real'); return; }
    const uid = _asm.opp.id; kkMKapat(); saldir(uid, A, tk);
  }, true);

  /* ---------- 17.169: haritada kalkan kubbesi ----------
     Kalkanı süren (Barış kalkanı, Koruma kubbesi büyüsü) kalelerin üstünde yarı saydam kubbe.
     Öteki oyuncular kingdoms.pv.kal'dan görür; kalkan açılınca kayıt hemen yazılır. */
  let _oyn = [];
  if (typeof wEnts === 'function') { const eskiE = wEnts; wEnts = function () { const R = eskiE.apply(this, arguments); try { _oyn = R.filter(function (e) { return e && e.k === 'oyn'; }); } catch (e) { } return R; }; }
  /* 17.235: kubbe "enerji kalkanı" görünümü. Pahalı kısım (altıgen ağ, fresnel kenar, taban halkası, parıltı)
     her yarıçap için bir kez ekran dışı tuvale çizilir; karede yalnız drawImage + ucuz nabız / ışık şeridi.
     kkGucOrta: şerit yok; kkGucDusuk: tamamen durağan. */
  const _kbOn = {}, KB_S = 3;
  function kbYol(c, x, cy, r, ry, rb) { c.beginPath(); c.ellipse(x, cy, r, ry, 0, Math.PI, 0); c.ellipse(x, cy, r, rb, 0, 0, Math.PI); c.closePath(); }
  function kbHazir(r) {
    if (_kbOn[r]) return _kbOn[r];
    const ry = r * 1.45, rb = r * .36, pad = 14, W = Math.ceil((r * 2 + pad * 2) * KB_S), H = Math.ceil((ry + rb + pad * 2) * KB_S);
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const c = cv.getContext('2d'); c.scale(KB_S, KB_S);
    const x = r + pad, cy = ry + pad;
    // 1) zemin ışığı
    let g = c.createRadialGradient(x, cy, 0, x, cy, r * 1.15); c.save(); c.translate(0, cy); c.scale(1, rb / r * 1.1); c.translate(0, -cy);
    g.addColorStop(0, 'rgba(120,200,255,.16)'); g.addColorStop(.75, 'rgba(110,190,255,.10)'); g.addColorStop(1, 'rgba(110,190,255,0)');
    c.fillStyle = g; c.beginPath(); c.arc(x, cy, r * 1.15, 0, 7); c.fill(); c.restore();
    // 2) gövde: ortası saydam, kenara doğru yoğunlaşan (fresnel)
    c.save(); kbYol(c, x, cy, r, ry, rb); c.clip();
    c.save(); c.translate(x, cy); c.scale(1, ry / r); g = c.createRadialGradient(0, 0, 0, 0, 0, r);
    g.addColorStop(0, 'rgba(150,215,255,.05)'); g.addColorStop(.62, 'rgba(130,205,255,.08)'); g.addColorStop(.86, 'rgba(110,190,255,.22)'); g.addColorStop(1, 'rgba(170,230,255,.55)');
    c.fillStyle = g; c.fillRect(-r, -r, r * 2, r * 2); c.restore();
    // 3) altıgen ağ: küreye sarılmış (balık gözü), kenarda belirgin, ortada silik
    const hx = document.createElement('canvas'); hx.width = W; hx.height = H; const h = hx.getContext('2d'); h.scale(KB_S, KB_S);
    function P(u, v) { const d = Math.hypot(u, v), f = d > 1e-6 ? Math.sin(Math.min(d, 1) * Math.PI / 2) / d : 1, a = u * f, b = v * f; return [x + a * r, cy - (b >= 0 ? b * ry : b * rb * 2.2)]; }
    const s = .085, hw = s * Math.sqrt(3); h.beginPath();
    for (let row = -18; row <= 18; row++) for (let col = -11; col <= 11; col++) {
      const cx0 = col * hw + (row & 1 ? hw / 2 : 0), cy0 = row * s * 1.5;
      if (Math.hypot(cx0, cy0) > 1.25) continue;
      for (let k = 0; k < 6; k++) {
        const a0 = Math.PI / 6 + k * Math.PI / 3, a1 = a0 + Math.PI / 3, N = 3;
        for (let n = 0; n <= N; n++) { const t = n / N, aa = a0 + (a1 - a0) * t, q = P(cx0 + Math.cos(aa) * s * .97, cy0 + Math.sin(aa) * s * .97); n ? h.lineTo(q[0], q[1]) : h.moveTo(q[0], q[1]); }
      }
    }
    h.lineWidth = .7; h.strokeStyle = 'rgba(200,240,255,.9)'; h.stroke();
    h.globalCompositeOperation = 'destination-in'; h.save(); h.translate(x, cy); h.scale(1, ry / r); g = h.createRadialGradient(0, -r * .1, 0, 0, 0, r);
    g.addColorStop(0, 'rgba(0,0,0,.07)'); g.addColorStop(.55, 'rgba(0,0,0,.16)'); g.addColorStop(.85, 'rgba(0,0,0,.5)'); g.addColorStop(1, 'rgba(0,0,0,.8)');
    h.fillStyle = g; h.fillRect(-r * 1.2, -r * 1.2, r * 2.4, r * 2.4); h.restore();
    g = h.createLinearGradient(0, cy - ry * .25, 0, cy + rb); g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,.15)'); h.fillStyle = g; h.fillRect(0, 0, x * 2, cy + rb + pad);
    c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(hx, 0, 0); c.scale(KB_S, KB_S);
    // 4) üst-sol yumuşak parıltı
    c.save(); c.translate(x - r * .38, cy - ry * .62); c.rotate(-.55); c.scale(1, .45); g = c.createRadialGradient(0, 0, 0, 0, 0, r * .42);
    g.addColorStop(0, 'rgba(255,255,255,.42)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r * .42, 0, 7); c.fill(); c.restore();
    c.restore();
    // 5) arka taban halkası (silik) + kenar ışıması + ön taban halkası
    c.beginPath(); c.ellipse(x, cy, r, rb, 0, Math.PI, 0); c.lineWidth = 1.2; c.strokeStyle = 'rgba(180,230,255,.35)'; c.stroke();
    c.beginPath(); c.ellipse(x, cy, r, ry, 0, Math.PI, 0); c.lineCap = 'round';
    c.lineWidth = 7; c.strokeStyle = 'rgba(110,195,255,.14)'; c.stroke(); c.lineWidth = 3.5; c.strokeStyle = 'rgba(140,215,255,.30)'; c.stroke();
    g = c.createLinearGradient(0, cy - ry, 0, cy); g.addColorStop(0, 'rgba(235,250,255,.95)'); g.addColorStop(1, 'rgba(150,215,255,.55)');
    c.lineWidth = 1.3; c.strokeStyle = g; c.stroke();
    c.beginPath(); c.ellipse(x, cy, r, rb, 0, 0, Math.PI); c.lineWidth = 6; c.strokeStyle = 'rgba(110,200,255,.22)'; c.stroke();
    c.lineWidth = 1.8; c.strokeStyle = 'rgba(210,245,255,.9)'; c.stroke();
    // ışık şeridi (karede kırpılarak kaydırılır)
    const sw = Math.ceil(r * .5 * KB_S), sh = Math.ceil((ry + rb) * KB_S), sc = document.createElement('canvas'); sc.width = sw; sc.height = sh;
    const sx = sc.getContext('2d'); g = sx.createLinearGradient(0, 0, sw, 0);
    g.addColorStop(0, 'rgba(200,240,255,0)'); g.addColorStop(.5, 'rgba(220,248,255,.4)'); g.addColorStop(1, 'rgba(200,240,255,0)'); sx.fillStyle = g; sx.fillRect(0, 0, sw, sh);
    return (_kbOn[r] = { cv: cv, sc: sc, pad: pad, ry: ry, rb: rb });
  }
  function kubbe(c, x, y, r, now, ef) {
    const o = kbHazir(r), cy = y + 4, de = document.documentElement.classList, dus = de.contains('kkGucDusuk'), ort = de.contains('kkGucOrta');
    const k = dus ? .5 : .5 + .5 * Math.sin(now / 900);
    c.save();
    c.globalAlpha = .82 + .18 * k;
    c.drawImage(o.cv, x - r - o.pad, cy - o.ry - o.pad, o.cv.width / KB_S, o.cv.height / KB_S);
    if (!dus) {
      // tabandan yayılan halka
      const q = (now / 2600) % 1; c.globalAlpha = (1 - q) * .55;
      c.beginPath(); c.ellipse(x, cy, r * (1 + q * .25), o.rb * (1 + q * .25), 0, 0, 7); c.lineWidth = 1.6; c.strokeStyle = 'rgb(170,230,255)'; c.stroke();
      if (!ort) {
        // kubbe üzerinde yavaşça kayan ışık şeridi
        const p = (now / 4200) % 1.6 - .3, bx = x - r + p * r * 2;
        if (p > -.3 && p < 1.3) { c.globalAlpha = 1; kbYol(c, x, cy, r, o.ry, o.rb); c.clip(); c.translate(bx, cy - o.ry); c.rotate(.28); c.drawImage(o.sc, -r * .25, -r * .2, r * .5, o.ry + o.rb + r * .4); }
      }
    }
    c.restore();
    if (ef) snKubbe(c, x, cy, r, o.ry, ef, now); // 17.370: şenlik efekti
  }
  if (typeof window.hrDunyaCiz === 'function') {
    const eskiD = window.hrDunyaCiz;
    window.hrDunyaCiz = function (c, now) {
      const r = eskiD.apply(this, arguments);
      try {
        const t = Date.now();
        if (kalSon() > t) { const k = KXY(), p = wIso(k[0], k[1]); kubbe(c, p[0], p[1], 54, now, snEfekt()); }
        _oyn.forEach(function (e) { const pv = e.u && e.u.pv; if (pv && (+pv.kal || 0) > t) { const p = wIso(e.i, e.j); kubbe(c, p[0], p[1], 46, now, snPvOku(pv).e); } });
      } catch (e) { }
      return r;
    };
  }
  // kalkan açılınca (eşya, büyü ya da saldırı sonrası) krallık kaydı hemen yazılsın
  let _kalYaz = 0, _kalSonYaz = 0;
  setInterval(function () {
    try {
      if (window._pvOk !== 1) return; const v = Math.round(kalSon());
      if (v > Date.now() && Math.abs(v - _kalYaz) > 6e4 && Date.now() - _kalSonYaz > 15000) { _kalYaz = v; _kalSonYaz = Date.now(); yayinla(); }
    } catch (e) { }
  }, 3000);

  const st = document.createElement('style');
  st.textContent = '.oysat{display:flex;flex-direction:column;gap:2px;margin:6px 0 2px;font-size:13px;color:var(--mute)}';
  document.head.appendChild(st);
  window._kmkPvYaz = function () { if (window._pvOk === 1) pvDene(); }; // 17.301: kale komutanı değişince savunma özeti yenilenir
  setTimeout(function () { pvDene(); gelen(true); }, 8000);
  setInterval(function () { try { if (!document.hidden) gelen(false); } catch (e) { } }, 30000);
  setInterval(function () { try { csTick(); } catch (e) { } }, 1000);
  window._oys = { tasima: tasima, yagmaHesap: yagmaHesap, yer: oyYer, gelen: gelen, saldir: saldir, casusGonder: casusGonder, pvVeri: pvVeri, simule: simule, engel: engel, isleSaldiri: isleSaldiri, oy: oy };
})();
