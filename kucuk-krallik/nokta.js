/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Kırmızı noktalar: bakılması gereken yerler
   · Sekmeler: o sekmede alınabilir ödül (görev, günlük görev, çark, sezon yolu, etkinlik kademesi), gelen baskın,
     yeni açılan bina / birlik / araştırma ya da dükkanın görülmemiş günlük fırsatı varsa sekmede kırmızı nokta çıkar.
   · Kartlar: yeni açılan bina, birlik ve araştırma kartlarında "YENİ" işareti; sekmede birkaç saniye kalınca görülmüş sayılır.
   · Görülenler S.gor içinde tutulur. İlk çalıştığında o an açık olan her şey görülmüş sayılır (eski oyuncularda nokta yağmuru olmaz).
   Ana oyun betiğinden ÖNCE yüklenir; yalnızca tanımlar içerir. noktaInit icerikInit içinden çağrılır. */

const NOKTA_ODUL = '#quests button[data-q]:not([disabled]),#dq button[data-d]:not([disabled]),#whb:not([disabled]),#syGet:not([disabled]),[data-etka]:not([disabled])';
const NOKTA_SURE = 4000; // sekmede bu kadar kalınca yeni kartlar görülmüş sayılır
let _nkTab = null, _nkT = 0;
function nkKartlar(pane) { return Array.prototype.filter.call(pane.querySelectorAll('.card[id^="c-"]'), function (c) { return !c.classList.contains('kilit') && !c.classList.contains('hide') && c.style.display !== 'none'; }); }
function nkAktif() { const t = document.querySelector('#tabs .tab.on'); return t ? t.dataset.t : null; }
function nkTick() {
  if (typeof S === 'undefined' || !S || !S.lv) return;
  if (!S.gor || typeof S.gor !== 'object') { S.gor = {}; document.querySelectorAll('.pane').forEach(function (p) { nkKartlar(p).forEach(function (c) { S.gor[c.id.slice(2)] = 1; }); }); }
  const ak = nkAktif(), now = Date.now();
  if (ak !== _nkTab) { _nkTab = ak; _nkT = now; }
  document.querySelectorAll('#tabs .tab').forEach(function (tab) {
    const t = tab.dataset.t, pane = $('p-' + t); if (!pane) return;
    const kart = nkKartlar(pane);
    let yeni = 0;
    kart.forEach(function (c) { const k = c.id.slice(2), y = !S.gor[k]; c.classList.toggle('kkyeni', y); if (y) yeni++; });
    // aktif sekmede yeterince kalındıysa görüldü say (işaret o sekmeden çıkınca kalkar)
    if (t === ak && yeni && now - _nkT > NOKTA_SURE) { kart.forEach(function (c) { S.gor[c.id.slice(2)] = 1; }); _nkT = now + 1e9; }
    let nok = yeni > 0 && t !== ak;
    if (!nok && pane.querySelector(NOKTA_ODUL)) nok = true;
    if (!nok && t === 's' && S.draid) nok = true;
    if (!nok && t === (document.querySelector('.tab[data-t="c"]') ? 'c' : 't') && typeof dkNokta === 'function' && dkNokta()) nok = true;
    if (!nok && t === 'c' && t !== ak && typeof skCantaYeni === 'function' && skCantaYeni()) nok = true;
    tab.classList.toggle('kknok', nok);
  });
  try { if (typeof dkRender === 'function') dkRender(); } catch (e) { }
}
function noktaInit() {
  const st = document.createElement('style');
  st.textContent = '#tabs .tab{position:relative}#tabs .tab.kknok::after{content:"";position:absolute;top:5px;right:6px;width:9px;height:9px;border-radius:50%;background:#E2574C;box-shadow:0 0 0 2px var(--bg)}' +
    '.card.kkyeni .top h3::after{content:"YENİ";display:inline-block;margin-left:6px;padding:1px 5px;border-radius:6px;background:#E2574C;color:#fff;font:800 10px/1.4 Nunito,system-ui,sans-serif;letter-spacing:.03em;vertical-align:3px}html[lang^=en] .card.kkyeni .top h3::after{content:"NEW"}';
  document.head.appendChild(st);
  setInterval(function () { try { nkTick(); } catch (e) { } }, 1200);
  setTimeout(function () { try { nkTick(); } catch (e) { } }, 300);
}
