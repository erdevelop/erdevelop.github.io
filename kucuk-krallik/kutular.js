/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Resimli kutular ve kutunun penceresi (17.389)
   Harikalar (tuccar.js), Binekler (binek.js), Tuzaklar (tuzak.js), Çanta / Dükkan (canta.js, dukkan.js) ve Sefer komutanları (kartkahraman.js)
   aynı kutu görünümünü kullanır. Binalar, Kışlalar ve Savunma yapıları kendi kutusunda (binakart.js).
   · Izgara: <div class="kutg kut2|kut3|kut4">, kutu: kutuT({...}). ac verilirse ("tür:kimlik") kutuya dokununca penceresi açılır.
   · Pencere içeriği KUTU_PEN[tür](kimlik) → { b: başlık, h: gövde, tik: düğme işi } ya da null (kapanır). Açıkken saniyede bir tazelenir.
   Yalnızca tanımlar içerir; dinleyiciler dosya yüklenince bağlanır. */

const KUTU_PEN = {}; // tür → işlev(kimlik)
let _kutuAcik = null;
// o: { ac, res (html), ad, alt (html), altc: az|vur, kose (sağ üst), sol (sol üst), not (html, alt bölüm), cls, attr }
function kutuT(o) {
  return '<div class="kut' + (o.cls ? ' ' + o.cls : '') + '"' + (o.ac ? ' role="button" tabindex="0" data-hk="kut" data-hid="' + o.ac + '" data-kutu="' + o.ac + '"' : '') + (o.attr || '') + '>' +
    '<span class="kutr">' + o.res + (o.sol ? '<span class="kuts">' + o.sol + '</span>' : '') + (o.kose ? '<span class="kutk">' + o.kose + '</span>' : '') + '</span>' +
    '<b class="kuta">' + o.ad + '</b>' + (o.alt ? '<small class="kutn' + (o.altc ? ' ' + o.altc : '') + '">' + o.alt + '</small>' : '') + (o.not || '') + '</div>';
}
function kutuIcerik(a) { const i = a.indexOf(':'), f = KUTU_PEN[a.slice(0, i)]; return f ? f(a.slice(i + 1)) : null; }
function kutuAc(a) {
  const r = kutuIcerik(a); if (!r) return;
  kkMAc(r.b, '<div id="kutPen"></div>', function (e, b) {
    if (!b || b.disabled) return; const x = kutuIcerik(a); if (x && x.tik) x.tik(b); kutuTazele();
  });
  _kutuAcik = a; kutuTazele();
}
function kutuTazele() {
  const p = document.getElementById('kutPen'); if (!_kutuAcik || !p) { _kutuAcik = null; return; }
  if (p.closest('#kkM').classList.contains('hide')) { _kutuAcik = null; p.remove(); return; }
  const r = kutuIcerik(_kutuAcik); if (!r) { _kutuAcik = null; kkMKapat(); return; }
  kkYaz(p, r.h);
}
(function () {
  const st = document.createElement('style'); st.id = 'kkKutular';
  st.textContent =
    '.kutg{display:grid;gap:8px;grid-template-columns:repeat(2,minmax(0,1fr))}.kutg.kut3{grid-template-columns:repeat(3,minmax(0,1fr))}.kutg.kut4{grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}' +
    '.kut{position:relative;display:flex;flex-direction:column;align-items:stretch;gap:3px;min-width:0;padding:6px;border:1px solid var(--line);border-radius:12px;background:var(--card);text-align:center;-webkit-tap-highlight-color:transparent}.kut[hidden]{display:none!important}.kut[data-kutu]{cursor:pointer}.kut[data-kutu]:active{transform:translateY(1px)}.kut[data-kutu]:focus-visible{outline:2px solid var(--gold,#C9A145);outline-offset:1px}' +
    '.kutr{position:relative;display:flex;align-items:center;justify-content:center;height:88px;border-radius:9px;font-size:46px;line-height:1;background:radial-gradient(ellipse 60% 22% at 50% 86%,rgba(40,60,20,.34),transparent 72%),linear-gradient(180deg,rgba(150,196,222,.34) 0 52%,rgba(122,164,84,.42) 74%,rgba(96,138,62,.5))}.kutr>img{display:block;width:100%!important;height:100%!important;margin:0!important;object-fit:contain;border-radius:9px}.kut2 .kutr{height:120px;font-size:64px}' +
    '.kuta{font-size:13px;line-height:1.2;overflow-wrap:anywhere;color:var(--ink)}.kut2 .kuta{font-size:14px}.kut .kutn{font-size:12px;line-height:1.3;color:var(--mute);overflow-wrap:anywhere}.kut .kutn.az{color:var(--lack,#b5523a)}.kut .kutn.vur{color:var(--ink);font-weight:700}' +
    '.kutk,.kuts{position:absolute;top:4px;z-index:2;max-width:calc(100% - 8px);padding:0 6px;border-radius:9px;font:700 11px/18px system-ui,sans-serif;color:#fff;background:rgba(30,22,12,.74);white-space:nowrap;pointer-events:none}.kutk{right:4px}.kuts{left:4px}' +
    '.kut.altin{border-color:var(--gold,#C9A145);box-shadow:0 0 0 1px var(--gold,#C9A145)}.kut.kapali .kutr>img{filter:grayscale(.9);opacity:.55}' +
    '.kutb{display:block;height:6px;border-radius:4px;background:var(--line);overflow:hidden}.kutb>i{display:block;height:100%;background:var(--acc2,var(--acc))}' +
    '.kut>button{width:100%;margin:2px 0 0;min-height:36px}.kut>button small{font-weight:600;font-size:11px}.kutc{display:flex;flex-wrap:wrap;justify-content:center;gap:2px 8px}.kutc>span{white-space:nowrap}.kutc .lack,.kupc .lack{color:var(--lack,#b5523a)}' +
    // pencere
    '.kupr{display:flex;align-items:center;justify-content:center;height:150px;margin:0 0 8px;font-size:96px;line-height:1}.kupr>img{width:150px!important;height:150px!important;object-fit:contain;border-radius:14px;margin:0!important}.kups{display:flex;flex-wrap:wrap;justify-content:center;gap:4px 10px;margin:0 0 8px;font-weight:700;font-size:13.5px}#kutPen p{margin:0 0 8px}.kupc{display:flex;flex-wrap:wrap;gap:4px 14px;margin:0 0 10px;font-size:14px;font-weight:700}#kutPen>button{width:100%;min-height:44px}' +
    '@media (max-width:360px){.kutg.kut3{gap:6px}.kutg.kut4{grid-template-columns:repeat(3,minmax(0,1fr))}.kut{padding:5px 4px}.kut2 .kutr{height:104px}.kuta{font-size:12px}.kut .kutn{font-size:11px}}';
  document.head.appendChild(st);
  document.addEventListener('click', function (e) {
    const k = e.target.closest && e.target.closest('[data-kutu]'); if (!k || e.target.closest('button,a,input')) return;
    try { sfx('tap'); } catch (x) { } kutuAc(k.dataset.kutu);
  });
  document.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.dataset && e.target.dataset.kutu) { e.preventDefault(); kutuAc(e.target.dataset.kutu); } });
  setInterval(function () { try { if (_kutuAcik) kutuTazele(); } catch (e) { } }, 1000);
})();
