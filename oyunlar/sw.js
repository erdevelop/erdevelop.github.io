/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Oyun Bahçesi — Service Worker (offline oynanabilirlik)
   Sürüm değişince eski önbellek silinir. Uygulama kabuğu + oyunlar + three.js önbelleğe alınır. */
const VERSION = 'ob-v109';
const CORE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './assets/styles.css',
  './assets/config.js',
  './assets/fx.js',
  './assets/store.js',
  './assets/auth.js',
  './assets/daily.js',
  './assets/seri.js',
  './assets/progress.js',
  './assets/dil.js','./assets/profil.js','./assets/ozgun.js','./assets/meydan.js','./assets/nasil.js',
  './assets/app.js',
  './assets/favicon.svg',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './games/_engine.js',
  './games/sudoku.js','./games/gunluk-kelime.js','./games/blok.js','./games/solitaire.js','./games/mayin.js','./games/g2048.js','./games/nonogram.js','./games/balon.js','./games/renksirala.js','./assets/masa.js','./assets/parti.js','./assets/ikili.js','./assets/tekrar.js','./assets/coklu.js','./assets/retro.js','./games/tavla.js','./games/okey.js','./games/okey101.js','./games/batak.js','./games/king.js','./games/tombala.js','./games/mangala.js','./games/dokuztas.js','./games/amiral.js','./games/kelimemasasi.js','./games/neonyol.js','./games/tugla.js','./games/dusen.js','./games/renklitop.js','./games/bombaci.js','./games/pisti.js','./games/dama.js','./games/satranc.js','./games/kelimeavi.js','./games/kakuro.js','./games/boru.js','./games/hafiza.js','./games/kelimeturet.js','./games/birislem.js','./games/milyoner.js','./games/bilardo.js','./games/hokey.js','./games/kelimeoyunu.js','./games/domino.js','./games/mucevher.js','./games/tektas.js','./games/yildiz.js','./games/kopruler.js','./games/bestebir.js','./games/kutuitme.js','./games/kanatcirp.js','./games/kaydirma.js','./games/tasesleme.js','./games/freecell.js','./games/tabu.js','./games/sayiavi.js','./games/cizbil.js','./games/bilgiyarisi.js','./games/casuskim.js','./games/benkimim.js','./games/vampirkoylu.js','./games/isimsehir.js','./games/cengel.js','./games/adamasmaca.js','./games/bayrak.js','./games/ilbulmaca.js','./games/ulkebulmaca.js','./games/renkkart.js','./games/zar.js','./games/reversi.js','./games/dorttas.js','./games/yilan.js','./games/hayalet.js','./games/karsiya.js','./games/goktasi.js','./games/istila.js','./games/kizma.js'
];

self.addEventListener('install', e=>{
  e.waitUntil(caches.open(VERSION).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate', e=>{
  e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch', e=>{
  const req=e.request; if(req.method!=='GET') return;
  const url=new URL(req.url);
  // Gezinme isteği → önce ağ, olmazsa önbellekteki index
  if(req.mode==='navigate'){
    e.respondWith(fetch(req).catch(()=>caches.match('./index.html')));
    return;
  }
  // Aynı origin → önbellekteki kopya hemen verilir, arkada ağdan tazelenir (güncellemeler bir sonraki açılışta gelir).
  // Yalnızca sağlam (200) yanıtlar saklanır.
  // Kod ve veri dosyaları (js, css, json, txt) → önce ağ (3 sn sınır), olmazsa önbellek: güncellemeler ilk açılışta gelir, çevrimdışı da çalışır.
  if(url.origin===location.origin && /\.(js|css|json|txt|webmanifest)$/.test(url.pathname)){
    e.respondWith(new Promise(coz=>{
      let bitti=false; const yedek=()=>caches.match(req).then(hit=>{ if(!bitti){ bitti=true; coz(hit||fetch(req)); } });
      const zm=setTimeout(yedek,3000);
      fetch(req,{cache:'no-cache'}).then(res=>{ clearTimeout(zm); if(res.ok){ const copy=res.clone(); caches.open(VERSION).then(c=>c.put(req,copy)); } if(!bitti){ bitti=true; coz(res); } }).catch(()=>{ clearTimeout(zm); yedek(); });
    }));
    return;
  }
  if(url.origin===location.origin){
    e.respondWith(caches.match(req).then(hit=>{
      const net=fetch(req).then(res=>{ if(res.ok){ const copy=res.clone(); caches.open(VERSION).then(c=>c.put(req,copy)); } return res; });
      if(hit){ e.waitUntil(net.catch(()=>{})); return hit; }
      return net.catch(()=>hit);
    }));
    return;
  }
  // Çapraz origin (three.js, Google Fonts) → sürümlü kütüphaneler; önbellekte sağlam kopya varsa o, yoksa ağ (yalnızca sağlam yanıt saklanır)
  e.respondWith(caches.match(req).then(hit=> (hit && hit.ok) ? hit : fetch(req).then(res=>{
    if(res.ok && res.type==='cors'){ const copy=res.clone(); caches.open(VERSION).then(c=>c.put(req,copy)); }
    return res;
  }).catch(()=>hit || Response.error())));
});
