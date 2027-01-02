/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* erdevelop · tüm sayfalarda ortak: site geneli arama (Ctrl+K ya da /) ve cihazlar arası senkron
   Sayfaya eklemek için: <script src="/js/site.js" defer></script> */
(function () {
  'use strict';
  if (window.__erSite) return; window.__erSite = 1;
  const yol = location.pathname, D = document;
  const KONSOL = /\/araclar\/konsol\.html$/.test(yol), TOOLS = /\/Tools\.html$/i.test(yol);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const TRM = { ı: 'i', i: 'i', ş: 's', ğ: 'g', ü: 'u', ö: 'o', ç: 'c', â: 'a', î: 'i', û: 'u', é: 'e', è: 'e', ê: 'e', à: 'a', ä: 'a', ß: 'ss' };
  const norm = s => String(s || '').toLocaleLowerCase('tr').replace(/[ışğüöçâîûéèêàäß]/g, c => TRM[c]).normalize('NFD').replace(/[̀-ͯ]/g, '');
  const en = (D.documentElement.lang || '').startsWith('en');

  /* ---------------- sayı kutuları: virgülü ondalık say ----------------
     type="number" kutular virgülü sessizce yutar ("1,5" → 15). Klavyeden ya da yapıştırarak gelen virgülü noktaya çevirir;
     böylece telefonda Türkçe klavyenin "," tuşu da doğru çalışır. Metin kutuları (hesapla/ sayfaları) zaten ikisini de okur. */
  (function () {
    const sayiMi = t => t && t.tagName === 'INPUT' && t.type === 'number';
    const koy = s => { try { D.execCommand('insertText', false, s); } catch (e) { } };
    D.addEventListener('beforeinput', e => { if (sayiMi(e.target) && e.data === ',') { e.preventDefault(); koy('.'); } }, true);
    D.addEventListener('keydown', e => { if (sayiMi(e.target) && e.key === ',' && !e.ctrlKey && !e.metaKey) { e.preventDefault(); koy('.'); } }, true);
    D.addEventListener('paste', e => {
      if (!sayiMi(e.target)) return; let s = (e.clipboardData && e.clipboardData.getData('text') || '').trim().replace(/\s/g, '');
      if (!/,/.test(s)) return;
      s = s.indexOf('.') > -1 ? (s.lastIndexOf(',') > s.lastIndexOf('.') ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '')) : s.replace(',', '.');
      e.preventDefault(); koy(s);
    }, true);
  })();

  /* ---------------- hata raporu: sayfadaki JavaScript hataları yönetim panelinde görünür ----------------
     Kişisel veri gönderilmez: sayfa yolu, hata metni, tarayıcı türü, ekran boyutu ve dil. Sayfa başına en fazla 3 rapor;
     veritabanı kuralı tüm site için 3 saniyede bir raporla sınırlar. Kozmos kendi raporunu gönderdiği için atlanır. */
  (function () {
    if (/^(localhost|127\.|\[::1\])/.test(location.hostname) || location.protocol === 'file:' || navigator.webdriver || /^\/kozmos/.test(yol)) return;
    let n = 0, nk = 0, icinde = false; const gor = {};
    const GUR = /^Script error\.?$|ResizeObserver loop|Failed to fetch|NetworkError|Load failed|AbortError|The operation was aborted|NotAllowedError|QuotaExceeded|ChunkLoadError|Non-Error promise rejection/i;
    function rap(m, src, satir, tur) {
      m = String(m || '').slice(0, 480); src = String(src || '');
      if (!m || GUR.test(m) || (tur ? nk >= 3 : n >= 3) || /-extension:\/\/|^webkit-masked-url/.test(src) || (src && !src.startsWith(location.origin) && !src.startsWith('/'))) return;
      const k = m + '|' + src + '|' + satir; if (gor[k]) return; gor[k] = 1; if (tur) nk++; else n++;
      const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8), b = {};
      b['hata/' + id] = { m, p: yol.slice(0, 200), s: (src.replace(location.origin, '') + (satir ? ':' + satir : '')).slice(0, 200), t: { '.sv': 'timestamp' }, u: navigator.userAgent.slice(0, 160), e: (innerWidth + 'x' + innerHeight).slice(0, 20), d: (D.documentElement.lang || '').slice(0, 5) };
      if (tur) b['hata/' + id].k = tur;
      b.hataS = { '.sv': 'timestamp' };
      try { fetch('https://mesaj1-fc2c5-default-rtdb.firebaseio.com/site.json', { method: 'PATCH', body: JSON.stringify(b), keepalive: true }).catch(() => { }); } catch (e) { }
    }
    addEventListener('error', e => { if (e.target && e.target !== window) return; rap(e.message, e.filename, e.lineno); });
    // console.error / console.warn: yalnızca sitenin kendi dosyalarından gelenler (dış kütüphane ve reklam iletileri atlanır)
    ['error', 'warn'].forEach(ad => {
      const asil = console[ad]; if (typeof asil !== 'function') return;
      console[ad] = function () {
        try {
          if (!icinde) {
            icinde = true;
            const yigin = String(new Error().stack || '').split('\n').slice(2), kaynak = (yigin.map(x => (x.match(/(https?:\/\/[^\s)]+?):(\d+):\d+/) || [])).find(x => x[1] && !/\/js\/site\.js/.test(x[1])) || []);
            if (kaynak[1] && kaynak[1].startsWith(location.origin)) {
              const metin = Array.from(arguments).map(x => x instanceof Error ? x.message : typeof x === 'object' ? (() => { try { return JSON.stringify(x).slice(0, 200); } catch (e) { return String(x); } })() : String(x)).join(' ');
              rap((ad === 'error' ? 'console.error: ' : 'console.warn: ') + metin, kaynak[1], +kaynak[2] || 0, ad === 'error' ? 'c' : 'w');
            }
            icinde = false;
          }
        } catch (e) { icinde = false; }
        return asil.apply(this, arguments);
      };
    });
    addEventListener('unhandledrejection', e => { const r = e.reason; rap('Promise: ' + (r && (r.message || r)), r && r.stack ? (String(r.stack).match(/https?:\/\/[^\s)]+/) || [''])[0].replace(/:\d+:\d+$/, '') : location.href, 0); });
  })();

  /* sayfa → grup haritası (tek sefer yüklenir) */
  let haritaP = null;
  const harita = () => haritaP || (haritaP = fetch('/js/harita.json').then(r => r.ok ? r.json() : null).catch(() => null));

  /* ---------------- son kullanılanlar: açılan araç ve oyunlar bu tarayıcıda hatırlanır (erdevelop-son) ----------------
     Ana sayfadaki "Kaldığın yerden devam et" satırı bunu okur (js/portal.js). Eğitimlerin ilerlemesi ayrı tutulur (erdevelop-egitim-ozet). */
  (function () {
    if (D.documentElement.hasAttribute('data-portal') || window.top !== window || /[?&]gom=1/.test(location.search)) return;
    let s = yol.replace(/^\//, '').replace(/(^|\/)index\.html$/, '$1'); try { s = decodeURIComponent(s); } catch (e) { }
    harita().then(h => {
      if (!h) return;
      const kok = s.split('/').slice(0, 2).join('/') + '/', f = h.s[s] ? s : h.s[kok] ? kok : null;
      if (!f || !h.g[h.s[f]] || h.g[h.s[f]].k === 'ogren') return;
      try { let L = JSON.parse(localStorage.getItem('erdevelop-son') || '[]'); if (!Array.isArray(L)) L = [];
        localStorage.setItem('erdevelop-son', JSON.stringify([[f, Date.now()]].concat(L.filter(x => x && x[0] !== f)).slice(0, 12))); } catch (e) { }
    });
  })();

  /* ---------------- kabuk: yol çubuğu ve "benzer araçlar" (araç, eğitim, rehber sayfaları) ----------------
     Görünüm /css/kabuk.css; sayfa → grup haritası /js/harita.json (.github/indeks/kategoriler.mjs üretir).
     Portal sayfaları (data-portal), oyunlar ve gömülü (iframe, ?gom=1) açılışlar atlanır. */
  (function () {
    const H = D.documentElement;
    if (H.hasAttribute('data-portal') || window.top !== window || /[?&]gom=1/.test(location.search)) return;
    const bar = D.querySelector('.topbar'), basB = !bar && D.querySelector('body > header .back') ? D.querySelector('body > header') : null;
    if (!bar && !basB) return;
    /* tam ekran uygulamalar (kod editörü, zihin haritası, DXF…): sayfa kaymıyorsa yerleşimi bozmamak için ekleme yapma */
    try { if (/hidden|clip/.test(getComputedStyle(D.body).overflowY) || /hidden|clip/.test(getComputedStyle(H).overflowY)) return; } catch (e) { }
    if (/^\/(Code|MindMap2?|Planla|Opti|Profil|dxf|cephe-bolme)\.html$|^\/(web_analiz|web_goruntuleme|oyunlar|ozelaraclar)\//.test(yol)) return;
    if (!D.querySelector('link[href*="kabuk.css"]')) { const l = D.createElement('link'); l.rel = 'stylesheet'; l.href = '/css/kabuk.css'; D.head.appendChild(l); }
    const br = bar && bar.querySelector('.brand'); if (br && /^\s*erdevelop_?\s*$/i.test(br.textContent)) br.innerHTML = '<span>er</span>develop';
    const ing = () => window.erDil ? window.erDil.lang === 'en' : en;
    let sayfa = yol.replace(/^\//, '').replace(/(^|\/)index\.html$/, '$1'); try { sayfa = decodeURIComponent(sayfa); } catch (e) { }
    const ON = [[/^hesapla\//, 'calc'], [/^komutlar\//, 'cad']];
    const SABIT = [[/^egitimler\//, ['Eğitimler', 'Courses'], '/egitimler/'], [/^rehber\/dil-kulupleri\//, ['Dil kulüpleri', 'Language clubs'], '/rehber/dil-kulupleri/'], [/^rehber\//, ['Rehberler', 'Guides'], '/rehber/'],
      [/^(mikro-dunya|micro-world)\//, ['Mikro Dünya', 'Micro World'], '/mikro-dunya/'], [/^yapay-zeka\//, ['Yapay zekâ', 'AI'], '/yapay-zeka/'], [/^Tools\.html$/, ['Tüm araçlar', 'All tools'], '/Tools.html', 'araclar']];
    harita().then(h => {
      if (!h) return;
      const kok = sayfa.split('/').slice(0, 2).join('/') + '/';
      let gid = h.s[sayfa] || h.s[kok] || null; if (!gid) { const o = ON.find(x => x[0].test(sayfa)); if (o) gid = o[1]; }
      const g = gid && h.g[gid], sb = !g && SABIT.find(x => x[0].test(sayfa));
      const yolEl = D.createElement('div'); yolEl.id = 'er-yol';
      const kutu = D.createElement('section'); kutu.id = 'er-benzer';
      const p = [['/', ['Ana sayfa', 'Home']]];
      if (g) { const k = h.k[g.k]; p.push([k.u, k.t]); if (g.u !== k.u) p.push([g.u, g.t]); }
      else if (sb) { const k = h.k[sb[3] || 'ogren']; p.push([k.u, k.t]); p.push([sb[2], sb[1]]); }
      const burasi = '/' + sayfa;
      /* favoriler: yol çubuğundaki yıldız sayfayı bu tarayıcıda saklar (erdevelop-fav); ana sayfadaki "Favorilerin" satırı bunu okur (js/portal.js) */
      const favAd = h.s[sayfa] ? sayfa : h.s[kok] ? kok : null;
      const favOku = () => { try { const L = JSON.parse(localStorage.getItem('erdevelop-fav') || '[]'); return Array.isArray(L) ? L.filter(x => x && x[0]) : []; } catch (e) { return []; } };
      yolEl.addEventListener('click', e => {
        if (!e.target.closest || !e.target.closest('#er-fav')) return;
        const L = favOku(), var_ = L.some(x => x[0] === favAd);
        try { localStorage.setItem('erdevelop-fav', JSON.stringify(var_ ? L.filter(x => x[0] !== favAd) : [[favAd, Date.now()]].concat(L).slice(0, 24))); } catch (x) { return; }
        ciz(); const d = D.getElementById('er-fav'); if (d) d.focus();
      });
      /* arama motorları için yol bilgisi (BreadcrumbList); sayfa kendi verisini taşıyorsa eklenmez */
      try {
        if (p.length > 1 && ![...D.querySelectorAll('script[type="application/ld+json"]')].some(x => /BreadcrumbList/.test(x.textContent))) {
          const KOK = 'https://erdevelop.com', i = en ? 1 : 0, L = p.map(x => [x[0], x[1][i]]);
          if (!p.some(x => x[0] === burasi)) { const b1 = D.querySelector('h1'); L.push([location.pathname, ((b1 && b1.textContent) || D.title || '').replace(/\s+/g, ' ').trim().slice(0, 110)]); }
          const j = D.createElement('script'); j.type = 'application/ld+json';
          j.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: L.filter(x => x[1]).map((x, n) => ({ '@type': 'ListItem', position: n + 1, name: x[1], item: KOK + x[0] })) });
          D.head.appendChild(j);
        }
      } catch (e) { }
      const ciz = () => {
        const E = ing(), L = t => esc(t[E ? 1 : 0]);
        const fv = favAd && favOku().some(x => x[0] === favAd);
        yolEl.innerHTML = '<div><ol>' + p.map(x => x[0] === burasi ? '<li aria-current="page">' + L(x[1]) + '</li>' : '<li><a href="' + x[0] + '">' + L(x[1]) + '</a></li>').join('') + '</ol>'
          + (favAd ? '<button type="button" id="er-fav" aria-pressed="' + (fv ? 'true' : 'false') + '" title="' + (fv ? (E ? 'Remove from favourites' : 'Favorilerden çıkar') : (E ? 'Add to favourites: shown on the home page' : 'Favorilere ekle: ana sayfada görünür')) + '">' + (fv ? '★' : '☆') + ' <span>' + (fv ? (E ? 'Favourite' : 'Favorilerde') : (E ? 'Favourite' : 'Favori')) + '</span></button>' : '')
          + '<nav aria-label="' + (E ? 'Sections' : 'Bölümler') + '">' + Object.keys(h.k).map(id => '<a href="' + h.k[id].u + '">' + L(h.k[id].t) + '</a>').join('') + '</nav></div>';
        let ic = '';
        const liste = g ? (h.o[gid] || []) : [];
        if (liste.length > 1) {
          const i = liste.findIndex(x => x[0] === sayfa || x[0] === kok), sira = [];
          for (let j = 1; j < liste.length && sira.length < 6; j++) { const x = liste[((i < 0 ? 0 : i) + j) % liste.length]; if (x[0] !== sayfa && x[0] !== kok) sira.push(x); }
          const ogr = g.k === 'ogren';
          ic = '<h2>' + (E ? (ogr ? 'More like this' : 'Similar tools') : (ogr ? 'Benzer içerikler' : 'Benzer araçlar')) + '<a href="' + g.u + '">' + L(g.t) + ' →</a></h2>'
            + '<div class="er-b">' + sira.map(x => '<a href="/' + esc(x[0]) + '">' + esc(x[E ? 2 : 1]) + '</a>').join('') + '</div>';
        }
        kutu.innerHTML = ic + '<div class="er-k">' + Object.keys(h.k).map(id => '<a href="' + h.k[id].u + '">' + L(h.k[id].t) + '</a>').join('') + '<a href="/Tools.html">' + (E ? 'All tools' : 'Tüm araçlar') + '</a></div>'
          + (D.getElementById('p-alt') ? '' : '<p class="er-y"><a href="/hakkinda.html">' + (E ? 'About' : 'Hakkında') + '</a> · <a href="/hakkinda.html#iletisim">' + (E ? 'Contact' : 'İletişim') + '</a> · <a href="#geri-bildirim">' + (E ? 'Feedback' : 'Geri bildirim') + '</a> · <a href="/gizlilik.html">' + (E ? 'Privacy' : 'Gizlilik') + '</a> · <a href="/kullanim.html">' + (E ? 'Terms of use' : 'Kullanım şartları') + '</a></p>');
      };
      ciz();
      (bar || basB).insertAdjacentElement('afterend', yolEl);
      const alt = [...D.querySelectorAll('body > footer, body > .wrap > footer, footer')].pop(), ana = D.querySelector('main');
      if (alt) alt.insertAdjacentElement('beforebegin', kutu); else if (ana) ana.insertAdjacentElement('afterend', kutu); else D.body.appendChild(kutu);
      if (window.erDil && window.erDil.on) window.erDil.on(ciz);
    }).catch(() => { });
  })();

  /* ---------------- geri bildirim: "#geri-bildirim" bağlantıları küçük bir form açar ----------------
     İleti hata raporlarıyla aynı yere yazılır (site/hata, k: 'g') ve yönetim panelinin Hatalar sekmesinde "Geri bildirim" olarak görünür.
     Gönderilenler: yazılan ileti, (yazıldıysa) e-posta, sayfa yolu, tarayıcı türü, ekran boyutu ve dil. Sayfa başına en fazla 3 ileti. */
  (function () {
    let dlg = null, sayi = 0;
    const T = (a, b) => ((window.erDil ? window.erDil.lang === 'en' : en) ? b : a);
    const yolla = b => fetch('https://mesaj1-fc2c5-default-rtdb.firebaseio.com/site.json', { method: 'PATCH', body: JSON.stringify(b) }).then(r => r.ok).catch(() => false);
    function ac() {
      if (dlg) dlg.remove();
      dlg = D.createElement('dialog'); dlg.id = 'er-gb';
      dlg.innerHTML = '<style>#er-gb{border:1px solid var(--line,#dde4f1);border-radius:16px;padding:0;width:min(440px,calc(100vw - 24px));background:var(--panel,var(--card,#fff));color:var(--fg,var(--ink,#0c1533));font:500 14.5px/1.45 "Plus Jakarta Sans","Segoe UI",system-ui,sans-serif;box-shadow:0 20px 60px rgba(0,0,0,.3)}#er-gb::backdrop{background:rgba(8,12,24,.55)}#er-gb form{display:grid;gap:10px;padding:18px}#er-gb h2{margin:0;font:800 18px/1.2 inherit;font-family:inherit;display:flex;justify-content:space-between;align-items:center;text-transform:none;letter-spacing:0;color:inherit}#er-gb label{display:grid;gap:4px;font-weight:600;font-size:13px}#er-gb select,#er-gb textarea,#er-gb input{font:500 16px/1.4 inherit;font-family:inherit;padding:10px 12px;border-radius:10px;border:1px solid var(--line,#cfd8e6);background:var(--bg,#fff);color:inherit;width:100%;box-sizing:border-box}#er-gb textarea{min-height:120px;resize:vertical}#er-gb small{color:var(--muted,#74838f);font-weight:500;font-size:12px}#er-gb .gbd{display:flex;gap:8px;justify-content:flex-end;align-items:center}#er-gb .gbd span{margin-right:auto;font-size:13px}#er-gb button{font:700 14px/1 inherit;font-family:inherit;padding:11px 16px;border-radius:10px;border:1px solid var(--line,#cfd8e6);background:transparent;color:inherit;cursor:pointer}#er-gb button.gbg{background:var(--accent,var(--acc,#2563eb));border-color:transparent;color:#fff}#er-gb button:disabled{opacity:.55;cursor:default}#er-gb .gbx{border:0;padding:6px 8px;font-size:16px}</style>'
        + '<form method="dialog"><h2>' + T('Geri bildirim', 'Feedback') + '<button type="button" class="gbx" aria-label="' + T('Kapat', 'Close') + '">✕</button></h2>'
        + '<label>' + T('Konu', 'Topic') + '<select name="tur"><option value="Hata">' + T('Bir hata buldum', 'I found a bug') + '</option><option value="Öneri">' + T('Önerim var', 'I have a suggestion') + '</option><option value="İstek">' + T('Yeni araç ya da oyun isteği', 'Request a new tool or game') + '</option><option value="Diğer">' + T('Diğer', 'Other') + '</option></select></label>'
        + '<label>' + T('İletin', 'Your message') + '<textarea name="ileti" maxlength="380" required placeholder="' + T('Ne oldu ya da ne olsun istersin?', 'What happened, or what would you like to see?') + '"></textarea></label>'
        + '<label>' + T('E-posta (isteğe bağlı, yanıt istersen)', 'Email (optional, if you want a reply)') + '<input name="eposta" type="email" maxlength="60" autocomplete="email"></label>'
        + '<small>' + T('İletinle birlikte bu sayfanın adresi, tarayıcı türü ve ekran boyutu gönderilir.', 'The address of this page, your browser type and screen size are sent with your message.') + '</small>'
        + '<div class="gbd"><span role="status"></span><button type="button" class="gbk">' + T('Vazgeç', 'Cancel') + '</button><button type="submit" class="gbg">' + T('Gönder', 'Send') + '</button></div></form>';
      D.body.appendChild(dlg);
      const f = dlg.querySelector('form'), durum = dlg.querySelector('[role=status]'), gon = dlg.querySelector('.gbg');
      const kapat = () => { const d = dlg; dlg = null; if (d) { try { d.close(); } catch (e) { } d.remove(); } };
      dlg.querySelector('.gbx').onclick = kapat; dlg.querySelector('.gbk').onclick = kapat;
      dlg.addEventListener('click', e => { if (e.target === dlg) kapat(); });
      dlg.addEventListener('close', kapat);
      f.addEventListener('submit', async e => {
        e.preventDefault();
        const ileti = f.ileti.value.replace(/\s+/g, ' ').trim(), ep = f.eposta.value.trim(), tur = f.tur.value;
        if (ileti.length < 5) { durum.textContent = T('Birkaç kelime yazar mısın?', 'Please write a few words.'); f.ileti.focus(); return; }
        if (sayi >= 3) { durum.textContent = T('Çok sayıda ileti gönderildi, sonra yine dene.', 'Too many messages, please try later.'); return; }
        gon.disabled = true; durum.textContent = T('Gönderiliyor…', 'Sending…');
        const kur = () => { const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8), b = {};
          b['hata/' + id] = { m: ('[' + tur + '] ' + ileti + (ep ? ' · ' + ep : '')).slice(0, 480), p: (yol + location.search).slice(0, 200), t: { '.sv': 'timestamp' }, u: navigator.userAgent.slice(0, 160), e: (innerWidth + 'x' + innerHeight).slice(0, 20), d: (D.documentElement.lang || '').slice(0, 5), k: 'g' };
          b.hataS = { '.sv': 'timestamp' }; return b; };
        let ok = await yolla(kur());
        for (let i = 0; i < 2 && !ok; i++) { await new Promise(r => setTimeout(r, 3300)); ok = await yolla(kur()); }   /* veritabanı 3 saniyede bir kayda izin verir */
        if (!dlg) return;
        if (ok) { sayi++; f.innerHTML = '<h2>' + T('Teşekkürler!', 'Thank you!') + '</h2><p style="margin:0">' + T('İletin ulaştı. Okuyup değerlendireceğim.', 'Your message arrived. I will read it.') + '</p><div class="gbd"><button type="button" class="gbg">' + T('Kapat', 'Close') + '</button></div>'; const k = f.querySelector('.gbg'); k.onclick = kapat; k.focus(); }
        else { gon.disabled = false; durum.innerHTML = T('Gönderilemedi. Tekrar dene ya da ', 'Could not send. Try again or ') + '<a href="/hakkinda.html#iletisim">' + T('e-posta yaz', 'write an email') + '</a>.'; }
      });
      if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
      f.ileti.focus();
    }
    D.addEventListener('click', e => {
      const a = e.target && e.target.closest && e.target.closest('a[href$="#geri-bildirim"],[data-geri-bildirim]');
      if (!a) return; e.preventDefault(); ac();
    });
    window.erGeriBildirim = ac;
  })();

  /* ---------------- reklam alanları (AdSense onayından sonra açılır) ----------------
     Şu an KAPALI: acik=false iken sayfalara hiçbir şey eklenmez, yer de ayrılmaz.
     Açmak için: AdSense'te reklam birimi oluştur, numarasını (data-ad-slot) aşağıdaki yuva alanlarına yaz, acik=true yap.
     Yerler: "alt" = içeriğin bittiği yer (benzer araçlar kutusunun üstü; portal sayfalarında alt bilgiden önce),
             "ust" = yalnızca yazı sayfaları (rehber, eğitim) için başlık altı. Hesap kutularının üstüne ve oyunlara reklam konmaz. */
  const REKLAM = { acik: false, yayinci: 'ca-pub-4775308844679394', yuva: { alt: '', ust: '' } };
  (function () {
    if (!REKLAM.acik || window.top !== window || /[?&]gom=1/.test(location.search) || /^\/(ozelaraclar|oyunlar)\//.test(yol) || /^\/(ingilizce|fransizca|almanca|Planla|mutfak|minik-mutfak|bul-boya)\.html$|^\/araclar\/konsol\.html$|^\/muzik\/minik-orkestra\.html$|^\/organizma\/profil\/|^\/egitimler\/panom\//.test(yol)) return; /* uygulama, kulüp ve hesap sayfalarına reklam yok */
    const portal = D.documentElement.hasAttribute('data-portal'), bar = D.querySelector('.topbar') || D.querySelector('body > header .back');
    if (!portal && !bar) return; /* oyunlar ve tam ekran sayfalar */
    try { if (/hidden|clip/.test(getComputedStyle(D.body).overflowY)) return; } catch (e) { }
    const st = D.createElement('style');
    st.textContent = '.er-rk{max-width:1160px;margin:28px auto;padding:0 16px;text-align:center;min-height:120px}.er-rk small{display:block;font:500 11px/1.4 system-ui,sans-serif;letter-spacing:.5px;text-transform:uppercase;opacity:.55;margin-bottom:6px}@media print{.er-rk{display:none}}';
    D.head.appendChild(st);
    const birim = slot => { const d = D.createElement('div'); d.className = 'er-rk';
      d.innerHTML = '<small>' + (en ? 'Advertisement' : 'Reklam') + '</small><ins class="adsbygoogle" style="display:block" data-ad-client="' + REKLAM.yayinci + '" data-ad-slot="' + slot + '" data-ad-format="auto" data-full-width-responsive="true"></ins>'; return d; };
    const goster = () => { try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) { } };
    const kur = () => {
      if (REKLAM.yuva.alt) { const hedef = D.getElementById('er-benzer') || D.getElementById('p-alt') || [...D.querySelectorAll('footer')].pop(); if (hedef) { hedef.insertAdjacentElement('beforebegin', birim(REKLAM.yuva.alt)); goster(); } }
      if (REKLAM.yuva.ust && /^\/(rehber|egitimler)\/.+/.test(yol)) { const b = D.querySelector('main h1, header.head'); const yer = b && (b.closest('header') || b); if (yer) { yer.insertAdjacentElement('afterend', birim(REKLAM.yuva.ust)); goster(); } }
    };
    addEventListener('load', () => setTimeout(kur, 600));
  })();

  /* ---------------- arama ---------------- */
  let veri = null, yen = null, dlg = null, sec = 0, son = [], tur = '';
  const getir = async u => { const r = await fetch(u, { cache: 'no-cache' }); if (!r.ok) throw new Error(r.status); return r.json(); };
  const yukle = () => veri || (veri = getir('/arama.json').then(d => d.s.map(x => Object.assign(x, { _t: norm(x.t), _a: norm(x.a), _k: norm(x.k), _d: norm(x.d), _c: norm(x.c) }))).catch(e => { veri = null; throw e; }));
  const yeniler = () => yen || (yen = getir('/yenilikler.json').then(d => d.s).catch(() => []));
  function puan1(x, w) {
    if (x._t === w) return 120; if (x._t.startsWith(w)) return 70;
    if (new RegExp('(^|[^a-z0-9])' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).test(x._t)) return 50; if (x._t.includes(w)) return 35;
    if (x._a.includes(w)) return 25; if (x._k.includes(w)) return 18; if (x._c.includes(w)) return 14; if (x._d.includes(w)) return 8; return 0;
  }
  function puan(x, kel) {
    let p = 0;
    for (const w of kel) {
      /* Türkçe ünsüz yumuşaması ve ekler için: "kulüp" → "kulübü", "kitap" → "kitabı" */
      let b = puan1(x, w); if (!b && w.length >= 4) b = puan1(x, w.slice(0, -1)) * .8;
      if (!b) return 0; p += b;
    }
    if (yol === x.u || yol === x.u + 'index.html') p -= 30;
    return p;
  }
  /* eşleşen parçaları <mark> ile göster (Türkçe karakterler normalize edilerek) */
  function isaretle(t, kel) {
    t = String(t || ''); if (!kel.length) return esc(t);
    let n = '', ix = []; for (let i = 0; i < t.length; i++) { const c = norm(t[i]); n += c; for (let j = 0; j < c.length; j++) ix.push(i); }
    const m = new Array(t.length).fill(false);
    for (let w of kel) { if (n.indexOf(w) < 0 && w.length >= 4) w = w.slice(0, -1); let p = n.indexOf(w); while (p >= 0) { for (let j = p; j < p + w.length; j++) m[ix[j]] = true; p = n.indexOf(w, p + w.length); } }
    let h = '', ac = false; for (let i = 0; i < t.length; i++) { if (m[i] !== ac) { h += m[i] ? '<mark>' : '</mark>'; ac = m[i]; } h += esc(t[i]); } return h + (ac ? '</mark>' : '');
  }
  function stil() {
    if (D.getElementById('er-ara-css')) return;
    const s = D.createElement('style'); s.id = 'er-ara-css';
    s.textContent = `
#er-ara{position:fixed;inset:0;z-index:2147483600;background:rgba(5,8,14,.55);backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px);display:flex;justify-content:center;align-items:flex-start;padding:min(12vh,90px) 12px 12px;font:15px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
#er-ara[hidden]{display:none}
#er-ara .bx{width:min(680px,100%);max-height:min(76vh,640px);display:flex;flex-direction:column;background:#121826;color:#e8ecf3;border:1px solid rgba(255,255,255,.14);border-radius:14px;box-shadow:0 24px 70px rgba(0,0,0,.5);overflow:hidden}
html[data-mode=light] #er-ara .bx{background:#fff;color:#1a2233;border-color:rgba(0,0,0,.12)}
#er-ara .hd{display:flex;align-items:center;gap:10px;padding:12px 14px;border-bottom:1px solid rgba(127,127,127,.22)}
#er-ara .hd svg{flex:0 0 auto;opacity:.6}
#er-ara input{flex:1;min-width:0;background:none;border:0;outline:0;color:inherit;font:inherit;font-size:17px}
#er-ara kbd{font:11px ui-monospace,monospace;border:1px solid rgba(127,127,127,.4);border-radius:4px;padding:1px 5px;opacity:.7}
#er-ara .x{background:none;border:0;color:inherit;font-size:20px;cursor:pointer;opacity:.6;padding:0 4px}
#er-ara .ch{display:flex;gap:6px;padding:8px 14px;overflow-x:auto;border-bottom:1px solid rgba(127,127,127,.15);scrollbar-width:none}
#er-ara .ch button{flex:0 0 auto;font:12px system-ui,sans-serif;padding:4px 10px;border-radius:999px;border:1px solid rgba(127,127,127,.35);background:none;color:inherit;cursor:pointer;opacity:.8}
#er-ara .ch button.on{background:#4f8cff;border-color:#4f8cff;color:#fff;opacity:1}
#er-ara ul{list-style:none;margin:0;padding:6px;overflow-y:auto}
#er-ara li a{display:flex;gap:10px;align-items:flex-start;padding:9px 10px;border-radius:9px;color:inherit;text-decoration:none}
#er-ara li a.on,#er-ara li a:hover{background:rgba(79,140,255,.16)}
#er-ara li .c{flex:0 0 auto;font:600 10.5px ui-monospace,monospace;text-transform:uppercase;letter-spacing:.4px;padding:3px 6px;border-radius:5px;background:rgba(127,127,127,.16);margin-top:2px;min-width:62px;text-align:center}
#er-ara li .y{flex:1;min-width:0}
#er-ara li b{display:block;font-weight:600}
#er-ara li small{display:block;opacity:.7;font-size:12.5px;overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
#er-ara mark{background:rgba(255,200,60,.35);color:inherit;border-radius:2px}
#er-ara .bs{padding:8px 14px 4px;font:600 11px ui-monospace,monospace;text-transform:uppercase;letter-spacing:.6px;opacity:.6}
#er-ara .ft{display:flex;gap:14px;flex-wrap:wrap;justify-content:space-between;padding:8px 14px;border-top:1px solid rgba(127,127,127,.18);font-size:12px;opacity:.75}
#er-ara .ft a{color:inherit}
#er-ara .bos{padding:22px 16px;opacity:.75;text-align:center}
.er-ara-btn{cursor:pointer}
@media (max-width:560px){#er-ara{padding:8px}#er-ara .bx{max-height:calc(100vh - 16px)}#er-ara .kb{display:none}}`;
    D.head.appendChild(s);
  }
  const KAT = ['Tümü', 'Hesaplama', 'Cephe', 'Araç', 'Bilim', 'Eğitim', 'Rehber', 'Terim', 'Yapay zekâ', 'Dil', 'Müzik', 'Komutlar', 'Oyun'];
  function kur() {
    if (dlg) return dlg; stil();
    dlg = D.createElement('div'); dlg.id = 'er-ara'; dlg.hidden = true; dlg.setAttribute('role', 'dialog'); dlg.setAttribute('aria-modal', 'true'); dlg.setAttribute('aria-label', 'Sitede ara');
    dlg.innerHTML = `<div class="bx"><div class="hd"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
      <input type="search" id="er-ara-q" placeholder="${en ? 'Search tools, courses, games…' : 'Araç, eğitim, oyun ara…'}" autocomplete="off" spellcheck="false" enterkeyhint="go" aria-controls="er-ara-l"><kbd class="kb">Esc</kbd><button class="x" type="button" aria-label="Kapat">×</button></div>
      <div class="ch">${KAT.map((k, i) => `<button type="button" data-k="${i ? k : ''}"${i ? '' : ' class="on"'}>${k}</button>`).join('')}</div>
      <ul id="er-ara-l" role="listbox"></ul>
      <div class="ft"><span class="kb">↑↓ seç · Enter aç · Ctrl+K</span><span><a href="/yenilikler.html">Yenilikler</a> · <a href="/Tools.html">Tüm araçlar</a> · <a href="/feed.xml">RSS</a></span></div></div>`;
    D.body.appendChild(dlg);
    const q = dlg.querySelector('input');
    dlg.addEventListener('mousedown', e => { if (e.target === dlg) kapat(); });
    dlg.querySelector('.x').onclick = kapat;
    dlg.querySelectorAll('.ch button').forEach(b => b.onclick = () => { tur = b.dataset.k; dlg.querySelectorAll('.ch button').forEach(x => x.classList.toggle('on', x === b)); ara(); q.focus(); });
    q.addEventListener('input', () => { sec = 0; ara(); });
    q.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const n = son.length; if (n) { sec = (sec + (e.key === 'ArrowDown' ? 1 : -1) + n) % n; isaret(); } }
      else if (e.key === 'Enter') { e.preventDefault(); const a = dlg.querySelectorAll('li a')[sec]; if (a) git(a.getAttribute('href'), e.ctrlKey || e.metaKey); }
      else if (e.key === 'Escape') { e.preventDefault(); kapat(); }
    });
    return dlg;
  }
  const git = (u, yeni) => { if (yeni) window.open(u, '_blank'); else { kapat(); location.href = u; } };
  function isaret() { const L = dlg.querySelectorAll('li a'); L.forEach((a, i) => a.classList.toggle('on', i === sec)); const a = L[sec]; if (a) a.scrollIntoView({ block: 'nearest' }); }
  const satir = (x, kel) => `<li><a href="${esc(x.u)}" role="option"><span class="c">${esc(x.c)}</span><span class="y"><b>${isaretle(x.t, kel)}</b>${x.d ? `<small>${esc(x.d)}</small>` : ''}</span></a></li>`;
  async function ara() {
    const ul = dlg.querySelector('ul'), ham = dlg.querySelector('input').value, kel = norm(ham).split(/[^a-z0-9+#.]+/).filter(Boolean);
    let L;
    try { L = await yukle(); } catch (e) { ul.innerHTML = `<li class="bos">Arama dizini yüklenemedi. İnternet bağlantını kontrol et.</li>`; son = []; return; }
    if (dlg.querySelector('input').value !== ham) return;
    if (!kel.length) {
      const Y = (await yeniler()).slice(0, 7), k = tur ? L.filter(x => x.c === tur).slice(0, 40) : [];
      son = tur ? k : Y;
      ul.innerHTML = tur ? `<li class="bs">${esc(tur)} · ${L.filter(x => x.c === tur).length}</li>` + k.map(x => satir(x, [])).join('')
        : (Y.length ? `<li class="bs">Son eklenenler</li>` + Y.map(y => `<li><a href="${esc(y.u)}"><span class="c">${y.d.slice(8, 10)}.${y.d.slice(5, 7)}</span><span class="y"><b>${esc(y.t)}</b></span></a></li>`).join('') + `<li><a href="/yenilikler.html"><span class="c">→</span><span class="y"><b>Tüm yenilikler</b></span></a></li>` : '<li class="bos">Aramak için yaz.</li>');
      if (!tur && Y.length) son = Y.concat([{}]);
      sec = 0; isaret(); return;
    }
    son = L.filter(x => !tur || x.c === tur).map(x => [puan(x, kel), x]).filter(a => a[0] > 0).sort((a, b) => b[0] - a[0]).slice(0, 40).map(a => a[1]);
    ul.innerHTML = son.length ? son.map(x => satir(x, kel)).join('') : `<li class="bos">“${esc(ham)}” için sonuç yok.${tur ? ' Kategori filtresini kaldırmayı dene.' : ''}</li>`;
    if (sec >= son.length) sec = 0; isaret();
  }
  let onceki = null;
  function ac(q) {
    kur(); onceki = D.activeElement; dlg.hidden = false; D.documentElement.style.overflow = 'hidden';
    const i = dlg.querySelector('input'); i.focus();
    /* yazarak gelen metin (ana sayfa kutusu) seçili kalmasın: seçiliyse sonraki harf ilkini siler; imleç sona */
    if (q != null) { i.value = q; const n = i.value.length; try { i.setSelectionRange(n, n); } catch (e) { } } else i.select();
    sec = 0; ara();
  }
  function kapat() { if (!dlg || dlg.hidden) return; dlg.hidden = true; D.documentElement.style.overflow = ''; try { onceki && onceki.focus && onceki.focus(); } catch (e) { } }
  window.erArama = { ac, kapat };

  D.addEventListener('keydown', e => {
    if (dlg && !dlg.hidden) { if (e.key === 'Escape') { e.preventDefault(); kapat(); } return; }
    if (KONSOL) return;   /* Konsol'da klavye öykünücülere ve kabuğa ait */
    const t = e.target, alan = t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable);
    if ((e.key === 'k' || e.key === 'K') && (e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey) { if (TOOLS) return; e.preventDefault(); ac(); return; }
    if (e.key === '/' && !alan && !e.ctrlKey && !e.metaKey && !e.altKey && !TOOLS) { e.preventDefault(); ac(); }
  }, true);

  /* üst çubuğa arama düğmesi */
  function dugme() {
    if (D.querySelector('.er-ara-btn')) return;
    const mb = D.getElementById('modeBtn'), bar = D.querySelector('.topbar');
    if (!bar) return;
    /* dar ekranda üst çubuk taşmasın: yol bilgisi kısalır, düğmeler sığar */
    if (!D.getElementById('er-ust-css')) { const st = D.createElement('style'); st.id = 'er-ust-css'; st.textContent = '.topbar .crumb{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:0 1 auto}.topbar .brand{flex-shrink:0}.topbar .tb{flex-shrink:0}@media (max-width:420px){.topbar .wrap{gap:6px}.topbar .crumb{display:none}.topbar .tb{padding-left:7px;padding-right:7px}.topbar .brand~.sp~a.tb[href="./"],.topbar .brand~.sp~a.tb[href="/"],.topbar .brand~.sp~a.tb[href="../"]{display:none}}'; D.head.appendChild(st); }
    const b = D.createElement('button'); b.type = 'button';
    b.className = (mb ? mb.className : 'tb') + ' er-ara-btn'; b.title = 'Sitede ara (Ctrl+K)'; b.setAttribute('aria-label', 'Sitede ara');
    b.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" style="vertical-align:-2px"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';
    b.onclick = () => ac();
    if (mb && mb.parentNode && bar.contains(mb)) mb.parentNode.insertBefore(b, mb); else { const w = bar.querySelector('.top-actions') || bar.querySelector('.wrap') || bar; w.appendChild(b); }
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', dugme); else dugme();

  /* üst çubuk yine de sığmazsa (çok düğmeli eğitim sayfaları, dar telefon): düğmeler logonun altına iner, sayfa yana kaymaz */
  function sigdir() {
    const w = D.querySelector('.topbar .wrap'), bar = w && w.closest('.topbar');
    if (!w || !bar) return;
    if (!D.getElementById('er-dar-css')) { const st = D.createElement('style'); st.id = 'er-dar-css'; st.textContent = '.topbar.er-dar .wrap{flex-wrap:wrap;row-gap:0}.topbar.er-dar .sp{flex:1 0 100%;height:0}.topbar.er-dar .wrap>.tb{margin-top:8px}'; D.head.appendChild(st); }
    let bekle = 0;
    const olc = () => { bekle = 0; bar.classList.remove('er-dar'); if (w.scrollWidth > w.clientWidth + 1) bar.classList.add('er-dar'); };
    const sonra = () => { if (!bekle) bekle = requestAnimationFrame(olc); };
    olc();
    addEventListener('resize', sonra);
    addEventListener('load', sonra);
    if (D.fonts && D.fonts.ready) D.fonts.ready.then(sonra);
    if (window.MutationObserver) new MutationObserver(sonra).observe(w, { childList: true });
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', sigdir); else sigdir();

  /* ---------------- ana sayfa bağlantısı: sayfada yoksa üst çubuğa / geri okunun yanına ev düğmesi ---------------- */
  function anaDugme() {
    if (D.querySelector('.er-ana') || location.pathname === '/' || location.pathname === '/index.html' || window.top !== window) return;
    const anaMi = a => { try { const u = new URL(a.href, location.href); return u.origin === location.origin && (u.pathname === '/' || u.pathname === '/index.html') && !u.hash; } catch (e) { return false; } };
    if ([...D.querySelectorAll('a[href]')].some(x => !x.closest('#er-durum') && anaMi(x))) return;
    const ev = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-3px"><path d="M3 11.5 12 4l9 7.5"/><path d="M5.500 10v10h13V10"/><path d="M10 20v-6h4v6"/></svg>';
    const a = D.createElement('a'); a.href = '/'; a.title = 'erdevelop ana sayfa'; a.setAttribute('aria-label', 'erdevelop ana sayfa'); a.innerHTML = ev;
    const bar = D.querySelector('.topbar'), geri = D.querySelector('body > header .back, body > header .yuv');
    if (bar) { const ara = bar.querySelector('.er-ara-btn'), ornek = bar.querySelector('.icon-btn, .tb'); a.className = (ornek ? ornek.className.replace(/\s*er-ara-btn/, '') : 'tb') + ' er-ana'; a.style.cssText = 'display:inline-grid;place-items:center;text-decoration:none';
      if (ara && ara.parentNode) ara.parentNode.insertBefore(a, ara); else (bar.querySelector('.top-actions') || bar.querySelector('.wrap') || bar).appendChild(a); }
    else if (geri) { a.className = geri.className + ' er-ana'; a.style.cssText = 'display:inline-grid;place-items:center;text-decoration:none;margin-left:6px'; geri.parentNode.insertBefore(a, geri.nextSibling); }
  }
  const anaKur = () => setTimeout(anaDugme, 0);
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', anaKur); else anaKur();

  /* ---------------- eğitim ↔ araç bağlantıları (js/baglanti.js, .github/indeks/baglanti.mjs üretir) ---------------- */
  (function () {
    const m = yol.match(/^\/egitimler\/([a-z0-9-]+)\/(en\/)?(index\.html)?$/);
    const sade = yol.replace(/\/index\.html$/, '/');
    if (!m && (TOOLS || sade === '/' || /^\/egitimler\/$/.test(sade))) return;
    const ciz = () => {
      const B = window.ER_BAG; if (!B) return;
      let baslik, liste;
      if (m) {
        const x = B.e[m[1]]; if (!x || !x.length) return;
        baslik = en ? 'Tools for this topic' : 'Bu konunun araçları';
        const gor = new Set();
        liste = x.filter(a => { const k = en ? a[2] : a[1]; if (gor.has(k)) return false; gor.add(k); return true; })
          .map(a => ({ u: '/' + a[0], t: en ? a[2] : a[1] }));
      } else {
        const x = B.a[yol] || B.a[yol.replace(/\/$/, '/index.html')]; if (!x || !x.length) return;
        baslik = en ? 'Learn this topic' : 'Bu konuyu öğren';
        liste = x.slice(0, 6).map(a => ({ u: '/egitimler/' + a[0] + '/', t: en ? a[2] : a[1] }));
      }
      if (D.getElementById('er-bag')) return;
      const st = D.createElement('style');
      st.textContent = '#er-bag{margin:28px 0 8px;padding:14px 16px;border:1px solid var(--line,#d8dde3);border-radius:8px;background:var(--panel,transparent);font:400 14px/1.4 var(--f-body,system-ui,sans-serif)}'
        + '#er-bag h2{font:600 12px/1.3 var(--f-mono,ui-monospace,monospace);letter-spacing:.08em;text-transform:uppercase;color:var(--muted,#6b7280);margin:0 0 10px}'
        + '#er-bag div{display:flex;flex-wrap:wrap;gap:8px}'
        + '#er-bag a{display:inline-block;padding:6px 12px;border:1px solid var(--line,#d8dde3);border-radius:16px;color:var(--accent,#2563eb);text-decoration:none;font-weight:500}'
        + '#er-bag a:hover{border-color:var(--accent,#2563eb)}'
        + 'body>#er-bag{max-width:1040px;margin:28px auto 8px}';
      D.head.appendChild(st);
      const k = D.createElement('aside'); k.id = 'er-bag';
      k.innerHTML = '<h2>' + esc(baslik) + '</h2><div>' + liste.map(a => '<a href="' + esc(a.u) + '">' + esc(a.t) + ' →</a>').join('') + '</div>';
      const mn = D.querySelector('main');
      if (mn) mn.appendChild(k);
      else { const f = D.querySelector('body > footer') || D.querySelector('footer'); if (f) f.parentNode.insertBefore(k, f); else D.body.appendChild(k); }
    };
    const yukle = () => { if (window.ER_BAG) return ciz(); const sc = D.createElement('script'); sc.src = '/js/baglanti.js'; sc.onload = ciz; D.head.appendChild(sc); };
    if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', yukle); else yukle();
  })();

  /* ---------------- paylaş / davet ----------------
     window.erPaylas(o?) sayfayı paylaşır: telefonda sistemin paylaşım menüsü (WhatsApp, Mesajlar…), yoksa bağlantı panoya kopyalanır.
     Sayfa kendi paylaşım içeriğini window.erPaylasVeri = () => ({ baslik, metin, url }) ile verebilir (ör. oyun davet metni).
     Üst çubuğu olan sayfalarda aramanın yanına bir paylaş simgesi, oyun sayfalarında sol alt köşeye küçük bir "Paylaş" düğmesi eklenir.
     İstemeyen sayfa <html data-er-paylas="yok"> yazar; listede olmayan bir sayfa <html data-er-paylas> ile düğmeyi açar. */
  (function () {
    if (window.top !== window) return;
    const OYUN = /^\/(GameKingdom10|krallik-kartlari|organizma|yaratik|yuva|kabile|sehir|kozmos|derin-mavi|derin-mavi-3d|mutfak|minik-mutfak|bul-boya|simya|deney-lab|harf-firini|sera|bakkal|kopru|seri|3d)\.html$|^\/(tarayici-oyunlari|cocuk-oyunlari)\//i;
    const tx = (tr, e) => ((D.documentElement.lang || '').startsWith('en') ? e : tr);
    const ikon = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px"><path d="M12 3v12"/><path d="m7 8 5-5 5 5"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg>';
    function veri(o) {
      let v = {}; try { if (typeof window.erPaylasVeri === 'function') v = window.erPaylasVeri() || {}; } catch (e) { }
      v = Object.assign({}, v, o || {});
      const ad = (D.querySelector('meta[property="og:title"]') || {}).content || D.title.replace(/\s*[·|–-]\s*erdevelop.*$/i, '') || 'erdevelop';
      const url = v.url || (location.origin + location.pathname);
      return { baslik: v.baslik || ad, metin: v.metin || tx(ad + ' — erdevelop’da ücretsiz, hemen tarayıcıda aç:', ad + ' — free on erdevelop, opens right in your browser:'), url: url };
    }
    function bilgi(m) { try { if (window.erBilgi) return window.erBilgi.yaz('✓ ' + m, 'tamam'); } catch (e) { } try { if (typeof window.toast === 'function') return window.toast(m); } catch (e) { } }
    function elle(v) {
      // pano da yoksa: bağlantıyı seçili gösteren küçük pencere
      let w = D.getElementById('er-paylas-dlg'); if (w) w.remove();
      w = D.createElement('div'); w.id = 'er-paylas-dlg';
      w.innerHTML = '<div><b>' + esc(tx('Bağlantıyı kopyala', 'Copy the link')) + '</b><input readonly value="' + esc(v.metin + ' ' + v.url) + '"><button type="button">' + esc(tx('Kapat', 'Close')) + '</button></div>';
      w.onclick = e => { if (e.target === w || e.target.tagName === 'BUTTON') w.remove(); };
      D.body.appendChild(w); const i = w.querySelector('input'); i.focus(); i.select();
    }
    async function paylas(o) {
      const v = veri(o);
      if (navigator.share) {
        try { await navigator.share({ title: v.baslik, text: v.metin, url: v.url }); return 'paylasildi'; }
        catch (e) { if (e && e.name === 'AbortError') return 'iptal'; }
      }
      try { await navigator.clipboard.writeText(v.metin + ' ' + v.url); bilgi(tx('Davet bağlantısı kopyalandı — istediğin yere yapıştır.', 'Invite link copied — paste it anywhere.')); return 'kopyalandi'; }
      catch (e) { elle(v); return 'elle'; }
    }
    if (typeof window.erPaylas !== "function") window.erPaylas = paylas; /* kesif/paylas.js kendi sürümünü (dugme ile) kurmuşsa ezme */
    function stil() {
      if (D.getElementById('er-paylas-css')) return;
      const st = D.createElement('style'); st.id = 'er-paylas-css';
      st.textContent = '#er-paylas{position:fixed;left:12px;bottom:12px;z-index:9000;display:inline-flex;align-items:center;gap:5px;font:600 12px/1 system-ui,sans-serif;letter-spacing:.02em;padding:7px 10px;border-radius:8px;border:1px solid rgba(127,127,127,.45);background:rgba(20,24,32,.72);color:#fff;cursor:pointer;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}#er-paylas:hover{background:rgba(20,24,32,.9)}'
        + 'body.er-durumlu #er-paylas{bottom:30px}body.er-bilgili #er-paylas{bottom:48px}body.er-durumlu.er-bilgili #er-paylas{bottom:66px}#er-paylas{transition:bottom .25s ease,opacity .2s ease}@media print{#er-paylas,.er-paylas-btn{display:none!important}}'
        + '#er-paylas-dlg{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(0,0,0,.45)}#er-paylas-dlg>div{display:flex;flex-direction:column;gap:10px;width:min(420px,100%);padding:16px;border-radius:12px;background:#fff;color:#111;font:400 14px/1.4 system-ui,sans-serif}#er-paylas-dlg input{font:inherit;padding:8px;border:1px solid #ccc;border-radius:8px}#er-paylas-dlg button{align-self:flex-end;font:inherit;padding:6px 14px;border-radius:8px;border:1px solid #ccc;background:#f4f4f4;cursor:pointer}';
      D.head.appendChild(st);
    }
    function kur() {
      const h = D.documentElement, kapali = h.getAttribute('data-er-paylas') === 'yok';
      if (kapali || D.querySelector('.er-paylas-btn,#er-paylas')) return;
      const bar = D.querySelector('.topbar');
      if (bar) {
        const ara = bar.querySelector('.er-ara-btn'), mb = D.getElementById('modeBtn');
        const b = D.createElement('button'); b.type = 'button';
        b.className = (ara ? ara.className.replace(/\s*er-ara-btn/, '') : mb ? mb.className : 'tb') + ' er-paylas-btn';
        b.title = tx('Paylaş', 'Share'); b.setAttribute('aria-label', tx('Paylaş', 'Share')); b.innerHTML = ikon;
        b.onclick = () => paylas();
        if (ara && ara.parentNode) ara.parentNode.insertBefore(b, ara); else if (mb && mb.parentNode && bar.contains(mb)) mb.parentNode.insertBefore(b, mb); else (bar.querySelector('.top-actions') || bar.querySelector('.wrap') || bar).appendChild(b);
        return;
      }
      if (!(OYUN.test(location.pathname) || h.hasAttribute('data-er-paylas'))) return;
      stil();
      const b = D.createElement('button'); b.type = 'button'; b.id = 'er-paylas';
      b.title = tx('Arkadaşına gönder', 'Send to a friend'); b.setAttribute('aria-label', tx('Paylaş', 'Share'));
      b.innerHTML = ikon + '<span>' + esc(tx('Paylaş', 'Share')) + '</span>';
      b.onclick = () => paylas();
      D.body.appendChild(b);
      // dil düğmesi sol altta sabitse yanına geç
      const yerlestir = () => { const d = D.querySelector('[data-dil-btn]'); if (d && getComputedStyle(d).position === 'fixed') { const r = d.getBoundingClientRect(); if (r.width) { b.style.left = Math.round(r.right + 8) + 'px'; } } };
      yerlestir(); setTimeout(yerlestir, 600); setTimeout(yerlestir, 2000); addEventListener('resize', yerlestir);
      /* oyunun üstüne binmesin: altında oyun tahtası, kart ya da düğme varsa gizlenir (menüdeyken yine görünür) */
      const engel = () => {
        if (D.hidden) return;
        const r = b.getBoundingClientRect(); if (!r.width) return;
        const dolu = [[4, 4], [r.width - 4, 4], [r.width / 2, r.height / 2], [4, r.height - 4], [r.width - 4, r.height - 4]].some(n => {
          const e = D.elementsFromPoint(r.left + n[0], r.top + n[1]).find(x => x !== b && !b.contains(x)); if (!e) return false;
          return e.tagName === 'CANVAS' || e.tagName === 'IMG' || [...e.childNodes].some(q => q.nodeType === 3 && q.data.trim()) || !!e.closest('button,a,input,select,textarea,canvas,[role=button],[onclick],[data-i],[draggable=true]') || getComputedStyle(e).cursor === 'pointer' || getComputedStyle(e).cursor === 'grab';
        });
        b.style.opacity = dolu ? '0' : ''; b.style.pointerEvents = dolu ? 'none' : ''; b.tabIndex = dolu ? -1 : 0;
      };
      engel(); setInterval(engel, 400);
    }
    const bas = () => setTimeout(kur, 0);
    if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', bas); else bas();
  })();

  /* ---------------- durum çubuğu: fare konumu (sadece fareli cihazlarda) ---------------- */
  (function () {
    if (window.top !== window || !matchMedia('(hover:hover) and (pointer:fine)').matches || D.documentElement.hasAttribute('data-portal')) return; /* portal sayfalarında (ana sayfa, kategori sayfaları) durum çubuğu ve artı imleç yok */
    let kapali = false; try { kapali = localStorage.getItem('erdevelop-durum') === '0'; } catch (e) { }
    /* artı imleç (AutoCAD gibi): varsayılan açık; bağlantı, düğme ve yazı kutularında normal imleç kalır */
    let arti = true; try { arti = localStorage.getItem('erdevelop-arti') !== '0'; } catch (e) { }
    const artiUygula = () => { D.documentElement.classList.toggle('er-arti', arti); const b = bar && bar.querySelector('[data-arti]'); if (b) { b.classList.toggle('on', arti); b.title = arti ? t('Artı imleci kapat', 'Turn off crosshair cursor') : t('Artı imleci aç', 'Turn on crosshair cursor'); } };
    const st = D.createElement('style');
    st.textContent = '#er-durum{position:fixed;left:0;right:0;bottom:0;z-index:2147482000;height:22px;display:flex;align-items:center;gap:14px;padding:0 10px;font:500 11px/1 ui-monospace,SFMono-Regular,Consolas,monospace;letter-spacing:.02em;color:#c9d3e0;background:rgba(14,18,26,.82);border-top:1px solid rgba(127,127,127,.28);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);pointer-events:none;user-select:none;font-variant-numeric:tabular-nums}'
      + '#er-durum b{color:#fff;font-weight:600;display:inline-block;min-width:4ch}#er-durum .sp{flex:1}#er-durum .bo{opacity:.6}'
      + '#er-durum button{all:unset;pointer-events:auto;cursor:pointer;padding:0 4px;opacity:.6;font:inherit;color:inherit}#er-durum button:hover{opacity:1}'
      + '#er-durum-ac{all:unset;position:fixed;right:6px;bottom:6px;z-index:2147482000;cursor:pointer;font:600 10px/1 ui-monospace,Consolas,monospace;padding:4px 6px;border-radius:5px;color:#c9d3e0;background:rgba(14,18,26,.6);opacity:.45}#er-durum-ac:hover{opacity:1}'
      + 'html.er-arti,html.er-arti body{cursor:url("data:image/svg+xml,<svg xmlns=\'http://www.w3.org/2000/svg\' width=\'23\' height=\'23\'><g fill=\'none\' stroke-linecap=\'square\'><path d=\'M11.5 1.5v20M1.5 11.5h20M9 9h5v5H9z\' stroke=\'%23fff\' stroke-width=\'3\'/><path d=\'M11.5 1.5v8M11.5 13.5v8M1.5 11.5h8M13.5 11.5h8M9.5 9.5h4v4h-4z\' stroke=\'%23e0115f\' stroke-width=\'1\'/></g></svg>") 11 11, crosshair}'
      + ':where(html.er-arti) :where(a[href],button,select,summary,label[for],[role=button],[role=tab],[onclick],input[type=button],input[type=submit],input[type=checkbox],input[type=radio],input[type=range],input[type=color],input[type=file]){cursor:pointer}'
      + ':where(html.er-arti) :where(input:not([type]),input[type=text],input[type=search],input[type=number],input[type=email],input[type=url],input[type=password],input[type=tel],textarea,[contenteditable=""],[contenteditable=true]){cursor:text}'
      + '#er-durum button.on{opacity:1;color:#ff5c8a}'
      + 'body.er-durumlu [data-dil-btn][style*="position:fixed"]{bottom:30px!important}@media print{#er-durum,#er-durum-ac{display:none!important}}';
    let bar = null, ac = null, x = 0, y = 0, px = 0, py = 0, bekliyor = false;
    const t = (tr, e) => (D.documentElement.lang || '').startsWith('en') ? e : tr;
    function yaz() {
      bekliyor = false; if (!bar) return;
      bar.querySelector('[data-k=x]').textContent = x; bar.querySelector('[data-k=y]').textContent = y;
      bar.querySelector('[data-k=s]').textContent = px + ', ' + py;
      bar.querySelector('[data-k=l]').textContent = t('sayfa', 'page');
      bar.querySelector('[data-k=w]').textContent = innerWidth + '×' + innerHeight;
    }
    function goster() {
      if (ac) { ac.remove(); ac = null; }
      bar = D.createElement('div'); bar.id = 'er-durum'; bar.setAttribute('aria-hidden', 'true');
      bar.innerHTML = (location.pathname === '/' || location.pathname === '/index.html' ? '' : '<a href="/" style="pointer-events:auto;color:#fff;text-decoration:none;font-weight:600">⌂ erdevelop</a>') + '<span>x <b data-k="x">–</b></span><span>y <b data-k="y">–</b></span><span class="bo"><span data-k="l"></span> <span data-k="s">–</span></span><span class="sp"></span><span class="bo" data-k="w"></span><button type="button" data-arti>+</button><button type="button" data-kapat title="' + t('Durum çubuğunu gizle', 'Hide status bar') + '">×</button>';
      bar.querySelector('[data-arti]').onclick = () => { arti = !arti; try { localStorage.setItem('erdevelop-arti', arti ? '1' : '0'); } catch (e) { } artiUygula(); };
      bar.querySelector('[data-kapat]').onclick = () => { try { localStorage.setItem('erdevelop-durum', '0'); } catch (e) { } kapat(); };
      D.body.appendChild(bar); D.body.classList.add('er-durumlu'); yaz(); artiUygula();
    }
    function kapat() {
      if (bar) { bar.remove(); bar = null; } D.body.classList.remove('er-durumlu');
      ac = D.createElement('button'); ac.id = 'er-durum-ac'; ac.type = 'button'; ac.textContent = 'x,y'; ac.title = t('Durum çubuğunu göster', 'Show status bar');
      ac.onclick = () => { try { localStorage.removeItem('erdevelop-durum'); } catch (e) { } goster(); };
      D.body.appendChild(ac);
    }
    addEventListener('mousemove', e => { x = Math.round(e.clientX); y = Math.round(e.clientY); px = Math.round(e.pageX); py = Math.round(e.pageY); if (bar && !bekliyor) { bekliyor = true; requestAnimationFrame(yaz); } }, { passive: true });
    addEventListener('resize', () => { if (bar && !bekliyor) { bekliyor = true; requestAnimationFrame(yaz); } });
    const kur = () => { D.head.appendChild(st); kapali ? kapat() : goster(); artiUygula(); };
    if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', kur); else kur();
  })();

  /* ---------------- site istatistiği: anonim sayfa kaydı (Firestore, kimlik/IP yok) ----------------
     Her sayfa açılışında bir kayıt (ist_olay): sayfa, nereden gelindiği, cihaz türü, tarayıcı, sistem, dil, saat dilimi,
     ekran genişliği ve tarayıcıda tutulan rastgele ziyaretçi/oturum kodu. Sayfa görünür kaldıkça kalma süresi güncellenir.
     Hesabım > "bu tarayıcıyı sayma" (skipgc) açıksa hiçbir şey gönderilmez. Panel: /ozelaraclar/istatistik.html */
  (function () {
    if (!/^(www\.)?erdevelop\.com$|^erdevelop\.github\.io$/.test(location.hostname) || navigator.webdriver || /^\/ozelaraclar\/istatistik/.test(location.pathname)) return;
    try { if (localStorage.getItem('skipgc') === 't') return; } catch (e) { return; }
    if (!window.fetch || !window.crypto || !crypto.getRandomValues) return;
    const PRJ = 'oyun-bahcesi-62633', KEY = 'AIzaSyBtNow8j7AZQO2sWCiXb1WbOT261wJUGRU';
    const AD = `projects/${PRJ}/databases/(default)/documents/ist_olay/`;
    const URL_ = `https://firestore.googleapis.com/v1/projects/${PRJ}/databases/(default)/documents:commit?key=${KEY}`;
    const rid = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), x => 'abcdefghijklmnopqrstuvwxyz0123456789'[x % 36]).join('');
    let v = '', o = null, k = 1, yeni = false;
    try {
      v = localStorage.getItem('erdevelop-zid') || ''; if (!/^[a-z0-9]{12}$/.test(v)) { v = rid(12); localStorage.setItem('erdevelop-zid', v); yeni = true; }
      k = +localStorage.getItem('erdevelop-zk') || 0;
      o = JSON.parse(localStorage.getItem('erdevelop-zot') || 'null');
      if (!o || !o.id || Date.now() - o.son > 30 * 60 * 1000) { o = { id: rid(10), n: 0 }; k++; localStorage.setItem('erdevelop-zk', k); }
      o.n = (o.n || 0) + 1; o.son = Date.now(); localStorage.setItem('erdevelop-zot', JSON.stringify(o));
    } catch (e) { return; }
    const ua = navigator.userAgent, coarse = matchMedia('(pointer:coarse)').matches, sw = screen.width || innerWidth;
    const b = /Edg\//.test(ua) ? 'Edge' : /OPR\/|Opera/.test(ua) ? 'Opera' : /SamsungBrowser/.test(ua) ? 'Samsung' : /YaBrowser/.test(ua) ? 'Yandex' : /Firefox\/|FxiOS/.test(ua) ? 'Firefox' : /CriOS|Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : 'Diğer';
    const os = /Windows/.test(ua) ? 'Windows' : /Android/.test(ua) ? 'Android' : /iPhone|iPod/.test(ua) ? 'iOS' : /iPad/.test(ua) || (/Mac OS X/.test(ua) && navigator.maxTouchPoints > 1) ? 'iPadOS' : /Mac OS X/.test(ua) ? 'macOS' : /CrOS/.test(ua) ? 'ChromeOS' : /Linux/.test(ua) ? 'Linux' : 'Diğer';
    const d = coarse && Math.min(sw, screen.height || sw) < 600 ? 'telefon' : coarse ? 'tablet' : 'masaüstü';
    let r = ''; try { const q = new URLSearchParams(location.search); r = q.get('utm_source') || q.get('ref') || ''; if (!r && document.referrer) { const h = new URL(document.referrer).hostname; if (h !== location.hostname) r = h.replace(/^www\./, ''); } } catch (e) { }
    let p = location.pathname.replace(/\/index\.html$/, '/') || '/';
    const S = x => ({ stringValue: String(x == null ? '' : x).slice(0, 160) }), I = x => ({ integerValue: String(Math.max(0, Math.round(+x || 0))) });
    const id = rid(20);
    const yolla = (yazim, canli) => fetch(URL_, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ writes: [yazim] }), keepalive: !!canli }).then(x => x.ok);
    let tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { }
    let olustu = null, sn = 0, gonderilen = 0, gorunur = document.visibilityState === 'visible', bas = gorunur ? Date.now() : 0, zaman = 0;
    const sure = () => sn + (gorunur && bas ? (Date.now() - bas) / 1000 : 0);
    function olustur() {
      olustu = yolla({
        update: { name: AD + id, fields: { v: S(v), s: S(o.id), p: S(p), ti: S((document.title || '').trim()), r: S(r), d: S(d), b: S(b), os: S(os), l: S(navigator.language || ''), tz: S(tz), w: I(sw), k: I(k), n: I(o.n), yeni: { booleanValue: yeni }, sn: I(0) } },
        currentDocument: { exists: false }, updateTransforms: [{ fieldPath: 't', setToServerValue: 'REQUEST_TIME' }, { fieldPath: 'son', setToServerValue: 'REQUEST_TIME' }]
      }).catch(() => false);
      olustu.then(ok => { if (ok) planla(); });
    }
    function guncelle(canli) {
      const x = Math.min(21600, Math.round(sure())); if (!olustu || x - gonderilen < 3) return;
      olustu.then(ok => { if (!ok) return; gonderilen = x;
        yolla({ update: { name: AD + id, fields: { sn: I(x) } }, updateMask: { fieldPaths: ['sn'] }, currentDocument: { exists: true }, updateTransforms: [{ fieldPath: 'son', setToServerValue: 'REQUEST_TIME' }] }, canli).catch(() => { });
      });
    }
    /* görünürken 15 sn, 45 sn, sonra dakikada bir; 30 dk'dan sonra durur (ücretsiz kotayı korur) */
    function planla() { clearTimeout(zaman); if (!gorunur || sure() > 1800) return; const s = sure(); zaman = setTimeout(() => { guncelle(false); planla(); }, (s < 15 ? 15 - s : s < 45 ? 45 - s : 60) * 1000 + 200); }
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') { if (gorunur && bas) sn += (Date.now() - bas) / 1000; gorunur = false; bas = 0; clearTimeout(zaman); guncelle(true); }
      else { gorunur = true; bas = Date.now(); try { o.son = Date.now(); localStorage.setItem('erdevelop-zot', JSON.stringify(o)); } catch (e) { } planla(); }
    });
    addEventListener('pagehide', () => { if (gorunur && bas) { sn += (Date.now() - bas) / 1000; bas = Date.now(); } guncelle(true); });
    setTimeout(olustur, 600);
  })();

  /* ---------------- bağlantı: alttan bilgilendirme çubuğu ve Firebase girişine güvence ----------------
     · Giriş, kayıt, şifre sıfırlama, Google ile giriş ve çıkış her sayfada altta "ne yapılıyor / ne oldu" diye görünür;
       çubuğa dokununca son işlemlerin listesi açılır.
     · Bu işlemlere süre sınırı konur: bağlantı takılırsa sayfa sonsuza kadar beklemez, anlaşılır bir hata alır.
     · iPhone'da ana ekrana eklenen uygulamalarda IndexedDB ilk açılışta takılabiliyor (Firebase girişi hiç yanıt vermiyor);
       sayfa açılır açılmaz ikinci bir açılışla uyandırılır.
     · Sayfalar da kullanabilir: erBilgi.is('Kaydediliyor…') → kimlik; erBilgi.bitir(kimlik, 'Kaydedildi', 'ok'|'hata');
       erBilgi.yaz('Mesaj', 'bilgi'|'ok'|'hata'); erBilgi.hata(e) → okunur hata metni; erBilgi.sureli(promise, ms); erBilgi.ac() */
  (function () {
    if (window.erBilgi) return;
    const t = (tr, e) => (D.documentElement.lang || '').startsWith('en') ? e : tr;
    /* IndexedDB uyandırma */
    let idb = null;
    function uyandir() {
      if (idb) return idb;
      idb = new Promise(r => {
        if (!window.indexedDB) return r(false);
        let bitti = false; const son = x => { if (!bitti) { bitti = true; r(x); } };
        const ac = () => { try { const q = indexedDB.open('er-uyandir'); q.onsuccess = () => { try { q.result.close(); } catch (e) { } son(true); }; q.onerror = () => son(false); } catch (e) { son(false); } };
        ac(); setTimeout(() => { if (!bitti) ac(); }, 700); setTimeout(() => son(false), 3000);
      });
      return idb;
    }
    uyandir();
    const sureli = (p, ms, kod) => { let z; return Promise.race([p, new Promise((_, j) => { z = setTimeout(() => { const e = new Error(t('Sunucu yanıt vermedi; internet bağlantını kontrol edip tekrar dene.', 'The server did not answer; check your connection and try again.')); e.code = kod || 'auth/zaman-asimi'; j(e); }, ms); })]).finally(() => clearTimeout(z)); };
    function hata(e) {
      const c = String((e && e.code) || ''), m = String((e && e.message) || '');
      if (/zaman-asimi/.test(c)) return t('sunucu yanıt vermedi; internet bağlantını kontrol edip tekrar dene', 'the server did not answer; check your connection and try again');
      if (e && e.type === 'error' && !c) return t('servis yüklenemedi (internet ya da içerik engelleyici)', 'the service could not load (network or content blocker)');
      if (/network-request-failed/.test(c)) return t('internet bağlantısı yok ya da zayıf', 'no or weak internet connection');
      if (/wrong-password|invalid-credential|invalid-login/.test(c)) return t('e-posta veya şifre hatalı', 'wrong e-mail or password');
      if (/user-not-found/.test(c)) return t('bu e-postayla kayıtlı hesap yok', 'no account with this e-mail');
      if (/email-already/.test(c)) return t('bu e-posta zaten kayıtlı', 'this e-mail is already registered');
      if (/weak-password/.test(c)) return t('şifre çok zayıf (en az 6 karakter)', 'password too weak (at least 6 characters)');
      if (/invalid-email|missing-email/.test(c)) return t('geçersiz e-posta', 'invalid e-mail');
      if (/too-many-requests/.test(c)) return t('çok fazla deneme; biraz bekleyip tekrar dene', 'too many attempts; wait a bit and try again');
      if (/user-disabled/.test(c)) return t('bu hesap kapatılmış', 'this account is disabled');
      if (/popup-closed|cancelled-popup|user-cancelled/.test(c)) return t('giriş penceresi kapatıldı', 'the sign-in window was closed');
      if (/popup-blocked/.test(c)) return t('tarayıcı giriş penceresini engelledi', 'the browser blocked the sign-in window');
      if (/requests-from-referer|unauthorized-domain|api-key/.test(c + m)) return t('bu adresten girişe izin verilmiyor (Firebase ayarı)', 'sign-in is not allowed from this address (Firebase setting)');
      if (/permission-denied/.test(c)) return t('sunucu izin vermedi (veritabanı kuralı)', 'the server refused (database rule)');
      if (/unavailable/.test(c)) return t('sunucuya ulaşılamıyor', 'the server is unreachable');
      return c || m || t('bilinmeyen hata', 'unknown error');
    }
    /* çubuk ve geçmiş */
    const L = [], aktif = {}; let say = 0, gizle = 0, bar = null, pnl = null;
    const saat = x => { const d = new Date(x); return [d.getHours(), d.getMinutes(), d.getSeconds()].map(n => ('0' + n).slice(-2)).join(':'); };
    const ikon = tr => tr === 'ok' ? '✓' : tr === 'hata' ? '⚠️' : tr === 'ag' ? '📶' : 'ℹ️';
    function kur() {
      if (bar || !D.body) return;
      const st = D.createElement('style');
      st.textContent = '#er-bilgi{all:unset;box-sizing:border-box;position:fixed;left:0;right:0;bottom:0;z-index:2147482100;display:flex;align-items:center;gap:8px;min-height:30px;padding:5px 12px calc(5px + env(safe-area-inset-bottom,0px));background:rgba(22,24,30,.95);color:#eef1f6;font:600 13px/1.3 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;border-top:1px solid rgba(255,255,255,.16);cursor:pointer;transform:translateY(110%);transition:transform .25s ease}'
        + '#er-bilgi.on{transform:none}#er-bilgi.hata{background:rgba(110,28,28,.96)}#er-bilgi.ok .ebi{color:#8fdc99}#er-bilgi .ebm{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#er-bilgi .ebg{opacity:.7;font-size:12px;white-space:nowrap}'
        + '#er-bilgi .ebs{display:inline-block;width:13px;height:13px;border:2px solid rgba(255,255,255,.3);border-top-color:#fff;border-radius:50%;animation:erbs .8s linear infinite;vertical-align:-2px}@keyframes erbs{to{transform:rotate(360deg)}}'
        + 'body.er-durumlu #er-bilgi{bottom:22px}'
        + '#er-bilgi-l{position:fixed;left:8px;right:8px;bottom:calc(40px + env(safe-area-inset-bottom,0px));z-index:2147482101;max-width:520px;margin:0 auto;max-height:55vh;overflow:auto;box-sizing:border-box;background:#fff;color:#1d2330;border:1px solid rgba(0,0,0,.12);border-radius:14px;box-shadow:0 12px 36px rgba(0,0,0,.3);padding:8px 12px;font:13px/1.35 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}#er-bilgi-l[hidden]{display:none}body.er-durumlu #er-bilgi-l{bottom:62px}'
        + '@media (prefers-color-scheme:dark){#er-bilgi-l{background:#1c2028;color:#e8ecf2;border-color:rgba(255,255,255,.14)}}'
        + '#er-bilgi-l .ebh{display:flex;justify-content:space-between;align-items:center;font-weight:800;margin-bottom:4px}#er-bilgi-l .ebh button{all:unset;cursor:pointer;padding:2px 8px;font-size:15px;opacity:.7}'
        + '#er-bilgi-l .ebr{display:flex;gap:8px;padding:5px 0;border-top:1px solid rgba(127,127,127,.22)}#er-bilgi-l .ebr.hata .ebrm{color:#c0392b}@media (prefers-color-scheme:dark){#er-bilgi-l .ebr.hata .ebrm{color:#ff8a80}}#er-bilgi-l .ebt{opacity:.6;font-variant-numeric:tabular-nums;white-space:nowrap}#er-bilgi-l .ebrm{flex:1;min-width:0}'
        + '@media (prefers-reduced-motion:reduce){#er-bilgi{transition:none}#er-bilgi .ebs{animation-duration:2s}}@media print{#er-bilgi,#er-bilgi-l{display:none!important}}';
      D.head.appendChild(st);
      bar = D.createElement('button'); bar.id = 'er-bilgi'; bar.type = 'button'; bar.setAttribute('aria-live', 'polite');
      bar.innerHTML = '<span class="ebi"></span><span class="ebm"></span><span class="ebg">' + t('Geçmiş ▴', 'History ▴') + '</span>';
      pnl = D.createElement('div'); pnl.id = 'er-bilgi-l'; pnl.hidden = true; pnl.setAttribute('role', 'dialog');
      pnl.innerHTML = '<div class="ebh"><span>📋 ' + t('Son işlemler', 'Recent activity') + '</span><button type="button" aria-label="' + t('Kapat', 'Close') + '">✕</button></div><div class="ebl"></div>';
      D.body.appendChild(bar); D.body.appendChild(pnl);
      bar.addEventListener('click', ac); pnl.querySelector('.ebh button').addEventListener('click', ac);
      ciz();
    }
    function listeCiz() {
      if (!pnl || pnl.hidden) return;
      pnl.querySelector('.ebl').innerHTML = L.length ? L.map(e => '<div class="ebr ' + (aktif[e.id] ? 'is' : e.tur) + '"><span class="ebt">' + saat(e.t) + '</span><span>' + (aktif[e.id] ? '⏳' : ikon(e.tur)) + '</span><span class="ebrm">' + esc(e.m) + '</span></div>').join('') : '<p style="margin:6px 0;opacity:.7">' + t('Henüz bir işlem yok.', 'Nothing yet.') + '</p>';
    }
    function ciz(odak) {
      if (!bar) { if (D.body) kur(); if (!bar) return; }
      const ak = Object.keys(aktif), e = ak.length ? L.find(x => x.id === +ak[ak.length - 1]) : L.find(x => x.id === odak) || null;
      if (e) {
        const is = !!aktif[e.id], sn = is ? Math.round((Date.now() - aktif[e.id]) / 1000) : 0;
        bar.querySelector('.ebi').innerHTML = is ? '<i class="ebs" aria-hidden="true"></i>' : ikon(e.tur);
        bar.querySelector('.ebm').textContent = e.m + (is && sn >= 3 ? ' · ' + sn + t(' sn', ' s') : '');
        bar.className = 'on ' + (is ? 'is' : e.tur); D.body.classList.add('er-bilgili');
        clearTimeout(gizle); if (!ak.length) gizle = setTimeout(kapat, e.tur === 'hata' ? 9000 : 5000);
      }
      listeCiz();
    }
    function kapat() { if (Object.keys(aktif).length || (pnl && !pnl.hidden)) return; if (bar) bar.className = ''; D.body.classList.remove('er-bilgili'); }
    function ac() {
      if (!bar) kur(); if (!pnl) return;
      pnl.hidden = !pnl.hidden;
      if (!pnl.hidden) { listeCiz(); if (!bar.classList.contains('on')) { if (L[0]) ciz(L[0].id); else { bar.className = 'on bilgi'; bar.querySelector('.ebi').textContent = 'ℹ️'; bar.querySelector('.ebm').textContent = t('Son işlemler', 'Recent activity'); D.body.classList.add('er-bilgili'); } } clearTimeout(gizle); }
      else gizle = setTimeout(kapat, 2500);
    }
    function yaz(m, tur, goster) {
      tur = tur || 'bilgi'; const id = ++say; L.unshift({ id, m: String(m), tur, t: Date.now() }); if (L.length > 40) L.length = 40;
      if (tur === 'is') aktif[id] = Date.now();
      if (goster !== false) ciz(id); else listeCiz();
      return id;
    }
    function bitir(id, m, tur) { delete aktif[id]; const e = L.find(x => x.id === id); if (e) { if (m) e.m = String(m); e.tur = tur || 'ok'; e.t = Date.now(); } ciz(id); }
    window.erBilgi = { yaz, is: m => yaz(m, 'is'), bitir, hata, sureli, ac, uyandir, liste: () => L.slice(), kendi: 0 };
    setInterval(() => { if (Object.keys(aktif).length) ciz(); }, 1000);
    if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', kur); else kur();
    addEventListener('offline', () => yaz(t('İnternet bağlantısı koptu', 'Internet connection lost'), 'hata'));
    addEventListener('online', () => yaz(t('İnternet bağlantısı geri geldi', 'Internet connection is back'), 'ag'));
    if (navigator.standalone || (window.matchMedia && matchMedia('(display-mode: standalone)').matches)) yaz(t('Ana ekran uygulaması olarak açıldı: kayıt ve hesap girişi Safari’den ve diğer ana ekran simgelerinden ayrı tutulur.', 'Opened as a Home Screen app: saves and sign-in are kept separate from Safari and other Home Screen icons.'), 'bilgi', false);
    /* Firebase (compat) yüklenince giriş işlemlerini sar */
    const IS = {
      signInWithEmailAndPassword: [t('Hesaba giriş yapılıyor…', 'Signing in…'), t('Giriş yapıldı', 'Signed in'), t('Giriş başarısız', 'Sign-in failed'), 25000],
      createUserWithEmailAndPassword: [t('Hesap oluşturuluyor…', 'Creating your account…'), t('Hesap oluşturuldu', 'Account created'), t('Kayıt başarısız', 'Sign-up failed'), 25000],
      sendPasswordResetEmail: [t('Şifre sıfırlama e-postası gönderiliyor…', 'Sending the password reset e-mail…'), t('Şifre sıfırlama e-postası gönderildi', 'Password reset e-mail sent'), t('E-posta gönderilemedi', 'Could not send the e-mail'), 25000],
      signOut: [t('Hesaptan çıkış yapılıyor…', 'Signing out…'), t('Hesaptan çıkış yapıldı', 'Signed out'), t('Çıkış yapılamadı', 'Could not sign out'), 20000],
      signInWithPopup: [t('Giriş penceresi açıldı…', 'Sign-in window opened…'), t('Giriş yapıldı', 'Signed in'), t('Giriş başarısız', 'Sign-in failed'), 0]
    };
    let sarildi = false;
    function sar() {
      const A = window.firebase && firebase.auth && firebase.auth.Auth; if (!A || !A.prototype || sarildi) return sarildi;
      sarildi = true;
      Object.keys(IS).forEach(ad => {
        const o = A.prototype[ad]; if (typeof o !== 'function' || o.__er) return;
        const [is, ok, kot, ms] = IS[ad];
        const w = function () {
          const sessiz = window.erBilgi.kendi > 0, id = sessiz ? 0 : yaz(is, 'is');
          const a = arguments, p = ms ? Promise.resolve(uyandir()).then(() => o.apply(this, a)) : o.apply(this, a); /* açılır pencere beklemeden açılmalı */
          const q = ms ? sureli(p, ms) : p;
          return q.then(r => { if (id) bitir(id, ok + (r && r.user && r.user.email ? ': ' + r.user.email : ''), 'ok'); return r; },
            e => { if (id) bitir(id, kot + ': ' + hata(e), 'hata'); throw e; });
        };
        w.__er = 1; A.prototype[ad] = w;
      });
      return true;
    }
    let dene = 0; const iv = setInterval(() => { if (sar() || ++dene > 2400) clearInterval(iv); }, 500);
    sar();
  })();

  /* ---------------- telif: altbilgi notu, kopya ve gömme uyarısı ----------------
     · Altbilgisinde © yazmayan sayfalara kısa bir telif satırı eklenir (kullanım şartlarına bağlanır).
     · Sayfa erdevelop.com dışında bir alan adında açılırsa ya da başka bir sitenin içine (iframe) gömülürse,
       orijinal adrese götüren ve kapatılamayan bir şerit gösterilir.
     · Yerel geliştirme, ileride uygulama paketi (localhost), Google Çeviri / önbellek ve Web Arşivi dokunulmaz. */
  (function () {
    try {
      if (window.erDil && erDil.dict) erDil.dict({
        'Tüm hakları saklıdır': 'All rights reserved',
        '⚠️ Bu sayfa izinsiz bir kopya. Orijinali ücretsiz olarak erdevelop.com’da: buradan aç ›': '⚠️ This page is an unauthorised copy. The original is free on erdevelop.com: open it here ›',
        '⚠️ Bu içerik erdevelop.com’a aittir ve izinsiz gömülmüştür. Orijinalinde aç ›': '⚠️ This content belongs to erdevelop.com and is embedded without permission. Open the original ›'
      });
    } catch (e) { }
    const BIZ = /^(www\.)?erdevelop\.com$|^erdevelop\.github\.io$/;
    const SERBEST = /^(localhost|127\.|\[::1\]|10\.|192\.168\.)|\.translate\.goog$|^web\.archive\.org$|googleusercontent\.com$|^webcache\./;
    const izinli = h => !h || BIZ.test(h) || SERBEST.test(h);
    const altbilgi = () => {
      const f = [...D.querySelectorAll('footer')].pop();
      if (!f || f.querySelector('.er-telif')) return;
      if (/©|\(c\)\s*20\d\d/i.test(f.textContent)) {   /* sayfada yazılı yıl geride kaldıysa bu yıla çek (her ocakta yüzlerce sayfa elle değişmesin) */
        const y = new Date().getFullYear(), w = D.createTreeWalker(f, NodeFilter.SHOW_TEXT);
        while (w.nextNode()) { const n = w.currentNode, v = n.nodeValue.replace(/(©\s*(?:20\d\d\s*[–-]\s*)?)(20\d\d)(?!\s*[–-]\s*20)/, (h, a, b) => +b < y ? a + y : h); if (v !== n.nodeValue) n.nodeValue = v; }
        return;
      }
      const s = D.createElement('small'); s.className = 'er-telif';
      s.style.cssText = 'display:block;flex-basis:100%;width:100%;margin-top:6px;font-size:12px;opacity:.7';
      s.innerHTML = '<a href="/kullanim.html" style="color:inherit;text-decoration:none">© 2022–' + new Date().getFullYear() + ' erdevelop · <span>Tüm hakları saklıdır</span></a>';
      f.appendChild(s);
    };
    if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', altbilgi); else altbilgi();

    const p = location.protocol, kopya = (p === 'http:' || p === 'https:') && !izinli(location.hostname);
    let gomulu = false;
    try {
      if (window.top !== window.self) {
        let ust = '';
        try { ust = window.top.location.hostname; }
        catch (e) { const ao = location.ancestorOrigins; ust = ao && ao.length ? new URL(ao[ao.length - 1]).hostname : (D.referrer ? new URL(D.referrer).hostname : ''); }
        gomulu = !!ust && !izinli(ust);
      }
    } catch (e) { }
    if (!kopya && !gomulu) {
      if (BIZ.test(location.hostname) && window.top === window.self) console.info('%c© erdevelop · Tüm hakları saklıdır', 'font-weight:700', '\nBu sitenin kodu öğrenmek için okunabilir; kopyalanıp başka yerde yayımlanması, uygulama olarak paketlenmesi ya da gömülmesi yasaktır. https://erdevelop.com/kullanim.html');
      return;
    }
    const serit = () => {
      if (D.getElementById('er-orijinal') || !D.body) return;
      const a = D.createElement('a'); a.id = 'er-orijinal'; a.target = '_top'; a.rel = 'noopener';
      a.href = 'https://erdevelop.com' + location.pathname + location.search + location.hash;
      a.textContent = kopya ? '⚠️ Bu sayfa izinsiz bir kopya. Orijinali ücretsiz olarak erdevelop.com’da: buradan aç ›' : '⚠️ Bu içerik erdevelop.com’a aittir ve izinsiz gömülmüştür. Orijinalinde aç ›';
      a.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:2147483647;display:block;padding:10px 14px calc(10px + env(safe-area-inset-bottom,0px));background:#B0472F;color:#fff;font:700 14px/1.35 system-ui,sans-serif;text-align:center;text-decoration:none;box-shadow:0 -2px 12px rgba(0,0,0,.25)';
      D.body.appendChild(a);
    };
    if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', serit); else serit();
    setInterval(serit, 3000);
  })();

  /* ---------------- cihazlar arası senkron (hesapta açıldıysa) ---------------- */
  let acik = false; try { acik = localStorage.getItem('erdevelop-sync') === '1'; } catch (e) { }
  /* kendi Firebase yüklemesi olan sayfalar: hesap sayfası senkronu kendisi yapar */
  const KENDI = /\/(hesap\.html|oyunlar\/|sohbet\/|(ingilizce|fransizca|almanca)\.html)/;
  if (!acik || KENDI.test(yol) || location.protocol !== 'https:' && !/^(localhost|127\.)/.test(location.hostname)) return;
  const FB = { apiKey: 'AIzaSyBtNow8j7AZQO2sWCiXb1WbOT261wJUGRU', authDomain: 'oyun-bahcesi-62633.firebaseapp.com', projectId: 'oyun-bahcesi-62633', storageBucket: 'oyun-bahcesi-62633.firebasestorage.app', messagingSenderId: '591926138614', appId: '1:591926138614:web:24101e1be195ebc04c3ed7' };
  const V = 'https://www.gstatic.com/firebasejs/10.12.2/';
  const yukleJs = src => new Promise((res, rej) => { const s = D.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; D.head.appendChild(s); });
  const bekle = ms => new Promise(r => setTimeout(r, ms));
  let hazir = null;
  async function fb() {
    if (D.querySelector('script[src*="firebasejs"]') && !(window.firebase && firebase.apps && firebase.apps.length)) { for (let i = 0; i < 40 && !(window.firebase && firebase.apps && firebase.apps.length); i++) await bekle(500); }
    if (!window.firebase) await yukleJs(V + 'firebase-app-compat.js');
    for (const n of ['auth', 'firestore']) if (!firebase[n]) await yukleJs(V + `firebase-${n}-compat.js`);
    if (!firebase.apps.some(a => a.name === '[DEFAULT]')) firebase.initializeApp(FB);   /* sayfanın kendi adlı uygulaması (ör. Krallık Kartları çevrimiçi) varsa da varsayılanı kur */
    if (!window.erSenkron) await yukleJs('/js/senkron.js');
    const auth = firebase.auth(); const u = await new Promise(r => { const off = auth.onAuthStateChanged(x => { off(); r(x); }); });
    return u ? { db: firebase.firestore(), uid: u.uid } : null;
  }
  async function esitle(zorla) {
    let s = 0; try { s = +localStorage.getItem('erdevelop-sync-son') || 0; } catch (e) { }
    if (!zorla && Date.now() - s < 5 * 60 * 1000) return;
    try { hazir = hazir || fb(); const h = await hazir; if (!h) return; const r = await erSenkron.calistir(h.db, h.uid); if (r.alinan) console.info('[senkron] diğer cihazdan alınan kayıt:', r.alinan); }
    catch (e) { hazir = null; console.warn('[senkron]', e && (e.code || e.message) || e); }
  }
  const basla = () => setTimeout(() => esitle(false), 4000);
  if (D.readyState === 'complete') basla(); else addEventListener('load', basla);
  /* sayfadan ayrılırken, Firebase zaten yüklüyse son değişiklikleri gönder */
  D.addEventListener('visibilitychange', () => { if (D.visibilityState === 'hidden' && hazir) esitle(true); });
})();
