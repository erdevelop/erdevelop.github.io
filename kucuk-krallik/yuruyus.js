/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* 17.136: Yürüyüş hızlandırma
   - Çanta eşyaları yr25 / yr50 (canta.js): yoldaki bir ordunun o yoldaki KALAN süresini %25 / %50 kısaltır.
     Gidişte kullanılırsa yalnız gidiş kısalır; dönüş eski süresinde kalır (m.dg = gidişin asıl süresi). Dönüşte ayrıca kullanılabilir.
     Kaynak toplarken (⛏️) kullanılmaz. Üst üste kullanılabilir; her biri o anki kalanı kısaltır.
   - Haritada yürüyen kendi orduna dokununca ordu kartı açılır: kalan süre, %25 / %50 düğmeleri, geri çağır.
   - Seferler kartında ve haritada kalene dokununca açılan kartta her yürüyen ordunun yanında 🥾 düğmesi.
   - Kaynaklar: Dükkan, haftalık etkinlik, etkinlik takvimi (gün/hafta/özel, Akşam Seferi), haydut kampı, kurt, lord ganimeti.
   - Geri çağrılan (dönen) orduda da kullanılır: hızlıca eve getirip kaleyi taşımak için.
   - Bir kerelik hediye (S.yrHediye): 3 × %25, 1 × %50. */
(function () {
  const YR_IDS = ['yr25', 'yr50'], MIN = 3000;
  function bul(id) { return (S.sefer || []).find(function (x) { return x.id === id; }); }
  function yuruyor(m) { return !!m && (m.ph === 'go' || m.ph === 'back') && m.t1 - Date.now() > MIN; }
  function say(id) { try { return canta()[id] || 0; } catch (e) { return 0; } }
  function taze() { ['seferv', 'kmselBig'].forEach(function (id) { const el = $(id); if (el) el._h = ''; }); }
  function sn(ms) { return tm(Math.max(1, Math.round(ms / 1000))); }

  window.kkYrUygula = function (mid, id) {
    const m = bul(mid), E = ESYA[id]; if (!E || !E.yr) return;
    if (!m) return toast(kkL('Bu ordu artık yolda değil', 'That army is no longer marching'));
    if (m.ph === 'work') return toast(kkL('Kaynak toplarken hızlanmaz; dönüş yolunda kullanabilirsin', 'Can’t speed up while gathering; use it on the way home'));
    if (!yuruyor(m)) return toast(kkL('Ordu neredeyse vardı', 'The army has almost arrived'));
    if (!(say(id) > 0)) return toast(kkL('Çantanda bu hızlandırma yok · Dükkan’dan alabilirsin', 'You have none in your bag · buy in the Shop'));
    const now = Date.now(), D = Math.max(1, m.t1 - m.t0), f = Math.max(0, Math.min(.999, (now - m.t0) / D)), R = m.t1 - now, R2 = R * (1 - E.yr / 100);
    if (m.ph === 'go' && !m.dg) m.dg = D; // dönüş gidişin asıl süresiyle
    m.t1 = now + R2; m.t0 = m.t1 - R2 / (1 - f); // haritadaki konum yerinde kalır, kalan kısalır
    const C = canta(); C[id]--; if (C[id] <= 0) delete C[id];
    try { sfx('coin'); } catch (e) { }
    toast('🥾 ' + kkT(seferAd(m)) + ' · ' + kkL('yürüyüş %' + E.yr + ' hızlandı: ', 'march sped up ' + E.yr + '%: ') + sn(R) + ' → ' + sn(R2));
    try { if (typeof cantaRozet === 'function') cantaRozet(); } catch (e) { }
    save(); taze(); render();
  };

  /* küçük 🥾 düğmesi (Seferler kartı, kale kartı) */
  window.kkYrBtn = function (m) {
    if (!yuruyor(m)) return '';
    const n = say('yr25') + say('yr50');
    return ' <button class="mini kyrb' + (n ? '' : ' kyr0') + '" data-kyr="' + m.id + '" title="' + kkL('Yürüyüşü hızlandır', 'Speed up march') + '" aria-label="' + kkL('Yürüyüşü hızlandır', 'Speed up march') + '">🥾' + (n ? '<i>' + n + '</i>' : '') + '</button>';
  };
  function secenekler(m) {
    const now = Date.now(), R = m.t1 - now;
    return YR_IDS.map(function (id) {
      const E = ESYA[id], n = say(id);
      return '<button class="sm' + (n ? '' : ' g') + '" data-kyu="' + id + '" data-kym="' + m.id + '"' + (n ? '' : ' disabled') + '>🥾 %' + E.yr + ' <small>' + sn(R) + ' → ' + sn(R * (1 - E.yr / 100)) + ' · ' + kkL('çantada ', 'in bag ') + n + '</small></button>';
    }).join('') + (say('yr25') + say('yr50') ? '' : '<button class="sm g" data-kyd="1">🛒 ' + kkL('Dükkan', 'Shop') + '</button>');
  }
  window.kkYrSec = function (mid) {
    const m = bul(mid); if (!yuruyor(m)) return toast(kkL('Bu ordu şu an yürümüyor', 'This army isn’t marching right now'));
    kkMAc('🥾 ' + kkL('Yürüyüşü hızlandır', 'Speed up march'), '<p class="eff" style="margin:0 0 8px"><b>' + kkEsc(kkT(seferAd(m))) + '</b> · ' + (m.ph === 'go' ? kkL('varış ', 'arrives in ') : kkL('dönüş ', 'home in ')) + sn(m.t1 - Date.now()) + '</p><p class="eff" style="margin:0 0 8px;font-size:12.5px;color:var(--mute)">' + kkL('Kalan yürüyüş süresi kısalır. Gidişte kullanırsan dönüş eski süresinde kalır.', 'Cuts the remaining march time. Used on the way out, the trip home keeps its normal time.') + '</p><div class="cnth">' + secenekler(m) + '</div>', function (e, b) {
      if (!b) return;
      if (b.dataset.kyd) { kkMKapat(); if (typeof mapKapa === 'function') try { mapKapa(); } catch (x) { } cantaAc('d'); return; }
      if (b.dataset.kyu) { kkMKapat(); kkYrUygula(b.dataset.kym, b.dataset.kyu); }
    });
  };
  /* çantadan "Kullan": yürüyen ordulardan birini seç */
  window.kkYrKullan = function (id, hedef) {
    if (hedef) return kkYrUygula(hedef, id);
    const L = (S.sefer || []).filter(yuruyor), E = ESYA[id];
    if (!L.length) return toast(kkL('Yolda yürüyen ordu yok. Sefer gönderince haritada orduya dokunup kullanabilirsin', 'No army is marching. Send a march, then tap it on the map to use this'));
    kkMAc(esyaAd(id), '<p class="eff" style="margin:0 0 8px">' + kkL('Hangi ordunun yürüyüşü hızlansın?', 'Which army should march faster?') + '</p><div class="cnth">' + L.map(function (m) {
      const R = m.t1 - Date.now();
      return '<button class="sm" data-kym="' + m.id + '"><b>' + (m.ph === 'go' ? '➡️ ' : '↩️ ') + kkEsc(kkT(seferAd(m))) + '</b><small>' + sn(R) + ' → ' + sn(R * (1 - E.yr / 100)) + '</small></button>';
    }).join('') + '</div>', function (e, b) { if (b && b.dataset.kym) { kkMKapat(); kkYrUygula(b.dataset.kym, id); } });
  };

  /* ---------- haritada yürüyen orduya dokun ---------- */
  if (typeof wTap === 'function') {
    const eskiTap = wTap;
    wTap = function (px, py) {
      try {
        const cv = $('wcan'), r = cv.getBoundingClientRect(), wx = (px - r.left - r.width / 2) / wcam.z + wcam.x, wy = (py - r.top - r.height / 2) / wcam.z + wcam.y, now = Date.now();
        let bm = null, bd = 1e9;
        (S.sefer || []).forEach(function (m) { const p = kkSeferXY(m, now), d = Math.hypot(wx - p[0], (wy - (p[1] - 8)) * 1.15) * wcam.z; if (d < bd) { bd = d; bm = m; } });
        if (bm && bd < 30) {
          // yakında başka bir hedef (kale, kamp) daha yakınsa ona bırak
          let ed = 1e9; wEnts().forEach(function (e) { const p = wIso(e.i, e.j), big = e.k === 'me' || e.k === 'lord' || e.k === 'boss' || e.k === 'npc', d = Math.hypot(wx - p[0], (wy - (p[1] - (big ? 22 : 10))) * 1.15) * wcam.z; if (d < ed) ed = d; });
          if (bd < ed) {
            window.selKind = 'sefer'; window.selSefer = bm.id; window.kkSOdak = { id: bm.id, son: now + 4000, takip: true };
            try { sfx('tap'); } catch (e) { } render(); return;
          }
        }
      } catch (e) { }
      return eskiTap.apply(this, arguments);
    };
  }
  if (typeof w2Card === 'function') {
    const eskiC = w2Card;
    w2Card = function () {
      if (window.selKind !== 'sefer') return eskiC.apply(this, arguments);
      const m = bul(window.selSefer); if (!m) { window.selKind = 'none'; return eskiC.apply(this, arguments); }
      const now = Date.now(), R = Math.max(0, m.t1 - now), D = Math.max(1, m.t1 - m.t0), yuz = Math.round(Math.min(1, Math.max(0, (now - m.t0) / D)) * 50) * 2;
      const as = m.ky ? fmt(m.ky) + kkL(' köylü', ' villagers') : Object.keys(m.A || {}).filter(function (k) { return m.A[k] > 0 && U[k]; }).map(function (k) { return fmt(m.A[k]) + ' ' + kkT(U[k].n); }).join(', ') || kkL('ordu', 'army');
      const ne = m.ph === 'go' ? kkL('➡️ Yolda · varış ', '➡️ Marching · arrives in ') : m.ph === 'work' ? kkL('⛏️ Topluyor · ', '⛏️ Gathering · ') : kkL('↩️ Dönüyor · eve ', '↩️ Returning · home in ');
      let alt = '';
      if (yuruyor(m)) alt = '<div class="kyrsec">' + YR_IDS.map(function (id) { const n = say(id), E = ESYA[id]; return '<button class="sm' + (n ? '' : ' g') + '" data-kyu="' + id + '" data-kym="' + m.id + '"' + (n ? '' : ' disabled') + '>🥾 %' + E.yr + ' <small>×' + n + '</small></button>'; }).join('') + (say('yr25') + say('yr50') ? '' : '<button class="sm g" data-kyd="1">🛒 ' + kkL('Dükkan', 'Shop') + '</button>') + '</div>';
      else if (m.ph === 'work') alt = '<p class="eff" style="margin:6px 0 0;font-size:12.5px;color:var(--mute)">' + kkL('Toplarken hızlanmaz; dönüş yolunda 🥾 kullanabilirsin.', 'Can’t speed up while gathering; use 🥾 on the way home.') + '</p>';
      return '<article class="card kyrk"><div class="top"><h3>🚩 ' + kkEsc(kkT(seferAd(m))) + '</h3><span class="lv">' + (typeof kkGeriBtn === 'function' ? kkGeriBtn(m) : '') + '</span></div><p class="eff">' + kkEsc(as) + '</p><p class="eff" style="margin:4px 0 0"><b>' + ne + tm(Math.max(0, Math.round(R / 1000))) + '</b></p><div class="bar" style="margin:6px 0 2px"><i style="width:' + yuz + '%"></i></div>' + alt + '</article>';
    };
  }

  document.addEventListener('click', function (e) {
    const b = e.target && e.target.closest ? e.target.closest('[data-kyr],[data-kyu],[data-kyd]') : null; if (!b || b.closest('#kkM')) return;
    e.preventDefault(); e.stopPropagation();
    if (b.dataset.kyr) return kkYrSec(b.dataset.kyr);
    if (b.dataset.kyd) { try { if (typeof mapKapa === 'function') mapKapa(); } catch (x) { } return cantaAc('d'); }
    if (b.dataset.kyu) kkYrUygula(b.dataset.kym, b.dataset.kyu);
  }, true);

  /* bir kerelik hediye: miktarlar mektupta yazılı */
  function hediye() {
    if (typeof S === 'undefined' || !S || !S.lv || typeof cantaEkle !== 'function') return false;
    if (S.yrHediye) return true;
    S.yrHediye = 1; cantaEkle('yr25', 3, false); cantaEkle('yr50', 1, false);
    const b = kkL('🥾 Yürüyüş hızlandırma hediyesi: 3 × %25 ve 1 × %50 çantanda', '🥾 March speed-up gift: 3 × 25% and 1 × 50% in your bag');
    try { postaEkle('krallik', b, kkL('Haritada yürüyen orduna dokun, kartındaki 🥾 %25 ya da 🥾 %50 düğmesine bas: kalan yürüyüş süresi o kadar kısalır. Seferler kartındaki 🥾 düğmesi de aynı işi görür. Yenilerini Dükkan’dan, haftalık etkinlikten, etkinlik takviminden ve haydut kamplarından alabilirsin.', 'Tap your marching army on the map and press 🥾 25% or 🥾 50% on its card: the remaining march time drops by that much. The 🥾 button in the Marches card does the same. Get more from the Shop, the weekly event, the event calendar and bandit camps.'), { ik: '🥾' }); } catch (e) { }
    try { kkOlay(b); } catch (e) { }
    try { save(); } catch (e) { }
    return true;
  }
  const t = setInterval(function () { try { if (hediye()) clearInterval(t); } catch (e) { clearInterval(t); } }, 3000);

  const st = document.createElement('style');
  st.textContent = '.kyrb{position:relative}.kyrb i{position:absolute;right:-5px;top:-6px;font:800 9.5px/14px Nunito,system-ui,sans-serif;font-style:normal;min-width:14px;height:14px;padding:0 3px;border-radius:7px;background:var(--acc);color:#fff;text-align:center}.kyr0{opacity:.55}' +
    '.kyrsec{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0 0;padding-left:62px}.kyrsec .sm{flex:1;white-space:nowrap}.kyrsec small{opacity:.8;font-weight:600}.kyrk .top .lv .mini{font-size:14px}';
  document.head.appendChild(st);
})();
