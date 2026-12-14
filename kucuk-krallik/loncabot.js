/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Lonca yoldaşları (17.146)
   Oyuncu azken lonca boş kalmasın diye yapay üyeler. Lonca bölümünde "Lonca yoldaşları" kartı.
   · Sayı: 4 − loncadaki öteki gerçek oyuncu sayısı (S.lh.n − 1). Loncan yoksa da 4 yoldaş vardır; gerçek oyuncu
     sayısı 4'e ulaşınca hepsi ayrılır. 17.151: Erdal'ın isteğiyle arayüzde "yapay" yazmaz, üye gibi görünürler.
     Firestore'a hiçbir şey yazılmaz (yalnız bu cihazda).
   · Sohbet (17.151): oyuncu lonca sohbetinde hazır mesaj seçince (tyMesajGonder sarılır) bir yoldaş birkaç saniye sonra
     hazır bir cevapla yanıt verir. "Odun/Taş/Demir/Yemek/Su/Altın lazım" seçilince ~15 dakikalık üretim kadar (depodaki boş
     yere göre) gönderir ve postayla miktarı yazar; her kaynak için 3 saatte bir. Loncası olmayan oyuncu aynı istekleri
     yoldaş kartındaki düğmelerden yapar. Yoldaş mesajları S.lb.ak'ta tutulur, tyRender sarmalıyla sohbet akışına katılır.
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
  let h = '<div class="top"><h3>' + kartIk('loncabot', '🤝') + ' ' + kkL('Lonca yoldaşları', 'Guild companions') + '</h3><span class="lv">' + U0.length + kkL(' üye', ' members') + '</span></div>';
  h += '<p class="eff" style="margin:0 0 6px"><small>' + kkL('İnşaatlarına yardım eder, baskınlara takviye yollar, her gün hediye gönderirler. Kaynak lazım olunca sohbette söyle, ellerinde varsa yollarlar.', 'They help your builds, send reinforcements against raids and a gift every day. Tell them in chat when you need resources and they will send what they can.') + '</small></p>';
  h += U0.map(function (u) {
    const n = L.n[u.i], kal = n ? Math.max(0, (n - now) / 1000) : 0;
    return '<div class="lbr"><span class="lba">' + u.arma + '</span><span class="lbm"><b>' + kkEsc(u.ad) + '</b><small>Sv ' + u.sv + ' · ⚔ ' + fmt(u.guc) + '</small></span><small class="lbt">' + (kal > 0 ? '🔨 ' + tm(kal) : '🔨 ' + kkL('hazır', 'ready')) + '</small></div>';
  }).join('');
  // loncası yoksa sohbet yok: aynı istekler buradan
  let lonca = false; try { lonca = !!kAyar.lonca; } catch (e) { }
  if (!lonca) h += '<div class="lbi">' + LB_IST.map(function (k) { return '<button class="sm g" data-lbi="' + k + '">' + kkEsc(tyHazirMetin(k)) + '</button>'; }).join('') + '</div>';
  if (L.m.length) h += '<div class="lbs">' + L.m.map(function (x) { const u = lbUye(x[1]); return '<p><b>' + kkEsc(u.ad) + ':</b> ' + kkEsc(kkL(x[2], x[3])) + '</p>'; }).join('') + '</div>';
  return h;
}
function lbCiz(zorla) {
  const el = $('lbv'); if (!el) return;
  const gizle = !lbAcik(); el.classList.toggle('hide', gizle); if (gizle) return;
  const pane = el.closest('.pane'); if (!zorla && pane && pane.classList.contains('hide')) return;
  kkKartYaz('lbv', lbHtml(), true);
}
/* ---------- sohbet ve kaynak istekleri (17.151) ---------- */
const LB_KAY = { odun: 'w', tas: 's', demir: 'i', yemek: 'f', su: 'a', altin: 'g' }, LB_IST = ['odun', 'tas', 'demir', 'yemek', 'su', 'altin'];
const LB_CEVAP = { selam: 'selam', gunaydin: 'gunaydin', iyiaksam: 'iyiaksam', iyigece: 'iyigece', aktifvar: 'buradayim', tesekkur: 'rica', yardim: 'geliyorum', saldiri: 'geliyorum', dusman: 'hazir', saldiralim: 'hazir', birlikte: 'tamam', caga: 'tebrik', zafer: 'harika', kaybettim: 'birlik', bagis: 'tamam', hedef: 'tamam', siralama: 'harika', iyioyun: 'iyioyun', birlik: 'birlik', yardimettim: 'tesekkur', gidiyorum: 'iyioyun', nasil: 'yardimbak' };
const LB_KT = 3 * 36e5;
function lbSohbetYaz(i, k) {
  if (typeof TY_HM === 'undefined' || !TY_HM[k]) return; const L = lb(); if (!Array.isArray(L.ak)) L.ak = [];
  L.ak.push({ t: Date.now(), k: k, i: i }); if (L.ak.length > 12) L.ak.splice(0, L.ak.length - 12);
  try { if (typeof ty === 'function') { const T = ty(); T._h = ''; if (typeof tyRender === 'function') tyRender(); } } catch (e) { }
}
function lbKaynakVer(i, k) {
  const r = LB_KAY[k], L = lb(), now = Date.now(); if (!L.kt || typeof L.kt !== 'object') L.kt = {};
  if ((L.kt[r] || 0) > now) return false;
  const ko = typeof kkOdul === 'function' ? kkOdul : function (x, s) { return Math.round(s); };
  let n = r === 'g' ? ko('g', 150, 4) : ko(r, 600, 15);
  if (r !== 'g') try { n = Math.min(n, Math.floor(cap(S.lv) - (S[r] || 0))); } catch (e) { }
  if (!(n > 0)) return false;
  const o = r === 'g' ? { g: n } : { r: { [r]: n } };
  kkMiniOdulVer(o, kkL('Lonca yoldaşı', 'Guild companion')); L.kt[r] = now + LB_KT; S.st.lbK = (S.st.lbK || 0) + 1;
  const u = lbUye(i);
  try { postaEkle('krallik', '📦 ' + kkL(u.ad + ' kaynak yolladı', u.ad + ' sent resources'), kkL('İsteğin üzerine ' + u.ad + ' yolladı: ', u.ad + ' answered your request and sent: ') + kkMiniOdulMetin(o), { ik: '📦' }); } catch (e) { }
  try { toast('📦 ' + u.ad + ': ' + kkMiniOdulMetin(o)); } catch (e) { }
  lbMesaj(i, '📦 İstediğin kaynağı yolladım', '📦 I sent the resources you asked for');
  return true;
}
// oyuncunun hazır mesajına bir yoldaş cevap verir; kart düğmesinden gelirse (kart=true) beklemeden
function lbIstek(k, kart) {
  if (!lbAcik()) return; const U0 = lbUyeler(); if (!U0.length) return;
  const i = U0[(Math.random() * U0.length) | 0].i;
  if (LB_KAY[k]) {
    if (kart) { const L = lb(); if (!L.kt) L.kt = {}; if ((L.kt[LB_KAY[k]] || 0) > Date.now()) return toast('⏳ ' + kkL('Bu kaynağı yine isteyebilmene: ', 'You can ask for this again in ') + tm(((L.kt[LB_KAY[k]]) - Date.now()) / 1000)); }
    setTimeout(function () { try { const ok = lbKaynakVer(i, k); lbSohbetYaz(i, ok ? 'tamam' : 'kusura'); if (!ok && kart) toast(kkL('Şu an gönderecek kaynakları yok', 'They have nothing to spare right now')); save(); lbCiz(true); } catch (e) { } }, kart ? 600 : 2500 + Math.random() * 4000);
    return;
  }
  const c = LB_CEVAP[k]; if (!c) return;
  setTimeout(function () { try { lbSohbetYaz(i, c); if (k === 'yardim') { const L = lb(); L.n[i] = 1; lbYardimTick(); } save(); } catch (e) { } }, 2500 + Math.random() * 5000);
}
function lbSarSohbet() {
  if (typeof tyMesajGonder === 'function' && !tyMesajGonder._lb) {
    const o = tyMesajGonder;
    tyMesajGonder = function (k) { const T = typeof ty === 'function' ? ty() : null, s0 = T ? T.sonG : 0, r = o.apply(this, arguments); try { if (T && T.sonG !== s0) lbIstek(k, false); } catch (e) { } return r; };
    tyMesajGonder._lb = 1;
  }
  if (typeof tyRender === 'function' && !tyRender._lb) {
    const o = tyRender;
    tyRender = function () {
      try {
        const L = lb(), T = ty();
        if (lbAcik() && Array.isArray(L.ak) && L.ak.length) {
          const var_ = {}; (T.akis || []).forEach(function (x) { if (x.lb) var_[x.t + ':' + x.i] = 1; });
          L.ak.forEach(function (x) { if (!var_[x.t + ':' + x.i]) T.akis.push({ t: x.t, k: x.k, ad: lbUye(x.i).ad, lb: 1, i: x.i }); });
          T.akis.sort(function (a, b) { return a.t - b.t; }); if (T.akis.length > 30) T.akis.splice(0, T.akis.length - 30);
        }
      } catch (e) { }
      return o.apply(this, arguments);
    };
    tyRender._lb = 1;
  }
}
function lbInit() {
  lbSarBaskin(); lbSarSohbet();
  const st = document.createElement('style');
  st.textContent = '#lbv .lbr{display:flex;align-items:center;gap:10px;padding:6px 0;border-top:1px solid var(--line)}#lbv .lba{font-size:20px;width:28px;text-align:center}#lbv .lbm{flex:1;display:flex;flex-direction:column}#lbv .lbm em{font-style:normal;font-size:10.5px;font-weight:700;padding:1px 6px;border-radius:8px;margin-left:4px;color:var(--mute);border:1px solid var(--line)}#lbv .lbm small,#lbv .lbt{color:var(--mute);font-size:12px}#lbv .lbs{margin-top:6px;padding-top:6px;border-top:1px solid var(--line)}#lbv .lbs p{margin:2px 0;font-size:12.5px}#lbv .lbi{display:flex;flex-wrap:wrap;gap:5px;margin-top:6px}';
  document.head.appendChild(st);
  setTimeout(function () {
    kkKartKur('lbv', function () { return $('loncav'); }, function (y, a) { y.before(a); }, function (b) { if (b.dataset.lbi) { lbIstek(b.dataset.lbi, true); lbCiz(true); } }, lbCiz, 0);
  }, 700);
  setInterval(function () { try { lbYardimTick(); lbHediye(); } catch (e) { } }, 15000);
  setInterval(function () { try { lbCiz(false); } catch (e) { } }, 3000);
}
