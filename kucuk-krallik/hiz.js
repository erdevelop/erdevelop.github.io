/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Akıcılık
   · Ekran dışındaki kartların yerleşimi tarayıcı ihtiyaç duyana kadar ertelenir (content-visibility).
   · Profil ve istatistik çizimleri yalnız o bölüm görünürken yapılır.
   · Güç modu (kAyar.guc): 'oto' (varsayılan) | 'iyi' | 'orta' | 'dusuk'; Ayarlar'dan değişir.
       oto:   ilk açılışta cihaza bakıp seçer (bellek, çekirdek, hareketi azalt, veri tasarrufu, dokunmatik);
              oynarken ara ara akıcılığı ölçer, cihaz zorlanıyorsa bir kademe düşürür (kAyar.gucOgren);
              pil %20 altında ve şarjda değilse Düşük'e geçer, şarja takılınca geri döner.
       iyi:   bütün görseller açık; köy sahnesi yalnız ekrandayken oynar; sayfa arka plandayken çizim durur.
       orta:  bulanıklık yok, arayüzdeki sürekli animasyonlar durur; köy sahnesi ekrana gelince 8 sn oynar
              (dokununca yeniden); 30 sn dokunulmazsa ekran 5 sn'de bir güncellenir.
       dusuk: hiçbir animasyon yok (köy dahil), bulanıklık yok; 15 sn dokunulmazsa ekran 5 sn'de bir güncellenir.
   Yalnızca tanımlar içerir; hzInit icerikInit içinden çağrılır. */

function hzApple() { const u = navigator.userAgent || ''; return /iPhone|iPad|iPod/.test(u) || (/Macintosh/.test(u) && (navigator.maxTouchPoints > 1 || !/Chrome|Firefox/.test(u))); }
const HZ_SIRA = ['dusuk', 'orta', 'iyi'];
function hzSecim() {
  const g = kAyar && kAyar.guc; if (g === 'iyi' || g === 'orta' || g === 'dusuk' || g === 'oto') return g;
  if (kAyar && kAyar.dusukGuc === false) return 'iyi';
  return 'oto';
}
// a) cihaza bakarak ilk tahmin
function hzTahmin() {
  const mm = function (q) { try { return matchMedia(q).matches; } catch (e) { return false; } };
  const mem = navigator.deviceMemory || 0, cek = navigator.hardwareConcurrency || 0, dok = mm('(pointer:coarse)');
  if (mm('(prefers-reduced-motion: reduce)')) return 'dusuk';
  if (navigator.connection && navigator.connection.saveData) return 'dusuk';
  if (dok) return ((mem && mem <= 2) || (cek && cek <= 4 && !hzApple())) ? 'dusuk' : 'orta';
  return ((mem && mem <= 2) || (cek && cek < 4)) ? 'orta' : 'iyi';
}
let hzPilDusuk = false;
function hzOto() {
  if (hzPilDusuk) return 'dusuk';
  const t = hzTahmin(), o = kAyar && kAyar.gucOgren;
  // öğrenilen seviye tahminden düşükse onu kullan
  return (o && HZ_SIRA.indexOf(o) >= 0 && HZ_SIRA.indexOf(o) < HZ_SIRA.indexOf(t)) ? o : t;
}
function hzGuc() { const g = hzSecim(); return g === 'oto' ? hzOto() : g; }
function hzAd(g) { return { iyi: kkL('İyi', 'High'), orta: kkL('Orta', 'Medium'), dusuk: kkL('Düşük', 'Low') }[g] || g; }
// b) oynarken akıcılık: 30 sn'de bir, oyuncu etkinken 3 sn kare say
let hzOlcT = 0, hzKotu = [];
function hzOlc() {
  clearTimeout(hzOlcT); hzOlcT = setTimeout(hzOlc, 30000);
  if (hzSecim() !== 'oto' || document.hidden || Date.now() - hzEtk > 20000) return;
  const g = hzGuc(); if (g === 'dusuk') return;
  let n = 0, uzun = 0, son = 0; const bas = performance.now();
  (function f(t) {
    if (document.hidden) return;
    if (son && t - son > 50) uzun++;
    son = t; n++;
    if (t - bas < 3000) return requestAnimationFrame(f);
    const fps = n * 1000 / (t - bas), kotu = fps < 40 || uzun >= 15;
    hzKotu.push(kotu); if (hzKotu.length > 4) hzKotu.shift();
    if (hzKotu.filter(Boolean).length >= 3) {
      const yeni = HZ_SIRA[Math.max(0, HZ_SIRA.indexOf(g) - 1)]; hzKotu = [];
      if (yeni !== g) {
        kAyar.gucOgren = yeni; try { kSak(); } catch (e) { }
        hzSahneSon = 0; hzUygula();
        try { toast(kkL('Cihaz zorlandı, güç modu ' + hzAd(yeni) + "'ya alındı", 'Device under load, power mode set to ' + hzAd(yeni))); } catch (e) { }
      }
    }
  })(bas);
}
// c) pil (destekleyen tarayıcılarda)
function hzPil() {
  if (!navigator.getBattery) return;
  navigator.getBattery().then(function (b) {
    const bak = function () {
      const d = !b.charging && b.level <= .2;
      if (d === hzPilDusuk) return; hzPilDusuk = d;
      if (hzSecim() !== 'oto') return;
      hzSahneSon = 0; hzUygula();
      try { toast(d ? kkL('Pil azaldı, güç modu Düşük\'e alındı', 'Battery low, power mode set to Low') : kkL('Şarj oluyor, güç modu ' + hzAd(hzGuc()) + "'ya döndü", 'Charging, power mode back to ' + hzAd(hzGuc()))); } catch (e) { }
    };
    b.addEventListener('levelchange', bak); b.addEventListener('chargingchange', bak); bak();
  }).catch(function () { });
}
function hzDusukMu() { return hzGuc() !== 'iyi'; }
function hzUygula() {
  const g = hzGuc(), h = document.documentElement;
  h.classList.toggle('kkDusuk', g !== 'iyi'); h.classList.toggle('kkGucOrta', g === 'orta'); h.classList.toggle('kkGucDusuk', g === 'dusuk');
  const c = document.getElementById('kGuc'), sc = hzSecim(); if (c && c.value !== sc) c.value = sc;
  const n = document.getElementById('kGucNot');
  if (n) n.textContent = sc === 'oto' ? kkL('Şu an: ', 'Now: ') + hzAd(g) + (hzPilDusuk ? kkL(' (pil az)', ' (low battery)') : kkL(' · cihaza göre ayarlanır', ' · set by device')) : kkL('Telefon ısınıyorsa Orta ya da Düşük seç.', 'Pick Medium or Low if your phone gets warm.');
  hzSahne();
}
// ekranın ne sıklıkla çizileceği (ms): sayfa gizliyse çizme, boşta beklerken seyrek
let hzEtk = Date.now();
function hzAralik() {
  if (document.hidden) return 6e4;
  const g = hzGuc(), bos = Date.now() - hzEtk;
  if (g === 'dusuk' && bos > 15000) return 5000;
  if (g === 'orta' && bos > 30000) return 5000;
  return 950;
}
/* köy sahnesi: ekranda değilse ya da sayfa gizliyse durur; orta modda ekrana gelince 8 sn oynar */
let hzSahneGor = true, hzSahneT = 0, hzSahneSon = 0;
function hzSahneEl() { return document.querySelector('svg.scene'); }
function hzSahneOyna(sure) {
  const sv = hzSahneEl(); if (!sv) return;
  sv.classList.remove('kkDur'); try { sv.unpauseAnimations(); } catch (e) { }
  clearTimeout(hzSahneT); if (sure) hzSahneT = setTimeout(function () { hzSahneDurdur(); }, sure);
}
function hzSahneDurdur() { const sv = hzSahneEl(); if (!sv) return; sv.classList.add('kkDur'); try { sv.pauseAnimations(); } catch (e) { } clearTimeout(hzSahneT); }
function hzSahne() {
  const g = hzGuc();
  if (!hzSahneGor || document.hidden || g === 'dusuk') return hzSahneDurdur();
  if (g === 'iyi') return hzSahneOyna(0);
  // orta: görünür olunca en fazla 8 sn
  if (Date.now() - hzSahneSon > 8000) { hzSahneSon = Date.now(); hzSahneOyna(8000); }
}
// yalnız görünürken çiz (ilk çizim her zaman yapılır)
function hzSar(ad, id) {
  const o = window[ad]; if (typeof o !== 'function' || o._hz) return;
  const f = function () { const el = document.getElementById(id); if (el && el._hzIlk && !kkGorunur(el)) return; const r = o.apply(this, arguments); if (el) el._hzIlk = 1; return r; };
  f._hz = 1; window[ad] = f;
}
function hzInit() {
  const st = document.createElement('style');
  st.textContent =
    // uzun listelerde ekran dışındaki kartları atla
    // (iPhone/iPad Safari'de content-visibility çizim hatası yapabildiği için yalnız Chromium/Firefox'ta)
    (hzApple() ? '' : '.pane section>article.card{content-visibility:auto;contain-intrinsic-size:auto 120px}') +
    // kullanılamayan düğmeler her yerde açıkça soluk görünsün (bazı ikincil düğmeler etkinken de gri)
    'button:disabled,button[disabled]{opacity:.5!important;filter:saturate(.35);cursor:not-allowed}button:disabled:active{transform:none!important}' +
    // güç modları: orta ve düşükte bulanıklık yok
    'html.kkDusuk *,html.kkDusuk *::before,html.kkDusuk *::after{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}' +
    // köy sahnesi durunca
    'svg.scene.kkDur,svg.scene.kkDur *{animation-play-state:paused!important}' +
    (function () {
      // animasyonu anında bitir (son karede kalır; görünmez başlayan şeyler de görünür olur)
      const an = '{animation-duration:1ms!important;animation-delay:0s!important;animation-iteration-count:1!important}';
      const n = ':not(#acilis):not(#acilis *):not(#hkM *):not(#cagM *):not(.kkParmak):not(.kkIsaret):not(.kkVurgu):not(#kkTurP):not(#kkBasla):not(.kkHos *)';
      // orta: arayüzdeki animasyonlar (köy sahnesi hariç, o yukarıdaki gibi yönetilir)
      const no = n + ':not(svg.scene):not(svg.scene *)';
      return 'html.kkGucOrta body *' + no + ',html.kkGucOrta body *' + no + '::before,html.kkGucOrta body *' + no + '::after' + an +
        // düşük: her şey (açılış, hikâye ve çağ töreni dışında)
        'html.kkGucDusuk body *:not(#acilis):not(#acilis *):not(#hkM *):not(#cagM *):not(#kkTurP):not(#kkBasla):not(.kkHos *),html.kkGucDusuk body *:not(#acilis *):not(#hkM *):not(#cagM *)::before,html.kkGucDusuk body *:not(#acilis *):not(#hkM *):not(#cagM *)::after' + an;
    })();
  document.head.appendChild(st);
  [['renderStats', 'vh'], ['renderLb', 'lbn'], ['renderAchCol', 'achcol'], ['renderSezonYol', 'syol'], ['renderCrTree', 'crtree']].forEach(function (x) { hzSar(x[0], x[1]); });
  // Ayarlar: güç modu
  const bil = document.getElementById('kBil'), lab = bil && bil.closest('label');
  if (lab && !document.getElementById('kGuc')) {
    lab.insertAdjacentHTML('afterend', '<label class="kch" style="flex-wrap:wrap;gap:6px">⚡ ' + kkL('Güç modu', 'Power mode') + ' <select id="kGuc" style="margin-left:auto"><option value="oto">' + kkL('Otomatik', 'Automatic') + '</option><option value="iyi">' + kkL('İyi (bütün görseller)', 'High (all visuals)') + '</option><option value="orta">' + kkL('Orta (dengeli)', 'Medium (balanced)') + '</option><option value="dusuk">' + kkL('Düşük (animasyonsuz, en serin)', 'Low (no animation, coolest)') + '</option></select><small id="kGucNot" style="flex-basis:100%;color:var(--mute);font-weight:500"></small></label>');
    document.getElementById('kGuc').addEventListener('change', function (e) { kAyar.guc = e.target.value; if (kAyar.guc === 'oto') { delete kAyar.gucOgren; hzKotu = []; } try { kSak(); } catch (x) { } hzSahneSon = 0; hzUygula(); });
  }
  // dokunuşlar: boşta bekleme ölçümü; köy sahnesine dokununca orta modda yeniden canlanır
  ['pointerdown', 'keydown', 'wheel', 'touchmove'].forEach(function (t) { addEventListener(t, function () { const bos = Date.now() - hzEtk > 4000; hzEtk = Date.now(); if (bos && typeof render === 'function') try { render(); } catch (e) { } }, { capture: true, passive: true }); });
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('svg.scene') && hzGuc() === 'orta') { hzSahneSon = Date.now(); hzSahneOyna(8000); } }, true);
  document.addEventListener('visibilitychange', hzSahne);
  const sv = hzSahneEl();
  if (sv && 'IntersectionObserver' in window) new IntersectionObserver(function (L) { hzSahneGor = L[L.length - 1].isIntersecting; if (hzSahneGor) hzSahneSon = 0; hzSahne(); }, { threshold: .15 }).observe(sv);
  hzUygula(); hzPil(); hzOlcT = setTimeout(hzOlc, 15000);
}
