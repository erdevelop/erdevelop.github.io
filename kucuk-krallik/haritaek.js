/* 17.31: Dünya haritası ekleri
   - X:Y koordinatları (dokunulan karo, kalenin konumu, ekranın ortası)
   - Boş karoya dokununca arazi bilgisi, mesafe ve yol süresi
   - Koordinata git (🔍 araması içinde) ve yer imleri (⭐)
   - Sağ altta mini harita: dokununca oraya gider */
(function () {
  const ARAZI = { grass: ['🌾', 'Çayır', 'Meadow'], forest: ['🌲', 'Orman', 'Forest'], mount: ['⛰️', 'Dağ', 'Mountain'], sand: ['🏖️', 'Kumsal', 'Sand'], water: ['💧', 'Göl', 'Lake'], sea: ['🌊', 'Deniz', 'Sea'] };
  const YMAX = 20;

  window.hrTileAt = hrTileAt;
  function hrTileAt(wx, wy) { const u = (wx / (WTW / 2) + wy / (WTH / 2)) / 2, v = (wy / (WTH / 2) - wx / (WTW / 2)) / 2; return [Math.round(u), Math.round(v)]; }
  function hrIc(i, j) { return i >= 0 && j >= 0 && i < WN && j < WN; }
  function hrMesafe(i, j) { const k = KXY(); return Math.round(Math.hypot(i - k[0], j - k[1])); }
  function hrArazi(i, j) { wEnsure(); const t = (WTILE[i] && WTILE[i][j]) || 'grass', a = ARAZI[t] || ARAZI.grass; return { t: t, i: a[0], ad: kkL(a[1], a[2]) }; }
  function hrYer() { if (!Array.isArray(S.yerImi)) S.yerImi = []; return S.yerImi; }
  function hrYerBul(i, j) { return hrYer().findIndex(function (y) { return y.i === i && y.j === j; }); }

  window.hrKonumYazi = function (i, j) {
    const var0 = hrYerBul(i, j) >= 0;
    return '📍 <b>' + i + ':' + j + '</b> · ' + kkL(hrMesafe(i, j) + ' karo', hrMesafe(i, j) + ' tiles') + ' <button class="mini" data-hrb="yer" title="' + kkL('Yer imi', 'Bookmark') + '" aria-label="' + kkL('Yer imi', 'Bookmark') + '" style="padding:0 5px;min-height:0;line-height:1.4">' + (var0 ? '⭐' : '☆') + '</button>' + hrPayDugme(i, j, 1) + ' · ';
  };

  /* 17.246: koordinatı sohbette paylaş (sohbet.js kkKoordPaylas) */
  function hrPayDugme(i, j, mini) {
    if (typeof kkKoordPaylas !== 'function') return '';
    const t = kkL('Sohbette paylaş', 'Share in chat');
    return mini ? ' <button class="mini" data-hrp="' + i + ':' + j + '" title="' + t + '" aria-label="' + t + '" style="padding:0 5px;min-height:0;line-height:1.4">💬</button>'
      : '<button class="sm g" data-hrp="' + i + ':' + j + '" title="' + t + '" aria-label="' + t + '">💬 ' + kkL('Paylaş', 'Share') + '</button>';
  }
  function hrPaylas(i, j) {
    if (typeof kkKoordPaylas !== 'function') return;
    const s = hrSecili(); let ad = '';
    if (s && s.i === i && s.j === j) ad = String(s.ad || '').replace(/\s*\d{1,3}:\d{1,3}\s*$/, '').trim();
    if (!ad) ad = hrArazi(i, j).ad;
    kkKoordPaylas((ad ? ad.slice(0, 40) + ' ' : '') + i + ':' + j);
  }

  /* boş karoya dokunma */
  window.hrKaroSec = function (wx, wy) {
    const t = hrTileAt(wx, wy);
    if (!hrIc(t[0], t[1])) return false;
    window.selKind = 'tile'; window.selTile = t; window.hrSecT = Date.now();
    try { sfx('tap'); } catch (e) { }
    render(); return true;
  };
  window.hrKaroKart = function () {
    const t = window.selTile || KXY(), i = t[0], j = t[1], a = hrArazi(i, j), d = hrMesafe(i, j), yol = w2Travel(i, j) * (typeof kkSeferMul === 'function' ? kkSeferMul() : 1);
    const su = a.t === 'water' || a.t === 'sea';
    return '<article class="card"><div class="top"><h3>' + (typeof kartIk === 'function' ? kartIk('karo', '📍') : '📍') + ' ' + kkL('Karo', 'Tile') + ' ' + i + ':' + j + '</h3><span class="lv">' + a.i + ' ' + a.ad + '</span></div>' +
      '<p class="eff">' + (d < 1 ? kkL('Kalenin bulunduğu yer.', 'Your castle stands here.') : kkL('Kalene <b>' + d + '</b> karo uzakta. Bir ordu buraya yaklaşık <b>' + tm(yol) + '</b> yürür.', '<b>' + d + '</b> tiles from your castle. An army walks here in about <b>' + tm(yol) + '</b>.')) +
      '<br>' + (su ? kkL('Su karosu: burada hedef çıkmaz.', 'Water tile: no targets appear here.') : kkL('Burada şu an hedef yok. Kamplar, kaynaklar ve av hayvanları zamanla haritanın farklı yerlerinde belirir.', 'Nothing here right now. Camps, resources and game animals appear across the map over time.')) + '</p>' +
      '<div class="foot" style="gap:8px;align-items:center;flex-wrap:wrap"><small style="color:var(--mute);white-space:nowrap">' + kkL('Kalen', 'Your castle') + ': ' + KXY()[0] + ':' + KXY()[1] + '</small><span class="btns" style="gap:6px;margin-left:auto;flex-wrap:nowrap;white-space:nowrap"><button class="sm g" data-hrb="yer">' + (hrYerBul(i, j) >= 0 ? '⭐ ' + kkL('Yer iminden çıkar', 'Remove bookmark') : '☆ ' + kkL('Yer imi ekle', 'Add bookmark')) + '</button>' + hrPayDugme(i, j) + '<button class="sm g" data-hrb="kapa">✕</button></span></div></article>';
  };

  /* seçili hedefin koordinatı ve adı */
  function hrSecili() {
    if (window.selKind === 'tile' && window.selTile) { const t = window.selTile, a = hrArazi(t[0], t[1]); return { i: t[0], j: t[1], ad: a.ad + ' ' + t[0] + ':' + t[1], ik: a.i }; }
    const e = wEnts().find(wSelIs); if (!e) return null;
    const ik = e.k === 'me' ? '🏰' : e.k === 'lord' || e.k === 'npc' ? '🏯' : e.k === 'ter' ? '🏘️' : e.k === 'wave' ? '🔥' : e.k === 'boss' ? '🏯' : e.k === 'obj' ? (e.o.k === 'camp' ? '⛺' : e.o.k === 'hay' ? '🐾' : '⛏️') : '📍';
    return { i: e.i, j: e.j, ad: kkT(e.label || ''), ik: ik };
  }
  function hrYerToggle() {
    const s = hrSecili(); if (!s) return;
    const L = hrYer(), k = hrYerBul(s.i, s.j);
    if (k >= 0) { L.splice(k, 1); toast(kkL('Yer imi kaldırıldı', 'Bookmark removed')); }
    else { if (L.length >= YMAX) return toast(kkL('En çok ' + YMAX + ' yer imi olabilir', 'Up to ' + YMAX + ' bookmarks')); L.unshift({ i: s.i, j: s.j, ad: String(s.ad).slice(0, 40), ik: s.ik }); toast('⭐ ' + kkL('Yer imi eklendi', 'Bookmark added') + ': ' + s.i + ':' + s.j); }
    save(); const el = $('kmselBig'); if (el) el._h = ''; hrYerRender(); render();
  }

  /* koordinata git */
  function hrGit(i, j) {
    i = Math.max(0, Math.min(WN - 1, Math.round(i))); j = Math.max(0, Math.min(WN - 1, Math.round(j)));
    ['w2search', 'w2help', 'w2yer'].forEach(function (id) { const p = $(id); if (p) p.classList.add('hide'); });
    const e = wEnts().find(function (x) { return x.i === i && x.j === j; });
    if (e) { wSelect(e); return; }
    window.selKind = 'tile'; window.selTile = [i, j]; window.hrSecT = Date.now(); wPanTo(i, j); render();
  }
  window.hrGit = hrGit;

  /* yer imleri penceresi */
  function hrYerRender() {
    const p = $('w2yer'); if (!p) return; const L = hrYer();
    p.innerHTML = '<h4>⭐ ' + kkL('Yer imleri', 'Bookmarks') + '</h4>' +
      (L.length ? L.map(function (y, n) { return '<div class="hryr"><button class="sm g" data-hrg="' + n + '" style="flex:1;text-align:left">' + (y.ik || '📍') + ' ' + esc(y.ad) + ' <small style="color:var(--mute)">' + y.i + ':' + y.j + '</small></button><button class="mini" data-hrs="' + n + '" aria-label="' + kkL('Sil', 'Delete') + '">🗑️</button></div>'; }).join('')
        : '<p class="eff" style="margin:0 0 8px">' + kkL('Henüz yer imi yok. Haritada bir hedefe ya da boş bir karoya dokun, alttaki kartta ☆ düğmesine bas.', 'No bookmarks yet. Tap a target or an empty tile, then press ☆ on the card below.') + '</p>') +
      '<div class="btns" style="margin-top:8px"><button class="sm g" data-hrg="ev">🏰 ' + kkL('Kalem', 'My castle') + ' ' + KXY()[0] + ':' + KXY()[1] + '</button><button class="sm g" data-hrb="ykapa">' + kkL('Kapat', 'Close') + '</button></div>';
  }

  /* arayüz: başlığa ⭐ düğmesi, aramaya koordinat satırı */
  function hrUi() {
    const m = $('mapFull'); if (!m || $('mapYer')) return; const hd = m.querySelector('.mfh'), sc = $('mapScroll'); if (!hd || !sc || !$('mapHome')) return;
    const b = document.createElement('button'); b.className = 'mini'; b.id = 'mapYer'; b.textContent = '⭐'; b.title = kkL('Yer imleri', 'Bookmarks'); b.setAttribute('aria-label', b.title);
    b.onclick = function () { const p = $('w2yer'); hrYerRender(); p.classList.toggle('hide'); ['w2search', 'w2help'].forEach(function (id) { const q = $(id); if (q) q.classList.add('hide'); }); };
    hd.insertBefore(b, $('mapHome'));
    const p = document.createElement('div'); p.id = 'w2yer'; p.className = 'w2pop hide'; sc.appendChild(p);
    const st = document.createElement('style'); st.textContent = '.hryr{display:flex;gap:6px;align-items:center;margin:0 0 6px}.hryr .sm{white-space:normal;line-height:1.3}.w2xy{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:10px 0 0;padding-top:10px;border-top:1px solid var(--line)}.w2xy b{flex-basis:100%;font-size:13px}.w2xy input{width:64px;padding:5px 6px;border:1px solid var(--line);border-radius:8px;background:var(--card,#fff);color:inherit;font:inherit}@media (max-width:420px){#mapFull .mfh .mini{padding-left:6px;padding-right:6px}}';
    document.head.appendChild(st);
    const hb = $('mapHelp'); if (hb) hb.addEventListener('click', function () { p.classList.add('hide'); });
  }
  if (typeof w2Ui === 'function') { const eskiUi = w2Ui; w2Ui = function () { const r = eskiUi.apply(this, arguments); try { hrUi(); } catch (e) { } return r; }; }
  if (typeof w2SearchOpen === 'function') { const eskiAc = w2SearchOpen; w2SearchOpen = function () { const q = $('w2yer'); if (q) q.classList.add('hide'); return eskiAc.apply(this, arguments); }; }
  if (typeof w2SearchRender === 'function') {
    const eskiR = w2SearchRender;
    w2SearchRender = function () {
      const r = eskiR.apply(this, arguments), p = $('w2search'); if (!p) return r;
      const t = hrTileAt(wcam.x, wcam.y), x = Math.max(0, Math.min(WN - 1, t[0])), y = Math.max(0, Math.min(WN - 1, t[1]));
      const d = document.createElement('div'); d.className = 'w2xy';
      d.innerHTML = '<b>📍 ' + kkL('Koordinata git', 'Go to coordinates') + ' <small style="color:var(--mute);font-weight:500">(0–' + (WN - 1) + ')</small></b>X <input type="number" id="hrX" min="0" max="' + (WN - 1) + '" value="' + x + '" inputmode="numeric"> Y <input type="number" id="hrY" min="0" max="' + (WN - 1) + '" value="' + y + '" inputmode="numeric"><button class="sm" data-hrb="git">' + kkL('Git', 'Go') + '</button><button class="sm g" data-hrb="ev">🏰 ' + WC + ':' + WC + '</button>';
      p.appendChild(d); return r;
    };
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target && (e.target.id === 'hrX' || e.target.id === 'hrY')) { e.preventDefault(); hrGit(+$('hrX').value || 0, +$('hrY').value || 0); } });
  document.addEventListener('click', function (e) {
    const b = e.target && e.target.closest ? e.target.closest('[data-hrb],[data-hrg],[data-hrs],[data-hrp]') : null; if (!b) return;
    if (b.dataset.hrp) { const q = b.dataset.hrp.split(':'); return hrPaylas(+q[0], +q[1]); }
    if (b.dataset.hrg != null) { if (b.dataset.hrg === 'ev') return hrGit(KXY()[0], KXY()[1]); const y = hrYer()[+b.dataset.hrg]; if (y) hrGit(y.i, y.j); return; }
    if (b.dataset.hrs != null) { hrYer().splice(+b.dataset.hrs, 1); save(); hrYerRender(); const el = $('kmselBig'); if (el) el._h = ''; render(); return; }
    const k = b.dataset.hrb;
    if (k === 'yer') hrYerToggle();
    else if (k === 'kapa') { window.selKind = 'none'; render(); }
    else if (k === 'ykapa') { const p = $('w2yer'); if (p) p.classList.add('hide'); }
    else if (k === 'git') hrGit(+(($('hrX') || {}).value) || 0, +(($('hrY') || {}).value) || 0);
    else if (k === 'ev') hrGit(KXY()[0], KXY()[1]);
  });

  /* dünya koordinatlarında: seçili karo ve yer imi işaretleri */
  window.hrDunyaCiz = function (c, now) {
    const z = wcam.z;
    if (z > .5) { c.save(); c.font = '12px system-ui,"Apple Color Emoji","Segoe UI Emoji",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.globalAlpha = .9; hrYer().forEach(function (y) { const p = wIso(y.i, y.j); c.fillText('⭐', p[0] + 20, p[1] - 30); }); c.restore(); }
    if (window.selKind !== 'tile' || !window.selTile) return;
    const t = window.selTile, p = wIso(t[0], t[1]), hw = WTW / 2, hh = WTH / 2, k = .6 + .4 * Math.sin(now / 300);
    c.save(); c.beginPath(); c.moveTo(p[0], p[1] - hh); c.lineTo(p[0] + hw, p[1]); c.lineTo(p[0], p[1] + hh); c.lineTo(p[0] - hw, p[1]); c.closePath();
    c.fillStyle = 'rgba(255,248,230,' + (.18 + .12 * k).toFixed(2) + ')'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#FFF8E6'; c.stroke(); c.lineWidth = 1.6; c.setLineDash([5, 4]); c.strokeStyle = '#33504A'; c.stroke(); c.setLineDash([]);
    c.font = '700 11px Inter,system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'top'; c.lineJoin = 'round'; c.lineWidth = 3; c.strokeStyle = 'rgba(250,252,248,.9)'; const s = t[0] + ':' + t[1]; c.strokeText(s, p[0], p[1] + hh + 3); c.fillStyle = '#33504A'; c.fillText(s, p[0], p[1] + hh + 3);
    c.restore();
  };

  /* ekran koordinatlarında: orta karo rozeti ve mini harita */
  let mini = null, miniT = 0, miniR = null;
  function miniHazirla(mw, mh, dpr) {
    const now = Date.now(); if (mini && now - miniT < 4000 && mini._w === mw) return mini; if (!WTERC || wTerRow >= 0) return null;
    const cv = mini && mini._w === mw ? mini : document.createElement('canvas'); cv.width = Math.round(mw * dpr); cv.height = Math.round(mh * dpr); cv._w = mw;
    const g = cv.getContext('2d'), B = wTerBox(), x0 = -WN * WTW / 2, y0 = -WTH / 2, w = WN * WTW, h = WN * WTH;
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'medium';
    g.fillStyle = 'rgb(96,148,186)'; g.fillRect(0, 0, cv.width, cv.height);
    try { g.drawImage(WTERC, (x0 - B.x0) * WTERS, (y0 - B.y0) * WTERS, w * WTERS, h * WTERS, 0, 0, cv.width, cv.height); } catch (e) { }
    mini = cv; miniT = now; return cv;
  }
  function w2m(x, y, r) { return [r.x + (x + WN * WTW / 2) / (WN * WTW) * r.w, r.y + (y + WTH / 2) / (WN * WTH) * r.h]; }
  window.hrEkranCiz = function (c, cw, ch, dpr, now) {
    if (!wTerHazir()) return;
    c.save(); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    // orta karo rozeti
    const t = hrTileAt(wcam.x, wcam.y), ok = hrIc(t[0], t[1]), s = '📍 ' + (ok ? t[0] + ':' + t[1] : '—') + '  ·  🏰 ' + KXY()[0] + ':' + KXY()[1];
    c.font = '600 12px Nunito,system-ui,sans-serif'; const bw = c.measureText(s).width + 18;
    c.fillStyle = 'rgba(40,30,20,.62)'; c.beginPath(); if (c.roundRect) c.roundRect(10, 10, bw, 24, 12); else c.rect(10, 10, bw, 24); c.fill();
    c.fillStyle = '#fbf1de'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(s, 19, 22.5);
    // mini harita
    const mw = Math.round(Math.max(110, Math.min(180, cw * .34))), mh = Math.round(mw / 2), r = { x: cw - mw - 10, y: ch - mh - 10, w: mw, h: mh };
    if (ch < mh + 90 || cw < 260) { miniR = null; c.restore(); return; }
    miniR = r; const im = miniHazirla(mw, mh, dpr);
    c.save(); c.beginPath(); c.moveTo(r.x + r.w / 2, r.y); c.lineTo(r.x + r.w, r.y + r.h / 2); c.lineTo(r.x + r.w / 2, r.y + r.h); c.lineTo(r.x, r.y + r.h / 2); c.closePath();
    c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 8; c.fillStyle = 'rgba(40,30,20,.7)'; c.fill(); c.shadowBlur = 0; c.clip();
    if (im) c.drawImage(im, r.x, r.y, r.w, r.h);
    // görünen alan
    const z = wcam.z, a = w2m(wcam.x - cw / 2 / z, wcam.y - ch / 2 / z, r), b = w2m(wcam.x + cw / 2 / z, wcam.y + ch / 2 / z, r);
    c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 1.3; c.strokeRect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
    // noktalar
    const nok = function (i, j, col, rr) { const p = wIso(i, j), q = w2m(p[0], p[1], r); c.beginPath(); c.arc(q[0], q[1], rr, 0, 6.3); c.fillStyle = col; c.fill(); c.lineWidth = .8; c.strokeStyle = 'rgba(0,0,0,.45)'; c.stroke(); };
    let E = []; try { E = wEnts(); } catch (e) { }
    E.forEach(function (e) {
      if (e.k === 'me') return;
      if (e.k === 'ter') { if (e.own || e.open) nok(e.i, e.j, e.own ? '#5E9C8A' : '#E8F5D0', 1.6); return; }
      const col = e.k === 'lord' ? '#C0563F' : e.k === 'npc' ? '#8E6BC4' : e.k === 'boss' ? '#4E4A56' : e.k === 'wave' ? '#B4472F' : e.k === 'obj' ? (e.o.k === 'camp' ? (e.o.ej ? '#D9442E' : '#E08A3A') : e.o.k === 'hay' ? '#A8774E' : (KMBIO[e.o.r] || '#E3C878')) : '#fff';
      nok(e.i, e.j, col, e.k === 'lord' || e.k === 'npc' || e.k === 'boss' ? 2.6 : 2);
    });
    hrYer().forEach(function (y) { const p = wIso(y.i, y.j), q = w2m(p[0], p[1], r); c.fillStyle = '#FFD666'; c.font = '9px system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('★', q[0], q[1]); });
    (S.sefer || []).forEach(function (m) { try { const q0 = kkSeferXY(m, now), q = w2m(q0[0], q0[1], r); c.beginPath(); c.arc(q[0], q[1], 2, 0, 6.3); c.fillStyle = '#fff'; c.fill(); } catch (e) { } });
    if (window.selKind === 'tile' && window.selTile) nok(window.selTile[0], window.selTile[1], '#FFF8E6', 2.2);
    { const p = wIso(KXY()[0], KXY()[1]), q = w2m(p[0], p[1], r); c.beginPath(); c.arc(q[0], q[1], 3.4, 0, 6.3); c.fillStyle = '#fff'; c.fill(); c.beginPath(); c.arc(q[0], q[1], 2.2, 0, 6.3); c.fillStyle = '#3C8A5A'; c.fill(); }
    c.restore();
    c.beginPath(); c.moveTo(r.x + r.w / 2, r.y); c.lineTo(r.x + r.w, r.y + r.h / 2); c.lineTo(r.x + r.w / 2, r.y + r.h); c.lineTo(r.x, r.y + r.h / 2); c.closePath(); c.lineWidth = 1.5; c.strokeStyle = 'rgba(251,241,222,.85)'; c.stroke();
    c.restore();
  };
  /* mini haritaya dokununca oraya git (x,y: tuvale göre CSS piksel) */
  window.hrMiniTap = function (x, y) {
    const r = miniR; if (!r) return false;
    const dx = Math.abs(x - (r.x + r.w / 2)) / (r.w / 2), dy = Math.abs(y - (r.y + r.h / 2)) / (r.h / 2); if (dx + dy > 1.05) return false;
    const wx = (x - r.x) / r.w * WN * WTW - WN * WTW / 2, wy = (y - r.y) / r.h * WN * WTH - WTH / 2;
    if (window.kkSOdak) window.kkSOdak.takip = false;
    wPan = { fx: wcam.x, fy: wcam.y, tx: wx, ty: wy, t0: performance.now() };
    try { sfx('tap'); } catch (e) { }
    return true;
  };
})();
