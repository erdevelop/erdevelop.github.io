/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Kırmızı noktalar: bakılması gereken yerler
   · Sekmeler: o sekmede alınabilir ödül (görev, günlük görev, çark, sezon yolu, etkinlik kademesi), gelen baskın,
     yeni açılan bina / birlik / araştırma ya da dükkanın görülmemiş günlük fırsatı varsa sekmede kırmızı nokta çıkar.
   · Kartlar: yeni açılan bina, birlik ve araştırma kartlarında "YENİ" işareti; sekmede birkaç saniye kalınca görülmüş sayılır.
   · Görülenler S.gor içinde tutulur. İlk çalıştığında o an açık olan her şey görülmüş sayılır (eski oyuncularda nokta yağmuru olmaz).
   · Noktalı sekmeye dokununca sayfa noktanın nedenine kayar ve o düğme/kart 3 kez altın renkte parlar.
     Öncelik: alınabilir ödül → yeni kart → baskın → dükkan fırsatı → çantadaki yeni eşya.
   Ana oyun betiğinden ÖNCE yüklenir; yalnızca tanımlar içerir. noktaInit icerikInit içinden çağrılır. */

const NOKTA_ODUL = '#quests button[data-q]:not([disabled]),#dq button[data-d]:not([disabled]),#whb:not([disabled]),#krvc,#syGet:not([disabled]),[data-etka]:not([disabled]),.svkk.odul';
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
    // 17.147: kırmızı yalnız alınacak ödül ya da gelen baskın; yeni kart, dükkan fırsatı, çantadaki yeni eşya sade (altın) nokta
    let nok = !!pane.querySelector(NOKTA_ODUL);
    if (!nok && t === 's' && S.draid) nok = true;
    let bil = !nok && yeni > 0 && t !== ak;
    if (!nok && !bil && t === (document.querySelector('.tab[data-t="c"]') ? 'c' : 't') && typeof dkNokta === 'function' && dkNokta()) bil = true;
    if (!nok && !bil && t === 'c' && t !== ak && typeof skCantaYeni === 'function' && skCantaYeni()) bil = true;
    tab.classList.toggle('kknok', nok); tab.classList.toggle('kkbil', bil);
  });
  try { if (typeof dkRender === 'function') dkRender(); } catch (e) { }
}
// noktanın nedeni: sekme açılmadan önce belirlenir, açıldıktan sonra öğe yeniden aranır
// kapalı bölümdeki (akordeon) öğeyi göstermek için bölümü aç
function nkAc(el) { try { const w = el && el.closest && el.closest('.accw'); if (w && w.style.display === 'none' && w.previousElementSibling && w.previousElementSibling.classList.contains('acch')) w.previousElementSibling.click(); } catch (e) { } }
function nkGor(el) { return !!el && (typeof kkGorunur === 'function' ? kkGorunur(el) : !!el.offsetParent); }
function nkNeden(t) {
  const pane = $('p-' + t); if (!pane) return [];
  const L = [];
  if (pane.querySelector(NOKTA_ODUL)) L.push(function () { return Array.prototype.find.call(pane.querySelectorAll(NOKTA_ODUL), nkGor); });
  if (pane.querySelector('.card.kkyeni')) L.push(function () { return Array.prototype.find.call(pane.querySelectorAll('.card.kkyeni'), nkGor); });
  if (t === 's' && S.draid) L.push(function () { return $('kkBaskin'); }); // 17.396: baskın kartı Binalar'da; oraya gitmek oyuncuyu Savaş'tan çıkarıyordu, alttaki baskın şeridi parlar
  if (typeof dkNokta === 'function' && dkNokta() && $('dkKart') && pane.contains($('dkKart'))) L.push(function () { return $('dkKart'); });
  if (typeof skCantaYeni === 'function' && skCantaYeni() && $('cantaKart') && pane.contains($('cantaKart'))) L.push(function () { const k = $('cantaKart'); const y = k && k.querySelector('.cnty'); return (y && y.closest('.cnte')) || k; });
  return L;
}
let _nkVT = 0;
function nkVurgu(L) {
  clearInterval(_nkVT); document.querySelectorAll('.kkVurgu').forEach(function (x) { x.classList.remove('kkVurgu'); });
  let n = 0, el = null, kaydi = false;
  _nkVT = setInterval(function () {
    if (!kaydi && typeof sktKod !== 'undefined' && Date.now() - sktKod < 1500) return clearInterval(_nkVT); // 17.362: bir kutunun kartına gidildi (sayfakutu.js)
    // ilk görünür nedeni bul (ör. ödül düğmesi kapalı bir bölümdeyse sıradakine geç)
    if (!el || !el.isConnected) { el = null; for (let i = 0; i < L.length && !el; i++) { const x = L[i](); if (x && !nkGor(x)) nkAc(x); if (nkGor(x)) el = x; } }
    if (el && !el.classList.contains('kkVurgu')) el.classList.add('kkVurgu');
    if (el && !kaydi) { kaydi = true; if (!el.closest('#tabs')) try { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) { el.scrollIntoView(); } }
    if (++n > 9) { clearInterval(_nkVT); document.querySelectorAll('.kkVurgu').forEach(function (x) { x.classList.remove('kkVurgu'); }); }
  }, 300);
}
function noktaInit() {
  // noktalı sekmeye dokununca nedenine götür
  const nav = $('tabs');
  if (nav) nav.addEventListener('click', function (e) {
    const tab = e.target.closest && e.target.closest('.tab'); if (!tab || !(tab.classList.contains('kknok') || tab.classList.contains('kkbil'))) return;
    const L = nkNeden(tab.dataset.t); if (L.length) setTimeout(function () { nkVurgu(L); }, 120);
  }, true);
  const st = document.createElement('style');
  st.textContent = '#tabs .tab{position:relative}#tabs .tab.kknok::after{content:"";position:absolute;top:5px;right:6px;width:9px;height:9px;border-radius:50%;background:#E2574C;box-shadow:0 0 0 2px var(--bg)}#tabs .tab.kkbil::after{content:"";position:absolute;top:6px;right:7px;width:7px;height:7px;border-radius:50%;background:#D9A93C;box-shadow:0 0 0 2px var(--bg)}html.hudBol body #tabs .tab.kkbil::after{top:-1px;right:calc(50% - 25px)}.prz.bil{background:#D9A93C!important;color:#3a2a08!important;animation:none!important}' +
    '.card.kkyeni .top h3::after{content:"YENİ";display:inline-block;margin-left:6px;padding:1px 5px;border-radius:6px;background:#E2574C;color:#fff;font:800 10px/1.4 Nunito,system-ui,sans-serif;letter-spacing:.03em;vertical-align:3px}html[lang^=en] .card.kkyeni .top h3::after{content:"NEW"}';
  st.textContent += '.kkVurgu{position:relative;z-index:2;box-shadow:0 0 0 3px rgba(233,190,70,.95),0 0 14px 4px rgba(233,190,70,.55)!important;animation:kkVurgu .8s ease-in-out 3}' +
    '@keyframes kkVurgu{50%{box-shadow:0 0 0 3px rgba(233,190,70,.15),0 0 2px 0 rgba(233,190,70,0)}}';
  document.head.appendChild(st);
  setInterval(function () { try { nkTick(); } catch (e) { } }, 1200);
  setTimeout(function () { try { nkTick(); } catch (e) { } }, 300);
}
