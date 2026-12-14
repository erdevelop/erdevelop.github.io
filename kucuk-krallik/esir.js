/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Esir ve fidye (17.3)
   Bir lord yenilince %30 olasılıkla esir düşer (zindanda en çok 3 esir). Esir 24 saat tutulur, sonra kaçar.
   · 💰 Fidye: altın (çağa göre ölçeklenir) + mücevher; kademe büyüdükçe fidye büyür.
   · 🕊️ Serbest bırak: diğer lordlar sana yeniden güvenir (anlaşma bozma cezası kalkar) ve iyi niyet kazanırsın:
     sıradaki anlaşman (ticaret ya da ittifak) yarı fiyatına olur. İyi niyetler birikir (en çok 3).
   Durum: S.esir = [{id, ad, tier, col, cr, t0, e}], S.dipIyi = sayı.
   Ana oyun betiğinden ÖNCE yüklenir; yalnızca tanımlar içerir. esirInit icerikInit içinden çağrılır. */

const ESIR_SANS = .3, ESIR_MAX = 3, ESIR_SURE = 24 * 3600 * 1000;
function esirL() { if (!Array.isArray(S.esir)) S.esir = []; return S.esir; }
function esirFidye(x) { const t = x.tier || 1; return { g: typeof kkOdul === 'function' ? kkOdul('g', 120 * t, 15 + 5 * t) : 120 * t, mc: 3 * t }; }
function esirTemizle() {
  const now = Date.now(), L = esirL(), kac = L.filter(function (x) { return x.e <= now; });
  if (!kac.length) return;
  S.esir = L.filter(function (x) { return x.e > now; });
  kac.forEach(function (x) { try { postaEkle('savas', '⛓️ ' + kkL(kkT(x.ad) + ' zindandan kaçtı', kkT(x.ad) + ' escaped from the dungeon'), kkL('Esiri 24 saat içinde fidyeyle ya da serbest bırakarak değerlendirmedin.', 'You did not ransom or release the prisoner within 24 hours.'), { ik: '⛓️' }); } catch (e) { } });
  save();
}
// lord yenilince esir düşebilir
function esirSar() {
  const o = window.lordSavas; if (typeof o !== 'function' || o._es) return;
  const w = function (id) {
    let l0 = null; try { l0 = (S.lords || []).find(function (x) { return x.id === id; }); } catch (e) { }
    const once = l0 ? { ad: l0.ad, tier: l0.tier || 1, col: l0.col, cr: l0.cr, b: !!l0.beaten } : null;
    const r = o.apply(this, arguments);
    try {
      if (once && !once.b && l0.beaten && esirL().length < ESIR_MAX && Math.random() < ESIR_SANS) {
        const now = Date.now(), x = { id: 'e' + now.toString(36), ad: once.ad, tier: once.tier, col: once.col, cr: once.cr, t0: now, e: now + ESIR_SURE };
        esirL().push(x);
        const f = esirFidye(x);
        postaEkle('savas', '⛓️ ' + kkL(kkT(x.ad) + ' esir düştü', kkT(x.ad) + ' taken prisoner'), kkL('Savaştan sonra lord askerlerinin eline düştü. Savaş sekmesindeki Zindan kartından 24 saat içinde fidye iste (' + fmt(f.g) + ' altın + ' + f.mc + ' mücevher) ya da serbest bırak (sıradaki anlaşma yarı fiyatına).', 'After the battle the lord fell into your soldiers’ hands. From the Dungeon card in the War tab, within 24 hours, demand a ransom (' + fmt(f.g) + ' gold + ' + f.mc + ' gems) or set them free (your next pact costs half).'), { ik: '⛓️' });
        try { kkOlay('⛓️ ' + kkL(kkT(x.ad) + ' esir düştü', kkT(x.ad) + ' taken prisoner')); } catch (e) { }
        save(); esirCiz(true);
      }
    } catch (e) { console.error('esir', e); }
    return r;
  };
  w._es = 1; window.lordSavas = w;
  // iyi niyet: sıradaki anlaşma yarı fiyatına
  const f = window.dipFiyat; if (typeof f === 'function' && !f._es) { const w2 = function () { const v = f.apply(this, arguments); return (S.dipIyi || 0) > 0 ? Math.round(v * .5) : v; }; w2._es = 1; window.dipFiyat = w2; }
  const y = window.dipYap; if (typeof y === 'function' && !y._es) { const w3 = function () { const g0 = S.g || 0, r = y.apply(this, arguments); if ((S.g || 0) < g0 && (S.dipIyi || 0) > 0) { S.dipIyi--; save(); } return r; }; w3._es = 1; window.dipYap = w3; }
}
function esirKarar(id, ne) {
  const L = esirL(), i = L.findIndex(function (x) { return x.id === id; }); if (i < 0) return;
  const x = L[i]; L.splice(i, 1);
  if (ne === 'fidye') {
    const f = esirFidye(x); S.g = (S.g || 0) + f.g; S.st.g = (S.st.g || 0) + f.g;
    if (typeof mcVer === 'function') mcVer(f.mc, kkL('fidye', 'ransom'), true);
    toast('💰 ' + kkL(kkT(x.ad) + ' fidyesini ödedi: +' + fmt(f.g) + ' altın, +' + f.mc + ' 💎', kkT(x.ad) + ' paid the ransom: +' + fmt(f.g) + ' gold, +' + f.mc + ' 💎'));
    if (typeof sfx === 'function') sfx('coin');
  } else {
    S.dipCeza = 0; S.dipIyi = Math.min(3, (S.dipIyi || 0) + 1);
    toast('🕊️ ' + kkL(kkT(x.ad) + ' serbest: lordlar sana güveniyor, sıradaki anlaşma yarı fiyatına', kkT(x.ad) + ' set free: the lords trust you, your next pact costs half'));
    if (typeof sfx === 'function') sfx('tap');
  }
  save(); render(); esirCiz(true);
}
function esirHtml() {
  const L = esirL(), now = Date.now();
  let h = '<div class="top"><h3>' + kartIk('zindan', '⛓️') + ' ' + kkL('Zindan', 'Dungeon') + '</h3><span class="lv">' + L.length + ' / ' + ESIR_MAX + '</span></div>';
  h += L.map(function (x) {
    const f = esirFidye(x);
    return '<div class="esr"><div class="esm"><b><span style="color:' + kkEsc(x.col || 'inherit') + '">' + kkEsc(x.cr || '👑') + '</span> ' + kkEsc(kkT(x.ad)) + '</b><small>' + kkL('Kademe ', 'Tier ') + x.tier + ' · ' + kkL('kaçmasına ', 'escapes in ') + tm(Math.max(0, (x.e - now) / 1000)) + '</small></div><span class="btns" style="gap:6px;flex:none"><button class="sm" data-esf="' + x.id + '" title="' + kkEsc(kkL('Altın ve mücevher al', 'Take gold and gems')) + '">💰 ' + fmt(f.g) + ' · 💎' + f.mc + '</button><button class="sm g" data-esb="' + x.id + '" title="' + kkEsc(kkL('Sıradaki anlaşma yarı fiyatına; anlaşma bozma cezası kalkar', 'Next pact at half price; clears the pact-breaking penalty')) + '">🕊️ ' + kkL('Bırak', 'Free') + '</button></span></div>';
  }).join('');
  h += '<p class="eff" style="margin:6px 0 0"><small>' + kkL('Yenilen lordların %30’u esir düşer. Fidye altın ve mücevher getirir; serbest bırakmak lordların güvenini kazandırır.', '30% of defeated lords are taken prisoner. A ransom brings gold and gems; setting them free wins the lords’ trust.') + ((S.dipIyi || 0) > 0 ? ' 🕊️ ' + kkL('İyi niyet: ' + S.dipIyi + ' anlaşma yarı fiyatına', 'Goodwill: ' + S.dipIyi + ' pacts at half price') : '') + '</small></p>';
  return h;
}
function esirCiz(zorla) {
  const el = $('esv'); if (!el) return;
  const bos = !esirL().length; el.classList.toggle('hide', bos); if (bos) return;
  const pane = el.closest('.pane'); if (!zorla && pane && pane.classList.contains('hide')) return;
  const h = esirHtml(); if (el._h !== h) { el._h = h; el.innerHTML = h; }
}
function esirKur(deneme) {
  const hv = $('hedefv'); if (!hv) { if ((deneme || 0) < 30) setTimeout(function () { esirKur((deneme || 0) + 1); }, 500); return; }
  if ($('esv')) return;
  const a = document.createElement('article'); a.className = 'card hide'; a.id = 'esv'; hv.before(a);
  a.addEventListener('click', function (e) {
    const b = e.target.closest('button'); if (!b || b.disabled) return; e.stopPropagation();
    if (b.dataset.esf) esirKarar(b.dataset.esf, 'fidye'); else if (b.dataset.esb) esirKarar(b.dataset.esb, 'birak');
  });
  esirCiz(true);
}
function esirInit() {
  const st = document.createElement('style');
  st.textContent = '#esv .esr{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 0;border-top:1px solid var(--line)}#esv .esm{display:flex;flex-direction:column;min-width:0}#esv .esm small{color:var(--mute);font-size:12.5px}#esv .esr button{white-space:nowrap}';
  document.head.appendChild(st);
  esirSar(); esirKur(0); esirTemizle();
  setInterval(function () { try { esirTemizle(); esirCiz(false); } catch (e) { } }, 5000);
}
