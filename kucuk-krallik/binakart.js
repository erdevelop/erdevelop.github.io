/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Kısa bina kartları (17.26)
   Binalar, Kışlalar ve Savunma yapıları listelerindeki kartlar tek bloklu, kısa satır olur: solda bina resmi, köşesinde üstadın küçük yuvarlak resmi
   (atanmamışsa 🧑‍🎨, yuvası kapalıysa 🔒); sağda ad, seviye, tek satır etki, altta bedel ve Yükselt.
   Üstadın adı, etkisi ve "Değiştir" yalnız bina penceresinde (resme ya da üstat rozetine dokununca). Yalnız CSS; kart yapısı aynen durur. */
(function () {
  const st = document.createElement('style'); st.id = 'kkBinaKart';
  // köy binaları (#list), kışlalar (#list2) ve savunma yapıları (#listA) aynı görünür
  const L = ':is(#list,#list2,#listA)', K = L + '>article.card.bres[id^="c-"]:not(.kilit)', R = L + '>article.card[id^="c-"]:not(.kilit)';
  st.textContent =
    // 17.74: tek satırlık etki yazısı (nowrap) ızgara sütununu genişletip sayfayı ekrandan taşırıyordu (uzun "Tamamlandı · ★ …" metni) → sütun ekran genişliğinde kalır
    'html body ' + L + '{grid-template-columns:minmax(0,1fr)}html body ' + L + '>*{min-width:0}' +
    'html body ' + K + '{padding:8px 10px 8px 80px!important;min-height:78px!important;row-gap:0!important}' +
    'html body ' + K + '>.bimg{width:62px!important;height:62px!important;left:9px!important;top:8px!important}' +
    'html body ' + K + '>.top{order:1!important;flex:0 0 100%!important;width:100%;margin:0!important}' +
    'html body ' + K + '>.top h3{font-size:15px}' +
    'html body ' + K + '>p.eff{order:2!important;flex:0 0 100%!important;margin:1px 0 4px!important;font-size:12px!important;white-space:normal!important;display:-webkit-box!important;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;max-width:100%}' +
    'html body ' + K + '>.hznd{order:2!important;flex:0 0 100%!important}' +
    'html body ' + K + '>.foot{order:3!important;flex:0 0 100%!important;width:100%;display:flex!important;align-items:center!important;justify-content:space-between!important;flex-wrap:wrap!important;gap:4px 6px;margin:0!important}' +
    'html body ' + K + '>.foot .cost{font-size:12.5px;min-width:0}' +
    'html body ' + K + '>.foot .btns{flex:0 1 auto;margin-left:auto;display:flex;flex-wrap:wrap;justify-content:flex-end;gap:4px;align-items:center}' +
    'html body ' + K + '>.foot button[data-k]{padding:6px 12px!important;min-height:0!important;font-size:13px!important;display:inline-flex!important;align-items:center;gap:5px;white-space:nowrap}' +
    'html body ' + K + '>.foot button[data-k] small{display:inline!important;font-size:11px!important;margin:0!important;opacity:.9}' +
    'html body ' + K + '>.prog{order:4!important}' +
    // üstat: yalnız küçük yuvarlak rozet, bina resminin sağ alt köşesinde
    'html body ' + R + '>.kahbw{width:30px;flex:0 0 30px!important;margin:4px 0 0!important}' +
    'html body ' + K + '>.kahbw{position:absolute!important;left:50px;top:50px;width:30px;height:30px;margin:0!important;flex:none!important;order:9!important;z-index:2}' +
    'html body ' + R + '>.kahbw .kahbn{width:30px!important;min-width:0!important;max-width:30px!important;height:30px!important;padding:0!important;gap:0!important;border-radius:50%!important;justify-content:center;overflow:hidden;border:2px solid var(--gold,#C9A145)!important;background:var(--card,#f6eedd)!important;box-shadow:0 1px 3px rgba(0,0,0,.4)!important}' +
    'html body ' + R + '>.kahbw .kahbn:not(.on){border:1.5px dashed color-mix(in srgb,var(--mute,#8a7a5a) 80%,transparent)!important;opacity:.9}' +
    'html body ' + R + '>.kahbw .kahbm,html body ' + R + '>.kahbw .kahbn>em{display:none!important}' +
    'html body ' + R + '>.kahbw .kahbn>span:first-child{display:flex;align-items:center;justify-content:center;width:100%!important;min-width:0!important;height:100%;font-size:14px;line-height:1}' +
    'html body ' + R + '>.kahbw .kahbn img{width:100%!important;height:100%!important;object-fit:cover;border-radius:50%;display:block;margin:0!important;box-shadow:none!important}' +
    'html body ' + L + '>article.card.kilit>.kahbw{display:none!important}' +
    '@media (max-width:360px){html body ' + K + '{padding-left:70px!important}html body ' + K + '>.bimg{width:54px!important;height:54px!important;left:7px!important}html body ' + K + '>.kahbw{left:42px;top:44px;width:26px;height:26px}html body ' + K + '>.kahbw .kahbn{width:26px!important;max-width:26px!important;height:26px!important}html body ' + K + '>.foot button[data-k]{padding:5px 9px!important}}';
  document.head.appendChild(st);
})();
