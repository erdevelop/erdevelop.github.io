/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Alt Geri düğmesi ve telefonun geri tuşu (17.27, 17.28: Ayarlar, Oyun hakkında, Kılavuz)
   Posta kutusu, dünya haritası, Ayarlar, Oyun hakkında ve Oyun kılavuzunun altına başparmakla erişilen "‹ Geri" düğmesi gelir. Postada mektup açıksa listeye,
   değilse oyuna döner; haritada önce arama penceresini, sonra haritayı kapatır.
   Açılınca tarayıcı geçmişine bir adım eklenir: telefonun (ya da tarayıcının) geri tuşu sayfadan çıkmak yerine
   aynı işi yapar. X ya da Geri ile kapatınca o adım geri alınır.
   17.99: Erdal "her menüye sol alta geri tuşu" dedi: alt şerit yerine her pencerede sol altta sabit, yuvarlak Geri düğmesi
   (ana ekran düğmeleriyle aynı görünüm). Bölüm ekranlarında (html.hudBol) da aynı düğme kale ekranına döndürür (hud.js hudEve). */
(function () {
  const st = document.createElement('style'); st.id = 'kkGeriTus';
  st.textContent =
    '.kkAltGeri{flex:0 0 auto;display:flex;justify-content:center;padding:8px 12px calc(8px + env(safe-area-inset-bottom,0px));border-top:1px solid var(--line);background:var(--card,var(--bg))}' +
    '.kkAltGeri button{width:min(420px,100%);min-height:44px;font-size:15px;font-weight:800;display:flex;align-items:center;justify-content:center;gap:6px}' +
    '.kkAltGeri button b{font-size:22px;line-height:1;margin-top:-2px}' +
    '#postaKutu{padding-bottom:max(10px,env(safe-area-inset-bottom,0px))}#postaKutu .pk-ic{flex:1 1 auto;min-height:0}#postaKutu .kkAltGeri{padding-bottom:8px}' +
    '#mapFull #kmselBig{padding-bottom:10px}#mapFull #kmselBig:empty{display:none}' +
    '#ayarModal .amodal-box>.kkAltGeri{position:sticky;bottom:calc(-16px - env(safe-area-inset-bottom,0px));margin:14px -16px calc(-16px - env(safe-area-inset-bottom,0px));z-index:2}' +
    '#hkM>.kkAltGeri,#kvM>.kkAltGeri,#ansM>.kkAltGeri{margin-top:auto}' +
    ':root:not([data-ui="sade"]) .kkAltGeri{background:linear-gradient(180deg,var(--woodA,#6b4a2b),var(--woodB,#4a321c));border-top:2px solid var(--woodE,#2e1f12)}' +
    // 17.99: sol altta yuvarlak Geri (şerit yok)
    'html body .kkAltGeri{position:fixed!important;left:max(12px,env(safe-area-inset-left,0px));right:auto;bottom:calc(12px + env(safe-area-inset-bottom,0px))!important;top:auto;margin:0!important;padding:0!important;border:0!important;background:none!important;z-index:30;pointer-events:none;display:block}' +
    'html body .kkAltGeri button,#kkGeriB{pointer-events:auto;width:58px!important;height:58px!important;min-height:0!important;min-width:0!important;padding:0!important;margin:0;border-radius:50%!important;display:flex!important;flex-direction:column;align-items:center;justify-content:center;gap:0!important;background:radial-gradient(circle at 40% 35%,#5a4330,#2a1d13 75%)!important;border:2.5px solid #d9b25c!important;box-shadow:0 0 0 2px #3b2a17,0 4px 10px rgba(0,0,0,.55),inset 0 2px 4px rgba(255,255,255,.2)!important;color:#f6ead0!important;text-shadow:0 1px 2px #000;font:800 10px/1 system-ui,sans-serif!important;letter-spacing:0;text-transform:none;cursor:pointer}' +
    'html body .kkAltGeri button b,#kkGeriB b{font-size:30px!important;line-height:.8!important;margin:-4px 0 2px!important;font-weight:900;color:#f5d27a}' +
    'html body .kkAltGeri button:active,#kkGeriB:active{transform:scale(.93)}' +
    '#kkGeriB{position:fixed;z-index:64;left:max(10px,env(safe-area-inset-left,0px));bottom:calc(8px + env(safe-area-inset-bottom,0px));display:none!important}html.hudBol #kkGeriB{display:flex!important}' +
    'html.kkTamAcik #kkGeriB,html.mapOpen #kkGeriB{display:none!important}' +
    // bölüm ekranında alt sekmeler düğmeye yer açar; pencerelerin sonu düğmenin altında kalmasın
    'html.hudBol body.kkAlt nav#tabs{padding-left:calc(max(10px,env(safe-area-inset-left,0px)) + 66px)!important}' +
    '#kkM .kkmk:has(#tkPanel){padding-bottom:calc(76px + env(safe-area-inset-bottom,0px))}' +
    '#ayarModal .amodal-box{padding-bottom:calc(80px + env(safe-area-inset-bottom,0px))}#hkM,#kvM{padding-bottom:calc(76px + env(safe-area-inset-bottom,0px))}#postaKutu .pk-box{padding-bottom:calc(72px + env(safe-area-inset-bottom,0px))}';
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
  // 17.392: history.back() hemen işlemez; bir pencere kapanıp aynı anda öbürü açılırsa (Toprak ↔ Gök) yeni adım, geri adım bitince eklenir
  const bekle = [];
  function it(k) { if (yigin.indexOf(k) >= 0) return; yigin.push(k); if (yut) bekle.push(k); else adim(k); }
  function adim(k) { try { history.pushState(Object.assign({}, history.state, { kkGt: k }), ''); } catch (e) { } }
  function cek(k) {
    const i = yigin.indexOf(k); if (i < 0) return;
    const j = bekle.indexOf(k); if (j >= 0) { bekle.splice(j, 1); yigin.splice(i, 1); return; }
    if (i === yigin.length - 1) { yigin.pop(); if (history.state && history.state.kkGt === k) { yut++; try { history.back(); } catch (e) { yut--; } } }
    else yigin.splice(i, 1);
  }
  window.kkGtIt = it; window.kkGtCek = cek;
  window.addEventListener('popstate', function () {
    if (yut) { yut--; if (!yut) bekle.splice(0).forEach(adim); return; }
    // 17.246: sohbet penceresi kendi geçmiş kaydını açar/kapatır (sohbet.js); haritanın üstünde açıkken geri haritayı kapatmasın
    if ((typeof sk !== 'undefined' && sk.acik) || Date.now() - (window._skPop || 0) < 700) { window._skPop = 0; return; }
    const k = yigin.pop(); if (!k) return;
    if (window.kkSahneAkt) { it(k); return; } // savaş sahnesi oynarken dokunma
    if (k.indexOf('atla') === 0) { // 17.309: bir düğme başka ekrana atlatmıştı: geldiğin ekrana dön
      const s = ATLA[k]; delete ATLA[k];
      if (s) geriDon(s);
      else if (yigin.length) { try { history.back(); } catch (e) { } } // eskimiş kayıt: bir adım daha
      else if (document.documentElement.classList.contains('hudBol') && typeof hudEve === 'function') hudEve();
      return;
    }
    if (k === 'svk') { // 17.358: Savaş › Hedefler kutularının içi (savaskutu.js)
      if (typeof svkGeri === 'function' && svkGeri()) { if (svkNe() !== 'ana') it('svk'); }
      else if (yigin.length) { try { history.back(); } catch (e) { } }
      else if (document.documentElement.classList.contains('hudBol') && typeof hudEve === 'function') hudEve();
      return;
    }
    if (k === 'skt') { // 17.362: kutucuklu sayfada açık kutu (sayfakutu.js)
      if (typeof sktGeri === 'function' && sktGeri()) return;
      if (yigin.length) { try { history.back(); } catch (e) { } }
      else if (document.documentElement.classList.contains('hudBol') && typeof hudEve === 'function') hudEve();
      return;
    }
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
    // 17.389: resimli kutuların penceresi (kutular.js) yuvarlak düğme almaz, telefonun geri tuşuyla kapanır (gecmis)
    // 17.103: Etkinlikler (küçük kkM penceresi; yalnız içinde etkinlik paneli varken)
    kkM: { kutu: function (m) { return m.querySelector('.kkmk'); }, goster: function (m) { return !!m.querySelector('#tkPanel'); }, gecmis: function (m) { return !!m.querySelector('#kutPen'); }, kapat: function () { if (typeof kkMKapat === 'function') kkMKapat(); else document.getElementById('kkM').classList.add('hide'); } },
    // 17.227: krallıklar haritası (krallikharita.js)
    krhM: { kapat: function () { if (typeof krhKapat === 'function') krhKapat(); else document.getElementById('krhM').classList.add('hide'); } },
    kvM: { sec: '.kvg', kapat: function () { if (typeof kvzKapat === 'function') kvzKapat(); else document.getElementById('kvM').classList.add('hide'); } },
    // 17.287: Ansiklopedi (ansiklopedi.js)
    ansM: { sec: '.ansG', kapat: function () { if (typeof ansKapat === 'function') ansKapat(); else document.getElementById('ansM').classList.add('hide'); } },
    // 17.379: büyü bulmacası (bulmaca.js)
    bmM: { sec: '.bmIc', kapat: function () { if (typeof bmKapat === 'function') bmKapat(); else document.getElementById('bmM').classList.add('hide'); } },
    // Gök Diyarı haritası ve Gök Kalesi (gokdiyari.js, ikincisehir.js)
    gokM: { kapat: function () { if (typeof gokKapat === 'function') gokKapat(); else document.getElementById('gokM').classList.add('hide'); } },
    iseM: { sec: '.iseIc', kapat: function () { if (typeof iseKapat === 'function') iseKapat(); else document.getElementById('iseM').classList.add('hide'); } },
    // 17.395: halk seçimi (fraksiyon.js): kendi düğmesi var, telefonun geri tuşu da kapatır; giriş hikâyesinde seçim zorunlu
    frkM: { goster: function () { return false; }, gecmis: function () { return typeof _frkSon !== 'undefined' && !!_frkSon && !_frkSon.ilk; }, kapat: function () { if (typeof frkKapat === 'function') frkKapat(); } },
    // 17.336: Öneri / Hata bildir (oneri.js)
    onrM: { sec: '.onrB', kapat: function () { if (typeof onrKapat === 'function') onrKapat(); else document.getElementById('onrM').classList.add('hide'); } }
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
      const gor = !k.goster || k.goster(m); b.parentNode.style.display = gor ? '' : 'none';
      if (acik(id) && (gor || (k.gecmis && k.gecmis(m)))) it(id);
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

  /* ---- 17.309: atlama yığını (Erdal: "geri tuşları bir önceki ekranı göstersin")
     Bir düğme oyuncuyu başka bir bölüme atlatırsa (Birlik oluştur, kartlardaki Git, yeni açılan kartı, çağ şartı, rapordan hedefe...)
     atlamadan önceki ekran (bölüm, alt sekme, seçili hedef, harita açık mı, kaydırma) saklanır. Sol alttaki Geri ve telefonun
     geri tuşu önce oraya döndürür. Genel kural: kullanıcının dokunuşundan kısa süre sonra kodla (isTrusted değil) yapılan bölüm
     değişikliği atlamadır; ana ekran düğmeleri, alt çubuk, sekme şeridi ve Geri'nin kendisi normal gezinmedir ve yığını temizler. */
  const ATLA = {}; let atlaN = 0, atlaIc = 0, sonEkran = null;
  const NORMAL = '#kkHud,#kkGez,#kkBas,#kkGeriB,.kkAltGeri,#hudHdf';
  function ekranAl() {
    const on = document.querySelector('#tabs .tab.on'), t = on ? on.dataset.t : null, B = document.body.classList;
    return {
      z: Date.now(), t: t, ev: B.contains('kkEv'), odak: B.contains('kkOdak'), harita: !!window.mapOpen,
      at: t && typeof atSecili !== 'undefined' ? atSecili[t] : null, skt: typeof sktGor === 'function' ? sktGor(t) : null, y: window.scrollY,
      sel: { selKind: window.selKind, selTer: window.selTer, selLord: window.selLord, selObj: window.selObj, selNpc: window.selNpc }
    };
  }
  function atlaTemizle() { for (const k in ATLA) delete ATLA[k]; } // geçmişteki adımlar kalır; geri tuşu onları atlar
  window.addEventListener('click', function (e) {
    if (!e.isTrusted || atlaIc) return;
    const t = e.target;
    if (t.closest && t.closest(NORMAL)) { sonEkran = null; if (!t.closest('#kkGeriB,.kkAltGeri')) atlaTemizle(); return; }
    if (t.closest && t.closest('#tabs .tab')) { sonEkran = null; return; } // bölüm içinde sekme değiştirmek atlama değil
    sonEkran = ekranAl();
  }, true);
  function itBekle(k, n) { // kapanan bir pencerenin history.back'i bitmeden yeni adım eklenmesin
    if (yut && (n || 0) < 40) { setTimeout(function () { itBekle(k, (n || 0) + 1); }, 25); return; }
    it(k);
  }
  document.addEventListener('click', function (e) {
    if (e.isTrusted || atlaIc) return;
    const tb = e.target.closest && e.target.closest('#tabs .tab[data-t]'); if (!tb) return;
    const s = sonEkran; if (!s || Date.now() - s.z > 1500) return;
    if (!s.ev && !s.harita && s.t === tb.dataset.t) return; // aynı bölümde kaldı
    sonEkran = null;
    const k = 'atla' + (++atlaN); ATLA[k] = s; itBekle(k);
  }, true);
  function geriDon(s) {
    atlaIc++;
    try {
      try { const m = document.getElementById('kkM'); if (m && !m.classList.contains('hide') && typeof kkMKapat === 'function') kkMKapat(); } catch (e) { }
      if (s.ev || !s.t) { if (typeof hudEve === 'function') hudEve(); }
      else {
        if (typeof hudSekme === 'function') hudSekme(s.t);
        else { const tb = document.querySelector('#tabs .tab[data-t="' + s.t + '"]'); if (tb && !tb.classList.contains('on')) tb.click(); }
        try { if (s.at && typeof atSec === 'function') atSec(s.t, s.at); } catch (e) { }
        try { if (typeof sktAc === 'function') sktAc(s.t, s.skt); } catch (e) { }
      }
      const S0 = s.sel; let e0 = null;
      if (S0 && S0.selKind && S0.selKind !== 'none') {
        for (const a in S0) window[a] = S0[a];
        try { e0 = wEnts().find(wSelIs); if (e0 && typeof w2AutoSel === 'function') w2AutoSel(e0); } catch (e) { } // yeni kurulan birlik seçilsin
      }
      ['hedefv', 'kmselBig'].forEach(function (id) { const el = document.getElementById(id); if (el) el._h = ''; });
      if (s.harita && !window.mapOpen && typeof window.mapAc === 'function') {
        window.mapAc();
        try { if (e0 && typeof wPanTo === 'function') wPanTo(e0.i, e0.j); } catch (e) { }
      }
      try { render(); } catch (e) { }
      if (!s.harita && !s.ev) setTimeout(function () { window.scrollTo(0, s.y || 0); }, 60);
    } finally { atlaIc--; }
  }
  // Geri düğmesi: üstte bekleyen bir atlama varsa ona döner
  function atlaGeri() {
    const k = yigin[yigin.length - 1]; if (!k || k.indexOf('atla') !== 0) return false;
    const s = ATLA[k]; delete ATLA[k]; cek(k);
    if (!s) return false;
    // cek'in history.back'i bitmeden harita gibi bir pencere yeni adım eklerse geri adımı onu siler: önce bitmesini bekle
    (function bekle(n) { if (yut && n < 40) { setTimeout(function () { bekle(n + 1); }, 25); return; } geriDon(s); })(0);
    return true;
  }
  window.kkAtlaGeri = atlaGeri;

  /* ---- 17.99: bölüm ekranları: sol altta Geri → kale ekranı ---- */
  if (!document.getElementById('kkGeriB')) {
    const g = document.createElement('button'); g.type = 'button'; g.id = 'kkGeriB';
    g.innerHTML = '<b>‹</b><span></span>'; yaz(g);
    g.addEventListener('click', function () { if ((yigin[yigin.length - 1] === 'svk' && svkGeri()) || (yigin[yigin.length - 1] === 'skt' && sktGeri())) { try { sfx('tap'); } catch (e) { } return; } if (atlaGeri()) { try { sfx('tap'); } catch (e) { } return; } if (typeof svkGeri === 'function' && svkGeri()) return; if (typeof sktGeri === 'function' && sktGeri()) return; if (typeof hudEve === 'function') hudEve(); });
    document.body.appendChild(g);
    setInterval(function () { yaz(g); }, 3000);
  }
})();
