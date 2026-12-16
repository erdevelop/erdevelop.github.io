/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* 17.34: Gezici harita olayları
   Haritada birkaç saatliğine beliren üç tür olay; komşu krallıkların birlikleri de yola çıkar, önce ulaşan alır:
   - ☄️ Kayan yıldız: herhangi bir birlik yeter; mücevher ve yıldız taşı (eşya)
   - 🐪 Kayıp kervan: haydutlar korur, savaşılır; bol kaynak ve altın
   - 🏕️ Göçebe tüccar: en az 20 askerle eşlik et; tüccar çantana nadir bir eşya bırakır
   Kayıt: S.gez = [{ id, t, i, j, lv, e (bitiş), r (komşunun varışı), n (komşu krallık sırası) }], S.gezT (sıradaki çıkış) */
(function () {
  const TUR = {
    yildiz: { i: '☄️', ad: ['Kayan yıldız', 'Falling star'], min: 1 },
    kervan: { i: '🐪', ad: ['Kayıp kervan', 'Lost caravan'], min: 1 },
    gocebe: { i: '🏕️', ad: ['Göçebe tüccar', 'Nomad trader'], min: 20 }
  };
  const SURE = 2 * 36e5, ARA0 = 45 * 6e4, ARA1 = 110 * 6e4, EN = 3;

  function L() { if (!Array.isArray(S.gez)) S.gez = []; return S.gez; }
  function bul(id) { return L().find(function (g) { return g.id === id; }); }
  function ad(g) { const T = TUR[g.t] || TUR.yildiz; return T.i + ' ' + kkL(T.ad[0], T.ad[1]); }
  // resimli: kart başlığı (HTML) ve haritada çizim (ikon/gez-<tür>.webp yüklendiyse)
  function adH(g) { const t = TUR[g.t] ? g.t : 'yildiz', T = TUR[t]; return (typeof IK_VAR !== 'undefined' && IK_VAR['gez-' + t] && typeof ikRes === 'function' ? ikRes('gez-' + t, T.i) : T.i) + ' ' + kkL(T.ad[0], T.ad[1]); }
  const GEZ_IM = {};
  function gezIm(t) { let im = GEZ_IM[t]; if (!im) { im = new Image(); im.decoding = 'async'; im.src = 'kucuk-krallik/ikon/gez-' + t + '.webp'; GEZ_IM[t] = im; } return im.complete && im.naturalWidth ? im : null; }
  function stg0() { try { return stg(S.lv) || 1; } catch (e) { return 1; } }
  function yolda(g) { return (S.sefer || []).some(function (m) { return m.kind === 'gez' && m.target === g.id && m.ph === 'go'; }); }

  function yerBul() {
    wEnsure(); const used = {}; try { wEnts().forEach(function (e) { used[e.i + ',' + e.j] = 1; }); } catch (e) { }
    L().forEach(function (g) { used[g.i + ',' + g.j] = 1; });
    const rmx = Math.min(WC - 4, 12 + stg0() * 4);
    for (let k = 0; k < 300; k++) {
      const r = 6 + Math.random() * (rmx - 6), a = Math.random() * 6.283, i = Math.round(WC + r * Math.cos(a)), j = Math.round(WC + r * Math.sin(a));
      if (i < 1 || j < 1 || i > WN - 2 || j > WN - 2) continue; const t = WTILE[i][j]; if (t === 'water' || t === 'sea') continue;
      let dolu = false; for (let di = -2; di <= 2 && !dolu; di++) for (let dj = -2; dj <= 2; dj++) if (used[(i + di) + ',' + (j + dj)]) { dolu = true; break; }
      if (dolu) continue; if (k < 200 && typeof sisAcik === 'function' && !sisAcik(i, j) && Math.random() < .75) continue;
      return [i, j];
    }
    return null;
  }
  function cikar() {
    const now = Date.now(), G = L();
    // süresi dolan ya da komşunun kaptığı olaylar
    for (let k = G.length - 1; k >= 0; k--) {
      const g = G[k];
      if (now >= g.r && !yolda(g)) { G.splice(k, 1); const msg = ad(g) + kkL(': komşu krallığın ordusu senden önce vardı', ': a neighbouring kingdom’s troop got there first'); try { if (typeof sisAcik !== 'function' || sisAcik(g.i, g.j)) { if (kkOlay(msg) === 'live') toast(msg); } } catch (e) { } continue; }
      if (now >= g.e && !yolda(g)) G.splice(k, 1);
    }
    if (!S.basla || stg0() < 2) return;
    if (!S.gezT) S.gezT = now + 6e4;
    if (now < S.gezT || G.length >= EN) return;
    S.gezT = now + ARA0 + Math.random() * (ARA1 - ARA0);
    const p = yerBul(); if (!p) return;
    const ts = ['yildiz', 'kervan', 'kervan', 'gocebe'], t = ts[Math.floor(Math.random() * ts.length)];
    const lv = Math.max(1, Math.round((S.wave || 1) * (.6 + Math.random() * .4)));
    const g = { id: 'g' + now.toString(36), t: t, i: p[0], j: p[1], lv: lv, b: now, e: now + SURE, r: now + (40 + Math.random() * 70) * 6e4, n: Math.floor(Math.random() * 8) }; g.o = odul(g);
    G.push(g);
    const msg = ad(g) + kkL(' haritada belirdi: ', ' appeared on the map: ') + g.i + ':' + g.j;
    try { if (typeof sisAcik !== 'function' || sisAcik(g.i, g.j)) { if (kkOlay(msg) === 'live') toast(msg); try { postaEkle('krallik', msg, kkL('Önce ulaşan alır. Haritada yerine dokunup ordu gönder.', 'First to arrive takes it. Tap it on the map and send a troop.'), { ik: TUR[t].i }); } catch (e) { } } } catch (e) { }
    try { save(); } catch (e) { }
  }
  window.gezCikar = cikar;

  function dusman(g) { return typeof kkMiniDusman === 'function' ? kkMiniDusman(g.lv, { inf: 3, arch: 2, cav: 1 }, .55) : [{ inf: 10 * g.lv }, 1]; }
  function odul(g) {
    let hz = .5, rz = 1; try { hz = kkOdulHiz('g'); rz = kkOdulHiz('res'); } catch (e) { }
    if (g.t === 'yildiz') return { mc: 3 + stg0(), e: { [Math.random() < .5 ? 'enerji' : 'kese']: 1 } };
    if (g.t === 'kervan') return { g: Math.round(Math.max(80, hz * 600)), r: { w: Math.round(Math.max(300, rz * 900)), s: Math.round(Math.max(200, rz * 700)), f: Math.round(Math.max(300, rz * 900)) } };
    const E = ['bereket', 'boru', 'yagma', 'secp', 'sifa'];
    return { g: Math.round(Math.max(40, hz * 240)), e: { [E[Math.floor(Math.random() * E.length)]]: 1 } };
  }

  /* ---------- harita varlıkları ---------- */
  if (typeof wEnts === 'function') {
    const eskiE = wEnts;
    wEnts = function () { const R = eskiE.apply(this, arguments); try { L().forEach(function (g) { const e = { k: 'gez', id: g.id, i: g.i, j: g.j, g: g, label: kkL(TUR[g.t].ad[0], TUR[g.t].ad[1]) }; if (typeof sisGorunur !== 'function' || sisGorunur(e)) R.push(e); }); } catch (e) { } return R; };
  }
  if (typeof wSelIs === 'function') { const eskiI = wSelIs; wSelIs = function (e) { if (e && e.k === 'gez') return window.selKind === 'gez' && window.selGez === e.id; return eskiI.apply(this, arguments); }; }
  if (typeof wSelect === 'function') { const eskiS = wSelect; wSelect = function (e) { if (e && e.k === 'gez') window.selGez = e.id; return eskiS.apply(this, arguments); }; }
  if (typeof wTargetEnemy === 'function') { const eskiT = wTargetEnemy; wTargetEnemy = function (e) { if (e && e.k === 'gez') return e.g.t === 'kervan' ? dusman(e.g) : null; return eskiT.apply(this, arguments); }; }
  if (typeof w2Fightable === 'function') { const eskiF = w2Fightable; w2Fightable = function (e) { if (e && e.k === 'gez') return e.g.t === 'kervan'; return eskiF.apply(this, arguments); }; }
  if (typeof w2Card === 'function') {
    const eskiC = w2Card;
    w2Card = function () {
      if (window.selKind !== 'gez') return eskiC.apply(this, arguments);
      const g = bul(window.selGez); if (!g) { window.selKind = 'none'; return eskiC.apply(this, arguments); }
      const T = TUR[g.t], now = Date.now(), dur = w2Travel(g.i, g.j) * (typeof kkSeferMul === 'function' ? kkSeferMul() : 1), A = {}; for (const k in U) { const n = Math.min(sel[k] || 0, S.ar[k] || 0); if (n > 0) A[k] = n; }
      const varis = now + dur * 1000, gec = varis > g.r, kalan = Math.max(0, g.r - now), dolu = sefOrdu() >= sefMax(), yol = yolda(g);
      let body = '';
      if (g.t === 'yildiz') body = kkL('Gökten düşen parlak bir taş. Herhangi bir ordu onu alıp getirebilir.', 'A bright stone fallen from the sky. Any troop can bring it home.');
      else if (g.t === 'kervan') { const D = dusman(g); body = kkL('Yolunu kaybetmiş bir tüccar kervanı; haydutlar başına çökmüş. Haydutları dağıt, yükü al.', 'A lost merchant caravan, set upon by bandits. Drive them off and take the cargo.') + '<br>' + kkL('Düşman: ', 'Enemy: ') + Object.keys(D[0]).map(function (k) { return fmt(D[0][k]) + ' ' + kkT(U[k].n); }).join(', '); }
      else body = kkL('Uzak diyarlardan gelen bir tüccar korumasız kalmış. En az <b>20</b> askerle ona eşlik et; teşekkür olarak çantana nadir bir eşya bırakır.', 'A trader from distant lands has no escort. Escort them with at least <b>20</b> soldiers; as thanks they leave a rare item in your bag.');
      body += '<br>' + kkL('Ödül: ', 'Reward: ') + (typeof kkMiniOdulYaz === 'function' ? kkMiniOdulYaz(g.o || (g.o = odul(g))) : '');
      body += '<br>⏳ ' + kkL('Komşu krallığın ordusu <b>' + tm(kalan / 1000) + '</b> sonra varır. Önce ulaşan alır.', 'A neighbouring troop arrives in <b>' + tm(kalan / 1000) + '</b>. First to arrive takes it.');
      let why = '';
      if (yol) why = kkL('Ordun yolda.', 'Your troop is on the way.');
      else if (dolu) why = kkL('Bütün sefer yerleri dolu.', 'All march slots are busy.');
      else if (gec) why = '<span class="lack">' + kkL('Ordun yetişemez: komşudan sonra varır.', 'Your army can’t make it: it would arrive after the neighbour.') + '</span>';
      const can = !yol && !dolu && !gec;
      const est = g.t === 'kervan' && kkTot(A) > 0 ? (function () { const D = dusman(g), r = tahminA(A, D[0], D[1]); return '<p class="eff" style="margin:6px 0">' + kkL('Seçtiğin orduyla: ', 'With your selected army: ') + '<span class="w2est" id="w2es" style="background:' + wEstCol(r) + '">' + r + '</span></p>'; })() : '';
      const az = kkTot(A) < T.min;
      return '<article class="card"><div class="top"><h3>' + adH(g) + '</h3><span class="lv">' + (g.t === 'kervan' ? kkL('Seviye ', 'Level ') + g.lv : kkL('olay', 'event')) + '</span></div><p class="eff">' + body + '</p>' + (why ? '<p class="eff" style="margin:6px 0">' + why + '</p>' : '') +
        (can ? w2Army() + est : '') +
        '<div class="foot" style="gap:8px;align-items:center"><small style="color:var(--mute)">' + (typeof hrKonumYazi === 'function' ? hrKonumYazi(g.i, g.j) : '') + kkL('Yol: ', 'Trip: ') + tm(dur) + kkL(' gidiş', ' one way') + '</small><span class="btns" style="gap:6px">' + (can ? '<button data-gez="' + g.id + '"' + (az ? ' disabled' : '') + '>' + T.i + ' ' + kkL('Ordu gönder', 'Send troop') + '</button>' : '') + '</span></div>' +
        (can && az && T.min > 1 ? '<p class="eff lack" style="margin:6px 0 0">' + kkL('En az ' + T.min + ' asker seç.', 'Select at least ' + T.min + ' soldiers.') + '</p>' : '') + '</article>';
    };
  }

  /* ---------- sefer ---------- */
  function gonder(id) {
    const g = bul(id); if (!g) return toast(kkL('Bu olay artık yok', 'This event is gone'));
    if (!Array.isArray(S.sefer)) S.sefer = [];
    if (sefOrdu() >= sefMax()) return toast(kkL('Aynı anda en fazla ' + sefMax() + ' sefer', 'At most ' + sefMax() + ' marches at once'));
    if (yolda(g)) return toast(kkL('Bu olaya zaten ordu gidiyor', 'A troop is already heading there'));
    const A = {}; for (const k in U) { const n = Math.min(sel[k] || 0, S.ar[k] || 0); if (n > 0) A[k] = n; }
    if (kkTot(A) < TUR[g.t].min) return toast(kkL('En az ' + TUR[g.t].min + ' asker seç', 'Select at least ' + TUR[g.t].min + ' soldiers'));
    const now = Date.now(), dur = Math.round(Math.max(12, Math.hypot(g.i - KXY()[0], g.j - KXY()[1]) * 7) * (typeof kkSeferMul === 'function' ? kkSeferMul() : 1)) * 1000;
    if (now + dur > g.r) return toast(kkL('Ordun yetişemez', 'Your army can’t make it in time'));
    for (const k in A) S.ar[k] = (S.ar[k] || 0) - A[k];
    S.sefer.push({ id: 's' + now.toString(36) + ((Math.random() * 999) | 0), kind: 'gez', target: g.id, res: false, A: A, A0: Object.assign({}, A), x: g.i, y: g.j, gi: g.i, gj: g.j, gt: g.t, t0: now, t1: now + dur, ph: 'go' });
    toast(TUR[g.t].i + ' ' + kkL('Ordu yola çıktı · varış ', 'Troop set off · arrives in ') + tm(dur / 1000)); try { sfx('tap'); } catch (e) { }
    save(); const el = $('kmselBig'); if (el) el._h = ''; render();
  }
  if (typeof seferPos === 'function') { const eskiP = seferPos; seferPos = function (kind, target) { if (kind === 'gez') { const g = bul(target); if (g) return [g.i, g.j]; const m = (S.sefer || []).find(function (x) { return x.kind === 'gez' && x.target === target; }); return m ? [m.gi, m.gj] : WFIX.me; } return eskiP.apply(this, arguments); }; }
  if (typeof seferAd === 'function') { const eskiA = seferAd; seferAd = function (m) { if (m && m.kind === 'gez') { const T = TUR[m.gt || ((bul(m.target) || {}).t)] || TUR.yildiz; return T.i + ' ' + kkL(T.ad[0], T.ad[1]); } return eskiA.apply(this, arguments); }; }
  if (typeof seferCoz === 'function') {
    const eskiC = seferCoz;
    seferCoz = function (m) {
      if (!m || m.kind !== 'gez') return eskiC.apply(this, arguments);
      const g = bul(m.target), now = Date.now();
      m.loot = { r: 'w', amt: 0 };
      if (!g || now > g.r) { if (g) L().splice(L().indexOf(g), 1); const msg = seferAd(m) + kkL(': geç kaldın, komşu krallık önce vardı', ': too late, a neighbouring kingdom got there first'); if (kkOlay(msg) === 'live') toast(msg); return; }
      const o = g.o || odul(g), nd = kkL('gezici olay', 'map event');
      if (g.t === 'kervan') {
        const D = dusman(g), r = kkMiniSavas(m.A, D[0], D[1], { ad: kkL('Kayıp kervan', 'Lost caravan'), yer: 'saldiri', evden: false, geri: .4 });
        m.A = {}; for (const k in r.kalan) if (r.kalan[k] > 0) m.A[k] = r.kalan[k];
        if (!r.win) { const msg = '🐪 ' + kkL('Haydutlar kervanı korudu; ordun geri çekiliyor', 'The bandits held the caravan; your troop is pulling back'); if (kkOlay(msg) === 'live') toast(msg); try { sfx('lose'); } catch (e) { } return; }
      }
      L().splice(L().indexOf(g), 1); kkMiniOdulVer(o, nd);
      const msg = ad(g) + ' · ' + kkL('senin! ', 'yours! ') + (typeof kkMiniOdulYaz === 'function' ? kkMiniOdulMetin(o) : '');
      if (kkOlay(msg) === 'live') toast(msg); try { sfx('win'); } catch (e) { }
      try { postaEkle('savas', msg, '', { ik: TUR[g.t].i }); } catch (e) { }
      try { if (typeof syAdd === 'function') syAdd(5); } catch (e) { }
      if (window.selKind === 'gez' && window.selGez === g.id) window.selKind = 'none';
    };
  }

  /* ---------- çizim: olay ve komşunun yürüyüşü ---------- */
  function komsuNokta(g) { const q = WFIX.npc[g.n % WFIX.npc.length]; return q; }
  if (typeof window.hrDunyaCiz === 'function') {
    const eskiD = window.hrDunyaCiz;
    window.hrDunyaCiz = function (c, now) {
      try {
        L().forEach(function (g) {
          if (typeof sisAcik === 'function' && !sisAcik(g.i, g.j)) return;
          const p = wIso(g.i, g.j), x = p[0], y = p[1], z = wcam.z;
          // komşunun birliği: kaleden olaya
          const k0 = komsuNokta(g), a = wIso(k0[0], k0[1]), f = Math.max(0, Math.min(1, (now - (g.b || g.r - 36e5)) / Math.max(1, g.r - (g.b || g.r - 36e5))));
          c.save(); c.setLineDash([4, 6]); c.lineWidth = 1.6; c.strokeStyle = 'rgba(142,107,196,.55)'; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(x, y); c.stroke(); c.setLineDash([]);
          const rx = a[0] + (x - a[0]) * f, ry = a[1] + (y - a[1]) * f; c.beginPath(); c.arc(rx, ry - 4, 7, 0, 6.3); c.fillStyle = '#FAFCF8'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#8E6BC4'; c.stroke(); c.font = '9px system-ui,"Apple Color Emoji","Segoe UI Emoji",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('🚩', rx, ry - 3.5); c.restore();
          // olayın kendisi
          c.save();
          const nab = .5 + .5 * Math.sin(now / 380);
          c.beginPath(); c.ellipse(x, y, 26 + nab * 4, 11 + nab * 2, 0, 0, 6.3); c.fillStyle = g.t === 'yildiz' ? 'rgba(255,214,102,.28)' : g.t === 'kervan' ? 'rgba(192,86,63,.2)' : 'rgba(94,156,138,.22)'; c.fill();
          if (g.t === 'yildiz') { const gr = c.createRadialGradient(x, y - 14, 2, x, y - 14, 30); gr.addColorStop(0, 'rgba(255,250,220,.95)'); gr.addColorStop(.4, 'rgba(255,214,102,' + (.45 + nab * .3).toFixed(2) + ')'); gr.addColorStop(1, 'rgba(255,214,102,0)'); c.fillStyle = gr; c.beginPath(); c.arc(x, y - 14, 30, 0, 6.3); c.fill(); }
          const gim = gezIm(g.t);
          if (gim) { const gs = 52; c.drawImage(gim, x - gs / 2, y - gs + 8 - (g.t === 'yildiz' ? nab * 4 : 0), gs, gs); }
          else {
          if (g.t === 'gocebe' && typeof wTent === 'function') { try { wTent(c, x - 8, y - 2, 18, '#C9A46A'); } catch (e) { } }
          c.font = (g.t === 'yildiz' ? 24 : 26) + 'px system-ui,"Apple Color Emoji","Segoe UI Emoji",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
          c.fillText(g.t === 'yildiz' ? '☄️' : g.t === 'kervan' ? '🐪' : '🧳', x + (g.t === 'gocebe' ? 12 : 0), y - 4 - (g.t === 'yildiz' ? nab * 4 : 0));
          if (g.t === 'kervan') { c.font = '14px system-ui,"Apple Color Emoji","Segoe UI Emoji",sans-serif'; c.fillText('📦', x + 16, y + 2); c.fillText('🗡️', x - 16, y - 18); }
          }
          if (z > .55) wLabel(c, x, y + 8, kkL(TUR[g.t].ad[0], TUR[g.t].ad[1]), '⏳ ' + tm(Math.max(0, (g.r - now) / 1000)));
          c.restore();
        });
      } catch (e) { }
      return eskiD.apply(this, arguments);
    };
  }

  document.addEventListener('click', function (e) {
    const b = e.target && e.target.closest ? e.target.closest('[data-gez]') : null; if (!b) return;
    e.preventDefault(); e.stopPropagation(); gonder(b.dataset.gez);
  }, true);
  setInterval(function () { try { if (typeof S !== 'undefined' && S) cikar(); } catch (e) { } }, 5000);
})();
