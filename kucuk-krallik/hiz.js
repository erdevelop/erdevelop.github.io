/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Akıcılık
   · Ekran dışındaki kartların yerleşimi tarayıcı ihtiyaç duyana kadar ertelenir (content-visibility).
   · Profil ve istatistik çizimleri yalnız o bölüm görünürken yapılır.
   · Düşük güç modu: bulanık arka planlar kapanır, sürekli dönen animasyonlar bir kez oynayıp durur.
     Dokunmatik ekranlı cihazlarda açık başlar; Ayarlar'dan değiştirilir (kAyar.dusukGuc).
   Yalnızca tanımlar içerir; hzInit icerikInit içinden çağrılır. */

function hzApple() { const u = navigator.userAgent || ''; return /iPhone|iPad|iPod/.test(u) || (/Macintosh/.test(u) && (navigator.maxTouchPoints > 1 || !/Chrome|Firefox/.test(u))); }
function hzDusukMu() { if (kAyar && kAyar.dusukGuc != null) return !!kAyar.dusukGuc; try { return matchMedia('(pointer:coarse)').matches; } catch (e) { return false; } }
function hzUygula() { document.documentElement.classList.toggle('kkDusuk', hzDusukMu()); const c = document.getElementById('kDusuk'); if (c) c.checked = hzDusukMu(); }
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
    // düşük güç
    'html.kkDusuk *,html.kkDusuk *::before,html.kkDusuk *::after{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}' +
    (function () { const n = ':not(#acilis):not(#acilis *):not(#hkM *):not(#cagM *):not(.kkParmak):not(.kkIsaret)'; return 'html.kkDusuk body *' + n + ',html.kkDusuk body *' + n + '::before,html.kkDusuk body *' + n + '::after{animation-iteration-count:1!important}'; })();
  document.head.appendChild(st);
  [['renderStats', 'vh'], ['renderLb', 'lbn'], ['renderAchCol', 'achcol'], ['renderSezonYol', 'syol'], ['renderCrTree', 'crtree']].forEach(function (x) { hzSar(x[0], x[1]); });
  // Ayarlar: düşük güç modu
  const bil = document.getElementById('kBil'), lab = bil && bil.closest('label');
  if (lab && !document.getElementById('kDusuk')) {
    lab.insertAdjacentHTML('afterend', '<label class="kch"><input type="checkbox" id="kDusuk"> ' + kkL('Düşük güç modu (bulanıklık ve sürekli animasyonlar kapalı, daha akıcı)', 'Low power mode (no blur or looping animations, smoother)') + '</label>');
    document.getElementById('kDusuk').addEventListener('change', function (e) { kAyar.dusukGuc = !!e.target.checked; try { kSak(); } catch (x) { } hzUygula(); });
  }
  hzUygula();
}
