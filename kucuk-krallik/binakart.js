/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Bina kartları
   17.387 (Erdal B'yi seçti): Binalar listesi (#list) üçlü kutulardır: büyük resim, seviye, üstat rozeti, ad ve tek satır durum. Kutuya dokununca bina
   penceresi, köşedeki yuvarlak düğmeye dokununca yükseltme. Kart yapısı aynen durur; durum satırını (.bkD) ve data-bkd'yi bkCiz() ana çizimin sonunda yazar.
   17.26 kısa kartlar: Kışlalar ve Savunma yapıları listelerindeki kartlar tek bloklu, kısa satır olur: solda bina resmi, köşesinde üstadın küçük yuvarlak resmi
   (atanmamışsa 🧑‍🎨, yuvası kapalıysa 🔒); sağda ad, seviye, tek satır etki, altta bedel ve Yükselt.
   Üstadın adı, etkisi ve "Değiştir" yalnız bina penceresinde (resme ya da üstat rozetine dokununca). */
(function () {
  const st = document.createElement('style'); st.id = 'kkBinaKart';
  // kışlalar (#list2) ve savunma yapıları (#listA)
  const L = ':is(#list2,#listA)', K = L + '>article.card.bres[id^="c-"]:not(.kilit)', R = L + '>article.card[id^="c-"]:not(.kilit)';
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
    '@media (max-width:360px){html body ' + K + '{padding-left:70px!important}html body ' + K + '>.bimg{width:54px!important;height:54px!important;left:7px!important}html body ' + K + '>.kahbw{left:42px;top:44px;width:26px;height:26px}html body ' + K + '>.kahbw .kahbn{width:26px!important;max-width:26px!important;height:26px!important}html body ' + K + '>.foot button[data-k]{padding:5px 9px!important}}' + kutu();
  document.head.appendChild(st);
  function kutu() {
    const G = 'html body #list', A = G + '>article.card[id^="c-"]', Y = 'position:absolute!important;', B = A + '>.foot>.btns>button';
    // köşe düğmesi: yazısı ekran okuyucuya kalır, görünen işaret ::before; ::after dokunma alanını büyütür
    const yuv = 'display:flex!important;align-items:center;justify-content:center;width:28px!important;height:28px!important;min-width:0!important;min-height:0!important;margin:0!important;padding:0!important;border-radius:50%!important;border:1.5px solid #fff!important;font-size:0!important;line-height:1!important;color:#fff!important;text-shadow:none!important;box-shadow:0 1px 4px rgba(0,0,0,.45)!important;z-index:3;overflow:visible!important;' + Y;
    const isaret = function (s, d, i, renk) { return A + '[data-bkd=' + s + ']>.foot>.btns>button' + d + '{' + yuv + 'right:9px;top:63px;background:' + renk + '!important}' + A + '[data-bkd=' + s + ']>.foot>.btns>button' + d + '::before{content:"' + i + '";font-size:13px;font-weight:800}'; };
    return G + '{grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}' +
      A + ':not(.hide){position:relative;display:flex!important;flex-direction:column!important;flex-wrap:nowrap!important;align-items:stretch!important;gap:3px!important;min-width:0;min-height:0!important;margin:0!important;padding:6px!important;border-radius:12px!important;text-align:center;cursor:pointer;contain-intrinsic-size:auto 146px}' +
      A + '>.bimg{position:static!important;display:block!important;box-sizing:border-box;width:100%!important;height:88px!important;margin:0!important;padding:2px 0;object-fit:contain;border-radius:9px;filter:none!important;background:radial-gradient(ellipse 60% 22% at 50% 86%,rgba(40,60,20,.34),transparent 72%),linear-gradient(180deg,rgba(150,196,222,.34) 0 52%,rgba(122,164,84,.42) 74%,rgba(96,138,62,.5))}' +
      A + '>.top{display:block!important;margin:0!important;padding:0!important}' + A + '>.top h3{margin:0;font:700 13px/1.2 system-ui,-apple-system,"Segoe UI",sans-serif;letter-spacing:0;white-space:normal!important;overflow:visible;overflow-wrap:anywhere}' + A + '>.top h3::after{content:none!important}' + A + '>.top button{display:none!important}' +
      A + '>.top .lv{' + Y + 'top:9px;right:9px;z-index:2;padding:0 5px;border-radius:9px;font:700 11px/18px system-ui,sans-serif;color:#fff!important;background:rgba(30,22,12,.74);white-space:nowrap}' +
      A + '.kkyeni::after{content:"";' + Y + 'top:-1px;left:-1px;width:12px;height:12px;border-radius:50%;background:#E2574C;border:2px solid var(--card,#fff);z-index:4}' +
      A + '>.top .kyuy:empty{display:none!important}' + A + '>.top .kyuy{' + Y + 'left:9px;top:34px;width:20px;height:20px;margin:0;padding:0;overflow:hidden;border-radius:50%;background:rgba(30,22,12,.74);font-size:0;z-index:2}' + A + '>.top .kyuy:not(:empty)::before{content:"⚠️";font-size:11px;line-height:20px}' +
      A + '>:is(.eff,.hznd,.mcld),' + A + '>.foot>.cost,' + B + '{display:none!important}' +
      A + '>.foot,' + A + '>.foot>.btns{display:contents!important}' +
      A + '>.bkD{flex:1;order:5;display:block;font-size:12px;line-height:1.3;color:var(--mute);overflow-wrap:anywhere}' + A + '>.bkD.az{color:var(--lack,#b5523a)}' + A + '>.bkD.vur{color:var(--ink);font-weight:700}' + A + '[data-bkd=kilit]>.bkD{font-size:11px}' +
      A + '>.prog{order:4;flex:none!important;margin:1px 0!important;height:6px!important;min-height:0!important}' + A + '>.prog.off{display:none!important}' +
      A + ':is([data-bkd=ins],[data-bkd=bitir]){border-color:var(--gold,#C9A145)!important;box-shadow:0 0 0 1px var(--gold,#C9A145)!important}' +
      A + '[data-bkd=kilit]>.bimg{filter:grayscale(.9)!important;opacity:.55}' + A + '[data-bkd=kilit]>.top .lv{display:none}' + A + '.kilit>.kahbw{display:none!important}' +
      B + '>*{display:none!important}' + B + '::after{content:""!important;position:absolute;inset:-8px;border-radius:50%;background:none}' +
      isaret('ok', '[data-k]', '▲', '#3f7d3a') + isaret('ok', '[data-siu]', '▲', '#3f7d3a') + isaret('bitir', '[data-k]', '✓', '#3f7d3a') + isaret('yildiz', '[data-k]', '★', '#a8781c') + isaret('sart', '[data-k]', '🔒', '#6d5a3c') + isaret('ins', '.hzc:not([hidden])', '⏩', '#5b43a8') +
      A + '.bkTop>.foot>.btns>#hznT{' + yuv + 'left:9px;top:9px;background:#a8781c!important}' + A + '.bkTop>.foot>.btns>#hznT::before{content:"🪙";font-size:14px}' + A + '.bkTop>.kkUsR{left:34px}' +
      A + '>.kkUsR{left:9px;top:9px}' +
      // üstat rozeti resmin sol alt köşesinde
      A + '>.kahbw:not(.hide){' + Y + 'left:9px;top:65px;width:26px;height:26px;margin:0!important;z-index:2}' +
      A + '>.kahbw .kahbn{position:relative;display:flex!important;width:26px!important;min-width:0!important;max-width:26px!important;height:26px!important;min-height:0!important;padding:0!important;gap:0!important;border-radius:50%!important;justify-content:center;overflow:hidden;border:2px solid var(--gold,#C9A145)!important;background:var(--card,#f6eedd)!important;box-shadow:0 1px 3px rgba(0,0,0,.4)!important}' +
      A + '>.kahbw .kahbn:not(.on){border:1.5px dashed color-mix(in srgb,var(--mute,#8a7a5a) 80%,transparent)!important;opacity:.9}' + A + '>.kahbw .kahbm,' + A + '>.kahbw .kahbn>em{display:none!important}' +
      A + '>.kahbw .kahbn>span:first-child{display:flex;align-items:center;justify-content:center;width:100%!important;min-width:0!important;height:100%;font-size:13px;line-height:1}' +
      A + '>.kahbw .kahbn img{width:100%!important;height:100%!important;object-fit:cover;border-radius:50%;display:block;margin:0!important;box-shadow:none!important}' +
      '@media (max-width:360px){' + G + '{gap:6px}' + A + ':not(.hide){padding:6px 4px!important}' + A + '>.top h3{font-size:11px;letter-spacing:-.02em}' + A + '>.bkD{font-size:11px}}';
  }
  // kutunun boş yerine (ad ve resim dışında) dokununca da bina penceresi açılır; ad ve resmin kendi dinleyicisi var (cag.js, birimdetay.js)
  document.addEventListener('click', function (e) {
    const c = e.target.closest && e.target.closest('#list>article.card[id^="c-"]'); if (!c || e.target.closest('button,a,input,.top,.bimg,.kahbw')) return;
    const k = c.id.slice(2); if (D[k]) binaDetayAc(k);
  });
})();
// kutudaki tek satırlık durum: [data-bkd, yazı, sınıf]
function bkDurum(k, c, b) {
  const l = S.lv[k] || 0;
  if (S.up[k]) {
    const q = (S.upq && S.upq[k]) || 0, t = '🔨 ' + tm(Math.max(0, (S.up[k] - Date.now()) / 1000)) + (q ? ' +' + q : '');
    return kkBitirMi(k) ? ['bitir', kkL('Hemen bitir', 'Finish now'), 'vur'] : ['ins', t, 'vur'];
  }
  if (c.classList.contains('kilit')) return ['kilit', '🔒 ' + (D[k].lock && stg(S.lv) < D[k].lock ? kkT(SN[D[k].lock - 1]) : ($('ef-' + k) || {}).textContent || ''), ''];
  if (k === 'meclis' && typeof mclDurdu === 'function' && mclDurdu()) return [b.disabled ? '' : 'ok', '⏸️ ' + kkL('Kanun durdu', 'Law paused'), 'az'];
  if (kkSinirda(k)) {
    const n = kkYildiz(k);
    if (n >= YLD_MAX) return ['', '★ ' + kkL('Ustalaştı', 'Mastered'), ''];
    if (!b.disabled) return ['yildiz', '★ ' + (n + 1) + '/' + YLD_MAX, ''];
    return ['', kkDoygun(k) ? '✓ ' + kkL('Tamamlandı', 'Complete') : kkL('Çağ sınırı', 'Age limit'), ''];
  }
  if (k === 'main' && typeof kkAnaKapi === 'function' && kkAnaKapi()) return ['sart', b.textContent.replace('🔒 ', ''), ''];
  if (typeof kkSlotDolu === 'function' && kkSlotDolu(k)) return ['', kkL('Usta meşgul', 'Builders busy'), ''];
  if (b.disabled) { const q = cost(k, l); return ['', Math.max(q.w || 0, q.s || 0, q.i || 0) > cap(S.lv) ? '📦 ' + kkL('Depo yetmez', 'Storage too small') : kkL('Kaynak az', 'Low resources'), 'az']; }
  return ['ok', '⏱ ' + tm(kkIsSn(k, l)), ''];
}
function bkCiz() {
  const L = $('list'); if (!L) return;
  for (const c of L.children) {
    const k = c.id.slice(2), b = $('bt-' + k); if (!D[k] || !b) continue; // Simya kulesi kendi satırını yazar (simya.js)
    let d = c._bkD; if (!d) { d = c._bkD = document.createElement('span'); d.className = 'bkD'; c.appendChild(d); }
    const r = bkDurum(k, c, b), cl = 'bkD' + (r[2] ? ' ' + r[2] : '');
    if (c.dataset.bkd !== r[0]) c.dataset.bkd = r[0];
    if (d.textContent !== r[1]) d.textContent = r[1];
    if (d.className !== cl) d.className = cl;
  }
}
