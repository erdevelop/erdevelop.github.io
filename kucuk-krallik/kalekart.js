/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* 17.176: Haritada kendi kalene dokununca açılan kartta işlem düğmeleri (Erdal)
   · İlk satır: 🏘️ Şehir (kale şehrine dön), 🛡️ Kalkan (Barış kalkanı, çantadakini kullan; yoksa dükkan),
     🎨 Görünüm (Lord > Kale > Kale görünümü), ⚔️ Birlikler (Ordu > Birlikler), ⋯ Daha.
   · Daha: 🔮 Koruma kubbesi (Simya Sv 15; hazırsa büyüyü yapar), 🏰 Taşı (nasıl taşınacağını söyler), 🎒 Çanta.
   · Kalkan ve kubbe iki dokunuşla (5 sn içinde ikinci dokunuş onaylar). Kalkan sürerken kartta kalan süre görünür.
   · Haritanın sol alttaki Geri düğmesi, kart açıkken kartın hemen üstüne çıkar; kartın yazılarını örtmez. */
(function () {
  if (typeof w2Card !== 'function') return;
  const ONAY = 5000;
  let daha = false, onay = null;

  function kalSon() { const o = S.oy || {}; return Math.max(S.kalkan || 0, o.kal || 0); }
  function sure(ms) { return typeof kkSure === 'function' ? kkSure(ms) : Math.ceil(ms / 60000) + kkL(' dk', ' min'); }
  function kubbe() { try { return SIM_BUYU.find(function (x) { return x.id === 'kubbe'; }) || null; } catch (e) { return null; } }
  function kubbeAcik() { const B = kubbe(); try { return !!(B && simAcik() && sim().lv >= B.lv); } catch (e) { return false; } }
  function kubbeKalan() { try { return Math.max(0, (sim().b.kubbe || 0) - Date.now()); } catch (e) { return 0; } }
  function onayli(k) { return !!(onay && onay.k === k && Date.now() - onay.t < ONAY); }
  function dg(k, ic, ad, ek) {
    ek = ek || {};
    return '<button type="button" class="kkkB' + (ek.on ? ' kgcOn' : '') + (ek.sec ? ' kkkSec' : '') + '" data-kkk="' + k + '"' + (ek.dis ? ' disabled' : '') + ' title="' + kkEsc(ek.t || ad) + '">' +
      '<span class="kkkI">' + ic + (ek.roz != null ? '<em>' + ek.roz + '</em>' : '') + '</span><small>' + kkEsc(ad) + '</small></button>';
  }
  function sekmeAcik(t) { if (typeof kkSekmeAcik === 'function') try { return !!kkSekmeAcik(t); } catch (e) { } const tb = document.querySelector('#tabs .tab[data-t="' + t + '"]'); return !!tb && !tb.classList.contains('kkGizli') && !tb.classList.contains('hide'); }
  function html() {
    const now = Date.now(), ks = kalSon(), kn = (S.canta && S.canta.kalkan) || 0;
    let h = '';
    if (ks > now) h += '<p class="eff kkkDur">🛡️ ' + kkL('Kalkan açık: ', 'Shield up: ') + '<b>' + sure(ks - now) + '</b></p>';
    h += '<div class="kkkS">' +
      dg('sehir', '🏘️', kkL('Şehir', 'City'), { t: kkL('Kale şehrine git', 'Go to your castle city') }) +
      dg('kalkan', '🛡️', onayli('kalkan') ? kkL('Emin?', 'Sure?') : kkL('Kalkan', 'Shield'), { on: onayli('kalkan'), roz: kn, t: kn ? kkL('Barış kalkanı kullan (8 sa baskın yok)', 'Use a Peace shield (no raids for 8 h)') : kkL('Çantanda kalkan yok: dükkana git', 'No shield in your bag: open the shop') }) +
      (sekmeAcik('l') ? dg('gorunum', '🎨', kkL('Görünüm', 'Look'), { t: kkL('Kale görünümünü değiştir', 'Change your castle’s look') }) : '') +
      (sekmeAcik('o') ? dg('takim', '⚔️', kkL('Birlikler', 'Squads'), { t: kkL('Ordu birlikleri ve komutanlar', 'Army squads and commanders') }) : '') +
      dg('daha', daha ? '▴' : '⋯', daha ? kkL('Az', 'Less') : kkL('Daha', 'More'), { sec: daha }) + '</div>';
    if (daha) {
      h += '<div class="kkkS">';
      if (kubbeAcik()) {
        const kl = kubbeKalan();
        h += dg('kubbe', '🔮', kl > 0 ? sure(kl) : onayli('kubbe') ? kkL('Emin?', 'Sure?') : kkL('Kubbe', 'Dome'), { on: onayli('kubbe'), dis: kl > 0, t: kkL('Koruma kubbesi büyüsü (Simya kulesi)', 'Warding dome spell (Alchemy tower)') });
      }
      h += dg('tasi', '🏰', kkL('Taşı', 'Move'), { t: kkL('Kaleyi başka yere taşı', 'Move your castle') }) +
        dg('canta', '🎒', kkL('Çanta', 'Bag')) + '</div>';
    }
    return h;
  }

  const eskiC = w2Card;
  w2Card = function () {
    let h = eskiC.apply(this, arguments);
    try {
      if (window.selKind === 'me' && typeof h === 'string' && /<\/article>\s*$/.test(h)) {
        // butonlar ordu satırının hemen altında, sefer listesi ve Son sefer'in üstünde
        const blok = '<div class="kkkW">' + html() + '</div>', i = h.indexOf('</p>');
        h = i > 0 ? h.slice(0, i + 4) + blok + h.slice(i + 4) : h.replace(/<\/article>\s*$/, blok + '</article>');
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
  function yap(k) {
    if (k === 'daha') { daha = !daha; onay = null; try { sfx('tap'); } catch (e) { } return taze(); }
    if (k === 'sehir') { kapat(); setTimeout(function () { try { if (typeof hudEve === 'function') hudEve(); } catch (e) { } }, 60); return; }
    if (k === 'gorunum') return git('l', '#klv', function () {
      // Lord sekmesi ilk açılışta kendi alt bölümüne dönebiliyor: Kale bölümünü bir kez daha seç
      setTimeout(function () { try { if (typeof atSec === 'function' && atSecili.l !== 'kale') atSec('l', 'kale', false); const el = $('klv'); if (el) el.scrollIntoView({ block: 'start' }); } catch (e) { } }, 400);
    });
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
      if (!kubbeAcik() || kubbeKalan() > 0) return;
      if (!onayli('kubbe')) { onay = { k: 'kubbe', t: Date.now() }; try { sfx('tap'); } catch (e) { } return taze(); }
      onay = null; try { simBuyu('kubbe'); } catch (e) { } return taze();
    }
  }
  document.addEventListener('click', function (e) {
    const b = e.target && e.target.closest ? e.target.closest('[data-kkk]') : null; if (!b) return;
    e.preventDefault(); e.stopPropagation(); if (b.disabled) return; yap(b.dataset.kkk);
  }, true);
  // onay 5 sn sonra düşer; kalkan / kubbe sayacı dakikada bir tazelenir
  let sonDk = 0;
  setInterval(function () {
    if (!window.mapOpen || window.selKind !== 'me') return;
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
    '#kmselBig .kkkS{display:flex;gap:6px}#kmselBig .kkkS>.kkkB{flex:1 1 0}#kmselBig .kkkS:not(:first-of-type)>.kkkB{flex:0 1 calc((100% - 24px)/5)}#kmselBig .kkkS+.kkkS{margin-top:6px}' +
    '#kmselBig .kkkB{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;min-height:44px;min-width:0;padding:5px 2px!important;border-radius:12px;font:inherit;line-height:1.1}' +
    '#kmselBig .kkkB small{font-size:11px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}' +
    '#kmselBig .kkkI{position:relative;font-size:18px;line-height:1}#kmselBig .kkkI em{position:absolute;top:-6px;right:-12px;min-width:16px;height:16px;padding:0 3px;border-radius:8px;background:#C0563F;color:#fff;font:800 10px/16px system-ui,sans-serif;font-style:normal}' +
    '#kmselBig .kkkSec{outline:2px solid var(--gold,#f5d27a)}' +
    // Geri artık kartın üstünde: kart satırlarında ona yer ayırmaya gerek yok
    '#kmselBig .card>.foot{padding-left:0}';
  document.head.appendChild(st);
})();
