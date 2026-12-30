/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Ezeli rakipler (17.145)
   Komşu krallıklardan ikisi (NPC_LISTE'nin en güçlü iki sırası: n7, n6) kalıcı rakiptir. Savaş › Hedefler'de "Ezeli rakipler" kartı.
   · Seninle büyürler: seviyeleri Ana bina + öfke (0–2), ordu sayıları senin ordunun ~%90'ı × (1 + %8 × öfke).
     Kalelerini yendikçe öfkeleri artar (en çok 5): bir sonraki karşılaşma daha zor, ödülü daha büyük.
   · Sana saldırırlar: baskın başlarken, hasımlık (0–100) yüksekse bir rakip baskını üstlenebilir (%25 + hasımlık/2).
     Rakip baskını o rakibin birlik karışımıyla ve %15 daha kalabalık gelir; adı baskın şeridinde, raporda ve misillemede yazar.
   · İntikam: rakip seni yağmaladıktan sonra 6 saat içinde kalesini yenersen ganimet ×2 ve 💎 5.
   · Skor tablosu (sen – o): kale zaferlerin ve püskürttüğün baskınlar senin, yağmaladıkları onun hanesine.
   Durum: S.rkp = { h: {id: hasımlık}, o: {id: öfke}, z: {id: [sen, o]}, son: {id: [zaman, tr, en]}, ik: {id: intikam bitişi}, t: son azalma }.
   Sarılanlar: npcGuncelle (seviye/ordu), raidTick (rakip baskını), raidName, kkSavun / kkSigin (sonuç), npcSavas (kale zaferi).
   Yalnızca tanımlar; rkpInit icerikInit içinden çağrılır. */

const RKP_ID = ['n7', 'n6'], RKP_OFKE_MAX = 5, RKP_IK_MS = 6 * 36e5;
function rkp() {
  if (!S.rkp || typeof S.rkp !== 'object') S.rkp = {};
  const R = S.rkp; ['h', 'o', 'z', 'son', 'ik'].forEach(function (k) { if (!R[k] || typeof R[k] !== 'object') R[k] = {}; });
  RKP_ID.forEach(function (id) { if (R.h[id] == null) R.h[id] = 20; if (R.o[id] == null) R.o[id] = 0; if (!Array.isArray(R.z[id])) R.z[id] = [0, 0]; });
  return R;
}
function rkpAcik() { return typeof npcLer === 'function' && (S.wave || 1) >= 3 && typeof raidActive === 'function'; }
function rkpMi(id) { return RKP_ID.indexOf(id) >= 0; }
function rkpNpc(id) { return typeof npcBul === 'function' ? npcBul(id) : null; }
function rkpAd(id) { const n = rkpNpc(id); return n ? kkT(npcDef(n).ad) : id; }
function rkpYaz(id, tr, en) { rkp().son[id] = [Date.now(), tr, en]; }
function rkpHasim(id, d) { const R = rkp(); R.h[id] = Math.max(0, Math.min(100, Math.round((R.h[id] || 0) + d))); }
// saatte 2 puan söner (öfke kalıcı)
function rkpSondur() { const R = rkp(), now = Date.now(); if (!R.t) R.t = now; const sa = Math.floor((now - R.t) / 36e5); if (sa > 0) { RKP_ID.forEach(function (id) { rkpHasim(id, -2 * sa); }); R.t += sa * 36e5; } }

/* ---------- seviye ve ordu ---------- */
function rkpSarNpc() {
  if (typeof npcGuncelle !== 'function' || npcGuncelle._rkp) return;
  const o = npcGuncelle;
  npcGuncelle = function () {
    const L = typeof npcLer === 'function' ? npcLer() : [], once = {};
    L.forEach(function (n) { once[n.id] = n.ordu; });
    const r = o.apply(this, arguments);
    try {
      const pm = (S.lv && S.lv.main) || 1, R = rkp();
      RKP_ID.forEach(function (id) {
        const n = rkpNpc(id); if (!n) return;
        const of = R.o[id] || 0, hedef = Math.max(1, pm + Math.min(2, of));
        if (n.lv < hedef) n.lv = hedef;
        // ordu yeni kurulduysa (nesne değiştiyse) öfke kadar büyüt; her çağrıda değil, yoksa katlanır
        if (n.ordu && n.ordu !== once[id] && of > 0) { const f = 1 + .08 * of; for (const k in n.ordu) n.ordu[k] = Math.round(n.ordu[k] * f); }
      });
    } catch (e) { }
    return r;
  };
  npcGuncelle._rkp = 1;
}

/* ---------- baskınlar ---------- */
function rkpSecBaskin() {
  const R = rkp(), L = RKP_ID.filter(function (id) { const n = rkpNpc(id); return n && !n.yenik; });
  if (!L.length) return null;
  // 17.298: iki rakip de saldırır; düşmanlığı yüksek olan daha sık (önce hep en düşman olan geliyordu, 2 yılda 390 baskının hepsi Lord Torvin)
  const w = L.map(function (x) { return 10 + (R.h[x] || 0); }), top = w.reduce(function (a, b) { return a + b; }, 0); let r = Math.random() * top, k = 0; while (k < L.length - 1 && r >= w[k]) { r -= w[k]; k++; }
  const id = L[k], p = .25 + (R.h[id] || 0) / 200;
  return Math.random() < p ? id : null;
}
function rkpBaskinKur(D, id) {
  const n = rkpNpc(id); if (!n) return;
  const mx = npcDef(n).mix, ts = Object.keys(mx).reduce(function (a, k) { return a + mx[k]; }, 0), N = Math.round(kkTot(D.E) * 1.15), E = {};
  for (const k in mx) { const v = Math.round(N * mx[k] / ts); if (v > 0) E[k] = v; }
  if (kkTot(E) >= 1) D.E = E;
  D.rk = id;
}
function rkpSarBaskin() {
  if (typeof raidTick === 'function' && !raidTick._rkp) {
    const o = raidTick;
    raidTick = function () {
      const vardi = !!S.draid, r = o.apply(this, arguments);
      try { if (!vardi && S.draid && !S.draid.rk && rkpAcik()) { const id = rkpSecBaskin(); if (id) { rkpBaskinKur(S.draid, id); try { toast('⚔️ ' + kkL(rkpAd(id) + ' sana saldırıyor!', rkpAd(id) + ' is attacking you!')); } catch (e) { } } } } catch (e) { }
      return r;
    };
    raidTick._rkp = 1;
  }
  if (typeof raidName === 'function' && !raidName._rkp) {
    const o = raidName;
    raidName = function () { if (S.draid && S.draid.rk) return rkpAd(S.draid.rk); return o.apply(this, arguments); };
    raidName._rkp = 1;
  }
  const sonuc = function (id, win) {
    const R = rkp();
    if (win) { R.z[id][0]++; rkpHasim(id, 10); rkpYaz(id, 'Baskınını püskürttün', 'You drove off their raid'); }
    else {
      R.z[id][1]++; rkpHasim(id, 20); R.ik[id] = Date.now() + RKP_IK_MS; rkpYaz(id, 'Köyünü yağmaladı', 'Plundered your village');
      try { postaEkle('savas', '⚔️ ' + kkL(rkpAd(id) + ' köyünü yağmaladı', rkpAd(id) + ' plundered your village'), kkL('Ezeli rakibin kazandı. 6 saat içinde kalesini yenersen intikam ganimeti iki katı olur ve 💎 5 mücevher kazanırsın. Savaş › Hedefler › Ezeli rakipler.', 'Your sworn rival won. Defeat their castle within 6 hours and the revenge loot is doubled, plus 💎 5 gems. War › Targets › Sworn rivals.'), { ik: '⚔️' }); } catch (e) { }
    }
  };
  if (typeof kkSavun === 'function' && !kkSavun._rkp) {
    const o = kkSavun;
    kkSavun = function () {
      const id = S.draid && S.draid.rk; window._rkpIc = (window._rkpIc || 0) + 1; let w;
      try { w = o.apply(this, arguments); } finally { window._rkpIc--; }
      if (id && !window._rkpIc) try { sonuc(id, !!w); save(); } catch (e) { }
      return w;
    };
    kkSavun._rkp = 1;
  }
  if (typeof kkSigin === 'function' && !kkSigin._rkp) {
    const o = kkSigin;
    kkSigin = function () {
      const id = S.draid && S.draid.rk, ic = !!window._rkpIc, r = o.apply(this, arguments);
      if (id && !ic) try { sonuc(id, false); save(); } catch (e) { }
      return r;
    };
    kkSigin._rkp = 1;
  }
}

/* ---------- kale zaferi ve intikam ---------- */
function rkpSarKale() {
  if (typeof npcSavas !== 'function' || npcSavas._rkp) return;
  const o = npcSavas;
  npcSavas = function (m) {
    const id = m && m.target, n = id && rkpMi(id) ? rkpNpc(id) : null, y0 = n ? n.yenik : 0, g0 = S.g || 0, w0 = S.w || 0, s0 = S.s || 0, f0 = S.f || 0, bl0 = (S.st && S.st.bl) || 0;
    const r = o.apply(this, arguments);
    if (n && n.yenik === y0 && ((S.st && S.st.bl) || 0) > bl0) try { rkp().z[id][1]++; rkpHasim(id, 5); rkpYaz(id, 'Saldırını püskürttü', 'Drove off your attack'); } catch (e) { }
    if (n && n.yenik && n.yenik !== y0) try {
      const R = rkp(), now = Date.now(), ik = (R.ik[id] || 0) > now;
      R.z[id][0]++; R.o[id] = Math.min(RKP_OFKE_MAX, (R.o[id] || 0) + 1); R.h[id] = 30;
      let ek = '';
      if (ik) {
        const c = cap(S.lv), dg = Math.max(0, (S.g || 0) - g0); S.g = (S.g || 0) + dg; S.st.g = (S.st.g || 0) + dg;
        S.w = kkTas(c, (S.w || 0) + Math.max(0, (S.w || 0) - w0)); S.s = kkTas(c, (S.s || 0) + Math.max(0, (S.s || 0) - s0)); S.f = kkTas(c, (S.f || 0) + Math.max(0, (S.f || 0) - f0));
        if (typeof mcVer === 'function') mcVer(5, kkL('İntikam', 'Revenge'), true);
        delete R.ik[id]; S.st.rkpIk = (S.st.rkpIk || 0) + 1; ek = ' · ' + kkL('intikam: ganimet ×2, 💎 5', 'revenge: loot ×2, 💎 5');
        toast('🔥 ' + kkL('İntikam alındı! ' + rkpAd(id) + ' dize geldi', 'Revenge! ' + rkpAd(id) + ' brought to heel'));
      }
      S.st.rkp = (S.st.rkp || 0) + 1;
      rkpYaz(id, 'Kalesini yendin' + (ik ? ' (intikam)' : '') + '; öfkesi ' + R.o[id] + '/' + RKP_OFKE_MAX, 'You beat their castle' + (ik ? ' (revenge)' : '') + '; fury ' + R.o[id] + '/' + RKP_OFKE_MAX);
      try { postaEkle('savas', '🏰 ' + kkL(rkpAd(id) + ' yenildi', rkpAd(id) + ' defeated'), kkL('Ezeli rakibinin kalesini yendin' + ek + '. Öfkesi arttı (' + R.o[id] + '/' + RKP_OFKE_MAX + '): toparlanınca daha güçlü dönecek.', 'You beat your sworn rival’s castle' + ek + '. Their fury grew (' + R.o[id] + '/' + RKP_OFKE_MAX + '): they will return stronger once recovered.'), { ik: '🏰' }); } catch (e) { }
      save();
    } catch (e) { console.error('rakip', e); }
    return r;
  };
  npcSavas._rkp = 1;
}

/* ---------- kart ---------- */
function rkpGoster(id) {
  try {
    if (typeof mapAc !== 'function') return; mapAc();
    let e = (typeof wEnts === 'function' ? wEnts() : []).find(function (x) { return x.k === 'npc' && x.id === id; });
    // 17.252: sis.js keşfedilmemiş karodaki hedefi wEnts'ten süzer; rakibi doğrudan kur (wSelect yerini açar)
    if (!e) { const n = rkpNpc(id); if (n && typeof npcKonum === 'function') { const p = npcKonum(n); e = { k: 'npc', id: n.id, n: n, i: p[0], j: p[1], label: npcDef(n).ad }; } }
    if (e) { wSelect(e); if (typeof wPanTo === 'function') wPanTo(e.i, e.j); render(); }
  } catch (x) { }
}
function rkpSure(ms) { const sa = Math.floor(ms / 36e5); return sa >= 24 ? kkL(Math.floor(sa / 24) + ' gün önce', Math.floor(sa / 24) + ' d ago') : sa >= 1 ? kkL(sa + ' sa önce', sa + ' h ago') : kkL('az önce', 'just now'); }
function rkpHtml() {
  const R = rkp(), now = Date.now();
  let h = '<div class="top"><h3>' + kartIk('rakip', '⚔️') + ' ' + kkL('Ezeli rakipler', 'Sworn rivals') + '</h3></div>';
  h += '<p class="eff" style="margin:0 0 6px"><small>' + kkL('Seninle birlikte büyürler ve fırsat buldukça sana saldırırlar. Kalelerini yendikçe öfkelenip daha güçlü dönerler.', 'They grow with you and attack when they can. Each time you beat their castle they return angrier and stronger.') + '</small></p>';
  h += RKP_ID.map(function (id) {
    const n = rkpNpc(id); if (!n) return '';
    const d = npcDef(n), z = R.z[id], hs = R.h[id] || 0, of = R.o[id] || 0, ik = (R.ik[id] || 0) > now, son = R.son[id];
    const arma = typeof npcArma === 'function' && /^p:/.test(npcArma(d)) && typeof kkArma === 'function' ? kkArma(npcArma(d), 'hik2') : d.arma;
    let tah = ''; try { const r = wEst({ k: 'npc', id: id, n: n }); if (r && !n.yenik) tah = '<span class="hpill" style="background:' + wEstCol(r) + '">' + kkEsc(kkT(r)) + '</span>'; } catch (e) { }
    let r = '<div class="rkpr"><div class="rkpu"><span class="rkpa" style="color:' + d.col + '">' + arma + '</span><span class="rkpm"><b>' + kkEsc(kkT(d.ad)) + '</b><small>Sv ' + n.lv + ' · ' + (n.yenik ? '' : fmt(kkTot(n.ordu || {})) + kkL(' asker', ' soldiers') + ' · ') + kkL('öfke ', 'fury ') + of + '/' + RKP_OFKE_MAX + '</small></span>' + tah + '</div>';
    r += '<div class="rkpb" title="' + kkL('Hasımlık: yüksekse daha sık saldırır', 'Hostility: the higher, the more often they attack') + '"><span style="width:' + hs + '%"></span></div>';
    r += '<p class="rkpn"><b>' + kkL('Skor ', 'Score ') + z[0] + ' – ' + z[1] + '</b> · ' + kkL('hasımlık ', 'hostility ') + hs + (son ? ' · ' + kkEsc(kkL(son[1], son[2])) + ' (' + rkpSure(now - son[0]) + ')' : '') + '</p>';
    if (ik) r += '<p class="rkpn rkpi">🔥 ' + kkL('İntikam fırsatı: ' + tm((R.ik[id] - now) / 1000) + ' içinde kalesini yenersen ganimet ×2 ve 💎 5', 'Revenge: beat their castle within ' + tm((R.ik[id] - now) / 1000) + ' for ×2 loot and 💎 5') + '</p>';
    if (!n.yenik) r += hodKutu(hodOdul({ k: 'npc', id: id, n: n }), kkL('Kalesini yenersen', 'If you beat their castle'));
    r += '<div class="btns" style="gap:6px;margin-top:4px">' + (n.yenik ? '<small style="color:var(--mute)">⏳ ' + kkL('toparlanıyor ', 'recovering ') + tm(Math.max(0, (n.yenik - now) / 1000)) + '</small>' : '<button class="sm" data-rkg="' + id + '">🗺️ ' + kkL('Kalesine git', 'Go to castle') + '</button>') + '</div>';
    return r + '</div>';
  }).join('');
  return h;
}
function rkpCiz(zorla) {
  const el = $('rkpv'); if (!el) return;
  const gizle = !rkpAcik() || (typeof kkAcemi === 'function' && kkAcemi()); el.classList.toggle('hide', gizle); if (gizle) return;
  const pane = el.closest('.pane'); if (!zorla && pane && pane.classList.contains('hide')) return;
  kkKartYaz('rkpv', rkpHtml(), true);
}
function rkpInit() {
  rkpSarNpc(); rkpSarBaskin(); rkpSarKale();
  try { if (typeof ALTS !== 'undefined' && ALTS.s && ALTS.s.id) ALTS.s.id.rkpv = 'hedef'; } catch (e) { }
  const st = document.createElement('style');
  st.textContent = '#rkpv .rkpr{padding:8px 0;border-top:1px solid var(--line)}#rkpv .rkpu{display:flex;align-items:center;gap:10px}#rkpv .rkpa{font-size:22px;width:40px;height:40px;flex:none;display:flex;align-items:center;justify-content:center;overflow:hidden;border-radius:50%}#rkpv .rkpa img,#rkpv .rkpa>span,#rkpv .rkpa>i{width:40px!important;height:40px!important;max-width:40px;border-radius:50%;object-fit:cover;background-size:cover}#rkpv .rkpm{flex:1;display:flex;flex-direction:column}#rkpv .rkpm small{color:var(--mute);font-size:12px}#rkpv .rkpb{height:6px;border-radius:4px;background:color-mix(in srgb,var(--line) 70%,transparent);margin:6px 0 2px;overflow:hidden}#rkpv .rkpb span{display:block;height:100%;background:linear-gradient(90deg,#C48A2A,#B9473A)}#rkpv .rkpn{margin:3px 0 0;font-size:12px;color:var(--mute)}#rkpv .rkpn b{color:var(--ink)}#rkpv .rkpi{color:#B9473A;font-weight:700}';
  document.head.appendChild(st);
  setTimeout(function () {
    kkKartKur('rkpv', function () { return $('hedefv'); }, function (y, a) { y.before(a); }, function (b) {
      if (b.dataset.rkg) return rkpGoster(b.dataset.rkg);
    }, rkpCiz, 0);
  }, 600);
  setInterval(function () { try { rkpSondur(); rkpCiz(false); } catch (e) { } }, 3000);
}
