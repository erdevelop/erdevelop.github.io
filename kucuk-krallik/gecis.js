/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Şehir ⇄ dünya haritası yakınlaştırma geçişi (17.213, Erdal)
   · Kale şehrinde parmaklar en uzak ölçeğin (kzMin, koy.js) ötesine kısılırsa sahne lastik gibi direnir, kenarlardan bulut
     gelir ve "Bırak: dünya haritası" yazar. O anda bırakılırsa bulutun içinden haritaya geçilir; harita kalenin üstünden
     yakından açılıp geriye çekilir. Yeterince kısılmadan bırakılırsa ya da parmaklar geri açılırsa hiçbir şey olmaz.
   · Haritada kendi kalen ekranın ortasına yakınken en yakın ölçeğin ötesine açılırsa aynı şekilde şehre girilir.
   · Fare tekerinde de aynı: sınırda çevirmeyi sürdürmek (masaüstü).
   Yalnız tanım içerir; koy.js ve harita.js buradaki işlevleri varsa çağırır. */
const KZG_ESIK = .6;        // şehir: kzMin'in bu oranının altına kısılınca hazır
const KZG_HAR_ESIK = 1.45;  // harita: en yakın ölçeğin bu katına açılınca hazır
const KZG_HAR_MAX = 2.4;    // harita.js mapZoom üst sınırı
let _kzgTek = { t: 0, s: 0 }, _kzgMesgul = false;

function kzgEl() {
  let b = document.getElementById('kzBulut');
  if (!b) {
    const st = document.createElement('style');
    st.textContent = '#kzBulut{position:fixed;inset:0;z-index:420;pointer-events:none;opacity:0;background:radial-gradient(ellipse at 50% 50%,rgba(240,242,236,.15) 0%,rgba(240,242,236,.75) 55%,#eef0ea 85%)}' +
      '#kzIp{position:fixed;left:50%;top:42%;z-index:421;pointer-events:none;transform:translate(-50%,-50%) scale(.96);opacity:0;transition:opacity .15s,transform .15s;padding:9px 16px;border-radius:999px;background:rgba(36,24,14,.82);border:1px solid rgba(217,178,92,.7);color:#f6ead0;font:800 14px Nunito,system-ui,sans-serif;white-space:nowrap;box-shadow:0 4px 18px rgba(0,0,0,.35)}' +
      '#kzIp.on{opacity:1;transform:translate(-50%,-50%) scale(1)}#kzIp.haz{background:rgba(168,51,42,.92);border-color:#f2d48a}';
    document.head.appendChild(st);
    b = document.createElement('div'); b.id = 'kzBulut'; document.body.appendChild(b);
    const ip = document.createElement('div'); ip.id = 'kzIp'; ip.setAttribute('aria-live', 'polite'); document.body.appendChild(ip);
  }
  return b;
}
function kzgIp(t, haz) {
  kzgEl(); const ip = document.getElementById('kzIp');
  if (!t) { ip.classList.remove('on', 'haz'); return; }
  if (ip.textContent !== t) ip.textContent = t; ip.classList.add('on'); ip.classList.toggle('haz', !!haz);
}
function kzgBulut(o) { kzgEl().style.opacity = Math.max(0, Math.min(1, o)).toFixed(3); }
// a→b arası sure ms'de; her karede f(q) (q 0..1, yumuşak), bitince son()
function kzgAnim(sure, f, son) {
  const t0 = performance.now();
  const ad = function (t) { const k = Math.min(1, (t - t0) / sure), q = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; try { f(q); } catch (e) { } if (k < 1) requestAnimationFrame(ad); else if (son) son(); };
  requestAnimationFrame(ad);
}
/* harita açılabilir mi (Harita düğmesi açık, açılış ekranında değil) */
function kzgHaritaVar() {
  if (typeof mapAc !== 'function' || window.mapOpen || _kzgMesgul) return false;
  const h = document.documentElement; if (h.classList.contains('kkAcilis')) return false;
  const mb = document.getElementById('mapBtn'); return !!mb && !mb.classList.contains('kkGizliD');
}

/* ---- şehir → harita ---- */
function kzCekGoster(c) {
  if (!kzgHaritaVar() || c >= .97) { kzgIp(''); kzgBulut(0); return; }
  const haz = c < KZG_ESIK, k = Math.min(1, (1 - c) / (1 - KZG_ESIK));
  kzgBulut(k * .55);
  kzgIp(haz ? kkL('🗺️ Bırak: dünya haritası', '🗺️ Release: world map') : kkL('🗺️ Haritaya geçmek için biraz daha', '🗺️ A little more for the map'), haz);
}
function kzCekBirak(c) {
  kzgIp('');
  if (c < KZG_ESIK && kzgHaritaVar()) { kzHaritaya(); return; }
  kzgBulut(0); kzYayla();
}
// sınırın altındaki ölçekten en uzak ölçeğe yumuşakça dön
function kzYayla() {
  const zm = kzMin(); if (KZ.z >= zm - .0005) { kzUygula(); return; }
  const z0 = KZ.z; KZ.yay = true;
  kzgAnim(220, function (q) { kzYak(z0 + (zm - z0) * q); }, function () { KZ.yay = false; kzUygula(); });
}
function kzHaritaya() {
  if (_kzgMesgul) return; _kzgMesgul = true;
  const z0 = KZ.z, z1 = kzMin() * .5, b0 = parseFloat(kzgEl().style.opacity) || 0; KZ.yay = true;
  try { if (typeof sfx === 'function') sfx('tap'); } catch (e) { }
  kzgAnim(260, function (q) { kzgBulut(b0 + (1 - b0) * q); KZ.z = z0 + (z1 - z0) * q; kzUygula(); }, function () {
    KZ.yay = false;
    try { if (KZ.tam) kzTam(false); } catch (e) { }
    try { mapAc(); } catch (e) { }
    // şehir bir sonraki açılışta olağan görünümünde dursun
    KZ.cx = null; KZ.ilk = true; try { kzUygula(); } catch (e) { }
    // harita kalenin üstünden yakından açılıp geriye çekilir
    let zh = 1; try { if (typeof wHome === 'function') wHome(); zh = window.innerWidth < 700 ? .9 : 1.15; } catch (e) { }
    kzgAnim(650, function (q) { try { mapZoom(KZG_HAR_MAX + (zh - KZG_HAR_MAX) * q); } catch (e) { } kzgBulut(1 - q); }, function () { kzgBulut(0); _kzgMesgul = false; });
  });
}
// masaüstü: en uzakta tekeri uzaklaştırma yönünde çevirmeyi sürdürmek
function kzTekerCek(e) {
  if (!kzgHaritaVar()) return false;
  e.preventDefault(); const t = performance.now();
  if (t - _kzgTek.t > 450) _kzgTek.s = 0; _kzgTek.t = t;
  _kzgTek.s += Math.abs(e.deltaY) * (e.deltaMode === 1 ? 33 : 1);
  const c = 1 - Math.min(1, _kzgTek.s / 700) * (1 - KZG_ESIK + .01);
  kzCekGoster(c);
  clearTimeout(_kzgTek.z); _kzgTek.z = setTimeout(function () { if (!_kzgMesgul) { kzgIp(''); kzgBulut(0); } _kzgTek.s = 0; }, 500);
  if (c < KZG_ESIK) { _kzgTek.s = 0; kzgIp(''); kzHaritaya(); }
  return true;
}

/* ---- harita → şehir ---- */
// kendi kalen ekran ortasına yakın mı (harita ortadan yakınlaşır)
function kzgKaleYakin() {
  try {
    const cv = document.getElementById('wcan'); if (!cv) return false; const r = cv.getBoundingClientRect(); if (!r.width) return false;
    const k = KXY(), p = wIso(k[0], k[1]), dx = (p[0] - wcam.x) * wcam.z, dy = (p[1] - wcam.y) * wcam.z;
    return Math.hypot(dx, dy) < .3 * Math.min(r.width, r.height);
  } catch (e) { return false; }
}
let _kzgHar = 1;
/* 17.227: harita → krallıklar haritası (krallikharita.js). En uzak ölçeğin (KZG_HAR_MIN) ötesine kısınca. */
const KZG_HAR_MIN = .2, KZG_KRH_ESIK = .6;
let _kzgKrh = 1, _kzgKrhTek = { t: 0, s: 0 };
function kzgKrhVar() { return typeof krhAc === 'function' && !_kzgMesgul && !(typeof krhAcikMi === 'function' && krhAcikMi()); }
function kzgKrhGoster(c) {
  const haz = c < KZG_KRH_ESIK;
  kzgBulut(Math.min(1, (1 - c) / (1 - KZG_KRH_ESIK)) * .5);
  kzgIp(haz ? kkL('👑 Bırak: krallıklar haritası', '👑 Release: kingdoms map') : kkL('👑 Krallıklar haritası için biraz daha', '👑 A little more for the kingdoms map'), haz);
}
function kzHarKrallik() {
  if (!kzgKrhVar()) return; _kzgMesgul = true;
  try { if (typeof sfx === 'function') sfx('tap'); } catch (e) { }
  const z0 = wcam.z, b0 = parseFloat(kzgEl().style.opacity) || 0;
  kzgAnim(260, function (q) { kzgBulut(b0 + (1 - b0) * q); wcam.z = z0 + (.1 - z0) * q; window.mapZ = wcam.z; }, function () {
    try { mapZoom(KZG_HAR_MIN); } catch (e) { }
    try { krhAc(); } catch (e) { }
    const m = document.getElementById('krhM');
    kzgAnim(480, function (q) { if (m) m.style.transform = 'scale(' + (1.5 - .5 * q).toFixed(3) + ')'; kzgBulut(1 - q); }, function () { if (m) m.style.transform = ''; kzgBulut(0); _kzgMesgul = false; });
  });
}
function kzHarTekerUz(e) {
  if (!kzgKrhVar()) return false;
  e.preventDefault(); const t = performance.now();
  if (t - _kzgKrhTek.t > 450) _kzgKrhTek.s = 0; _kzgKrhTek.t = t;
  _kzgKrhTek.s += Math.abs(e.deltaY) * (e.deltaMode === 1 ? 33 : 1);
  const c = 1 - Math.min(1, _kzgKrhTek.s / 700) * (1 - KZG_KRH_ESIK + .01);
  kzgKrhGoster(c);
  clearTimeout(_kzgKrhTek.z); _kzgKrhTek.z = setTimeout(function () { if (!_kzgMesgul) { kzgIp(''); kzgBulut(0); } _kzgKrhTek.s = 0; }, 500);
  if (c < KZG_KRH_ESIK) { _kzgKrhTek.s = 0; kzgIp(''); kzHarKrallik(); }
  return true;
}
// harita.js iki parmak hareketinde ham ölçekle çağırır (mapZoom sınırlamadan önce)
function kzHarCek(zr) {
  if (_kzgMesgul) return;
  if (zr < KZG_HAR_MIN && kzgKrhVar()) {
    const ck = zr / KZG_HAR_MIN; _kzgKrh = ck; _kzgHar = 1;
    wcam.z = KZG_HAR_MIN * Math.pow(ck, .3); window.mapZ = wcam.z; // lastik
    kzgKrhGoster(ck); return;
  }
  _kzgKrh = 1;
  const c = zr / KZG_HAR_MAX;
  if (c <= 1 || typeof hudEve !== 'function') { _kzgHar = 1; kzgIp(''); kzgBulut(0); return; }
  wcam.z = KZG_HAR_MAX * Math.pow(c, .3); window.mapZ = wcam.z; // lastik
  const yak = kzgKaleYakin(); _kzgHar = yak ? c : 1;
  const haz = yak && c > KZG_HAR_ESIK;
  kzgBulut(yak ? Math.min(1, (c - 1) / (KZG_HAR_ESIK - 1)) * .5 : 0);
  kzgIp(!yak ? kkL('🏰 Şehre girmek için kaleni ortala', '🏰 Center your castle to enter the city') : haz ? kkL('🏰 Bırak: şehrine gir', '🏰 Release: enter your city') : kkL('🏰 Şehre girmek için biraz daha', '🏰 A little more for the city'), haz);
}
function kzHarBirak(iptal) {
  const ck = _kzgKrh; _kzgKrh = 1;
  if (ck < 1) {
    kzgIp(''); if (_kzgMesgul) return;
    if (!iptal && ck < KZG_KRH_ESIK && kzgKrhVar()) { kzHarKrallik(); return; }
    kzgBulut(0);
    if (wcam.z < KZG_HAR_MIN) { const z0 = wcam.z; kzgAnim(220, function (q) { wcam.z = z0 + (KZG_HAR_MIN - z0) * q; window.mapZ = wcam.z; }); }
    return;
  }
  const c = _kzgHar; _kzgHar = 1; kzgIp('');
  if (_kzgMesgul) return;
  if (!iptal && c > KZG_HAR_ESIK && kzgKaleYakin()) { kzSehre(); return; }
  kzgBulut(0);
  if (wcam.z > KZG_HAR_MAX) { const z0 = wcam.z; kzgAnim(220, function (q) { wcam.z = z0 + (KZG_HAR_MAX - z0) * q; window.mapZ = wcam.z; }); }
}
let _kzgHarTek = { t: 0, s: 0 };
function kzHarTeker(e) {
  if (_kzgMesgul || typeof hudEve !== 'function' || !kzgKaleYakin()) return false;
  const t = performance.now(); if (t - _kzgHarTek.t > 450) _kzgHarTek.s = 0; _kzgHarTek.t = t;
  _kzgHarTek.s += Math.abs(e.deltaY) * (e.deltaMode === 1 ? 33 : 1);
  const c = 1 + Math.min(1, _kzgHarTek.s / 700) * (KZG_HAR_ESIK - 1 + .01);
  kzgBulut((c - 1) / (KZG_HAR_ESIK - 1) * .5);
  kzgIp(c > KZG_HAR_ESIK ? kkL('🏰 Bırak: şehrine gir', '🏰 Release: enter your city') : kkL('🏰 Şehre girmek için biraz daha', '🏰 A little more for the city'), c > KZG_HAR_ESIK);
  clearTimeout(_kzgHarTek.z); _kzgHarTek.z = setTimeout(function () { if (!_kzgMesgul) { kzgIp(''); kzgBulut(0); } _kzgHarTek.s = 0; }, 500);
  if (c > KZG_HAR_ESIK) { _kzgHarTek.s = 0; kzgIp(''); kzSehre(); }
  return true;
}
function kzSehre() {
  if (_kzgMesgul) return; _kzgMesgul = true;
  try { if (typeof sfx === 'function') sfx('tap'); } catch (e) { }
  const z0 = wcam.z, b0 = parseFloat(kzgEl().style.opacity) || 0;
  const x0 = wcam.x, y0 = wcam.y;
  kzgAnim(300, function (q) {
    kzgBulut(b0 + (1 - b0) * q); wcam.z = z0 * (1 + 1.2 * q); window.mapZ = wcam.z;
    try { const k = KXY(), p = wIso(k[0], k[1]); wcam.x = x0 + (p[0] - x0) * q; wcam.y = y0 + (p[1] - y0) * q; } catch (e) { }
  }, function () {
    try { mapZoom(KZG_HAR_MAX); } catch (e) { }
    try { mapKapa(); } catch (e) { }
    try { hudEve(); } catch (e) { }
    // şehir en uzaktan açılır, olağan görünümüne yakınlaşır
    setTimeout(function () {
      try {
        KZ.cx = null; KZ.ilk = true; kzUygula();
        const zH = KZ.z, xH = KZ.cx, yH = KZ.cy, zB = kzMin(); KZ.ilk = false; KZ.yay = true;
        const xB = KI.X0 + KI.W / 2, yB = KI.Y0 + KI.H / 2;
        kzgAnim(700, function (q) { KZ.z = zB + (zH - zB) * q; KZ.cx = xB + (xH - xB) * q; KZ.cy = yB + (yH - yB) * q; kzUygula(); kzgBulut(1 - q); },
          function () { KZ.yay = false; KZ.ilk = true; kzUygula(); kzgBulut(0); _kzgMesgul = false; });
      } catch (e) { kzgBulut(0); _kzgMesgul = false; }
    }, 60);
  });
}
