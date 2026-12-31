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
      snap.forEach(function (d) { const x = d.data() || {}; if (d.id === h.uid) return; if (!(+x.t) || now - x.t > GUN30) return; L.push(kkKrDoc(Object.assign({ id: d.id }, x))); });
      C.uid = h.uid; C.L = L.slice(0, EN); C.t = Date.now();
      try { gelenDuello(L, h.uid); } catch (e) { }
    } catch (e) { C.t = Date.now() - OKU + 6e4; }
    finally { C.mesgul = false; }
    try { const el = $('kmselBig'); if (el) el._h = ''; } catch (e) { }
  }

  /* ---------- 17.132: düello postası ----------
     Sıralamalı düello (spar) bitince yapanın postasına sonuç gelir. Karşı tarafa gitmesi için düello, yapanın krallık kaydına
     (kingdoms/{uid}.dl, son 3 gün, en çok 12) yazılır; öteki oyuncu krallık listesini okurken kendisine yazılmış düelloları bulur
     ve postasına "X seninle dostça düello yaptı" mektubu düşer. Kural ek alanı kabul etmezse kayıt eski biçimle yazılır (dl yok). */
  const DL_SURE = 3 * 864e5, DL_EN = 12;
  function dlTemiz(L) { const now = Date.now(); return (Array.isArray(L) ? L : []).filter(function (x) { return x && x.to && now - (+x.t || 0) < DL_SURE; }).slice(-DL_EN); }
  function ordOzet(o) { const t = {}; for (const k in (o || {})) if (o[k] >= .5) t[k] = o[k]; if (!Object.keys(t).length) return kkL('kimse', 'none'); try { return typeof ordText === 'function' ? ordText(t) : ''; } catch (e) { return ''; } }
  if (typeof spar === 'function') {
    const eskiSp = spar;
    window.spar = spar = function (opp, secili) {
      const once = typeof arenaRep !== 'undefined' ? arenaRep : null, k0 = S.kupa || 0, g0 = S.g || 0;
      const r = eskiSp.apply(this, arguments);
      try {
        const rp = typeof arenaRep !== 'undefined' ? arenaRep : null;
        if (rp && rp !== once && opp && !opp.npc && String(opp.id || '').indexOf('npc_') !== 0) {
          const dk = Math.round((S.kupa || 0) - k0), g = Math.round((S.g || 0) - g0), ad = opp.ad || 'Lord';
          postaEkle('savas', '⚔️ ' + kkL('Dostça düello: ', 'Friendly duel: ') + ad + ' · ' + (rp.win ? kkL('zafer', 'victory') : kkL('yenilgi', 'defeat')),
            kkL('Gönderdiğin ordu: ', 'Your army: ') + ordOzet(rp.A0) + '\n' + kkL('Rakibin ordusu: ', 'Their army: ') + ordOzet(rp.E0) + '\n' +
            kkL('Sağ kalanlar: ', 'Survivors: ') + ordOzet(rp.A1) + ' · ' + kkL('rakipte ', 'enemy ') + ordOzet(rp.E1) + '\n' +
            '🏆 ' + (dk >= 0 ? '+' : '') + dk + (g > 0 ? ' · +' + fmt(g) + kkL(' altın', ' gold') : '') + ' · ' + kkL('Simülasyon: kimse asker kaybetmedi.', 'Simulation: nobody lost soldiers.'), { ik: '⚔️' });
          if (opp.id && opp.id !== '_ben') { S.dl = dlTemiz(S.dl); S.dl.push({ to: String(opp.id), t: Date.now(), w: rp.win ? 1 : 0, n: Math.round(kkTot(rp.A0 || {})) }); try { save(); } catch (e) { } }
        }
      } catch (e) { }
      return r;
    };
  }
  if (typeof kYaz === 'function') {
    const eskiK = kYaz;
    window.kYaz = kYaz = async function (h) {
      const dl = dlTemiz(S.dl);
      if (!window._dlYok && dl.length) {
        try { const d = kVeri(h.ad); if (!d.arma) delete d.arma; if (typeof szVeri === 'function' && window._szOk !== 0) d.sz = szVeri(); d.dl = dl; await h.kref.set(d); return; }
        catch (e) { if (e && e.code === 'permission-denied') window._dlYok = 1; }
      }
      return eskiK.apply(this, arguments);
    };
  }
  function gelenDuello(L, uid) {
    if (!uid || typeof postaEkle !== 'function') return;
    const gor = S.dlGor = S.dlGor || {}, now = Date.now(); let yeni = 0;
    for (const k in gor) if (now - gor[k] > DL_SURE + 864e5) delete gor[k];
    L.forEach(function (u) {
      dlTemiz(u.dl).forEach(function (x) {
        if (x.to !== uid) return; const key = u.id + ':' + x.t; if (gor[key]) return; gor[key] = +x.t || now; yeni++;
        postaEkle('savunma', '⚔️ ' + kkL((u.ad || 'Lord') + ' seninle dostça düello yaptı · ' + (x.w ? 'o kazandı' : 'sen kazandın'), (u.ad || 'Lord') + ' fought you in a friendly duel · ' + (x.w ? 'they won' : 'you won')),
          kkL('Ordusu: ', 'Their army: ') + ordOzet(u.ordu) + (x.n ? ' · ' + kkL('düelloya ' + x.n + ' asker getirdi', 'brought ' + x.n + ' soldiers') : '') + '\n' +
          kkL('Simülasyon: kimse asker kaybetmedi, kupan değişmedi. Haritada kalesine dokunup sen de düelloya çağırabilirsin.', 'Simulation: nobody lost soldiers and your trophies did not change. Tap their castle on the map to challenge them back.'), { ik: '⚔️', t: +x.t || now });
      });
    });
    if (yeni) { try { save(); if (typeof postaRozet === 'function') postaRozet(); } catch (e) { } }
  }
  window._oyhGelen = gelenDuello;
  // harita kapalıyken de, girişliyse 10 dakikada bir bak
  setInterval(function () { try { if (typeof fbH !== 'undefined' && fbH && !document.hidden && Date.now() - C.t > 10 * 6e4) oku(true); } catch (e) { } }, 60000);
  window.oyhOku = oku; window._oyhC = function () { return C; };

  function hash(s) { let h = 2166136261; for (let k = 0; k < s.length; k++) { h ^= s.charCodeAt(k); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967295; }
  function yerBul(uid, dolu) {
    const g = typeof kkYerOf === 'function' && kkYerOf(uid); if (g) return g; // 17.148: ortak haritadaki gerçek yer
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
      const unv = snPvOku(u.pv).r;
      let body = (unv ? snEt(unv.split('.')[0]).i + ' <b>' + kkEsc(snUnvan(unv)) + '</b><br>' : '') + '👤 ' + kkL('Gerçek oyuncu', 'Real player') + ' · ' + (typeof loncaSonHtml === 'function' ? loncaSonHtml(+u.t || 0) : '') +
        '<br>' + kkL('Skor: ', 'Score: ') + '<b>' + fmt(+u.skor || 0) + '</b> · ' + kkL('Ana bina Sv ', 'Town hall Lv ') + sv +
        (lg ? '<br>' + lg[2] + ' ' + kkT(lg[1]) + ' · ' + fmt(+u.kupa || 0) + ' 🏆' : '');
      if (varOrdu) body += '<br>' + kkL('Ordu: ', 'Army: ') + kkEsc(typeof ordText === 'function' ? ordText(ordu) : '') + (typeof sparTahmin === 'function' ? ' · 🔍 ' + kkEsc(sparTahmin(rakip(u))) : '');
      else body += '<br>' + kkL('Evde ordusu yok', 'No army at home'); // 17.350: düğme sırasını sıkıştırmasın
      body += '<br><small style="color:var(--mute)">' + kkL('Dostça düello bir simülasyondur: kimse asker ya da kaynak kaybetmez, kazanırsan kupa ve biraz altın alırsın.', 'A friendly duel is a simulation: nobody loses soldiers or resources; win and you gain trophies and a little gold.') + '</small>';
      const arma = typeof kkArma === 'function' ? kkArma(u.arma) : '';
      return '<article class="card"><div class="top"><h3>' + arma + '🏰 ' + kkEsc(e.label) + '</h3><span class="lv">👤 ' + kkL('Oyuncu', 'Player') + '</span></div><p class="eff">' + body + '</p>' +
        '<div class="foot" style="gap:8px;align-items:center;flex-wrap:wrap"><small style="color:var(--mute)">' + (typeof hrKonumYazi === 'function' ? hrKonumYazi(e.i, e.j) : '') + '</small><span class="btns" style="gap:6px">' +
        (varOrdu ? '<button data-oyd="' + kkEsc(e.id) + '">⚔️ ' + kkL('Dostça düello', 'Friendly duel') + '</button>' : '') + '</span></div></article>';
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
          const sp = snPvOku(e.u.pv); wCastle(c, x, y - 6, '#8a5cb8', .8, false, tier, sp.k, sv, sp.h); // 17.370: seçtiği kale görünümü
          c.save(); c.strokeStyle = '#5a4630'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x + 22, y - 6); c.lineTo(x + 22, y - 44); c.stroke();
          const dal = Math.sin(now / 300 + e.j) * 2; c.fillStyle = '#7a3fa8'; c.beginPath(); c.moveTo(x + 22, y - 44); c.lineTo(x + 40, y - 40 + dal); c.lineTo(x + 22, y - 34); c.closePath(); c.fill();
          c.font = '9px system-ui,"Apple Color Emoji","Segoe UI Emoji",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText('👤', x + 29, y - 39.5 + dal / 2);
          if (on) { c.fillStyle = '#3fbf5f'; c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.beginPath(); c.arc(x - 20, y - 30, 4, 0, 6.283); c.fill(); c.stroke(); }
          c.restore();
          if (z > .5) wLabel(c, x, y + 10, e.label, (sp.r ? snUnvan(sp.r) + ' · ' : '') + kkL('oyuncu', 'player') + ' · Sv ' + sv);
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
