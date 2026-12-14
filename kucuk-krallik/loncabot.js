/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Lonca yoldaşları (17.146)
   Oyuncu azken lonca boş kalmasın diye yapay üyeler. Lonca bölümünde "Lonca yoldaşları" kartı.
   · Sayı: 4 − loncadaki öteki gerçek oyuncu sayısı (S.lh.n − 1). Loncan yoksa da 4 yoldaş vardır; gerçek oyuncu
     sayısı 4'e ulaşınca hepsi ayrılır. Kartta "yapay üye" diye yazar; Firestore'a hiçbir şey yazılmaz (yalnız bu cihazda).
   · Seviyeleri ve güçleri seninle büyür (Ana bina −2…+1).
   · İnşaat yardımı: her yoldaş 6–12 dakikada bir süren bir inşaatına (3 dakikadan uzun) yardım eder: kalan süre %3
     (en az 1 dk) kısalır; bir inşaata yoldaşlardan en çok 8 yardım.
   · Takviye: baskın başlarken %35 olasılıkla bir yoldaş asker yollar; baskın ordusu %12 küçülür.
   · Günlük hediye: her gün bir yoldaş postayla küçük bir kaynak sandığı yollar (miktarlar mektupta yazar).
   · Sohbet: yardım, takviye ve hediyede kısa hazır mesajlar; kartta son 5 mesaj.
   Durum: S.lb = { n: {i: sonraki yardım}, y: {inşaat kimliği: yardım sayısı}, g: hediye günü, m: [[zaman, i, tr, en]] }.
   Yalnızca tanımlar; lbInit icerikInit içinden çağrılır. */

const LB_AD = [['Aelric', '🦌'], ['Brynja', '🌙'], ['Cedric', '🛡️'], ['Isolde', '🌹'], ['Osborn', '🐗'], ['Mireille', '⭐'], ['Rowan', '🌲'], ['Sigrid', '❄️']];
const LB_OFF = [-2, -1, 0, 1], LB_GUC = [.6, .75, .9, 1.05], LB_MAX = 4, LB_INS_MAX = 8;
function lb() {
  if (!S.lb || typeof S.lb !== 'object') S.lb = {};
  const L = S.lb; if (!L.n || typeof L.n !== 'object') L.n = {}; if (!L.y || typeof L.y !== 'object') L.y = {}; if (!Array.isArray(L.m)) L.m = [];
  return L;
}
function lbGercek() { try { return kAyar && kAyar.lonca ? Math.max(0, ((S.lh && S.lh.n) || 1) - 1) : 0; } catch (e) { return 0; } }
function lbSayi() { return Math.max(0, LB_MAX - lbGercek()); }
function lbAcik() { return (S.lv && (S.lv.main || 0) >= 3) && lbSayi() > 0; }
// krallığa özgü sıra: aynı kayıtta hep aynı yoldaşlar
function lbUye(i) {
  const t = Math.floor((S.t0 || 1) / 1000), j = (t + i * 3) % LB_AD.length, pm = (S.lv && S.lv.main) || 1;
  const P = typeof kkOyuncuGuc === 'function' ? kkOyuncuGuc() : 0;
  return { i: i, ad: LB_AD[j][0], arma: LB_AD[j][1], sv: Math.max(1, pm + LB_OFF[i]), guc: Math.round(P * LB_GUC[i]) };
}
function lbUyeler() { const n = lbSayi(), L = []; for (let i = 0; i < n; i++) L.push(lbUye(i)); return L; }
function lbMesaj(i, tr, en) { const L = lb(); L.m.unshift([Date.now(), i, tr, en]); if (L.m.length > 5) L.m.length = 5; }

/* ---------- inşaat yardımı ---------- */
function lbYardimTick() {
  if (!lbAcik()) return; const L = lb(), now = Date.now(), U0 = lbUyeler(); let deg = false;
  U0.forEach(function (u) {
    if (!L.n[u.i]) { L.n[u.i] = now + (2 + Math.random() * 6) * 60000; return; }
    if (now < L.n[u.i]) return;
    L.n[u.i] = now + (6 + Math.random() * 6) * 60000;
    const ad = []; for (const k in (S.up || {})) { const e = S.up[k], id = k + ':' + ((S.lv[k] || 0) + 1); if (D[k] && e - now > 3 * 60000 && (L.y[id] || 0) < LB_INS_MAX) ad.push([k, id, e]); }
    if (!ad.length) return;
    ad.sort(function (a, b) { return b[2] - a[2]; });
    const x = ad[0], kal = x[2] - now, kis = Math.max(60000, Math.round(kal * .03));
    S.up[x[0]] = x[2] - kis; L.y[x[1]] = (L.y[x[1]] || 0) + 1; S.st.lbY = (S.st.lbY || 0) + 1; deg = true;
    const bn = kkT(D[x[0]].n);
    lbMesaj(u.i, '🔨 ' + bn + ' inşaatına yardım ettim (−' + tm(kis / 1000) + ')', '🔨 Helped with your ' + bn + ' (−' + tm(kis / 1000) + ')');
    try { toast('🤝 ' + u.ad + kkL(': ' + bn + ' −' + tm(kis / 1000), ': ' + bn + ' −' + tm(kis / 1000))); } catch (e) { }
  });
  // bitmiş inşaatların sayaçlarını temizle
  for (const id in L.y) { const k = id.split(':')[0]; if (!(S.up && S.up[k]) || (S.lv[k] || 0) + 1 !== +id.split(':')[1]) delete L.y[id]; }
  if (deg) { save(); try { render(); } catch (e) { } }
}

/* ---------- takviye ---------- */
function lbSarBaskin() {
  if (typeof raidTick !== 'function' || raidTick._lb) return;
  const o = raidTick;
  raidTick = function () {
    const vardi = !!S.draid, r = o.apply(this, arguments);
    try {
      if (!vardi && S.draid && !S.draid.lb && lbAcik() && Math.random() < .35) {
        const L = lbUyeler(), u = L[(Math.random() * L.length) | 0], E = S.draid.E;
        if (u && E) { for (const k in E) E[k] = Math.max(1, Math.round(E[k] * .88)); S.draid.lb = u.ad; lbMesaj(u.i, '🛡️ Baskın geliyor, askerlerimi yolladım!', '🛡️ A raid is coming, I sent my soldiers!'); toast('🛡️ ' + kkL(u.ad + ' takviye yolladı: baskın ordusu %12 küçüldü', u.ad + ' sent reinforcements: the raid is 12% smaller')); }
      }
    } catch (e) { }
    return r;
  };
  raidTick._lb = 1; if (o._rkp) raidTick._rkp = 1;
}

/* ---------- günlük hediye ---------- */
function lbHediye() {
  if (!lbAcik()) return; const L = lb(), d = new Date(), g = d.getFullYear() * 1e4 + (d.getMonth() + 1) * 100 + d.getDate();
  if (L.g === g) return; L.g = g;
  const U0 = lbUyeler(), u = U0[g % U0.length]; if (!u) return;
  const ko = typeof kkOdul === 'function' ? kkOdul : function (r, s) { return Math.round(s); };
  const o = { r: { w: ko('w', 400, 20), s: ko('s', 300, 20), f: ko('f', 300, 15) } };
  try { const c = cap(S.lv); for (const r in o.r) o.r[r] = Math.max(0, Math.min(o.r[r], Math.floor(c - (S[r] || 0)))); } catch (e) { }
  for (const r in o.r) if (!(o.r[r] > 0)) delete o.r[r];
  if (!Object.keys(o.r).length) return;
  kkMiniOdulVer(o, kkL('Lonca yoldaşı', 'Guild companion'));
  lbMesaj(u.i, '🎁 Sana bir erzak sandığı yolladım', '🎁 I sent you a supply chest');
  try { postaEkle('krallik', '🎁 ' + kkL(u.ad + ' hediye yolladı', u.ad + ' sent a gift'), kkL('Lonca yoldaşın ' + u.ad + ' bir erzak sandığı yolladı: ', 'Your guild companion ' + u.ad + ' sent a supply chest: ') + kkMiniOdulMetin(o), { ik: '🎁' }); } catch (e) { }
  save();
}

/* ---------- kart ---------- */
function lbHtml() {
  const L = lb(), U0 = lbUyeler(), now = Date.now();
  let h = '<div class="top"><h3>🤝 ' + kkL('Lonca yoldaşları', 'Guild companions') + '</h3><span class="lv">' + U0.length + kkL(' yapay üye', ' AI members') + '</span></div>';
  h += '<p class="eff" style="margin:0 0 6px"><small>' + kkL('Loncada az oyuncu varken sana eşlik ederler: inşaatlarına yardım eder, baskınlara takviye yollar, her gün hediye gönderirler. Loncada 4 gerçek oyuncu olunca ayrılırlar.', 'They keep you company while the guild is small: they help your builds, send reinforcements against raids and a gift every day. They leave once the guild has 4 real players.') + '</small></p>';
  h += U0.map(function (u) {
    const n = L.n[u.i], kal = n ? Math.max(0, (n - now) / 1000) : 0;
    return '<div class="lbr"><span class="lba">' + u.arma + '</span><span class="lbm"><b>' + kkEsc(u.ad) + ' <em>' + kkL('yapay', 'AI') + '</em></b><small>Sv ' + u.sv + ' · ⚔ ' + fmt(u.guc) + '</small></span><small class="lbt">' + (kal > 0 ? '🔨 ' + tm(kal) : '🔨 ' + kkL('hazır', 'ready')) + '</small></div>';
  }).join('');
  if (L.m.length) h += '<div class="lbs">' + L.m.map(function (x) { const u = lbUye(x[1]); return '<p><b>' + kkEsc(u.ad) + ':</b> ' + kkEsc(kkL(x[2], x[3])) + '</p>'; }).join('') + '</div>';
  return h;
}
function lbCiz(zorla) {
  const el = $('lbv'); if (!el) return;
  const gizle = !lbAcik(); el.classList.toggle('hide', gizle); if (gizle) return;
  const pane = el.closest('.pane'); if (!zorla && pane && pane.classList.contains('hide')) return;
  kkKartYaz('lbv', lbHtml(), true);
}
function lbInit() {
  lbSarBaskin();
  const st = document.createElement('style');
  st.textContent = '#lbv .lbr{display:flex;align-items:center;gap:10px;padding:6px 0;border-top:1px solid var(--line)}#lbv .lba{font-size:20px;width:28px;text-align:center}#lbv .lbm{flex:1;display:flex;flex-direction:column}#lbv .lbm em{font-style:normal;font-size:10.5px;font-weight:700;padding:1px 6px;border-radius:8px;margin-left:4px;color:var(--mute);border:1px solid var(--line)}#lbv .lbm small,#lbv .lbt{color:var(--mute);font-size:12px}#lbv .lbs{margin-top:6px;padding-top:6px;border-top:1px solid var(--line)}#lbv .lbs p{margin:2px 0;font-size:12.5px}';
  document.head.appendChild(st);
  setTimeout(function () {
    kkKartKur('lbv', function () { return $('loncav'); }, function (y, a) { y.before(a); }, function () { }, lbCiz, 0);
  }, 700);
  setInterval(function () { try { lbYardimTick(); lbHediye(); } catch (e) { } }, 15000);
  setInterval(function () { try { lbCiz(false); } catch (e) { } }, 3000);
}
