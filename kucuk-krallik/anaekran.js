/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Ana ekran = kale şehri (17.49)
   Başladıktan sonra Köy bölümünün panosu yalnız kale şehrinden oluşur: üstte kaynak şeridi ve mevsim/etkinlik satırı, altta
   sekme ve bölüm çubukları, arada bütün boşluğu dolduran sahne (body.kkEv). Sayfa kaymaz; parmak sahnede gezer.
   İş sırası, sıradaki hedef, Kasaba ve bina listeleri ayrı ekranda (body.kkOdak + kkKoyG): bir sekmeye (Binalar, Üstat...)
   dokunmak, binanın penceresindeki "Kartı göster" ya da Köy düğmesine yeniden basmak oraya götürür; Köy düğmesi geri getirir.
   gezinme.js'teki gezOdak / gezCiz sarmalanır. Yalnızca tanımlar; aeInit icerikInit içinden (gezInit sonrası) çağrılır. */

function aeAktif() {
  const b = document.body;
  return b.classList.contains('kkGez') && !b.classList.contains('kkOdak') && !document.documentElement.classList.contains('kkBaslaBek') &&
    (typeof gezAktif !== 'function' || gezAktif() === 'koy');
}
function aeDurum() {
  const b = document.body; if (!b) return;
  b.classList.toggle('kkKoyG', typeof gezAktif !== 'function' || gezAktif() === 'koy');
  const on = aeAktif(), once = b.classList.contains('kkEv');
  b.classList.toggle('kkEv', on); document.documentElement.classList.toggle('kkEvH', on);
  if (on) { if (!once) { window.scrollTo(0, 0); try { if (typeof kkPopKapat === 'function') kkPopKapat(); } catch (e) { } } aeBoy(); }
  else if (once) { const sv = document.querySelector('svg.scene'); if (sv) { sv.style.top = ''; sv.style.height = ''; } try { kzUygula(); } catch (e) { } }
}
// sahne: üst şeritlerin altından alt çubukların üstüne kadar
function aeBoy() {
  const sv = document.querySelector('svg.scene'); if (!sv) return;
  if (typeof KZ !== 'undefined' && KZ.tam) { sv.style.top = ''; sv.style.height = ''; return; }
  // 17.121: yalnız ana ekranda (kkEv). Başla'dan önce hud.js'in zamanlayıcısı da çağırıyordu: sahne ekran boyu olup Başla düğmesini ekranın altına itiyordu
  if (!document.body.classList.contains('kkEv')) { if (sv.style.height) { sv.style.top = ''; sv.style.height = ''; try { kzUygula(); } catch (e) { } } return; }
  let ust = 0;
  ['kkMini', 'kkSerit'].forEach(function (id) { const e = document.getElementById(id); if (e && e.offsetHeight) ust = Math.max(ust, e.getBoundingClientRect().bottom); });
  const res = document.querySelector('main > .res'); if (res && res.offsetHeight) ust = Math.max(ust, res.getBoundingClientRect().bottom);
  const alt = parseFloat(getComputedStyle(document.body).getPropertyValue('--altH')) || 0;
  const t = Math.round(ust + 4) + 'px', h = Math.max(200, Math.round(window.innerHeight - ust - 4 - alt)) + 'px';
  document.body.style.setProperty('--aeTop', (Math.round(ust) + 10) + 'px'); aeDiz();
  if (sv.style.top !== t || sv.style.height !== h) { sv.style.top = t; sv.style.height = h; try { kzUygula(); } catch (e) { } }
}
// klasik ana ekranda (hud kapalı) uyarı kartları aynı yerde duruyordu: etki çipleri olay kartının başlığını örtüyordu. Açık olanlar alt alta dizilir.
function aeDiz() {
  const klasik = document.body.classList.contains('kkEv') && !document.documentElement.classList.contains('hudOn');
  let y = parseFloat(document.body.style.getPropertyValue('--aeTop')) || 100;
  ['offsum', 'draidc', 'evt', 'olayv'].forEach(function (id) {
    const e = document.getElementById(id); if (!e) return;
    if (!klasik) { if (e.style.getPropertyValue('--aeY')) e.style.removeProperty('--aeY'); return; }
    if (!e.offsetHeight) return;
    const t = Math.round(y) + 'px'; if (e.style.getPropertyValue('--aeY') !== t) e.style.setProperty('--aeY', t);
    y += e.offsetHeight + 8;
  });
}
/* 17.95: Erdal "oyun açılışta tam ekran açılsın, parmağı değdirince butonlar gözüksün" dedi. Başlamış oyunda açılışta sahne bütün ekranı kaplar;
   ilk dokunuş (ya da tuş) arayüzü getirir ve o dokunuşun tıklaması yutulur (yanlışlıkla bina açılmasın). Oturumda bir kez. */
function aeAcilis() {
  const h = document.documentElement; if (h.classList.contains('kkAcilis') || window._aeAcildi) return;
  let basla = false; try { basla = S.basla !== 0; } catch (e) { }
  if (!basla || !document.querySelector('svg.scene.kkkoy')) return;
  // 17.101: açılış kapağı (#acilis, html.acAcik) açıkken bekle; yoksa ikisi birbirini gizliyor, iPhone ana ekran uygulamasında boş ekran kalıyordu
  if (h.classList.contains('acAcik') || document.getElementById('acilis')) { clearTimeout(window._aeBekT); window._aeBekT = setTimeout(aeAcilis, 250); return; }
  window._aeAcildi = 1; h.classList.add('kkAcilis'); try { kzUygula(); } catch (e) { }
  const kapat = function (e) {
    if (!h.classList.contains('kkAcilis')) return;
    h.classList.remove('kkAcilis'); window.removeEventListener('pointerdown', kapat, true); window.removeEventListener('keydown', kapat, true);
    try { aeBoy(); kzUygula(); } catch (x) { }
    if (e && e.type === 'pointerdown') { const t0 = Date.now(), yut = function (c) { window.removeEventListener('click', yut, true); if (Date.now() - t0 < 700) { c.stopPropagation(); c.preventDefault(); } }; window.addEventListener('click', yut, true); setTimeout(function () { window.removeEventListener('click', yut, true); }, 750); }
  };
  window.addEventListener('pointerdown', kapat, true); window.addEventListener('keydown', kapat, true);
}
function aeInit() {
  const st = document.createElement('style'); st.id = 'kkAnaEkran';
  st.textContent =
    'html.kkEvH,html.kkEvH body{overflow:hidden;overscroll-behavior:none}' +
    'body.kkEv main>*:not(#kkMini):not(#kkSerit):not(.res):not(svg.scene):not(#tabs):not(#offsum):not(#draidc):not(#evt):not(#olayv):not(#mapFull):not(.amodal):not(#hakkinda):not(#haberv):not(style):not(script){display:none!important}html:not(.hudOn) body.kkEv main>#haberv{display:none!important}' + // 17.103: haber şeridi ana ekranda (hud.js yerleştirir) // 17.98: Harita ve Ayarlar penceresi de main içinde; ana ekranda açılabilsin
    'body.kkEv svg.scene.kkkoy:not(.kkTam){position:fixed;left:0;right:0;width:100%;max-width:none;margin:0!important;border-radius:0!important;border:0!important;box-shadow:none!important;z-index:1;touch-action:none}' +
    // bölüm ekranında sahne yok; Köy bölümünde iş sırası ve öbür pano kartları listelerin üstünde
    'body.kkOdak svg.scene{display:none!important}' +
    // 17.396: Köy bölümünde (Binalar, Üstat, Araştırma, Tüccar) önce çağ çubuğu, hedef ve sekmenin kendi listesi; öbür pano kartları listenin altında
    'body.kkOdak.kkKoyG main{display:flex;flex-direction:column;align-items:stretch}body.kkOdak.kkKoyG main>*{min-width:0;max-width:100%}body.kkOdak.kkKoyG main>.gzPano{order:3}body.kkOdak.kkKoyG main>.gzPano:is(.stage,#kkHedef,#rehber){order:0}body.kkOdak.kkKoyG main>.pane{order:1}' +
    'body.kkOdak.kkKoyG #p-b:not(.hide){display:flex;flex-direction:column;align-items:stretch}body.kkOdak.kkKoyG #p-b>#tkOzet{order:3}' +
    'svg.scene.aeDur *{animation-play-state:paused!important}' +
    // ana ekranda uyarı kartları (Sen yokken, baskın, karar, olay) sahnenin üstünde yüzer
    'body.kkEv main>#offsum:not(.hide),body.kkEv main>#draidc:not(.hide),body.kkEv main>#evt:not(.hide),body.kkEv main>#olayv:not(.hide){position:fixed;left:8px;right:8px;top:var(--aeY,var(--aeTop,100px));z-index:3;max-height:50vh;overflow:auto;box-shadow:0 8px 24px rgba(0,0,0,.3)}' +
    // 17.87: etki şeridi (araştırma −%20 gibi çipler) sağdaki zoom düğmelerinin üstünü kapatıyordu: sağda yer bırakır, boş kısmı dokunmayı geçirir
    'body.kkEv main>#olayv:not(.hide){right:auto;max-width:calc(100% - 68px);box-shadow:none;pointer-events:none}body.kkEv main>#olayv .obufs{margin-top:0}body.kkEv main>#olayv .obuf{background:color-mix(in srgb,var(--card,#fff) 88%,transparent);box-shadow:0 1px 4px rgba(0,0,0,.3)}body.kkEv main>#olayv .olayb+.obufs{margin-top:6px}body.kkEv main>#olayv .olayb{pointer-events:auto;box-shadow:0 8px 24px rgba(0,0,0,.3)}';
  st.textContent +=
    // 17.95: açılışta yalnız kale şehri, tam ekran; ilk dokunuşta arayüz gelir (aeAcilis)
    'html.kkAcilis body.kkEv svg.scene.kkkoy{position:fixed!important;left:0!important;top:0!important;width:100vw!important;height:100vh!important;height:100dvh!important;z-index:150!important}html.kkAcilis svg.scene #kkZoom{display:none}html.kkAcilis body>*:not(main):not(script):not(style),html.kkAcilis main>*:not(svg.scene){visibility:hidden!important}';
  document.head.appendChild(st);
  if (typeof gezOdak === 'function' && !gezOdak._ae) { const o = gezOdak; gezOdak = function (on) { const r = o.apply(this, arguments); aeDurum(); return r; }; gezOdak._ae = 1; }
  if (typeof gezCiz === 'function' && !gezCiz._ae) { const o = gezCiz; gezCiz = function () { const r = o.apply(this, arguments); aeDurum(); return r; }; gezCiz._ae = 1; }
  if (typeof kzTam === 'function' && !kzTam._ae) { const o = kzTam; kzTam = function () { const r = o.apply(this, arguments); aeBoy(); return r; }; kzTam._ae = 1; }
  window.addEventListener('resize', function () { if (document.body.classList.contains('kkEv')) aeBoy(); });
  if ('ResizeObserver' in window) {
    const ro = new ResizeObserver(function () { if (document.body.classList.contains('kkEv')) aeBoy(); });
    ['kkMini', 'kkSerit', 'tabs', 'kkGez'].forEach(function (id) { const e = document.getElementById(id); if (e) ro.observe(e); });
    const res = document.querySelector('main > .res'); if (res) ro.observe(res);
    const rk = new ResizeObserver(aeDiz); ['offsum', 'draidc', 'evt', 'olayv'].forEach(function (id) { const e = document.getElementById(id); if (e) rk.observe(e); });
  }
  // hız: sahnede gezinirken (sürükleme, iki parmak, süzülme) yürüyen köylüler ve duman durur, yalnız görüntü kayar
  const sv = document.querySelector('svg.scene');
  if (sv) {
    let t = 0; const dur = function () { clearTimeout(t); if (!sv.classList.contains('aeDur')) { sv.classList.add('aeDur'); try { sv.pauseAnimations(); } catch (e) { } } };
    const bas = function () { clearTimeout(t); t = setTimeout(function () { sv.classList.remove('aeDur'); try { sv.unpauseAnimations(); } catch (e) { } }, 700); };
    sv.addEventListener('pointerdown', dur, { passive: true }); sv.addEventListener('wheel', function () { dur(); bas(); }, { passive: true });
    ['pointerup', 'pointercancel'].forEach(function (e) { window.addEventListener(e, bas, { passive: true }); });
  }
  setInterval(aeDurum, 1000);
  aeDurum();
  // 17.102: Erdal açılıştaki tam ekran + dokununca arayüz özelliğini iptal etti; arayüz baştan görünür
}
