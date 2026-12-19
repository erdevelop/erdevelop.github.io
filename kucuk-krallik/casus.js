/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Casus (17.2)
   Hedef kartında "🕵️ Casus gönder": saldırmadan önce hedefe casus yollanır (Gözcü kulesi Sv 1 gerekir).
   · Bedel altın; yol, ordu seferinin yarısı kadar sürer. Asker ve enerji harcamaz.
   · Aynı anda casus sayısı: 1 + Gözcü kulesi Sv / 10 (en çok 3).
   · Yakalanma olasılığı: %30 − Gözcü kulesi Sv (en az %5). Yakalanan casusun altını gider, bilgi gelmez.
   · Dönen casus: düşmanın taktiği KESİN görünür (Gözcü kulesi seviyesine bakılmaz) ve 1 saatlik istihbarat bırakır:
     o hedefe gönderilen ilk seferde savaş gücü +%5 (+ Gözcü kulesi Sv başına %0,1, en çok +%10). Rapor posta kutusuna gelir.
   Durum: S.casus = [{id, kind, target, key, ad, t0, t1, yk}] yoldakiler; S.csIst = {anahtar: {d, e, u, b}} istihbarat.
   Ana oyun betiğinden ÖNCE yüklenir; yalnızca tanımlar içerir. csInit icerikInit içinden çağrılır. */

const CS_SURE = 3600 * 1000;    // istihbarat süresi
function csKule() { return (typeof S !== 'undefined' && S && S.lv && S.lv.tower) || 0; }
function csMax() { return Math.min(3, 1 + Math.floor(csKule() / 10)); }
function csYakalanma() { return Math.max(5, 30 - csKule()) / 100; }
function csBonus() { return Math.min(.10, .05 + .001 * csKule()); }
function csBedel() { return typeof kkOdul === 'function' ? kkOdul('g', 30 + 2 * csKule(), 3) : 30; }
function csListe() { if (!Array.isArray(S.casus)) S.casus = []; return S.casus; }
function csIst() { if (!S.csIst || typeof S.csIst !== 'object') S.csIst = {}; return S.csIst; }
// kartın hedefi → [tür, hedef] (taktiği olan hedefler: dalga, bölge, lord, kuşatma, kamp/ejder)
function csHedef(e) { return typeof takHedef === 'function' ? takHedef(e) : null; }
function csAnahtar(kind, target) { return typeof takAnahtar === 'function' ? takAnahtar(kind, target) : kind + ':' + target; }
function csGecerli(kind, target) { const i = csIst()[csAnahtar(kind, target)]; return i && i.e > Date.now() ? i : null; }
function csYolda(kind, target) { return csListe().find(function (c) { return c.kind === kind && String(c.target) === String(target); }) || null; }
function csHedefAd(kind, target) {
  try { if (typeof seferAd === 'function') { const a = seferAd({ kind: kind, target: target }); if (kind === 'wave') return kkL('Dalga ', 'Wave ') + (S.wave || 1); return kkT(a); } } catch (e) { }
  return kkL('Hedef', 'Target');
}
function csYol(kind, target) {
  let p = null; try { p = seferPos(kind, target); } catch (e) { }
  const d = p ? Math.max(12, Math.hypot(p[0] - KXY()[0], p[1] - KXY()[1]) * 7) : 30, m = typeof kkSeferMul === 'function' ? kkSeferMul() : 1;
  return Math.max(15, Math.round(d * m * .5)) * 1000;
}
function csGonder(kind, target) {
  if (csKule() < 1) return toast(kkL('🕵️ Casus için Gözcü kulesi gerekir', '🕵️ Spies need a Watchtower'));
  if (csYolda(kind, target)) return toast(kkL('Bu hedefe zaten casus gitti', 'A spy is already on the way'));
  if (csListe().length >= csMax()) return toast(kkL('Aynı anda en çok ' + csMax() + ' casus (Gözcü kulesinin her 10 seviyesi +1)', 'At most ' + csMax() + ' spies at once (+1 per 10 Watchtower levels)'));
  const b = csBedel(); if ((S.g || 0) < b) return toast(kkL('Altın yetmiyor: ' + fmt(b) + ' gerekli', 'Not enough gold: ' + fmt(b) + ' needed'));
  S.g -= b;
  const now = Date.now(), dur = csYol(kind, target);
  csListe().push({ id: 'c' + now.toString(36), kind: kind, target: target, key: csAnahtar(kind, target), ad: csHedefAd(kind, target), t0: now, t1: now + dur, yk: Math.random() < csYakalanma() ? 1 : 0, g: b });
  if (typeof sfx === 'function') sfx('tap');
  toast('🕵️ ' + kkL('Casus yola çıktı · ', 'Spy dispatched · ') + tm(dur / 1000) + ' · −' + fmt(b) + kkL(' altın', ' gold'));
  save(); render();
}
// dönen casusları işle (oyun kapalıyken dönenler de açılışta işlenir)
function csTick() {
  if (typeof S === 'undefined' || !S || !Array.isArray(S.casus) || !S.casus.length) { csTemizle(); return; }
  const now = Date.now(); let deg = false;
  S.casus = S.casus.filter(function (c) {
    // 17.223: yakalanacak casus hedefe varınca (yolun yarısında) yakalanır, dönmez
    if (c.t1 > now && !(c.yk && now >= c.t0 + (c.t1 - c.t0) / 2)) return true; deg = true;
    let xy = null; try { const p = seferPos(c.kind, c.target); if (p) xy = [p[0], p[1]]; } catch (e) { }
    if (c.yk) {
      try { postaEkle('savas', '🕵️ ' + kkL('Casus yakalandı: ', 'Spy caught: ') + c.ad, kkL('Casusun düşmanın nöbetçilerine yakalandı; bilgi gelmedi. Gözcü kulesini yükselttikçe yakalanma olasılığı düşer (şu an %' + Math.round(csYakalanma() * 100) + ').', 'Your spy was caught by the enemy guards; no report came back. A higher Watchtower lowers the risk (now ' + Math.round(csYakalanma() * 100) + '%).'), { ik: '🕵️', xy: xy }); } catch (e) { }
      try { kkOlay('🕵️ ' + kkL('Casus yakalandı: ', 'Spy caught: ') + c.ad); } catch (e) { }
      return false;
    }
    const d = typeof takDusman === 'function' ? takDusman(c.kind, c.target) : null, bon = csBonus();
    csIst()[c.key] = { d: d, e: now + CS_SURE, u: 0, b: bon, kind: c.kind, target: c.target };
    let ordu = '';
    try { const T = typeof kkHedefDusman === 'function' ? kkHedefDusman(c.kind, c.target) : null; if (T && T[0]) ordu = Object.keys(T[0]).filter(function (k) { return U[k] && T[0][k] >= 1; }).map(function (k) { return fmt(Math.round(T[0][k])) + ' ' + kkT(U[k].n); }).join(', '); } catch (e) { }
    const govde = kkL('Casusun döndü. ', 'Your spy is back. ') +
      (d ? kkL('Düşmanın taktiği kesin: ', 'The enemy tactic is certain: ') + takAd(d) + '. ' : '') +
      (ordu ? kkL('Ordu: ', 'Army: ') + ordu + '. ' : '') +
      kkL('1 saat içinde bu hedefe gönderdiğin ilk seferde savaş gücün +%' + Math.round(bon * 100) + '.', 'Your first march to this target within 1 hour gets +' + Math.round(bon * 100) + '% battle power.');
    // 17.310: görsel rapor için yapılı veri (casusrapor.js kkCasusRap)
    let cs = null;
    try { const T = typeof kkHedefDusman === 'function' ? kkHedefDusman(c.kind, c.target) : null, ben = kkCsBen(); cs = { k: 'npc', ad: c.ad, A: ben.A, P: ben.P, E: T && T[0] ? kkCsOrdu(T[0]) : {}, Q: T && T[0] ? Math.round(kkOrduGuc(T[0]) * (T[1] || 1)) : 0, tak: d || '', bon: bon, ist: now + CS_SURE }; } catch (e) { }
    try { postaEkle('savas', '🕵️ ' + kkL('Casus raporu: ', 'Spy report: ') + c.ad, govde, { ik: '🕵️', xy: xy, cs: cs || undefined }); } catch (e) { }
    try { kkOlay('🕵️ ' + kkL('Casus raporu geldi: ', 'Spy report: ') + c.ad); } catch (e) { }
    if (typeof sfx === 'function') try { sfx('coin'); } catch (e) { }
    return false;
  });
  csTemizle();
  if (deg) { save(); try { const h = $('hedefv'); if (h) h._h = ''; render(); } catch (e) { } }
}
function csTemizle() { if (!S || !S.csIst) return; const now = Date.now(); for (const k in S.csIst) if (!S.csIst[k] || S.csIst[k].e <= now) delete S.csIst[k]; }
// hedef kartındaki casus satırı
function csSatir(e) {
  const h = csHedef(e); if (!h) return '';
  const kind = h[0], target = h[1], now = Date.now(), y = csYolda(kind, target), ist = csGecerli(kind, target);
  let s = '<div class="cssat"><span>🕵️ ';
  if (y) s += kkL('Casus yolda · ', 'Spy on the way · ') + tm(Math.max(0, (y.t1 - now) / 1000)) + '</span>';
  else if (ist) s += (ist.u ? kkL('İstihbarat kullanıldı · taktik ', 'Intel used · tactic ') : kkL('İstihbarat: ilk seferde güç <b>+%' + Math.round(ist.b * 100) + '</b> · ', 'Intel: first march power <b>+' + Math.round(ist.b * 100) + '%</b> · ')) + kkL('kesin', 'certain') + ' · ' + tm(Math.max(0, (ist.e - now) / 1000)) + '</span>';
  else if (csKule() < 1) s += kkL('Casus göndermek için Gözcü kulesi gerekir', 'Build a Watchtower to send spies') + '</span>';
  else { const b = csBedel(), dolu = csListe().length >= csMax(); s += kkL('Taktiği kesinleştir, ilk seferde güç +%' + Math.round(csBonus() * 100) + ' · yakalanma %' + Math.round(csYakalanma() * 100), 'Reveal the tactic, +' + Math.round(csBonus() * 100) + '% power on the first march · ' + Math.round(csYakalanma() * 100) + '% risk of capture') + '</span><button class="sm g" data-csg="' + kind + '|' + (target == null ? '' : kkEsc(String(target))) + '"' + ((S.g || 0) < b || dolu ? ' disabled' : '') + ' title="' + kkEsc(dolu ? kkL('Bütün casuslar yolda', 'All spies are out') : kkL('Yol: ', 'Trip: ') + tm(csYol(kind, target) / 1000)) + '">🕵️ ' + kkL('Casus', 'Spy') + ' · <i class="ic g"></i> ' + fmt(b) + '</button>'; }
  return s + '</div>';
}
// casus taktiği kesinleştirir
function csTakSar() {
  const o = window.takGorunen; if (typeof o !== 'function' || o._cs) return;
  const w = function (kind, target) { const i = csGecerli(kind, target); if (i && typeof takDusman === 'function') return { t: takDusman(kind, target), b: 'kesin' }; return o.apply(this, arguments); };
  w._cs = 1; window.takGorunen = w;
}
// sefer gönderilince istihbarat o sefere işlenir (bir kez)
function csSeferSar() {
  const o = window.seferGonder; if (typeof o !== 'function' || o._cs) return;
  const w = function (kind, target) {
    const n0 = Array.isArray(S.sefer) ? S.sefer.length : 0, r = o.apply(this, arguments);
    try { if (Array.isArray(S.sefer) && S.sefer.length > n0) { const m = S.sefer[S.sefer.length - 1], i = csGecerli(m.kind, m.target); if (i && !i.u && (!m.res || (typeof ksIsgalObj === 'function' && ksIsgalObj(m.target)))) { i.u = 1; m.casus = i.b; } } } catch (e) { }
    return r;
  };
  w._cs = 1; window.seferGonder = w;
}
// savaş gücü: sefer çözülürken (kkIcOnce) ve kartta tahmin çizilirken
function csGucSar() {
  const g = window.kkIcGuc; if (typeof g === 'function' && !g._cs) { const w = function () { const v = g.apply(this, arguments); return window._csCarp && !window._kkGucHesap ? v * window._csCarp : v; }; w._cs = 1; window.kkIcGuc = w; }
  const a = window.kkIcOnce; if (typeof a === 'function' && !a._cs) { const w = function (m) { const r = a.apply(this, arguments); window._csCarp = m && m.casus ? 1 + m.casus : null; return r; }; w._cs = 1; window.kkIcOnce = w; }
  const b = window.kkIcSonra; if (typeof b === 'function' && !b._cs) { const w = function () { window._csCarp = null; return b.apply(this, arguments); }; w._cs = 1; window.kkIcSonra = w; }
  const c = window.w2Card;
  if (typeof c === 'function' && !c._cs) {
    const w = function () {
      let e = null; try { if (window.selKind && window.selKind !== 'none') e = wEnts().find(wSelIs); } catch (x) { }
      const h = csHedef(e), i = h ? csGecerli(h[0], h[1]) : null, once = window._csCarp;
      window._csCarp = i && !i.u ? 1 + i.b : null;
      let html; try { html = c.apply(this, arguments); } finally { window._csCarp = once; }
      if (!h || typeof html !== 'string') return html;
      const sat = csSatir(e), at = html.lastIndexOf('<div class="foot"');
      return at < 0 ? html : html.slice(0, at) + sat + html.slice(at);
    };
    w._cs = 1; window.w2Card = w;
  }
}
function csInit() {
  const st = document.createElement('style');
  st.textContent = '.cssat{display:flex;align-items:center;justify-content:space-between;gap:6px 8px;flex-wrap:wrap;margin:6px 0 2px;font-size:13px;color:var(--mute)}.cssat b{color:var(--acc2,var(--acc))}.cssat button{flex:none}';
  document.head.appendChild(st);
  csTakSar(); csSeferSar(); csGucSar();
  document.addEventListener('click', function (ev) {
    const b = ev.target.closest && ev.target.closest('button[data-csg]'); if (!b || b.disabled) return;
    ev.stopPropagation();
    const p = b.dataset.csg.split('|'), kind = p[0];
    let target = p[1] === '' ? null : p[1];
    if (target != null && (kind === 'ter') && /^\d+$/.test(target)) target = +target;
    if (target != null && kind === 'lord') { const l = (S.lords || []).find(function (x) { return String(x.id) === target; }); if (l) target = l.id; }
    csGonder(kind, target);
    ['hedefv', 'kmselBig'].forEach(function (id) { const el = $(id); if (el) el._h = ''; }); render();
  }, true);
  csTick(); setInterval(function () { try { csTick(); } catch (e) { } }, 1000);
}
