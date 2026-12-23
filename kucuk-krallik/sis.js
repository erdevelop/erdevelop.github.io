/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* 17.34: Haritada savaş sisi
   - Keşfedilmemiş karolar bulutla kapalı; içlerindeki hedefler görünmez, dokunulamaz
   - Listeden ya da aramadan seçilen hedefin yeri (küçük bir alan) açılır
   - Kalenin çevresi açık başlar (eski kayıtlarda çağa göre daha geniş)
   - Yürüyen ordular çevrelerini açar, vardıkları yerin çevresi açılır
   - Sisli karoya dokununca 🔭 kâşif gönderilebilir (kâşif yoksa 50 piyade); varınca geniş bir alan açılır
   - 13×13 karoluk her bölge büyük ölçüde açılınca küçük bir keşif ödülü gelir (17.130: 127×127 haritada 10×10 = 100 bölge; önce 7×7, 361 bölge)
   Kayıt: S.sis (karo bitleri, base64), S.sisB (ödülü alınmış bölgeler) */
(function () {
  var SIS_P = 50; // 17.293: kâşif yoksa giden piyade (asker ×10; önce 5)
  const BOL = 13, NB = Math.ceil(WN / BOL), FS = .125;
  let B = null, kirli = true, FOGC = null, sonCiz = 0, kayitT = 0;

  function kodla(a) { const n = Math.ceil(a.length / 8), u = new Uint8Array(n); for (let k = 0; k < a.length; k++) if (a[k]) u[k >> 3] |= 1 << (k & 7); let s = ''; for (let k = 0; k < n; k++) s += String.fromCharCode(u[k]); return btoa(s); }
  function coz(s) { const a = new Uint8Array(WN * WN); try { const b = atob(s); for (let k = 0; k < a.length; k++) a[k] = (b.charCodeAt(k >> 3) >> (k & 7)) & 1; } catch (e) { } return a; }
  function ic(i, j) { return i >= 0 && j >= 0 && i < WN && j < WN; }

  function sisB() {
    if (B && B._s === S.sis) return B;
    if (S.sis) { B = coz(S.sis); B._s = S.sis; if (S.sisBv !== 2) bolgeYenile(); return B; }
    // ilk kurulum: kalenin çevresi; ilerlemiş kayıtlarda çağa göre daha geniş
    B = new Uint8Array(WN * WN);
    let st = 1; try { st = stg(S.lv) || 1; } catch (e) { }
    const r0 = 11 + 2 * Math.min(4, Math.max(0, st - 1));
    ac(WC, WC, r0, true);
    try { WFIX.lords.concat([WFIX.boss, WFIX.wave]).forEach(function (p) { ac(p[0], p[1], 2, true); }); } catch (e) { }
    try { (WTERP || []).forEach(function (p, n) { if (S.ter && (S.ter[n] || n === 0 || S.ter[n - 1])) ac(p[0], p[1], 2, true); }); } catch (e) { }
    bolgeYenile();
    yaz(); return B;
  }
  // 17.130: bölge boyu değişti; ödülü alınmış bölgeler açık alana göre ödülsüz yeniden hesaplanır
  function bolgeYenile() { S.sisB = {}; for (let a = 0; a < NB; a++) for (let b = 0; b < NB; b++) if (bolgeOran(a, b) >= .6) S.sisB[a + ',' + b] = 1; S.sisBv = 2; }
  function yaz() { S.sis = kodla(B); B._s = S.sis; }
  function acik(i, j) { if (!ic(i, j)) return true; return !!sisB()[i * WN + j]; }
  function bolgeOran(a, b) { let n = 0, t = 0; for (let i = a * BOL; i < Math.min(WN, a * BOL + BOL); i++) for (let j = b * BOL; j < Math.min(WN, b * BOL + BOL); j++) { t++; if (B[i * WN + j]) n++; } return t ? n / t : 0; }
  // r yarıçaplı daireyi aç; yeni açılan karo sayısını döndürür
  function ac(i, j, r, sessiz) {
    if (!B) sisB(); let n = 0; const R = Math.ceil(r), bol = {};
    for (let a = -R; a <= R; a++) for (let b = -R; b <= R; b++) { if (a * a + b * b > r * r + .5) continue; const x = Math.round(i) + a, y = Math.round(j) + b; if (!ic(x, y) || B[x * WN + y]) continue; B[x * WN + y] = 1; n++; bol[Math.floor(x / BOL) + ',' + Math.floor(y / BOL)] = 1; }
    if (n && !sessiz) { yaz(); kirli = true; odulBak(Object.keys(bol)); if (Date.now() - kayitT > 4000) { kayitT = Date.now(); try { save(); } catch (e) { } } }
    else if (n) kirli = true;
    return n;
  }
  window.sisAcik = acik; window.sisAc = function (i, j, r) { return ac(i, j, r); };

  function odulBak(L) {
    S.sisB = S.sisB || {};
    L.forEach(function (k) {
      if (S.sisB[k]) return; const p = k.split(','), a = +p[0], b = +p[1];
      if (bolgeOran(a, b) < .6) return; S.sisB[k] = 1;
      let hz = .5; try { hz = kkOdulHiz('g'); } catch (e) { }
      const o = { g: Math.round(Math.max(60, hz * 300)) };
      if (Math.random() < .35) o.mc = 1 + (Math.random() < .3 ? 1 : 0);
      if (Math.random() < .1) o.e = { kese: 1 };
      try { kkMiniOdulVer(o, kkL('keşif', 'exploration')); } catch (e) { }
      const say = Object.keys(S.sisB).length, msg = '🌫️ ' + kkL('Yeni bölge keşfedildi', 'New region explored') + ' (' + say + '/' + (NB * NB) + ') · ' + (typeof kkMiniOdulYaz === 'function' ? kkMiniOdulMetin(o) : '');
      try { if (kkOlay(msg) === 'live') toast(msg); } catch (e) { }
      try { if (typeof syAdd === 'function') syAdd(3); } catch (e) { }
    });
  }

  /* ---------- sis resmi (dünya kutusu, düşük çözünürlük) ---------- */
  function sisCiz() {
    const Bx = wTerBox(); if (!FOGC) { FOGC = document.createElement('canvas'); FOGC.width = Math.round(Bx.w * FS); FOGC.height = Math.round(Bx.h * FS); }
    const c = FOGC.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, FOGC.width, FOGC.height);
    c.setTransform(FS, 0, 0, FS, -Bx.x0 * FS, -Bx.y0 * FS);
    // yalnız harita karolarını örten bulut tabakası
    const hw = WTW / 2, hh = WTH / 2, t = wIso(0, 0), r = wIso(WN - 1, 0), b = wIso(WN - 1, WN - 1), l = wIso(0, WN - 1), pad = 1.6;
    c.beginPath(); c.moveTo(t[0], t[1] - hh * pad); c.lineTo(r[0] + hw * pad, r[1]); c.lineTo(b[0], b[1] + hh * pad); c.lineTo(l[0] - hw * pad, l[1]); c.closePath();
    c.fillStyle = 'rgb(214,219,226)'; c.fill();
    c.save(); c.clip();
    for (let k = 0; k < Math.round(260 * WN * WN / 3969); k++) { const u = wHash(k, 401) * WN, v = wHash(k, 977) * WN, p = wIso(u, v), rr = 60 + wHash(k, 13) * 160; c.fillStyle = k % 3 ? 'rgba(240,243,247,.55)' : 'rgba(176,184,196,.35)'; c.beginPath(); c.ellipse(p[0], p[1], rr, rr * .5, 0, 0, 6.3); c.fill(); }
    c.restore();
    // açık karoları yumuşak kenarla sil
    c.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < WN; i++) for (let j = 0; j < WN; j++) {
      if (!B[i * WN + j]) continue; const p = wIso(i, j);
      let kenar = false; for (let a = -1; a <= 1 && !kenar; a++) for (let d = -1; d <= 1; d++) { const x = i + a, y = j + d; if (ic(x, y) && !B[x * WN + y]) { kenar = true; break; } }
      if (!kenar) { c.fillStyle = '#000'; c.beginPath(); c.moveTo(p[0], p[1] - hh * 1.5); c.lineTo(p[0] + hw * 1.5, p[1]); c.lineTo(p[0], p[1] + hh * 1.5); c.lineTo(p[0] - hw * 1.5, p[1]); c.closePath(); c.fill(); continue; }
      const g = c.createRadialGradient(p[0], p[1], 4, p[0], p[1], hw * 1.25); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(.55, 'rgba(0,0,0,.85)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g; c.save(); c.translate(p[0], p[1]); c.scale(1, .55); c.translate(-p[0], -p[1]); c.beginPath(); c.arc(p[0], p[1], hw * 1.25, 0, 6.3); c.fill(); c.restore();
    }
    c.globalCompositeOperation = 'source-over'; kirli = false; sonCiz = Date.now();
  }
  function sisHazir() { sisB(); if (kirli && (!FOGC || Date.now() - sonCiz > 400)) sisCiz(); return FOGC; }

  /* ---------- harita kancaları ---------- */
  if (typeof kkHaritaMevsim === 'function') {
    const eskiM = kkHaritaMevsim;
    kkHaritaMevsim = function (c, Bx) {
      const r = eskiM.apply(this, arguments);
      try { const f = sisHazir(); if (f) { c.save(); c.imageSmoothingEnabled = true; c.globalAlpha = .96; c.drawImage(f, Bx.x0, Bx.y0, Bx.w, Bx.h); c.restore(); } } catch (e) { }
      return r;
    };
  }
  function gorunur(e) { if (!e || e.k === 'me' || e.k === 'uye' || e.k === 'oyn') return true; if (e.k === 'ter' && (e.own || e.open)) return true; if (e.k === 'obj' && typeof ksToplayan === 'function' && ksToplayan(e.o)) return true; /* 17.343: birliği görünen alan seçilebilir */ return acik(e.i, e.j); }
  window.sisGorunur = gorunur;
  if (typeof wEnts === 'function') { const eskiE = wEnts; wEnts = function () { return eskiE.apply(this, arguments).filter(gorunur); }; }
  if (typeof wSelect === 'function') {
    const eskiS = wSelect;
    wSelect = function (e) {
      if (e && !gorunur(e)) { ac(e.i, e.j, 1.5); toast('🔭 ' + kkL('Hedefin yeri haritada işaretlendi', 'The target’s place is now marked on the map')); }
      return eskiS.apply(this, arguments);
    };
  }
  if (typeof hrKaroKart === 'function') {
    const eskiK = hrKaroKart;
    hrKaroKart = function () {
      const t = window.selTile || KXY(); if (acik(t[0], t[1])) return eskiK.apply(this, arguments);
      const i = t[0], j = t[1], yol = w2Travel(i, j) * (typeof kkSeferMul === 'function' ? kkSeferMul() : 1), sc = Math.floor((S.ar && S.ar.sc) || 0), pi = Math.floor((S.ar && S.ar.inf) || 0);
      const ne = sc >= 1 ? '🔭 ' + kkL('1 kâşif', '1 scout') : pi >= SIS_P ? '⚔️ ' + kkL(SIS_P + ' piyade (kâşifin yok)', SIS_P + ' infantry (no scouts)') : '';
      const dolu = sefYanSay() >= sefYanMax(), yolda = (S.sefer || []).some(function (m) { return m.kind === 'sis' && m.target === i + ':' + j; });
      const say = Object.keys(S.sisB || {}).length;
      return '<article class="card"><div class="top"><h3>' + (typeof kartIk === 'function' ? kartIk('sis', '🌫️') : '🌫️') + ' ' + kkL('Sisli bölge', 'Fogged area') + ' ' + i + ':' + j + '</h3><span class="lv">' + kkL('keşfedilmedi', 'unexplored') + '</span></div>' +
        '<p class="eff">' + kkL('Burayı henüz kimse görmedi. Sisin altında kamplar, kaynaklar, av hayvanları ve komşu krallıklar olabilir. Bir kâşif gönder: vardığı yerin çevresindeki geniş alan açılır. Ordular da yürüdükleri yolu açar.', 'No one has seen this place yet. Camps, resources, animals and neighbouring kingdoms may hide under the fog. Send a scout: the wide area around where it arrives is revealed. Armies also reveal the road they march on.') +
        '<br>' + kkL('Keşfedilen bölge: <b>' + say + '</b> / ' + (NB * NB) + ' · her yeni bölge küçük bir ödül verir.', 'Regions explored: <b>' + say + '</b> / ' + (NB * NB) + ' · each new region gives a small reward.') + '</p>' +
        (ne ? '' : '<p class="eff lack">' + kkL('Gönderecek kâşifin ya da en az ' + SIS_P + ' piyaden yok. Kışladan kâşif eğit.', 'You have no scouts and fewer than ' + SIS_P + ' infantry. Train scouts at the barracks.') + '</p>') +
        (dolu ? '<p class="eff">' + kkL('Bütün sefer yerleri dolu.', 'All march slots are busy.') + '</p>' : '') +
        '<div class="foot" style="gap:8px;align-items:center"><small style="color:var(--mute)">' + (typeof hrKonumYazi === 'function' ? hrKonumYazi(i, j) : '') + kkL('Yol: ', 'Trip: ') + tm(yol) + '</small><span class="btns" style="gap:6px"><button data-sisg="' + i + ':' + j + '"' + (!ne || dolu || yolda ? ' disabled' : '') + '>' + (yolda ? kkL('Kâşif yolda', 'Scout on the way') : '🔭 ' + kkL('Keşfe gönder', 'Send to explore')) + '</button></span></div>' +
        (ne ? '<p class="eff" style="margin:6px 0 0;color:var(--mute)">' + kkL('Gidecek: ', 'Goes: ') + ne + '</p>' : '') + '</article>';
    };
  }

  /* ---------- kâşif seferi ---------- */
  function sisGonder(hedef) {
    if (!Array.isArray(S.sefer)) S.sefer = [];
    if (sefYanSay() >= sefYanMax()) return toast(kkL('Aynı anda en fazla ' + sefYanMax() + ' yan iş (keşif, köylü kafilesi, kervan)', 'At most ' + sefYanMax() + ' side jobs at once (scouting, villager caravans, guild caravans)'));
    const p = hedef.split(':').map(Number), sc = Math.floor((S.ar && S.ar.sc) || 0);
    let A = {}, nsc = 0;
    if (sc >= 1) { nsc = 1; S.ar.sc = sc - 1; }
    else if ((S.ar.inf || 0) >= SIS_P) { A = { inf: SIS_P }; S.ar.inf -= SIS_P; }
    else return toast(kkL('Gönderecek kâşifin yok', 'You have no scout to send'));
    const now = Date.now(), dur = Math.round(Math.max(12, Math.hypot(p[0] - KXY()[0], p[1] - KXY()[1]) * 7) * (typeof kkSeferMul === 'function' ? kkSeferMul() : 1) * (nsc ? .6 : 1)) * 1000;
    S.sefer.push({ id: 's' + now.toString(36) + ((Math.random() * 999) | 0), kind: 'sis', target: hedef, res: false, sc: nsc, A: A, A0: Object.assign({}, A), x: p[0], y: p[1], t0: now, t1: now + dur, ph: 'go' });
    toast('🔭 ' + kkL('Kâşif yola çıktı · varış ', 'Scout set off · arrives in ') + tm(dur / 1000)); try { sfx('tap'); } catch (e) { }
    save(); const el = $('kmselBig'); if (el) el._h = ''; render();
  }
  window.sisGonder = sisGonder;
  if (typeof seferPos === 'function') { const eskiP = seferPos; seferPos = function (kind, target) { if (kind === 'sis' && typeof target === 'string') return target.split(':').map(Number); return eskiP.apply(this, arguments); }; }
  if (typeof seferAd === 'function') { const eskiA = seferAd; seferAd = function (m) { if (m && m.kind === 'sis') return kkL('Keşif', 'Exploration') + ' ' + m.target; return eskiA.apply(this, arguments); }; }
  if (typeof seferCoz === 'function') {
    const eskiC = seferCoz;
    seferCoz = function (m) {
      if (m && m.kind === 'sis') {
        const p = String(m.target).split(':').map(Number), n = ac(p[0], p[1], m.sc ? 6 : 4);
        m.loot = { r: 'w', amt: 0 };
        const msg = '🔭 ' + kkL('Kâşif vardı: ', 'Scout arrived: ') + m.target + ' · ' + kkL(n + ' karo açıldı', n + ' tiles revealed');
        try { if (kkOlay(msg) === 'live') toast(msg); } catch (e) { }
        return;
      }
      const r = eskiC.apply(this, arguments);
      try { const p = seferPos(m.kind, m.target); ac(p[0], p[1], 3); } catch (e) { }
      return r;
    };
  }
  if (typeof seferTick === 'function') {
    const eskiT = seferTick;
    seferTick = function () {
      const now = Date.now();
      (S.sefer || []).forEach(function (m) { if (m.kind === 'sis' && m.ph === 'back' && now >= m.t1 && m.sc) { S.ar.sc = (S.ar.sc || 0) + m.sc; m.sc = 0; } });
      return eskiT.apply(this, arguments);
    };
  }
  // yürüyen ordular çevrelerini açar
  setInterval(function () {
    try {
      if (typeof S === 'undefined' || !S || !S.sefer || !S.sefer.length) return; const now = Date.now();
      S.sefer.forEach(function (m) { const q = kkSeferXY(m, now), u = (q[0] / (WTW / 2) + q[1] / (WTH / 2)) / 2, v = (q[1] / (WTH / 2) - q[0] / (WTW / 2)) / 2; ac(u, v, m.kind === 'sis' ? 2.5 : 2); });
    } catch (e) { }
  }, 1500);
  // sıradaki bölge (fetih) her zaman görünür
  setInterval(function () { try { if (typeof S === 'undefined' || !S || !S.basla) return; sisB(); (WTERP || []).forEach(function (p, n) { if (S.ter && (S.ter[n] || n === 0 || S.ter[n - 1]) && !acik(p[0], p[1])) ac(p[0], p[1], 2); }); } catch (e) { } }, 5000);

  document.addEventListener('click', function (e) {
    const b = e.target && e.target.closest ? e.target.closest('[data-sisg]') : null; if (!b) return;
    e.preventDefault(); e.stopPropagation(); sisGonder(b.dataset.sisg);
  }, true);

  /* mini harita: sis örtüsü */
  if (typeof hrEkranCiz === 'function') {
    const eskiH = hrEkranCiz;
    hrEkranCiz = function (c, cw, ch, dpr, now) {
      const r = eskiH.apply(this, arguments);
      try {
        if (wTerRow >= 0 || !FOGC) return r;
        const mw = Math.round(Math.max(110, Math.min(180, cw * .34))), mh = Math.round(mw / 2); if (ch < mh + 90 || cw < 260) return r;
        const R = { x: cw - mw - 10, y: ch - mh - 10, w: mw, h: mh }, Bx = wTerBox(), x0 = -WN * WTW / 2, y0 = -WTH / 2;
        c.save(); c.setTransform(dpr, 0, 0, dpr, 0, 0);
        c.beginPath(); c.moveTo(R.x + R.w / 2, R.y); c.lineTo(R.x + R.w, R.y + R.h / 2); c.lineTo(R.x + R.w / 2, R.y + R.h); c.lineTo(R.x, R.y + R.h / 2); c.closePath(); c.clip();
        c.globalAlpha = .88; c.drawImage(FOGC, (x0 - Bx.x0) * FS, (y0 - Bx.y0) * FS, WN * WTW * FS, WN * WTH * FS, R.x, R.y, R.w, R.h);
        const p = wIso(KXY()[0], KXY()[1]), q = [R.x + (p[0] + WN * WTW / 2) / (WN * WTW) * R.w, R.y + (p[1] + WTH / 2) / (WN * WTH) * R.h];
        c.globalAlpha = 1; c.beginPath(); c.arc(q[0], q[1], 3.4, 0, 6.3); c.fillStyle = '#fff'; c.fill(); c.beginPath(); c.arc(q[0], q[1], 2.2, 0, 6.3); c.fillStyle = '#3C8A5A'; c.fill();
        c.restore();
      } catch (e) { }
      return r;
    };
  }
  // Baştan başla: S yenilenince sis de yeniden kurulur
  window.sisSifirla = function () { B = null; kirli = true; };
})();
