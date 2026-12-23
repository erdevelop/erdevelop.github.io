/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* 17.323: Ortak kaynak alanları (Erdal: eklenebilecekler listesinden 13, "Alanları oyuncularla ortak yap")
   Haritadaki kaynak alanları (Kereste alanı, Taş ocağı, Demir madeni, Altın madeni) artık bütün oyuncular için aynıdır
   ve başka oyuncular topladıkça azalır.
   · Nerede, ne: ortak haritanın sabit yerlerinden (ortakharita.js yerler, her 3×3 blokta bir yer) hangilerinde alan olduğu ve
     alanın türü yalnız yerin karosundan ve saat diliminden hesaplanır (OAL_SURE = 3 saat; 17.326). Yani aynı saatte herkes aynı karoda
     aynı alanı görür; hiçbir şey yazmaya gerek kalmaz. Oyuncu kalesine en yakın OAL_EN (8) alanı görür. Saat dilimi bitince
     alanlar yenilenir (yoldaki kafilenin alanı dönene kadar kalır).
   · Seviye ve miktar oyuncuya göredir (dalgana göre, eskisi gibi): yeni oyuncu ile eski oyuncu aynı alandan kendi ölçüsünde toplar.
   · Ortak olan, alanın tükenme oranıdır: kk_alan/{i_j_dilim} = { k: 'dilim:bölge', f: 0–1, t }. Biri topladığında f, topladığının
     kendi alanına oranı kadar artar (işlemle); herkes kalan miktarı max × (1 − f) olarak görür. f yalnız artabilir.
   · Okuma: harita açıkken 2 dakikada bir, yalnız kalenin çevresindeki bölgelerin (32 karoluk) o saatteki belgeleri.
   · Giriş yapılmamışsa ya da kural yoksa alanlar yine aynı yerde çıkar, yalnız tükenme paylaşılmaz (eskisi gibi yerel).
   · "Kaynak ara" ile bulunan alanlar (harita.js w2Find) eskisi gibi kişiseldir.
   harita.js ensureMapObj artık kendisi kaynak alanı üretmez (oalAktif). Kimlik: 'a' + i + '_' + j + '_' + dilim. Önek oal / OAL_. */
(function () {
  const KOL = 'kk_alan', OAL_SURE = 3 * 36e5, OAL_EN = 8, OAL_R0 = 4, OAL_R1 = 17, OAL_P = .3, OAL_BOLGE = 32, OKU = 2 * 6e4, ESKI = 6 * 36e5;
  const C = { f: {}, o: {}, uid: '', t: 0, ok: null, mesgul: 0, sil: 0 }; // 17.330: o = alanda toplayan oyuncu (kaynaksavas.js)

  function hash(s) { let h = 2166136261; for (let k = 0; k < s.length; k++) { h ^= s.charCodeAt(k); h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; }
  function dilim(t) { return Math.floor((t || Date.now()) / OAL_SURE); }
  function kimlik(i, j, d) { return 'a' + i + '_' + j + '_' + d; }
  function coz(id) { const m = /^a(\d+)_(\d+)_(\d+)$/.exec(String(id || '')); return m ? { i: +m[1], j: +m[2], d: +m[3] } : null; }
  function bolge(i, j) { return Math.floor(i / OAL_BOLGE) + '.' + Math.floor(j / OAL_BOLGE); }
  // tür araziye göre: ormanda kereste, dağda taş / demir / altın, kumda altın / taş, çayırda kereste / taş
  function tur(i, j, d, t) {
    const x = hash('t' + i + '_' + j + '_' + d);
    let r = t === 'forest' ? 'w' : t === 'mount' ? (x < .45 ? 's' : x < .8 ? 'i' : 'g') : t === 'sand' ? (x < .5 ? 'g' : 's') : (x < .5 ? 'w' : x < .8 ? 's' : x < .93 ? 'i' : 'g');
    try { if (r === 'i' && stg(S.lv) < 2) r = 's'; } catch (e) { }
    return r;
  }
  function yerler() { try { return (window.kkOrtakHarita && kkOrtakHarita.yerler) ? kkOrtakHarita.yerler() : []; } catch (e) { return []; } }
  window.oalAktif = function () { return yerler().length > 0; };

  // kalenin çevresinde bu saat diliminde alan olan yerler (en yakın OAL_EN)
  let AD = null;
  function adaylar(d) {
    const K = KXY(), L = [], dolu = [], anah = d + ':' + K[0] + ':' + K[1];
    if (AD && AD.k === anah && Date.now() - AD.t < 6e4) return AD.L;
    try { const R = window.kkOrtakHarita && kkOrtakHarita.R; if (R && R.m) for (const u in R.m) dolu.push(R.m[u]); } catch (e) { }
    yerler().forEach(function (p) {
      const u = Math.hypot(p[0] - K[0], p[1] - K[1]); if (u < OAL_R0 || u > OAL_R1) return;
      if (hash('v' + p[0] + '_' + p[1] + '_' + d) >= OAL_P) return;
      if (dolu.some(function (q) { return Math.abs(q[0] - p[0]) < 2 && Math.abs(q[1] - p[1]) < 2; })) return;
      try { if ((WTERP || []).some(function (q) { return Math.abs(q[0] - p[0]) <= 1 && Math.abs(q[1] - p[1]) <= 1; })) return; } catch (e) { }
      L.push([p[0], p[1], u, p[2]]);
    });
    L.sort(function (a, b) { return a[2] - b[2]; });
    AD = { k: anah, t: Date.now(), L: L };
    return L;
  }
  function kalanOran(id) { const f = C.f[id]; return f > 0 ? Math.max(0, 1 - f) : 1; }
  function rakip(id) { return typeof ksRakipVar === 'function' && ksRakipVar({ id: id, k: 'res', oal: 1 }); }
  // S.mobj'daki ortak alanları bu saat dilimine göre kur ve ortak tükenmeyi uygula
  function esitle() {
    if (!Array.isArray(S.mobj) || !window.oalAktif()) return;
    const now = Date.now(), d = dilim(now), busy = {}; (S.sefer || []).forEach(function (m) { if (m.kind === 'obj') busy[m.target] = 1; });
    (S.npcY || []).forEach(function (y) { if (y.ph === 'work') busy[y.o] = 1; }); // 17.344: NPC toplarken alan yenilenmez
    if (!S.oalB || S.oalB.d !== d) S.oalB = { d: d, b: {} }; // bu dilimde tükettiğin alanlar yeniden çıkmasın
    // eski dilimin alanları (yolda kafile yoksa) kalkar
    S.mobj = S.mobj.filter(function (o) { const c = o.k === 'res' && coz(o.id); return !c || c.d === d || busy[o.id]; });
    const var_ = {}; S.mobj.forEach(function (o) { var_[o.id] = o; });
    const w = Math.max(1, S.wave || 1);
    let say = S.mobj.filter(function (o) { const c = o.oal && coz(o.id); return c && c.d === d; }).length;
    adaylar(d).forEach(function (p) {
      if (say >= OAL_EN) return;
      const id = kimlik(p[0], p[1], d); if (var_[id] || (S.oalB.b[id] && !rakip(id))) return;
      if (S.mobj.some(function (o) { return o.tx != null && Math.abs(o.tx - p[0]) < 2 && Math.abs(o.ty - p[1]) < 2; })) return; // kamp / hayvan / kişisel alan
      const r = tur(p[0], p[1], d, p[3]), o = resYeni({ r: r }, 1 + Math.floor(hash('l' + id) * resSvMax())), amt = Math.round(o.max * kalanOran(id));
      if (amt < 1 && !rakip(id)) return;
      S.mobj.push({ id: id, k: 'res', lv: o.lv, r: r, e: (d + 1) * OAL_SURE, amt: amt, max: o.max, mn: o.mn, v: 3, tx: p[0], ty: p[1], oal: 1 }); say++; // 17.326: Sv 1–4, üretime bağlı
    });
    // ortak tükenme: başkalarının topladığı kadar azalt
    S.mobj.forEach(function (o) {
      if (!o.oal || !o.max) return; const ust = Math.round(o.max * kalanOran(o.id));
      if (o.amt > ust) o.amt = ust;
      if (o.amt < 1) S.oalB.b[o.id] = 1;
    });
  }
  window.oalEsitle = esitle;

  /* ---------- bulut: tükenme oranı ---------- */
  async function baglan() { if (typeof bulut !== 'function') return null; try { return await kkSureli(bulut(), 12000); } catch (e) { return null; } }
  function bolgeler(d) {
    const K = KXY(), S2 = {}; [[-1, -1], [-1, 1], [1, -1], [1, 1], [0, 0]].forEach(function (q) { S2[d + ':' + bolge(Math.max(0, K[0] + q[0] * OAL_R1), Math.max(0, K[1] + q[1] * OAL_R1))] = 1; });
    return Object.keys(S2).slice(0, 9);
  }
  async function oku(zorla) {
    if (C.mesgul || C.ok === false || (!zorla && Date.now() - C.t < OKU)) return;
    C.mesgul = 1;
    try {
      const h = await baglan(); if (!h) return; const d = dilim();
      const snap = await kkSureli(h.db.collection(KOL).where('k', 'in', bolgeler(d)).get(), 12000), F = {}, O = {};
      C.uid = h.uid || C.uid;
      snap.forEach(function (x) { const v = x.data() || {}, c = /^(\d+)_(\d+)_(\d+)$/.exec(x.id); if (!c) return; const id = kimlik(+c[1], +c[2], +c[3]); if (+v.f > 0) F[id] = Math.min(1, +v.f); if (v.o && typeof v.o === 'object' && v.o.u && +v.o.t1 > Date.now()) O[id] = v.o; });
      C.o = O;
      // yerelde bilinen (az önce yazılan) daha büyük oranı koru
      for (const id in C.f) { const c = coz(id); if (c && c.d === d && C.f[id] > (F[id] || 0)) F[id] = C.f[id]; }
      C.f = F; C.t = Date.now(); C.ok = true; esitle();
      if (!C.sil) { C.sil = 1; temizle(h); }
    } catch (e) { if (/permission/i.test(String(e && (e.code || e.message)))) C.ok = false; C.t = Date.now(); }
    finally { C.mesgul = 0; }
  }
  // 3 saatten eski belgeleri sil (oturumda bir kez, en çok 20)
  function temizle(h) {
    try {
      h.db.collection(KOL).where('t', '<', new Date(Date.now() - ESKI)).limit(20).get().then(function (s) { s.forEach(function (x) { x.ref.delete().catch(function () { }); }); }).catch(function () { });
    } catch (e) { }
  }
  /* 17.351: yaz ve isgal aynı belgeye aynı anda yazınca ikincisi eski f ile gidiyor, kural (f azalamaz) reddediyordu: toplayan birlik
     başkalarına görünmüyor ya da ortak alan oturum boyunca kapanıyordu. Yazmalar sıraya girer, ret gelirse güncel belgeyle iki kez daha denenir. */
  let sira = Promise.resolve();
  function yazSira(h, fn) {
    const is = async function () {
      for (let n = 0; ; n++) {
        try { return await kkSureli(h.db.runTransaction(fn), 12000); }
        catch (e) { if (n > 1 || !/permission|aborted|failed-precondition/i.test(String(e && (e.code || e.message)))) throw e; await new Promise(function (r) { setTimeout(r, 300 + 500 * n); }); }
      }
    };
    const p = sira.then(is, is); sira = p.catch(function () { }); return p;
  }
  // toplanan pay kadar oranı artır
  async function yaz(id, pay) {
    const c = coz(id); if (!c || !(pay > 0) || C.ok === false) return;
    C.f[id] = Math.min(1, (C.f[id] || 0) + pay);
    try {
      const h = await baglan(); if (!h) return;
      const ref = h.db.collection(KOL).doc(c.i + '_' + c.j + '_' + c.d), k = c.d + ':' + bolge(c.i, c.j);
      await yazSira(h, async function (tx) {
        const x = await tx.get(ref), f0 = x.exists ? Math.max(0, +(x.data() || {}).f || 0) : 0, f1 = Math.min(1, Math.round((f0 + pay) * 1e4) / 1e4);
        tx.set(ref, { k: k, f: Math.max(f0, f1), t: firebase.firestore.FieldValue.serverTimestamp() }, { merge: true }); // 17.330: toplayan oyuncu (o) korunur
        C.f[id] = Math.max(C.f[id] || 0, f1);
      });
    } catch (e) { if (/permission/i.test(String(e && (e.code || e.message)))) C.ok = false; }
  }
  // 17.330: alanda toplayan oyuncuyu yaz (kosul(eskiO) false ise yazmaz). Kural 'o'yu kabul etmezse sessizce geçer.
  async function isgal(id, occ, kosul) {
    const c = coz(id); if (!c) return false;
    try {
      const h = await baglan(); if (!h) return false; C.uid = h.uid || C.uid; if (occ && !occ.u) occ.u = h.uid;
      const ref = h.db.collection(KOL).doc(c.i + '_' + c.j + '_' + c.d), k = c.d + ':' + bolge(c.i, c.j);
      let ok = false;
      await yazSira(h, async function (tx) {
        const x = await tx.get(ref), v = x.exists ? (x.data() || {}) : {}, eo = v.o && +v.o.t1 > Date.now() ? v.o : null;
        if (kosul && !kosul(eo)) return;
        tx.set(ref, { k: k, f: Math.max(0, Math.min(1, +v.f || 0)), t: firebase.firestore.FieldValue.serverTimestamp(), o: occ || null });
        ok = true;
      });
      if (ok) { if (occ) C.o[id] = occ; else delete C.o[id]; }
      return ok;
    } catch (e) { return false; }
  }
  window._oal = { C: C, adaylar: adaylar, dilim: dilim, kimlik: kimlik, tur: tur, oku: oku, yaz: yaz, hash: hash, isgal: isgal };

  /* ---------- oyuna bağlantı ---------- */
  if (typeof ensureMapObj === 'function') {
    const eski = ensureMapObj;
    ensureMapObj = function () { const r = eski.apply(this, arguments); try { esitle(); } catch (e) { } return r; };
  }
  // toplama: kafile / ordu alana varınca alınan miktarın alana oranı ortak belgeye yazılır
  if (typeof seferCoz0 === 'function') {
    const eski = seferCoz0;
    seferCoz0 = function (m) {
      let o = null, a0 = 0;
      try { if (m && m.kind === 'obj') { o = (S.mobj || []).find(function (x) { return x.id === m.target; }); if (o && o.oal) { esitle(); a0 = o.amt; } else o = null; } } catch (e) { o = null; }
      const r = eski.apply(this, arguments);
      try { if (o && o.max > 0) { const al = Math.max(0, a0 - o.amt); if (al > 0) yaz(o.id, al / o.max); if (o.amt < 1 && S.oalB) S.oalB.b[o.id] = 1; } } catch (e) { }
      try { if (o && m.res && !m.ky && m.loot && m.work > 0 && typeof ksIsgalYaz === 'function') ksIsgalYaz(m, o); } catch (e) { } // 17.330: herkes toplayan birliği görsün
      return r;
    };
  }
  // alan kartında "ortak alan" notu
  if (typeof w2Card === 'function') {
    const eski = w2Card;
    w2Card = function () {
      let h = eski.apply(this, arguments);
      try {
        if (window.selKind === 'obj' && typeof h === 'string') {
          const E = wEnts().find(wSelIs), o = E && E.o;
          if (o && o.oal) {
            const top = o.max > 0 ? Math.round((1 - o.amt / o.max) * 100) : 0;
            const not = '<p class="eff" style="margin:6px 0 0"><small>🌍 ' + kkL('Ortak alan: yakınındaki bütün oyuncular bu alanı görür ve topladıkça azalır' + (top > 0 ? ' (şimdiye kadar %' + top + ' toplandı)' : '') + '. Alan ' + tm(Math.max(0, (o.e - Date.now()) / 1000)) + ' sonra yenilenir.', 'Shared site: every player nearby sees it and it shrinks as they gather' + (top > 0 ? ' (' + top + '% gathered so far)' : '') + '. It renews in ' + tm(Math.max(0, (o.e - Date.now()) / 1000)) + '.') + '</small></p>';
            const i = h.indexOf('</p>'); if (i > 0) h = h.slice(0, i + 4) + not + h.slice(i + 4);
          }
        }
      } catch (e) { }
      return h;
    };
  }
  // harita açıkken 2 dakikada bir, kapalıyken kafile yoldaysa 5 dakikada bir oku
  setInterval(function () {
    try {
      if (typeof S === 'undefined' || !S || !S.basla || document.hidden || !window.oalAktif()) return;
      const yolda = (S.sefer || []).some(function (m) { const o = m.kind === 'obj' && (S.mobj || []).find(function (x) { return x.id === m.target; }); return o && o.oal; });
      if (window.mapOpen) oku(false); else if (yolda && Date.now() - C.t > 5 * 6e4) oku(true);
    } catch (e) { }
  }, 10000);
})();
