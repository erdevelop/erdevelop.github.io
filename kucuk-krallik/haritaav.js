/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Harita avı (17.372)
   Erdal: "Bazı etkinlikleri haritada sandık vs bişiler olsa onları bir toplasalar birikse ordan ödüller olsa"
   · Yedi şenlikte o şenliğin nesnesi (hediye, balon, çiçek…), ayın yolunun bazı dönemlerinde (AV_YOL) kayıp sandıklar haritada belirir.
   · Dokunup ulak gönderilir; ulak ordu değildir, sefer yeri tutmaz. "Hepsini topla" bir ulağı bütün nesnelere sırayla yollar.
   · Toplananlar birikir; üç eşikte küçük ödül. Son eşiğe yetecek kadar nesne çıkar, fazlası çıkmaz. Alınmayan ödül dönem bitince kendiliğinden gelir.
   · Nesneler yalnız senindir (öteki oyuncularla paylaşılmaz); Firestore kuralı gerekmez.
   Durum: S.av = { k: dönem, n: toplanan, s: {alınan eşik}, o: [{id,i,j}], y: [ulak {id,b,bi,bj,L:[{id,i,j,t}]}], t: sıradaki çıkış }
   gezici.js'ten SONRA yüklenir; ödül ve pencere takvim.js'te, hesap burada. */
const AV_NESNE = {
  yilbasi: ['🎁', 'Hediye paketi', 'Gift box'], kar: ['❄️', 'Buz kristali', 'Ice crystal'], bahar: ['🎈', 'Balon sepeti', 'Balloon basket'],
  cicek: ['💐', 'Çiçek demeti', 'Bouquet'], yazortasi: ['🌞', 'Güneş tılsımı', 'Sun charm'], hasat: ['🎃', 'Balkabağı', 'Pumpkin'],
  fener: ['🏮', 'Kâğıt fener', 'Paper lantern'], sandik: ['📦', 'Kayıp sandık', 'Lost chest']
};
// ayın yolunda sandık çıkan dönemler (SN_YOL sırası); şenliklerle çakışmayanlar + yılın son dönemi (28 Aralık'ta Yılbaşı devralır)
const AV_YOL = [1, 4, 6, 9, 12, 15, 18, 21, 23];
const AV_ESIK = { o: [5, 15, 30], m: [10, 30, 60] };
const AV_ODUL = [
  { res: [200, 15], esya: { yr25: 1 } },
  { rel: 1, jt: 5 },
  { toz: 10, jt: 10, esya: { snd120: 1 } }
];
const AV_ILK = 4, AV_EN = 8, AV_ARA = 4 * 36e5, AV_ADET = 2, AV_ULAK = 2, AV_KARO_SN = 3, AV_UZAK = 32;

/* ---------- dönem ve durum ---------- */
function avDonem() { // {k, tur: 'o' şenlik | 'm' ayın yolu, nesne}
  const e = tkOzelAktif(); if (e) return { k: 'o' + tkOzelKey(e), tur: 'o', ne: AV_NESNE[e.id] ? e.id : 'sandik' };
  const m = snYolNo(); return AV_YOL.indexOf(((m % 24) + 24) % 24) >= 0 ? { k: 'm' + m, tur: 'm', ne: 'sandik' } : null;
}
function avAcik() { try { return !!S.basla && stg(S.lv) >= 2; } catch (e) { return false; } }
function avEsik(k) { return AV_ESIK[String(k).charAt(0)] || AV_ESIK.m; }
function avVarislar(A, now) { // yolu biten duraklar sayaca geçer
  let n = 0;
  A.y = A.y.filter(function (u) { const once = u.L.length; u.L = u.L.filter(function (d) { if (d.t > now) return true; u.bi = d.i; u.bj = d.j; u.b = d.t; return false; }); n += once - u.L.length; return u.L.length > 0; });
  A.n += n; return n;
}
function avBitir(A) { // dönem bitti: yoldaki ulaklar sayılır, alınmamış ödüller verilir
  avVarislar(A, Infinity); const yaz = [];
  avEsik(A.k).forEach(function (e, i) { if (A.n >= e && !A.s[i]) { A.s[i] = 1; tkOdulVer(AV_ODUL[i]); yaz.push(tkOdulMetin(AV_ODUL[i])); } });
  if (yaz.length) try { postaEkle('krallik', '🗺️ ' + kkL('Harita avı bitti, ödüllerin verildi', 'The map hunt is over, rewards granted'), A.n + kkL(' parça topladın: ', ' collected: ') + yaz.join(' · ')); } catch (e) { }
}
function avDur() { // açık dönemin durumu ya da null
  const D = avDonem(); let A = S.av;
  if (A && (typeof A !== 'object' || !A.k)) A = S.av = null;
  if (A && (!D || A.k !== D.k)) { S.av = null; avBitir(A); A = null; }
  if (!D || !avAcik()) return null;
  if (!A) A = S.av = { k: D.k, n: 0, s: {}, o: [], y: [], t: 0 };
  A.s = A.s || {}; A.o = Array.isArray(A.o) ? A.o : []; A.y = Array.isArray(A.y) ? A.y : [];
  return A;
}
function avNesne() { const D = avDonem(); return D ? AV_NESNE[D.ne] : AV_NESNE.sandik; }
function avIk() { const D = avDonem(), ne = D ? D.ne : 'sandik'; return typeof IK_VAR !== 'undefined' && IK_VAR['av-' + ne] && typeof ikRes === 'function' ? ikRes('av-' + ne, AV_NESNE[ne][0]) : AV_NESNE[ne][0]; }
function avYolda(A) { return A.y.reduce(function (t, u) { return t + u.L.length; }, 0); }

/* ---------- haritaya çıkış ---------- */
function avYer(A) {
  wEnsure(); const dolu = {}, K = KXY(); try { wEnts().forEach(function (e) { dolu[e.i + ',' + e.j] = 1; }); } catch (e) { }
  A.o.forEach(function (o) { dolu[o.i + ',' + o.j] = 1; });
  for (let k = 0; k < 400; k++) {
    const r = 3 + Math.random() * (k < 250 ? 9 : 16), a = Math.random() * 6.283, i = Math.round(K[0] + r * Math.cos(a)), j = Math.round(K[1] + r * Math.sin(a));
    if (i < 1 || j < 1 || i > WN - 2 || j > WN - 2) continue; const t = WTILE[i][j]; if (t === 'water' || t === 'sea') continue;
    if (k < 350 && typeof sisAcik === 'function' && !sisAcik(i, j)) continue;
    let yakin = false; for (let di = -1; di <= 1 && !yakin; di++) for (let dj = -1; dj <= 1; dj++) if (dolu[(i + di) + ',' + (j + dj)]) { yakin = true; break; }
    if (yakin && k < 300) continue; if (dolu[i + ',' + j]) continue;
    return [i, j];
  }
  return null;
}
function avTik() {
  const A = avDur(); if (!A) return; const now = Date.now(), E = avEsik(A.k), son = E[E.length - 1]; let deg = false;
  const n = avVarislar(A, now);
  if (n) { deg = true; const N = avNesne(), msg = N[0] + ' +' + n + ' ' + kkL(N[1], N[2]) + ' · ' + Math.min(A.n, son) + '/' + son; try { if (kkOlay(msg) === 'live') toast(msg); } catch (e) { } if (window.selKind === 'av' && !A.o.some(function (o) { return o.id === window.selAv; })) window.selKind = 'none'; }
  // kale uzağa taşındıysa geride kalanlar yeniden dağıtılır
  const K = KXY(), kal = A.o.filter(function (o) { return Math.hypot(o.i - K[0], o.j - K[1]) <= AV_UZAK; }); let ek = A.o.length - kal.length; if (ek) { A.o = kal; deg = true; }
  if (!A.t) { ek = AV_ILK; A.t = now + AV_ARA; A.ilk = 1; }
  while (now >= A.t && A.o.length + ek < AV_EN) { ek += AV_ADET; A.t += AV_ARA; }
  if (now >= A.t) A.t = now + AV_ARA;
  ek = Math.min(ek, AV_EN - A.o.length, son - A.n - avYolda(A) - A.o.length);
  for (; ek > 0; ek--) { const p = avYer(A); if (!p) break; A.o.push({ id: 'v' + now.toString(36) + ((Math.random() * 9999) | 0), i: p[0], j: p[1] }); deg = true; }
  if (A.ilk) { delete A.ilk; const N = avNesne(); try { postaEkle('krallik', N[0] + ' ' + kkL('Haritada ' + N[1].toLocaleLowerCase('tr') + ' var!', N[2] + 's on the map!'), kkL('Etkinlik boyunca kalenin çevresinde belirir. Haritada dokun, ulak gönder; topladıkça ödül kazanırsın. Ordu gerekmez.', 'They appear around your castle during the event. Tap one on the map and send a courier; collecting them earns rewards. No troops needed.'), { ik: N[0], xy: A.o[0] ? [A.o[0].i, A.o[0].j] : undefined }); } catch (e) { } deg = true; }
  if (deg) { try { save(); } catch (e) { } const el = $('kmselBig'); if (el) el._h = ''; try { render(); } catch (e) { } }
}

/* ---------- ulak ---------- */
function avRota(A, ids) { // en yakından başlayarak sırala; varış anlarını hesapla
  const now = Date.now(), K = KXY(), kalan = A.o.filter(function (o) { return ids.indexOf(o.id) >= 0; }), L = []; let p = K, t = now;
  while (kalan.length) {
    kalan.sort(function (a, b) { return Math.hypot(a.i - p[0], a.j - p[1]) - Math.hypot(b.i - p[0], b.j - p[1]); }); const o = kalan.shift();
    t += Math.max(5, Math.round(Math.hypot(o.i - p[0], o.j - p[1]) * AV_KARO_SN)) * 1000; L.push({ id: o.id, i: o.i, j: o.j, t: t }); p = [o.i, o.j];
  }
  return { b: now, bi: K[0], bj: K[1], L: L };
}
function avGonder(id) { // id yoksa hepsi
  const A = avDur(); if (!A) return; if (A.y.length >= AV_ULAK) return toast(kkL('İki ulağın da yolda', 'Both couriers are on the road'));
  const R = avRota(A, id ? [id] : A.o.map(function (o) { return o.id; })); if (!R.L.length) return;
  R.id = 'u' + R.b.toString(36); A.o = A.o.filter(function (o) { return !R.L.some(function (d) { return d.id === o.id; }); }); A.y.push(R);
  window.selKind = 'none'; try { sfx('tap'); } catch (e) { }
  toast('🐎 ' + kkL('Ulak yola çıktı · ', 'Courier set off · ') + tm((R.L[R.L.length - 1].t - R.b) / 1000)); save(); const el = $('kmselBig'); if (el) el._h = ''; render();
}
function avGit() { // haritayı aç, en yakın nesneye git
  const A = avDur(); if (!A) return; const K = KXY(), o = A.o.slice().sort(function (a, b) { return Math.hypot(a.i - K[0], a.j - K[1]) - Math.hypot(b.i - K[0], b.j - K[1]); })[0], u = A.y[0];
  if (o) kkKoordGit(o.i, o.j); else if (u) kkKoordGit(u.L[0].i, u.L[0].j); else kkKoordGit(K[0], K[1]);
}

/* ---------- ödül ve pencere (takvim.js çağırır) ---------- */
function avHazir() { const A = S.av && avDur(); return A ? avEsik(A.k).filter(function (e, i) { return A.n >= e && !A.s[i]; }).length : 0; }
function avOdulAl(i) { const A = avDur(); if (!A || A.s[i] || !(A.n >= avEsik(A.k)[i])) return null; A.s[i] = 1; return AV_ODUL[i]; }
function avHtml(tur) {
  const D = avDonem(); if (!D || D.tur !== tur) return ''; const N = AV_NESNE[D.ne], bas = '<h4>🗺️ ' + kkL('Harita avı', 'Map hunt');
  const A = avDur(); if (!A) return bas + '</h4><p class="eff tkn2">' + kkL('Krallığın Kasaba olunca haritada toplanacak ' + N[1].toLocaleLowerCase('tr') + ' çıkar.', 'Once your kingdom is a Town, things to collect appear on the map.') + '</p>';
  const E = avEsik(A.k), son = E[E.length - 1], yol = avYolda(A), bit = A.n >= son;
  return bas + ' <small>' + Math.min(A.n, son) + '/' + son + '</small></h4><div class="tkpl"><div class="tkp' + (A.o.length ? ' acik' : '') + '"><span class="tki">' + avIk() + '</span><span class="tkt"><b>' + kkEsc(kkL(N[1], N[2])) + '</b><small style="white-space:normal">' +
    (bit ? kkL('Hepsini topladın', 'You collected them all') : kkL('Haritada ' + A.o.length, A.o.length + ' on the map') + (yol ? ' · 🐎 ' + yol + kkL(' yolda', ' on the way') : '') + (A.o.length < AV_EN && A.n + yol + A.o.length < son ? ' · ' + kkL('yenisi ', 'next ') + tm(Math.max(0, (A.t - Date.now()) / 1000)) : '')) + '</small></span>' +
    (bit ? '<em>✓</em>' : '<button class="sm" data-avg="1">' + kkL('Göster', 'Show') + '</button>') + '</div></div>' +
    tkOdulListe(E, AV_ODUL, A.n, A.s, 'v', kkL(' adet', ' pcs'));
}

/* ---------- harita: varlık, kart, çizim ---------- */
(function () {
  'use strict';
  const IM = {};
  function im(ne) { let x = IM[ne]; if (!x) { x = new Image(); x.decoding = 'async'; x.src = 'kucuk-krallik/ikon/av-' + ne + '.webp'; IM[ne] = x; } return x.complete && x.naturalWidth ? x : null; }
  function acikL() { const D = S && S.av && avDonem(); return D && S.av.k === D.k && avAcik() ? S.av : null; } // durum değiştirmeyen okuma (her karede)
  if (typeof wEnts === 'function') { const e0 = wEnts; wEnts = function () { const R = e0.apply(this, arguments); try { const A = acikL(); if (A) { const N = avNesne(); A.o.forEach(function (o) { const e = { k: 'av', id: o.id, i: o.i, j: o.j, label: kkL(N[1], N[2]) }; if (typeof sisGorunur !== 'function' || sisGorunur(e)) R.push(e); }); } } catch (h) { } return R; }; }
  if (typeof wSelIs === 'function') { const s0 = wSelIs; wSelIs = function (e) { return e && e.k === 'av' ? window.selKind === 'av' && window.selAv === e.id : s0.apply(this, arguments); }; }
  if (typeof wSelect === 'function') { const s1 = wSelect; wSelect = function (e) { if (e && e.k === 'av') window.selAv = e.id; return s1.apply(this, arguments); }; }
  if (typeof wTargetEnemy === 'function') { const t0 = wTargetEnemy; wTargetEnemy = function (e) { return e && e.k === 'av' ? null : t0.apply(this, arguments); }; }
  if (typeof w2Fightable === 'function') { const f0 = w2Fightable; w2Fightable = function (e) { return e && e.k === 'av' ? false : f0.apply(this, arguments); }; }
  if (typeof w2Card === 'function') {
    const c0 = w2Card;
    w2Card = function () {
      if (window.selKind !== 'av') return c0.apply(this, arguments);
      const A = acikL(), o = A && A.o.find(function (x) { return x.id === window.selAv; }); if (!o) { window.selKind = 'none'; return c0.apply(this, arguments); }
      const N = avNesne(), E = avEsik(A.k), son = E[E.length - 1], sira = E.findIndex(function (e) { return A.n < e; }), dolu = A.y.length >= AV_ULAK, R = avRota(A, [o.id]), H = avRota(A, A.o.map(function (x) { return x.id; }));
      return '<article class="card"><div class="top"><h3>' + avIk() + ' ' + kkEsc(kkL(N[1], N[2])) + '</h3><span class="lv">' + A.n + '/' + son + '</span></div><p class="eff">' + kkL('Ulağın gidip alır; ordu gerekmez, sefer yeri tutmaz.', 'Your courier fetches it; no troops needed and no march slot used.') +
        (sira >= 0 ? '<br>' + kkL('Sıradaki ödül (' + E[sira] + ' adet): ', 'Next reward (' + E[sira] + ' pcs): ') + kkEsc(tkOdulMetin(AV_ODUL[sira])) : '') + '</p>' + (dolu ? '<p class="eff" style="margin:6px 0">' + kkL('İki ulağın da yolda, birinin işi bitince yenisini gönderebilirsin.', 'Both couriers are out; send another when one finishes.') + '</p>' : '') +
        '<div class="foot" style="gap:8px;align-items:center;flex-wrap:wrap"><small style="color:var(--mute)">' + (typeof hrKonumYazi === 'function' ? hrKonumYazi(o.i, o.j) : '') + kkL('Yol: ', 'Trip: ') + tm((R.L[0].t - R.b) / 1000) + (A.o.length > 1 ? ' · ' + kkL('hepsi ', 'all ') + tm((H.L[H.L.length - 1].t - H.b) / 1000) : '') + '</small><span class="btns" style="gap:6px;flex:1 1 100%;display:flex">' +
        (dolu ? '' : (A.o.length > 1 ? '<button data-avu="*" style="flex:1">' + kkL('Hepsini topla', 'Collect all') + ' (' + A.o.length + ')</button>' : '') + '<button data-avu="' + o.id + '" style="flex:1">🐎 ' + kkL('Ulak gönder', 'Send courier') + '</button>') + '</span></div></article>';
    };
  }
  function ulakCiz(c, u, now) {
    const d = u.L[0]; if (!d) return; const a = wIso(u.bi, u.bj), f = Math.max(0, Math.min(1, (now - u.b) / Math.max(1, d.t - u.b))), b = wIso(d.i, d.j), x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f;
    c.save(); c.setLineDash([4, 5]); c.lineDashOffset = -(now / 40) % 9; c.lineWidth = 2.2; c.strokeStyle = 'rgba(176,122,34,.9)'; c.beginPath(); c.moveTo(x, y); u.L.forEach(function (q) { const p = wIso(q.i, q.j); c.lineTo(p[0], p[1]); }); c.stroke(); c.setLineDash([]);
    c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(x, y + 2, 12, 4, 0, 0, 6.3); c.fill();
    const at = typeof hbIm === 'function' ? hbIm('binek/at') : null;
    if (at) { c.translate(x, y + 4 - Math.abs(Math.sin(now / 130)) * 2); if (b[0] < a[0]) c.scale(-1, 1); c.drawImage(at, -15, -29, 30, 30); }
    else { c.font = '20px system-ui,"Apple Color Emoji","Segoe UI Emoji",sans-serif'; c.textAlign = 'center'; c.fillText('🐎', x, y); }
    c.restore(); if (wcam.z > .55) wLabel(c, x, y - 34, tm(Math.max(0, Math.ceil((d.t - now) / 1000))));
  }
  function nesneCiz(c, D, i, j, now, soluk) {
    const p = wIso(i, j), x = p[0], y = p[1], h = (i * 7 + j * 13) % 10, nab = .5 + .5 * Math.sin(now / 420 + h), r = im(D.ne), zp = soluk ? 0 : Math.max(0, Math.sin(now / 520 + h)) * 4;
    c.save(); if (soluk) c.globalAlpha = .6;
    c.beginPath(); c.ellipse(x, y + 2, 20 + nab * 4, 9 + nab * 2, 0, 0, 6.3); c.fillStyle = 'rgba(255,214,102,.34)'; c.fill(); c.lineWidth = 1.6; c.strokeStyle = 'rgba(255,236,170,' + (.45 + nab * .45).toFixed(2) + ')'; c.stroke();
    if (r) c.drawImage(r, x - 18, y - 30 - zp, 36, 36); else { c.font = '26px system-ui,"Apple Color Emoji","Segoe UI Emoji",sans-serif'; c.textAlign = 'center'; c.fillText(AV_NESNE[D.ne][0], x, y - zp); }
    c.restore();
  }
  if (typeof window.hrDunyaCiz === 'function') {
    const d0 = window.hrDunyaCiz;
    window.hrDunyaCiz = function (c, now) {
      try {
        const A = acikL(), D = A && avDonem(), t = Date.now();
        if (A) {
          A.o.forEach(function (o) { if (typeof sisAcik === 'function' && !sisAcik(o.i, o.j)) return; nesneCiz(c, D, o.i, o.j, t); });
          A.y.forEach(function (u) { u.L.forEach(function (o) { nesneCiz(c, D, o.i, o.j, t, 1); }); ulakCiz(c, u, t); });
        }
      } catch (e) { }
      return d0.apply(this, arguments);
    };
  }

  /* sol üstte sayaç: sefer listesinin altında; dokununca en yakın nesneye gider */
  let el = null, son = 0;
  function cip() {
    const now = Date.now(); if (!window.mapOpen || now - son < 450) return; son = now;
    const sc = $('mapScroll'); if (!sc) return;
    if (!el || !document.body.contains(el)) {
      el = document.createElement('button'); el.id = 'avCip'; el.type = 'button'; el.className = 'hide'; el.dataset.avg = '1'; ($('hrSol') || sc).appendChild(el);
      const st = document.createElement('style'); st.textContent = '#avCip{position:absolute;left:10px;top:40px;z-index:2;display:flex;align-items:center;gap:6px;border:0;margin:0;padding:4px 10px;border-radius:12px;background:rgba(40,30,20,.62);color:#fbf1de;font:700 12px Nunito,system-ui,sans-serif;line-height:16px;min-height:28px;cursor:pointer;box-shadow:none}#avCip.hide{display:none}#avCip img{width:18px;height:18px;object-fit:contain}#avCip b{color:#FFE3A3;font-variant-numeric:tabular-nums}'; document.head.appendChild(st);
    }
    const A = acikL(), E = A && avEsik(A.k), kapali = !A || A.n >= E[E.length - 1] || !wTerHazir() || (typeof krhAcikMi === 'function' && krhAcikMi());
    el.classList.toggle('hide', !!kapali); if (kapali) return;
    const h = avIk() + '<b>' + A.n + '/' + E[E.length - 1] + '</b><span>' + kkL('haritada ' + A.o.length, A.o.length + ' on map') + '</span>'; if (el._h !== h) { el._h = h; el.innerHTML = h; el.setAttribute('aria-label', kkL('Harita avı: en yakınına git', 'Map hunt: go to the nearest')); }
    const s = $('hrSef'), ust = s && !s.classList.contains('hide') ? s.offsetTop + s.offsetHeight + 4 : 40; if (el._t !== ust) { el._t = ust; el.style.top = ust + 'px'; }
  }
  if (typeof hrEkranCiz === 'function') { const h0 = hrEkranCiz; window.hrEkranCiz = hrEkranCiz = function () { const r = h0.apply(this, arguments); try { cip(); } catch (e) { } return r; }; }

  document.addEventListener('click', function (e) {
    const b = e.target && e.target.closest ? e.target.closest('[data-avu],[data-avg]') : null; if (!b) return;
    e.preventDefault(); e.stopPropagation(); if (b.dataset.avg) avGit(); else avGonder(b.dataset.avu === '*' ? '' : b.dataset.avu);
  }, true);
  setInterval(function () { try { if (typeof S !== 'undefined' && S && typeof WTILE !== 'undefined') avTik(); } catch (e) { } }, 1000);
})();
