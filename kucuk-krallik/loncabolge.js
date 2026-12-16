/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* 17.152: Lonca bölgeleri dünya haritasında
   - Bayrak (loncabayrak.js) üyenin kalesine dikilir: dalgalanan her bayrak, kalenin çevresinde LBG_R karoluk toprak açar.
     Loncanın bütün bayraklı kalelerinin toprağı birleşir, haritada lonca rengiyle boyanır ve sınırı çizilir.
   - Bonuslar yalnız bölgenin İÇİNDE işler:
       · Toplama: lonca bölgesindeki kaynak alanlarında toplama hızı +%3 × bayrak (en çok +%30); askerler ve köylü kafileleri.
       · Savunma: kalesi loncasının bölgesinde olan üye (bayrağı olmasa da) baskınlarda savunma +%10.
   - Öteki loncaların bölgeleri de görünür (guilds koleksiyonu okunur, kural gerekmez; yerler kk_yer'den).
     İki loncanın toprağı çakışırsa karo en yakın bayrağın loncasına düşer.
   - Yeni bulut alanı ya da kural yok: bayraklar zaten guilds/{kod}.uyeler.{uid}.byr, kale yerleri kk_yer.
   Okuma: açılıştan 8 sn sonra, sonra en sık 5 dakikada bir (harita açıkken 2 dakikada bir). */
(function () {
  const R = 8, OKU = 5 * 6e4, OKU_H = 2 * 6e4, SAV = .10, BEN_RENK = '#3E6FA8';
  const RENK = ['#B4472F', '#8B4FA8', '#C98A1E', '#2F8F6B', '#A8436F', '#6A7A2A', '#3F8FA8', '#9C5A2E'];
  const C = { t: 0, mesgul: false, L: [], uid: '', ver: 0 };
  let G = null; // { own: Int16Array (lonca indeksi + 1), loncalar: [...], ver }

  function hash(s) { let h = 2166136261; for (let k = 0; k < s.length; k++) { h ^= s.charCodeAt(k); h = Math.imul(h, 16777619); } return (h >>> 0); }
  function benimKod() { return (typeof kAyar !== 'undefined' && kAyar.lonca) || ''; }
  function yerOf(uid) {
    if (uid && uid === C.uid) return KXY().slice();
    const g = typeof kkYerOf === 'function' && kkYerOf(uid); if (g) return g;
    try { const lc = typeof _lhrC === 'function' && _lhrC(); if (lc && lc.yer && lc.yer[uid]) return lc.yer[uid]; } catch (e) { }
    return null;
  }

  /* ---------- bulut: loncalar ---------- */
  async function oku(zorla) {
    if (C.mesgul || typeof bulut !== 'function') return;
    const ara = window.mapOpen ? OKU_H : OKU; if (!zorla && Date.now() - C.t < ara) return;
    C.mesgul = true;
    try {
      const h = await kkSureli(bulut(), 12000); if (!h) { C.t = Date.now(); return; }
      C.uid = h.uid;
      const L = {}, now = Date.now();
      function ekle(id, g) {
        const uy = (g && g.uyeler) || {}, b = [];
        Object.keys(uy).forEach(function (u) { const x = uy[u] || {}; if ((+x.byr || 0) > now) b.push({ u: u, e: +x.byr, ad: String(x.ad || 'Lord').slice(0, 24) }); });
        L[id] = { id: id, ad: String((g && g.ad) || id).slice(0, 24), arma: (g && g.arma) || '', b: b, uy: Object.keys(uy) };
      }
      try { const snap = await kkSureli(h.db.collection('guilds').limit(120).get(), 12000); snap.forEach(function (d) { ekle(d.id, d.data() || {}); }); } catch (e) { }
      const kod = benimKod();
      if (kod && !L[kod]) { try { const s = await kkSureli(h.db.collection('guilds').doc(kod).get(), 12000); if (s.exists) ekle(kod, s.data() || {}); } catch (e) { } }
      C.L = Object.keys(L).map(function (k) { return L[k]; }).filter(function (x) { return x.b.length; });
      C.t = Date.now(); C.ver++; G = null;
      try { const el = $('kmselBig'); if (el) el._h = ''; } catch (e) { }
    } catch (e) { C.t = Date.now() - OKU + 6e4; }
    finally { C.mesgul = false; }
  }

  /* ---------- toprak ızgarası ---------- */
  // bayrak merkezleri: her loncanın bayraklı üyelerinin kaleleri (kendi bayrağın bulut okunamasa da yerelden)
  function merkezler() {
    const now = Date.now(), kod = benimKod(), M = [], lon = [];
    const liste = C.L.slice();
    if (kod && !liste.some(function (x) { return x.id === kod; }) && S.byr && S.byr.e > now) liste.push({ id: kod, ad: (S.byr && S.byr.ad) || kod, b: [{ u: C.uid || '_ben', e: S.byr.e }], uy: [] });
    liste.forEach(function (l) {
      const ben = l.id === kod, n = lon.length;
      const o = { id: l.id, ad: l.ad, arma: l.arma, ben: ben, renk: ben ? BEN_RENK : RENK[hash(l.id) % RENK.length], m: [] };
      l.b.forEach(function (b) {
        if (b.e <= now) return;
        const p = b.u === '_ben' ? KXY().slice() : yerOf(b.u); if (!p) return;
        o.m.push([p[0], p[1], b.u]); M.push([p[0], p[1], n]);
      });
      if (ben && S.byr && S.byr.e > now && !o.m.some(function (q) { return q[2] === C.uid || q[2] === '_ben'; })) { const k = KXY(); o.m.push([k[0], k[1], C.uid || '_ben']); M.push([k[0], k[1], n]); }
      if (o.m.length) lon.push(o); // M'deki n, lon içindeki sırayla aynı
    });
    return { M: M, lon: lon };
  }
  function izgara() {
    const imza = C.ver + '|' + KXY().join(':') + '|' + ((S.byr && S.byr.e) || 0) + '|' + benimKod() + '|' + Math.floor(Date.now() / 6e4);
    if (G && G.imza === imza) return G;
    const r = merkezler(), own = new Int16Array(WN * WN), dmin = new Float32Array(WN * WN).fill(1e9);
    r.M.forEach(function (p) {
      for (let a = -R; a <= R; a++) for (let b = -R; b <= R; b++) {
        const i = p[0] + a, j = p[1] + b; if (i < 0 || j < 0 || i >= WN || j >= WN) continue;
        const d = Math.hypot(a, b); if (d > R + .35) continue;
        const k = i * WN + j; if (d < dmin[k]) { dmin[k] = d; own[k] = p[2] + 1; }
      }
    });
    G = { imza: imza, own: own, lon: r.lon };
    return G;
  }
  function sahip(i, j) { if (i < 0 || j < 0 || i >= WN || j >= WN) return null; const g = izgara(), v = g.own[i * WN + j]; return v ? g.lon[v - 1] : null; }
  function benimBolge(i, j) { const s = sahip(i, j); return !!(s && s.ben); }
  window.lbgSahip = sahip; window.lbgIcinde = benimBolge; window.lbgOku = oku; window._lbgC = function () { return { C: C, G: izgara() }; };

  /* ---------- toplama bonusu yalnız bölgede ---------- */
  // loncabayrak.js RESRATE'i byrCarp() ile çarpar; byrCarp, kkByrYer ayarlıysa yere bakar
  function yerAyarla(i, j) { window.kkByrYer = (i == null) ? null : [i, j]; }
  function objYer(o) { try { const p = wObjPos(o); return p; } catch (e) { return null; } }
  if (typeof byrCarp === 'function') {
    window.byrCarp = byrCarp = function () {
      const n = typeof byrSay === 'function' ? byrSay() : 0; if (!n) return 1;
      const y = window.kkByrYer; if (!y) return 1;
      return benimBolge(y[0], y[1]) ? 1 + BYR_ART * n : 1;
    };
  }
  if (typeof seferCoz === 'function') {
    const eskiC = seferCoz;
    seferCoz = function (m) {
      let p = null; try { if (m && m.kind === 'obj') { const o = (S.mobj || []).find(function (x) { return x.id === m.target; }); if (o) p = objYer(o); } } catch (e) { }
      if (!p) return eskiC.apply(this, arguments);
      yerAyarla(p[0], p[1]); try { return eskiC.apply(this, arguments); } finally { yerAyarla(null); }
    };
  }
  if (typeof kyKafileKart === 'function') {
    const eskiK = kyKafileKart;
    kyKafileKart = function (o) { const p = o && objYer(o); if (!p) return eskiK.apply(this, arguments); yerAyarla(p[0], p[1]); try { return eskiK.apply(this, arguments); } finally { yerAyarla(null); } };
  }
  function bolgeSatir(i, j, kaynak) {
    const s = sahip(i, j); if (!s) return '';
    if (s.ben) { const n = typeof byrSay === 'function' ? byrSay() : 0; return '🚩 ' + kkL('Loncanın bölgesi', 'Your guild’s territory') + (kaynak && n ? kkL(' · toplama <b>+%' + Math.round(BYR_ART * n * 100) + '</b>', ' · gathering <b>+' + Math.round(BYR_ART * n * 100) + '%</b>') : ''); }
    return '🚩 ' + kkL('<b>' + kkEsc(s.ad) + '</b> loncasının bölgesi', '<b>' + kkEsc(s.ad) + '</b> guild territory') + (kaynak ? kkL(' · burada lonca bonusun işlemez', ' · your guild bonus does not apply here') : '');
  }
  if (typeof w2Card === 'function') {
    const eskiW = w2Card;
    w2Card = function () {
      let p = null, kaynak = false;
      try {
        if (window.selKind === 'obj') { const o = (S.mobj || []).find(function (x) { return x.id === window.selObj; }); if (o) { p = objYer(o); kaynak = o.k === 'res'; } }
        else if (window.selKind === 'tile' && window.selTile) p = window.selTile;
        else if (window.selKind === 'me') p = KXY();
      } catch (e) { }
      if (!p) return eskiW.apply(this, arguments);
      yerAyarla(p[0], p[1]);
      let h; try { h = eskiW.apply(this, arguments); } finally { yerAyarla(null); }
      try {
        let sat = bolgeSatir(p[0], p[1], kaynak);
        if (window.selKind === 'me' && sat && sahip(p[0], p[1]).ben) sat += kkL(' · baskın savunması +%' + Math.round(SAV * 100), ' · raid defence +' + Math.round(SAV * 100) + '%');
        if (sat && h) h = h.replace(/<\/article>((?:\s*<\/div>)*)\s*$/, function (m0, d) { return '<p class="eff" style="margin:6px 0 0">' + sat + '</p></article>' + d; });
      } catch (e) { }
      return h;
    };
  }

  /* ---------- savunma: kale kendi bölgende ---------- */
  function kaleBolgede() { try { if (!benimKod()) return false; const k = KXY(); return benimBolge(k[0], k[1]); } catch (e) { return false; } }
  window.lbgKale = kaleBolgede;
  if (typeof defend0 === 'function') {
    const eskiD = defend0;
    defend0 = function () {
      window._lbgSav = kaleBolgede() ? 1 + SAV : 0;
      try { return eskiD.apply(this, arguments); } finally { window._lbgSav = 0; }
    };
  }
  function bufKur() { if (typeof kkBufSar === 'function') kkBufSar('lbg', function (k) { return k === 'guc' && window._lbgSav ? window._lbgSav : 1; }); }
  bufKur(); setTimeout(bufKur, 3000);

  /* ---------- çizim (zeminde, hedeflerin altında) ---------- */
  function rgba(hex, a) { const n = parseInt(hex.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')'; }
  function ciz(c) {
    if (!window.mapOpen) return;
    const g = izgara(); if (!g.lon.length) return;
    const hw = WTW / 2, hh = WTH / 2, z = wcam.z, own = g.own;
    // görünen karolar (kabaca): kamera çevresindeki dikdörtgen
    const cv = $('wcan'), dpr = window.devicePixelRatio || 1, cw = cv ? cv.width / dpr : 800, ch = cv ? cv.height / dpr : 600;
    const x0 = wcam.x - cw / 2 / z - 64, x1 = wcam.x + cw / 2 / z + 64, y0 = wcam.y - ch / 2 / z - 64, y1 = wcam.y + ch / 2 / z + 64;
    g.lon.forEach(function (L, n) {
      const v = n + 1, fill = new Path2D(), edge = new Path2D(); let gorunur = false;
      const mi = Math.max(0, Math.min.apply(null, L.m.map(function (q) { return q[0]; })) - R - 1), ma = Math.min(WN - 1, Math.max.apply(null, L.m.map(function (q) { return q[0]; })) + R + 1);
      const mj = Math.max(0, Math.min.apply(null, L.m.map(function (q) { return q[1]; })) - R - 1), mb = Math.min(WN - 1, Math.max.apply(null, L.m.map(function (q) { return q[1]; })) + R + 1);
      for (let i = mi; i <= ma; i++) for (let j = mj; j <= mb; j++) {
        if (own[i * WN + j] !== v) continue;
        const x = (i - j) * hw, y = (i + j) * hh; if (x < x0 || x > x1 || y < y0 || y > y1) continue;
        gorunur = true;
        fill.moveTo(x, y - hh); fill.lineTo(x + hw, y); fill.lineTo(x, y + hh); fill.lineTo(x - hw, y); fill.closePath();
        const o = function (a, b) { return a >= 0 && b >= 0 && a < WN && b < WN ? own[a * WN + b] : 0; };
        if (o(i - 1, j) !== v) { edge.moveTo(x - hw, y); edge.lineTo(x, y - hh); }
        if (o(i, j - 1) !== v) { edge.moveTo(x, y - hh); edge.lineTo(x + hw, y); }
        if (o(i + 1, j) !== v) { edge.moveTo(x + hw, y); edge.lineTo(x, y + hh); }
        if (o(i, j + 1) !== v) { edge.moveTo(x, y + hh); edge.lineTo(x - hw, y); }
      }
      if (!gorunur) return;
      c.save();
      c.fillStyle = rgba(L.renk, L.ben ? .16 : .13); c.fill(fill);
      c.lineJoin = 'round'; c.lineCap = 'round';
      c.lineWidth = 5 / Math.max(.5, z); c.strokeStyle = 'rgba(255,248,230,.55)'; c.stroke(edge);
      c.lineWidth = 2.4 / Math.max(.5, z); c.strokeStyle = rgba(L.renk, .9); c.setLineDash([10 / Math.max(.5, z), 6 / Math.max(.5, z)]); c.stroke(edge); c.setLineDash([]);
      c.restore();
    });
  }
  function etiket(c, now) {
    if (!window.mapOpen) return;
    const g = izgara(); if (!g.lon.length) return; const z = wcam.z;
    g.lon.forEach(function (L) {
      // bayraklı kalelerin üstünde küçük bayrak; uzakta bölge adı
      L.m.forEach(function (q) {
        const p = wIso(q[0], q[1]), dal = Math.sin(now / 320 + q[0]) * 2;
        if (q[2] === C.uid || q[2] === '_ben') {
          c.save(); c.strokeStyle = '#5a4630'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(p[0] - 26, p[1] - 4); c.lineTo(p[0] - 26, p[1] - 44); c.stroke();
          c.fillStyle = L.renk; c.beginPath(); c.moveTo(p[0] - 26, p[1] - 44); c.lineTo(p[0] - 8, p[1] - 40 + dal); c.lineTo(p[0] - 26, p[1] - 34); c.closePath(); c.fill(); c.restore();
        }
      });
      if (z > .9) return;
      let sx = 0, sy = 0; L.m.forEach(function (q) { const p = wIso(q[0], q[1]); sx += p[0]; sy += p[1]; });
      const x = sx / L.m.length, y = sy / L.m.length - R * WTH * .55;
      c.save(); const s = 1 / Math.max(.35, z); c.translate(x, y); c.scale(s, s);
      c.font = '800 13px Inter,system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
      const t = '🚩 ' + L.ad + (L.ben ? ' · ' + kkL('loncan', 'your guild') : ''), w = c.measureText(t).width + 18;
      c.fillStyle = 'rgba(255,248,230,.88)'; c.beginPath(); if (c.roundRect) c.roundRect(-w / 2, -11, w, 22, 11); else c.rect(-w / 2, -11, w, 22); c.fill();
      c.lineWidth = 1.5; c.strokeStyle = L.renk; c.stroke(); c.fillStyle = L.renk; c.fillText(t, 0, 0.5); c.restore();
    });
  }
  if (typeof kkHaritaMevsim === 'function') {
    const eskiM = kkHaritaMevsim;
    kkHaritaMevsim = function () { const r = eskiM.apply(this, arguments); try { ciz(arguments[0]); } catch (e) { } return r; };
  }
  if (typeof window.hrDunyaCiz === 'function') {
    const eskiD = window.hrDunyaCiz;
    window.hrDunyaCiz = function (c, now) { try { etiket(c, now); } catch (e) { } return eskiD.apply(this, arguments); };
  }
  if (typeof mapAc === 'function') { const eskiA = mapAc; mapAc = function () { const r = eskiA.apply(this, arguments); oku(); return r; }; }

  /* ---------- Lonca sekmesindeki bayrak kartı ---------- */
  if (typeof byrHtml === 'function') {
    const eskiH = byrHtml;
    window.byrHtml = byrHtml = function () {
      let h = eskiH.apply(this, arguments);
      if (!benimKod()) return h.replace(/<p class="eff" style="margin:0">[\s\S]*?<\/p>/, '<p class="eff" style="margin:0">' + kkL('Bayrak diken üyenin kalesi çevresinde haritada lonca toprağı açılır. Bölgedeki kaynaklarda toplama hızlanır, bölgedeki kaleler baskında daha iyi savunur. Bir loncaya katılınca açılır.', 'Members who plant a banner claim guild land around their castle on the map. Gathering is faster inside it and castles inside it defend better. Join a guild to unlock it.') + '</p>');
      const n = typeof byrSay === 'function' ? byrSay() : 0, ic = kaleBolgede();
      const yeni = '<p class="eff" style="margin:0 0 6px">' + kkL('Her bayrak, dikenin kalesi çevresinde <b>' + R + ' karo</b> toprak açar; bayrakların toprağı birleşip haritada loncanın bölgesi olur. Bölgenin içinde: kaynak alanlarında toplama <b>+%' + Math.round(BYR_ART * n * 100) + '</b> (her bayrak +%3, en çok +%30), kalesi bölgede olan üyelere baskın savunması <b>+%' + Math.round(SAV * 100) + '</b>. Bölge dışında bonus yok.', 'Each banner claims <b>' + R + ' tiles</b> of land around its owner’s castle; together they form the guild’s territory on the map. Inside it: gathering at resource sites <b>+' + Math.round(BYR_ART * n * 100) + '%</b> (+3% per banner, up to +30%), and members whose castle is inside get <b>+' + Math.round(SAV * 100) + '%</b> raid defence. No bonus outside.') +
        '<br>' + (ic ? '✅ ' + kkL('Kalen loncanın bölgesinde.', 'Your castle is inside the guild’s territory.') : '⬜ ' + kkL('Kalen bölgenin dışında: bayrak dik ya da bayraklı bir lonca arkadaşının yanına taşın.', 'Your castle is outside the territory: plant a banner or move next to a guildmate with one.')) + '</p>';
      h = h.replace(/<p class="eff" style="margin:0 0 6px">[\s\S]*?<\/p>/, yeni);
      return h.replace(/(<div class="foot"[^>]*>)/, '$1<button class="sm g" data-lbgh="1">🗺️ ' + kkL('Haritada', 'On map') + '</button>');
    };
  }
  document.addEventListener('click', function (e) {
    const b = e.target && e.target.closest ? e.target.closest('[data-lbgh]') : null; if (!b) return;
    e.preventDefault(); e.stopPropagation();
    try { if (typeof mapAc === 'function') mapAc(); setTimeout(function () { try { const k = KXY(); wcam.z = Math.min(wcam.z, .55); if (typeof wPanTo === 'function') wPanTo(k[0], k[1]); } catch (x) { } }, 350); } catch (x) { }
  }, true);

  setTimeout(function () { oku(true); }, 8000);
  setInterval(function () { try { if (!document.hidden) oku(false); } catch (e) { } }, 30000);
})();
