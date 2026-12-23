/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Ana ekran bildirimleri hafif (17.107)
   Erdal üstte açılan karar/olay/"Sen yokken"/baskın kartlarını "çok kaba" buldu; altta haber şeridinin üstüne, ince istiyor.
   Ana ekran düzeninde (html.hudOn body.kkEv) bu kartlar alttan yukarı yığılır: haber şeridinin hemen üstünde, iki düğme sütununun
   arasında, koyu yarı saydam ince satırlar. Yeni gelen kart kapalı (yalnız başlık satırı) çıkar; dokununca açılır, başlığa yeniden
   dokununca kapanır. "Bir karar bekliyor" şeridi tek satır kalır (dokununca karar penceresi). Zoom düğmeleri yığının üstüne çıkar
   (hudZoomYer). Yalnızca tanımlar; hudBilInit icerikInit içinden çağrılır. */

const HB_SIRA = ['olayv', 'offsum', 'evt', 'draidc']; // alttan yukarı
var hbUst = 0;

function hbTaban() {
  // haber şeridinin (görünüyorsa) ya da alt düğmelerin üst kenarı, ekranın altından px
  // haber şeridi haber yokken gizlenir; yer sabit kalsın diye şeridin yerini tutan görünmez bir ölçü öğesi kullanılır
  const H = window.innerHeight, pr = document.getElementById('hbOlc');
  const ust = pr ? pr.getBoundingClientRect().top : H - 130;
  return Math.max(40, Math.round(H - ust + 6));
}
function hbilCiz() {
  const on = document.documentElement.classList.contains('hudOn') && document.body.classList.contains('kkEv');
  let y = hbTaban();
  if (typeof skYer === 'function') y = skYer(on, y); // 17.153: sohbet şeridi en altta, yığın onun üstünden başlar
  HB_SIRA.forEach(function (id) {
    const el = document.getElementById(id); if (!el) return;
    const gor = on && !el.classList.contains('hide') && el.innerHTML.trim() !== '';
    if (el.classList.contains('hbB') !== gor) el.classList.toggle('hbB', gor);
    if (!gor) { if (el.style.bottom) el.style.bottom = ''; return; }
    // yeni bildirim kapalı başlar
    if (id !== 'olayv') { const h = el.querySelector('.top h3'), k = h ? h.textContent : el.textContent.slice(0, 40); if (el.dataset.hbk !== k) { el.dataset.hbk = k; el.classList.add('hbKap'); } }
    const b = y + 'px'; if (el.style.bottom !== b) el.style.bottom = b;
    y += el.offsetHeight + 6;
  });
  if (hbUst !== y) { hbUst = y; document.documentElement.style.setProperty('--hbUst', y + 'px'); try { kzUygula(); } catch (e) { } }
}
// zoom düğmeleri bildirim yığınının üstünde (hud.js hudZoomYer bunu kullanır)
function hbZoomAlt() { return hbUst || hbTaban(); }
function hudBilInit() {
  if (document.getElementById('kkHudBilCss')) return;
  const st = document.createElement('style'); st.id = 'kkHudBilCss';
  const S0 = 'html.hudOn body.kkEv main>', K = [':not(.hide).hbB'];
  const sel = function (ek) { return HB_SIRA.map(function (id) { return S0 + '#' + id + K[0] + (ek || ''); }).join(','); };
  st.textContent =
    sel() + '{position:fixed!important;top:auto!important;left:calc(max(10px,env(safe-area-inset-left,0px)) + 66px)!important;right:calc(max(10px,env(safe-area-inset-right,0px)) + 64px)!important;max-width:none!important;margin:0!important;z-index:59!important;' +
    'padding:7px 11px!important;border-radius:14px!important;background:rgba(36,24,14,.95)!important;border:1px solid rgba(217,178,92,.6)!important;box-shadow:0 3px 10px rgba(0,0,0,.4)!important;color:#f6ead0!important;font-size:12.5px;max-height:45vh!important;overflow:auto!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}' +
    sel(' :is(h3,p,span,small,b,div,.eff,.lv)') + '{color:inherit}' +
    sel(' .top') + '{margin:0 0 4px;gap:6px;align-items:center}' + sel(' .top h3') + '{font-size:13.5px;margin:0;color:#f5d27a!important;letter-spacing:0}' + sel(' .eff') + '{font-size:12px;opacity:.9;margin:0 0 4px}' +
    sel(' button') + '{min-height:30px;padding:4px 12px;font-size:12.5px}' + sel(' .foot') + '{margin-top:4px}' +
    // kapalı: yalnız başlık satırı + ›
    sel('.hbKap') + '{padding:4px 11px!important;cursor:pointer;overflow:hidden!important}' +
    sel('.hbKap>:not(.top)') + '{display:none!important}' + sel('.hbKap .top') + '{display:flex;margin:0}' +
    sel('.hbKap .top h3') + '{flex:1;min-width:0;font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    sel('.hbKap .top::after') + '{content:"›";font-weight:800;font-size:16px;line-height:1;color:#f5d27a}' +
    S0 + '#draidc' + K[0] + '{border-color:#e0604f!important;box-shadow:0 0 0 1px #e0604f,0 3px 10px rgba(0,0,0,.4)!important}' +
    S0 + '#offsum' + K[0] + '{border-color:rgba(127,211,107,.7)!important}' +
    // karar şeridi: tek ince satır, arka plan kutusu yok
    S0 + '#olayv' + K[0] + '{padding:0!important;background:none!important;border:0!important;box-shadow:none!important;overflow:visible!important;display:flex;flex-direction:column}' +
    // 17.347: etki çekmecesi kalan yüksekliğe sığar, taşan etkiler liste içinde kayar
    S0 + '#olayv' + K[0] + ' .olayb{flex:none}' + S0 + '#olayv' + K[0] + ' .obufW{display:flex;flex-direction:column;align-self:flex-start;min-height:0}' + S0 + '#olayv' + K[0] + ' .obufT{flex:none}' + S0 + '#olayv' + K[0] + ' .obufW .obufs{min-height:0}' +
    S0 + '#olayv' + K[0] + ' .olayb{padding:5px 11px;gap:8px;border-radius:14px;border:1px solid rgba(217,178,92,.7);background:rgba(36,24,14,.95);color:#f6ead0;box-shadow:0 3px 10px rgba(0,0,0,.4)}' +
    S0 + '#olayv' + K[0] + ' .olayb .olayi{font-size:18px}' + S0 + '#olayv' + K[0] + ' .olayb b{font-size:12.5px;color:#f5d27a}' + S0 + '#olayv' + K[0] + ' .olayb small{font-size:11.5px;opacity:.9}' +
    S0 + '#olayv' + K[0] + ' .olayb>span:nth-child(2){flex-direction:row!important;align-items:baseline;gap:6px;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    S0 + '#olayv' + K[0] + ' .obufs{margin:4px 0 0!important}' + S0 + '#olayv' + K[0] + ' .obuf{background:rgba(36,24,14,.8)!important;color:#bfe3a8!important;font-size:11.5px;padding:2px 8px}' + S0 + '#olayv' + K[0] + ' .obuf.kot{color:#ffab98!important}' +
    '#hbOlc{position:fixed;visibility:hidden;pointer-events:none;left:0;width:1px;height:24px;bottom:calc(106px + env(safe-area-inset-bottom,0px))}@media (max-height:560px){#hbOlc{bottom:calc(16px + env(safe-area-inset-bottom,0px))}}' +
    '@media (max-height:560px){' + sel() + '{left:calc(max(10px,env(safe-area-inset-left,0px)) + 132px)!important;right:calc(50% + 40px)!important;max-height:40vh!important}}';
  document.head.appendChild(st);
  const pr = document.createElement('div'); pr.id = 'hbOlc'; pr.setAttribute('aria-hidden', 'true'); document.body.appendChild(pr);
  // dokununca aç / başlığa dokununca kapat
  document.addEventListener('click', function (e) {
    const el = e.target.closest && e.target.closest('.hbB'); if (!el || el.id === 'olayv') return;
    if (el.classList.contains('hbKap')) { e.preventDefault(); e.stopPropagation(); el.classList.remove('hbKap'); try { sfx('tap'); } catch (x) { } hbilCiz(); return; }
    if (e.target.closest('.top') && !e.target.closest('button')) { el.classList.add('hbKap'); hbilCiz(); }
  }, true);
  setInterval(hbilCiz, 500);
  window.addEventListener('resize', hbilCiz);
  hbilCiz();
}
