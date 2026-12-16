/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* 17.176: Haritada kendi kalene dokununca açılan kartta işlem düğmeleri (Erdal)
   17.253: düğmeler birlik kuran oyuncuda görünmüyordu (ordutakim.js kartı .otkskt kutusuna sarar, kart </div> ile biter;
     eski denetim </article> ile bitmesini bekliyordu). Artık kart nerede biterse bitsin eklenir.
   · Satır: 🏘️ Şehir, 🛡️ Kalkan, 🎨 Görünüm, 🤝 Takviye, ⋯ Daha. Kalkan / Görünüm / Takviye / Daha kartın içinde bir panel açar:
     Kalkan: Barış kalkanı (çantadan, iki dokunuş) ve Koruma kubbesi (Simya Sv 15) seçimi, kalan süreler.
     Görünüm: sahip olunan kale görünümleri küçük resimle; dokununca seçilir (klSec). "Tümü" Lord › Kale'yi açar.
     Takviye: kalene gelen lonca takviyesi, saray garnizonundaki birliğin, lonca arkadaşına giden takviyen.
     Daha: ⚔️ Birlikler, 🏰 Taşı, 🎒 Çanta.
   · Haritanın sol alttaki Geri düğmesi, kart açıkken kartın hemen üstüne çıkar; kartın yazılarını örtmez. */
(function () {
  if (typeof w2Card !== 'function') return;
  const ONAY = 5000;
  let pan = null, onay = null; // pan: null | 'kalkan' | 'gorunum' | 'takviye' | 'daha'

  function kalSon() { return S.kalkan || 0; } // 17.251: saldırı sonrası kalkan kalktı
  function sure(ms) { return typeof kkSure === 'function' ? kkSure(ms) : Math.ceil(ms / 60000) + kkL(' dk', ' min'); }
  function kubbe() { try { return SIM_BUYU.find(function (x) { return x.id === 'kubbe'; }) || null; } catch (e) { return null; } }
  function kubbeAcik() { const B = kubbe(); try { return !!(B && simAcik() && sim().lv >= B.lv); } catch (e) { return false; } }
  // kubbe S.kalkan'a eklenir; sim().b.kubbe büyünün yeniden hazır olacağı an
  function kubbeBekle() { try { return Math.max(0, (sim().b.kubbe || 0) - Date.now()); } catch (e) { return 0; } }
  function kubbeBedel() { try { return simBuyuBedel(kubbe()); } catch (e) { return null; } }
  function kubbeYeter() { const c = kubbeBedel(); try { return !c || simYeter(c); } catch (e) { return true; } }
  function onayli(k) { return !!(onay && onay.k === k && Date.now() - onay.t < ONAY); }
  function dg(k, ic, ad, ek) {
    ek = ek || {};
    return '<button type="button" class="kkkB' + (ek.on ? ' kgcOn' : '') + (ek.sec ? ' kkkSec' : '') + '" data-kkk="' + k + '"' + (ek.dis ? ' disabled' : '') + ' title="' + kkEsc(ek.t || ad) + '">' +
      '<span class="kkkI">' + ic + (ek.roz ? '<em>' + ek.roz + '</em>' : '') + '</span><small>' + kkEsc(ad) + '</small></button>';
  }
  function sekmeAcik(t) { if (typeof kkSekmeAcik === 'function') try { return !!kkSekmeAcik(t); } catch (e) { } const tb = document.querySelector('#tabs .tab[data-t="' + t + '"]'); return !!tb && !tb.classList.contains('kkGizli') && !tb.classList.contains('hide'); }
  function askerYaz(A) { return Object.keys(A || {}).filter(function (k) { return U[k] && A[k] >= 1; }).map(function (k) { return fmt(Math.floor(A[k])) + ' ' + kkT(U[k].n); }).join(', '); }

  /* ---------- takviye ---------- */
  function takviyeler() {
    const L = [], now = Date.now();
    try { (typeof lhrGelen === 'function' ? lhrGelen() : []).forEach(function (x) { L.push({ t: 'gel', h: '🛡️ ' + kkL('Gelen lonca takviyesi: ', 'Guild reinforcement from ') + '<b>' + kkEsc(x.ad) + '</b> · ' + fmt(x.n) + kkL(' asker', ' soldiers') + ' · ' + sure(Math.max(0, x.son - now)) }); }); } catch (e) { }
    try { const b = typeof lhrBonus === 'function' ? lhrBonus() : 0; if (b && L.length) L.push({ t: 'not', h: '<small>' + kkL('Baskında savunma +%' + Math.round(b * 100), 'Raid defence +' + Math.round(b * 100) + '%') + '</small>' }); } catch (e) { }
    try { const K = S.sry && S.sry.kon; if (K && kkTot(K.A || {}) >= 1) L.push({ t: 'sry', h: '👑 ' + kkL('Sarayda konuşlu birliğin: ', 'Your squad in the palace: ') + askerYaz(K.A) + (K.r != null && K.r < 1 ? ' <small>(' + kkL('garnizon %', 'garrison ') + Math.round(K.r * 100) + kkL(' ayakta)', '% standing)') + '</small>' : ''), git: 'sry' }); } catch (e) { }
    try { (S.sefer || []).filter(function (m) { return m.kind === 'tkv'; }).forEach(function (m) { L.push({ t: 'tkv', h: '🤝 ' + kkL('Gönderdiğin takviye: ', 'Your reinforcement: ') + '<b>' + kkEsc(kkT(seferAd(m))) + '</b> · ' + askerYaz(m.A) + ' · ' + (m.ph === 'go' ? kkL('yolda', 'marching') : m.ph === 'back' ? kkL('dönüyor', 'returning') : kkL('orada', 'stationed')), git: 'sef', id: m.id }); }); } catch (e) { }
    return L;
  }
  function takviyeSay() { return takviyeler().filter(function (x) { return x.t !== 'not'; }).length; }

  /* ---------- paneller ---------- */
  function panKalkan() {
    const now = Date.now(), ks = kalSon(), kn = (S.canta && S.canta.kalkan) || 0;
    let h = '<div class="kkkP">';
    h += '<p class="kkkPT">' + (ks > now ? '🛡️ ' + kkL('Kalkan açık: ', 'Shield up: ') + '<b>' + sure(ks - now) + '</b>' + kkL(' · yenisi süreye eklenir', ' · a new one adds to the time') : kkL('Kalkan yok: kalene baskın ve saldırı gelebilir.', 'No shield: your castle can be raided and attacked.')) + '</p>';
    h += '<div class="kkkSc">';
    h += '<button type="button" class="kkkO' + (onayli('kalkan') ? ' kgcOn' : '') + '" data-kkk="kalkan">🛡️ <span><b>' + kkL('Barış kalkanı', 'Peace shield') + '</b><small>' + (kn ? (onayli('kalkan') ? kkL('Emin misin? Bir daha dokun', 'Sure? Tap again') : kkL('8 sa baskın yok · çantada ×', 'No raids for 8 h · in bag ×') + kn) : kkL('Çantada yok · dükkana git', 'None in bag · open the shop')) + '</small></span></button>';
    if (kubbeAcik()) {
      const B = kubbe(), bk = kubbeBekle(), yt = kubbeYeter(), c = kubbeBedel();
      h += '<button type="button" class="kkkO' + (onayli('kubbe') ? ' kgcOn' : '') + '" data-kkk="kubbe"' + (bk > 0 || !yt ? ' disabled' : '') + '>🔮 <span><b>' + kkL('Koruma kubbesi', 'Warding dome') + '</b><small>' + (bk > 0 ? kkL('Yeniden hazır: ', 'Ready again in ') + sure(bk) : !yt ? kkL('Kaynak yetmiyor', 'Not enough resources') + (c && typeof simBedelYaz === 'function' ? ' · ' + simBedelYaz(c) : '') : onayli('kubbe') ? kkL('Emin misin? Bir daha dokun', 'Sure? Tap again') : kkL(Math.round(B.kalkan / 60) + ' sa koruma', Math.round(B.kalkan / 60) + ' h shield') + (c && typeof simBedelYaz === 'function' ? ' · ' + simBedelYaz(c) : '')) + '</small></span></button>';
    } else h += '<p class="kkkNot">🔮 ' + kkL('Koruma kubbesi Simya kulesi Sv 15’te açılır.', 'The Warding dome unlocks at Alchemy tower Lv 15.') + '</p>';
    return h + '</div></div>';
  }
  function panGorunum() {
    let K = null; try { K = kale(); } catch (e) { }
    if (!K || typeof KL === 'undefined') return '<div class="kkkP"><p class="kkkNot">' + kkL('Kale görünümleri Lord › Kale bölümünde.', 'Castle looks are in Lord › Castle.') + '</p></div>';
    try { klSuzgec(); } catch (e) { }
    const ids = Object.keys(KL).filter(function (id) { return K.a[id]; });
    let h = '<div class="kkkP"><p class="kkkPT">🎨 ' + kkL('Kale görünümü', 'Castle look') + ' · ' + ids.length + ' / ' + Object.keys(KL).length + '</p><div class="kkkG">';
    h += ids.map(function (id) {
      const B = KL[id], et = B.d ? kkL(B.d[0], B.d[1]) + ' ' + (typeof klYuzde === 'function' ? klYuzde(B.m) : '') : '';
      return '<button type="button" class="kkkK' + (K.s === id ? ' kkkSec' : '') + '" data-kkk="kl" data-kkid="' + id + '" title="' + kkEsc(kkL(B.n[0], B.n[1]) + (et ? ' · ' + et : '')) + '"><span class="kkkKr">' + (typeof klOnizle === 'function' ? klOnizle(id) : B.i) + '</span><small>' + kkEsc(kkL(B.n[0], B.n[1])) + '</small>' + (et ? '<i>' + kkEsc(et) + '</i>' : '') + '</button>';
    }).join('');
    if (sekmeAcik('l')) h += '<button type="button" class="kkkK kkkTum" data-kkk="gorunumTum"><span class="kkkKr">➕</span><small>' + kkL('Tümü / satın al', 'All / buy') + '</small></button>';
    return h + '</div></div>';
  }
  function panTakviye() {
    const L = takviyeler();
    let h = '<div class="kkkP"><p class="kkkPT">🤝 ' + kkL('Takviye', 'Reinforcements') + '</p>';
    if (!L.length) h += '<p class="kkkNot">' + kkL('Şu an kalende ya da sarayda takviye yok. Lonca arkadaşların haritada senin kartından 🛡️ Takviye gönderebilir; sen de sarayı tutan loncadaysan saraya birlik gönderebilirsin.', 'No reinforcements at your castle or the palace right now. Guildmates can send 🛡️ Reinforce from your card on the map; if your guild holds the palace you can station a squad there.') + '</p>';
    else h += L.map(function (x) { return '<p class="kkkTk">' + x.h + (x.git ? ' <button type="button" class="mini" data-kkk="tkgit" data-kkg="' + x.git + '" data-kkid="' + (x.id || '') + '" title="' + kkL('Haritada göster', 'Show on map') + '">🗺️</button>' : '') + '</p>'; }).join('');
    return h + '</div>';
  }
  function panDaha() {
    return '<div class="kkkS">' +
      (sekmeAcik('o') ? dg('takim', '⚔️', kkL('Birlikler', 'Squads'), { t: kkL('Ordu birlikleri ve komutanlar', 'Army squads and commanders') }) : '') +
      dg('tasi', '🏰', kkL('Taşı', 'Move'), { t: kkL('Kaleyi başka yere taşı', 'Move your castle') }) +
      dg('canta', '🎒', kkL('Çanta', 'Bag')) + '</div>';
  }
  function html() {
    const now = Date.now(), ks = kalSon(), kn = (S.canta && S.canta.kalkan) || 0, tn = takviyeSay();
    let h = '';
    if (ks > now && pan !== 'kalkan') h += '<p class="eff kkkDur">🛡️ ' + kkL('Kalkan açık: ', 'Shield up: ') + '<b>' + sure(ks - now) + '</b></p>';
    h += '<div class="kkkS">' +
      dg('sehir', '🏘️', kkL('Şehir', 'City'), { t: kkL('Kale şehrine git', 'Go to your castle city') }) +
      dg('p:kalkan', '🛡️', kkL('Kalkan', 'Shield'), { sec: pan === 'kalkan', roz: kn, t: kkL('Kalkan seç: Barış kalkanı ya da Koruma kubbesi', 'Pick a shield: Peace shield or Warding dome') }) +
      dg('p:gorunum', '🎨', kkL('Görünüm', 'Look'), { sec: pan === 'gorunum', t: kkL('Kale görünümünü seç', 'Pick your castle’s look') }) +
      dg('p:takviye', '🤝', kkL('Takviye', 'Reinf.'), { sec: pan === 'takviye', roz: tn, t: kkL('Kalendeki ve saraydaki takviyeler', 'Reinforcements at your castle and the palace') }) +
      dg('p:daha', pan === 'daha' ? '▴' : '⋯', pan === 'daha' ? kkL('Az', 'Less') : kkL('Daha', 'More'), { sec: pan === 'daha' }) + '</div>';
    if (pan === 'kalkan') h += panKalkan();
    else if (pan === 'gorunum') h += panGorunum();
    else if (pan === 'takviye') h += panTakviye();
    else if (pan === 'daha') h += panDaha();
    return h;
  }

  const eskiC = w2Card;
  w2Card = function () {
    let h = eskiC.apply(this, arguments);
    try {
      if (window.selKind === 'me' && typeof h === 'string' && h.indexOf('</article>') > 0) {
        // butonlar ordu satırının hemen altında, sefer listesi ve Son sefer'in üstünde.
        // 17.253: kart birlik sarmalı (.otkskt) içinde olabilir; sonu </article> değil </div> olur
        const blok = '<div class="kkkW">' + html() + '</div>', a = h.indexOf('<article'), i = h.indexOf('</p>', a), j = h.lastIndexOf('</article>');
        h = i > 0 && i < j ? h.slice(0, i + 4) + blok + h.slice(i + 4) : h.slice(0, j) + blok + h.slice(j);
      }
    } catch (e) { }
    return h;
  };

  function taze() { const el = $('kmselBig'); if (el) el._h = ''; try { render(); } catch (e) { } }
  function kapat() { try { mapKapa(); } catch (e) { } }
  function git(t, sec, sonra) {
    kapat();
    setTimeout(function () {
      try { if (typeof hudSekme === 'function') hudSekme(t); else { const tb = document.querySelector('#tabs .tab[data-t="' + t + '"]'); if (tb && !tb.classList.contains('on')) tb.click(); } } catch (e) { }
      setTimeout(function () { try { if (sec && typeof kkIsGit === 'function' && document.querySelector(sec)) kkIsGit(sec); if (sonra) sonra(); } catch (e) { } }, 250);
    }, 60);
  }
  function yap(k, b) {
    if (k.indexOf('p:') === 0) { const p = k.slice(2); pan = pan === p ? null : p; onay = null; try { sfx('tap'); } catch (e) { } return taze(); }
    if (k === 'sehir') { kapat(); setTimeout(function () { try { if (typeof hudEve === 'function') hudEve(); } catch (e) { } }, 60); return; }
    if (k === 'kl') { const id = b && b.dataset.kkid; try { if (id && kale().s !== id) klSec(id); } catch (e) { } return taze(); }
    if (k === 'gorunumTum') return git('l', '#klv', function () {
      // Lord sekmesi ilk açılışta kendi alt bölümüne dönebiliyor: Kale bölümünü bir kez daha seç
      setTimeout(function () { try { if (typeof atSec === 'function' && atSecili.l !== 'kale') atSec('l', 'kale', false); const el = $('klv'); if (el) el.scrollIntoView({ block: 'start' }); } catch (e) { } }, 400);
    });
    if (k === 'tkgit') {
      const g = b && b.dataset.kkg;
      try {
        if (g === 'sry') { pan = null; wcam.z = Math.min(Math.max(wcam.z, .7), 1); window.selKind = 'saray'; wPanTo(WC, WC); }
        else if (g === 'sef') { const m = (S.sefer || []).find(function (x) { return String(x.id) === b.dataset.kkid; }); if (m) { pan = null; return kkSeferOdak(m.id); } }
        sfx('tap');
      } catch (e) { }
      return taze();
    }
    if (k === 'takim') return git('o', '#otkmv');
    if (k === 'canta') { kapat(); setTimeout(function () { try { cantaAc('c'); } catch (e) { } }, 60); return; }
    if (k === 'tasi') {
      try { sfx('tap'); } catch (e) { }
      return toast('🏰 ' + kkL('Haritada açık, boş bir çayıra dokun: kartta "Kaleyi buraya taşı" çıkar (günde 1 ücretsiz).', 'Tap an open, empty meadow on the map: the card offers "Move castle here" (1 free move a day).'));
    }
    if (k === 'kalkan') {
      const kn = (S.canta && S.canta.kalkan) || 0;
      if (!kn) { toast('🛡️ ' + kkL('Çantanda Barış kalkanı yok; dükkandan alabilirsin', 'No Peace shield in your bag; you can buy one in the shop')); kapat(); setTimeout(function () { try { cantaAc('d'); } catch (e) { } }, 60); return; }
      if (!onayli('kalkan')) { onay = { k: 'kalkan', t: Date.now() }; try { sfx('tap'); } catch (e) { } return taze(); }
      onay = null; try { cantaKullan('kalkan'); } catch (e) { } return taze();
    }
    if (k === 'kubbe') {
      if (!kubbeAcik() || kubbeBekle() > 0) return;
      if (!onayli('kubbe')) { onay = { k: 'kubbe', t: Date.now() }; try { sfx('tap'); } catch (e) { } return taze(); }
      onay = null; try { simBuyu('kubbe'); } catch (e) { } return taze();
    }
  }
  document.addEventListener('click', function (e) {
    const b = e.target && e.target.closest ? e.target.closest('[data-kkk]') : null; if (!b) return;
    e.preventDefault(); e.stopPropagation(); if (b.disabled) return; yap(b.dataset.kkk, b);
  }, true);
  // onay 5 sn sonra düşer; kalkan / kubbe sayacı dakikada bir tazelenir
  let sonDk = 0;
  setInterval(function () {
    if (!window.mapOpen || window.selKind !== 'me') { if (pan) pan = null; return; }
    if (onay && Date.now() - onay.t >= ONAY) { onay = null; return taze(); }
    const dk = Math.floor(Date.now() / 60000); if (dk !== sonDk) { sonDk = dk; taze(); }
  }, 1000);

  /* Geri düğmesi kart açıkken kartın üstüne çıkar */
  function geriYer() {
    const g = document.querySelector('#mapFull .kkAltGeri'); if (!g) return;
    const k = $('kmselBig'), c = window.mapOpen && k && k.firstElementChild ? k.querySelector('.card') || k : null;
    let b = '';
    if (c) { const r = c.getBoundingClientRect(); if (r.height > 0) b = Math.round(window.innerHeight - r.top + 8) + 'px'; }
    if (b) g.style.setProperty('bottom', b, 'important'); else g.style.removeProperty('bottom');
  }
  setInterval(geriYer, 300); window.addEventListener('resize', geriYer);
  if (typeof renderKBig === 'function') { const eskiR = renderKBig; renderKBig = function () { const r = eskiR.apply(this, arguments); try { geriYer(); } catch (e) { } return r; }; }

  const st = document.createElement('style');
  st.textContent =
    '#kmselBig .kkkW{margin:8px 0 2px}#kmselBig .kkkDur{margin:0 0 6px;color:#8fc3ff}' +
    '#kmselBig .kkkS{display:flex;gap:6px}#kmselBig .kkkS>.kkkB{flex:1 1 0}#kmselBig .kkkP .kkkS>.kkkB{flex:0 1 calc((100% - 24px)/5)}#kmselBig .kkkS+.kkkS{margin-top:6px}' +
    '#kmselBig .kkkB{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;min-height:44px;min-width:0;padding:5px 2px!important;border-radius:12px;font:inherit;line-height:1.1}' +
    '#kmselBig .kkkB small{font-size:11px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}' +
    '#kmselBig .kkkI{position:relative;font-size:18px;line-height:1}#kmselBig .kkkI em{position:absolute;top:-6px;right:-12px;min-width:16px;height:16px;padding:0 3px;border-radius:8px;background:#C0563F;color:#fff;font:800 10px/16px system-ui,sans-serif;font-style:normal}' +
    '#kmselBig .kkkSec{outline:2px solid var(--gold,#f5d27a)}@media(max-width:350px){#kmselBig .kkkS .kkkB small{font-size:10px;letter-spacing:-.2px}}' +
    '#kmselBig .kkkP{margin-top:8px;padding:8px;border-radius:12px;background:rgba(255,255,255,.05);border:1px solid var(--line,rgba(255,255,255,.12))}' +
    '#kmselBig .kkkPT{margin:0 0 6px;font-size:13px;color:var(--ink,#f3e6c8)}#kmselBig .kkkNot{margin:4px 0 0;font-size:12.5px;color:var(--mute)}' +
    '#kmselBig .kkkSc{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:6px}' +
    '#kmselBig .kkkO{display:flex;align-items:center;gap:8px;text-align:left;min-height:48px;padding:6px 10px!important;border-radius:12px;font:inherit;font-size:20px;line-height:1.15}' +
    '#kmselBig .kkkO span{display:flex;flex-direction:column;min-width:0}#kmselBig .kkkO b{font-size:13px}#kmselBig .kkkO small{font-size:11.5px;font-weight:600;opacity:.85}#kmselBig .kkkO small .ic{transform:scale(.85)}' +
    '#kmselBig .kkkG{display:grid;grid-template-columns:repeat(auto-fill,minmax(76px,1fr));gap:6px;max-height:220px;overflow-y:auto;-webkit-overflow-scrolling:touch}' +
    '#kmselBig .kkkK{display:flex;flex-direction:column;align-items:center;gap:2px;padding:5px 3px!important;border-radius:12px;font:inherit;line-height:1.1;min-width:0}' +
    '#kmselBig .kkkKr{display:flex;align-items:center;justify-content:center;width:56px;height:56px;font-size:26px}#kmselBig .kkkKr img,#kmselBig .kkkKr svg{width:56px;height:56px;object-fit:contain}' +
    '#kmselBig .kkkK small{font-size:10.5px;font-weight:700;text-align:center;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#kmselBig .kkkK i{font-size:9.5px;font-style:normal;opacity:.75;text-align:center}' +
    '#kmselBig .kkkTk{margin:0 0 5px;font-size:12.5px;line-height:1.35}#kmselBig .kkkTk:last-child{margin-bottom:0}#kmselBig .kkkTk .mini{padding:0 6px}' +
    // Geri artık kartın üstünde: kart satırlarında ona yer ayırmaya gerek yok
    '#kmselBig .card>.foot{padding-left:0}';
  document.head.appendChild(st);
})();
