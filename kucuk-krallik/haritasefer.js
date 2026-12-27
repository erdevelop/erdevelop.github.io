/* Küçük Krallık · haritada sol üstte mevcut seferler listesi (17.325)
   Koordinat rozetinin altında yoldaki ordular: ne yaptığı, hedef, kalan süre.
   Satıra dokununca harita o orduya kayar ve ordu kartı açılır. Başlık listeyi gizler/açar. */
(function () {
  'use strict';
  const GIZ = 'kkHrSefGiz';
  let el = null, sonH = '', sonT = 0;
  const gizli = function () { try { return localStorage.getItem(GIZ) === '1'; } catch (e) { return false; } };
  const esc = function (s) { return typeof kkEsc === 'function' ? kkEsc(String(s)) : String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  const L = function (tr, en) { return typeof kkL === 'function' ? kkL(tr, en) : tr; };

  function kur() {
    if (el && document.body.contains(el)) return el;
    const sc = document.getElementById('mapScroll'); if (!sc) return null;
    if (!document.getElementById('hrSefSt')) {
      const st = document.createElement('style'); st.id = 'hrSefSt';
      st.textContent = '#hrSef{position:absolute;left:10px;top:40px;z-index:2;display:flex;flex-direction:column;align-items:flex-start;gap:4px;max-width:min(240px,calc(100% - 20px));pointer-events:none}' +
        '#hrSef.hide{display:none}' +
        '#hrSef button{pointer-events:auto;display:flex;align-items:center;gap:6px;max-width:100%;border:0;margin:0;padding:4px 10px;border-radius:12px;background:rgba(40,30,20,.62);color:#fbf1de;font:600 12px Nunito,system-ui,sans-serif;line-height:16px;text-align:left;cursor:pointer;box-shadow:none;min-height:24px}' +
        '#hrSef button:active{background:rgba(40,30,20,.8)}' +
        '#hrSef .hsb{font-weight:800}' +
        '#hrSef .hsr.on{outline:2px solid #FFD666;outline-offset:-1px}' +
        '#hrSef .hsa{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
        '#hrSef .hss{flex:none;font-variant-numeric:tabular-nums;color:#FFE3A3}' +
        '#hrSef .hsg{flex:none;opacity:.8;font-size:10px}';
      document.head.appendChild(st);
    }
    el = document.createElement('div'); el.id = 'hrSef'; el.className = 'hide';
    el.setAttribute('aria-label', L('Mevcut seferler', 'Current marches'));
    (document.getElementById('hrSol') || sc).appendChild(el); // 17.386: sol sütun (haritaust.js)
    el.addEventListener('click', function (e) {
      const b = e.target.closest('button'); if (!b) return;
      e.preventDefault(); e.stopPropagation();
      try { sfx('tap'); } catch (x) { }
      if (b.dataset.hsg != null) { try { localStorage.setItem(GIZ, gizli() ? '0' : '1'); } catch (x) { } sonH = ''; guncelle(true); return; }
      const id = b.dataset.hrsf; if (!id) return;
      const m = (S.sefer || []).find(function (x) { return String(x.id) === id; }); if (!m) return;
      if (typeof kkSeferOdak === 'function') kkSeferOdak(m.id);
      window.selKind = 'sefer'; window.selSefer = m.id;
      try { render(); } catch (x) { }
      sonH = ''; guncelle(true);
    });
    return el;
  }

  function ikon(m) { return m.ph === 'work' ? '⛏️' : m.ph === 'go' ? (m.res ? '🛒' : '⚔️') : (m.loot ? '📦' : '↩️'); }
  function ne(m) { return m.ph === 'go' ? L('varış', 'arrives') : m.ph === 'work' ? L('topluyor', 'gathering') : L('dönüş', 'home'); }

  function guncelle(zorla) {
    if (!window.mapOpen) return;
    const now = Date.now(); if (!zorla && now - sonT < 450) return; sonT = now;
    const d = kur(); if (!d) return;
    const A = (S.sefer || []).filter(function (m) { return m.kind !== 'gok'; }); // gök seferleri gök haritasında
    const kapali = !wTerHazir() || (typeof krhAcikMi === 'function' && krhAcikMi());
    if (!A.length || kapali) { if (!d.classList.contains('hide')) d.classList.add('hide'); return; }
    d.classList.remove('hide');
    const gz = gizli(), mx = typeof sefMax === 'function' ? sefMax() : 0, sy = A.length;
    // yapı (satırlar, seçim, ad) değişince yeniden kurulur; yalnız süre değişince metin yerinde güncellenir
    // (dokunuş sırasında düğme yenilenirse telefonda tıklama kaybolur)
    const yap = [gz ? 1 : 0, mx, sy, window.selKind === 'sefer' ? String(window.selSefer) : ''];
    const sat = gz ? [] : A.map(function (m) {
      let ad = ''; try { ad = typeof seferAd === 'function' ? seferAd(m) : ''; if (typeof kkT === 'function') ad = kkT(ad); } catch (x) { }
      yap.push(m.id + ':' + m.ph + ':' + ikon(m) + ':' + ad);
      return { m: m, ad: ad, sure: ne(m) + ' ' + tm(Math.max(0, Math.round((m.t1 - now) / 1000))) };
    });
    const key = yap.join('|');
    if (key !== sonH) {
      let h = '<button type="button" class="hsb" data-hsg="1" aria-expanded="' + (gz ? 'false' : 'true') + '" title="' + esc(gz ? L('Seferleri göster', 'Show marches') : L('Seferleri gizle', 'Hide marches')) + '">🚩 ' + esc(L('Seferler', 'Marches')) + ' ' + (mx ? sy + '/' + mx : A.length) + ' <span class="hsg">' + (gz ? '▸' : '▾') + '</span></button>';
      sat.forEach(function (r) {
        const sec = window.selKind === 'sefer' && String(window.selSefer) === String(r.m.id);
        h += '<button type="button" class="hsr' + (sec ? ' on' : '') + '" data-hrsf="' + esc(r.m.id) + '" title="' + esc(L('Haritada göster', 'Show on map')) + '"><span>' + ikon(r.m) + '</span><span class="hsa">' + esc(r.ad || L('Sefer', 'March')) + '</span><span class="hss"></span></button>';
      });
      d.innerHTML = h; sonH = key;
    }
    const ss = d.querySelectorAll('.hss');
    sat.forEach(function (r, i) { const e = ss[i]; if (e && e.textContent !== r.sure) e.textContent = r.sure; });
  }
  window.hrSeferGuncelle = guncelle;

  if (typeof hrEkranCiz === 'function') {
    const eski = hrEkranCiz;
    window.hrEkranCiz = hrEkranCiz = function () {
      const r = eski.apply(this, arguments);
      try { guncelle(false); } catch (e) { }
      return r;
    };
  }
})();
