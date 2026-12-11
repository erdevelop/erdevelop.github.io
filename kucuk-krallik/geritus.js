/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Alt Geri düğmesi ve telefonun geri tuşu (17.27, 17.28: Ayarlar, Oyun hakkında, Kılavuz)
   Posta kutusu, dünya haritası, Ayarlar, Oyun hakkında ve Oyun kılavuzunun altına başparmakla erişilen "‹ Geri" düğmesi gelir. Postada mektup açıksa listeye,
   değilse oyuna döner; haritada önce arama penceresini, sonra haritayı kapatır.
   Açılınca tarayıcı geçmişine bir adım eklenir: telefonun (ya da tarayıcının) geri tuşu sayfadan çıkmak yerine
   aynı işi yapar. X ya da Geri ile kapatınca o adım geri alınır. */
(function () {
  const st = document.createElement('style'); st.id = 'kkGeriTus';
  st.textContent =
    '.kkAltGeri{flex:0 0 auto;display:flex;justify-content:center;padding:8px 12px calc(8px + env(safe-area-inset-bottom,0px));border-top:1px solid var(--line);background:var(--card,var(--bg))}' +
    '.kkAltGeri button{width:min(420px,100%);min-height:44px;font-size:15px;font-weight:800;display:flex;align-items:center;justify-content:center;gap:6px}' +
    '.kkAltGeri button b{font-size:22px;line-height:1;margin-top:-2px}' +
    '#postaKutu{padding-bottom:max(10px,env(safe-area-inset-bottom,0px))}#postaKutu .pk-ic{flex:1 1 auto;min-height:0}#postaKutu .kkAltGeri{padding-bottom:8px}' +
    '#mapFull #kmselBig{padding-bottom:10px}#mapFull #kmselBig:empty{display:none}' +
    '#ayarModal .amodal-box>.kkAltGeri{position:sticky;bottom:calc(-16px - env(safe-area-inset-bottom,0px));margin:14px -16px calc(-16px - env(safe-area-inset-bottom,0px));z-index:2}' +
    '#hkM>.kkAltGeri,#kvM>.kkAltGeri{margin-top:auto}' +
    ':root:not([data-ui="sade"]) .kkAltGeri{background:linear-gradient(180deg,var(--woodA,#6b4a2b),var(--woodB,#4a321c));border-top:2px solid var(--woodE,#2e1f12)}';
  document.head.appendChild(st);

  function L(tr, en) { return typeof kkL === 'function' ? kkL(tr, en) : tr; }
  function acik(id) { const e = document.getElementById(id); return !!(e && !e.classList.contains('hide')); }
  function dugme(id) {
    const d = document.createElement('div'); d.className = 'kkAltGeri';
    d.innerHTML = '<button type="button" id="' + id + '"><b>‹</b><span></span></button>';
    return d;
  }
  function yaz(b) { if (!b) return; const s = b.querySelector('span'), t = L('Geri', 'Back'); if (s.textContent !== t) s.textContent = t; b.setAttribute('aria-label', t); }

  /* ---- geçmiş: açık her katman için bir adım ---- */
  const yigin = []; let yut = 0;
  function it(k) { if (yigin.indexOf(k) >= 0) return; yigin.push(k); try { history.pushState(Object.assign({}, history.state, { kkGt: k }), ''); } catch (e) { } }
  function cek(k) {
    const i = yigin.indexOf(k); if (i < 0) return;
    if (i === yigin.length - 1) { yigin.pop(); if (history.state && history.state.kkGt === k) { yut++; try { history.back(); } catch (e) { yut--; } } }
    else yigin.splice(i, 1);
  }
  window.addEventListener('popstate', function () {
    if (yut) { yut--; return; }
    const k = yigin.pop(); if (!k) return;
    if (window.kkSahneAkt) { it(k); return; } // savaş sahnesi oynarken dokunma
    if (k === 'posta' && acik('postaKutu')) {
      if (typeof kkPostaAcikId !== 'undefined' && kkPostaAcikId && typeof postaCiz === 'function') { kkPostaAcikId = null; postaCiz(); it('posta'); return; }
      kapatPosta(true);
    } else if (k === 'harita' && acik('mapFull')) {
      const ws = document.getElementById('w2search'); if (ws && !ws.classList.contains('hide')) { ws.classList.add('hide'); it('harita'); return; }
      kapatHarita(true);
    } else if (KAT[k] && acik(k)) { katGecmis = k; try { KAT[k].kapat(); } finally { katGecmis = null; } }
  });

  /* ---- kendi kendine açılıp kapanan pencereler: hide sınıfını izle ---- */
  const KAT = {
    ayarModal: { kutu: function (m) { return m.querySelector('.amodal-box'); }, kapat: function () { const c = document.getElementById('ayarClose'); if (c) c.click(); else document.getElementById('ayarModal').classList.add('hide'); } },
    hkM: { sec: '.hkb', kapat: function () { if (typeof hakkindaKapat === 'function') hakkindaKapat(); else document.getElementById('hkM').classList.add('hide'); } },
    kvM: { sec: '.kvg', kapat: function () { if (typeof kvzKapat === 'function') kvzKapat(); else document.getElementById('kvM').classList.add('hide'); } }
  };
  let katGecmis = null;
  function katKur(id) {
    const m = document.getElementById(id), k = KAT[id]; if (!m || m._gt || (k.sec && !m.querySelector(k.sec))) return; // hkM adını açılış hikâyesi de kullanır
    m._gt = 1;
    const kutu = (k.kutu && k.kutu(m)) || m, bid = id + 'AltGeri';
    let b = document.getElementById(bid);
    if (!b) { const d = dugme(bid); kutu.appendChild(d); b = d.firstChild; b.addEventListener('click', function (e) { e.stopPropagation(); k.kapat(); }); }
    const bak = function () {
      if (kutu.lastElementChild !== b.parentNode) kutu.appendChild(b.parentNode); // içerik yeniden yazılırsa en alta al
      yaz(b);
      if (acik(id)) it(id);
      else { if (katGecmis === id) { const i = yigin.indexOf(id); if (i >= 0) yigin.splice(i, 1); } else cek(id); }
    };
    new MutationObserver(bak).observe(m, { attributes: true, attributeFilter: ['class'] });
    bak();
  }
  function katAra() { Object.keys(KAT).forEach(katKur); }
  katAra();
  new MutationObserver(function (L) { for (let i = 0; i < L.length; i++) if (L[i].addedNodes.length) { katAra(); return; } }).observe(document.body, { childList: true });

  /* ---- posta kutusu ---- */
  let pKapat = null, hKapat = null, gecmisten = false;
  function kapatPosta(g) { gecmisten = !!g; try { window.postaKapat(); } finally { gecmisten = false; } }
  function kapatHarita(g) { gecmisten = !!g; try { window.mapKapa(); } finally { gecmisten = false; } }
  function postaKur() {
    const box = document.querySelector('#postaKutu .pk-box'); if (!box || document.getElementById('pkAltGeri')) { yaz(document.getElementById('pkAltGeri')); return; }
    const d = dugme('pkAltGeri'); box.appendChild(d); yaz(d.firstChild);
    d.firstChild.addEventListener('click', function (e) {
      e.stopPropagation();
      if (typeof kkPostaAcikId !== 'undefined' && kkPostaAcikId) { kkPostaAcikId = null; postaCiz(); return; }
      window.postaKapat();
    });
  }
  if (typeof window.postaAc === 'function' && typeof window.postaKapat === 'function') {
    const pAc = window.postaAc; pKapat = window.postaKapat;
    window.postaAc = function () { const r = pAc.apply(this, arguments); postaKur(); if (acik('postaKutu')) it('posta'); return r; };
    window.postaKapat = function () { const ac = acik('postaKutu'); const r = pKapat.apply(this, arguments); if (ac && !gecmisten) cek('posta'); else if (gecmisten) { const i = yigin.indexOf('posta'); if (i >= 0) yigin.splice(i, 1); } return r; };
  }

  /* ---- dünya haritası ---- */
  function haritaKur() {
    const m = document.getElementById('mapFull'); if (!m) return;
    let b = document.getElementById('mapAltGeri');
    if (!b) {
      const d = dugme('mapAltGeri'); m.appendChild(d); b = d.firstChild;
      b.addEventListener('click', function () {
        const ws = document.getElementById('w2search'); if (ws && !ws.classList.contains('hide')) { ws.classList.add('hide'); return; }
        window.mapKapa();
      });
    }
    yaz(b);
  }
  if (typeof window.mapAc === 'function' && typeof window.mapKapa === 'function') {
    const hAc = window.mapAc; hKapat = window.mapKapa;
    window.mapAc = function () { const r = hAc.apply(this, arguments); haritaKur(); if (acik('mapFull')) it('harita'); return r; };
    window.mapKapa = function () { const ac = acik('mapFull'); const r = hKapat.apply(this, arguments); if (ac && !gecmisten) cek('harita'); else if (gecmisten) { const i = yigin.indexOf('harita'); if (i >= 0) yigin.splice(i, 1); } return r; };
    // düğmeler eski işlevlere doğrudan bağlı: yenilerine yönlendir
    ['mapBtn', 'mapBtn2'].forEach(function (i) { const b = document.getElementById(i); if (b && b.onclick === hAc) b.onclick = window.mapAc; });
    const x = document.getElementById('mapClose'); if (x && x.onclick === hKapat) x.onclick = window.mapKapa;
  }
})();
