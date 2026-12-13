/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Şeffaf tema (17.98)
   Erdal Ayarlar'dan seçilebilen şeffaf bir tema istedi. Açık/koyu temadan bağımsız bir anahtar (kAyar.seffaf → html.kkSeffaf):
   sayfanın arkasında kale şehrinin o mevsimdeki zemini bulanık durur; kartlar, pencereler, başlık ve alt sekmeler yarı saydam
   (buzlu cam) olur. Arka plan tek bir sabit resim (hareketli sahne çizilmez), yazılar okunur kalsın diye kartlar %70+ örtük.
   Ayarlar penceresinin başındaki düğme sırasına "Şeffaf" düğmesi eklenir (gezAyarKoy sarmalanır).
   Yalnızca tanımlar; sefInit icerikInit içinden (hudInit sonrası) çağrılır. */

function sefAcik() { try { return !!(kAyar && kAyar.seffaf); } catch (e) { return false; } }
function sefUygula() {
  const H = document.documentElement, on = sefAcik();
  H.classList.toggle('kkSeffaf', on);
  if (on) {
    let u = ''; try { const im = document.querySelector('svg.scene image[href*="zemin-"]'); u = im && im.getAttribute('href'); } catch (e) { }
    if (!u) try { u = kiZeminYol(0); } catch (e) { }
    if (u && H._sefU !== u) { H._sefU = u; H.style.setProperty('--sefBg', 'url("' + u + '")'); }
  }
  const b = document.getElementById('seffafBtn'); if (b) b.classList.toggle('sessiz', !on);
  document.querySelectorAll('#gzAyar .gzab[data-b="seffafBtn"] img').forEach(function (i) { i.classList.toggle('soluk', !on); });
}
function sefInit() {
  if (document.getElementById('kkSefCss')) return;
  const st = document.createElement('style'); st.id = 'kkSefCss';
  const N = ':not([data-ui="sade"])';
  const ACIK = '--bg:rgba(232,220,194,.8);--card:rgba(247,238,218,.74);--paper2:rgba(239,227,200,.7);--line:rgba(160,130,90,.45)';
  const KOYU = '--bg:rgba(22,18,14,.8);--card:rgba(40,33,26,.82);--paper2:rgba(47,39,30,.8);--line:rgba(110,90,60,.55)';
  st.textContent =
    'html.kkSeffaf' + N + ':not([data-theme="dark"]){' + ACIK + '}' +
    '@media (prefers-color-scheme:dark){html.kkSeffaf' + N + ':not([data-theme="light"]){' + KOYU + '}}' +
    'html.kkSeffaf' + N + '[data-theme="dark"]{' + KOYU + '}' +
    // arka plan: kale şehrinin zemini, bulanık ve biraz karartılmış
    'html.kkSeffaf{background:#2b2116}html.kkSeffaf body{background:transparent!important}' +
    'html.kkSeffaf body::before{content:"";position:fixed;inset:-40px;z-index:-1;pointer-events:none;background:var(--sefBg,none) center/cover no-repeat,#3a2c1e;filter:blur(14px) brightness(.85) saturate(1.1)}' +
    // 17.103: kart dışındaki yazılar (bölüm açıklamaları) okunsun diye resmin üstünde ince bir örtü
    'html.kkSeffaf body::after{content:"";position:fixed;inset:0;z-index:-1;pointer-events:none;background:rgba(20,15,10,.4)}' +
    'html.kkSeffaf' + N + ':not([data-theme="dark"]) body::after{background:rgba(240,230,206,.42)}' +
    '@media (prefers-color-scheme:dark){html.kkSeffaf' + N + ':not([data-theme="light"]) body::after{background:rgba(20,15,10,.4)}}' +
    'html.kkSeffaf' + N + '[data-theme="dark"] body::after{background:rgba(20,15,10,.4)}' +
    'html.kkSeffaf' + N + ':not([data-theme="dark"]) body::before{filter:blur(14px) brightness(1.02) saturate(1.05)}' +
    // koyu başlık, alt sekmeler, alt çubuk: buzlu cam
    'html.kkSeffaf #kkBas{background:rgba(36,24,14,.62);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}' +
    'html.kkSeffaf.hudBol body.kkAlt #tabs{background:rgba(36,24,14,.62)!important;-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}' +
    'html.kkSeffaf body.kkGez #kkGez,html.kkSeffaf body.kkAlt #tabs{-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}' +
    // ana ekranda yüzen kartlar ve çipler daha saydam
    'html.kkSeffaf body.kkEv main>#offsum:not(.hide),html.kkSeffaf body.kkEv main>#draidc:not(.hide),html.kkSeffaf body.kkEv main>#evt:not(.hide){-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}' +
    'html.kkSeffaf.hudOn #kkHud .hudC{background:radial-gradient(circle at 40% 35%,rgba(90,67,48,.72),rgba(42,29,19,.72) 75%)}' +
    '@media (prefers-reduced-transparency:reduce){html.kkSeffaf body::before{filter:blur(20px) brightness(.6)}}';
  document.head.appendChild(st);
  // gizli asıl düğme (Ayarlar'daki düğme bunu tıklar)
  const b = document.createElement('button'); b.type = 'button'; b.id = 'seffafBtn'; b.hidden = true;
  b.addEventListener('click', function () {
    try { kAyar.seffaf = !kAyar.seffaf; kSak(); } catch (e) { }
    sefUygula(); try { sfx('tap'); } catch (e) { }
    try { toast(sefAcik() ? kkL('Şeffaf tema açık', 'Transparent theme on') : kkL('Şeffaf tema kapalı', 'Transparent theme off')); } catch (e) { }
  });
  document.body.appendChild(b);
  if (typeof gezAyarKoy === 'function' && !gezAyarKoy._sef) {
    const o = gezAyarKoy;
    gezAyarKoy = function () {
      const r = o.apply(this, arguments);
      const s = document.querySelector('#gzAyar .gzak');
      if (s && !s.querySelector('[data-b="seffafBtn"]')) {
        const t = s.querySelector('[data-b="thBtn"]');
        const h = '<button type="button" class="gzab" data-b="seffafBtn" title="' + kkL('Şeffaf tema', 'Transparent theme') + '"><img src="kucuk-krallik/ikon/u-tema.webp" alt=""' + (sefAcik() ? '' : ' class="soluk"') + '><span>' + kkL('Şeffaf', 'Glass') + '</span></button>';
        if (t) t.insertAdjacentHTML('afterend', h); else s.insertAdjacentHTML('beforeend', h);
      }
      return r;
    };
    gezAyarKoy._sef = 1;
  }
  sefUygula();
  setInterval(function () { if (sefAcik()) sefUygula(); }, 5000); // mevsim değişince arka plan da değişsin
}
