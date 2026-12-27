/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* 17.148: Ortak dünya haritası
   - Hesabıyla giriş yapan her oyuncunun kalesi dünyada sabit, gerçek bir karodadır. Yer bulutta "kk_yer/{i_j}" belgesinde tutulur
     ({ u: uid, t }); bir karoda yalnız bir kale olur (transaction ile alınır), iki kale arasında en az 2 karo boşluk kalır.
   - Herkes herkesi aynı karoda görür: oyuncuharita.js ve loncaharita.js yer için önce kkYerOf(uid)'e bakar.
   - Arazi, bölgeler (köyler), lordlar, kuşatma, dalga ve komşu krallıklar zaten herkes için aynı yerdeydi. Kamp, kaynak ve hayvan
     noktaları da artık dünyaya sabit "yerlerden" seçilir (3×3 karoluk her blokta bir yer): yerler herkes için aynıdır,
     oyuncu kendi kalesine yakın olanları görür.
   - Eski kayıtlar: girişli oyuncunun bulutta yeri yoksa (herkes eskiden 63:63'teydi) ilk açılışta boş bir yere yerleşir;
     yolda ordu varsa dönünce yerleşir. Hedefler, yer imleri ve bölgeler dünya karolarında olduğu için yerinde kalır.
   - Loncaya katılınca lonca kurucusunun yakınına bir kez ücretsiz taşınma teklifi gelir.
   - Giriş yapmamış oyuncu ya da bulut kuralı yoksa (permission-denied) oyun eskisi gibi yerel çalışır. */
(function () {
  const KOL = 'kk_yer', OKU = 5 * 6e4, ARA = 2, MERKEZ = 4;
  const R = { ok: null, m: {}, t: 0, uid: '', mesgul: null, sonHata: 0 };

  function hash(s) { let h = 2166136261; for (let k = 0; k < s.length; k++) { h ^= s.charCodeAt(k); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967295; }
  function anahtar(i, j) { return i + '_' + j; }
  function yolda() { return (S.sefer || []).some(function (m) { return m.kind !== 'gok'; }); }

  async function baglan() {
    if (typeof bulut !== 'function') return null;
    try { return await kkSureli(bulut(), 12000); } catch (e) { return null; }
  }
  // bütün kale yerlerini oku (uid → [i, j, t]); kural yoksa R.ok = false
  async function oku(zorla) {
    if (R.mesgul) return R.mesgul;
    if (!zorla && R.ok !== null && Date.now() - R.t < OKU) return R.ok;
    R.mesgul = (async function () {
      try {
        const h = await baglan(); if (!h) { R.ok = null; return null; }
        R.uid = h.uid;
        const snap = await kkSureli(h.db.collection(KOL).limit(4000).get(), 12000);
        const m = {};
        snap.forEach(function (d) {
          const x = d.data() || {}, p = String(d.id).split('_').map(Number);
          if (!x.u || p.length !== 2 || !isFinite(p[0]) || !isFinite(p[1])) return;
          const o = m[x.u]; if (!o || (+x.t || 0) > o[2]) m[x.u] = [p[0], p[1], +x.t || 0];
        });
        R.m = m; R.ok = true; R.t = Date.now();
        try { const el = $('kmselBig'); if (el) el._h = ''; } catch (e) { }
        return true;
      } catch (e) {
        if (e && e.code === 'permission-denied') { R.ok = false; R.t = Date.now(); return false; }
        R.sonHata = Date.now(); return null;
      } finally { R.mesgul = null; }
    })();
    return R.mesgul;
  }

  // başka bir oyuncunun kalesi bu karoya çok yakın mı?
  function baskasiYakin(i, j, uid) {
    for (const u in R.m) { if (u === uid) continue; const p = R.m[u]; if (Math.abs(p[0] - i) <= ARA && Math.abs(p[1] - j) <= ARA) return u; }
    return '';
  }
  // kalenin kurulabileceği bir karo mu (arazi, bölge, sabit yerler, kendi hedeflerin, öteki kaleler)
  function uygun(i, j, uid) {
    if (i < 3 || j < 3 || i > WN - 4 || j > WN - 4) return false;
    const t = WTILE[i] && WTILE[i][j]; if (t !== 'grass' && t !== 'forest' && t !== 'sand') return false;
    if (Math.hypot(i - WC, j - WC) < MERKEZ || Math.hypot(i - WC, j - WC) > WC - 6) return false;
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (window._wUsed && window._wUsed[(i + a) + ',' + (j + b)]) return false;
    if ((WTERP || []).some(function (p) { return Math.abs(p[0] - i) <= 2 && Math.abs(p[1] - j) <= 2; })) return false;
    if ([WFIX.boss, WFIX.wave].concat(WFIX.lords, WFIX.npc).some(function (p) { return Math.abs(p[0] - i) <= 2 && Math.abs(p[1] - j) <= 2; })) return false;
    if (baskasiYakin(i, j, uid)) return false;
    return true;
  }
  // merkez çevresinde boş yer ara (önce yakın halkalar); tohum aynı kaldıkça aynı sırayla dener
  function yerAra(mi, mj, halkalar, tohum, uid) {
    wEnsure();
    for (const hk of halkalar) {
      for (let k = 0; k < 260; k++) {
        const a = hash(tohum + ':a' + k) * 6.2832, r = hk[0] + hash(tohum + ':r' + k) * (hk[1] - hk[0]);
        const i = Math.round(mi + r * Math.cos(a)), j = Math.round(mj + r * Math.sin(a));
        if (uygun(i, j, uid)) return [i, j];
      }
    }
    return null;
  }
  const BASLA = [[8, 18], [18, 30], [30, 44], [44, 56]];

  // karoyu bulutta al; eski karoyu bırak. 'ok' | 'dolu' | 'yok' (kural yok) | 'ag' (bağlantı yok)
  async function talep(i, j) {
    const h = await baglan(); if (!h) return 'ag';
    await oku(true);
    if (R.ok === false) return 'yok'; if (R.ok !== true) return 'ag';
    if (baskasiYakin(i, j, h.uid)) return 'dolu';
    const ref = h.db.collection(KOL).doc(anahtar(i, j)), t = Date.now();
    try {
      await kkSureli(h.db.runTransaction(async function (tx) {
        const d = await tx.get(ref);
        if (d.exists && (d.data() || {}).u !== h.uid) throw { code: 'dolu' };
        if (!d.exists) tx.set(ref, { u: h.uid, t: t });
      }), 12000);
    } catch (e) {
      if (e && e.code === 'dolu') { await oku(true); return 'dolu'; }
      if (e && e.code === 'permission-denied') { R.ok = false; return 'yok'; }
      return 'ag';
    }
    const eski = R.m[h.uid]; R.m[h.uid] = [i, j, t];
    birak(h, i, j, eski);
    return 'ok';
  }
  // bu oyuncunun öteki karo belgelerini sil (taşınınca)
  async function birak(h, i, j, eski) {
    try {
      const snap = await kkSureli(h.db.collection(KOL).where('u', '==', h.uid).get(), 12000);
      snap.forEach(function (d) { if (d.id !== anahtar(i, j)) d.ref.delete().catch(function () { }); });
    } catch (e) { if (eski && (eski[0] !== i || eski[1] !== j)) try { h.db.collection(KOL).doc(anahtar(eski[0], eski[1])).delete().catch(function () { }); } catch (x) { } }
  }

  // kaleyi yerel olarak yeni karoya koy (kale taşımanın sayaç ve bedeli olmadan)
  function yerles(i, j, neden) {
    const eski = KXY().slice();
    S.kxy = [i, j];
    // kalenin çevresindeki, yola çıkmamış kamp/kaynak/hayvanlar yeni kalenin çevresindeki yerlere geçsin
    const mes = {}; (S.sefer || []).forEach(function (m) { if (m.target != null) mes[m.target] = 1; });
    (S.mobj || []).forEach(function (o) { if (!mes[o.id]) { delete o.tx; delete o.ty; } });
    try { if (typeof sisAc === 'function') sisAc(i, j, 9); } catch (e) { }
    WTERC = null;
    try { save(); } catch (e) { }
    try { const el = $('kmselBig'); if (el) el._h = ''; render(); } catch (e) { }
    if (neden) {
      const msg = '🌍 ' + kkL('Ortak dünya haritası: kalen ', 'Shared world map: your castle ') + eski[0] + ':' + eski[1] + ' → ' + i + ':' + j;
      try { postaEkle('krallik', msg, neden, { ik: '🌍' }); } catch (e) { }
      try { toast(msg); } catch (e) { }
    }
  }

  // açılışta ve arada bir: bulut yeri ile yerel kaleyi eşitle, yeri olmayan eski kaydı yerleştir
  let esMesgul = false;
  async function esitle() {
    if (esMesgul || typeof S === 'undefined' || !S || !S.lv) return; esMesgul = true;
    try {
      const ok = await oku(); if (ok !== true || !R.uid) return;
      const ben = R.m[R.uid], k = KXY();
      if (ben) {
        if ((ben[0] !== k[0] || ben[1] !== k[1]) && !yolda()) yerles(ben[0], ben[1], '');
        return;
      }
      if (yolda()) return; // ordu dönünce yerleşir
      let hedef = null;
      if (Array.isArray(S.kxy) && Math.hypot(k[0] - WC, k[1] - WC) >= MERKEZ && uygun(k[0], k[1], R.uid)) hedef = k.slice();
      for (let deneme = 0; deneme < 4; deneme++) {
        if (!hedef) hedef = yerAra(WC, WC, BASLA, 'kk:' + R.uid + ':' + deneme, R.uid);
        if (!hedef) return;
        const r = await talep(hedef[0], hedef[1]);
        if (r === 'ok') {
          const ayni = hedef[0] === k[0] && hedef[1] === k[1];
          if (!ayni) yerles(hedef[0], hedef[1], kkL('Artık bütün oyuncular aynı dünya haritasında, herkes kendi gerçek karosunda. Kalen boş bir yere yerleşti; bölgeler, lordlar ve komşu krallıklar yerinde. Kaleni günlük ücretsiz taşıma hakkınla istediğin boş yere götürebilirsin.', 'All players now share one world map, each on a real tile. Your castle settled on a free tile; regions, lords and neighbours stayed where they were. You can move it anywhere free with your daily free move.'));
          return;
        }
        if (r !== 'dolu') return;
        hedef = null;
      }
    } finally { esMesgul = false; }
  }
  setTimeout(function () { esitle(); }, 6000);
  setInterval(function () { try { if (!document.hidden) esitle(); } catch (e) { } }, 60000);

  window.kkYerOf = function (uid) { const p = R.ok === true && R.m[uid]; return p ? [p[0], p[1]] : null; };
  window.kkOrtakHarita = { R: R, oku: oku, talep: talep, uygun: uygun, yerAra: yerAra, esitle: esitle, yakin: baskasiYakin, yerler: function () { return yerler(); } };

  /* ---------- kale taşımada bulut kontrolü (kaletasi.js kkKaleTasiOnce'yi çağırır) ---------- */
  // ok → taşı; false → durdur (nedeni toast)
  window.kkKaleTasiOnce = async function (i, j) {
    const h = await baglan(); if (!h) return true; // giriş yok: yerel
    const r = await talep(i, j);
    if (r === 'ok' || r === 'yok') return true;
    if (r === 'dolu') { toast('🏰 ' + kkL('Bu karonun yakınında başka bir oyuncunun kalesi var', 'Another player’s castle is too close to this tile')); return false; }
    toast('🌐 ' + kkL('Ortak haritaya bağlanılamadı, biraz sonra yeniden dene', 'Could not reach the shared map, try again shortly')); return false;
  };
  window.kkYerDolu = function (i, j) { return R.ok === true ? !!baskasiYakin(i, j, R.uid) : false; };

  /* ---------- sabit kamp / kaynak / hayvan yerleri ---------- */
  // her 3×3 blokta bir yer; yerin karosu blok içinde dünya karosuna göre sabit
  let YER = null;
  function yerler() {
    if (YER) return YER; wEnsure(); YER = [];
    for (let bi = 0; bi * 3 < WN; bi++) for (let bj = 0; bj * 3 < WN; bj++) {
      const i = bi * 3 + Math.floor(wHash(bi * 7 + 3, bj * 11 + 5) * 3), j = bj * 3 + Math.floor(wHash(bj * 13 + 1, bi * 5 + 9) * 3);
      if (i < 2 || j < 2 || i > WN - 3 || j > WN - 3) continue;
      const t = WTILE[i][j]; if (t === 'water' || t === 'sea') continue;
      let bos = true; for (let a = -1; a <= 1 && bos; a++) for (let b = -1; b <= 1; b++) if (window._wUsed && window._wUsed[(i + a) + ',' + (j + b)]) { bos = false; break; }
      if (!bos) continue;
      YER.push([i, j, t]);
    }
    return YER;
  }
  function ister(o) { return o.k === 'camp' ? ['grass', 'sand'] : o.k === 'hay' ? (o.t === 'mamut' || o.t === 'kaplan' ? ['grass', 'forest', 'mount'] : ['forest', 'grass']) : o.r === 'w' ? ['forest'] : o.r === 'g' ? ['mount', 'sand'] : ['mount']; }
  if (typeof wObjPos === 'function') {
    const eskiP = wObjPos;
    wObjPos = function (o) {
      if (o.tx != null && o.ty != null) return [o.tx, o.ty];
      try {
        const K = KXY(), rmx = Math.max(11, Math.min(WC - 6, 14 + (o.lv || 1) * 1.1)), want = ister(o), dolu = [];
        (S.mobj || []).forEach(function (x) { if (x !== o && x.tx != null) dolu.push([x.tx, x.ty]); });
        for (const u in R.m) dolu.push(R.m[u]);
        const tum = yerler(), aday = [];
        for (let gec = 0; gec < 2 && !aday.length; gec++) tum.forEach(function (p) {
          const d = Math.hypot(p[0] - K[0], p[1] - K[1]); if (d < 4 || d > rmx) return;
          if (!gec && want.indexOf(p[2]) < 0) return;
          if (Math.abs(p[0] - K[0]) <= 2 && Math.abs(p[1] - K[1]) <= 2) return;
          if (dolu.some(function (q) { return Math.abs(q[0] - p[0]) < 3 && Math.abs(q[1] - p[1]) < 3; })) return;
          if ((WTERP || []).some(function (q) { return Math.abs(q[0] - p[0]) <= 1 && Math.abs(q[1] - p[1]) <= 1; })) return;
          aday.push(p);
        });
        if (aday.length) {
          // aynı kimlikli hedef aynı yere düşer; yakın yerler biraz daha olası
          let en = null, ep = 1e9; const id = String(o.id || '');
          aday.forEach(function (p) { const s = hash(id + '@' + p[0] + '_' + p[1]) * (1 + Math.hypot(p[0] - K[0], p[1] - K[1]) / rmx); if (s < ep) { ep = s; en = p; } });
          o.tx = en[0]; o.ty = en[1]; return [o.tx, o.ty];
        }
      } catch (e) { }
      return eskiP.apply(this, arguments);
    };
  }

  /* ---------- loncaya katılınca kurucunun yanına ücretsiz taşınma ---------- */
  function teklifAc(kurucu, ad) {
    const p = window.kkYerOf(kurucu); if (!p || !R.uid || kurucu === R.uid) return;
    const k = KXY(); if (Math.hypot(k[0] - p[0], k[1] - p[1]) <= 8) return;
    const yer = yerAra(p[0], p[1], [[3, 6], [6, 10], [10, 14]], 'lc:' + R.uid + ':' + kurucu, R.uid); if (!yer) return;
    S.lcTasi = { k: kurucu, i: yer[0], j: yer[1], son: Date.now() + 3 * 864e5 }; try { save(); } catch (e) { }
    if (typeof kkMAc !== 'function') return;
    kkMAc('🌍 ' + kkL('Lonca arkadaşlarının yanına taşın', 'Move next to your guild'),
      '<p class="eff" style="margin:0 0 12px">' + kkL('Lonca kurucusu <b>' + kkEsc(ad || 'Lonca') + '</b> ' + p[0] + ':' + p[1] + ' karosunda. Kaleni bir kereye mahsus <b>ücretsiz</b> olarak yakınındaki ' + yer[0] + ':' + yer[1] + ' karosuna taşıyabilirsin; günlük ücretsiz taşıma hakkın da harcanmaz. Teklif 3 gün geçerli, Lonca sekmesinden de kullanabilirsin.', 'Your guild founder <b>' + kkEsc(ad || 'Guild') + '</b> is at ' + p[0] + ':' + p[1] + '. You can move your castle <b>for free</b>, once, to ' + yer[0] + ':' + yer[1] + ' nearby; your daily free move is not used. The offer lasts 3 days and is also in the Guild tab.') + '</p>' +
      '<div class="btns" style="justify-content:flex-end"><button class="sm g" data-mx="1">' + kkL('Sonra', 'Later') + '</button><button class="sm" data-lct="1">🏰 ' + kkL('Ücretsiz taşın', 'Move for free') + '</button></div>',
      function (e, b) { if (b && b.dataset.lct) { kkMKapat(); lcTasi(); } });
  }
  async function lcTasi() {
    const o = S.lcTasi; if (!o || o.son < Date.now()) { delete S.lcTasi; return toast(kkL('Teklifin süresi doldu', 'The offer has expired')); }
    if (yolda()) return toast(kkL('Yolda ordu varken kale taşınamaz', 'You can’t move while armies are marching'));
    await oku(true);
    let yer = [o.i, o.j];
    if (!uygun(yer[0], yer[1], R.uid)) { const p = window.kkYerOf(o.k); yer = p && yerAra(p[0], p[1], [[3, 6], [6, 10], [10, 14]], 'lc2:' + R.uid + ':' + Date.now(), R.uid); }
    if (!yer) return toast(kkL('Lonca kurucusunun yakınında boş yer kalmadı', 'No free tile left near the guild founder'));
    const r = await talep(yer[0], yer[1]);
    if (r !== 'ok') return toast(r === 'dolu' ? kkL('O yer az önce doldu, yeniden dene', 'That tile was just taken, try again') : kkL('Ortak haritaya bağlanılamadı', 'Could not reach the shared map'));
    delete S.lcTasi;
    yerles(yer[0], yer[1], kkL('Lonca arkadaşlarının yanına ücretsiz taşındın.', 'You moved next to your guild for free.'));
    try { sfx('win'); } catch (e) { }
  }
  window.kkLcTasi = lcTasi;
  document.addEventListener('click', function (e) {
    const b = e.target && e.target.closest ? e.target.closest('[data-lct2]') : null; if (!b) return;
    e.preventDefault(); lcTasi();
  }, true);
  if (typeof loncaKatil === 'function') {
    const eskiK = loncaKatil;
    window.loncaKatil = loncaKatil = async function () {
      const once = kAyar.lonca, r = await eskiK.apply(this, arguments);
      try {
        if (kAyar.lonca && kAyar.lonca !== once && typeof kkLoncaOku === 'function') {
          await oku(true);
          const g = await kkLoncaOku(); const kur = g && g.g && g.g.kurucu, uy = (g && g.g && g.g.uyeler) || {};
          if (kur) teklifAc(kur, (uy[kur] || {}).ad);
        }
      } catch (e) { }
      return r;
    };
  }
  // Lonca sekmesinde süresi bitmemiş teklif için düğme
  if (typeof loncaYenile === 'function') {
    const eskiY = loncaYenile;
    window.loncaYenile = loncaYenile = async function () {
      const r = await eskiY.apply(this, arguments);
      try {
        const o = S.lcTasi, el = $('loncav');
        if (o && o.son > Date.now() && kAyar.lonca && el && !el.querySelector('[data-lct2]')) {
          const d = document.createElement('article'); d.className = 'card';
          d.innerHTML = '<p class="eff" style="margin:0 0 8px">🌍 ' + kkL('Lonca kurucusunun yanına bir kez ücretsiz taşınabilirsin (' + o.i + ':' + o.j + ').', 'You can move next to your guild founder once for free (' + o.i + ':' + o.j + ').') + '</p><div class="btns"><button class="sm" data-lct2="1">🏰 ' + kkL('Ücretsiz taşın', 'Move for free') + '</button></div>';
          el.insertBefore(d, el.firstChild);
        }
      } catch (e) { }
      return r;
    };
  }
})();
