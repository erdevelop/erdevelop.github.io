/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* erdevelop · site geneli service worker
   Strateji: sayfalar her zaman önce ağdan alınır (güncel kalır), ağ yoksa son kaydedilen kopya açılır.
   Değişmeyen kütüphaneler (CDN, yazı tipleri) önbellekten verilir. Büyük dosyalar ve kendi service worker'ı olan klasörler önbelleğe alınmaz. */
const V = 'erdevelop-v4', PAGES = V + '-sayfa', LIBS = V + '-kutup';
const CORE = ['/', '/css/portal.css', '/css/kabuk.css', '/js/portal.js', '/js/site.js', '/js/harita.json', '/dil.js?v=2', '/araclar/', '/muhendislik/', '/ogren/', '/tarayici-oyunlari/', '/Tools.html', '/404.html', '/favicon.svg', '/kesif/tema.css', '/kesif/tema.js',
  '/kesif/ruzgar.html', '/kesif/cam.html', '/kesif/kar.html', '/kesif/profil.html', '/kesif/genlesme.html', '/kesif/yogusma.html', '/kesif/ucw.html', '/kesif/ral.html', '/kesif/gunes.html',
  '/derin-mavi.html', '/derin-mavi/3d/sahne3d.js', '/derin-mavi/3d/uretec.js', '/derin-mavi/3d/yukleyici.js', '/derin-mavi/3d/addons/libs/meshopt_decoder.module.js', '/derin-mavi/3d/three.module.min.js', '/arac_kutusu.html', '/YakitHesapla.html', '/cam-agirlik.html', '/cephe-bolme.html'];
const SKIP = [/^\/oyunlar\//, /^\/erahub\//, /^\/_/, /\.(zip|mp4|webm|mov|pdf)$/i, /^\/araclar\/lib\/(reactos|v86\/ubuntu)\//, /\.(wasm|bin|zst)$/i];
/* sayfa ve kodlar her açılışta sunucuyla doğrulanır (değişmediyse kısa bir 304 yanıtı gelir); böylece yeni sürüm hemen görünür */
const FRESH = /(\/|\.(html?|js|css|json|txt|xml))$/i;
const LIB_HOSTS = ['www.gstatic.com', 'cdnjs.cloudflare.com', 'cdn.jsdelivr.net', 'unpkg.com', 'fonts.googleapis.com', 'fonts.gstatic.com'];
const MAX = 3e6;
self.addEventListener('install', e => { e.waitUntil(caches.open(PAGES).then(c => Promise.allSettled(CORE.map(u => c.add(u)))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => !k.startsWith(V)).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
/* Derin Mavi'nin 3D modelleri (birkaç MB) çevrimdışı oynanabilsin diye sınırın üstünde de saklanır */
const small = (r, yol) => { const n = +r.headers.get('content-length'); return r.ok && (!n || n < (/^\/derin-mavi\/3d\//.test(yol || '') ? 9e6 : MAX)); };
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin === location.origin) {
    if (SKIP.some(x => x.test(u.pathname))) return;
    /* Küçük Krallık resimleri (yüzlerce): kayıtlı kopya hemen verilir, yenisi arkada alınır; değişen resim bir sonraki açılışta görünür */
    if (/^\/kucuk-krallik\/.+\.webp$/i.test(u.pathname)) {
      const getir = () => fetch(r).then(res => { if (small(res, u.pathname) && res.type === 'basic') { const cp = res.clone(); caches.open(PAGES).then(c => c.put(r, cp)); } return res; });
      e.respondWith(caches.match(r).then(m => { if (m) { e.waitUntil(getir().catch(() => { })); return m; } return getir().catch(() => new Promise(ok => setTimeout(ok, 400)).then(getir)); }));
      return;
    }
    const al = () => r.mode === 'navigate' ? fetch(r.url, { cache: 'no-cache', credentials: 'same-origin' }) : FRESH.test(u.pathname) ? fetch(r, { cache: 'no-cache' }) : fetch(r);
    /* zayıf bağlantıda tek bir istek düşebilir; önbellekte kopyası olmayan bir betik gelmezse oyun yarım açılıyordu: bir kez daha denenir */
    const net = al().catch(() => new Promise(ok => setTimeout(ok, 400)).then(al));
    /* sonunda / olmayan klasör adresi (/araclar, /erahub): sunucu / olan adrese yönlendirir. Yönlendirme izlenmiş bir yanıt sayfa geçişinde
       verilemez (tarayıcı sayfayı açmaz); onun yerine tarayıcıya yeni adres söylenir, göreli yollar da böylece doğru kalır */
    const gecis = r.mode === 'navigate', yonlendir = res => gecis && res && res.redirected ? Response.redirect(res.url, 302) : res;
    e.respondWith(net.then(res => { if (gecis && res.redirected) return yonlendir(res); if (small(res, u.pathname) && res.type === 'basic') { const cp = res.clone(); caches.open(PAGES).then(c => c.put(r, cp)); } return res; })
      .catch(() => caches.match(r, { ignoreSearch: gecis }).then(async m => {
        if (m) return yonlendir(m);
        if (!gecis) return Response.error();
        const klasor = !/(\/|\.\w+)$/.test(u.pathname) && u.pathname + '/';
        return klasor && await caches.match(klasor) ? Response.redirect(klasor + u.search, 302) : caches.match('/');
      })));
    return;
  }
  if (/\/@ffmpeg\/core@/.test(u.pathname)) return; /* ses/video motoru (32 MB) sayfanın kendi önbelleğinde tutulur, burada ikinci kez saklanmaz */
  if (LIB_HOSTS.includes(u.hostname)) {
    /* yalnızca sağlam (200) kopyalar saklanır; bozuk ya da durumu görünmeyen (opaque) yanıt saklanmaz, böylece bir kez başarısız olan kütüphane kalıcı bozulmaz */
    e.respondWith(caches.match(r).then(m => m && m.ok ? m : fetch(r).then(res => { if (res.ok && res.type === 'cors') { const cp = res.clone(); caches.open(LIBS).then(c => c.put(r, cp)); } return res; }).catch(() => m || Response.error())));
  }
});

/* bildirimler (İngilizce Kulübü kelime bildirimi): sunucudan gelen mesajı gösterir, dokununca ilgili sayfayı açar */
self.addEventListener('push', e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) { d = { title: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'erdevelop', { body: d.body || '', icon: d.icon || '/icon-192.png', badge: d.icon || '/icon-192.png', tag: d.tag || 'erdevelop', renotify: true, data: { url: d.url || '/' } }));
});
self.addEventListener('notificationclick', e => {
  if (!(e.notification.data && e.notification.data.url)) return; /* adresi olmayan (Kozmos) bildirimleri aşağıdaki işleyici açar */
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || '/', location.origin).href, page = url.split(/[?#]/)[0];
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(ws => {
    const w = ws.find(c => c.url.split(/[?#]/)[0] === page);
    if (w && 'navigate' in w) return w.navigate(url).then(c => (c || w).focus()).catch(() => clients.openWindow(url));
    return clients.openWindow(url);
  }));
});
/* Kozmos bildirimine dokununca açık sekmeyi öne getir, yoksa oyunu aç (adresi olan bildirimleri yukarıdaki işleyici açar) */
self.addEventListener('notificationclick', e => {
  if (e.notification.data && e.notification.data.url) return;
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => { const k = cs.find(c => /kozmos/.test(c.url)) || cs[0]; return k ? k.focus() : self.clients.openWindow('/kozmos.html'); }));
});
