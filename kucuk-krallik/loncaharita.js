/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* 17.35: Lonca üyeleri haritada ve takviye
   - Lonca arkadaşlarının kaleleri dünya haritasında lonca sancağıyla görünür (yer, üyenin kimliğinden hesaplanır; sis örtmez)
   - Kaleye dokununca kısa kart: ad, skor, Ana bina seviyesi, son görülme, gelen/giden takviye
   - 🐎 Kaynak gönder (17.181): haritayı kapatır, Lonca sekmesindeki Lonca kervanını bu üye seçili açar (loncakervan.js kvUyeAc)
   - 🛡️ Takviye gönder: en az 10 asker 8 saat o kalede nöbet tutar (o sürede senin evinde değildir), sonra döner
   - Gelen takviye: üyelerin kaydında { tkv: { to, n, son, ad } } varsa, baskında savunma gücüne eklenir (en çok +%50)
   Lonca belgesi en sık 3 dakikada bir okunur (harita açıkken). */
(function () {
  const OKU = 3 * 6e4, NOBET = 8 * 36e5, ENAZ = 10;
  let C = { t: 0, uid: '', uy: {}, mesgul: false, yer: {} };

  async function oku(zorla) {
    if (C.mesgul || typeof kAyar === 'undefined' || !kAyar.lonca || typeof kkLoncaOku !== 'function') return;
    if (!zorla && Date.now() - C.t < OKU) return;
    C.mesgul = true;
    try { const r = await kkLoncaOku(); if (r) { C.uid = r.uid; C.uy = (r.g && r.g.uyeler) || {}; C.ad = r.g && r.g.ad; C.arma = r.g && r.g.arma; } C.t = Date.now(); }
    catch (e) { } finally { C.mesgul = false; }
    try { const el = $('kmselBig'); if (el) el._h = ''; } catch (e) { }
  }
  window.lhrOku = oku; window._lhrC = function () { return C; };
  // 17.182: Lonca kervanı yolu için üyenin harita karosu (uyeler() aşağıda tanımlı, çağrıldığında hazır)
  window.lhrUyeYer = function (uid) { try { const e = uyeler().find(function (x) { return x.id === uid; }); return e ? [e.i, e.j] : null; } catch (x) { return null; } };

  function hash(s) { let h = 2166136261; for (let k = 0; k < s.length; k++) { h ^= s.charCodeAt(k); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967295; }
  function yerBul(uid, dolu) {
    const g = typeof kkYerOf === 'function' && kkYerOf(uid); if (g) return g; // 17.148: ortak haritadaki gerçek yer
    if (C.yer[uid]) return C.yer[uid];
    wEnsure(); const h = hash(uid), h2 = hash(uid + '#');
    for (let k = 0; k < 120; k++) {
      const a = (h + k * .618) * 6.283, r = 16 + ((h2 + k * .37) % 1) * 14, i = Math.round(WC + r * Math.cos(a)), j = Math.round(WC + r * Math.sin(a));
      if (i < 2 || j < 2 || i > WN - 3 || j > WN - 3) continue; const t = WTILE[i][j]; if (t === 'water' || t === 'sea' || t === 'mount') continue;
      if (dolu.some(function (p) { return Math.abs(p[0] - i) <= 2 && Math.abs(p[1] - j) <= 2; })) continue;
      C.yer[uid] = [i, j]; return C.yer[uid];
    }
    return null;
  }
  function uyeler() {
    if (typeof kAyar === 'undefined' || !kAyar.lonca) return [];
    const dolu = [];
    try { dolu.push(KXY()); } catch (e) { }
    return Object.keys(C.uy).filter(function (id) { return id !== C.uid; }).sort().map(function (id) {
      const p = yerBul(id, dolu); if (!p) return null; dolu.push(p);
      const u = C.uy[id] || {}; return { k: 'uye', id: id, i: p[0], j: p[1], u: u, label: u.ad || kkL('Üye', 'Member') };
    }).filter(Boolean);
  }
  // bana gelen takviyeler
  function gelen() {
    const now = Date.now(), L = [];
    for (const id in C.uy) { if (id === C.uid) continue; const t = (C.uy[id] || {}).tkv; if (t && t.to === C.uid && (+t.son || 0) > now && t.n > 0) L.push({ id: id, ad: (C.uy[id] || {}).ad || t.ad || '?', n: t.n, son: t.son }); }
    return L;
  }
  function bonus() {
    const n = gelen().reduce(function (a, x) { return a + x.n; }, 0); if (!n) return 0;
    let P = 0; for (const k in U) P += (S.ar && S.ar[k]) || 0;
    return Math.min(.5, n / Math.max(10, P) * .8);
  }
  window.lhrBonus = bonus; window.lhrGelen = function () { try { return gelen(); } catch (e) { return []; } };

  /* ---------- savunmaya etki ---------- */
  if (typeof defend0 === 'function') {
    const eskiD = defend0;
    defend0 = function () {
      const b = bonus(); window._tkvSav = b ? 1 + b : 0;
      if (b) try { const msg = '🛡️ ' + kkL('Lonca takviyesi savaşta: savunma +%', 'Guild reinforcements in the battle: defence +') + Math.round(b * 100) + kkL('', '%'); if (kkOlay(msg) === 'live') toast(msg); } catch (e) { }
      try { return eskiD.apply(this, arguments); } finally { window._tkvSav = 0; }
    };
  }
  function bufKur() { if (typeof kkBufSar === 'function') kkBufSar('tkv', function (k) { return k === 'guc' && window._tkvSav ? window._tkvSav : 1; }); }
  bufKur(); setTimeout(bufKur, 3000);

  /* ---------- harita ---------- */
  if (typeof wEnts === 'function') { const eskiE = wEnts; wEnts = function () { const R = eskiE.apply(this, arguments); try { uyeler().forEach(function (e) { R.push(e); }); } catch (e) { } return R; }; }
  if (typeof wSelIs === 'function') { const eskiI = wSelIs; wSelIs = function (e) { if (e && e.k === 'uye') return window.selKind === 'uye' && window.selUye === e.id; return eskiI.apply(this, arguments); }; }
  if (typeof wSelect === 'function') { const eskiS = wSelect; wSelect = function (e) { if (e && e.k === 'uye') window.selUye = e.id; return eskiS.apply(this, arguments); }; }
  if (typeof mapAc === 'function') { const eskiA = mapAc; mapAc = function () { const r = eskiA.apply(this, arguments); oku(); return r; }; }
  setInterval(function () { if (window.mapOpen) oku(); tkvDenetle(); }, 15000);

  function sonGor(t) { return typeof loncaSonHtml === 'function' ? loncaSonHtml(t) : ''; }
  function benimTkv() { return (S.sefer || []).find(function (m) { return m.kind === 'tkv' && m.ph !== 'back'; }); }
  if (typeof w2Card === 'function') {
    const eskiC = w2Card;
    w2Card = function () {
      const k = window.selKind;
      if (k === 'me') { const h = eskiC.apply(this, arguments), G = gelen(); if (!G.length) return h; return h.replace(/<\/article>((?:\s*<\/div>)*)\s*$/, function (m0, d) { return '<p class="eff" style="margin:6px 0 0">🛡️ ' + kkL('Lonca takviyesi: ', 'Guild reinforcements: ') + G.map(function (x) { return kkEsc(x.ad) + ' · ' + fmt(x.n) + kkL(' asker', ' soldiers') + ' (' + tm(Math.max(0, (x.son - Date.now()) / 1000)) + ')'; }).join(', ') + kkL(' · baskında savunma +%', ' · raid defence +') + Math.round(bonus() * 100) + kkL('', '%') + '</p></article>' + d; }); }
      if (k !== 'uye') return eskiC.apply(this, arguments);
      const e = uyeler().find(function (x) { return x.id === window.selUye; }); if (!e) { window.selKind = 'none'; return eskiC.apply(this, arguments); }
      const u = e.u, now = Date.now(), dur = w2Travel(e.i, e.j) * (typeof kkSeferMul === 'function' ? kkSeferMul() : 1), A = {}; for (const kk in U) { const n = Math.min(sel[kk] || 0, S.ar[kk] || 0); if (n > 0) A[kk] = n; }
      const bm = benimTkv(), buraya = bm && bm.target === e.id, dolu = sefYanSay() >= sefYanMax(), gl = gelen().find(function (x) { return x.id === e.id; });
      let body = kkL('Lonca arkadaşın', 'Your guildmate') + (C.ad ? ' · ' + kkEsc(C.ad) : '') + '<br>' + kkL('Skor: ', 'Score: ') + '<b>' + fmt(u.skor || 0) + '</b>' + (u.sv ? ' · ' + kkL('Ana bina Sv ', 'Town hall Lv ') + u.sv : '') + ' · ' + sonGor(u.t);
      if (gl) body += '<br>🛡️ ' + kkL('Sana takviye gönderdi: ', 'Reinforcing you: ') + fmt(gl.n) + kkL(' asker · ', ' soldiers · ') + tm(Math.max(0, (gl.son - now) / 1000));
      if (u.tkv && u.tkv.to && u.tkv.to !== C.uid && (+u.tkv.son || 0) > now) { const to = C.uy[u.tkv.to]; body += '<br>🛡️ ' + kkL('Şu an ', 'Now reinforcing ') + kkEsc((to && to.ad) || '?') + kkL(' kalesinde nöbette', '’s castle'); }
      body += '<br>' + kkL('Takviye gönderirsen askerlerin <b>8 saat</b> onun kalesinde nöbet tutar ve baskında savunmasını güçlendirir. Bu sürede senin evinde değildirler.', 'Reinforce them and your soldiers guard their castle for <b>8 hours</b>, strengthening its raid defence. They are away from your home meanwhile.');
      let why = '';
      if (buraya) why = bm.ph === 'go' ? kkL('Takviyen yolda.', 'Your reinforcements are on the way.') : kkL('Takviyen nöbette: ', 'Your reinforcements are on guard: ') + tm(Math.max(0, (bm.t1 - now) / 1000)) + kkL(' kaldı.', ' left.');
      else if (bm) why = kkL('Aynı anda tek bir kaleye takviye gönderebilirsin.', 'You can reinforce only one castle at a time.');
      else if (dolu) why = kkL('Bütün sefer yerleri dolu.', 'All march slots are busy.');
      const can = !bm && !dolu, az = kkTot(A) < ENAZ;
      const arma = typeof kkArma === 'function' ? kkArma(u.arma) : '';
      return '<article class="card"><div class="top"><h3>' + arma + '🏰 ' + kkEsc(e.label) + '</h3><span class="lv">🛡️ ' + kkL('Lonca', 'Guild') + '</span></div><p class="eff">' + body + '</p>' + (why ? '<p class="eff" style="margin:6px 0">' + why + (buraya ? ' ' + (typeof kkGeriBtn === 'function' ? kkGeriBtn(bm) : '') : '') + '</p>' : '') + (can ? w2Army() : '') +
        '<div class="foot" style="gap:8px;align-items:center"><small style="color:var(--mute)">' + (typeof hrKonumYazi === 'function' ? hrKonumYazi(e.i, e.j) : '') + kkL('Yol: ', 'Trip: ') + tm(dur) + '</small><span class="btns" style="gap:6px">' + '<button class="g" data-kvgit="' + kkEsc(e.id) + '" data-kvad="' + kkEsc(e.label) + '">🐎 ' + kkL('Kaynak gönder', 'Send resources') + '</button>' + (can ? '<button data-tkv="' + e.id + '"' + (az ? ' disabled' : '') + '>🛡️ ' + kkL('Takviye gönder', 'Send reinforcements') + '</button>' : '') + '</span></div>' +
        (can && az ? '<p class="eff lack" style="margin:6px 0 0">' + kkL('En az ' + ENAZ + ' asker seç.', 'Select at least ' + ENAZ + ' soldiers.') + '</p>' : '') + '</article>';
    };
  }

  /* ---------- takviye seferi ---------- */
  function gonder(uid) {
    const e = uyeler().find(function (x) { return x.id === uid; }); if (!e) return toast(kkL('Üye bulunamadı', 'Member not found'));
    if (!Array.isArray(S.sefer)) S.sefer = [];
    if (sefYanSay() >= sefYanMax()) return toast(kkL('Aynı anda en fazla ' + sefYanMax() + ' yan iş (keşif, köylü kafilesi, kervan)', 'At most ' + sefYanMax() + ' side jobs at once (scouting, villager caravans, guild caravans)'));
    if (benimTkv()) return toast(kkL('Zaten bir kaleye takviyen var', 'You are already reinforcing a castle'));
    const A = {}; for (const k in U) { const n = Math.min(sel[k] || 0, S.ar[k] || 0); if (n > 0) A[k] = n; }
    if (kkTot(A) < ENAZ) return toast(kkL('En az ' + ENAZ + ' asker seç', 'Select at least ' + ENAZ + ' soldiers'));
    const now = Date.now(), dur = Math.round(Math.max(12, Math.hypot(e.i - KXY()[0], e.j - KXY()[1]) * 7) * (typeof kkSeferMul === 'function' ? kkSeferMul() : 1)) * 1000;
    for (const k in A) S.ar[k] = (S.ar[k] || 0) - A[k];
    S.sefer.push({ id: 's' + now.toString(36) + ((Math.random() * 999) | 0), kind: 'tkv', target: uid, ad: e.label, ti: e.i, tj: e.j, res: false, A: A, A0: Object.assign({}, A), x: e.i, y: e.j, t0: now, t1: now + dur, ph: 'go' });
    toast('🛡️ ' + kkL('Takviye yola çıktı · varış ', 'Reinforcements set off · arrive in ') + tm(dur / 1000)); try { sfx('tap'); } catch (x) { }
    save(); const el = $('kmselBig'); if (el) el._h = ''; render();
  }
  if (typeof seferPos === 'function') { const eskiP = seferPos; seferPos = function (kind, target) { if (kind === 'tkv') { const m = (S.sefer || []).find(function (x) { return x.kind === 'tkv' && x.target === target; }); if (m) return [m.ti, m.tj]; const e = uyeler().find(function (x) { return x.id === target; }); return e ? [e.i, e.j] : KXY(); } return eskiP.apply(this, arguments); }; }
  if (typeof seferAd === 'function') { const eskiA = seferAd; seferAd = function (m) { if (m && m.kind === 'tkv') return '🛡️ ' + kkL('Takviye: ', 'Reinforce: ') + (m.ad || '?'); return eskiA.apply(this, arguments); }; }
  if (typeof seferCoz === 'function') {
    const eskiC = seferCoz;
    seferCoz = function (m) {
      if (!m || m.kind !== 'tkv') return eskiC.apply(this, arguments);
      m.loot = { r: 'w', amt: 0 }; m.work = NOBET;
      const son = Date.now() + NOBET;
      if (typeof kkLoncaYaz === 'function') kkLoncaYaz({ tkv: { to: m.target, n: Math.round(kkTot(m.A)), son: son, ad: (typeof benimAd === 'function' ? benimAd('') : '') } }).then(function (ok) { if (ok) S.tkvYaz = 1; });
      const msg = '🛡️ ' + kkL('Takviyen vardı: ', 'Your reinforcements arrived: ') + (m.ad || '') + kkL(' · 8 saat nöbet', ' · 8 hours on guard');
      try { if (kkOlay(msg) === 'live') toast(msg); } catch (e) { }
    };
  }
  // nöbet bitince (ya da geri çağrılınca) kayıttaki takviye silinir
  function tkvDenetle() {
    try { if (!S.tkvYaz) return; if ((S.sefer || []).some(function (m) { return m.kind === 'tkv' && m.ph === 'work'; })) return; S.tkvYaz = 0; if (typeof kkLoncaYaz === 'function') kkLoncaYaz({ tkv: null }); } catch (e) { }
  }
  // nöbetteki birlik kalkan simgesiyle
  if (typeof hbSefer === 'function') { const eskiH = hbSefer; hbSefer = function (c, m, x, y, a, b, now) { if (m && m.kind === 'tkv' && m.ph === 'work' && typeof hbBirlik === 'function' && hbIm('harita/b-inf')) { hbBirlik(c, x, y + 6, hbOrduTur(m.A), false, '#3f8a72', now, '🛡️', true); return true; } return eskiH.apply(this, arguments); }; }

  /* ---------- çizim: üye kaleleri ---------- */
  if (typeof window.hrDunyaCiz === 'function') {
    const eskiD = window.hrDunyaCiz;
    window.hrDunyaCiz = function (c, now) {
      try {
        const z = wcam.z, G = gelen();
        uyeler().forEach(function (e) {
          const p = wIso(e.i, e.j), x = p[0], y = p[1], sv = +e.u.sv || 1, tier = sv >= 40 ? 3 : sv >= 20 ? 2 : 1;
          wCastle(c, x, y - 6, '#4F7FB8', .8, false, tier);
          // lonca sancağı
          c.save(); c.strokeStyle = '#5a4630'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x + 22, y - 6); c.lineTo(x + 22, y - 44); c.stroke();
          const dal = Math.sin(now / 300 + e.i) * 2; c.fillStyle = '#3E6FA8'; c.beginPath(); c.moveTo(x + 22, y - 44); c.lineTo(x + 40, y - 40 + dal); c.lineTo(x + 22, y - 34); c.closePath(); c.fill();
          c.font = '9px system-ui,"Apple Color Emoji","Segoe UI Emoji",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText('🛡️', x + 29, y - 39.5 + dal / 2); c.restore();
          if (G.some(function (g) { return g.id === e.id; })) { c.save(); c.font = '13px system-ui,"Apple Color Emoji","Segoe UI Emoji",sans-serif'; c.textAlign = 'center'; c.fillText('🤝', x - 22, y - 30); c.restore(); }
          if (z > .5) wLabel(c, x, y + 10, e.label, kkL('lonca', 'guild') + ' · Sv ' + sv);
        });
      } catch (e) { }
      return eskiD.apply(this, arguments);
    };
  }
  document.addEventListener('click', function (e) {
    const kg = e.target && e.target.closest ? e.target.closest('[data-kvgit]') : null; // 17.181: Lonca kervanını bu üye seçili açar
    if (kg) { e.preventDefault(); e.stopPropagation(); if (typeof kvUyeAc === 'function') kvUyeAc(kg.dataset.kvgit, kg.dataset.kvad); return; }
    const b = e.target && e.target.closest ? e.target.closest('[data-tkv]') : null; if (!b) return;
    e.preventDefault(); e.stopPropagation(); gonder(b.dataset.tkv);
  }, true);
})();
