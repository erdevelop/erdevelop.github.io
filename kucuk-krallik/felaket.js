/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* 17.36: Felaketler ve önlemler
   Kasaba çağından sonra ara sıra (18–36 saatte bir) köye felaket gelir:
   - 🔥 Yangın: odunun bir kısmı yanar, 1 saat odun üretimi düşer
   - 🦠 Salgın: 2 saat bütün üretim düşer
   - 🌾 Kıtlık: yemeğin bir kısmı bozulur, 2 saat yemek üretimi düşer
   Önlemler (Binalar sekmesinin sonunda kart): 🪣 Kuyular, 🌿 Şifahane, 🏚️ Ambar; her biri 5 seviye.
   Her seviye kendi felaketini %10 olasılıkla başlamadan önler, kaybı ve etkiyi %15, süreyi %10 azaltır.
   Süren felakete altınla müdahale edilebilir (etki hemen biter). Köy sahnesinde de görünür.
   Kayıt: S.fel = { n: sıradaki zaman, a: { t, son, x } | null, o: { kuyu, sifa, ambar } } */
(function () {
  const TUR = {
    yangin: { i: '🔥', ad: ['Yangın', 'Fire'], on: 'kuyu', buf: 'w', x: .6, dk: 60, kay: ['w', .08], mu: ['Söndür', 'Put it out'], d: ['Köyde yangın çıktı! Odunun bir kısmı yandı, oduncular söndürmeye koştu.', 'Fire in the village! Some wood burned and the woodcutters rushed to put it out.'] },
    salgin: { i: '🦠', ad: ['Salgın', 'Plague'], on: 'sifa', buf: 'uretim', x: .78, dk: 120, kay: null, mu: ['Hekim gönder', 'Send healers'], d: ['Köyde salgın var. Hasta köylüler işe gidemiyor.', 'A plague is spreading. Sick villagers can’t work.'] },
    kitlik: { i: '🌾', ad: ['Kıtlık', 'Famine'], on: 'ambar', buf: 'f', x: .6, dk: 120, kay: ['f', .12], mu: ['Yardım dağıt', 'Hand out aid'], d: ['Hasat kötü geçti, ambarlarda yemek bozuldu.', 'The harvest failed and food spoiled in the stores.'] }
  };
  const ONLEM = [
    { id: 'kuyu', i: '🪣', ad: ['Kuyular', 'Wells'], f: 'yangin', c: { g: 120, s: 300 } },
    { id: 'sifa', i: '🌿', ad: ['Şifahane', 'House of healing'], f: 'salgin', c: { g: 160, w: 240, f: 200 } },
    { id: 'ambar', i: '🏚️', ad: ['Ambar', 'Granary'], f: 'kitlik', c: { g: 120, w: 300, s: 150 } }
  ];
  const OMAX = 5;

  function F() { if (!S.fel || typeof S.fel !== 'object') S.fel = { n: Date.now() + 12 * 36e5, a: null, o: {} }; if (!S.fel.o) S.fel.o = {}; return S.fel; }
  function lv(id) { return Math.min(OMAX, F().o[id] || 0); }
  function stg0() { try { return stg(S.lv) || 1; } catch (e) { return 1; } }
  function carp() { return typeof kkAskBedel === 'function' ? kkAskBedel() : 1; }
  function bedel(o) { const L = lv(o.id) + 1; if (typeof kkUretBedel === 'function') { const b = {}; for (const r in o.c) b[r] = o.c[r] * L * L; return kkUretBedel(b, 10 * L * L); } const m = carp() * L * L, c = {}; for (const r in o.c) c[r] = Math.round(o.c[r] * m); return c; } // 17.249: Sv L = 10·L² dakikalık üretim (Sv5 ~4 sa)
  function yeter(c) { for (const r in c) if ((S[r] || 0) < c[r]) return false; return true; }
  function muBedel() { let hz = .5; try { hz = kkOdulHiz('g'); } catch (e) { } return Math.round(Math.max(80, hz * 600) / 10) * 10; }
  function aktif() { const A = F().a; if (A && A.son > Date.now()) return A; if (A) { F().a = null; bufSil(); } return null; }
  function bufSil() { if (Array.isArray(S.kbuf)) S.kbuf = S.kbuf.filter(function (b) { return !b.fel; }); try { _kkPG.t = 0; } catch (e) { } }

  function baslat(t) {
    const T = TUR[t], ol = lv(T.on), fl = F(), now = Date.now();
    if (Math.random() < .1 * ol) {
      const o = ONLEM.find(function (x) { return x.id === T.on; }), msg = o.i + ' ' + kkL(o.ad[0] + ' sayesinde ' + T.ad[0].toLowerCase() + ' başlamadan önlendi', o.ad[1] + ' stopped a ' + T.ad[1].toLowerCase() + ' before it began');
      try { if (kkOlay(msg) === 'live') toast(msg); } catch (e) { } try { postaEkle('krallik', msg, '', { ik: o.i }); } catch (e) { }
      return;
    }
    const az = 1 - .15 * ol, dk = Math.round(T.dk * (1 - .1 * ol)), x = 1 - (1 - T.x) * az;
    let kayip = 0;
    if (T.kay) { const r = T.kay[0]; kayip = Math.floor((S[r] || 0) * T.kay[1] * az); S[r] = Math.max(0, (S[r] || 0) - kayip); }
    if (!Array.isArray(S.kbuf)) S.kbuf = []; bufSil();
    S.kbuf.push({ k: T.buf, x: x, e: now + dk * 6e4, fel: 1 }); try { _kkPG.t = 0; } catch (e) { }
    fl.a = { t: t, b: now, son: now + dk * 6e4, x: x, kay: kayip };
    const msg = T.i + ' ' + kkL(T.ad[0] + '! ', T.ad[1] + '! ') + kkL(T.d[0], T.d[1]) + (kayip ? ' −' + fmt(kayip) + ' ' + (typeof RNN !== 'undefined' ? RNN[T.kay[0]] : '') : '') + ' · ' + (typeof kkBufMetin === 'function' ? kkBufMetin(T.buf, x) : '') + ' · ' + kkSure(dk * 6e4);
    try { if (kkOlay(msg) === 'live') toast(msg); } catch (e) { }
    try { postaEkle('krallik', T.i + ' ' + kkL(T.ad[0], T.ad[1]), msg + (ol < OMAX ? kkL(' · Binalar sekmesindeki Önlemler kartından ', ' · Build up ') + kkL(ONLEM.find(function (o) { return o.id === T.on; }).ad[0] + ' yükselterek zararı azaltabilirsin.', ONLEM.find(function (o) { return o.id === T.on; }).ad[1] + ' on the Buildings tab (Precautions card) to soften it.') : ''), { ik: T.i }); } catch (e) { }
    try { sfx('lose'); } catch (e) { }
  }
  function tik() {
    if (typeof S === 'undefined' || !S || !S.basla) return;
    aktif(); const fl = F(), now = Date.now();
    if (stg0() < 2 || fl.a || now < fl.n) return;
    fl.n = now + (18 + Math.random() * 18) * 36e5;
    const ts = Object.keys(TUR); baslat(ts[Math.floor(Math.random() * ts.length)]);
    try { save(); render(); } catch (e) { } ciz(true); sahne();
  }
  window.felBaslat = function (t) { baslat(t || 'yangin'); ciz(true); sahne(); };
  // 17.324: yangın su ile de söndürülebilir (≈30 dk'lık su üretimi); altın yolu her felakette durur
  function suBedel() { if (typeof kkUretBedel === 'function') return kkUretBedel({ a: 150 }, 30).a; return Math.round(150 * carp()); }
  function mudahale(su) {
    const A = aktif(); if (!A) return; su = su && A.t === 'yangin';
    const c = su ? suBedel() : muBedel();
    if (su ? (S.a || 0) < c : (S.g || 0) < c) return toast(su ? kkL('Su yetmiyor', 'Not enough water') : kkL('Altın yetmiyor', 'Not enough gold'));
    if (su) S.a -= c; else S.g -= c; F().a = null; bufSil(); felPencereKapat();
    const T = TUR[A.t]; toast('✅ ' + kkL(T.ad[0] + ' bitti: ', T.ad[1] + ' is over: ') + (su ? kkL('kovalarla söndürüldü', 'put out with buckets') : kkL(T.mu[0], T.mu[1]).toLowerCase()) + ' · −' + fmt(c) + (su ? kkL(' su', ' water') : kkL(' altın', ' gold')));
    try { olayRender(); } catch (e) { }
    try { sfx('coin'); } catch (e) { } save(); render(); ciz(true); sahne();
  }
  function yukselt(id) {
    const o = ONLEM.find(function (x) { return x.id === id; }); if (!o || lv(id) >= OMAX) return;
    const c = bedel(o); if (!yeter(c)) return toast(kkL('Kaynak yetmiyor', 'Not enough resources'));
    for (const r in c) S[r] -= c[r]; F().o[id] = lv(id) + 1;
    toast(o.i + ' ' + kkL(o.ad[0] + ' Sv ' + lv(id), o.ad[1] + ' Lv ' + lv(id))); try { sfx('coin'); } catch (e) { } save(); render(); ciz(true);
  }

  /* ---------- kart ---------- */
  function html() {
    const A = aktif(), now = Date.now();
    let h = '<div class="top"><h3>' + kartIk('felaket', '🧯') + ' ' + kkL('Felaketler ve önlemler', 'Disasters & precautions') + '</h3><span class="lv">' + (A ? ikRes('fel-' + A.t, TUR[A.t].i) + ' ' + kkL(TUR[A.t].ad[0], TUR[A.t].ad[1]) : '✅ ' + kkL('güvende', 'safe')) + '</span></div>';
    if (A) {
      const T = TUR[A.t], c = muBedel();
      h += '<div class="felA"><b>' + ikRes('fel-' + A.t, T.i) + ' ' + kkL(T.ad[0] + ' sürüyor', T.ad[1] + ' in progress') + '</b><small>' + kkL(T.d[0], T.d[1]) + ' ' + (typeof kkBufMetin === 'function' ? kkBufMetin(T.buf, A.x) : '') + ' · ' + kkL('kalan ', 'left ') + tm(Math.max(0, (A.son - now) / 1000)) + '</small><button class="sm" data-fmu="1"' + ((S.g || 0) >= c ? '' : ' disabled') + '>' + kkL(T.mu[0], T.mu[1]) + ' · <i class="ic g"></i> ' + fmt(c) + '</button>' + (A.t === 'yangin' ? suDugme('data-fmu="su"') : '') + '</div>';
    } else if (stg0() < 2) h += '<p class="eff" style="margin:0 0 6px"><small>' + kkL('Kasaba çağından sonra köye ara sıra yangın, salgın ya da kıtlık gelebilir. Önlemleri şimdiden kurabilirsin.', 'From the Town age on, fire, plague or famine may strike now and then. You can prepare already.') + '</small></p>';
    else h += '<p class="eff" style="margin:0 0 6px"><small>' + kkL('Ara sıra yangın, salgın ya da kıtlık gelir. Her önlem seviyesi kendi felaketini %10 olasılıkla önler, zararı %15 ve süreyi %10 azaltır.', 'Fire, plague or famine strike now and then. Each precaution level prevents its disaster with a 10% chance and cuts the damage by 15% and the duration by 10%.') + '</small></p>';
    h += '<div class="fell">' + ONLEM.map(function (o) {
      const l = lv(o.id), T = TUR[o.f], c = l < OMAX ? bedel(o) : null;
      return '<div class="felr"><span class="feli">' + ikRes('onl-' + o.id, o.i) + '</span><span class="felm"><b>' + kkL(o.ad[0], o.ad[1]) + ' · ' + kkL('Sv ', 'Lv ') + l + '/' + OMAX + '</b><small>' + ikRes('fel-' + o.f, T.i) + ' ' + kkL(T.ad[0], T.ad[1]) + (l ? ' · ' + kkL('önleme %', 'prevent ') + (10 * l) + kkL('', '%') + ' · ' + kkL('zarar −%', 'damage −') + (15 * l) + kkL('', '%') : '') + (c ? ' · ' + Object.keys(c).map(function (r) { return '<i class="ic ' + r + '"></i>' + fmt(c[r]); }).join(' ') : '') + '</small></span>' +
        (c ? '<button class="sm" data-fon="' + o.id + '"' + (yeter(c) ? '' : ' disabled') + '>' + (l ? '⬆️' : kkL('Kur', 'Build')) + '</button>' : '<span class="felmax">✓</span>') + '</div>';
    }).join('') + '</div>';
    return h;
  }
  function ciz(zorla) { if (typeof kkKartYaz === 'function') kkKartYaz('felv', html(), zorla); }

  function suDugme(at) { const c = suBedel(); return '<button class="sm" ' + at + ((S.a || 0) >= c ? '' : ' disabled') + '>🪣 ' + kkL('Su ile söndür', 'Put out with water') + ' · <i class="ic a"></i> ' + fmt(c) + '</button>'; }
  /* ---------- 17.324: ana ekranda kırmızı şerit ve pencere (Erdal: "köy yanıyor ama pek anlaşılmıyor") ---------- */
  function etkiMetin(A) { const T = TUR[A.t]; return (typeof kkBufMetin === 'function' ? kkBufMetin(T.buf, A.x) : '') + ' · ' + kkL('kalan ', 'left ') + kkSure(Math.max(0, A.son - Date.now())); }
  window.felBanner = function () {
    const A = aktif(); if (!A) return ''; const T = TUR[A.t];
    return '<button class="olayb felb" data-felb="1"><span class="olayi">' + ikRes('fel-' + A.t, T.i) + '</span><span><b>' + kkL('Köyde ' + T.ad[0].toLowerCase() + '!', T.ad[1] + ' in the village!') + '</b><small>' + kkEsc(etkiMetin(A)) + '</small></span><span class="felbd">' + kkL(A.t === 'yangin' ? 'Söndür' : T.mu[0], A.t === 'yangin' ? 'Put out' : T.mu[1]) + ' ›</span></button>';
  };
  function pencereHtml() {
    const A = aktif(); if (!A) return ''; const T = TUR[A.t], o = ONLEM.find(function (x) { return x.id === T.on; }), l = lv(o.id), c = muBedel();
    return '<div class="olayk"><div class="olayh"><span class="olayi">' + ikRes('fel-' + A.t, T.i) + '</span><b>' + kkL(T.ad[0] + ' sürüyor', T.ad[1] + ' in progress') + '</b><button class="mini" data-fx="1" aria-label="' + kkL('Kapat', 'Close') + '">✕</button></div>' +
      '<p>' + kkL(T.d[0], T.d[1]) + (A.kay ? ' <b>−' + fmt(A.kay) + ' ' + (typeof RNN !== 'undefined' ? RNN[T.kay[0]] : '') + '</b>' : '') + '</p>' +
      '<p class="felE"><b>' + kkEsc(etkiMetin(A)) + '</b><br><small>' + kkL('Söndürmezsen süre bitince kendiliğinden geçer.', 'If you leave it, it ends by itself when the time runs out.') + '</small></p>' +
      (A.t === 'yangin' ? suDugme('data-fmu="su"') : '') +
      '<button class="sm' + (A.t === 'yangin' ? ' g' : '') + '" data-fmu="1"' + ((S.g || 0) >= c ? '' : ' disabled') + '>' + kkL(T.mu[0], T.mu[1]) + ' · <i class="ic g"></i> ' + fmt(c) + '</button>' +
      '<button class="sm g" data-fon2="1">' + ikRes('onl-' + o.id, o.i) + ' ' + kkL(o.ad[0] + ' (Sv ' + l + '/' + OMAX + ')', o.ad[1] + ' (Lv ' + l + '/' + OMAX + ')') + ' ›</button>' +
      '<p class="olayn">' + kkL(o.ad[0] + ' her seviyede ' + T.ad[0].toLowerCase() + ' çıkmasını %10 önler, zararı %15 azaltır.', 'Each level of ' + o.ad[1] + ' prevents ' + T.ad[1].toLowerCase() + ' by 10% and cuts damage by 15%.') + '</p></div>';
  }
  let pTim = 0;
  function felPencereKapat() { const m = $('felM'); if (m) m.classList.add('hide'); clearInterval(pTim); pTim = 0; }
  window.felPencere = function () {
    if (!aktif()) return; let m = $('felM');
    if (!m) {
      m = document.createElement('div'); m.id = 'felM'; m.className = 'hide'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); document.body.appendChild(m);
      m.addEventListener('click', function (e) {
        if (e.target === m) return felPencereKapat();
        const b = e.target.closest('button'); if (!b || b.disabled) return;
        if (b.dataset.fx) felPencereKapat();
        else if (b.dataset.fmu) mudahale(b.dataset.fmu === 'su');
        else if (b.dataset.fon2) { felPencereKapat(); onlemeGit(); }
      });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !m.classList.contains('hide')) felPencereKapat(); });
    }
    const yaz = function () { const h = pencereHtml(); if (!h) return felPencereKapat(); if (m._h !== h) { m._h = h; m.innerHTML = h; } };
    yaz(); m.classList.remove('hide'); clearInterval(pTim); pTim = setInterval(yaz, 1000);
    try { sfx('tap'); } catch (e) { }
  };
  function onlemeGit() {
    const tb = document.querySelector('.tab[data-t="b"]'); if (tb && !tb.classList.contains('on')) tb.click();
    try { if (typeof gezOdak === 'function') gezOdak(true); } catch (e) { }
    setTimeout(function () { const c = $('felv'); if (c) { c.scrollIntoView({ behavior: 'smooth', block: 'center' }); c.classList.remove('flash'); void c.offsetWidth; c.classList.add('flash'); } }, 120);
  }

  /* ---------- köy sahnesi ---------- */
  function sahne() {
    const sv = document.querySelector('svg.scene'); if (!sv) return;
    let g = $('kkfel'); const NS = 'http://www.w3.org/2000/svg';
    if (!g) { g = document.createElementNS(NS, 'g'); g.id = 'kkfel'; sv.appendChild(g); g.addEventListener('click', function (e) { if (!e.target.closest('[data-felt]')) return; e.stopPropagation(); felPencere(); }); }
    const A = aktif(); let h = '';
    if (A) {
      const P = A.t === 'yangin' ? [[150, 175], [312, 196], [228, 228]] : A.t === 'salgin' ? [[200, 210], [270, 230]] : [[320, 250], [170, 260]];
      const ik = A.t === 'yangin' ? '🔥' : A.t === 'salgin' ? '🤒' : '🥀';
      h = P.map(function (p0, k) { const p = typeof kiOl === 'function' ? kiOl(p0) : p0; return '<g data-felt="1" style="cursor:pointer" transform="translate(' + p[0] + ' ' + p[1] + ')"><circle r="24" cy="-8" fill="transparent" pointer-events="all"/>' + (A.t === 'yangin' ? '<circle r="16" fill="rgba(90,80,70,.28)" cy="-22"><animate attributeName="cy" values="-18;-40;-18" dur="' + (2.4 + k * .4) + 's" repeatCount="indefinite"/><animate attributeName="opacity" values=".6;0;.6" dur="' + (2.4 + k * .4) + 's" repeatCount="indefinite"/></circle>' : '') + '<text font-size="' + (A.t === 'yangin' ? 22 : 16) + '" text-anchor="middle">' + ik + '<animate attributeName="opacity" values="1;.55;1" dur="' + (1.1 + k * .3) + 's" repeatCount="indefinite"/></text></g>'; }).join('');
    }
    if (g._h !== h) { g._h = h; g.innerHTML = h; }
  }

  function kur() {
    const st = document.createElement('style');
    st.textContent = '#felv .felA{display:flex;flex-wrap:wrap;gap:4px 8px;align-items:center;padding:8px 9px;margin:0 0 8px;border:1px solid #C0563F;border-radius:10px;background:rgba(192,86,63,.08)}#felv .felA b{flex-basis:100%}#felv .felA small{flex:1;min-width:150px;color:var(--mute)}#felv .fell{display:grid;gap:5px}#felv .felr{display:flex;align-items:center;gap:8px;padding:6px 8px;border:1px solid var(--line);border-radius:10px}#felv .feli{font-size:22px;width:28px;text-align:center}#felv .felm{flex:1;display:flex;flex-direction:column;min-width:0}#felv .felm small{color:var(--mute)}#felv .felmax{color:#3C8A5A;font-weight:800;padding:0 8px}';
    st.textContent += '#olayv .felb{border-color:#C0563F;background:color-mix(in srgb,#C0563F 18%,var(--card));animation:felbn 1.6s ease-in-out infinite}#olayv .felb .felbd{font-weight:800;color:#C0563F;white-space:nowrap}@keyframes felbn{50%{box-shadow:0 0 0 4px rgba(192,86,63,.3)}}@media (prefers-reduced-motion:reduce){#olayv .felb{animation:none}}html.hudOn body.kkEv main>#olayv:not(.hide).hbB button.olayb.felb>span:nth-child(2),#olayv .felb>span:nth-child(2){flex:1;flex-direction:column!important;align-items:flex-start!important;gap:1px!important;white-space:normal!important}#olayv .felb small{white-space:normal}html.hudOn body.kkEv main>#olayv:not(.hide) button.olayb.felb{border-color:#e0674c!important;background:rgba(92,26,14,.95)!important}html.hudOn body.kkEv main>#olayv:not(.hide) button.olayb.felb b{color:#ffb39e!important}body.kkEv main>#olayv .felb .felbd{color:#ffd0c2}@media (max-width:360px){#olayv .felb,html.hudOn body.kkEv main>#olayv:not(.hide).hbB button.olayb.felb{flex-wrap:wrap}#olayv .felb .felbd,html.hudOn body.kkEv main>#olayv:not(.hide).hbB button.olayb.felb .felbd{flex:1 0 100%;text-align:right}}' +
      'body.kkEv main>#olayv .obuf{pointer-events:auto}.obuf[data-obuf]{cursor:pointer}' +
      '#felM{position:fixed;inset:0;z-index:72;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(10,14,12,.5)}#felM.hide{display:none}#felM .olayk>button{display:block;width:100%;margin:0 0 8px}#felM .felE{margin:0 0 12px;padding:8px 10px;border-radius:10px;background:rgba(192,86,63,.1);border:1px solid rgba(192,86,63,.4)}#felM .felE small{color:var(--mute)}#felM .olayn{font-size:12px;color:var(--mute);margin:4px 0 0}';
    document.head.appendChild(st);
    if (typeof kkKartKur === 'function') kkKartKur('felv', function () { return $('p-b'); }, function (y, a) { const s = $('susv'); if (s && s.parentNode === y) y.insertBefore(a, s.nextSibling); else y.appendChild(a); }, function (b) { if (b.dataset.fmu) mudahale(b.dataset.fmu === 'su'); else if (b.dataset.fon) yukselt(b.dataset.fon); }, ciz, 0);
    setInterval(function () { try { tik(); ciz(false); sahne(); } catch (e) { } }, 5000);
    setTimeout(sahne, 1500);
  }
  setTimeout(kur, 1200);
})();
