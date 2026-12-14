/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* 17.129: Gerçek oyuncular dünya haritasında
   - Hesabıyla giriş yapmış ve son 30 günde oynamış öteki oyuncuların kaleleri haritada mor sancakla görünür (sis örtmez).
   - Kaynak: kingdoms/{uid} krallık kayıtları (ad, arma, Sv, skor, kupa, ordu, t). Yeni koleksiyon ya da kural gerekmez.
   - Yer, oyuncunun kimliğinden hesaplanır; her açılışta aynı yerde durur. Lonca arkadaşları lonca sancağıyla ayrıca gösterildiği için burada yoktur.
   - Kaleye dokununca kart: ad, Sv, skor, kupa, son görülme, ordu ve ⚔️ Dostça düello (arena penceresi; asker kaybı yok).
   Liste en sık 5 dakikada bir okunur (harita açıkken). */
(function () {
  const OKU = 5 * 6e4, GUN30 = 30 * 864e5, EN = 40;
  let C = { t: 0, uid: '', L: [], mesgul: false, yer: {} };

  async function oku(zorla) {
    if (C.mesgul || typeof bulut !== 'function') return;
    if (!zorla && Date.now() - C.t < OKU) return;
    C.mesgul = true;
    try {
      const h = await kkSureli(bulut(), 12000); if (!h) { C.L = []; C.t = Date.now(); return; }
      const snap = await kkSureli(h.db.collection('kingdoms').orderBy('t', 'desc').limit(EN + 1).get(), 12000);
      const now = Date.now(), L = [];
      snap.forEach(function (d) { const x = d.data() || {}; if (d.id === h.uid) return; if (!(+x.t) || now - x.t > GUN30) return; L.push(Object.assign({ id: d.id }, x)); });
      C.uid = h.uid; C.L = L.slice(0, EN); C.t = Date.now();
    } catch (e) { C.t = Date.now() - OKU + 6e4; }
    finally { C.mesgul = false; }
    try { const el = $('kmselBig'); if (el) el._h = ''; } catch (e) { }
  }
  window.oyhOku = oku; window._oyhC = function () { return C; };

  function hash(s) { let h = 2166136261; for (let k = 0; k < s.length; k++) { h ^= s.charCodeAt(k); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967295; }
  function yerBul(uid, dolu) {
    if (C.yer[uid]) return C.yer[uid];
    wEnsure(); const h = hash('oy:' + uid), h2 = hash(uid + '#oy');
    for (let k = 0; k < 160; k++) {
      const a = (h + k * .618) * 6.283, r = 18 + ((h2 + k * .37) % 1) * 26, i = Math.round(WC + r * Math.cos(a)), j = Math.round(WC + r * Math.sin(a));
      if (i < 2 || j < 2 || i > WN - 3 || j > WN - 3) continue; const t = WTILE[i][j]; if (t === 'water' || t === 'sea' || t === 'mount') continue;
      if (dolu.some(function (p) { return Math.abs(p[0] - i) <= 2 && Math.abs(p[1] - j) <= 2; })) continue;
      C.yer[uid] = [i, j]; return C.yer[uid];
    }
    return null;
  }
  function loncaIdler() { try { const lc = window._lhrC && window._lhrC(); return (lc && typeof kAyar !== 'undefined' && kAyar.lonca) ? lc.uy || {} : {}; } catch (e) { return {}; } }
  function oyuncular(E0) {
    if (!C.L.length) return [];
    const dolu = [], lu = loncaIdler();
    try { dolu.push(KXY()); } catch (e) { }
    (E0 || []).forEach(function (e) { if (e && e.k !== 'ter') dolu.push([e.i, e.j]); });
    return C.L.filter(function (u) { return !lu[u.id]; }).sort(function (a, b) { return a.id < b.id ? -1 : 1; }).map(function (u) {
      const p = yerBul(u.id, dolu); if (!p) return null; dolu.push(p);
      return { k: 'oyn', id: u.id, i: p[0], j: p[1], u: u, label: u.ad || 'Lord' };
    }).filter(Boolean);
  }
  let _son = [];
  function liste() { return _son; }

  /* ---------- harita ---------- */
  if (typeof wEnts === 'function') { const eskiE = wEnts; wEnts = function () { const R = eskiE.apply(this, arguments); try { _son = oyuncular(R); _son.forEach(function (e) { R.push(e); }); } catch (e) { } return R; }; }
  if (typeof wSelIs === 'function') { const eskiI = wSelIs; wSelIs = function (e) { if (e && e.k === 'oyn') return window.selKind === 'oyn' && window.selOyn === e.id; return eskiI.apply(this, arguments); }; }
  if (typeof wSelect === 'function') { const eskiS = wSelect; wSelect = function (e) { if (e && e.k === 'oyn') window.selOyn = e.id; return eskiS.apply(this, arguments); }; }
  if (typeof mapAc === 'function') { const eskiA = mapAc; mapAc = function () { const r = eskiA.apply(this, arguments); oku(); return r; }; }
  setInterval(function () { if (window.mapOpen) oku(); }, 30000);

  function rakip(u) { return { id: u.id, ad: u.ad || 'Lord', arma: u.arma || '', sv: +u.sv || 1, kupa: +u.kupa || 0, skor: +u.skor || 0, ordu: u.ordu || {} }; }
  if (typeof w2Card === 'function') {
    const eskiC = w2Card;
    w2Card = function () {
      if (window.selKind !== 'oyn') return eskiC.apply(this, arguments);
      try { wEnts(); } catch (x) { }
      const e = liste().find(function (x) { return x.id === window.selOyn; }); if (!e) { window.selKind = 'none'; return eskiC.apply(this, arguments); }
      const u = e.u, sv = +u.sv || 1, ordu = u.ordu || {}, varOrdu = Object.keys(ordu).some(function (k) { return U[k] && ordu[k] > 0; });
      const lg = typeof lig === 'function' ? lig(+u.kupa || 0) : null;
      let body = '👤 ' + kkL('Gerçek oyuncu', 'Real player') + ' · ' + (typeof loncaSonHtml === 'function' ? loncaSonHtml(+u.t || 0) : '') +
        '<br>' + kkL('Skor: ', 'Score: ') + '<b>' + fmt(+u.skor || 0) + '</b> · ' + kkL('Ana bina Sv ', 'Town hall Lv ') + sv +
        (lg ? '<br>' + lg[2] + ' ' + kkT(lg[1]) + ' · ' + fmt(+u.kupa || 0) + ' 🏆' : '');
      if (varOrdu) body += '<br>' + kkL('Ordu: ', 'Army: ') + kkEsc(typeof ordText === 'function' ? ordText(ordu) : '') + (typeof sparTahmin === 'function' ? ' · 🔍 ' + kkEsc(sparTahmin(rakip(u))) : '');
      body += '<br><small style="color:var(--mute)">' + kkL('Dostça düello bir simülasyondur: kimse asker ya da kaynak kaybetmez, kazanırsan kupa ve biraz altın alırsın.', 'A friendly duel is a simulation: nobody loses soldiers or resources; win and you gain trophies and a little gold.') + '</small>';
      const arma = typeof kkArma === 'function' ? kkArma(u.arma) : '';
      return '<article class="card"><div class="top"><h3>' + arma + '🏰 ' + kkEsc(e.label) + '</h3><span class="lv">👤 ' + kkL('Oyuncu', 'Player') + '</span></div><p class="eff">' + body + '</p>' +
        '<div class="foot" style="gap:8px;align-items:center"><small style="color:var(--mute)">' + (typeof hrKonumYazi === 'function' ? hrKonumYazi(e.i, e.j) : '') + '</small><span class="btns" style="gap:6px">' +
        (varOrdu ? '<button data-oyd="' + kkEsc(e.id) + '">⚔️ ' + kkL('Dostça düello', 'Friendly duel') + '</button>' : '<small style="color:var(--mute)">' + kkL('Henüz ordusu yok', 'No army yet') + '</small>') + '</span></div></article>';
    };
  }
  function duello(id) {
    const e = liste().find(function (x) { return x.id === id; }); if (!e) return toast(kkL('Oyuncu bulunamadı', 'Player not found'));
    const r = rakip(e.u);
    if (typeof arenaDene === 'function') arenaDene(r); else if (typeof spar === 'function') spar(r);
  }

  /* ---------- çizim: oyuncu kaleleri ---------- */
  if (typeof window.hrDunyaCiz === 'function') {
    const eskiD = window.hrDunyaCiz;
    window.hrDunyaCiz = function (c, now) {
      try {
        const z = wcam.z;
        liste().forEach(function (e) {
          const p = wIso(e.i, e.j), x = p[0], y = p[1], sv = +e.u.sv || 1, tier = sv >= 40 ? 3 : sv >= 20 ? 2 : 1;
          const on = +e.u.t && Date.now() - e.u.t < 15 * 6e4;
          wCastle(c, x, y - 6, '#8a5cb8', .8, false, tier);
          c.save(); c.strokeStyle = '#5a4630'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x + 22, y - 6); c.lineTo(x + 22, y - 44); c.stroke();
          const dal = Math.sin(now / 300 + e.j) * 2; c.fillStyle = '#7a3fa8'; c.beginPath(); c.moveTo(x + 22, y - 44); c.lineTo(x + 40, y - 40 + dal); c.lineTo(x + 22, y - 34); c.closePath(); c.fill();
          c.font = '9px system-ui,"Apple Color Emoji","Segoe UI Emoji",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText('👤', x + 29, y - 39.5 + dal / 2);
          if (on) { c.fillStyle = '#3fbf5f'; c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.beginPath(); c.arc(x - 20, y - 30, 4, 0, 6.283); c.fill(); c.stroke(); }
          c.restore();
          if (z > .5) wLabel(c, x, y + 10, e.label, kkL('oyuncu', 'player') + ' · Sv ' + sv);
        });
      } catch (e) { }
      return eskiD.apply(this, arguments);
    };
  }
  document.addEventListener('click', function (e) {
    const b = e.target && e.target.closest ? e.target.closest('[data-oyd]') : null; if (!b) return;
    e.preventDefault(); e.stopPropagation(); duello(b.dataset.oyd);
  }, true);
})();
