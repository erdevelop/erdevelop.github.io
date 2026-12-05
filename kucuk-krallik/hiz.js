/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Akıcılık
   · Ekran dışındaki kartların yerleşimi tarayıcı ihtiyaç duyana kadar ertelenir (content-visibility).
   · Profil ve istatistik çizimleri yalnız o bölüm görünürken yapılır.
   · Güç modu (kAyar.guc): 'iyi' | 'orta' | 'dusuk'. Dokunmatikte orta, bilgisayarda iyi başlar; Ayarlar'dan değişir.
       iyi:   bütün görseller açık; köy sahnesi yalnız ekrandayken oynar; sayfa arka plandayken çizim durur.
       orta:  bulanıklık yok, arayüzdeki sürekli animasyonlar durur; köy sahnesi ekrana gelince 8 sn oynar
              (dokununca yeniden); 30 sn dokunulmazsa ekran 5 sn'de bir güncellenir.
       dusuk: hiçbir animasyon yok (köy dahil), bulanıklık yok; 15 sn dokunulmazsa ekran 5 sn'de bir güncellenir.
   Yalnızca tanımlar içerir; hzInit icerikInit içinden çağrılır. */

function hzApple() { const u = navigator.userAgent || ''; return /iPhone|iPad|iPod/.test(u) || (/Macintosh/.test(u) && (navigator.maxTouchPoints > 1 || !/Chrome|Firefox/.test(u))); }
function hzGuc() {
  const g = kAyar && kAyar.guc; if (g === 'iyi' || g === 'orta' || g === 'dusuk') return g;
  if (kAyar && kAyar.dusukGuc === false) return 'iyi';
  try { return matchMedia('(pointer:coarse)').matches ? 'orta' : 'iyi'; } catch (e) { return 'iyi'; }
}
function hzDusukMu() { return hzGuc() !== 'iyi'; }
function hzUygula() {
  const g = hzGuc(), h = document.documentElement;
  h.classList.toggle('kkDusuk', g !== 'iyi'); h.classList.toggle('kkGucOrta', g === 'orta'); h.classList.toggle('kkGucDusuk', g === 'dusuk');
  const c = document.getElementById('kGuc'); if (c && c.value !== g) c.value = g;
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
      const n = ':not(#acilis):not(#acilis *):not(#hkM *):not(#cagM *):not(.kkParmak):not(.kkIsaret)';
      // orta: arayüzdeki animasyonlar (köy sahnesi hariç, o yukarıdaki gibi yönetilir)
      const no = n + ':not(svg.scene):not(svg.scene *)';
      return 'html.kkGucOrta body *' + no + ',html.kkGucOrta body *' + no + '::before,html.kkGucOrta body *' + no + '::after' + an +
        // düşük: her şey (açılış, hikâye ve çağ töreni dışında)
        'html.kkGucDusuk body *:not(#acilis):not(#acilis *):not(#hkM *):not(#cagM *),html.kkGucDusuk body *:not(#acilis *):not(#hkM *):not(#cagM *)::before,html.kkGucDusuk body *:not(#acilis *):not(#hkM *):not(#cagM *)::after' + an;
    })();
  document.head.appendChild(st);
  [['renderStats', 'vh'], ['renderLb', 'lbn'], ['renderAchCol', 'achcol'], ['renderSezonYol', 'syol'], ['renderCrTree', 'crtree']].forEach(function (x) { hzSar(x[0], x[1]); });
  // Ayarlar: güç modu
  const bil = document.getElementById('kBil'), lab = bil && bil.closest('label');
  if (lab && !document.getElementById('kGuc')) {
    lab.insertAdjacentHTML('afterend', '<label class="kch" style="flex-wrap:wrap;gap:6px">⚡ ' + kkL('Güç modu', 'Power mode') + ' <select id="kGuc" style="margin-left:auto"><option value="iyi">' + kkL('İyi (bütün görseller)', 'High (all visuals)') + '</option><option value="orta">' + kkL('Orta (dengeli)', 'Medium (balanced)') + '</option><option value="dusuk">' + kkL('Düşük (animasyonsuz, en serin)', 'Low (no animation, coolest)') + '</option></select><small style="flex-basis:100%;color:var(--mute);font-weight:500">' + kkL('Telefon ısınıyorsa Orta ya da Düşük seç.', 'Pick Medium or Low if your phone gets warm.') + '</small></label>');
    document.getElementById('kGuc').addEventListener('change', function (e) { kAyar.guc = e.target.value; try { kSak(); } catch (x) { } hzSahneSon = 0; hzUygula(); });
  }
  // dokunuşlar: boşta bekleme ölçümü; köy sahnesine dokununca orta modda yeniden canlanır
  ['pointerdown', 'keydown', 'wheel', 'touchmove'].forEach(function (t) { addEventListener(t, function () { const bos = Date.now() - hzEtk > 4000; hzEtk = Date.now(); if (bos && typeof render === 'function') try { render(); } catch (e) { } }, { capture: true, passive: true }); });
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('svg.scene') && hzGuc() === 'orta') { hzSahneSon = Date.now(); hzSahneOyna(8000); } }, true);
  document.addEventListener('visibilitychange', hzSahne);
  const sv = hzSahneEl();
  if (sv && 'IntersectionObserver' in window) new IntersectionObserver(function (L) { hzSahneGor = L[L.length - 1].isIntersecting; if (hzSahneGor) hzSahneSon = 0; hzSahne(); }, { threshold: .15 }).observe(sv);
  hzUygula();
}
