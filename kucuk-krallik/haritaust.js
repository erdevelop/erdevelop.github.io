/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Dünya haritasının yüzen arayüzü (17.386)
   Erdal: "harita arayüzü çok dandik, üstte butonlar falan, biraz daha modern yapalım".
   Ahşap başlık ve öneri şeridi kalktı; harita bütün ekranı kaplar, düğmeler üstünde yüzer:
   · #hrUst: arama kutusu (ortadaki koordinat sağında), yer imleri, yardım, kapat
   · #hrSol: öneri (#w2guide), seferler (haritasefer.js #hrSef), harita avı (haritaav.js #avCip)
   · #hrSag: kaleme dön ve + / −, mini haritanın üstünde
   Düğmelerin kimlikleri (mapSearch, mapYer, mapHelp, mapClose, mapHome, mapZi, mapZo) eskisiyle aynıdır; başka dosyalar onlara bağlı.
   Arka planda bulanıklık (backdrop-filter) yok: sürekli çizilen haritanın üstünde telefonu yavaşlatır. */
(function () {
  'use strict';
  const L = function (tr, en) { return typeof kkL === 'function' ? kkL(tr, en) : tr; };
  const el = function (id) { return document.getElementById(id); };
  const svg = function (d) { return '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };
  const IK = {
    ara: svg('<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>'),
    yer: svg('<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.7l5.9-.8z"/>'),
    yardim: svg('<path d="M8.8 9a3.3 3.3 0 1 1 4.7 3c-1 .5-1.5 1.2-1.5 2.3"/><path d="M12 18.3v.1"/>'),
    kapat: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
    ev: svg('<path d="M4 20V6h3v2.5h3V6h4v2.5h3V6h3v14z"/><path d="M10 20v-4a2 2 0 0 1 4 0v4"/>'),
    arti: svg('<path d="M12 5.5v13M5.5 12h13"/>'),
    eksi: svg('<path d="M5.5 12h13"/>')
  };
  const CSS =
    'html #mapFull{padding-top:0;--hrZ:rgba(24,20,17,.84);--hrC:rgba(255,236,200,.2);--hrY:#f8efdd;--hrV:#f5d27a;--hrU:calc(10px + env(safe-area-inset-top,0px));--hrL:max(10px,env(safe-area-inset-left,0px));--hrR:max(10px,env(safe-area-inset-right,0px))}' +
    '#mapFull .mfh{display:none!important}#mapFull #mapScroll{overflow:hidden}' +
    // ortak düğme
    '#mapFull #hrUst button,#mapFull #hrSag button{appearance:none;display:flex;align-items:center;justify-content:center;flex:none;width:44px;height:44px;min-width:0;min-height:0;margin:0;padding:0;border:1px solid var(--hrC);border-radius:50%;background:var(--hrZ);color:var(--hrY);box-shadow:0 2px 10px rgba(0,0,0,.28);text-shadow:none;transform:none;cursor:pointer;font:700 14px Nunito,system-ui,sans-serif;letter-spacing:0}' +
    '#mapFull #hrUst button:active,#mapFull #hrSag button:active{background:rgba(66,54,42,.95)}' +
    '#mapFull #hrUst button:focus-visible,#mapFull #hrSag button:focus-visible,#mapFull #hrSol button:focus-visible{outline:2px solid var(--hrV);outline-offset:2px}' +
    '#mapFull #hrUst button[aria-expanded="true"]{color:var(--hrV);border-color:var(--hrV)}' +
    // üst satır
    '#hrUst{position:absolute;z-index:4;top:var(--hrU);left:var(--hrL);right:var(--hrR);display:flex;gap:8px;pointer-events:none}#hrUst>*{pointer-events:auto}' +
    '#mapFull #hrUst #mapSearch{flex:1 1 0;width:auto;max-width:360px;margin-right:auto;border-radius:22px;padding:0 14px;gap:9px;justify-content:flex-start}' +
    '#mapSearch svg{flex:none}#mapSearch .hrAy{flex:1 1 auto;min-width:0;text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;opacity:.85;font-weight:600}' +
    '#mapSearch .hrKo{flex:none;color:var(--hrV);font-weight:800;font-variant-numeric:tabular-nums}' +
    // sol sütun
    '#hrSol{position:absolute;z-index:2;top:calc(var(--hrU) + 52px);left:var(--hrL);display:flex;flex-direction:column;align-items:flex-start;gap:6px;width:min(340px,calc(100% - var(--hrL) - var(--hrR)));pointer-events:none;max-height:calc(100% - var(--hrU) - 136px)}#hrSol>*{pointer-events:auto;flex:none}' +
    '#mapFull #w2guide{order:1;display:flex;align-items:center;gap:10px;max-width:100%;box-sizing:border-box;padding:5px 5px 5px 13px;border:1px solid var(--hrC);border-radius:19px;background:var(--hrZ);color:var(--hrY);box-shadow:0 2px 10px rgba(0,0,0,.28);font:600 13px/1.35 Nunito,system-ui,sans-serif}' +
    '#mapFull #w2guide span{flex:1 1 auto;min-width:0}#mapFull #w2guide.hrTek #w2gt{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#mapFull #w2guide #w2gt b{color:var(--hrV)}' +
    '#mapFull #w2guide #w2gb{flex:none;margin:0;min-height:28px;padding:4px 13px;border:0;border-radius:14px;background:var(--hrV);color:#2a1d13;box-shadow:none;text-shadow:none;font:800 12.5px Nunito,system-ui,sans-serif}' +
    '#mapFull:has(#kmselBig>*) #w2guide{display:none}' + // hedef seçiliyken harita dar, öneri gizlenir
    '#mapFull #hrSol #hrSef{order:2;position:static;max-width:100%;flex:0 1 auto;min-height:32px;overflow-y:auto;scrollbar-width:none;pointer-events:none}#mapFull #hrSol #hrSef button{flex:none}#mapFull #hrSol #avCip{order:3;position:static}' +
    '#mapFull #hrSol #hrSef button,#mapFull #hrSol #avCip{border:1px solid var(--hrC);border-radius:16px;min-height:32px;padding:5px 12px;background:var(--hrZ);color:var(--hrY);box-shadow:0 2px 8px rgba(0,0,0,.22);text-shadow:none}' +
    '#mapFull #hrSol #hrSef .hsr.on{border-color:var(--hrV);outline:0}#mapFull:has(.w2pop:not(.hide)) #hrSol{visibility:hidden}' +
    // sağ sütun
    '#hrSag{position:absolute;z-index:2;right:var(--hrR);bottom:12px;display:flex;flex-direction:column;align-items:center;gap:8px}' +
    '#hrSag .hrZm{display:flex;flex-direction:column;border:1px solid var(--hrC);border-radius:22px;overflow:hidden;background:var(--hrZ);box-shadow:0 2px 10px rgba(0,0,0,.28)}' +
    '#mapFull #hrSag .hrZm button{border:0;border-radius:0;background:none;box-shadow:none}#mapFull #hrSag .hrZm button+button{border-top:1px solid var(--hrC)}#mapFull #hrSag .hrZm button:active{background:rgba(255,236,200,.16)}' +
    '#hrSag.hrKis{flex-direction:row}#hrSag.hrKis .hrZm{flex-direction:row}#mapFull #hrSag.hrKis .hrZm button+button{border-top:0;border-left:1px solid var(--hrC)}' +
    // açılan pencereler (arama, yer imleri, yardım)
    '#mapFull .w2pop{--ink:#f8efdd;--mute:#c9baa0;--line:rgba(255,236,200,.18);top:calc(var(--hrU) + 52px);left:var(--hrL);right:auto;z-index:5;box-sizing:border-box;width:min(380px,calc(100% - var(--hrL) - var(--hrR)));max-height:calc(100% - var(--hrU) - 142px);overflow:auto;padding:16px;border:1px solid var(--hrC);border-radius:20px;background:rgba(28,23,19,.97);color:var(--hrY);box-shadow:0 12px 36px rgba(0,0,0,.42);font:500 13.5px/1.45 Nunito,system-ui,sans-serif}' +
    '#mapFull .w2pop .eff{color:var(--mute)}#mapFull .w2pop h4{margin:0 0 12px;font:800 16px Nunito,system-ui,sans-serif;color:var(--hrY)}' +
    '#mapFull .w2pop button{min-height:38px;margin:0;padding:7px 14px;border:1px solid var(--hrC);border-radius:19px;background:rgba(255,236,200,.08);color:var(--hrY);box-shadow:none;text-shadow:none;font:700 13px Nunito,system-ui,sans-serif}' +
    '#mapFull .w2pop button.on{outline:0;background:rgba(245,210,122,.18);border-color:var(--hrV);color:var(--hrV)}' +
    '#mapFull .w2pop #w2go,#mapFull .w2pop [data-hrb="git"]{background:var(--hrV);border-color:var(--hrV);color:#2a1d13;font-weight:800}' +
    '#mapFull .w2pop input{color:var(--hrY);background:rgba(255,236,200,.08);border:1px solid var(--hrC);border-radius:12px;min-height:38px;box-sizing:border-box}' +
    '@media(max-width:350px){#mapFull #hrUst{gap:6px}#mapFull #hrUst button{width:40px;height:40px}#mapFull #hrUst #mapSearch{padding:0 11px;gap:7px}}';

  const POP = { mapSearch: 'w2search', mapYer: 'w2yer', mapHelp: 'w2help' };
  function dugme(id, ic, ad) {
    const b = el(id); if (!b) return null;
    b.className = ''; b.innerHTML = ic; b.title = ad; b.setAttribute('aria-label', ad); return b;
  }
  function kur() {
    const sc = el('mapScroll'); if (!sc || el('hrUst') || !el('mapSearch') || !el('mapYer')) return;
    const st = document.createElement('style'); st.id = 'hrUstSt'; st.textContent = CSS; document.head.appendChild(st);
    const kutu = function (id, c) { const d = document.createElement('div'); d.id = id; c.forEach(function (x) { if (x) d.appendChild(x); }); sc.appendChild(d); return d; };
    const ara = dugme('mapSearch', IK.ara, L('Hedef ara ya da koordinata git', 'Search targets or go to coordinates'));
    ara.insertAdjacentHTML('beforeend', '<span class="hrAy">' + (window.innerWidth < 370 ? L('Ara', 'Search') : L('Haritada ara', 'Search map')) + '</span><span class="hrKo"></span>');
    ara.onclick = function () { const p = el('w2search'); if (p && !p.classList.contains('hide')) p.classList.add('hide'); else w2SearchOpen(); };
    kutu('hrUst', [ara, dugme('mapYer', IK.yer, L('Yer imleri', 'Bookmarks')), dugme('mapHelp', IK.yardim, L('Harita nasıl kullanılır', 'How to use the map')), dugme('mapClose', IK.kapat, L('Kapat', 'Close'))]);
    kutu('hrSol', [el('w2guide'), el('hrSef'), el('avCip')]);
    const zm = document.createElement('div'); zm.className = 'hrZm';
    [dugme('mapZi', IK.arti, L('Yakınlaş', 'Zoom in')), dugme('mapZo', IK.eksi, L('Uzaklaş', 'Zoom out'))].forEach(function (b) { if (b) zm.appendChild(b); });
    // Gök Diyarı'na geçiş (gokdiyari.js)
    const gk = document.createElement('button'); gk.id = 'mapGok'; gk.type = 'button'; gk.hidden = true; gk.innerHTML = '<img src="kucuk-krallik/ikon/gk-gok.webp" alt=""><span>' + L('Gök', 'Sky') + '</span>'; gk.setAttribute('aria-label', L('Gök Diyarı haritasına geç', 'Switch to the Sky Realm map')); gk.onclick = function () { if (typeof gokCik === 'function') gokCik(); };
    kutu('hrSag', [gk, dugme('mapHome', IK.ev, L('Kaleme dön', 'Back to my castle')), zm]);
    Object.keys(POP).forEach(function (id) {
      const p = el(POP[id]), b = el(id); if (!p || !b) return;
      const yaz = function () { b.setAttribute('aria-expanded', p.classList.contains('hide') ? 'false' : 'true'); };
      new MutationObserver(yaz).observe(p, { attributes: true, attributeFilter: ['class'] }); yaz();
    });
  }
  if (typeof w2Ui === 'function') { const u0 = w2Ui; w2Ui = function () { const r = u0.apply(this, arguments); try { kur(); } catch (e) { } return r; }; }

  // her karede: ortadaki koordinat ve sağ sütunun mini haritaya göre yeri (yalnız değişince yazılır)
  let sonK = '', sonY = '';
  if (typeof hrEkranCiz === 'function') {
    const h0 = hrEkranCiz;
    window.hrEkranCiz = hrEkranCiz = function (c, cw, ch) {
      const r = h0.apply(this, arguments);
      try {
        const t = hrTileAt(wcam.x, wcam.y), k = t[0] >= 0 && t[1] >= 0 && t[0] < WN && t[1] < WN ? t[0] + ':' + t[1] : '—';
        if (k !== sonK) { const e = document.querySelector('#mapSearch .hrKo'); if (e) { e.textContent = k; sonK = k; } }
        const gk = el('mapGok'), gv = typeof gokAcik === 'function' && gokAcik(); if (gk && gk.hidden === gv) gk.hidden = !gv;
        const m = typeof hrMiniYer === 'function' ? hrMiniYer() : null, alt = m ? ch - m.y + 8 : 12, kis = ch - alt < 220 ? 1 : 0, y = alt + '|' + kis;
        if (y !== sonY) { const s = el('hrSag'); if (s) { s.style.bottom = alt + 'px'; s.classList.toggle('hrKis', !!kis); sonY = y; } }
      } catch (e) { }
      return r;
    };
  }
})();
