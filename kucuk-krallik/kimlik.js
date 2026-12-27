/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Seçimler ve ordu görünümü
   · Hükümdarın unvanı (Kral / Kraliçe) ve adı, çocukların unvanı (Prens / Prenses) ve adı, komutanın ve kahramanların adı oyuncu tarafından seçilir.
   · "Ordunun tamamı" penceresi: her birlik evde, seferde, eğitimde ve revirde kaç kişi, birlik başına vuruş ve can,
     teçhizat, üstün ve zayıf olduğu birlikler, bakım, yoldaki seferler, kahramanlar ve komutan bir arada.
   Ana oyun betiğinden ÖNCE yüklenir; yalnızca tanımlar içerir. kimlikInit, icerikInit içinden çağrılır. */

/* ---------- genel pencere ---------- */
let _kkMTik = null, _kkMDet = false, _kkMBas = '';
/* 17.166: genel pencerede kısa görünüm + Detay. Pencere içeriğinde .kkDet (ya da kaynak dökümü .kdr.alt) varsa
   başlıkta "ⓘ Detay" düğmesi çıkar; bunlar yalnız Detay açıkken görünür. Aynı pencere yeniden çizilince seçim korunur. */
function kkMDetDugme() {
  const m = $('kkM'); if (!m) return; const k = m.querySelector('.kkmk'), h = k && k.querySelector('.kkmh'); if (!h) return;
  let b = h.querySelector('[data-kkdet]'); const var_ = !!k.querySelector('.kkDet,.kdr.alt');
  if (!var_) { if (b) b.remove(); return; }
  if (!b) { b = document.createElement('button'); b.className = 'mini kkDetB'; b.dataset.kkdet = '1'; h.insertBefore(b, h.querySelector('[data-mx]')); }
  const t = _kkMDet ? '‹ ' + kkL('Kısa', 'Short') : 'ⓘ ' + kkL('Detay', 'Details'); if (b.textContent !== t) b.textContent = t;
}
function kkMAc(baslik, govde, tik) {
  let m = $('kkM');
  if (!m) {
    m = document.createElement('div'); m.id = 'kkM'; m.className = 'hide'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
    m.innerHTML = '<div class="kkmk card"></div>'; document.body.appendChild(m);
    m.addEventListener('click', function (e) {
      if (e.target === m) return kkMKapat();
      const b = e.target.closest('button'); if (b && b.dataset.mx) return kkMKapat();
      if (b && b.dataset.kkdet) { _kkMDet = !_kkMDet; m.classList.toggle('kkDetAc', _kkMDet); kkMDetDugme(); try { sfx('tap'); } catch (x) { } return; }
      if (_kkMTik) _kkMTik(e, b);
    });
    m.addEventListener('keydown', function (e) { if (e.key === 'Escape') kkMKapat(); if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); const ok = m.querySelector('[data-mok]'); if (ok) ok.click(); } });
  }
  _kkMTik = tik || null;
  m.querySelector('.kkmk').innerHTML = '<div class="kkmh"><h3>' + baslik + '</h3><button class="mini" data-mx="1" aria-label="' + kkL('Kapat', 'Close') + '">✕</button></div>' + govde;
  if (baslik !== _kkMBas || m.classList.contains('hide')) _kkMDet = false; _kkMBas = baslik;
  m.classList.toggle('kkDetAc', _kkMDet);
  m.classList.remove('hide'); kkMDetDugme();
  return m;
}
function kkMKapat() { const m = $('kkM'); if (m) m.classList.add('hide'); _kkMTik = null; _ogAcik = false; }
function kkAdTemiz(s) { return String(s || '').replace(/[<>"&]/g, '').replace(/\s+/g, ' ').trim().slice(0, 16); }

/* ---------- ad ve unvan seçimi ---------- */
// o: { baslik, ad, sec: [[değer, etiket]], secili, not, kaydet(ad, sec) }
function kkAdPencere(o) {
  let sec = o.secili;
  const govde = '<div class="kkad"><label><span>' + kkL('Ad', 'Name') + '</span><input type="text" maxlength="16" autocomplete="off" value="' + kkEsc(o.ad || '') + '"></label>' +
    (o.sec ? '<div class="kkads">' + o.sec.map(function (x) { return '<button class="sm' + (x[0] === sec ? '' : ' g') + '" data-ks="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>' : '') +
    (o.not ? '<p class="eff" style="margin:6px 0 0"><small>' + o.not + '</small></p>' : '') +
    '<div class="btns" style="margin-top:12px;justify-content:flex-end"><button class="sm g" data-mx="1">' + kkL('Vazgeç', 'Cancel') + '</button><button class="sm" data-mok="1">' + kkL('Kaydet', 'Save') + '</button></div></div>';
  const m = kkMAc(o.baslik, govde, function (e, b) {
    if (!b) return;
    if (b.dataset.ks) { sec = b.dataset.ks; m.querySelectorAll('[data-ks]').forEach(function (x) { x.classList.toggle('g', x.dataset.ks !== sec); }); return; }
    if (b.dataset.mok) {
      const ad = kkAdTemiz(m.querySelector('input').value); if (!ad) return toast(kkL('Bir ad yaz', 'Type a name'));
      o.kaydet(ad, sec); kkMKapat(); try { sfx('tap'); } catch (x) { } save(); render();
    }
  });
  setTimeout(function () { const i = m.querySelector('input'); if (i) { i.focus(); i.select(); } }, 30);
}
function hanDuzenle(k) {
  const H = typeof hanKur === 'function' ? hanKur() : null; if (!H) return;
  if (k === 'h') {
    const h = H.h;
    kkAdPencere({
      baslik: kkL('Hükümdar', 'Ruler'), ad: h.ad, secili: h.cins,
      sec: [['e', '🤴 ' + kkL('Kral', 'King')], ['k', '👸 ' + kkL('Kraliçe', 'Queen')]],
      not: kkL('Özelliği, yaşı ve hanedan mirası değişmez.', 'Trait, age and dynasty legacy stay the same.'),
      kaydet: function (ad, sec) { if (ad !== h.ad) { h.ad = ad; h.no = hanNo(ad); } h.cins = sec === 'k' ? 'k' : 'e'; h.sec = 1; }
    });
    return;
  }
  const c = H.cocuk[+k]; if (!c) return;
  kkAdPencere({
    baslik: kkL('Çocuk', 'Child'), ad: c.ad, secili: c.cins,
    sec: [['e', '🤴 ' + kkL('Prens', 'Prince')], ['k', '👸 ' + kkL('Prenses', 'Princess')]],
    not: kkL('Tahta çıkınca bu unvana göre Kral ya da Kraliçe olur.', 'On taking the throne they become King or Queen accordingly.'),
    kaydet: function (ad, sec) { c.ad = ad; c.cins = sec === 'k' ? 'k' : 'e'; }
  });
}
function kahAdDuzenle(id) {
  const h = typeof kahBul === 'function' ? kahBul(id) : null; if (!h) return;
  kkAdPencere({ baslik: (KAHS[h.s] || {}).i + ' ' + kkL('Kahraman', 'Hero'), ad: h.ad, kaydet: function (ad) { h.ad = ad; } });
}
function komAdDuzenle() {
  const k = S.komutan; if (!k) return;
  kkAdPencere({ baslik: kkL('Komutan', 'Commander'), ad: k.ad, kaydet: function (ad) { k.ad = ad; if (S.komk && S.komk.eski && k.kart === 'eski') S.komk.eski.ad = ad; } });
}

/* ---------- ordunun tamamı ---------- */
const OG_IC = { inf: '🗡️', spear: '🔱', arch: '🏹', cav: '🐎', cat: '🪨', sc: '🔭' };
let _ogAcik = false, _ogH = '';
function ogSayilar() {
  const ev = {}, sef = {}, egt = {}, rev = {};
  const ks = Object.keys(U).concat(['sc']);
  ks.forEach(function (k) { ev[k] = Math.floor(S.ar[k] || 0); sef[k] = 0; egt[k] = (S.tr && S.tr[k] && S.tr[k].n) || 0; rev[k] = Math.floor((S.revir && S.revir[k]) || 0); });
  (S.sefer || []).forEach(function (m) { for (const k in (m.A || {})) sef[k] = (sef[k] || 0) + Math.round(m.A[k] || 0); });
  (S.ex || []).forEach(function (x) { sef.sc += x.n || 0; }); // harabelere giden keşif ekipleri
  return { ks: ks, ev: ev, sef: sef, egt: egt, rev: rev };
}
function ogBirlikGuc(k) {
  let w = 1, d = 1; try { w = tW(k) * (k === 'cat' ? 1.5 : 1); d = tA(k); } catch (e) { }
  let ma = 1, ha = 1; try { const cm = kkSavasCm(); ma = (1 + .08 * (S.lv.tatk || 0)) * (1 + vb()) * cm; ha = (1 + .08 * (S.lv.tdef || 0)) * (1 + vb()) * cm; } catch (e) { }
  return { v: (AT[k] || 0) * w * ma, c: (HP[k] || 0) * d * ha };
}
function ogSure(ms) { try { return kkSure(ms); } catch (e) { return Math.ceil(ms / 60000) + ' dk'; } }
function ogHtml() {
  const N = ogSayilar(), now = Date.now();
  let topEv = 0, topSef = 0, topEgt = 0, topRev = 0;
  // keşif ekibi ordu sayılmaz: toplamlara girmez, aşağıda ayrı "Keşif" bölümünde gösterilir
  N.ks.forEach(function (k) { if (k === 'sc') return; topEv += N.ev[k]; topSef += N.sef[k]; topEgt += N.egt[k]; topRev += N.rev[k]; });
  let guc = 0; try { _kkPG.t = 0; guc = kkOyuncuGuc(); } catch (e) { }
  let up = { f: 0, a: 0 }; try { up = upk(); } catch (e) { }
  let pop = 0, cp = 0; try { if (typeof kyAskCap === 'function') { for (const k in U) { pop += kyAskSay(k); cp += kyAskCap(k); } } else { pop = armyPop(); cp = popCap(); } } catch (e) { }
  let h = '<div class="ogust">' +
    '<div><b>' + fmt(topEv + topSef) + '</b><small>' + kkL('asker', 'soldiers') + '</small></div>' +
    '<div><b>' + fmt(Math.round(guc)) + '</b><small>' + kkL('toplam güç', 'total power') + '</small></div>' +
    '<div><b>' + fmt(topEgt) + '</b><small>' + kkL('eğitimde', 'training') + '</small></div>' +
    '<div><b>' + fmt(topRev) + '</b><small>' + kkL('revirde', 'wounded') + '</small></div></div>';
  h += '<p class="eff ogbak"><small>' + kkL('Bakım: ', 'Upkeep: ') + '<i class="ic f"></i>' + fmt(Math.round(up.f * 10) / 10) + kkL('/sn', '/s') + ' · <i class="ic a"></i>' + fmt(Math.round(up.a * 10) / 10) + kkL('/sn', '/s') + ' · ⚔️ ' + fmt(pop) + '/' + fmt(cp) + kkL(' kışla sınırı', ' barracks cap') + '</small></p>';
  h += '<h4 class="ogh">' + kkL('Askerler', 'Troops') + '</h4>';
  N.ks.forEach(function (k) {
    if (k === 'sc') { h += '<h4 class="ogh">' + kkL('Keşif', 'Scouting') + '</h4>'; }
    const u = k === 'sc' ? SC : U[k]; if (!u) return;
    const tot = N.ev[k] + N.sef[k], ac = k === 'sc' || (S.lv[k] || 0) >= 1;
    if (!ac && !tot && !N.egt[k]) return;
    const ad = kkT(u.n);
    let s = '<div class="ogrow"' + (U[k] ? ' data-ogu="' + k + '" role="button" tabindex="0"' : '') + '><span class="ogic">' + (U[k] && typeof BIRIM_RESIM !== 'undefined' && BIRIM_RESIM[k] ? '<img loading="lazy" class="ogimg" src="kucuk-krallik/birim/' + k + '.webp?v=2" alt="">' : (OG_IC[k] || '•')) + '</span><span class="ogmid"><b>' + kkEsc(ad) + '</b><span class="ogch">' +
      '<span>🏠 ' + fmt(N.ev[k]) + '</span>' + (N.sef[k] ? '<span>⚔️ ' + fmt(N.sef[k]) + '</span>' : '') + (N.egt[k] ? '<span>🏋️ ' + fmt(N.egt[k]) + '</span>' : '') + (N.rev[k] ? '<span>🩹 ' + fmt(N.rev[k]) + '</span>' : '') + '</span>';
    if (k !== 'sc' && AT[k]) {
      const g = ogBirlikGuc(k), kw = typeof KW !== 'undefined' && KW[k], ka = typeof KA !== 'undefined' && KA[k];
      s += '<small>' + kkL('Vuruş ', 'Attack ') + fmt(Math.round(g.v * 10) / 10) + ' · ' + kkL('Can ', 'Health ') + fmt(Math.round(g.c * 10) / 10) + (kw ? ' · ' + kkL('Silah Sv ', 'Weapon Lv ') + (S.lv[kw] || 0) + ' · ' + kkL('Zırh Sv ', 'Armor Lv ') + (S.lv[ka] || 0) : '') + '</small>';
      if ((u.g && u.g.length) || (u.z && u.z.length)) s += '<small>' + (u.g && u.g.length ? kkL('Üstün: ', 'Strong vs: ') + u.g.map(kkT).join(', ') : '') + (u.g && u.g.length && u.z && u.z.length ? ' · ' : '') + (u.z && u.z.length ? kkL('Zayıf: ', 'Weak vs: ') + u.z.map(kkT).join(', ') : '') + '</small>';
    }
    s += '</span><span class="ogtop">' + fmt(tot) + '</span></div>';
    h += s;
  });
  const SF = (S.sefer || []).slice().sort(function (a, b) { return (a.t1 || 0) - (b.t1 || 0); });
  h += '<h4 class="ogh">' + kkL('Seferler', 'Marches') + ' <small>' + SF.length + '</small></h4>';
  if (!SF.length) h += '<p class="eff" style="margin:0"><small>' + kkL('Şu an yolda sefer yok.', 'No marches on the road right now.') + '</small></p>';
  SF.forEach(function (m) {
    let ad = ''; try { ad = seferAd(m); } catch (e) { ad = m.kind; }
    const n = Object.keys(m.A || {}).reduce(function (a, k) { return a + Math.round(m.A[k] || 0); }, 0);
    const ks = (typeof kahSeferIds === 'function' ? kahSeferIds(m) : []).map(function (id) { const x = kahBul(id); return x ? (typeof kahIk === 'function' ? kahIk(x, 'uik') : (KAHS[x.s] || {}).i + ' ') + kkEsc(x.ad) : ''; }).filter(Boolean);
    const kal = Math.max(0, (m.t1 || now) - now), don = m.ph === 'back';
    h += '<div class="ogsf"><span>' + (m.res ? '⛏️' : '⚔️') + ' <b>' + kkEsc(kkT(ad)) + '</b> · ' + fmt(n) + ' ' + kkL('asker', 'soldiers') + (ks.length ? ' · ' + ks.join(', ') : '') + '</span><small>' + (don ? kkL('dönüş ', 'return ') : m.ph === 'work' ? kkL('iş biter ', 'work ends ') : kkL('varış ', 'arrival ')) + ogSure(kal) + '</small></div>';
  });
  const L = typeof kahListe === 'function' ? kahListe() : [];
  h += '<h4 class="ogh">' + kkL('Komuta', 'Command') + '</h4>';
  if (S.komutan) { let km = 0; try { km = Math.round((komMul() - 1) * 100); } catch (e) { } const KA_ = typeof komkAktif === 'function' ? komkAktif() : null; h += '<div class="ogsf"><span>' + (KA_ && typeof KOMK_RESIM !== 'undefined' && KOMK_RESIM[KA_.id] ? '<img loading="lazy" class="ogpor" src="kucuk-krallik/komutan/' + KA_.id + '.webp" alt="">' : kkEsc(S.komutan.cr || '') + ' ') + kkEsc(S.komutan.ad) + ' · ' + kkL('Sv ', 'Lv ') + (S.komutan.sv || 1) + '</span><small>' + kkL('savaş gücü +%', 'battle power +') + km + kkL('', '%') + '</small></div>'; }
  else h += '<p class="eff" style="margin:0"><small>' + kkL('Komutan yok — Komutan sekmesinden işe al.', 'No commander — hire one in the Commander tab.') + '</small></p>';
  L.forEach(function (x) {
    const K = KAHS[x.s] || {}, un = typeof kahUnvanAd === 'function' ? kahUnvanAd(x) : '';
    h += '<div class="ogsf"><span>' + (typeof kahIk === 'function' ? kahIk(x, 'ogpor') : (K.i || '') + ' ') + '<b>' + kkEsc(x.ad) + '</b> · ' + kkL(K.n, K.ne) + ' ' + kkL('Sv ', 'Lv ') + x.sv + (un ? ' · ' + un : '') + '</span><small>' + (kahMesgul(x.id) ? '⏳ ' + kkL('seferde', 'on a march') : '🏠 ' + kkL('hazır', 'ready')) + '</small></div>';
  });
  h += '<div class="btns" style="margin-top:12px;justify-content:flex-end"><button class="sm g" data-oga="o">' + kkL('Birlikler', 'Squads') + '</button><button class="sm g" data-oga="s">' + kkL('Cephe', 'Front') + '</button></div>';
  return h;
}
function orduGenelAc() {
  _ogAcik = true; _ogH = ogHtml();
  kkMAc('<img loading="lazy" class="ogti" src="kucuk-krallik/ikon/t-o.webp" alt=""> ' + kkL('Ordunun tamamı', 'Whole army'), '<div id="ogv">' + _ogH + '</div>', function (e, b) {
    if (b && b.dataset.oga) { kkMKapat(); const t = document.querySelector('.tab[data-t="' + b.dataset.oga + '"]'); if (t) t.click(); }
  });
  _ogAcik = true;
}
function orduGenelCiz() { if (!_ogAcik) return; const el = $('ogv'); if (!el) return; const h = ogHtml(); if (h !== _ogH) { _ogH = h; if (typeof kkYama === 'function') kkYama(el, h); else el.innerHTML = h; } }

function kimlikInit() {
  const st = document.createElement('style');
  st.textContent = '#kkM{position:fixed;inset:0;z-index:190;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(10,14,12,.45)}#kkM.hide{display:none}' +
    '#kkM .kkmk{width:min(460px,100%);max-height:calc(100vh - 32px);overflow:auto;margin:0;padding:14px 16px 16px;box-shadow:0 18px 50px rgba(0,0,0,.35)}' +
    '.kkmh{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px}.kkmh h3{margin:0}' +
    '.kkmh .kkDetB{margin-left:auto;white-space:nowrap;padding:4px 10px;font-size:12.5px}.kkmh .kkDetB+[data-mx]{margin-left:0}#kkM:not(.kkDetAc) .kkDet,#kkM:not(.kkDetAc) .kdr.alt{display:none!important}' +
    '#kkM{background:rgba(10,8,6,.6)}#kkM .kkmk{-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px);max-height:calc(100dvh - 32px)}' +
    '.kkad label{display:flex;flex-direction:column;gap:4px;font-weight:700;font-size:13px}.kkad input{font:inherit;font-size:16px;padding:9px 10px;border-radius:10px;border:1px solid var(--line);background:var(--card,#fff);color:inherit}.kkads{display:flex;gap:6px;margin-top:10px;flex-wrap:wrap}' +
    '.kkduz{padding:0 6px!important;min-height:0!important;font-size:12px!important;line-height:1.5!important;vertical-align:middle;margin-left:2px}' +
    '.hansec{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:8px 0;padding:8px 10px;border-radius:10px;border:1px dashed var(--acc);font-size:13px}' +
    '.kahun{font-size:11px;font-weight:800;padding:1px 6px;border-radius:8px;background:var(--gold,#E3C16F);color:#3a2a08;vertical-align:middle}' +
    '.ogust{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.ogust div{display:flex;flex-direction:column;align-items:center;padding:8px 4px;border-radius:10px;background:color-mix(in srgb,var(--line) 45%,transparent)}.ogust b{font-size:16px}.ogust small{color:var(--mute);font-size:11.5px}' +
    '.ogbak{margin:8px 0 0}.ogh{margin:14px 0 4px;font-size:14px}.ogh small{color:var(--mute);font-weight:400}' +
    '.ogrow[data-ogu]{cursor:pointer}.ogrow{display:flex;align-items:center;gap:10px;padding:8px 0;border-top:1px solid var(--line)}.ogic{font-size:22px;width:52px;text-align:center;flex:none}.ogimg{width:52px;height:52px;object-fit:contain;display:block;filter:drop-shadow(0 1px 2px rgba(0,0,0,.35))}.ogsf .ogpor,.ogsf img.ogpor{width:28px;height:28px;border-radius:50%;object-fit:cover;object-position:50% 25%;vertical-align:-8px;margin-right:6px;box-shadow:0 0 0 1.5px var(--gold,#C9A145)}.ogti{width:26px;height:26px;vertical-align:-6px}.ogmid{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.ogmid small{color:var(--mute);font-size:12px}.ogch{display:flex;flex-wrap:wrap;gap:4px 10px;font-size:13px}.ogtop{font-weight:800;font-size:16px;white-space:nowrap}' +
    '.ogsf{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 0;border-top:1px solid var(--line);font-size:13px}.ogsf small{color:var(--mute);white-space:nowrap}' +
    '.ogbtn{margin:0 0 10px}';
  document.head.appendChild(st);
  // giriş noktaları: Ordu sekmesi ve Lord sekmesindeki Asker gücü kartı
  const ast = $('ast');
  if (ast && !$('ogBtn')) { const b = document.createElement('button'); b.id = 'ogBtn'; b.className = 'sm ogbtn'; b.type = 'button'; b.textContent = '🛡️ ' + kkL('Ordunun tamamı', 'Whole army'); b.addEventListener('click', orduGenelAc); ast.parentNode.insertBefore(b, ast); }
  const ugn = $('ugn');
  if (ugn && !$('ogBtn2')) { const b = document.createElement('button'); b.id = 'ogBtn2'; b.className = 'sm g'; b.type = 'button'; b.style.marginTop = '8px'; b.textContent = '🛡️ ' + kkL('Ordunun tamamı', 'Whole army'); b.addEventListener('click', orduGenelAc); ugn.parentNode.appendChild(b); }
  // komutan adı
  const kv = $('komv'); if (kv && !kv._kim) { kv._kim = 1; kv.addEventListener('click', function (e) { const b = e.target.closest('button[data-komad]'); if (b) komAdDuzenle(); }); }
  setInterval(function () { try { orduGenelCiz(); } catch (e) { } }, 1000);
  try { kkDavetKur(); } catch (e) { console.error('davet', e); }
}

/* ---------- arkadaş daveti ----------
   Site genelindeki paylaş düğmesi (js/site.js → erPaylas) bu metni kullanır. Lonca üyesiysen davet bağlantısı lonca kodunu taşır:
   gelen oyuncu Arena › Lonca'da kodu hazır bulur. */
function kkDavetUrl(kod) {
  const kok = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : 'https://erdevelop.com/GameKingdom10.html';
  return kok + (kod ? '?lonca=' + encodeURIComponent(kod) : '');
}
function kkDavetVeri(lonca) {
  const ad = (typeof kAyar !== 'undefined' && kAyar.ad && kAyar.ad.trim()) || '', kod = lonca && typeof kAyar !== 'undefined' ? (kAyar.lonca || '') : '';
  const metin = kod
    ? kkL('Küçük Krallık’ta loncama katıl! Krallığını kur, birlikte savaşalım. Lonca kodu: ' + kod, 'Join my guild in Little Kingdom! Build your kingdom and fight with us. Guild code: ' + kod)
    : kkL('Küçük Krallık’ta kendi krallığını kur — köyden imparatorluğa, ücretsiz ve tarayıcıda.' + (ad ? ' Ben ' + ad + ' olarak oynuyorum, gel savaşalım!' : ''), 'Build your own kingdom in Little Kingdom — from village to empire, free in your browser.' + (ad ? ' I play as ' + ad + ', come fight me!' : ''));
  return { baslik: kkL('Küçük Krallık', 'Little Kingdom'), metin: metin, url: kkDavetUrl(kod) };
}
async function kkDavet(lonca) {
  const v = kkDavetVeri(lonca);
  if (typeof window.erPaylas === 'function') return window.erPaylas(v);
  try { if (navigator.share) return await navigator.share({ title: v.baslik, text: v.metin, url: v.url }); } catch (e) { if (e && e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(v.metin + ' ' + v.url); toast(kkL('Davet bağlantısı kopyalandı', 'Invite link copied')); } catch (e) { toast(v.url); }
}
function kkDavetKur() {
  window.erPaylasVeri = function () { return kkDavetVeri(true); };
  // Profil sekmesinin başına davet kartı
  const pp = $('p-p');
  if (pp && !$('kkDavetK')) {
    const k = document.createElement('article'); k.className = 'card'; k.id = 'kkDavetK';
    k.innerHTML = '<div class="top"><h3>' + (typeof kartIk === 'function' ? kartIk('davet', '📨') : '📨') + ' ' + kkL('Arkadaşını davet et', 'Invite a friend') + '</h3></div><p class="eff">' + kkL('Bağlantıyı WhatsApp, mesaj ya da e-postayla gönder. Lonca üyesiysen bağlantı lonca kodunu da taşır; arkadaşın tek dokunuşla loncana katılır.', 'Send the link by WhatsApp, message or email. If you are in a guild the link carries your guild code so your friend can join in one tap.') + '</p><div class="btns" style="margin-top:8px;gap:6px;flex-wrap:wrap"><button class="sm" data-davet="1">📨 ' + kkL('Davet gönder', 'Send invite') + '</button></div>';
    k.addEventListener('click', function (e) { if (e.target.closest('[data-davet]')) kkDavet(true); });
    pp.insertBefore(k, pp.firstChild);
  }
  // davetle gelen: ?lonca=KOD
  let kod = ''; try { kod = (new URLSearchParams(location.search).get('lonca') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6); } catch (e) { }
  if (kod) {
    try { localStorage.setItem('kk-davet-lonca', kod); } catch (e) { }
    try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) { }
    setTimeout(function () { toast(kkL('Loncaya davet edildin (kod ' + kod + '). Arena › Lonca’dan katılabilirsin.', 'You were invited to a guild (code ' + kod + '). Join from Arena › Guild.')); }, 1500);
  }
  // lonca kartı: davet kodunu hazırla, üyeye "Davet et" düğmesi
  const ly = window.loncaYenile;
  if (typeof ly === 'function' && !ly._davet) {
    const w = async function () {
      const r = await ly.apply(this, arguments);
      try {
        let dk = ''; try { dk = localStorage.getItem('kk-davet-lonca') || ''; } catch (e) { }
        const inp = $('loncaKodI');
        if (inp && dk && !inp.value) { inp.value = dk; if (!$('kkDavetNot')) inp.closest('.sl').insertAdjacentHTML('beforebegin', '<p class="eff" id="kkDavetNot" style="margin:10px 0 0">📨 ' + kkL('Davet kodu hazır: ' + dk + ' — "Katıl"a bas.', 'Invite code ready: ' + dk + ' — press "Join".') + '</p>'); }
        if (typeof kAyar !== 'undefined' && kAyar.lonca) { try { localStorage.removeItem('kk-davet-lonca'); } catch (e) { } }
        const ab = $('loncaAyrilB');
        if (ab && !$('loncaDavetB')) { const b = document.createElement('button'); b.className = 'sm'; b.id = 'loncaDavetB'; b.textContent = '📨 ' + kkL('Loncaya davet et', 'Invite to guild'); b.onclick = function () { kkDavet(true); }; ab.parentNode.insertBefore(b, ab); }
      } catch (e) { }
      return r;
    };
    w._davet = 1; window.loncaYenile = w;
  }
}
