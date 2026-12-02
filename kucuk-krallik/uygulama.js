/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Uygulama olarak kurulum (PWA)
   · Site geneli /sw.js kaydedilir: sayfa ve kodlar her açılışta ağdan tazelenir, ağ yoksa son kopya açılır.
   · Oyunun tüm dosyaları (betikler, komutan portreleri, ikonlar) bir kez ısıtılır ki internet zayıfken de açılsın.
   · Ayarlar'da "Uygulama" kartı: Android/Chrome'da tarayıcının kurulum penceresi, iPhone'da Paylaş → Ana Ekrana Ekle anlatımı.
   · Oyunun ikinci gününden itibaren, kurulu değilse bir kez küçük bir öneri şeridi çıkar (kapatılınca bir daha gelmez).
   Ana oyun betiğinden ÖNCE yüklenir; yalnızca tanımlar içerir. uygInit icerikInit içinden çağrılır. */

const UYG = { olay: null, kurulu: false, ios: false };
function uygKuruluMu() {
  try { return matchMedia('(display-mode: standalone), (display-mode: fullscreen), (display-mode: minimal-ui)').matches || navigator.standalone === true; } catch (e) { return false; }
}
function uygIosMu() { return /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }
// tarayıcı kurulum penceresi sunuyor mu, ya da elle anlatabiliyor muyuz
function uygKurulabilir() { return !UYG.kurulu && (!!UYG.olay || UYG.ios); }

function uygAnlat() {
  const ios = UYG.ios, crios = /CriOS|FxiOS|EdgiOS/.test(navigator.userAgent);
  const adim = ios
    ? (crios
      ? kkL('Adres çubuğundaki <b>Paylaş</b> düğmesine (kare ve yukarı ok) dokun, sonra <b>Ana Ekrana Ekle</b>’yi seç.', 'Tap the <b>Share</b> button in the address bar (square with an arrow), then choose <b>Add to Home Screen</b>.')
      : kkL('Safari’nin altındaki <b>Paylaş</b> düğmesine (kare ve yukarı ok) dokun, listeyi biraz kaydır ve <b>Ana Ekrana Ekle</b>’yi seç.', 'Tap the <b>Share</b> button at the bottom of Safari (square with an arrow), scroll the list a little and choose <b>Add to Home Screen</b>.'))
    : kkL('Tarayıcının menüsünü (⋮) aç ve <b>Uygulamayı yükle</b> ya da <b>Ana ekrana ekle</b>’yi seç.', 'Open the browser menu (⋮) and choose <b>Install app</b> or <b>Add to home screen</b>.');
  kkMAc('📲 ' + kkL('Ana ekrana ekle', 'Add to home screen'),
    '<p>' + adim + '</p><p class="eff">' + kkL('Küçük Krallık ana ekranda kendi ikonuyla durur, tam ekran açılır ve internet zayıfken de yüklenir. İlerlemen aynı kalır.', 'Little Kingdom gets its own icon on your home screen, opens full screen and loads even on a weak connection. Your progress stays the same.') + '</p>' +
    '<div class="btns" style="justify-content:flex-end"><button data-mx="1">' + kkL('Tamam', 'OK') + '</button></div>');
}
function uygKur() {
  if (UYG.olay) {
    const o = UYG.olay; UYG.olay = null;
    try {
      o.prompt();
      (o.userChoice || Promise.resolve(null)).then(function (r) { if (r && r.outcome === 'accepted') { UYG.kurulu = true; } uygRender(); }, function () { uygRender(); });
    } catch (e) { uygAnlat(); }
    return;
  }
  uygAnlat();
}

function uygKartHtml() {
  if (UYG.kurulu) return '<div class="kch" style="justify-content:space-between"><span>📲 ' + kkL('Uygulama olarak açık', 'Running as an app') + '</span></div><p class="eff" style="margin:4px 0 0">' + kkL('Ana ekrandaki ikondan girebilirsin.', 'Open it from the icon on your home screen.') + '</p>';
  return '<div class="kch" style="justify-content:space-between"><span>📲 ' + kkL('Uygulama olarak kur', 'Install as an app') + '</span><span class="btns"><button class="sm" id="uygBtn">' + kkL('Ana ekrana ekle', 'Add to home screen') + '</button></span></div>' +
    '<p class="eff" style="margin:4px 0 0">' + kkL('Kendi ikonu olur, tam ekran ve daha hızlı açılır.', 'Gets its own icon, opens full screen and faster.') + '</p>';
}
function uygRender() {
  const k = $('uygKart'); if (k) { const h = uygKartHtml(); if (k._h !== h) { k._h = h; k.innerHTML = h; } }
  const b = $('uygBar'); if (b) b.classList.toggle('hide', !uygBarGoster());
}

// öneri şeridi: oyunun ikinci gününden itibaren, kurulu değilse, kapatılmadıysa
function uygBarGoster() {
  if (typeof kAyar === 'undefined' || !uygKurulabilir() || kAyar.uygKapat) return false;
  const g = typeof dayNo === 'function' ? dayNo() : 0;
  if (!kAyar.uygG1) { kAyar.uygG1 = g; try { kSak(); } catch (e) { } }
  return g > kAyar.uygG1;
}
function uygBarKur() {
  if ($('uygBar')) return;
  const yer = $('kkHedef') || document.querySelector('main > svg.scene'); if (!yer) return;
  const d = document.createElement('div'); d.id = 'uygBar'; d.className = 'hide';
  d.innerHTML = '<span class="ui">📲</span><span class="um"><b>' + kkL('Ana ekrana ekle', 'Add to home screen') + '</b><small>' + kkL('Krallığına tek dokunuşla dön', 'Back to your kingdom in one tap') + '</small></span><button class="sm" data-u="kur">' + kkL('Ekle', 'Add') + '</button><button class="mini" data-u="x" aria-label="' + kkL('Kapat', 'Close') + '">✕</button>';
  yer.parentNode.insertBefore(d, yer.nextSibling);
  d.addEventListener('click', function (e) {
    const b = e.target.closest('button'); if (!b) return; e.stopPropagation();
    if (b.dataset.u === 'kur') uygKur();
    else { kAyar.uygKapat = 1; try { kSak(); } catch (x) { } toast(kkL('Ayarlar’dan istediğin zaman ekleyebilirsin', 'You can add it any time from Settings')); }
    uygRender();
  });
}

// oyunun dosyalarını service worker üzerinden bir kez çek: SW her yanıtı kendi önbelleğine yazar
function uygIsit() {
  const L = ['/GameKingdom10.html', '/kucuk-krallik.webmanifest', '/kucuk-krallik/ikon-192.png', '/kucuk-krallik/ikon-512.png', '/favicon.svg'];
  Array.prototype.forEach.call(document.scripts, function (s) { if (s.src) { try { const u = new URL(s.src, location.href); if (u.origin === location.origin) L.push(u.pathname + u.search); } catch (e) { } } });
  if (typeof KOMK_RESIM !== 'undefined') Object.keys(KOMK_RESIM).forEach(function (id) { L.push('/kucuk-krallik/komutan/' + id + '.webp'); });
  const anahtar = L.join('|').length + ':' + L.filter(function (u) { return u.indexOf('?v=') > 0; }).join(',');
  if (kAyar.uygIsi === anahtar) return;
  let i = 0, hata = 0;
  (function sonraki() {
    if (i >= L.length) { if (!hata) { kAyar.uygIsi = anahtar; try { kSak(); } catch (e) { } } return; }
    fetch(L[i++], { credentials: 'same-origin' }).then(function (r) { if (!r.ok) hata++; }, function () { hata++; }).then(function () { setTimeout(sonraki, 60); });
  })();
}
function uygSw() {
  if (!('serviceWorker' in navigator) || location.protocol !== 'https:') return;
  navigator.serviceWorker.register('/sw.js').then(function () { return navigator.serviceWorker.ready; }).then(function () {
    const isit = function () { setTimeout(function () { try { uygIsit(); } catch (e) { } }, 6000); };
    if (navigator.serviceWorker.controller) isit();
    else navigator.serviceWorker.addEventListener('controllerchange', isit, { once: true });
  }).catch(function () { });
}

function uygInit() {
  UYG.kurulu = uygKuruluMu(); UYG.ios = uygIosMu();
  const st = document.createElement('style');
  st.textContent = '#uygBar{display:flex;align-items:center;gap:10px;margin:8px 0;padding:8px 10px;border-radius:12px;background:var(--card);border:1px solid var(--line)}#uygBar.hide{display:none}#uygBar .ui{font-size:22px}#uygBar .um{flex:1;min-width:0}#uygBar .um b{display:block;font-size:14px}#uygBar .um small{color:var(--mute);font-size:12.5px}#uygBar .mini{box-shadow:none}';
  document.head.appendChild(st);
  // Ayarlar: görünüm kartının hemen altına
  const ay = $('ayarc');
  if (ay && !$('uygKart')) { const a = document.createElement('article'); a.className = 'card'; a.id = 'uygKart'; ay.parentNode.insertBefore(a, ay.nextSibling); a.addEventListener('click', function (e) { if (e.target.closest('#uygBtn')) uygKur(); }); }
  addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); UYG.olay = e; uygRender(); });
  addEventListener('appinstalled', function () { UYG.kurulu = true; UYG.olay = null; uygRender(); try { toast('📲 ' + kkL('Küçük Krallık ana ekrana eklendi', 'Little Kingdom was added to your home screen')); } catch (e) { } });
  uygBarKur(); uygRender();
  setInterval(function () { try { uygRender(); } catch (e) { } }, 5000);
  if (document.readyState === 'complete') uygSw(); else addEventListener('load', uygSw);
}
